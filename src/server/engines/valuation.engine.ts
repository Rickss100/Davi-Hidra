import { d, roundCurrency, roundPercent } from '@/lib/money';
import { isBestSectorAsset } from '@/components/radar/radar-matcher';

export type ValuationSignal = 'DESCONTADA' | 'PRECO_JUSTO' | 'ESTICADA';
export type ValuationRecommendedModel = 'DDM_GORDON' | 'FCFF_DAMODARAN';

export interface ValuationProjectionRow {
  yearIndex: number;
  label: string;
  projectedFlowBrl: number;
  presentValueBrl: number;
}

export interface SensitivityMatrixRow {
  discountRatePercent: number;
  cells: {
    growthPercent: number;
    fairPriceBrl: number;
    upsidePercent: number;
    signal: ValuationSignal;
  }[];
}

export interface GordonDDMInput {
  ticker: string;
  currentPrice: number;
  /** Lucro líquido dos últimos 5 anos (Ano 1 a Ano 5) em R$ */
  netIncomeYears: [number, number, number, number, number];
  /** ROE Médio (%) - ex: 16.69 */
  averageRoePercent: number;
  /** Payout Médio (%) - ex: 61 */
  averagePayoutPercent: number;
  /** Crescimento Perene na perpetuidade (%) - ex: 2.0 */
  perpetualGrowthPercent: number;
  /** Taxa Livre de Risco Real (Tesouro IPCA+ 10 anos %) - ex: 6.20 */
  riskFreeIpcaRatePercent: number;
  /** Prêmio de Risco de Mercado (%) - ex: 6.00 */
  equityRiskPremiumPercent: number;
  /** Total de ações emitidas */
  totalShares: number;
  /** Margem de segurança desejada (%) - padrão 15% */
  safetyMarginPercent?: number;
  /** Permite sobrescrever manualmente o growth anual se desejado */
  overrideAnnualGrowthPercent?: number | null;
}

export interface GordonDDMResult {
  model: 'DDM_GORDON';
  ticker: string;
  currentPrice: number;
  averageNetIncomeBrl: number;
  averageRoePercent: number;
  averagePayoutPercent: number;
  retentionRatePercent: number;
  annualGrowthPercent: number;
  perpetualGrowthPercent: number;
  discountRateKePercent: number;
  baseDividendTotalBrl: number;
  projections: ValuationProjectionRow[];
  perpetuityProjectedFlowBrl: number;
  perpetuityNominalValueBrl: number;
  perpetuityPresentValueBrl: number;
  fairEnterpriseEquityBrl: number;
  totalShares: number;
  fairPricePerShareBrl: number;
  ceilingPriceBrl: number;
  upsidePercent: number;
  impliedMarginOfSafetyPercent: number;
  signal: ValuationSignal;
  scenarioNumber: 1 | 2 | 3;
  scenarioTitle: string;
  scenarioDescription: string;
  treasuryComparisonText: string;
  sensitivityMatrix: SensitivityMatrixRow[];
}

export interface TaxYearRowInput {
  yearLabel: string;
  netIncomeBrl: number;
  irCsllBrl: number;
}

export interface DamodaranFCFFInput {
  ticker: string;
  currentPrice: number;
  /** Histórico de 3 anos para cálculo da Alíquota Efetiva Média (Lucro Líquido + IR/CSLL = LAIR) */
  taxYears: [TaxYearRowInput, TaxYearRowInput, TaxYearRowInput];
  /** EBIT (Lucro Operacional antes de juros e impostos) em R$ */
  ebitBrl: number;
  /** Depreciação e Amortização (+) em R$ */
  depreciationAmortizationBrl: number;
  /** CAPEX - Investimentos em Bens de Capital (-) em R$ */
  capexBrl: number;
  /** Variação do Capital de Giro (+/-) em R$ */
  workingCapitalChangeBrl: number;
  /** Patrimônio Líquido Consolidado em R$ */
  bookEquityBrl: number;
  /** Dívida Bruta em R$ */
  grossDebtBrl: number;
  /** Dívida Líquida em R$ */
  netDebtBrl: number;
  /** Despesas Financeiras Anuais em R$ */
  financialExpensesBrl: number;
  /** Taxa Livre de Risco Nominal (Selic / Tesouro %) - ex: 13.75 */
  riskFreeRatePercent: number;
  /** Prêmio de Risco de Mercado Brasil (Damodaran ERP %) - ex: 7.47 */
  marketRiskPremiumPercent: number;
  /** Beta da ação - ex: 0.41 */
  beta: number;
  /** Taxa de crescimento explícito nos próximos 5 anos (%) - ex: 5.0 */
  growth5yPercent: number;
  /** Taxa de crescimento na perenidade (%) - ex: 1.5 */
  perpetualGrowthPercent: number;
  /** Número total de papéis (ações) */
  totalShares: number;
  /** Margem de segurança desejada (%) - padrão 15% */
  safetyMarginPercent?: number;
}

