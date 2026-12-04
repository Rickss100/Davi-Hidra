import { and, desc, eq } from 'drizzle-orm';
import { getDb } from '@/db';
import {
  cashflowRecurringItems,
  economicIndicators,
  patrimonyItems
} from '@/db/schema';
import { d, roundCurrencyStr, roundPercent } from '@/lib/money';
import { getQuickCashBalanceBrl } from '@/server/dal/cashflow-dal';
import { buildPortfolioSnapshot } from '@/server/engines/portfolio.service';
import {
  calculateNetWorth360,
  type NetWorth360SummaryDTO,
  type PatrimonyItemType
} from '@/server/engines/net-worth.engine';

export interface UpsertPatrimonyPayload {
  id?: number;
  itemType: PatrimonyItemType;
  name: string;
  acquisitionValueBrl: number;
  estimatedCurrentValueBrl: number;
  acquisitionDate?: string | null;
  monthlyMaintenanceCostBrl: number;
  hasFinancing: boolean;
  outstandingDebtBalanceBrl: number;
  monthlyInstallmentBrl: number;
  remainingInstallments: number;
  annualInterestCetPercent?: number | null;
  syncToBudget: boolean;
  irpfDescription?: string | null;
}

async function getLatestSelicRate(): Promise<number> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(economicIndicators)
    .where(eq(economicIndicators.indicator, 'SELIC'))
    .orderBy(desc(economicIndicators.referenceDate))
    .limit(1);
  const val = Number(rows[0]?.value ?? 13.75);
  return Number.isFinite(val) && val > 0 ? val : 13.75;
}

/**
 * Sincroniza (ou remove) as despesas recorrentes no Orçamento vinculadas a um Bem/Passivo
 * quando `syncToBudget` está habilitado.
 */
async function syncPatrimonyRecurringExpenses(params: {
  userId: number;
  patrimonyId: number;
  name: string;
  syncToBudget: boolean;
  monthlyInstallmentBrl: number;
  monthlyMaintenanceCostBrl: number;
}): Promise<void> {
  const db = await getDb();

  // Remove vínculos anteriores deste item para recriar de forma limpa e idempotente
  await db
    .delete(cashflowRecurringItems)
    .where(
      and(
        eq(cashflowRecurringItems.userId, params.userId),
        eq(cashflowRecurringItems.linkedPatrimonyId, params.patrimonyId)
      )
    );

  if (!params.syncToBudget) return;

  if (params.monthlyInstallmentBrl > 0) {
    await db.insert(cashflowRecurringItems).values({
      userId: params.userId,
      type: 'expense',
      nature: 'essential',
      category: 'financiamento',
      title: `Parcela: ${params.name}`,
      amount: roundCurrencyStr(params.monthlyInstallmentBrl),
      dayOfMonth: 10,
      active: true,
      linkedPatrimonyId: params.patrimonyId
    });
  }

  if (params.monthlyMaintenanceCostBrl > 0) {
    await db.insert(cashflowRecurringItems).values({
      userId: params.userId,
      type: 'expense',
      nature: 'essential',
      category: 'manutencao_bens',
      title: `Manutenção/Custo Mensal: ${params.name}`,
      amount: roundCurrencyStr(params.monthlyMaintenanceCostBrl),
      dayOfMonth: 15,
      active: true,
      linkedPatrimonyId: params.patrimonyId
    });
  }
}

export async function getPatrimony360Overview(
  userId: number,
  precomputedInvestmentEquityBrl?: number
): Promise<NetWorth360SummaryDTO> {
  const db = await getDb();

  const [rows, quickCash, selic, investmentEquityBrl] = await Promise.all([
    db
      .select()
      .from(patrimonyItems)
      .where(eq(patrimonyItems.userId, userId))
      .orderBy(desc(patrimonyItems.estimatedCurrentValue), desc(patrimonyItems.id)),
    getQuickCashBalanceBrl(userId),
    getLatestSelicRate(),
    precomputedInvestmentEquityBrl !== undefined
      ? Promise.resolve(precomputedInvestmentEquityBrl)
      : buildPortfolioSnapshot(userId).then((s) => s.totalEquityBrl)
  ]);

  return calculateNetWorth360({
    investmentEquityBrl,
    quickCashBalanceBrl: quickCash.quickCashBalanceBrl,
    selicAnnualPercent: selic,
    items: rows.map((r) => ({
      id: r.id,
      itemType: r.itemType,
      name: r.name,
      acquisitionValue: d(r.acquisitionValue).toNumber(),
      estimatedCurrentValue: d(r.estimatedCurrentValue).toNumber(),
      acquisitionDate: r.acquisitionDate,
      monthlyMaintenanceCost: d(r.monthlyMaintenanceCost).toNumber(),
      hasFinancing: r.hasFinancing,
      outstandingDebtBalance: d(r.outstandingDebtBalance).toNumber(),
      monthlyInstallment: d(r.monthlyInstallment).toNumber(),
      remainingInstallments: r.remainingInstallments,
      annualInterestCet: r.annualInterestCet !== null ? d(r.annualInterestCet).toNumber() : null,
      syncToBudget: r.syncToBudget,
      irpfDescription: r.irpfDescription
    }))
  });
}

