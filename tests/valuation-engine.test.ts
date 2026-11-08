import { describe, it, expect } from 'vitest';
import {
  buildDefaultValuationInputsForAsset,
  calculateClassicMultiplesValuation,
  calculateDamodaranFCFF,
  calculateGordonDDM,
  classifyValuationSignal,
  evaluateAssetQuickValuation
} from '@/server/engines/valuation.engine';
import { detectAiIntent } from '@/server/engines/mantfrai-ai.engine';

describe('Valuation Engine — DDM Gordon (Vídeo 2) & FCFF Damodaran (Vídeo 1)', () => {
  it('calcula o Modelo DDM de Gordon para ITSA3 com os parâmetros da planilha do Vídeo 2', () => {
    const defaults = buildDefaultValuationInputsForAsset({
      ticker: 'ITSA3',
      sector: 'Financeiro',
      currentPrice: 7.5
    });

    expect(defaults.recommendedModel).toBe('DDM_GORDON');

    const result = calculateGordonDDM(defaults.gordonInput);

    // Média dos 5 anos de lucro líquido: (11252 + 13614 + 13468 + 14087 + 14137) / 5 = 13.311.600.000
    expect(result.averageNetIncomeBrl).toBe(13_311_600_000);
    expect(result.retentionRatePercent).toBe(39);
    // Growth anual = 16.69 * 0.39 = 6.51%
    expect(result.annualGrowthPercent).toBeCloseTo(6.51, 1);
    // Taxa de desconto Ke = 6.20% + 6.00% = 12.20%
    expect(result.discountRateKePercent).toBe(12.2);
    // Valor justo presente (Soma PV 5 anos + PV Perenidade descontada por (1+Ke)^5) ~ R$ 97,42 bilhões
    expect(result.fairEnterpriseEquityBrl).toBeGreaterThan(97_000_000_000);
    expect(result.fairEnterpriseEquityBrl).toBeLessThan(98_000_000_000);
    expect(result.fairPricePerShareBrl).toBeCloseTo(8.94, 1);
    expect(result.signal).toBe('DESCONTADA');
    expect(result.scenarioNumber).toBe(1);
    expect(result.sensitivityMatrix).toHaveLength(3);
    expect(result.sensitivityMatrix[0]?.cells).toHaveLength(3);
  });

  it('calcula o Modelo FCFF de Damodaran fielmente à planilha do Vídeo 1', () => {
    const result = calculateDamodaranFCFF({
      ticker: 'EMPR3',
      currentPrice: 14.5,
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
      riskFreeRatePercent: 13.75,
      marketRiskPremiumPercent: 7.47,
      beta: 0.41,
      growth5yPercent: 5.0,
      perpetualGrowthPercent: 1.5,
      totalShares: 1_394_645_000,
      safetyMarginPercent: 15
    });

    // Alíquota efetiva média: (20.89% + 21.65% + 34.63%) / 3 = 25.72% ou próxima a 24-26%
    expect(result.oneMinusT).toBeGreaterThan(0.73);
    expect(result.oneMinusT).toBeLessThan(0.77);
    // NOPAT ~ R$ 1,33B a R$ 1,36B e FCFF Base ~ R$ 3,64B a R$ 3,66B
    expect(result.nopatBrl).toBeGreaterThan(1_320_000_000);
    expect(result.baseFcffBrl).toBeGreaterThan(3_600_000_000);
    // Pesos de estrutura de capital We = 0.96, Wd = 0.04
    expect(result.equityWeightWe).toBe(0.96);
    expect(result.debtWeightWd).toBe(0.04);
    // Ke = 13.75 + 0.41 * 7.47 = 16.81%
    expect(result.costOfEquityKePercent).toBeCloseTo(16.81, 2);
    // WACC ~ 16.80%
    expect(result.waccPercent).toBeCloseTo(16.79, 1);
    // Enterprise Value ~ R$ 26B a R$ 27,6B
    expect(result.enterpriseValueEvBrl).toBeGreaterThan(25_500_000_000);
    expect(result.enterpriseValueEvBrl).toBeLessThan(28_000_000_000);
    expect(result.fairPricePerShareBrl).toBeGreaterThan(17);
    expect(result.signal).toBe('DESCONTADA');
  });

  it('classifica corretamente os 3 cenários do Semáforo (Verde, Amarelo e Vermelho)', () => {
    const green = classifyValuationSignal({
      currentPrice: 15,
      fairPrice: 20,
      safetyMarginPercent: 15,
      discountRatePercent: 14
    });
    expect(green.signal).toBe('DESCONTADA');
    expect(green.scenarioNumber).toBe(1);

    const yellow = classifyValuationSignal({
      currentPrice: 18.5,
      fairPrice: 20,
      safetyMarginPercent: 15,
      discountRatePercent: 14
    });
    expect(yellow.signal).toBe('PRECO_JUSTO');
    expect(yellow.scenarioNumber).toBe(2);

    const red = classifyValuationSignal({
      currentPrice: 25,
      fairPrice: 20,
      safetyMarginPercent: 15,
      discountRatePercent: 14
    });
    expect(red.signal).toBe('ESTICADA');
    expect(red.scenarioNumber).toBe(3);
    expect(red.treasuryComparisonText).toContain('Tesouro Direto');
  });

  it('calcula Preço Teto de Bazin (6%) e Fórmula de Graham para comparação cruzada', () => {
    const classic = calculateClassicMultiplesValuation({
      currentPrice: 30,
      peRatio: 6, // LPA = 5
      pbRatio: 1.2, // VPA = 25
      dividendYieldPercent: 8 // DPA = 2.40
    });

    expect(classic.lpa).toBe(5);
    expect(classic.vpa).toBe(25);
    expect(classic.dpa12m).toBe(2.4);
    // Graham = sqrt(22.5 * 5 * 25) = sqrt(2812.5) = 53.03
    expect(classic.grahamFairPriceBrl).toBeCloseTo(53.03, 1);
    // Bazin = 2.40 / 0.06 = 40.00
    expect(classic.bazinCeilingPrice6PercentBrl).toBe(40);
  });

  it('avalia rapidamente ações e FIIs no evaluateAssetQuickValuation e no chatbot MANTFRAI AI', () => {
    const fiiDiscounted = evaluateAssetQuickValuation({
      ticker: 'HGLG11',
      category: 'fiis',
      currentPrice: 155,
      pVpa: 0.94
    });
    expect(fiiDiscounted.signal).toBe('DESCONTADA');

    const fiiExpensive = evaluateAssetQuickValuation({
      ticker: 'KNCR11',
      category: 'fiis',
      currentPrice: 108,
      pVpa: 1.09
    });
    expect(fiiExpensive.signal).toBe('ESTICADA');

    expect(detectAiIntent('como funciona o valuation do damodaran e gordon?')).toBe(
      'VALUATION_MODELS'
    );
    expect(detectAiIntent('como saber se uma acao esta cara ou barata pelo preco teto?')).toBe(
      'VALUATION_MODELS'
    );
  });
});