export interface DamodaranFCFFResult {
  model: 'FCFF_DAMODARAN';
  ticker: string;
  currentPrice: number;
  taxBreakdown: {
    yearLabel: string;
    netIncomeBrl: number;
    irCsllBrl: number;
    lairBrl: number;
    effectiveRatePercent: number;
  }[];
  averageEffectiveTaxRatePercent: number;
  oneMinusT: number;
  nopatBrl: number;
  baseFcffBrl: number;
  equityWeightWe: number;
  debtWeightWd: number;
  costOfEquityKePercent: number;
  costOfDebtKdBeforeTaxPercent: number;
  costOfDebtKdAfterTaxPercent: number;
  waccPercent: number;
  growth5yPercent: number;
  perpetualGrowthPercent: number;
  projections: ValuationProjectionRow[];
  perpetuityProjectedFlowBrl: number;
  perpetuityNominalValueBrl: number;
  perpetuityPresentValueBrl: number;
  enterpriseValueEvBrl: number;
  netDebtBrl: number;
  fairEquityValueBrl: number;
  totalShares: number;
  fairPriceBeforeDebtPerShareBrl: number;
  fairPricePerShareBrl: number;
  ceilingPriceBrl: number;
  upsidePercent: number;
  impliedMarginOfSafetyPercent: number;
  signal: ValuationSignal;
  scenarioNumber: 1 | 2 | 3;
  scenarioTitle: string;
  scenarioDescription: string;
  treasuryComparisonText: string;
  sensitivityMatrix: SensitivityMatrixRow[];
}

export interface ClassicMultiplesValuation {
  lpa: number;
  vpa: number;
  dpa12m: number;
  grahamFairPriceBrl: number | null;
  grahamUpsidePercent: number | null;
  bazinCeilingPrice6PercentBrl: number | null;
  bazinUpsidePercent: number | null;
  earningsYieldPercent: number | null;
}

export interface QuickAssetValuationBadge {
  ticker: string;
  recommendedModel: ValuationRecommendedModel;
  fairPriceBrl: number;
  ceilingPriceBrl: number;
  currentPriceBrl: number;
  upsidePercent: number;
  marginOfSafetyPercent: number;
  signal: ValuationSignal;
  scenarioNumber: 1 | 2 | 3;
  shortLabel: string;
  summaryReason: string;
}

/**
 * Classifica o Semáforo de Decisão (Cenários 1, 2 e 3 das planilhas de Valuation)
 */
export function classifyValuationSignal(params: {
  currentPrice: number;
  fairPrice: number;
  safetyMarginPercent?: number;
  discountRatePercent: number;
}): {
  signal: ValuationSignal;
  scenarioNumber: 1 | 2 | 3;
  scenarioTitle: string;
  scenarioDescription: string;
  treasuryComparisonText: string;
  ceilingPriceBrl: number;
  upsidePercent: number;
  impliedMarginOfSafetyPercent: number;
} {
  const marginTarget = params.safetyMarginPercent ?? 15;
  const current = Math.max(0.01, params.currentPrice);
  const fair = Math.max(0, params.fairPrice);

  const ceilingPriceBrl = roundCurrency(d(fair).mul(d(1).minus(d(marginTarget).div(100))));
  const upsidePercent =
    current > 0 && fair > 0
      ? roundPercent(d(fair).minus(current).div(current).mul(100))
      : -100;
  const impliedMarginOfSafetyPercent =
    fair > 0 ? roundPercent(d(fair).minus(current).div(fair).mul(100)) : -100;

  if (current <= ceilingPriceBrl || impliedMarginOfSafetyPercent >= marginTarget) {
    return {
      signal: 'DESCONTADA',
      scenarioNumber: 1,
      scenarioTitle: 'CENÁRIO 1: Ação Abaixo do Preço Teto (Descontada)',
      scenarioDescription: `A cotação atual (R$ ${current.toFixed(2)}) oferece Margem de Segurança de ${impliedMarginOfSafetyPercent.toFixed(1)}% em relação ao Valor Justo (R$ ${fair.toFixed(2)}). Janela favorável para aporte.`,
      treasuryComparisonText: `Retorno implícito projetado supera a Taxa Livre de Risco + Prêmio (${params.discountRatePercent.toFixed(2)}% a.a.) com folga.`,
      ceilingPriceBrl,
      upsidePercent,
      impliedMarginOfSafetyPercent
    };
  }

  if (current <= fair) {
    return {
      signal: 'PRECO_JUSTO',
      scenarioNumber: 2,
      scenarioTitle: 'CENÁRIO 2: Ação Próxima ao Preço Justo (Neutro)',
      scenarioDescription: `A cotação atual (R$ ${current.toFixed(2)}) está abaixo do Valor Justo (R$ ${fair.toFixed(2)}), porém com margem de segurança estreita (${impliedMarginOfSafetyPercent.toFixed(1)}%). Aportar de forma moderada se estiver distante da meta.`,
      treasuryComparisonText: `Remunera exatamente o custo de oportunidade (${params.discountRatePercent.toFixed(2)}% a.a.), sem desconto extraordinário.`,
      ceilingPriceBrl,
      upsidePercent,
      impliedMarginOfSafetyPercent
    };
  }

  return {
    signal: 'ESTICADA',
    scenarioNumber: 3,
    scenarioTitle: 'CENÁRIO 3: Ação Acima do Preço Justo (Esticada / Cara)',
    scenarioDescription: `A cotação atual (R$ ${current.toFixed(2)}) ultrapassou o Valor Justo projetado (R$ ${fair.toFixed(2)}). Aportar neste patamar comprime seu retorno futuro.`,
    treasuryComparisonText: `Custo de Oportunidade Desfavorável: no preço atual, o ativo rende proporcionalmente menos que o Tesouro Direto ajustado ao risco (${params.discountRatePercent.toFixed(2)}% a.a.).`,
    ceilingPriceBrl,
    upsidePercent,
    impliedMarginOfSafetyPercent
  };
}

