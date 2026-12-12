import { and, desc, eq, inArray } from 'drizzle-orm';
import { getDb } from '@/db';
import {
  cashflowEntries,
  cashflowRecurringItems,
  economicIndicators,
  userCashflowSettings
} from '@/db/schema';
import { d, roundCurrencyStr } from '@/lib/money';
import {
  calculateMonthlyCashflowSummary,
  calculateRealLivingCostAverage,
  type CashflowEntryType,
  type CashflowNature,
  type MonthlyCashflowSummaryDTO,
  type RawCashflowEntryInput
} from '@/server/engines/cashflow.engine';

export interface RecurringRuleDTO {
  id: number;
  type: CashflowEntryType;
  nature: CashflowNature;
  category: string;
  title: string;
  amountBrl: number;
  dayOfMonth: number;
  active: boolean;
  linkedPatrimonyId: number | null;
}

export interface CashflowEntryDTO {
  id: number;
  referenceMonth: string;
  entryDate: string;
  type: CashflowEntryType;
  nature: CashflowNature;
  category: string;
  title: string;
  amountBrl: number;
  recurringItemId: number | null;
  notes: string | null;
}

export interface CashflowDashboardDTO {
  referenceMonth: string;
  summary: MonthlyCashflowSummaryDTO;
  entries: CashflowEntryDTO[];
  recurringRules: RecurringRuleDTO[];
  pendingRecurringCount: number;
  averageEssentialLivingCost3mBrl: number;
  activeMonthsEvaluated: number;
}

export function getCurrentYearMonth(): string {
  const now = new Date();
  const y = now.getFullYear();
  const m = String(now.getMonth() + 1).padStart(2, '0');
  return `${y}-${m}`;
}

