'use client';

import React from 'react';
import { Card, Input, Badge } from '@/components/ui/primitives';
import { formatBRL, formatPercent } from '@/lib/money';
import type { GordonDDMInput, GordonDDMResult } from '@/server/engines/valuation.engine';

interface GordonDdmPanelProps {
  input: GordonDDMInput;
  result: GordonDDMResult;
  onChange: (next: GordonDDMInput) => void;
}

export function GordonDdmPanel({ input, result, onChange }: GordonDdmPanelProps) {
  const handleYearChange = (idx: number, raw: string) => {
    const val = Number(raw.replace(/[^0-9.-]/g, ''));
    const nextYears = [...input.netIncomeYears] as [number, number, number, number, number];
    nextYears[idx] = Number.isFinite(val) ? val : 0;
    onChange({ ...input, netIncomeYears: nextYears });
  };

  const handleFieldChange = (field: keyof GordonDDMInput, raw: string) => {
    const val = Number(raw.replace(',', '.'));
    if (!Number.isFinite(val)) return;
    onChange({ ...input, [field]: val });
  };

  return (
    <div className="space-y-6">
      <div className="grid gap-6 lg:grid-cols-12">
        {/* Coluna 1: Lucro Líquido Médio 5 Anos + Total de Papéis (Estilo Planilha Vídeo 2) */}
        <Card className="space-y-4 border-emerald-500/30 p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-emerald-300">
              1. Histórico de Lucro Líquido (5 Anos)
            </h3>
            <Badge tone="emerald">Suavização Cíclica</Badge>
          </div>

          <div className="space-y-2.5">
            {input.netIncomeYears.map((val, idx) => (
              <div key={idx} className="grid grid-cols-12 items-center gap-2">
                <label
                  htmlFor={`ddm-year-${idx}`}
                  className="col-span-4 text-xs font-bold uppercase text-slate-300"
                >
                  Ano {idx + 1} (R$)
                </label>
                <div className="col-span-8">
                  <Input
                    id={`ddm-year-${idx}`}
                    type="number"
                    step="1000000"
                    value={val}
                    onChange={(e) => handleYearChange(idx, e.target.value)}
                    className="money-value h-9 text-right text-xs font-semibold"
                  />
                </div>
              </div>
            ))}

            <div className="mt-3 flex items-center justify-between rounded-xl border border-emerald-500/40 bg-emerald-500/10 px-3.5 py-2.5">
              <span className="text-xs font-extrabold uppercase text-emerald-200">
                Média 5 Anos
              </span>
              <span className="money-value text-sm font-extrabold text-white">
                {formatBRL(result.averageNetIncomeBrl)}
              </span>
            </div>
          </div>

          <div className="space-y-3 border-t border-slate-800 pt-3">
            <div>
              <label
                htmlFor="ddm-total-shares"
                className="mb-1 block text-xs font-bold uppercase text-slate-300"
              >
                Total de Papéis (Nº de Ações)
              </label>
              <Input
                id="ddm-total-shares"
                type="number"
                step="1000000"
                value={input.totalShares}
                onChange={(e) => handleFieldChange('totalShares', e.target.value)}
                className="money-value h-9 text-right text-xs font-bold"
              />
            </div>

            <div className="grid grid-cols-2 gap-2.5">
              <div className="rounded-xl border border-slate-800 bg-obsidian-950 p-3">
                <span className="block text-[10px] font-bold uppercase text-slate-400">
                  Valor Justo Empresa
                </span>
                <span className="money-value mt-1 block text-xs font-extrabold text-emerald-300">
                  {formatBRL(result.fairEnterpriseEquityBrl)}
                </span>
              </div>
              <div className="rounded-xl border border-emerald-500/40 bg-emerald-500/15 p-3">
                <span className="block text-[10px] font-bold uppercase text-emerald-200">
                  Preço Justo / Ação
                </span>
                <span className="money-value mt-1 block text-base font-extrabold text-white">
                  {formatBRL(result.fairPricePerShareBrl)}
                </span>
              </div>
            </div>
          </div>
        </Card>

        {/* Coluna 2: Rentabilidade, Retenção, Growth e Taxa de Desconto Ke */}
        <Card className="space-y-4 border-gold-500/30 p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-gold-300">
              2. Rentabilidade &amp; Taxa de Desconto (Ke)
            </h3>
            <Badge tone="gold">Fórmula de Gordon</Badge>
          </div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label htmlFor="ddm-roe" className="mb-1 block text-xs font-bold text-slate-200">
                ROE Médio (%)
              </label>
              <Input
                id="ddm-roe"
                type="number"
                step="0.1"
                value={input.averageRoePercent}
                onChange={(e) => handleFieldChange('averageRoePercent', e.target.value)}
                className="money-value h-9 text-xs font-bold"
              />
            </div>

            <div>
              <label htmlFor="ddm-payout" className="mb-1 block text-xs font-bold text-slate-200">
                Payout Médio (%)
              </label>
              <Input
                id="ddm-payout"
                type="number"
                step="1"
                value={input.averagePayoutPercent}
                onChange={(e) => handleFieldChange('averagePayoutPercent', e.target.value)}
                className="money-value h-9 text-xs font-bold"
              />
            </div>

            <div className="rounded-xl border border-slate-800 bg-obsidian-950 p-2.5">
              <span className="block text-[10px] font-bold uppercase text-slate-400">
                Índice de Retenção (1 - Payout)
              </span>
              <span className="money-value mt-0.5 block text-sm font-extrabold text-slate-200">
                {formatPercent(result.retentionRatePercent)}
              </span>
            </div>

            <div className="rounded-xl border border-slate-800 bg-obsidian-950 p-2.5">
              <span className="block text-[10px] font-bold uppercase text-slate-400">
                Growth Anual (ROE × Retenção)
              </span>
              <span className="money-value mt-0.5 block text-sm font-extrabold text-emerald-400">
                {formatPercent(result.annualGrowthPercent)}
              </span>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-3 border-t border-slate-800 pt-3">
            <div>
              <label htmlFor="ddm-perp-g" className="mb-1 block text-xs font-bold text-slate-200">
                Growth Perene (%)
              </label>
              <Input
                id="ddm-perp-g"
                type="number"
                step="0.1"
                value={input.perpetualGrowthPercent}
                onChange={(e) => handleFieldChange('perpetualGrowthPercent', e.target.value)}
                className="money-value h-9 text-xs font-bold"
              />
            </div>

            <div>
              <label htmlFor="ddm-margin" className="mb-1 block text-xs font-bold text-slate-200">
                Margem de Segurança (%)
              </label>
              <Input
                id="ddm-margin"
                type="number"
                step="1"
                value={input.safetyMarginPercent ?? 15}
                onChange={(e) => handleFieldChange('safetyMarginPercent', e.target.value)}
                className="money-value h-9 text-xs font-bold"
              />
            </div>
          </div>

          <div className="space-y-2.5 rounded-xl border border-gold-500/30 bg-obsidian-950 p-3.5">
            <span className="block text-xs font-extrabold uppercase tracking-wider text-gold-300">
              Taxa de Desconto — Custo de Oportunidade
            </span>
            <div className="grid grid-cols-2 gap-3">
              <div>
                <label htmlFor="ddm-ipca" className="mb-1 block text-[11px] font-bold text-slate-300">
                  Taxa IPCA+ 10 Anos (%)
                </label>
                <Input
                  id="ddm-ipca"
                  type="number"
                  step="0.1"
                  value={input.riskFreeIpcaRatePercent}
                  onChange={(e) => handleFieldChange('riskFreeIpcaRatePercent', e.target.value)}
                  className="money-value h-8 text-xs font-bold"
                />
              </div>
              <div>
                <label htmlFor="ddm-erp" className="mb-1 block text-[11px] font-bold text-slate-300">
                  Prêmio de Risco (%)
                </label>
                <Input
                  id="ddm-erp"
                  type="number"
                  step="0.1"
                  value={input.equityRiskPremiumPercent}
                  onChange={(e) => handleFieldChange('equityRiskPremiumPercent', e.target.value)}
                  className="money-value h-8 text-xs font-bold"
                />
              </div>
            </div>
            <div className="flex items-center justify-between border-t border-slate-800 pt-2">
              <span className="text-xs font-bold text-slate-300">Taxa Final de Desconto (Ke):</span>
              <span className="money-value text-sm font-extrabold text-gold-400">
                {formatPercent(result.discountRateKePercent)}
              </span>
            </div>
          </div>
        </Card>

        {/* Coluna 3: Tabela de Fluxo de Caixa de Dividendos Projetado + Perenidade */}
        <Card className="space-y-4 border-slate-800 p-5 lg:col-span-4">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <h3 className="text-sm font-extrabold uppercase tracking-wider text-white">
              3. Dividendos Projetados &amp; Valor Presente
            </h3>
            <Badge tone="slate">5 Anos + Perenidade</Badge>
          </div>

          <div className="overflow-x-auto rounded-xl border border-slate-800 bg-obsidian-950">
            <table className="w-full text-left text-xs">
              <thead className="border-b border-slate-800 bg-obsidian-900 text-[11px] font-bold uppercase text-slate-300">
                <tr>
                  <th className="px-3 py-2">Período</th>
                  <th className="px-3 py-2 text-right">Fluxo Projetado</th>
                  <th className="px-3 py-2 text-right">Valor Presente</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/80">
                {result.projections.map((row) => (
                  <tr key={row.yearIndex}>
                    <td className="px-3 py-2 font-bold text-slate-200">{row.label}</td>
                    <td className="money-value px-3 py-2 text-right text-slate-300">
                      {formatBRL(row.projectedFlowBrl)}
                    </td>
                    <td className="money-value px-3 py-2 text-right font-semibold text-emerald-300">
                      {formatBRL(row.presentValueBrl)}
                    </td>
                  </tr>
                ))}
                <tr className="bg-emerald-500/10 font-bold">
                  <td className="px-3 py-2.5 text-emerald-300">PERENIDADE</td>
                  <td className="money-value px-3 py-2.5 text-right text-slate-200">
                    {formatBRL(result.perpetuityProjectedFlowBrl)}
                  </td>
                  <td className="money-value px-3 py-2.5 text-right text-emerald-400">
                    {formatBRL(result.perpetuityPresentValueBrl)}
                  </td>
                </tr>
              </tbody>
            </table>
          </div>

          {/* Matriz de Sensibilidade 3x3 */}
          <div className="space-y-2 pt-1">
            <span className="block text-xs font-extrabold uppercase tracking-wider text-slate-300">
              Matriz de Sensibilidade (Taxa Ke vs. Growth Perene)
            </span>
            <div className="overflow-x-auto rounded-xl border border-slate-800 bg-obsidian-950">
              <table className="w-full text-center text-xs">
                <thead className="border-b border-slate-800 bg-obsidian-900 text-[10px] font-bold uppercase text-slate-400">
                  <tr>
                    <th className="px-2 py-1.5 text-left">Ke \ Growth</th>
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
                        Ke {formatPercent(row.discountRatePercent)}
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