/**
 * 1. Motor do Modelo de Desconto de Dividendos (DDM - Gordon 2 Estágios)
 * Ideal para Bancos, Seguradoras, Elétricas, Saneamento e Telecom (Setores BEST)
 */
export function calculateGordonDDM(input: GordonDDMInput): GordonDDMResult {
  const validYears = input.netIncomeYears.filter((v) => Number.isFinite(v) && v > 0);
  const sumIncome = validYears.reduce((acc, v) => acc.plus(v), d(0));
  const averageNetIncomeBrl =
    validYears.length > 0 ? roundCurrency(sumIncome.div(validYears.length)) : 0;

  const roe = Math.max(0, Math.min(60, input.averageRoePercent));
  const payout = Math.max(5, Math.min(100, input.averagePayoutPercent));
  const retentionRatePercent = roundPercent(d(100).minus(payout));

  // Growth Anual = ROE * Retenção (limitado entre 0% e 18% por prudência fundamentalista)
  const rawAnnualGrowth =
    input.overrideAnnualGrowthPercent !== undefined && input.overrideAnnualGrowthPercent !== null
      ? input.overrideAnnualGrowthPercent
      : d(roe).mul(retentionRatePercent).div(100).toNumber();
  const annualGrowthPercent = roundPercent(Math.max(0, Math.min(18, rawAnnualGrowth)));

  // Taxa de Desconto Ke = IPCA+ 10 anos + Prêmio de Risco
  const rawKe = d(input.riskFreeIpcaRatePercent).plus(input.equityRiskPremiumPercent).toNumber();
  const discountRateKePercent = roundPercent(Math.max(6, rawKe));

  // Growth Perene travado para ser sempre menor que Ke - 1.5% e no máximo 4.5%
  const maxSafePerp = Math.min(4.5, discountRateKePercent - 1.5);
  const perpetualGrowthPercent = roundPercent(
    Math.max(0, Math.min(maxSafePerp, input.perpetualGrowthPercent))
  );

  // Dividendo base do ano 0 (Média Lucro * Payout)
  const baseDividendTotalBrl = roundCurrency(
    d(averageNetIncomeBrl).mul(d(payout).div(100))
  );

  const g1Dec = d(annualGrowthPercent).div(100);
  const gPerpDec = d(perpetualGrowthPercent).div(100);
  const keDec = d(discountRateKePercent).div(100);

  const projections: ValuationProjectionRow[] = [];
  let sumPvExplicit = d(0);
  let lastProjectedDividend = d(baseDividendTotalBrl);

  for (let year = 1; year <= 5; year++) {
    lastProjectedDividend = lastProjectedDividend.mul(d(1).plus(g1Dec));
    const discountFactor = d(1).plus(keDec).pow(year);
    const pv = lastProjectedDividend.div(discountFactor);
    sumPvExplicit = sumPvExplicit.plus(pv);

    projections.push({
      yearIndex: year,
      label: `Ano ${year}`,
      projectedFlowBrl: roundCurrency(lastProjectedDividend),
      presentValueBrl: roundCurrency(pv)
    });
  }

  // Perenidade de Gordon no Ano 5: D6 / (Ke - g_perp), descontado por (1 + Ke)^5
  const d6 = lastProjectedDividend.mul(d(1).plus(gPerpDec));
  const keMinusG = keDec.minus(gPerpDec);
  const terminalNominal = keMinusG.gt(0.005) ? d6.div(keMinusG) : d(0);
  const terminalPv = terminalNominal.div(d(1).plus(keDec).pow(5));

  const fairEnterpriseEquity = sumPvExplicit.plus(terminalPv);
  const shares = Math.max(1, input.totalShares);
  const fairPricePerShareBrl = roundCurrency(fairEnterpriseEquity.div(shares));

  const classification = classifyValuationSignal({
    currentPrice: input.currentPrice,
    fairPrice: fairPricePerShareBrl,
    safetyMarginPercent: input.safetyMarginPercent,
    discountRatePercent: discountRateKePercent
  });

  // Matriz de Sensibilidade 3x3 (variando Ke em -1%, 0, +1% e Growth Perene em -0.5%, 0, +0.5%)
  const keDeltas = [-1, 0, 1];
  const gDeltas = [-0.5, 0, 0.5];
  const sensitivityMatrix: SensitivityMatrixRow[] = keDeltas.map((dKe) => {
    const testKePct = roundPercent(Math.max(perpetualGrowthPercent + 1.5, discountRateKePercent + dKe));
    const testKeDec = d(testKePct).div(100);

    const cells = gDeltas.map((dG) => {
      const testGPct = roundPercent(
        Math.max(0, Math.min(testKePct - 1.2, perpetualGrowthPercent + dG))
      );
      const testGDec = d(testGPct).div(100);

      let pvSum = d(0);
      let projDiv = d(baseDividendTotalBrl);
      for (let y = 1; y <= 5; y++) {
        projDiv = projDiv.mul(d(1).plus(g1Dec));
        pvSum = pvSum.plus(projDiv.div(d(1).plus(testKeDec).pow(y)));
      }
      const nextDiv = projDiv.mul(d(1).plus(testGDec));
      const tv = nextDiv.div(testKeDec.minus(testGDec));
      const pvTv = tv.div(d(1).plus(testKeDec).pow(5));
      const cellFair = roundCurrency(pvSum.plus(pvTv).div(shares));
      const cellClass = classifyValuationSignal({
        currentPrice: input.currentPrice,
        fairPrice: cellFair,
        safetyMarginPercent: input.safetyMarginPercent,
        discountRatePercent: testKePct
      });

      return {
        growthPercent: testGPct,
        fairPriceBrl: cellFair,
        upsidePercent: cellClass.upsidePercent,
        signal: cellClass.signal
      };
    });

    return {
      discountRatePercent: testKePct,
      cells
    };
  });

  return {
    model: 'DDM_GORDON',
    ticker: input.ticker.toUpperCase(),
    currentPrice: input.currentPrice,
    averageNetIncomeBrl,
    averageRoePercent: roundPercent(roe),
    averagePayoutPercent: roundPercent(payout),
    retentionRatePercent,
    annualGrowthPercent,
    perpetualGrowthPercent,
    discountRateKePercent,
    baseDividendTotalBrl,
    projections,
    perpetuityProjectedFlowBrl: roundCurrency(d6),
    perpetuityNominalValueBrl: roundCurrency(terminalNominal),
    perpetuityPresentValueBrl: roundCurrency(terminalPv),
    fairEnterpriseEquityBrl: roundCurrency(fairEnterpriseEquity),
    totalShares: shares,
    fairPricePerShareBrl,
    ceilingPriceBrl: classification.ceilingPriceBrl,
    upsidePercent: classification.upsidePercent,
    impliedMarginOfSafetyPercent: classification.impliedMarginOfSafetyPercent,
    signal: classification.signal,
    scenarioNumber: classification.scenarioNumber,
    scenarioTitle: classification.scenarioTitle,
    scenarioDescription: classification.scenarioDescription,
    treasuryComparisonText: classification.treasuryComparisonText,
    sensitivityMatrix
  };
}

