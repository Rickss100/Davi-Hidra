'use client';

import React from 'react';
import { Card, Input, Badge } from '@/components/ui/primitives';
import { formatBRL, formatPercent } from '@/lib/money';
import type { DamodaranFCFFInput, DamodaranFCFFResult } from '@/server/engines/valuation.engine';

interface DamodaranFcffPanelProps {
  input: DamodaranFCFFInput;
  result: DamodaranFCFFResult;
  onChange: (next: DamodaranFCFFInput) => void;
}

export function DamodaranFcffPanel({ input, result, onChange }: DamodaranFcffPanelProps) {
  const handleFieldChange = (field: keyof DamodaranFCFFInput, raw: string) => {
    const val = Number(raw.replace(',', '.'));
    if (!Number.isFinite(val)) return;
    onChange({ ...input, [field]: val });
  };

  const handleTaxYearChange = (
    idx: number,
    field: 'netIncomeBrl' | 'irCsllBrl',
    raw: string
  ) => {
    const val = Number(raw.replace(/[^0-9.-]/g, ''));
    const nextYears = [...input.taxYears] as DamodaranFCFFInput['taxYears'];
    nextYears[idx] = {
      ...nextYears[idx]!,
      [field]: Number.isFinite(val) ? val : 0
    };
    onChange({ ...input, taxYears: nextYears });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna 1: Fluxo de Caixa Livre da Firma (FCFF) + Alíquota Efetiva (3 Anos) */}
        <Card className="space-y-4 border-gold-500/30 p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-gold-300">
              1. Fluxo de Caixa Livre da Firma (FCFF)
            </h3>
            <Badge tone="gold">NOPAT + D&amp;A - CAPEX</Badge>
          </div>

          <div className="space-y-2.5">
            <div>
              <label htmlFor="fcff-ebit" className="mb-1 block text-xs font-bold text-slate-200">
                EBIT (Lucro Operacional — R$)
              </label>
              <Input
                id="fcff-ebit"
                type="number"
                step="1000000"
                value={input.ebitBrl}
                onChange={(e) => handleFieldChange('ebitBrl', e.target.value)}
                className="money-value h-9 text-right text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800 bg-obsidian-950 p-3">
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Benefício Fiscal (1 - T)
                </span>
                <span className="money-value mt-0.5 block text-sm font-extrabold text-slate-200">
                  {result.oneMinusT.toFixed(3)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-gold-300">
                  NOPAT = EBIT × (1 - T)
                </span>
                <span className="money-value mt-0.5 block text-xs font-extrabold text-white">
                  {formatBRL(result.nopatBrl)}
                </span>
              </div>
            </div>

            <div>
              <label htmlFor="fcff-da" className="mb-1 block text-xs font-bold text-slate-200">
                Depreciação e Amortização (+) R$
              </label>
              <Input
                id="fcff-da"
                type="number"
                step="1000000"
                value={input.depreciationAmortizationBrl}
                onChange={(e) => handleFieldChange('depreciationAmortizationBrl', e.target.value)}
                className="money-value h-9 text-right text-xs font-bold"
              />
            </div>

            <div>
              <label htmlFor="fcff-capex" className="mb-1 block text-xs font-bold text-slate-200">
                CAPEX — Investimentos (-) R$
              </label>
              <Input
                id="fcff-capex"
                type="number"
                step="1000000"
                value={input.capexBrl}
                onChange={(e) => handleFieldChange('capexBrl', e.target.value)}
                className="money-value h-9 text-right text-xs font-bold"
              />
            </div>

            <div>
              <label htmlFor="fcff-wc" className="mb-1 block text-xs font-bold text-slate-200">
                Variação do Capital de Giro (+/-) R$
              </label>
              <Input
                id="fcff-wc"
                type="number"
                step="1000000"
                value={input.workingCapitalChangeBrl}
                onChange={(e) => handleFieldChange('workingCapitalChangeBrl', e.target.value)}
                className="money-value h-9 text-right text-xs font-bold"
              />
            </div>

            <div className="flex items-center justify-between rounded-xl border border-gold-500/40 bg-gold-500/15 px-3.5 py-2.5">
              <span className="text-xs font-extrabold uppercase text-gold-200">
                FCFF Base Anual
              </span>
              <span className="money-value text-sm font-extrabold text-white">
                {formatBRL(result.baseFcffBrl)}
              </span>
            </div>
          </div>

          {/* Sub-Bloco: Alíquota Efetiva (3 Anos - LAIR) */}
          <div className="space-y-2 border-t border-slate-800 pt-3">
            <div className="flex items-center justify-between">
              <span className="text-xs font-extrabold uppercase tracking-wider text-slate-300">
                Alíquota Efetiva IR/CSLL (3 Anos)
              </span>
              <span className="money-value text-xs font-extrabold text-gold-400">
                Média: {formatPercent(result.averageEffectiveTaxRatePercent)}
              </span>
            </div>

            <div className="space-y-2">
              {input.taxYears.map((ty, idx) => (
                <div
                  key={ty.yearLabel}
                  className="grid grid-cols-12 items-center gap-1.5 rounded-lg border border-slate-800/80 bg-obsidian-950 p-2 text-[11px]"
                >
                  <span className="col-span-2 font-extrabold text-gold-300">{ty.yearLabel}</span>
                  <div className="col-span-5">
                    <label htmlFor={`tax-ni-${idx}`} className="block text-[9px] text-slate-400">
                      Lucro Líquido
                    </label>
                    <Input
                      id={`tax-ni-${idx}`}
                      type="number"
                      value={ty.netIncomeBrl}
                      onChange={(e) => handleTaxYearChange(idx, 'netIncomeBrl', e.target.value)}
                      className="money-value h-7 px-1.5 text-right text-[11px]"
                    />
                  </div>
                  <div className="col-span-5">
                    <label htmlFor={`tax-ir-${idx}`} className="block text-[9px] text-slate-400">
                      IR / CSLL
                    </label>
                    <Input
                      id={`tax-ir-${idx}`}
                      type="number"
                      value={ty.irCsllBrl}
                      onChange={(e) => handleTaxYearChange(idx, 'irCsllBrl', e.target.value)}
                      className="money-value h-7 px-1.5 text-right text-[11px]"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        </Card>

        {/* Coluna 2: Estrutura de Capital & WACC (CAPM + Risco Brasil Damodaran) */}
        <Card className="space-y-4 border-emerald-500/30 p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-300">
              2. Estrutura de Capital &amp; WACC
            </h3>
            <Badge tone="emerald">WACC: {formatPercent(result.waccPercent)}</Badge>
          </div>

          <div className="space-y-3">
            <div>
              <label htmlFor="fcff-pl" className="mb-1 block text-xs font-bold text-slate-200">
                Patrimônio Líquido Consolidado (R$)
              </label>
              <Input
                id="fcff-pl"
                type="number"
                step="1000000"
                value={input.bookEquityBrl}
                onChange={(e) => handleFieldChange('bookEquityBrl', e.target.value)}
                className="money-value h-9 text-right text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-3 gap-2">
              <div>
                <label htmlFor="fcff-rf" className="mb-1 block text-[11px] font-bold text-slate-300">
                  Taxa Livre Rf (%)
                </label>
                <Input
                  id="fcff-rf"
                  type="number"
                  step="0.05"
                  value={input.riskFreeRatePercent}
                  onChange={(e) => handleFieldChange('riskFreeRatePercent', e.target.value)}
                  className="money-value h-8 text-xs font-bold"
                />
              </div>
              <div>
                <label htmlFor="fcff-erp" className="mb-1 block text-[11px] font-bold text-slate-300">
                  Prêmio ERP (%)
                </label>
                <Input
                  id="fcff-erp"
                  type="number"
                  step="0.05"
                  value={input.marketRiskPremiumPercent}
                  onChange={(e) => handleFieldChange('marketRiskPremiumPercent', e.target.value)}
                  className="money-value h-8 text-xs font-bold"
                />
              </div>
              <div>
                <label htmlFor="fcff-beta" className="mb-1 block text-[11px] font-bold text-slate-300">
                  Beta (β)
                </label>
                <Input
                  id="fcff-beta"
                  type="number"
                  step="0.01"
                  value={input.beta}
                  onChange={(e) => handleFieldChange('beta', e.target.value)}
                  className="money-value h-8 text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800 bg-obsidian-950 p-2.5">
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Peso Capital Próprio (We)
                </span>
                <span className="money-value text-xs font-extrabold text-slate-200">
                  {formatPercent(result.equityWeightWe * 100)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-emerald-300">
                  Custo Cap. Próprio (Ke)
                </span>
                <span className="money-value text-xs font-extrabold text-emerald-400">
                  {formatPercent(result.costOfEquityKePercent)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-slate-800 pt-3">
              <div>
                <label
                  htmlFor="fcff-gross-debt"
                  className="mb-1 block text-[11px] font-bold text-slate-200"
                >
                  Dívida Bruta (R$)
                </label>
                <Input
                  id="fcff-gross-debt"
                  type="number"
                  step="1000000"
                  value={input.grossDebtBrl}
                  onChange={(e) => handleFieldChange('grossDebtBrl', e.target.value)}
                  className="money-value h-8 text-right text-xs font-bold"
                />
              </div>
              <div>
                <label
                  htmlFor="fcff-fin-exp"
                  className="mb-1 block text-[11px] font-bold text-slate-200"
                >
                  Desp. Financeiras (R$)
                </label>
                <Input
                  id="fcff-fin-exp"
                  type="number"
                  step="1000000"
                  value={input.financialExpensesBrl}
                  onChange={(e) => handleFieldChange('financialExpensesBrl', e.target.value)}
                  className="money-value h-8 text-right text-xs font-bold"
                />
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 rounded-xl border border-slate-800 bg-obsidian-950 p-2.5">
              <div>
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Peso Terceiros (Wd)
                </span>
                <span className="money-value text-xs font-extrabold text-slate-200">
                  {formatPercent(result.debtWeightWd * 100)}
                </span>
              </div>
              <div>
                <span className="block text-[10px] font-bold uppercase text-gold-300">
                  Custo Dívida Líq. (Kd)
                </span>
                <span className="money-value text-xs font-extrabold text-gold-400">
                  {formatPercent(result.costOfDebtKdAfterTaxPercent)}
                </span>
              </div>
            </div>

            <div className="grid grid-cols-2 gap-2.5 border-t border-slate-800 pt-3">
              <div>
                <label htmlFor="fcff-g5" className="mb-1 block text-[11px] font-bold text-slate-200">
                  Crescimento 5 Anos (%)
                </label>
                <Input
                  id="fcff-g5"
                  type="number"
                  step="0.1"
                  value={input.growth5yPercent}
                  onChange={(e) => handleFieldChange('growth5yPercent', e.target.value)}
                  className="money-value h-8 text-xs font-bold"
                />
              </div>
              <div>
                <label
                  htmlFor="fcff-gperp"
                  className="mb-1 block text-[11px] font-bold text-slate-200"
                >
                  Cresc. Perenidade (%)
                </label>
                <Input
                  id="fcff-gperp"
                  type="number"
                  step="0.1"
                  value={input.perpetualGrowthPercent}
                  onChange={(e) => handleFieldChange('perpetualGrowthPercent', e.target.value)}
                  className="money-value h-8 text-xs font-bold"
                />
              </div>
            </div>
          </div>
        </Card>

        {/* Coluna 3: Projeção FCD (5 Anos + Perenidade), EV, Dívida Líquida e Preço Justo */}
        <Card className="space-y-4 border-slate-800 p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
              3. Projeção FCD &amp; Valor Justo por Ação
            </h3>
            <Badge tone="slate">Damodaran DCF</Badge>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-obsidian-950">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-obsidian-900 text-[11px] font-bold uppercase text-slate-300">
                <tr>
                  <th className="px-3 py-2">Período</th>
                  <th className="px-3 py-2 text-right">Valor Projetado</th>
                  <th className="px-3 py-2 text-right">Valor Presente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {result.projections.map((row) => (
                  <tr key={row.yearIndex}>
                    <td className="px-3 py-1.5 font-bold text-slate-200">{row.label}</td>
                    <td className="money-value px-3 py-1.5 text-right text-slate-300">
                      {formatBRL(row.projectedFlowBrl)}
                    </td>
                    <td className="money-value px-3 py-1.5 text-right font-semibold text-gold-300">
                      {formatBRL(row.presentValueBrl)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-gold-500/10 font-bold">
                  <td className="px-3 py-2 text-gold-300">PERENIDADE</td>
                  <td className="money-value px-3 py-2 text-right text-slate-200">
                    {formatBRL(result.perpetuityNominalValueBrl)}
                  </td>
                  <td className="money-value px-3 py-2 text-right text-gold-400">
                    {formatBRL(result.perpetuityPresentValueBrl)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          <div className="space-y-2 rounded-xl border border-slate-800 bg-obsidian-950 p-3 text-xs">
            <div className="flex items-center justify-between">
              <span className="font-semibold text-slate-300">
                Fluxo de Caixa Descontado (EV):
              </span>
              <span className="money-value font-extrabold text-white">
                {formatBRL(result.enterpriseValueEvBrl)}
              </span>
            </div>

            <div className="grid grid-cols-2 items-center gap-2 pt-1">
              <label htmlFor="fcff-net-debt" className="font-semibold text-slate-300">
                (-) Dívida Líquida (R$):
              </label>
              <Input
                id="fcff-net-debt"
                type="number"
                step="1000000"
                value={input.netDebtBrl}
                onChange={(e) => handleFieldChange('netDebtBrl', e.target.value)}
                className="money-value h-7 text-right text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-2 items-center gap-2">
              <label htmlFor="fcff-shares" className="font-semibold text-slate-300">
                (÷) Número de Papéis:
              </label>
              <Input
                id="fcff-shares"
                type="number"
                step="1000000"
                value={input.totalShares}
                onChange={(e) => handleFieldChange('totalShares', e.target.value)}
                className="money-value h-7 text-right text-xs font-bold"
              />
            </div>

            <div className="flex items-center justify-between border-t border-slate-800 pt-2">
              <span className="font-extrabold uppercase text-gold-300">
                Valor Justo por Ação:
              </span>
              <span className="money-value text-base font-extrabold text-emerald-400">
                {formatBRL(result.fairPricePerShareBrl)}
              </span>
            </div>
          </div>

          {/* Matriz de Sensibilidade 3x3 (WACC vs Growth Perene) */}
          <div className="space-y-1.5">
            <span className="block text-[11px] font-extrabold uppercase tracking-wider text-slate-300">
              Matriz de Sensibilidade (WACC vs. Growth Perene)
            </span>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-obsidian-950">
              <table className="w-full text-center text-xs">
                <thead className="border-b border-slate-800 bg-obsidian-900 text-[10px] font-bold uppercase text-slate-400">
                  <tr>
                    <th className="px-2 py-1.5 text-left">WACC \ g</th>
                    {result.sensitivityMatrix[0]?.cells.map((c, idx) => (
                      <th key={idx} className="px-2 py-1.5">
                        g = {formatPercent(c.growthPercent)}
                      </th>
                    ))}
                  </tr>
                </thead>
                <tbody className="divide-y divide-slate-800/80">
                  {result.sensitivityMatrix.map((row, rIdx) => (
                    <tr key={rIdx}>
                      <td className="px-2 py-1.5 text-left font-bold text-slate-300">
                        {formatPercent(row.discountRatePercent)}
                      </td>
                      {row.cells.map((cell, cIdx) => (
                        <td
                          key={cIdx}
                          className={`money-value px-2 py-1.5 font-bold ${
                            cell.signal === 'DESCONTADA'
                              ? 'text-emerald-400'
                              : cell.signal === 'PRECO_JUSTO'
                                ? 'text-amber-300'
                                : 'text-rose-400'
                          }`}
                        >
                          {formatBRL(cell.fairPriceBrl)}
                        </td>
                      ))}
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </Card>
      </div>
    </div>
  );
}
