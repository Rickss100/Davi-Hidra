import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '@/env';
import { formatPercent } from '@/lib/money';
import { getAuthorizedContextOrNull } from '@/server/dal/auth-dal';
import { buildPortfolioSnapshot } from '@/server/engines/portfolio.service';
import {
  PortfolioAiContext,
  generateLocalAiResponse,
  buildGeminiPrompt
} from '@/server/engines/mantfrai-ai.engine';

/**
 * Executa uma Promise com timeout para garantir que o chat nunca fique travado
 */
function withTimeout<T>(promise: Promise<T>, ms: number): Promise<T> {
  return Promise.race([
    promise,
    new Promise<T>((_, reject) =>
      setTimeout(() => reject(new Error(`Timeout de ${ms}ms excedido na chamada Gemini`)), ms)
    )
  ]);
}

export async function POST(request: Request) {
  const ctx = await getAuthorizedContextOrNull();
  if (!ctx) return NextResponse.json({ error: 'UNAUTHORIZED' }, { status: 401 });

  const body = await request.json().catch(() => ({}));
  const message = String(body.message || '').trim().slice(0, 1000);
  if (!message) {
    return NextResponse.json({ error: 'EMPTY_MESSAGE' }, { status: 400 });
  }

  const snapshot = await buildPortfolioSnapshot(ctx.portfolioOwner.id);
  const topHoldings = snapshot.flatHoldings
    .slice(0, 6)
    .map((h) => `${h.code} (${formatPercent(h.portfolioWeightPercent)})`)
    .join(', ');

  const underweight = [...snapshot.categoryDistances].sort((a, b) => b.distance - a.distance)[0];

  const aiContext: PortfolioAiContext = {
    userName: ctx.portfolioOwner.name,
    totalEquityBrl: snapshot.totalEquityBrl,
    totalInvestedBrl: snapshot.totalInvestedBrl,
    totalProfitBrl: snapshot.totalProfitBrl,
    totalProfitPercent: snapshot.totalProfitPercent,
    last12MonthsIncomeBrl: snapshot.passiveIncome.last12MonthsBrl,
    yieldOnCostPercent: snapshot.passiveIncome.portfolioYieldOnCostPercent,
    emergencyReserveCompletedPercent: snapshot.emergencyReserve.reserveCompletionPercent,
    emergencyReserveStatus: snapshot.emergencyReserve.reserveStatus,
    underweightCategoryName: underweight?.name || 'Renda Fixa',
    underweightCategoryDistance: underweight?.distance || 0,
    topHoldings: topHoldings || 'Nenhum ativo cadastrado',
    usdToBrl: snapshot.usdToBrl,
    selicRate: snapshot.selicRate
  };

  // Se houver chave do Gemini configurada (formato AIza... ou equivalente)
  if (env.GEMINI_API_KEY && env.GEMINI_API_KEY.startsWith('AIza')) {
    try {
      const genAI = new GoogleGenerativeAI(env.GEMINI_API_KEY);
      const model = genAI.getGenerativeModel({ model: 'gemini-1.5-flash' });
      const prompt = buildGeminiPrompt(message, aiContext);
      
      const result = await withTimeout(model.generateContent(prompt), 4500);
      const reply = result.response.text();
      if (reply) {
        return NextResponse.json({ reply });
      }
    } catch (err) {
      console.warn('⚠️ [MANTFRAI AI - Fallback Local Ativado]:', (err as Error)?.message || err);
    }
  }

  // Motor determinístico especializado de alta fidelidade com Base de Conhecimento Geral da Plataforma
  const localReply = generateLocalAiResponse(message, aiContext);
  return NextResponse.json({ reply: localReply });
}