/**
 * 2. Motor do Fluxo de Caixa Livre para a Firma (FCFF / WACC de Aswath Damodaran)
 * Ideal para empresas industriais, varejo, tecnologia, saúde e serviços não-financeiros
 */
export function calculateDamodaranFCFF(input: DamodaranFCFFInput): DamodaranFCFFResult {
  // 1. Alíquota Efetiva dos últimos 3 anos
  const taxBreakdown = input.taxYears.map((row) => {
    const lair = d(row.netIncomeBrl).plus(row.irCsllBrl);
    const rate =
      lair.gt(0) && row.irCsllBrl >= 0
        ? roundPercent(d(row.irCsllBrl).div(lair).mul(100))
        : 24.0;
    return {
      yearLabel: row.yearLabel,
      netIncomeBrl: row.netIncomeBrl,
      irCsllBrl: row.irCsllBrl,
      lairBrl: roundCurrency(lair),
      effectiveRatePercent: Math.min(45, Math.max(0, rate))
    };
  });

  const avgTaxRate =
    taxBreakdown.reduce((acc, r) => acc + r.effectiveRatePercent, 0) /
    Math.max(1, taxBreakdown.length);
  const averageEffectiveTaxRatePercent = roundPercent(avgTaxRate);
  const oneMinusT = Number(d(1).minus(d(averageEffectiveTaxRatePercent).div(100)).toFixed(3));

  // 2. NOPAT e FCFF Base
  const nopatBrl = roundCurrency(d(input.ebitBrl).mul(oneMinusT));
  const baseFcffBrl = roundCurrency(
    d(nopatBrl)
      .plus(input.depreciationAmortizationBrl)
      .minus(input.capexBrl)
      .minus(input.workingCapitalChangeBrl)
  );

  // 3. Pesos da Estrutura de Capital (We e Wd)
  const equityVal = Math.max(0, input.bookEquityBrl);
  const grossDebtVal = Math.max(0, input.grossDebtBrl);
  const totalCapital = equityVal + grossDebtVal;
  const equityWeightWe =
    totalCapital > 0 ? Number(d(equityVal).div(totalCapital).toFixed(2)) : 1;
  const debtWeightWd = Number(d(1).minus(equityWeightWe).toFixed(2));

  // 4. Custo de Capital Próprio (Ke via CAPM = Rf + Beta * ERP)
  const costOfEquityKePercent = roundPercent(
    d(input.riskFreeRatePercent).plus(d(input.beta).mul(input.marketRiskPremiumPercent))
  );

  // 5. Custo de Capital de Terceiros (Kd = (Despesas Financeiras / Dívida Bruta) * (1 - T))
  const kdBeforeTax =
    grossDebtVal > 0
      ? d(input.financialExpensesBrl).div(grossDebtVal).mul(100).toNumber()
      : input.riskFreeRatePercent;
  const costOfDebtKdBeforeTaxPercent = roundPercent(Math.min(40, Math.max(0, kdBeforeTax)));
  const costOfDebtKdAfterTaxPercent = roundPercent(
    d(costOfDebtKdBeforeTaxPercent).mul(oneMinusT)
  );

  // 6. WACC = We * Ke + Wd * Kd_after_tax
  const rawWacc = d(equityWeightWe)
    .mul(costOfEquityKePercent)
    .plus(d(debtWeightWd).mul(costOfDebtKdAfterTaxPercent))
    .toNumber();
  const waccPercent = roundPercent(Math.max(6, rawWacc));

  // 7. Taxas de crescimento (5 anos e perpetuidade)
  const growth5yPercent = roundPercent(Math.max(-10, Math.min(25, input.growth5yPercent)));
  const maxPerp = Math.min(4.5, waccPercent - 1.5);
  const perpetualGrowthPercent = roundPercent(
    Math.max(0, Math.min(maxPerp, input.perpetualGrowthPercent))
  );

  const g1Dec = d(growth5yPercent).div(100);
  const gPerpDec = d(perpetualGrowthPercent).div(100);
  const waccDec = d(waccPercent).div(100);

  // 8. Projeção de 5 Anos + Perenidade
  const projections: ValuationProjectionRow[] = [];
  let sumPvExplicit = d(0);
  let currentFcff = d(Math.max(0, baseFcffBrl));

  for (let year = 1; year <= 5; year++) {
    currentFcff = currentFcff.mul(d(1).plus(g1Dec));
    const discountFactor = d(1).plus(waccDec).pow(year);
    const pv = currentFcff.div(discountFactor);
    sumPvExplicit = sumPvExplicit.plus(pv);

    projections.push({
      yearIndex: year,
      label: `Ano ${year}`,
      projectedFlowBrl: roundCurrency(currentFcff),
      presentValueBrl: roundCurrency(pv)
    });
  }

  // Perenidade FCFF_6 / (WACC - g_perp)
  const fcff6 = currentFcff.mul(d(1).plus(gPerpDec));
  const waccMinusG = waccDec.minus(gPerpDec);
  const terminalNominal = waccMinusG.gt(0.005) ? fcff6.div(waccMinusG) : d(0);
  const terminalPv = terminalNominal.div(d(1).plus(waccDec).pow(5));

  const enterpriseValueEv = sumPvExplicit.plus(terminalPv);
  const diffEquity = enterpriseValueEv.minus(input.netDebtBrl);
  const fairEquityValue = diffEquity.gt(0) ? diffEquity : d(0);

  const shares = Math.max(1, input.totalShares);
  const fairPriceBeforeDebtPerShareBrl = roundCurrency(enterpriseValueEv.div(shares));
  const fairPricePerShareBrl = roundCurrency(fairEquityValue.div(shares));

  const classification = classifyValuationSignal({
    currentPrice: input.currentPrice,
    fairPrice: fairPricePerShareBrl,
    safetyMarginPercent: input.safetyMarginPercent,
    discountRatePercent: waccPercent
  });

  // 9. Matriz de Sensibilidade 3x3 (variando WACC em -1%, 0, +1% e g_perp em -0.5%, 0, +0.5%)
  const waccDeltas = [-1, 0, 1];
  const gDeltas = [-0.5, 0, 0.5];
  const sensitivityMatrix: SensitivityMatrixRow[] = waccDeltas.map((dWacc) => {
    const testWaccPct = roundPercent(
      Math.max(perpetualGrowthPercent + 1.5, waccPercent + dWacc)
    );
    const testWaccDec = d(testWaccPct).div(100);

    const cells = gDeltas.map((dG) => {
      const testGPct = roundPercent(
        Math.max(0, Math.min(testWaccPct - 1.2, perpetualGrowthPercent + dG))
      );
      const testGDec = d(testGPct).div(100);

      let pvSum = d(0);
      let projFlow = d(Math.max(0, baseFcffBrl));
      for (let y = 1; y <= 5; y++) {
        projFlow = projFlow.mul(d(1).plus(g1Dec));
        pvSum = pvSum.plus(projFlow.div(d(1).plus(testWaccDec).pow(y)));
      }
      const nextFlow = projFlow.mul(d(1).plus(testGDec));
      const tv = nextFlow.div(testWaccDec.minus(testGDec));
      const pvTv = tv.div(d(1).plus(testWaccDec).pow(5));
      const evCell = pvSum.plus(pvTv);
      const diffCell = evCell.minus(input.netDebtBrl);
      const eqCell = diffCell.gt(0) ? diffCell : d(0);
      const cellFair = roundCurrency(eqCell.div(shares));

      const cellClass = classifyValuationSignal({
        currentPrice: input.currentPrice,
        fairPrice: cellFair,
        safetyMarginPercent: input.safetyMarginPercent,
        discountRatePercent: testWaccPct
      });

      return {
        growthPercent: testGPct,
        fairPriceBrl: cellFair,
        upsidePercent: cellClass.upsidePercent,
        signal: cellClass.signal
      };
    });

    return {
      discountRatePercent: testWaccPct,
      cells
    };
  });

  return {
    model: 'FCFF_DAMODARAN',
    ticker: input.ticker.toUpperCase(),
    currentPrice: input.currentPrice,
    taxBreakdown,
    averageEffectiveTaxRatePercent,
    oneMinusT,
    nopatBrl,
    baseFcffBrl,
    equityWeightWe,
    debtWeightWd,
    costOfEquityKePercent,
    costOfDebtKdBeforeTaxPercent,
    costOfDebtKdAfterTaxPercent,
    waccPercent,
    growth5yPercent,
    perpetualGrowthPercent,
    projections,
    perpetuityProjectedFlowBrl: roundCurrency(fcff6),
    perpetuityNominalValueBrl: roundCurrency(terminalNominal),
    perpetuityPresentValueBrl: roundCurrency(terminalPv),
    enterpriseValueEvBrl: roundCurrency(enterpriseValueEv),
    netDebtBrl: roundCurrency(input.netDebtBrl),
    fairEquityValueBrl: roundCurrency(fairEquityValue),
    totalShares: shares,
    fairPriceBeforeDebtPerShareBrl,
    fairPricePerShareBrl,
    ceilingPriceBrl: classification.ceilingPriceBrl,
    upsidePercent: classification.upsidePercent,
    impliedMarginOfSafetyPercent: classification.impliedMarginOfSafetyPercent,
    signal: classification.signal,
    scenarioNumber: classification.scenarioNumber,
    scenarioTitle: classification.scenarioTitle,
    scenarioDescription: classification.scenarioDescription,
    treasuryComparisonText: classification.treasuryComparisonText,
    sensitivityMatrix
  };
}

