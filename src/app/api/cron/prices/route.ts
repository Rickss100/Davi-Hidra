import { NextResponse } from 'next/server';
import { env } from '@/env';
import { getDb } from '@/db';
import { assets, cachedPrices, transactions, userObjectives } from '@/db/schema';
import { roundPriceStr } from '@/lib/money';
import { getAuthorizedContextOrNull } from '@/server/dal/auth-dal';
import { HISTORICAL_PRICES } from '@/lib/data/prices-seed';

async function syncActiveTickersFromBrapi() {
  const db = await getDb();
  const updatedFromList = new Set<string>();
  let listUpdatedCount = 0;
  let singleUpdatedCount = 0;
  let seededCount = 0;

  // 1. Sincronização em lote via Brapi list (retorna até 1000 ativos da B3 de uma vez)
  try {
    const listUrl = `https://brapi.dev/api/quote/list?token=${env.BRAPI_TOKEN}&limit=1000`;
    const listRes = await fetch(listUrl, { cache: 'no-store' });
    if (listRes.ok) {
      const listData = (await listRes.json()) as {
        stocks?: Array<{
          stock?: string;
          close?: number;
          change?: number;
        }>;
      };

      const stocks = listData.stocks || [];
      for (const s of stocks) {
        const symbol = s.stock?.trim().toUpperCase();
        const price = s.close;
        if (!symbol || !price || price <= 0) continue;

        await db
          .insert(cachedPrices)
          .values({
            assetCode: symbol,
            price: roundPriceStr(price),
            changePercent: String((s.change ?? 0).toFixed(4)),
            currency: 'BRL',
            source: 'brapi_live',
            updatedAt: new Date()
          })
          .onConflictDoUpdate({
            target: cachedPrices.assetCode,
            set: {
              price: roundPriceStr(price),
              changePercent: String((s.change ?? 0).toFixed(4)),
              source: 'brapi_live',
              updatedAt: new Date()
            }
          });

        updatedFromList.add(symbol);
        listUpdatedCount++;
      }
    }
  } catch {
    // Falhas de rede não bloqueiam os passos seguintes
  }

  // 2. Tickers de transações de usuários
  const txRows = await db.select({ assetCode: transactions.assetCode }).from(transactions);

  // 3. Tickers de objetivos de carteira de todos os usuários
  const objRows = await db.select({ assetTargets: userObjectives.assetTargets }).from(userObjectives);

  // 4. Tickers essenciais do Método MANTFRAI (Brasil e EUA)
  const CORE_MANTFRAI_TICKERS = [
    'BBAS3', 'ITUB3', 'ITUB4', 'EGIE3', 'TAEE11', 'WEGE3', 'SAPR11', 'VALE3',
    'HGLG11', 'KNRI11', 'ALZR11', 'XPML11', 'XPLG11', 'MXRF11',
    'AAPL', 'MSFT', 'JNJ', 'O', 'PLD'
  ];

  const candidateTickers = new Set<string>(CORE_MANTFRAI_TICKERS);

  for (const r of txRows) {
    const code = r.assetCode?.trim().toUpperCase();
    if (code && !code.startsWith('TESOURO') && !code.startsWith('CDB')) {
      candidateTickers.add(code);
    }
  }

  for (const row of objRows) {
    const targets = row.assetTargets as unknown as Record<string, Array<{ code: string }>> | null;
    if (targets && typeof targets === 'object') {
      for (const list of Object.values(targets)) {
        if (Array.isArray(list)) {
          for (const item of list) {
            const code = item?.code?.trim().toUpperCase();
            if (code && !code.startsWith('TESOURO') && !code.startsWith('CDB')) {
              candidateTickers.add(code);
            }
          }
        }
      }
    }
  }

  // 5. Consulta individual apenas para papéis prioritários que NÃO vieram na lista em lote (ex: ações americanas)
  for (const ticker of candidateTickers) {
    if (updatedFromList.has(ticker)) continue;

    try {
      const url = `https://brapi.dev/api/quote/${encodeURIComponent(ticker)}?token=${env.BRAPI_TOKEN}`;
      const res = await fetch(url, { cache: 'no-store' });
      if (!res.ok) continue;

      const data = (await res.json()) as {
        results?: Array<{
          symbol?: string;
          regularMarketPrice?: number;
          regularMarketChangePercent?: number;
          currency?: string;
        }>;
      };

      const item = data.results?.[0];
      if (item && item.regularMarketPrice && item.regularMarketPrice > 0) {
        const symbol = (item.symbol || ticker).toUpperCase();
        await db
          .insert(cachedPrices)
          .values({
            assetCode: symbol,
            price: roundPriceStr(item.regularMarketPrice),
            changePercent: String((item.regularMarketChangePercent ?? 0).toFixed(4)),
            currency: item.currency || (ticker.length <= 4 && !/\d/.test(ticker) ? 'USD' : 'BRL'),
            source: 'brapi_live',
            updatedAt: new Date()
          })
          .onConflictDoUpdate({
            target: cachedPrices.assetCode,
            set: {
              price: roundPriceStr(item.regularMarketPrice),
              changePercent: String((item.regularMarketChangePercent ?? 0).toFixed(4)),
              currency: item.currency || (ticker.length <= 4 && !/\d/.test(ticker) ? 'USD' : 'BRL'),
              source: 'brapi_live',
              updatedAt: new Date()
            }
          });
        singleUpdatedCount++;
      }
    } catch {
      // Isola falhas individuais
    }
  }

  // 6. Garantia de 100% de cobertura no catálogo (fallback histórico para ativos restantes)
  const allCatalogAssets = await db.select({ code: assets.code }).from(assets);
  const currentCached = await db.select({ assetCode: cachedPrices.assetCode }).from(cachedPrices);
  const existingSet = new Set(currentCached.map((c) => c.assetCode.toUpperCase()));

  for (const a of allCatalogAssets) {
    const code = a.code.toUpperCase();
    if (!existingSet.has(code) && HISTORICAL_PRICES[code]) {
      const price = HISTORICAL_PRICES[code]!;
      const currency = code.length <= 4 && !/\d/.test(code) ? 'USD' : 'BRL';
      await db
        .insert(cachedPrices)
        .values({
          assetCode: code,
          price: roundPriceStr(price),
          changePercent: '0.0000',
          currency,
          source: 'historical_seed',
          updatedAt: new Date()
        })
        .onConflictDoNothing();
      seededCount++;
    }
  }

  return {
    listUpdatedCount,
    singleUpdatedCount,
    seededCount,
    totalPrioritized: candidateTickers.size
  };
}

export async function POST(request: Request) {
  const authHeader = request.headers.get('authorization');
  const validCronSecret = authHeader === `Bearer ${env.CRON_SECRET}`;
  const sessionCtx = await getAuthorizedContextOrNull();

  if (!validCronSecret && !sessionCtx) {
    return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });
  }

  const result = await syncActiveTickersFromBrapi();
  return NextResponse.json({
    success: true,
    ...result,
    syncedAt: new Date().toISOString()
  });
}

export async function GET(request: Request) {
  return POST(request);
}
