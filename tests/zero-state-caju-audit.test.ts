import { describe, expect, it } from 'vitest';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import {
  calculateEmergencyReserveStatus,
  EMPTY_ASSET_TARGETS,
  MACRO_MODEL_BRASIL,
  suggestInvestments,
  type CategorizedHoldings
} from '@/server/engines/davi-hydra.engine';
import { calculateMonthlyCashflowSummary } from '@/server/engines/cashflow.engine';
import { computeAnnualizedCdiFromSeries } from '@/server/services/market-history.service';
import { createCashflowEntry, getMonthlyLivingCostBrl } from '@/server/dal/cashflow-dal';
import { buildPortfolioSnapshot } from '@/server/engines/portfolio.service';

const emptyHoldings: CategorizedHoldings = {
  acoes: [],
  fiis: [],
  stocks: [],
  reits: [],
  fixed: []
};

describe('Auditoria Zero-State ("Conta Caju") — Integridade de Contas Novas', () => {
  it('1 & 2. Não inventa custo de vida R$ 3.000 nem marca reserva como 100% blindada em conta zerada', async () => {
    const db = await getDb();
    const [caju] = await db
      .insert(users)
      .values({
        email: `caju-${Date.now()}@mantfrai.test`,
        passwordHash: 'hash',
        name: 'Caju Zero State'
      })
      .returning();
    expect(caju).toBeDefined();
    if (!caju) return;

    const livingCostNull = await getMonthlyLivingCostBrl(caju.id, '2026-12');
    expect(livingCostNull).toBeNull();

    const snapZero = await buildPortfolioSnapshot(caju.id);
    expect(snapZero.objectives.hasCustomObjectives).toBe(false);
    expect(snapZero.objectives.emergencyConfig.monthlyExpense).toBe(0);
    expect(snapZero.emergencyReserve.monthlyExpense).toBe(0);
    expect(snapZero.emergencyReserve.targetReserveAmount).toBe(0);
    expect(snapZero.emergencyReserve.reserveCompletionPercent).toBe(0);
    expect(snapZero.passiveIncome.metrics.monthlyExpenseBrl).toBe(0);

    // Após lançar despesas essenciais no Orçamento, Reserva e Renda Passiva herdam automaticamente a fonte única
    await createCashflowEntry({
      userId: caju.id,
      referenceMonth: '2026-12',
      entryDate: '2026-12-05',
      type: 'expense',
      nature: 'essential',
      category: 'moradia',
      title: 'Aluguel Real',
      amountBrl: 2450
    });

    const livingCostReal = await getMonthlyLivingCostBrl(caju.id, '2026-12');
    expect(livingCostReal).toBe(2450);

    const snapWithBudget = await buildPortfolioSnapshot(caju.id);
    expect(snapWithBudget.emergencyReserve.monthlyExpense).toBe(2450);
    expect(snapWithBudget.passiveIncome.metrics.monthlyExpenseBrl).toBe(2450);
  });

  it('3. Onde Aportar deduplica Tesouro Selic 2029 entre perna da Reserva (70%) e perna RDM (30%)', () => {
    const reserve = calculateEmergencyReserveStatus(emptyHoldings, {
      monthlyExpense: 2500,
      monthsTarget: 6,
      manualReserveBalance: 0,
      strategyMode: 'hybrid_70_30'
    });

    const orders = suggestInvestments({
      availableAmountBrl: 1000,
      numAssets: 3,
      holdings: emptyHoldings,
      macroAllocation: MACRO_MODEL_BRASIL,
      assetTargets: EMPTY_ASSET_TARGETS,
      priceMapBrl: {},
      emergencyReserveSummary: reserve
    });

    // Em vez de 2 linhas repetidas (R$ 700 + R$ 300), funde em 1 única ordem de R$ 1.000,00
    expect(orders).toHaveLength(1);
    expect(orders[0]?.ticker).toBe('Tesouro Selic 2029');
    expect(orders[0]?.valorTotal).toBe(1000);
    expect(orders[0]?.reason).toContain('Reserva + Renda Fixa');
  });

  it('5. CDI Fonte Única anualiza série real do BCB (SGS 4391) e sinaliza estimativa quando vazia', () => {
    const emptyEst = computeAnnualizedCdiFromSeries({}, 13.75);
    expect(emptyEst.isEstimated).toBe(true);
    expect(emptyEst.annualRatePercent).toBe(13.65);

    const realSeries = {
      '2026-01': 0.9,
      '2026-02': 0.9,
      '2026-03': 0.9,
      '2026-04': 0.9,
      '2026-05': 0.9,
      '2026-06': 0.9
    };
    const realCdi = computeAnnualizedCdiFromSeries(realSeries, 13.75);
    expect(realCdi.isEstimated).toBe(false);
    expect(realCdi.annualRatePercent).toBeCloseTo(11.35, 1);
  });

  it('6. Detector de Ralos não elogia "Zero Ralos" quando não há nenhuma despesa registrada no mês', () => {
    const emptyMonth = calculateMonthlyCashflowSummary({
      referenceMonth: '2026-12',
      entries: []
    });
    expect(emptyMonth.leakSimulation.hasExpenseEntries).toBe(false);
    expect(emptyMonth.leakSimulation.hasLeaks).toBe(false);
    expect(emptyMonth.leakSimulation.educationalMessage).toContain('Nenhum lançamento neste mês');
    expect(emptyMonth.leakSimulation.educationalMessage).not.toContain('Parabéns!');
  });
});