/**
 * 3. Cálculo Comparativo Clássico: Benjamin Graham & Décio Bazin (6% a.a.)
 */
export function calculateClassicMultiplesValuation(params: {
  currentPrice: number;
  peRatio: number | null;
  pbRatio: number | null;
  dividendYieldPercent: number | null;
}): ClassicMultiplesValuation {
  const price = Math.max(0.01, params.currentPrice);
  const pe = params.peRatio && params.peRatio > 0 ? params.peRatio : null;
  const pb = params.pbRatio && params.pbRatio > 0 ? params.pbRatio : null;
  const dy =
    params.dividendYieldPercent && params.dividendYieldPercent > 0
      ? params.dividendYieldPercent
      : null;

  const lpa = pe ? roundCurrency(d(price).div(pe)) : 0;
  const vpa = pb ? roundCurrency(d(price).div(pb)) : 0;
  const dpa12m = dy ? roundCurrency(d(price).mul(d(dy).div(100))) : 0;

  let grahamFairPriceBrl: number | null = null;
  let grahamUpsidePercent: number | null = null;
  if (lpa > 0 && vpa > 0) {
    grahamFairPriceBrl = roundCurrency(Math.sqrt(22.5 * lpa * vpa));
    grahamUpsidePercent = roundPercent(
      d(grahamFairPriceBrl).minus(price).div(price).mul(100)
    );
  }

  let bazinCeilingPrice6PercentBrl: number | null = null;
  let bazinUpsidePercent: number | null = null;
  if (dpa12m > 0) {
    bazinCeilingPrice6PercentBrl = roundCurrency(d(dpa12m).div(0.06));
    bazinUpsidePercent = roundPercent(
      d(bazinCeilingPrice6PercentBrl).minus(price).div(price).mul(100)
    );
  }

  const earningsYieldPercent = pe ? roundPercent(d(100).div(pe)) : null;

  return {
    lpa,
    vpa,
    dpa12m,
    grahamFairPriceBrl,
    grahamUpsidePercent,
    bazinCeilingPrice6PercentBrl,
    bazinUpsidePercent,
    earningsYieldPercent
  };
}