function getRecentMonthsWindow(baseMonth: string, count = 3): string[] {
  const parts = baseMonth.split('-');
  const year = Number(parts[0] || new Date().getFullYear());
  const month = Number(parts[1] || 1);
  const result: string[] = [];

  for (let i = 0; i < count; i++) {
    const dt = new Date(year, month - 1 - i, 1);
    const y = dt.getFullYear();
    const m = String(dt.getMonth() + 1).padStart(2, '0');
    result.push(`${y}-${m}`);
  }
  return result;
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

export async function getQuickCashBalanceBrl(userId: number): Promise<{
  quickCashBalanceBrl: number;
  quickCashNotes: string | null;
}> {
  const db = await getDb();
  const rows = await db
    .select()
    .from(userCashflowSettings)
    .where(eq(userCashflowSettings.userId, userId))
    .limit(1);

  const row = rows[0];
  return {
    quickCashBalanceBrl: row ? d(row.quickCashBalance).toNumber() : 0,
    quickCashNotes: row?.quickCashNotes ?? null
  };
}

export async function upsertQuickCashBalance(params: {
  userId: number;
  quickCashBalanceBrl: number;
  quickCashNotes?: string | null;
}): Promise<void> {
  const db = await getDb();
  const formatted = roundCurrencyStr(Math.max(0, params.quickCashBalanceBrl));

  await db
    .insert(userCashflowSettings)
    .values({
      userId: params.userId,
      quickCashBalance: formatted,
      quickCashNotes: params.quickCashNotes ?? null,
      updatedAt: new Date()
    })
    .onConflictDoUpdate({
      target: userCashflowSettings.userId,
      set: {
        quickCashBalance: formatted,
        quickCashNotes: params.quickCashNotes ?? null,
        updatedAt: new Date()
      }
    });
}

export async function getCashflowDashboard(
  userId: number,
  referenceMonth?: string
): Promise<CashflowDashboardDTO> {
  const db = await getDb();
  const targetMonth =
    referenceMonth && /^\d{4}-\d{2}$/.test(referenceMonth)
      ? referenceMonth
      : getCurrentYearMonth();

  const recentMonths = getRecentMonthsWindow(targetMonth, 3);

  const [quickCash, monthRows, recurringRows, windowRows, selic] = await Promise.all([
    getQuickCashBalanceBrl(userId),
    db
      .select()
      .from(cashflowEntries)
      .where(
        and(
          eq(cashflowEntries.userId, userId),
          eq(cashflowEntries.referenceMonth, targetMonth)
        )
      )
      .orderBy(desc(cashflowEntries.entryDate), desc(cashflowEntries.id)),
    db
      .select()
      .from(cashflowRecurringItems)
      .where(eq(cashflowRecurringItems.userId, userId))
      .orderBy(cashflowRecurringItems.dayOfMonth, cashflowRecurringItems.id),
    db
      .select()
      .from(cashflowEntries)
      .where(
        and(
          eq(cashflowEntries.userId, userId),
          inArray(cashflowEntries.referenceMonth, recentMonths)
        )
      ),
    getLatestSelicRate()
  ]);

  const entries: CashflowEntryDTO[] = monthRows.map((r) => ({
    id: r.id,
    referenceMonth: r.referenceMonth,
    entryDate: r.entryDate,
    type: (r.type as CashflowEntryType) || 'expense',
    nature: (r.nature as CashflowNature) || 'essential',
    category: r.category,
    title: r.title,
    amountBrl: d(r.amount).toNumber(),
    recurringItemId: r.recurringItemId ?? null,
    notes: r.notes ?? null
  }));

  const rawInputs: RawCashflowEntryInput[] = entries.map((e) => ({
    id: e.id,
    referenceMonth: e.referenceMonth,
    entryDate: e.entryDate,
    type: e.type,
    nature: e.nature,
    category: e.category,
    title: e.title,
    amount: e.amountBrl,
    recurringItemId: e.recurringItemId,
    notes: e.notes
  }));

  const summary = calculateMonthlyCashflowSummary({
    referenceMonth: targetMonth,
    entries: rawInputs,
    quickCashBalance: quickCash.quickCashBalanceBrl,
    quickCashNotes: quickCash.quickCashNotes,
    annualReferenceRatePercent: Math.max(8, selic - 2)
  });

  const recurringRules: RecurringRuleDTO[] = recurringRows.map((r) => ({
    id: r.id,
    type: (r.type as CashflowEntryType) || 'expense',
    nature: (r.nature as CashflowNature) || 'essential',
    category: r.category,
    title: r.title,
    amountBrl: d(r.amount).toNumber(),
    dayOfMonth: r.dayOfMonth,
    active: r.active,
    linkedPatrimonyId: r.linkedPatrimonyId ?? null
  }));

  const materializedIds = new Set(
    entries.map((e) => e.recurringItemId).filter((id): id is number => id !== null)
  );
  const pendingRecurringCount = recurringRules.filter(
    (r) => r.active && !materializedIds.has(r.id)
  ).length;

  // Calcula média real de despesas essenciais nos últimos até 3 meses com movimentação
  const essentialByMonth = new Map<string, ReturnType<typeof d>>();
  for (const row of windowRows) {
    if (row.type === 'expense' && row.nature === 'essential') {
      const prev = essentialByMonth.get(row.referenceMonth) ?? d(0);
      essentialByMonth.set(row.referenceMonth, prev.plus(d(row.amount)));
    }
  }
  const activeTotals = Array.from(essentialByMonth.values()).map((v) => v.toNumber());
  const averageEssentialLivingCost3mBrl = calculateRealLivingCostAverage(activeTotals);

  return {
    referenceMonth: targetMonth,
    summary,
    entries,
    recurringRules,
    pendingRecurringCount,
    averageEssentialLivingCost3mBrl,
    activeMonthsEvaluated: activeTotals.length
  };
}

export async function createCashflowEntry(params: {
  userId: number;
  referenceMonth: string;
  entryDate: string;
  type: CashflowEntryType;
  nature: CashflowNature;
  category: string;
  title: string;
  amountBrl: number;
  recurringItemId?: number | null;
  notes?: string | null;
}): Promise<number> {
  const db = await getDb();
  const inserted = await db
    .insert(cashflowEntries)
    .values({
      userId: params.userId,
      referenceMonth: params.referenceMonth,
      entryDate: params.entryDate,
      type: params.type,
      nature: params.type === 'income' ? 'income' : params.nature,
      category: params.category,
      title: params.title.trim(),
      amount: roundCurrencyStr(params.amountBrl),
      recurringItemId: params.recurringItemId ?? null,
      notes: params.notes?.trim() || null
    })
    .returning();

  return inserted[0]?.id ?? 0;
}

export async function deleteCashflowEntryForUser(
  userId: number,
  entryId: number
): Promise<boolean> {
  const db = await getDb();
  const deleted = await db
    .delete(cashflowEntries)
    .where(and(eq(cashflowEntries.id, entryId), eq(cashflowEntries.userId, userId)))
    .returning();
  return deleted.length > 0;
}

export async function createRecurringCashflowRule(params: {
  userId: number;
  type: CashflowEntryType;
  nature: CashflowNature;
  category: string;
  title: string;
  amountBrl: number;
  dayOfMonth: number;
  linkedPatrimonyId?: number | null;
}): Promise<number> {
  const db = await getDb();
  const inserted = await db
    .insert(cashflowRecurringItems)
    .values({
      userId: params.userId,
      type: params.type,
      nature: params.type === 'income' ? 'income' : params.nature,
      category: params.category,
      title: params.title.trim(),
      amount: roundCurrencyStr(params.amountBrl),
      dayOfMonth: Math.max(1, Math.min(31, params.dayOfMonth)),
      active: true,
      linkedPatrimonyId: params.linkedPatrimonyId ?? null
    })
    .returning();

  return inserted[0]?.id ?? 0;
}

export async function deleteRecurringRuleForUser(
  userId: number,
  ruleId: number
): Promise<boolean> {
  const db = await getDb();
  const deleted = await db
    .delete(cashflowRecurringItems)
    .where(and(eq(cashflowRecurringItems.id, ruleId), eq(cashflowRecurringItems.userId, userId)))
    .returning();
  return deleted.length > 0;
}

/**
 * Materializa de forma idempotente todas as receitas e despesas fixas ativas no mês alvo,
 * poupando o investidor de redigitar salário, moradia e contas mensais.
 */
export async function materializeRecurringForMonth(
  userId: number,
  referenceMonth: string
): Promise<number> {
  const db = await getDb();
  const [activeRules, existingEntries] = await Promise.all([
    db
      .select()
      .from(cashflowRecurringItems)
      .where(
        and(eq(cashflowRecurringItems.userId, userId), eq(cashflowRecurringItems.active, true))
      ),
    db
      .select({ recurringItemId: cashflowEntries.recurringItemId })
      .from(cashflowEntries)
      .where(
        and(
          eq(cashflowEntries.userId, userId),
          eq(cashflowEntries.referenceMonth, referenceMonth)
        )
      )
  ]);

  const alreadyDone = new Set(
    existingEntries
      .map((e) => e.recurringItemId)
      .filter((id): id is number => id !== null)
  );

  const pending = activeRules.filter((r) => !alreadyDone.has(r.id));
  if (pending.length === 0) return 0;

  const [yStr, mStr] = referenceMonth.split('-');
  const year = Number(yStr || new Date().getFullYear());
  const month = Number(mStr || 1);
  const maxDayInMonth = new Date(year, month, 0).getDate();

  for (const rule of pending) {
    const clampedDay = String(Math.max(1, Math.min(maxDayInMonth, rule.dayOfMonth))).padStart(
      2,
      '0'
    );
    await db.insert(cashflowEntries).values({
      userId,
      referenceMonth,
      entryDate: `${referenceMonth}-${clampedDay}`,
      type: rule.type,
      nature: rule.nature,
      category: rule.category,
      title: rule.title,
      amount: rule.amount,
      recurringItemId: rule.id,
      notes: 'Gerado automaticamente da lista de itens fixos'
    });
  }

  return pending.length;
}


/**
 * Fonte Única de Verdade do Custo de Vida Mensal (Média Real 3M das Despesas Essenciais).
 * Retorna `null` quando o titular ainda não possui despesas essenciais registradas (nunca inventa R$ 3.000).
 */
export async function getMonthlyLivingCostBrl(
  userId: number,
  referenceMonth?: string
): Promise<number | null> {
  const db = await getDb();
  const targetMonth =
    referenceMonth && /^\d{4}-\d{2}$/.test(referenceMonth)
      ? referenceMonth
      : getCurrentYearMonth();
  const recentMonths = getRecentMonthsWindow(targetMonth, 3);

  const rows = await db
    .select({
      referenceMonth: cashflowEntries.referenceMonth,
      amount: cashflowEntries.amount
    })
    .from(cashflowEntries)
    .where(
      and(
        eq(cashflowEntries.userId, userId),
        eq(cashflowEntries.type, 'expense'),
        eq(cashflowEntries.nature, 'essential'),
        inArray(cashflowEntries.referenceMonth, recentMonths)
      )
    );

  if (rows.length === 0) return null;

  const essentialByMonth = new Map<string, ReturnType<typeof d>>();
  for (const row of rows) {
    const prev = essentialByMonth.get(row.referenceMonth) ?? d(0);
    essentialByMonth.set(row.referenceMonth, prev.plus(d(row.amount)));
  }

  const avg = calculateRealLivingCostAverage(
    Array.from(essentialByMonth.values()).map((v) => v.toNumber())
  );
  return avg > 0 ? avg : null;
}
