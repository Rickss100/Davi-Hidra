import { d, roundCurrency, roundPercent } from '@/lib/money';

export type CashflowEntryType = 'income' | 'expense';
export type CashflowNature = 'income' | 'essential' | 'lifestyle' | 'leak';

export interface CashflowCategoryDef {
  id: string;
  label: string;
  defaultType: CashflowEntryType;
  defaultNature: CashflowNature;
}

export const CASHFLOW_CATEGORIES: readonly CashflowCategoryDef[] = [
  { id: 'salario', label: 'Salário / Pro-Labore', defaultType: 'income', defaultNature: 'income' },
  { id: 'renda_extra', label: 'Renda Extra / Plantão / Bônus', defaultType: 'income', defaultNature: 'income' },
  { id: 'aluguel_recebido', label: 'Aluguel / Receita Patrimonial', defaultType: 'income', defaultNature: 'income' },
  { id: 'moradia', label: 'Moradia (Aluguel / Condomínio / Luz)', defaultType: 'expense', defaultNature: 'essential' },
  { id: 'mercado', label: 'Supermercado & Feira', defaultType: 'expense', defaultNature: 'essential' },
  { id: 'transporte', label: 'Transporte & Combustível', defaultType: 'expense', defaultNature: 'essential' },
  { id: 'saude', label: 'Saúde & Farmácia', defaultType: 'expense', defaultNature: 'essential' },
  { id: 'educacao', label: 'Educação & Cursos', defaultType: 'expense', defaultNature: 'essential' },
  { id: 'financiamento', label: 'Parcela Financiamento / Dívida', defaultType: 'expense', defaultNature: 'essential' },
  { id: 'manutencao_bens', label: 'Manutenção de Bens (IPVA / Seguro)', defaultType: 'expense', defaultNature: 'essential' },
  { id: 'lazer', label: 'Lazer, Viagens & Restaurantes', defaultType: 'expense', defaultNature: 'lifestyle' },
  { id: 'vestuario_compras', label: 'Compras Pessoais & Vestuário', defaultType: 'expense', defaultNature: 'lifestyle' },
  { id: 'delivery_impulso', label: 'Delivery, Cafés & Compras por Impulso', defaultType: 'expense', defaultNature: 'leak' },
  { id: 'assinaturas_ociosas', label: 'Assinaturas Pouco Usadas / Tarifas', defaultType: 'expense', defaultNature: 'leak' },
  { id: 'juros_multas', label: 'Juros de Cartão / Multas / Atrasos', defaultType: 'expense', defaultNature: 'leak' },
  { id: 'outros', label: 'Outros Lançamentos', defaultType: 'expense', defaultNature: 'lifestyle' }
] as const;

export interface RawCashflowEntryInput {
  id: number;
  referenceMonth: string;
  entryDate: string;
  type: CashflowEntryType;
  nature: CashflowNature;
  category: string;
  title: string;
  amount: number | string;
  recurringItemId?: number | null;
  notes?: string | null;
}

export interface CategoryBreakdownRowDTO {
  category: string;
  label: string;
  nature: CashflowNature;
  amountBrl: number;
  shareOfExpensesPercent: number;
}

export interface LeakImpactSimulationDTO {
  hasExpenseEntries: boolean;
  hasLeaks: boolean;
  totalLeakMonthlyBrl: number;
  redirected50PercentMonthlyBrl: number;
  projected10YearsCapitalBrl: number;
  estimatedMonthlyPassiveIncome10yBrl: number;
  topLeakCategories: Array<{ label: string; amountBrl: number }>;
  educationalMessage: string;
  cvmDisclaimer: string;
}

export interface MonthlyCashflowSummaryDTO {
  referenceMonth: string;
  quickCashBalanceBrl: number;
  quickCashNotes: string | null;
  totalIncomeBrl: number;
  essentialExpensesBrl: number;
  lifestyleExpensesBrl: number;
  leakExpensesBrl: number;
  totalExpensesBrl: number;
  netBalanceBrl: number;
  investableSurplusBrl: number;
  savingsRatePercent: number;
  categoryBreakdown: CategoryBreakdownRowDTO[];
  leakSimulation: LeakImpactSimulationDTO;
}

const CVM_EDUCATIONAL_DISCLAIMER =
  'Simulação matemática exclusivamente educativa e de organização financeira pessoal. Rentabilidade projetada ilustrativa; não constitui recomendação de investimento (CVM Res. 19/20).';

export function resolveCategoryLabel(categoryId: string): string {
  const found = CASHFLOW_CATEGORIES.find((c) => c.id === categoryId);
  return found ? found.label : categoryId;
}

/**
 * Consolida com precisão bancária (`decimal.js`) o fluxo de caixa do mês (Gaveta 1),
 * mantendo separação estrita em relação à custódia de investimentos (Gaveta 3).
 */
