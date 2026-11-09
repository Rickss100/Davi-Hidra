import { NextResponse } from 'next/server';
import { z } from 'zod';
import { getDb } from '@/db';
import { assets, cachedPrices, fundamentals } from '@/db/schema';
import { resolveAssetDisplayName, resolveAssetSector } from '@/lib/asset-names';
import { HISTORICAL_PRICES } from '@/lib/data/prices-seed';
import { getAuthorizedContextOrNull } from '@/server/dal/auth-dal';
import {
  buildDefaultValuationInputsForAsset,
  calculateClassicMultiplesValuation,
  calculateDamodaranFCFF,
  calculateGordonDDM,
  evaluateAssetQuickValuation,
  type DamodaranFCFFInput,
  type GordonDDMInput
} from '@/server/engines/valuation.engine';

const gordonSchema = z.object({
  ticker: z.string().min(1).max(20),
  currentPrice: z.number().positive(),
  netIncomeYears: z.tuple([
    z.number(),
    z.number(),
    z.number(),
    z.number(),
    z.number()
  ]),
  averageRoePercent: z.number().min(0).max(100),
  averagePayoutPercent: z.number().min(0).max(150),
  perpetualGrowthPercent: z.number().min(0).max(15),
  riskFreeIpcaRatePercent: z.number().min(0).max(30),
  equityRiskPremiumPercent: z.number().min(0).max(30),
  totalShares: z.number().positive(),
  safetyMarginPercent: z.number().min(0).max(50).optional(),
  overrideAnnualGrowthPercent: z.number().min(-20).max(40).nullable().optional()
});

const taxYearSchema = z.object({
  yearLabel: z.string(),
  netIncomeBrl: z.number(),
  irCsllBrl: z.number()
});

const damodaranSchema = z.object({
  ticker: z.string().min(1).max(20),
  currentPrice: z.number().positive(),
  taxYears: z.tuple([taxYearSchema, taxYearSchema, taxYearSchema]),
  ebitBrl: z.number(),
  depreciationAmortizationBrl: z.number(),
  capexBrl: z.number(),
  workingCapitalChangeBrl: z.number(),
  bookEquityBrl: z.number(),
  grossDebtBrl: z.number(),
  netDebtBrl: z.number(),
  financialExpensesBrl: z.number(),
  riskFreeRatePercent: z.number().min(0).max(40),
  marketRiskPremiumPercent: z.number().min(0).max(30),
  beta: z.number().min(0.05).max(5),
  growth5yPercent: z.number().min(-20).max(40),
  perpetualGrowthPercent: z.number().min(0).max(15),
  totalShares: z.number().positive(),
  safetyMarginPercent: z.number().min(0).max(50).optional()
});

const postValuationSchema = z.object({
  gordonInput: gordonSchema,
  damodaranInput: damodaranSchema,
  peRatio: z.number().nullable().optional(),
  pbRatio: z.number().nullable().optional(),
  dividendYield: z.number().nullable().optional()
});

