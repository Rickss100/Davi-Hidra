import { describe, expect, it } from 'vitest';
import {
  calculateMonthlyCashflowSummary,
  calculateRealLivingCostAverage
} from '@/server/engines/cashflow.engine';
import { calculateNetWorth360 } from '@/server/engines/net-worth.engine';

describe('Fase 1 — Motor de Caixa, Orçamento & Detector de Ralos (decimal.js)', () => {
  it('separa exatamente receitas, despesas essenciais, estilo de vida e ralos sem erro de ponto flutuante', () => {
    const summary = calculateMonthlyCashflowSummary({
      referenceMonth: '2026-12',
      quickCashBalance: '1450.35',
      quickCashNotes: 'Conta Corrente Giro',
      annualReferenceRatePercent: 11,
      entries: [
        {
          id: 1,
          referenceMonth: '2026-12',
          entryDate: '2026-12-05',
          type: 'income',
          nature: 'income',
          category: 'salario',
          title: 'Salário Líquido',
          amount: '6500.10'
        },
        {
          id: 2,
          referenceMonth: '2026-12',
          entryDate: '2026-12-08',
          type: 'expense',
          nature: 'essential',
          category: 'moradia',
          title: 'Aluguel + Condomínio',
          amount: '2200.05'
        },
        {
          id: 3,
          referenceMonth: '2026-12',
          entryDate: '2026-12-10',
          type: 'expense',
          nature: 'essential',
          category: 'mercado',
          title: 'Supermercado',
          amount: '999.95'
        },
        {
          id: 4,
          referenceMonth: '2026-12',
          entryDate: '2026-12-14',
          type: 'expense',
          nature: 'lifestyle',
          category: 'lazer',
          title: 'Passeio em família',
          amount: '400.10'
        },
        {
          id: 5,
          referenceMonth: '2026-12',
          entryDate: '2026-12-18',
          type: 'expense',
          nature: 'leak',
          category: 'delivery_impulso',
          title: 'Pedidos por impulso',
          amount: '600.00'
        }
      ]
    });

    expect(summary.quickCashBalanceBrl).toBe(1450.35);
    expect(summary.totalIncomeBrl).toBe(6500.1);
    expect(summary.essentialExpensesBrl).toBe(3200);
    expect(summary.lifestyleExpensesBrl).toBe(400.1);
    expect(summary.leakExpensesBrl).toBe(600);
    expect(summary.totalExpensesBrl).toBe(4200.1);
    expect(summary.investableSurplusBrl).toBe(2300);
    expect(summary.leakSimulation.hasLeaks).toBe(true);
    expect(summary.leakSimulation.redirected50PercentMonthlyBrl).toBe(300);
    expect(summary.leakSimulation.projected10YearsCapitalBrl).toBeGreaterThan(55000);
    expect(summary.leakSimulation.cvmDisclaimer).toContain('CVM');
  });

  it('calcula a média real do custo de vida essencial para calibrar a Reserva de Emergência', () => {
    const avg = calculateRealLivingCostAverage(['3100.00', '3200.00', '3300.00', '0']);
    expect(avg).toBe(3200);
  });

  it('retorna sobra aportável zero (sem valor negativo) quando há déficit no mês', () => {
    const deficit = calculateMonthlyCashflowSummary({
      referenceMonth: '2026-12',
      entries: [
        {
          id: 1,
          referenceMonth: '2026-12',
          entryDate: '2026-12-05',
          type: 'income',
          nature: 'income',
          category: 'salario',
          title: 'Salário',
          amount: 2000
        },
        {
          id: 2,
          referenceMonth: '2026-12',
          entryDate: '2026-12-10',
          type: 'expense',
          nature: 'essential',
          category: 'moradia',
          title: 'Reforma emergencial',
          amount: 2500
        }
      ]
    });

    expect(deficit.netBalanceBrl).toBe(-500);
    expect(deficit.investableSurplusBrl).toBe(0);
  });
});

describe('Fase 2 — Motor de Patrimônio Líquido 360º & Passivos / CET (Regra das 3 Gavetas)', () => {
  it('consolida as 3 Gavetas descontando saldo financiado e detecta passivo com CET acima da Selic', () => {
    const nw = calculateNetWorth360({
      investmentEquityBrl: '85000.50', // Gaveta 3 (Investimentos MANTFRAI)
      quickCashBalanceBrl: '4999.50',  // Gaveta 1 (Caixa Rápido)
      selicAnnualPercent: 13.75,
      items: [
        {
          id: 10,
          itemType: 'imovel',
          name: 'Apartamento Próprio',
          acquisitionValue: '350000',
          estimatedCurrentValue: '450000',
          monthlyMaintenanceCost: '650',
          hasFinancing: true,
          outstandingDebtBalance: '150000',
          monthlyInstallment: '1850',
          remainingInstallments: 140,
          annualInterestCet: '9.80', // Abaixo da Selic (crédito habitacional subsidiado)
          syncToBudget: true
        },
        {
          id: 11,
          itemType: 'veiculo',
          name: 'Sedan Financiado',
          acquisitionValue: '90000',
          estimatedCurrentValue: '80000',
          monthlyMaintenanceCost: '450',
          hasFinancing: true,
          outstandingDebtBalance: '40000',
          monthlyInstallment: '1390',
          remainingInstallments: 36,
          annualInterestCet: '24.50', // Acima da Selic -> Deve disparar alerta educativo!
          syncToBudget: true
        }
      ]
    });

    expect(nw.drawer3InvestmentsBrl).toBe(85000.5);
    expect(nw.drawer1QuickCashBrl).toBe(4999.5);
    expect(nw.drawer2GrossGoodsBrl).toBe(530000);
    expect(nw.drawer2TotalLiabilitiesBrl).toBe(190000);
    expect(nw.drawer2NetGoodsBrl).toBe(340000);

    // Total Bruto = 85.000,50 + 4.999,50 + 530.000,00 = 620.000,00
    expect(nw.totalGrossAssets360Brl).toBe(620000);
    // Patrimônio Líquido 360º = 620.000,00 - 190.000,00 = 430.000,00
    expect(nw.netWorth360Brl).toBe(430000);

    // Custo mensal de carregamento = (650 + 1850) + (450 + 1390) = 4.340,00
    expect(nw.totalMonthlyCarryingCostBrl).toBe(4340);

    // Apenas o veículo (CET 24,50% > Selic 13,75%) deve gerar alerta de passivo caro
    expect(nw.expensiveDebtAlerts).toHaveLength(1);
    expect(nw.expensiveDebtAlerts[0]?.name).toBe('Sedan Financiado');
    expect(nw.expensiveDebtAlerts[0]?.spreadAboveSelicPercent).toBe(10.75);
    expect(nw.cvmDisclaimer).toContain('CVM');
  });
});

