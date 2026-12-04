import { d, roundCurrency, roundPercent } from '@/lib/money';

export type PatrimonyItemType =
  | 'imovel'
  | 'veiculo'
  | 'fgts_previdencia'
  | 'participacao'
  | 'reserva_fisica'
  | 'divida_avulsa'
  | 'outros';

export interface PatrimonyTypeDef {
  id: PatrimonyItemType;
  label: string;
  isLiabilityOnly?: boolean;
}

export const PATRIMONY_ITEM_TYPES: readonly PatrimonyTypeDef[] = [
  { id: 'imovel', label: 'Imóvel (Casa / Apto / Terreno / Sala)' },
  { id: 'veiculo', label: 'Veículo (Carro / Moto / Utilitário)' },
  { id: 'fgts_previdencia', label: 'FGTS / Previdência Fechada' },
  { id: 'participacao', label: 'Participação Societária / Empresa' },
  { id: 'reserva_fisica', label: 'Bens de Valor / Equipamentos' },
  { id: 'outros', label: 'Outros Direitos / Créditos a Receber' },
  { id: 'divida_avulsa', label: 'Passivo / Empréstimo Pessoal Avulso', isLiabilityOnly: true }
] as const;

export interface RawPatrimonyItemInput {
  id: number;
  itemType: PatrimonyItemType | string;
  name: string;
  acquisitionValue: number | string;
  estimatedCurrentValue: number | string;
  acquisitionDate?: string | null;
  monthlyMaintenanceCost: number | string;
  hasFinancing: boolean;
  outstandingDebtBalance: number | string;
  monthlyInstallment: number | string;
  remainingInstallments: number;
  annualInterestCet?: number | string | null;
  syncToBudget: boolean;
  irpfDescription?: string | null;
}

export interface PatrimonyItemComputedDTO {
  id: number;
  itemType: PatrimonyItemType;
  typeLabel: string;
  name: string;
  acquisitionValueBrl: number;
  estimatedCurrentValueBrl: number;
  acquisitionDate: string | null;
  appreciationBrl: number;
  appreciationPercent: number;
  monthlyMaintenanceCostBrl: number;
  hasFinancing: boolean;
  outstandingDebtBalanceBrl: number;
  netEquityValueBrl: number;
  monthlyInstallmentBrl: number;
  remainingInstallments: number;
  annualInterestCetPercent: number | null;
  totalMonthlyCarryingCostBrl: number;
  isHighCostDebt: boolean;
  syncToBudget: boolean;
  irpfDescription: string | null;
}

export interface ExpensiveLiabilityAlertDTO {
  itemId: number;
  name: string;
  outstandingDebtBalanceBrl: number;
  annualInterestCetPercent: number;
  selicBenchmarkPercent: number;
  spreadAboveSelicPercent: number;
  estimatedAnnualInterestCostBrl: number;
  educationalNote: string;
}

export interface NetWorth360SummaryDTO {
  // As 3 Gavetas Separadas
  drawer1QuickCashBrl: number;
  drawer2GrossGoodsBrl: number;
  drawer2TotalLiabilitiesBrl: number;
  drawer2NetGoodsBrl: number;
  drawer3InvestmentsBrl: number;
  // Consolidação Global 360º
  totalGrossAssets360Brl: number;
  netWorth360Brl: number;
  immobilizationPercent: number;
  debtToAssetRatioPercent: number;
  totalMonthlyCarryingCostBrl: number;
  selicBenchmarkPercent: number;
  items: PatrimonyItemComputedDTO[];
  expensiveDebtAlerts: ExpensiveLiabilityAlertDTO[];
  cvmDisclaimer: string;
}

const CVM_LIABILITY_DISCLAIMER =
  'Comparativo estritamente matemático entre o Custo Efetivo Total (CET) informado pelo usuário e a Taxa Selic de referência. Não constitui consultoria financeira, jurídica ou recomendação individualizada (CVM Res. 19/20).';

export function resolvePatrimonyTypeLabel(type: string): string {
  const found = PATRIMONY_ITEM_TYPES.find((t) => t.id === type);
  return found ? found.label : 'Outros Bens & Direitos';
}

/**
 * Consolida o Balanço Patrimonial Pessoal 360º (Gavetas 1 + 2 + 3) com `decimal.js`,
 * mantendo os pesos da Carteira de Investimentos (Gaveta 3) 100% blindados contra imobilizados.
 */