export async function GET(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const { searchParams } = new URL(request.url);
  const requestedTicker = (searchParams.get('ticker') || 'ITSA3').trim().toUpperCase();

  const db = await getDb();
  const [allAssets, allFunds, allPrices] = await Promise.all([
    db.select().from(assets),
    db.select().from(fundamentals),
    db.select().from(cachedPrices)
  ]);

  const fundMap = new Map(allFunds.map((f) => [f.assetCode.toUpperCase(), f]));
  const priceMap = new Map(allPrices.map((p) => [p.assetCode.toUpperCase(), Number(p.price)]));

  // Filtra ativos elegíveis para Valuation (Ações, FIIs, Stocks, REITs)
  const catalog = allAssets
    .filter((a) => {
      const t = a.type.toLowerCase();
      return !t.includes('fixa') && !t.includes('fixed') && !a.code.includes('TESOURO');
    })
    .slice(0, 300)
    .map((a) => {
      const code = a.code.toUpperCase();
      const f = fundMap.get(code);
      const price =
        priceMap.get(code) ??
        HISTORICAL_PRICES[code] ??
        (f?.marketCap && f?.peRatio ? 15 : code.startsWith('ITSA') ? 10.5 : 20);
      const displayName = resolveAssetDisplayName(code, a.name);
      const sector = resolveAssetSector(code, a.sector);
      const peRatio = f?.peRatio !== null && f?.peRatio !== undefined ? Number(f.peRatio) : null;
      const pbRatio =
        f?.pbRatio !== null && f?.pbRatio !== undefined
          ? Number(f.pbRatio)
          : f?.pVpa !== null && f?.pVpa !== undefined
            ? Number(f.pVpa)
            : null;
      const roe = f?.roe !== null && f?.roe !== undefined ? Number(f.roe) : null;
      const dividendYield =
        f?.dividendYield !== null && f?.dividendYield !== undefined
          ? Number(f.dividendYield)
          : null;
      const payoutRatio =
        f?.payoutRatio !== null && f?.payoutRatio !== undefined ? Number(f.payoutRatio) : null;
      const marketCap =
        f?.marketCap !== null && f?.marketCap !== undefined ? Number(f.marketCap) : null;
      const debtToEquity =
        f?.debtToEquity !== null && f?.debtToEquity !== undefined
          ? Number(f.debtToEquity)
          : null;

      const quickBadge = evaluateAssetQuickValuation({
        ticker: code,
        sector,
        category: a.type.toLowerCase().includes('fii') ? 'fiis' : 'acoes',
        currentPrice: price > 0 ? price : 10,
        peRatio,
        pbRatio,
        roe,
        dividendYield,
        payoutRatio,
        marketCap,
        debtToEquity
      });

      return {
        code,
        name: displayName,
        sector,
        type: a.type,
        market: a.market,
        price: price > 0 ? price : 10,
        peRatio,
        pbRatio,
        roe,
        dividendYield,
        payoutRatio,
        marketCap,
        debtToEquity,
        quickBadge
      };
    });

  // Garante que ITSA3 esteja sempre disponível mesmo se não cadastrado em assets
  const foundAsset = catalog.find((c) => c.code === requestedTicker);
  const targetMeta = foundAsset || {
    code: requestedTicker,
    name: resolveAssetDisplayName(requestedTicker, requestedTicker),
    sector: resolveAssetSector(requestedTicker, 'Financeiro / Holding'),
    type: 'Acao',
    market: 'BR',
    price: priceMap.get(requestedTicker) || 10.45,
    peRatio: 7.8,
    pbRatio: 1.32,
    roe: 16.69,
    dividendYield: 8.4,
    payoutRatio: 61,
    marketCap: 113_800_000_000,
    debtToEquity: 0.1
  };

  const defaults = buildDefaultValuationInputsForAsset({
    ticker: targetMeta.code,
    name: targetMeta.name,
    sector: targetMeta.sector,
    currentPrice: targetMeta.price,
    peRatio: targetMeta.peRatio,
    pbRatio: targetMeta.pbRatio,
    roe: targetMeta.roe,
    dividendYield: targetMeta.dividendYield,
    payoutRatio: targetMeta.payoutRatio,
    marketCap: targetMeta.marketCap,
    debtToEquity: targetMeta.debtToEquity
  });

  const gordonResult = calculateGordonDDM(defaults.gordonInput);
  const damodaranResult = calculateDamodaranFCFF(defaults.damodaranInput);

  return NextResponse.json({
    selectedAsset: targetMeta,
    recommendedModel: defaults.recommendedModel,
    gordonInput: defaults.gordonInput,
    damodaranInput: defaults.damodaranInput,
    gordonResult,
    damodaranResult,
    classicMultiples: defaults.classicMultiples,
    catalog: catalog.slice(0, 120)
  });
}

export async function POST(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const parsed = postValuationSchema.safeParse(body);
  if (!parsed.success) {
    return NextResponse.json(
      {
        error: 'VALIDATION_ERROR',
        message: 'Verifique os valores numéricos informados na simulação de Valuation.',
        details: parsed.error.flatten().fieldErrors
      },
      { status: 400 }
    );
  }

  const gordonInput: GordonDDMInput = parsed.data.gordonInput;
  const damodaranInput: DamodaranFCFFInput = parsed.data.damodaranInput;

  const gordonResult = calculateGordonDDM(gordonInput);
  const damodaranResult = calculateDamodaranFCFF(damodaranInput);
  const classicMultiples = calculateClassicMultiplesValuation({
    currentPrice: gordonInput.currentPrice,
    peRatio: parsed.data.peRatio ?? null,
    pbRatio: parsed.data.pbRatio ?? null,
    dividendYieldPercent: parsed.data.dividendYield ?? null
  });

  return NextResponse.json({
    gordonResult,
    damodaranResult,
    classicMultiples
  });
}