/**
 * Gera os inputs pré-preenchidos (Modo Híbrido) a partir dos indicadores fundamentalistas do banco
 * Inclui preset fiel à planilha do Vídeo 2 para ITSA3 / ITSA4 e inferência contábil consistente para qualquer ativo.
 */
export function buildDefaultValuationInputsForAsset(params: {
  ticker: string;
  name?: string;
  sector?: string | null;
  category?: string;
  currentPrice: number;
  peRatio?: number | null;
  pbRatio?: number | null;
  roe?: number | null;
  roic?: number | null;
  dividendYield?: number | null;
  payoutRatio?: number | null;
  marketCap?: number | null;
  debtToEquity?: number | null;
  ebitMargin?: number | null;
  selicRate?: number;
}): {
  recommendedModel: ValuationRecommendedModel;
  gordonInput: GordonDDMInput;
  damodaranInput: DamodaranFCFFInput;
  classicMultiples: ClassicMultiplesValuation;
} {
  const code = params.ticker.trim().toUpperCase();
  const price = params.currentPrice > 0 ? params.currentPrice : 10;
  const selic = params.selicRate && params.selicRate > 0 ? params.selicRate : 13.75;

  const isFinancialOrBest = isBestSectorAsset(code, params.sector);
  const recommendedModel: ValuationRecommendedModel = isFinancialOrBest
    ? 'DDM_GORDON'
    : 'FCFF_DAMODARAN';

  const classicMultiples = calculateClassicMultiplesValuation({
    currentPrice: price,
    peRatio: params.peRatio ?? null,
    pbRatio: params.pbRatio ?? null,
    dividendYieldPercent: params.dividendYield ?? null
  });

  // Caso emblemático da planilha do Vídeo 2: ITSA3 / ITSA4
  if (code === 'ITSA3' || code === 'ITSA4') {
    const gordonInput: GordonDDMInput = {
      ticker: code,
      currentPrice: price,
      netIncomeYears: [
        11_252_000_000,
        13_614_000_000,
        13_468_000_000,
        14_087_000_000,
        14_137_000_000
      ],
      averageRoePercent: 16.69,
      averagePayoutPercent: 61,
      perpetualGrowthPercent: 2.0,
      riskFreeIpcaRatePercent: 6.2,
      equityRiskPremiumPercent: 6.0,
      totalShares: 10_892_000_000,
      safetyMarginPercent: 15
    };

    const damodaranInput: DamodaranFCFFInput = {
      ticker: code,
      currentPrice: price,
      taxYears: [
        { yearLabel: '2025', netIncomeBrl: 1_457_520_000, irCsllBrl: 384_800_000 },
        { yearLabel: '2024', netIncomeBrl: 1_238_420_000, irCsllBrl: 342_110_000 },
        { yearLabel: '2023', netIncomeBrl: 1_115_900_000, irCsllBrl: 591_200_000 }
      ],
      ebitBrl: 1_797_160_000,
      depreciationAmortizationBrl: 3_238_580_000,
      capexBrl: 881_245_000,
      workingCapitalChangeBrl: 57_000_000,
      bookEquityBrl: 10_456_280_000,
      grossDebtBrl: 379_880_000,
      netDebtBrl: 1_298_160_000,
      financialExpensesBrl: 82_460_000,
      riskFreeRatePercent: selic,
      marketRiskPremiumPercent: 7.47,
      beta: 0.41,
      growth5yPercent: 5.0,
      perpetualGrowthPercent: 1.5,
      totalShares: 1_394_645_000,
      safetyMarginPercent: 15
    };

    return {
      recommendedModel,
      gordonInput,
      damodaranInput,
      classicMultiples
    };
  }

  // Inferência fundamentalista inteligente para qualquer ativo da base
  const mktCap =
    params.marketCap && params.marketCap > 10_000_000
      ? params.marketCap
      : price * 1_000_000_000;
  const totalShares = Math.max(1_000_000, Math.round(mktCap / price));

  const pe = params.peRatio && params.peRatio > 0 ? params.peRatio : 10;
  const pb = params.pbRatio && params.pbRatio > 0 ? params.pbRatio : 1.5;
  const roe = params.roe && params.roe > 0 ? params.roe : roundPercent((pb / pe) * 100);
  const dy = params.dividendYield && params.dividendYield > 0 ? params.dividendYield : 6.0;

  // Estima Payout a partir de DY * P/L (ou usa payoutRatio do banco)
  const inferredPayout =
    params.payoutRatio && params.payoutRatio > 0
      ? params.payoutRatio
      : Math.min(90, Math.max(25, Math.round(dy * pe)));

  const currentNetIncome = Math.round(mktCap / pe);
  const netIncomeYears: [number, number, number, number, number] = [
    Math.round(currentNetIncome * 0.86),
    Math.round(currentNetIncome * 0.91),
    Math.round(currentNetIncome * 0.95),
    Math.round(currentNetIncome * 0.98),
    currentNetIncome
  ];

  const bookEquityBrl = Math.round(mktCap / pb);
  const debtRatio =
    params.debtToEquity && params.debtToEquity > 0 ? params.debtToEquity : 0.35;
  const grossDebtBrl = Math.round(bookEquityBrl * Math.min(2.5, debtRatio));
  const netDebtBrl = Math.round(grossDebtBrl * 0.7);
  const ebitBrl = Math.round(currentNetIncome * 1.38);
  const depreciationAmortizationBrl = Math.round(ebitBrl * 0.25);
  const capexBrl = Math.round(ebitBrl * 0.22);
  const workingCapitalChangeBrl = Math.round(ebitBrl * 0.03);
  const financialExpensesBrl = Math.round(grossDebtBrl * (selic / 100));

  const gordonInput: GordonDDMInput = {
    ticker: code,
    currentPrice: price,
    netIncomeYears,
    averageRoePercent: roundPercent(roe),
    averagePayoutPercent: roundPercent(inferredPayout),
    perpetualGrowthPercent: 2.0,
    riskFreeIpcaRatePercent: 6.2,
    equityRiskPremiumPercent: 6.0,
    totalShares,
    safetyMarginPercent: 15
  };

  const damodaranInput: DamodaranFCFFInput = {
    ticker: code,
    currentPrice: price,
    taxYears: [
      {
        yearLabel: '2025',
        netIncomeBrl: currentNetIncome,
        irCsllBrl: Math.round(currentNetIncome * 0.31)
      },
      {
        yearLabel: '2024',
        netIncomeBrl: Math.round(currentNetIncome * 0.94),
        irCsllBrl: Math.round(currentNetIncome * 0.29)
      },
      {
        yearLabel: '2023',
        netIncomeBrl: Math.round(currentNetIncome * 0.89),
        irCsllBrl: Math.round(currentNetIncome * 0.28)
      }
    ],
    ebitBrl,
    depreciationAmortizationBrl,
    capexBrl,
    workingCapitalChangeBrl,
    bookEquityBrl,
    grossDebtBrl,
    netDebtBrl,
    financialExpensesBrl,
    riskFreeRatePercent: selic,
    marketRiskPremiumPercent: 7.47,
    beta: isFinancialOrBest ? 0.55 : 0.85,
    growth5yPercent: 5.0,
    perpetualGrowthPercent: 1.5,
    totalShares,
    safetyMarginPercent: 15
  };

  return {
    recommendedModel,
    gordonInput,
    damodaranInput,
    classicMultiples
  };
}