import { sql } from 'drizzle-orm';
import { getDb } from '@/db';
import { users } from '@/db/schema';
import {
  createCashflowEntry,
  deleteCashflowEntryForUser,
  getCashflowDashboard,
  materializeRecurringForMonth
} from '@/server/dal/cashflow-dal';
import {
  deletePatrimonyItemForUser,
  upsertPatrimonyItemForUser
} from '@/server/dal/patrimony-dal';

describe('Auditoria CISO DevSecOps — RLS PostgreSQL, Anti-IDOR & Sincronia DAL', () => {
  it('ativa ENABLE ROW LEVEL SECURITY em todas as novas tabelas e impede exclusão cruzada (Anti-IDOR)', async () => {
    const db = await getDb();

    const rlsCheck = await db.execute(sql`
      SELECT tablename, rowsecurity
      FROM pg_tables
      WHERE schemaname = 'public'
        AND tablename IN (
          'user_cashflow_settings',
          'cashflow_recurring_items',
          'cashflow_entries',
          'patrimony_items'
        )
    `);
    const rows = ('rows' in rlsCheck ? rlsCheck.rows : rlsCheck) as Array<{
      tablename: string;
      rowsecurity: boolean;
    }>;
    expect(rows).toHaveLength(4);
    for (const r of rows) {
      expect(r.rowsecurity).toBe(true);
    }

    // Cria dois usuários distintos para validar isolamento Anti-IDOR
    const [u1] = await db
      .insert(users)
      .values({
        email: `ciso-u1-${Date.now()}@mantfrai.test`,
        passwordHash: 'hash1',
        name: 'Titular A'
      })
      .returning();
    const [u2] = await db
      .insert(users)
      .values({
        email: `ciso-u2-${Date.now()}@mantfrai.test`,
        passwordHash: 'hash2',
        name: 'Titular B'
      })
      .returning();

    expect(u1?.id).toBeDefined();
    expect(u2?.id).toBeDefined();
    if (!u1 || !u2) return;

    const entryId = await createCashflowEntry({
      userId: u1.id,
      referenceMonth: '2026-12',
      entryDate: '2026-12-04',
      type: 'expense',
      nature: 'essential',
      category: 'mercado',
      title: 'Compra Titular A',
      amountBrl: 350
    });

    // Titular B tenta deletar o lançamento do Titular A -> Deve falhar (false)
    const idorAttempt = await deleteCashflowEntryForUser(u2.id, entryId);
    expect(idorAttempt).toBe(false);

    // Cadastra Bem Financiado com syncToBudget = true no Titular A -> Deve criar recorrente automaticamente
    const patId = await upsertPatrimonyItemForUser(u1.id, {
      itemType: 'imovel',
      name: 'Casa Sincronizada',
      acquisitionValueBrl: 300000,
      estimatedCurrentValueBrl: 350000,
      monthlyMaintenanceCostBrl: 400,
      hasFinancing: true,
      outstandingDebtBalanceBrl: 100000,
      monthlyInstallmentBrl: 1200,
      remainingInstallments: 90,
      annualInterestCetPercent: 9.5,
      syncToBudget: true
    });
    expect(patId).toBeGreaterThan(0);

    const insertedCount = await materializeRecurringForMonth(u1.id, '2026-12');
    expect(insertedCount).toBe(2); // Parcela (1200) + Manutenção (400)

    const dashA = await getCashflowDashboard(u1.id, '2026-12');
    // 350 (mercado) + 1200 (parcela) + 400 (manutenção) = 1950 essenciais
    expect(dashA.summary.essentialExpensesBrl).toBe(1950);

    // Titular B tenta excluir o imóvel do Titular A -> Bloqueado (false)
    expect(await deletePatrimonyItemForUser(u2.id, patId)).toBe(false);
    // Titular A exclui o próprio imóvel -> Sucesso (true) e limpa regras vinculadas
    expect(await deletePatrimonyItemForUser(u1.id, patId)).toBe(true);
  });
});
