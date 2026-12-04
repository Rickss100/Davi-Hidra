import { NextResponse } from 'next/server';
import { GoogleGenerativeAI } from '@google/generative-ai';
import { env } from '@/env';
import { formatPercent } from '@/lib/money';
import { getAuthorizedContextOrNull } from '@/server/dal/auth-dal';
import { getCashflowDashboard } from '@/server/dal/cashflow-dal';
import { getPatrimony360Overview } from '@/server/dal/patrimony-dal';
import { buildPortfolioSnapshot } from '@/server/engines/portfolio.service';
import {
  type PortfolioAiContext,
  generateLocalAiResponse,
  buildGeminiPrompt,
  parseNaturalCashflowCommand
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

  // Atalho relâmpago determinístico para comandos de gasto/receita no bolso
  const proposedCashflow = parseNaturalCashflowCommand(message);
  if (proposedCashflow) {
    const dummyCtx: PortfolioAiContext = {
      userName: ctx.portfolioOwner.name,
      totalEquityBrl: 0,
      totalInvestedBrl: 0,
      totalProfitBrl: 0,
      totalProfitPercent: 0,
      last12MonthsIncomeBrl: 0,
      yieldOnCostPercent: 0,
      emergencyReserveCompletedPercent: 0,
      emergencyReserveStatus: 'em_construcao',
      underweightCategoryName: 'Renda Fixa',
      underweightCategoryDistance: 0,
      topHoldings: ''
    };
    const reply = generateLocalAiResponse(message, dummyCtx);
    return NextResponse.json({ reply, proposedCashflow });
  }

  const snapshot = await buildPortfolioSnapshot(ctx.portfolioOwner.id);
  const [cashflow, patrimony360] = await Promise.all([
    getCashflowDashboard(ctx.portfolioOwner.id).catch(() => null),
    getPatrimony360Overview(ctx.portfolioOwner.id, snapshot.totalEquityBrl).catch(() => null)
  ]);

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
    selicRate: snapshot.selicRate,
    investableSurplusBrl: cashflow?.summary.investableSurplusBrl,
    leakExpensesBrl: cashflow?.summary.leakExpensesBrl,
    netWorth360Brl: patrimony360?.netWorth360Brl
  };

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

  const localReply = generateLocalAiResponse(message, aiContext);
  return NextResponse.json({ reply: localReply });
}