/**
 * Avalia rapidamente o Semáforo de Valuation de qualquer ativo para uso no Radar e no Onde Aportar
 */
export function evaluateAssetQuickValuation(params: {
  ticker: string;
  sector?: string | null;
  category?: string;
  currentPrice: number;
  peRatio?: number | null;
  pbRatio?: number | null;
  pVpa?: number | null;
  roe?: number | null;
  dividendYield?: number | null;
  payoutRatio?: number | null;
  marketCap?: number | null;
  debtToEquity?: number | null;
  selicRate?: number;
}): QuickAssetValuationBadge {
  const code = params.ticker.trim().toUpperCase();
  const price = Math.max(0.01, params.currentPrice);

  // Para FIIs e REITs: usa P/VP e Spread sobre NTN-B (6,20% real)
  if (params.category === 'fiis' || params.category === 'reits') {
    const pvp = params.pVpa ?? params.pbRatio ?? 1.0;
    const fairPriceBrl = pvp > 0 ? roundCurrency(price / pvp) : price;
    const ceilingPriceBrl = roundCurrency(fairPriceBrl * 1.02);
    const upsidePercent = roundPercent(((fairPriceBrl - price) / price) * 100);
    const marginOfSafetyPercent = roundPercent(((fairPriceBrl - price) / fairPriceBrl) * 100);

    if (pvp <= 0.98) {
      return {
        ticker: code,
        recommendedModel: 'DDM_GORDON',
        fairPriceBrl,
        ceilingPriceBrl,
        currentPriceBrl: price,
        upsidePercent,
        marginOfSafetyPercent,
        signal: 'DESCONTADA',
        scenarioNumber: 1,
        shortLabel: '🟢 Descontado',
        summaryReason: `P/VP de ${pvp.toFixed(2)}x (abaixo do valor patrimonial de ${fairPriceBrl.toFixed(2)}).`
      };
    }
    if (pvp <= 1.05) {
      return {
        ticker: code,
        recommendedModel: 'DDM_GORDON',
        fairPriceBrl,
        ceilingPriceBrl,
        currentPriceBrl: price,
        upsidePercent,
        marginOfSafetyPercent,
        signal: 'PRECO_JUSTO',
        scenarioNumber: 2,
        shortLabel: '🟡 Preço Justo',
        summaryReason: `P/VP de ${pvp.toFixed(2)}x alinhado ao valor patrimonial.`
      };
    }
    return {
      ticker: code,
      recommendedModel: 'DDM_GORDON',
      fairPriceBrl,
      ceilingPriceBrl,
      currentPriceBrl: price,
      upsidePercent,
      marginOfSafetyPercent,
      signal: 'ESTICADA',
      scenarioNumber: 3,
      shortLabel: '🔴 Esticado',
      summaryReason: `P/VP de ${pvp.toFixed(2)}x acima do teto de segurança (ágio elevado sobre o patrimônio).`
    };
  }

  const defaults = buildDefaultValuationInputsForAsset({
    ticker: code,
    sector: params.sector,
    category: params.category,
    currentPrice: price,
    peRatio: params.peRatio,
    pbRatio: params.pbRatio ?? params.pVpa,
    roe: params.roe,
    dividendYield: params.dividendYield,
    payoutRatio: params.payoutRatio,
    marketCap: params.marketCap,
    debtToEquity: params.debtToEquity,
    selicRate: params.selicRate
  });

  if (defaults.recommendedModel === 'DDM_GORDON') {
    const res = calculateGordonDDM(defaults.gordonInput);
    const shortLabel =
      res.signal === 'DESCONTADA'
        ? '🟢 Descontada'
        : res.signal === 'PRECO_JUSTO'
          ? '🟡 Preço Justo'
          : '🔴 Esticada';
    return {
      ticker: code,
      recommendedModel: 'DDM_GORDON',
      fairPriceBrl: res.fairPricePerShareBrl,
      ceilingPriceBrl: res.ceilingPriceBrl,
      currentPriceBrl: price,
      upsidePercent: res.upsidePercent,
      marginOfSafetyPercent: res.impliedMarginOfSafetyPercent,
      signal: res.signal,
      scenarioNumber: res.scenarioNumber,
      shortLabel,
      summaryReason: `${res.scenarioTitle} — Justo DDM: R$ ${res.fairPricePerShareBrl.toFixed(2)} | Teto: R$ ${res.ceilingPriceBrl.toFixed(2)}`
    };
  }

  const res = calculateDamodaranFCFF(defaults.damodaranInput);
  const shortLabel =
    res.signal === 'DESCONTADA'
      ? '🟢 Descontada'
      : res.signal === 'PRECO_JUSTO'
        ? '🟡 Preço Justo'
        : '🔴 Esticada';

  return {
    ticker: code,
    recommendedModel: 'FCFF_DAMODARAN',
    fairPriceBrl: res.fairPricePerShareBrl,
    ceilingPriceBrl: res.ceilingPriceBrl,
    currentPriceBrl: price,
    upsidePercent: res.upsidePercent,
    marginOfSafetyPercent: res.impliedMarginOfSafetyPercent,
    signal: res.signal,
    scenarioNumber: res.scenarioNumber,
    shortLabel,
    summaryReason: `${res.scenarioTitle} — Justo FCFF: R$ ${res.fairPricePerShareBrl.toFixed(2)} | Teto: R$ ${res.ceilingPriceBrl.toFixed(2)}`
  };
}