export function calculateMonthlyCashflowSummary(params: {
  referenceMonth: string;
  entries: RawCashflowEntryInput[];
  quickCashBalance?: number | string | null;
  quickCashNotes?: string | null;
  annualReferenceRatePercent?: number;
}): MonthlyCashflowSummaryDTO {
  let incomeDec = d(0);
  let essentialDec = d(0);
  let lifestyleDec = d(0);
  let leakDec = d(0);

  const byCategory = new Map<string, { amount: ReturnType<typeof d>; nature: CashflowNature }>();

  for (const item of params.entries) {
    const amt = d(item.amount);
    if (amt.lessThanOrEqualTo(0)) continue;

    if (item.type === 'income') {
      incomeDec = incomeDec.plus(amt);
      continue;
    }

    const effectiveNature: CashflowNature =
      item.nature === 'leak' || item.nature === 'lifestyle' || item.nature === 'essential'
        ? item.nature
        : 'essential';

    if (effectiveNature === 'essential') {
      essentialDec = essentialDec.plus(amt);
    } else if (effectiveNature === 'lifestyle') {
      lifestyleDec = lifestyleDec.plus(amt);
    } else {
      leakDec = leakDec.plus(amt);
    }

    const prev = byCategory.get(item.category);
    if (prev) {
      byCategory.set(item.category, {
        amount: prev.amount.plus(amt),
        nature: prev.nature === 'leak' || effectiveNature === 'leak' ? 'leak' : effectiveNature
      });
    } else {
      byCategory.set(item.category, { amount: amt, nature: effectiveNature });
    }
  }

  const totalExpensesDec = essentialDec.plus(lifestyleDec).plus(leakDec);
  const netBalanceDec = incomeDec.minus(totalExpensesDec);
  const investableSurplusDec = netBalanceDec.greaterThan(0) ? netBalanceDec : d(0);
  const savingsRateDec = incomeDec.greaterThan(0)
    ? investableSurplusDec.div(incomeDec).mul(100)
    : d(0);

  const categoryBreakdown: CategoryBreakdownRowDTO[] = Array.from(byCategory.entries())
    .map(([category, info]) => ({
      category,
      label: resolveCategoryLabel(category),
      nature: info.nature,
      amountBrl: roundCurrency(info.amount),
      shareOfExpensesPercent: totalExpensesDec.greaterThan(0)
        ? roundPercent(info.amount.div(totalExpensesDec).mul(100), 1)
        : 0
    }))
    .sort((a, b) => b.amountBrl - a.amountBrl);

  // Simulador Detector de Ralos Financeiros (120 meses a juros compostos conservadores)
  const annualRate = Math.max(6, Math.min(18, params.annualReferenceRatePercent ?? 10.5));
  const monthlyRateDec = d(Math.pow(1 + annualRate / 100, 1 / 12) - 1);
  const months = 120;
  const redirectedDec = leakDec.mul('0.5');

  // Valor Futuro de Série Uniforme: PMT * [((1 + i)^n - 1) / i]
  let fv10yDec = d(0);
  if (redirectedDec.greaterThan(0) && monthlyRateDec.greaterThan(0)) {
    const compoundFactor = d(1).plus(monthlyRateDec).pow(months);
    fv10yDec = redirectedDec.mul(compoundFactor.minus(1).div(monthlyRateDec));
  }
  const passive10yMonthlyDec = fv10yDec.mul('0.0075'); // 0,75% a.m. conservador líquido

  const topLeakCategories = categoryBreakdown
    .filter((c) => c.nature === 'leak')
    .slice(0, 3)
    .map((c) => ({ label: c.label, amountBrl: c.amountBrl }));

  const hasExpenseEntries = totalExpensesDec.greaterThan(0);
  const hasLeaks = leakDec.greaterThan(0);
  const redirectedBrl = roundCurrency(redirectedDec);
  const projected10yBrl = roundCurrency(fv10yDec);
  const passive10yBrl = roundCurrency(passive10yMonthlyDec);

  const educationalMessage = !hasExpenseEntries
    ? 'Nenhum lançamento neste mês — registre suas despesas fixas ou gastos do dia a dia para ativar o Detector Antifrágil de Ralos Financeiros.'
    : hasLeaks
      ? `Você identificou R$ ${roundCurrency(leakDec).toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em ralos financeiros neste mês. Enxugando apenas metade disso (R$ ${redirectedBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês) para aportar com constância, o efeito bola de neve pode acumular cerca de R$ ${projected10yBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })} em 10 anos (~R$ ${passive10yBrl.toLocaleString('pt-BR', { minimumFractionDigits: 2 })}/mês de renda passiva estimada).`
      : 'Parabéns! Com suas despesas do mês registradas, nenhum gasto foi classificado como ralo financeiro. Todo excedente do seu orçamento está livre para acelerar seus aportes.';

  return {
    referenceMonth: params.referenceMonth,
    quickCashBalanceBrl: roundCurrency(params.quickCashBalance ?? 0),
    quickCashNotes: params.quickCashNotes ?? null,
    totalIncomeBrl: roundCurrency(incomeDec),
    essentialExpensesBrl: roundCurrency(essentialDec),
    lifestyleExpensesBrl: roundCurrency(lifestyleDec),
    leakExpensesBrl: roundCurrency(leakDec),
    totalExpensesBrl: roundCurrency(totalExpensesDec),
    netBalanceBrl: roundCurrency(netBalanceDec),
    investableSurplusBrl: roundCurrency(investableSurplusDec),
    savingsRatePercent: roundPercent(savingsRateDec, 1),
    categoryBreakdown,
    leakSimulation: {
      hasExpenseEntries,
      hasLeaks,
      totalLeakMonthlyBrl: roundCurrency(leakDec),
      redirected50PercentMonthlyBrl: redirectedBrl,
      projected10YearsCapitalBrl: projected10yBrl,
      estimatedMonthlyPassiveIncome10yBrl: passive10yBrl,
      topLeakCategories,
      educationalMessage,
      cvmDisclaimer: CVM_EDUCATIONAL_DISCLAIMER
    }
  };
}

/**
 * Calcula a média aritmética exata (`decimal.js`) do Custo de Vida Essencial nos meses ativos,
 * permitindo calibrar a meta da Reserva de Emergência com base na realidade e não no palpite.
 */
export function calculateRealLivingCostAverage(monthlyEssentialTotals: Array<number | string>): number {
  const valid = monthlyEssentialTotals
    .map((v) => d(v))
    .filter((v) => v.greaterThan(0));

  if (valid.length === 0) return 0;
  const sum = valid.reduce((acc, cur) => acc.plus(cur), d(0));
  return roundCurrency(sum.div(valid.length));
}