export async function upsertPatrimonyItemForUser(
  userId: number,
  payload: UpsertPatrimonyPayload
): Promise<number> {
  const db = await getDb();
  const isLiabilityOnly = payload.itemType === 'divida_avulsa';
  const hasDebt = Boolean(payload.hasFinancing || isLiabilityOnly);

  const values = {
    itemType: payload.itemType,
    name: payload.name.trim(),
    acquisitionValue: roundCurrencyStr(isLiabilityOnly ? 0 : Math.max(0, payload.acquisitionValueBrl)),
    estimatedCurrentValue: roundCurrencyStr(
      isLiabilityOnly ? 0 : Math.max(0, payload.estimatedCurrentValueBrl)
    ),
    acquisitionDate: payload.acquisitionDate?.trim() || null,
    monthlyMaintenanceCost: roundCurrencyStr(Math.max(0, payload.monthlyMaintenanceCostBrl)),
    hasFinancing: hasDebt,
    outstandingDebtBalance: roundCurrencyStr(
      hasDebt ? Math.max(0, payload.outstandingDebtBalanceBrl) : 0
    ),
    monthlyInstallment: roundCurrencyStr(hasDebt ? Math.max(0, payload.monthlyInstallmentBrl) : 0),
    remainingInstallments: hasDebt ? Math.max(0, Math.round(payload.remainingInstallments)) : 0,
    annualInterestCet:
      hasDebt &&
      payload.annualInterestCetPercent !== null &&
      payload.annualInterestCetPercent !== undefined &&
      payload.annualInterestCetPercent > 0
        ? String(roundPercent(payload.annualInterestCetPercent, 4))
        : null,
    syncToBudget: Boolean(payload.syncToBudget),
    irpfDescription: payload.irpfDescription?.trim() || null,
    updatedAt: new Date()
  };

  let targetId = payload.id ?? 0;

  if (payload.id && payload.id > 0) {
    const updated = await db
      .update(patrimonyItems)
      .set(values)
      .where(and(eq(patrimonyItems.id, payload.id), eq(patrimonyItems.userId, userId)))
      .returning();
    if (!updated[0]) {
      throw new Error('Item patrimonial não encontrado para este titular.');
    }
    targetId = updated[0].id;
  } else {
    const inserted = await db
      .insert(patrimonyItems)
      .values({
        userId,
        ...values
      })
      .returning();
    targetId = inserted[0]?.id ?? 0;
  }

  if (targetId > 0) {
    await syncPatrimonyRecurringExpenses({
      userId,
      patrimonyId: targetId,
      name: values.name,
      syncToBudget: values.syncToBudget,
      monthlyInstallmentBrl: hasDebt ? Math.max(0, payload.monthlyInstallmentBrl) : 0,
      monthlyMaintenanceCostBrl: Math.max(0, payload.monthlyMaintenanceCostBrl)
    });
  }

  return targetId;
}

export async function deletePatrimonyItemForUser(
  userId: number,
  itemId: number
): Promise<boolean> {
  const db = await getDb();
  const deleted = await db
    .delete(patrimonyItems)
    .where(and(eq(patrimonyItems.id, itemId), eq(patrimonyItems.userId, userId)))
    .returning();

  if (deleted.length > 0) {
    await db
      .delete(cashflowRecurringItems)
      .where(
        and(
          eq(cashflowRecurringItems.userId, userId),
          eq(cashflowRecurringItems.linkedPatrimonyId, itemId)
        )
      );
    return true;
  }
  return false;
}