export function calculateNetWorth360(params: {
  investmentEquityBrl: number | string;
  quickCashBalanceBrl: number | string;
  items: RawPatrimonyItemInput[];
  selicAnnualPercent: number;
}): NetWorth360SummaryDTO {
  const investmentsDec = d(params.investmentEquityBrl);
  const quickCashDec = d(params.quickCashBalanceBrl);
  const selicDec = d(params.selicAnnualPercent > 0 ? params.selicAnnualPercent : 13.75);

  let grossGoodsDec = d(0);
  let totalLiabilitiesDec = d(0);
  let totalCarryingMonthlyDec = d(0);

  const computedItems: PatrimonyItemComputedDTO[] = [];
  const expensiveDebtAlerts: ExpensiveLiabilityAlertDTO[] = [];

  for (const raw of params.items) {
    const isLiabilityOnly = raw.itemType === 'divida_avulsa';
    const acqDec = isLiabilityOnly ? d(0) : d(raw.acquisitionValue);
    const estDec = isLiabilityOnly ? d(0) : d(raw.estimatedCurrentValue);
    const maintDec = d(raw.monthlyMaintenanceCost);

    const hasDebt = Boolean(raw.hasFinancing || isLiabilityOnly);
    const debtDec = hasDebt ? d(raw.outstandingDebtBalance) : d(0);
    const installmentDec = hasDebt ? d(raw.monthlyInstallment) : d(0);
    const cetDec =
      hasDebt && raw.annualInterestCet !== null && raw.annualInterestCet !== undefined && raw.annualInterestCet !== ''
        ? d(raw.annualInterestCet)
        : null;

    if (!isLiabilityOnly) {
      grossGoodsDec = grossGoodsDec.plus(estDec);
    }
    totalLiabilitiesDec = totalLiabilitiesDec.plus(debtDec);

    const itemMonthlyCarryingDec = maintDec.plus(installmentDec);
    totalCarryingMonthlyDec = totalCarryingMonthlyDec.plus(itemMonthlyCarryingDec);

    const netEquityDec = estDec.minus(debtDec);
    const appreciationDec = estDec.minus(acqDec);
    const appreciationPct =
      !isLiabilityOnly && acqDec.greaterThan(0)
        ? roundPercent(appreciationDec.div(acqDec).mul(100), 1)
        : 0;

    const isHighCostDebt = Boolean(
      debtDec.greaterThan(0) && cetDec && cetDec.greaterThan(selicDec)
    );

    if (isHighCostDebt && cetDec) {
      const spreadDec = cetDec.minus(selicDec);
      const annualInterestCostDec = debtDec.mul(cetDec.div(100));
      expensiveDebtAlerts.push({
        itemId: raw.id,
        name: raw.name,
        outstandingDebtBalanceBrl: roundCurrency(debtDec),
        annualInterestCetPercent: roundPercent(cetDec, 2),
        selicBenchmarkPercent: roundPercent(selicDec, 2),
        spreadAboveSelicPercent: roundPercent(spreadDec, 2),
        estimatedAnnualInterestCostBrl: roundCurrency(annualInterestCostDec),
        educationalNote: `O passivo "${raw.name}" possui CET informado de ${roundPercent(cetDec, 2)}% a.a. (${roundPercent(spreadDec, 2)} p.p. acima da Selic atual de ${roundPercent(selicDec, 2)}% a.a.). Na matemática antifrágil, amortizar dívidas cujo CET supera o juro básico equivale a obter retorno líquido garantido igual à taxa da dívida eliminada.`
      });
    }

    computedItems.push({
      id: raw.id,
      itemType: (raw.itemType as PatrimonyItemType) || 'outros',
      typeLabel: resolvePatrimonyTypeLabel(raw.itemType),
      name: raw.name,
      acquisitionValueBrl: roundCurrency(acqDec),
      estimatedCurrentValueBrl: roundCurrency(estDec),
      acquisitionDate: raw.acquisitionDate || null,
      appreciationBrl: roundCurrency(appreciationDec),
      appreciationPercent: appreciationPct,
      monthlyMaintenanceCostBrl: roundCurrency(maintDec),
      hasFinancing: hasDebt,
      outstandingDebtBalanceBrl: roundCurrency(debtDec),
      netEquityValueBrl: roundCurrency(netEquityDec),
      monthlyInstallmentBrl: roundCurrency(installmentDec),
      remainingInstallments: Math.max(0, Number(raw.remainingInstallments || 0)),
      annualInterestCetPercent: cetDec ? roundPercent(cetDec, 2) : null,
      totalMonthlyCarryingCostBrl: roundCurrency(itemMonthlyCarryingDec),
      isHighCostDebt,
      syncToBudget: Boolean(raw.syncToBudget),
      irpfDescription: raw.irpfDescription || null
    });
  }

  const netGoodsDec = grossGoodsDec.minus(totalLiabilitiesDec);
  const totalGross360Dec = investmentsDec.plus(quickCashDec).plus(grossGoodsDec);
  const netWorth360Dec = totalGross360Dec.minus(totalLiabilitiesDec);

  const immobilizationPct = totalGross360Dec.greaterThan(0)
    ? roundPercent(grossGoodsDec.div(totalGross360Dec).mul(100), 1)
    : 0;

  const debtRatioPct = totalGross360Dec.greaterThan(0)
    ? roundPercent(totalLiabilitiesDec.div(totalGross360Dec).mul(100), 1)
    : 0;

  expensiveDebtAlerts.sort((a, b) => b.spreadAboveSelicPercent - a.spreadAboveSelicPercent);

  return {
    drawer1QuickCashBrl: roundCurrency(quickCashDec),
    drawer2GrossGoodsBrl: roundCurrency(grossGoodsDec),
    drawer2TotalLiabilitiesBrl: roundCurrency(totalLiabilitiesDec),
    drawer2NetGoodsBrl: roundCurrency(netGoodsDec),
    drawer3InvestmentsBrl: roundCurrency(investmentsDec),
    totalGrossAssets360Brl: roundCurrency(totalGross360Dec),
    netWorth360Brl: roundCurrency(netWorth360Dec),
    immobilizationPercent: immobilizationPct,
    debtToAssetRatioPercent: debtRatioPct,
    totalMonthlyCarryingCostBrl: roundCurrency(totalCarryingMonthlyDec),
    selicBenchmarkPercent: roundPercent(selicDec, 2),
    items: computedItems,
    expensiveDebtAlerts,
    cvmDisclaimer: CVM_LIABILITY_DISCLAIMER
  };
}
