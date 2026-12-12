'use client';

import React from 'react';
import { AlertTriangle, CheckCircle2, Flame, Sparkles } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { formatBRL, formatPercent } from '@/lib/money';
import type {
  CategoryBreakdownRowDTO,
  LeakImpactSimulationDTO
} from '@/server/engines/cashflow.engine';

interface LeakDetectorCardProps {
  leakSimulation: LeakImpactSimulationDTO;
  categoryBreakdown: CategoryBreakdownRowDTO[];
}

export function LeakDetectorCard({
  leakSimulation,
  categoryBreakdown
}: LeakDetectorCardProps) {
  return (
    <div className="grid gap-6 lg:grid-cols-12">
      {/* Detector Antifrágil de Ralos */}
      <Card
        className={`space-y-4 lg:col-span-6 ${
          leakSimulation.hasLeaks
            ? 'border-amber-500/40 bg-[#171207]'
            : leakSimulation.hasExpenseEntries
              ? 'border-emerald-500/30'
              : 'border-slate-800'
        }`}
      >
        <div className="flex items-center justify-between gap-2 border-b border-slate-800/80 pb-3">
          <div className="flex items-center gap-2">
            {leakSimulation.hasLeaks ? (
              <Flame className="h-5 w-5 text-amber-400" />
            ) : (
              <CheckCircle2
                className={`h-5 w-5 ${
                  leakSimulation.hasExpenseEntries ? 'text-emerald-400' : 'text-slate-500'
                }`}
              />
            )}
            <h2 className="text-base font-extrabold text-white">
              Detector Antifrágil de Ralos Financeiros
            </h2>
          </div>
          <Badge
            tone={
              leakSimulation.hasLeaks
                ? 'gold'
                : leakSimulation.hasExpenseEntries
                  ? 'emerald'
                  : 'slate'
            }
          >
            {leakSimulation.hasLeaks
              ? `Ralos: ${formatBRL(leakSimulation.totalLeakMonthlyBrl)}`
              : leakSimulation.hasExpenseEntries
                ? 'Zero Ralos'
                : 'Sem Lançamentos'}
          </Badge>
        </div>

        <p className="text-sm leading-relaxed text-slate-200">
          {leakSimulation.educationalMessage}
        </p>

        {leakSimulation.hasLeaks && (
          <div className="grid gap-3 sm:grid-cols-2">
            <div className="rounded-xl border border-emerald-500/35 bg-obsidian-950/90 p-3.5">
              <span className="text-xs font-semibold text-slate-400">
                Capital Acumulado (Corte de 50% em 10 Anos)
              </span>
              <p className="money-value mt-1 text-lg font-extrabold text-emerald-400">
                {formatBRL(leakSimulation.projected10YearsCapitalBrl)}
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Redirecionando {formatBRL(leakSimulation.redirected50PercentMonthlyBrl)}/mês
              </p>
            </div>

            <div className="rounded-xl border border-gold-500/35 bg-obsidian-950/90 p-3.5">
              <span className="flex items-center gap-1 text-xs font-semibold text-slate-400">
                <Sparkles className="h-3.5 w-3.5 text-gold-400" />
                Renda Passiva Estimada no Ano 10
              </span>
              <p className="money-value mt-1 text-lg font-extrabold text-gold-300">
                +{formatBRL(leakSimulation.estimatedMonthlyPassiveIncome10yBrl)}/mês
              </p>
              <p className="mt-0.5 text-[11px] text-slate-400">
                Troca desperdício invisível por liberdade
              </p>
            </div>
          </div>
        )}

        {leakSimulation.topLeakCategories.length > 0 && (
          <div className="space-y-1.5 rounded-xl border border-amber-500/25 bg-obsidian-950/70 p-3">
            <span className="flex items-center gap-1.5 text-xs font-bold text-amber-300">
              <AlertTriangle className="h-3.5 w-3.5" />
              Principais focos de vazamento no mês:
            </span>
            <div className="flex flex-wrap gap-2 pt-1">
              {leakSimulation.topLeakCategories.map((c) => (
                <Badge key={c.label} tone="rose">
                  {c.label}: {formatBRL(c.amountBrl)}
                </Badge>
              ))}
            </div>
          </div>
        )}

        <p className="text-[11px] leading-relaxed text-slate-400">
          {leakSimulation.cvmDisclaimer}
        </p>
      </Card>

      {/* Mapa de Despesas por Categoria */}
      <Card className="space-y-4 lg:col-span-6">
        <div className="flex items-center justify-between border-b border-slate-800/80 pb-3">
          <h2 className="text-base font-extrabold text-white">
            Raio-X das Saídas por Categoria
          </h2>
          <Badge tone="slate">{categoryBreakdown.length} categorias</Badge>
        </div>

        {categoryBreakdown.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-obsidian-950/50 py-10 text-center text-xs text-slate-400">
            Nenhuma despesa registrada neste mês ainda.
          </div>
        ) : (
          <div className="max-h-64 space-y-3 overflow-y-auto pr-1">
            {categoryBreakdown.map((cat) => {
              const barColor =
                cat.nature === 'leak'
                  ? 'bg-rose-500'
                  : cat.nature === 'lifestyle'
                    ? 'bg-gold-400'
                    : 'bg-sky-400';

              return (
                <div key={cat.category} className="space-y-1">
                  <div className="flex items-center justify-between text-xs">
                    <div className="flex items-center gap-2">
                      <span className="font-semibold text-slate-200">{cat.label}</span>
                      <Badge
                        tone={
                          cat.nature === 'leak'
                            ? 'rose'
                            : cat.nature === 'lifestyle'
                              ? 'gold'
                              : 'sky'
                        }
                        className="text-[10px]"
                      >
                        {cat.nature === 'leak'
                          ? 'Ralo'
                          : cat.nature === 'lifestyle'
                            ? 'Estilo de Vida'
                            : 'Essencial'}
                      </Badge>
                    </div>
                    <span className="money-value font-bold text-white">
                      {formatBRL(cat.amountBrl)} ({formatPercent(cat.shareOfExpensesPercent, 1)})
                    </span>
                  </div>
                  <div className="h-2 w-full overflow-hidden rounded-full bg-obsidian-950">
                    <div
                      className={`h-full rounded-full ${barColor}`}
                      style={{ width: `${Math.min(100, Math.max(3, cat.shareOfExpensesPercent))}%` }}
                    />
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </Card>
    </div>
  );
}
