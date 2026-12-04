'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import {
  ArrowDownRight,
  ArrowUpRight,
  CalendarClock,
  ChevronLeft,
  ChevronRight,
  Compass,
  Flame,
  Plus,
  RefreshCw,
  Shield,
  Trash2
} from 'lucide-react';
import { Badge, Button, Card, Skeleton } from '@/components/ui/primitives';
import { formatBRL, formatPercent } from '@/lib/money';
import {
  useCashflowData,
  useDeleteCashflowEntry,
  useMaterializeRecurringMonth
} from '@/hooks/use-cashflow';
import { resolveCategoryLabel } from '@/server/engines/cashflow.engine';
import { QuickCashBanner } from '@/components/orcamento/quick-cash-banner';
import { LeakDetectorCard } from '@/components/orcamento/leak-detector-card';
import {
  NewCashflowEntryModal,
  RecurringRulesModal
} from '@/components/orcamento/cashflow-modals';

function shiftYearMonth(ym: string, deltaMonths: number): string {
  const [yStr, mStr] = ym.split('-');
  const dt = new Date(Number(yStr || 2026), Number(mStr || 1) - 1 + deltaMonths, 1);
  return `${dt.getFullYear()}-${String(dt.getMonth() + 1).padStart(2, '0')}`;
}

function formatMonthTitle(ym: string): string {
  const [yStr, mStr] = ym.split('-');
  const dt = new Date(Number(yStr || 2026), Number(mStr || 1) - 1, 1);
  return dt.toLocaleDateString('pt-BR', { month: 'long', year: 'numeric' });
}

export default function OrcamentoPage() {
  const nowYm = `${new Date().getFullYear()}-${String(new Date().getMonth() + 1).padStart(2, '0')}`;
  const [selectedMonth, setSelectedMonth] = useState(nowYm);
  const [showNewModal, setShowNewModal] = useState(false);
  const [showRecurringModal, setShowRecurringModal] = useState(false);

  const { data, isLoading } = useCashflowData(selectedMonth);
  const deleteEntry = useDeleteCashflowEntry();
  const materializeMonth = useMaterializeRecurringMonth();

  if (isLoading || !data) {
    return <Skeleton className="h-[560px]" />;
  }

  const { summary, entries, recurringRules, pendingRecurringCount } = data;

  return (
    <div className="space-y-6">
      {/* Cabeçalho Executivo + Navegador Mensal */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Meu Caixa &amp; Orçamento Antifrágil
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm">
            Controle entradas, despesas fixas e ralos financeiros para maximizar seu aporte mensal.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <div className="flex items-center gap-1 rounded-xl border border-slate-800 bg-obsidian-900 px-2 py-1">
            <button
              type="button"
              aria-label="Mês anterior"
              onClick={() => setSelectedMonth((m) => shiftYearMonth(m, -1))}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-obsidian-800 hover:text-white"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <span className="min-w-[140px] text-center text-xs font-extrabold capitalize text-gold-300 sm:text-sm">
              {formatMonthTitle(selectedMonth)}
            </span>
            <button
              type="button"
              aria-label="Próximo mês"
              onClick={() => setSelectedMonth((m) => shiftYearMonth(m, 1))}
              className="rounded-lg p-1.5 text-slate-300 hover:bg-obsidian-800 hover:text-white"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <Button
            type="button"
            variant="outline"
            size="md"
            onClick={() => setShowRecurringModal(true)}
          >
            <CalendarClock className="h-4 w-4 text-gold-400" />
            Fixos Mensais ({recurringRules.length})
          </Button>

          <Button
            type="button"
            variant="gold"
            size="md"
            onClick={() => setShowNewModal(true)}
          >
            <Plus className="h-4 w-4" />
            Novo Lançamento
          </Button>
        </div>
      </div>

      {/* Gaveta 1: Caixa Rápido Separado */}
      <QuickCashBanner
        quickCashBalanceBrl={summary.quickCashBalanceBrl}
        quickCashNotes={summary.quickCashNotes}
      />

      {/* Aviso Inteligente de Recorrentes Pendentes */}
      {pendingRecurringCount > 0 && (
        <div className="flex flex-wrap items-center justify-between gap-3 rounded-2xl border border-gold-500/40 bg-gold-500/10 px-4 py-3.5">
          <p className="text-xs font-semibold text-gold-200 sm:text-sm">
            ⚡ Você tem <strong className="text-white">{pendingRecurringCount}</strong> conta(s)/salário(s) fixos prontos para preencher automaticamente em{' '}
            <strong className="capitalize text-white">{formatMonthTitle(selectedMonth)}</strong>.
          </p>
          <Button
            type="button"
            variant="gold"
            size="sm"
            disabled={materializeMonth.isPending}
            onClick={() => materializeMonth.mutate(selectedMonth)}
          >
            <RefreshCw className={`h-3.5 w-3.5 ${materializeMonth.isPending ? 'animate-spin' : ''}`} />
            Lançar Fixos Agora
          </Button>
        </div>
      )}

      {/* 4 KPIs do Fluxo Mensal */}
      <div className="grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
        <Card>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Entradas no Mês</span>
            <ArrowUpRight className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="money-value mt-2 text-2xl font-extrabold text-emerald-400">
            {formatBRL(summary.totalIncomeBrl)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Salários, extras e receitas operacionais
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Custo de Vida Essencial</span>
            <Shield className="h-4 w-4 text-sky-400" />
          </div>
          <p className="money-value mt-2 text-2xl font-extrabold text-white">
            {formatBRL(summary.essentialExpensesBrl)}
          </p>
          <p className="mt-1 text-xs text-sky-300">
            Base real para calibrar sua Reserva
          </p>
        </Card>

        <Card>
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Estilo de Vida + Ralos</span>
            <Flame className="h-4 w-4 text-amber-400" />
          </div>
          <p className="money-value mt-2 text-2xl font-extrabold text-rose-300">
            {formatBRL(summary.lifestyleExpensesBrl + summary.leakExpensesBrl)}
          </p>
          <p className="mt-1 text-xs text-slate-400">
            Ralos detectados: <strong className="text-rose-400">{formatBRL(summary.leakExpensesBrl)}</strong>
          </p>
        </Card>

        <Card className="border-emerald-500/35 bg-[#071913]">
          <div className="flex items-center justify-between text-xs text-emerald-200">
            <span>Sobra Disponível p/ Aporte</span>
            <Compass className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="money-value mt-2 text-2xl font-extrabold text-emerald-300">
            {formatBRL(summary.investableSurplusBrl)}
          </p>
          <div className="mt-2 flex items-center justify-between gap-2">
            <Badge tone="emerald">
              Poupança: {formatPercent(summary.savingsRatePercent, 1)}
            </Badge>
            {summary.investableSurplusBrl > 0 && (
              <Link
                href={`/onde-aportar?budgetAmount=${summary.investableSurplusBrl.toFixed(2)}`}
                className="text-xs font-extrabold text-gold-300 underline-offset-4 hover:underline"
              >
                Aportar Sobra ➔
              </Link>
            )}
          </div>
        </Card>
      </div>

      {/* Detector Antifrágil de Ralos + Categorias */}
      <LeakDetectorCard
        leakSimulation={summary.leakSimulation}
        categoryBreakdown={summary.categoryBreakdown}
      />

      {/* Extrato Detalhado do Mês */}
      <Card className="space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-2 border-b border-slate-800 pb-3">
          <h2 className="text-base font-extrabold text-white">
            Extrato de Lançamentos ({entries.length})
          </h2>
          <span className="text-xs text-slate-400">
            Saldo líquido do mês:{' '}
            <strong className={summary.netBalanceBrl >= 0 ? 'text-emerald-400' : 'text-rose-400'}>
              {formatBRL(summary.netBalanceBrl)}
            </strong>
          </span>
        </div>

        {entries.length === 0 ? (
          <div className="rounded-xl border border-dashed border-slate-800 bg-obsidian-950/60 py-10 text-center">
            <p className="text-sm font-bold text-slate-200">
              Nenhum lançamento registrado em {formatMonthTitle(selectedMonth)}.
            </p>
            <p className="mt-1 text-xs text-slate-400">
              Cadastre seus Fixos Mensais ou clique em Novo Lançamento acima.
            </p>
          </div>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left text-sm">
              <thead className="border-b border-slate-800 text-xs font-bold uppercase text-slate-400">
                <tr>
                  <th className="px-3 py-2.5">Data</th>
                  <th className="px-3 py-2.5">Descrição</th>
                  <th className="px-3 py-2.5">Categoria / Natureza</th>
                  <th className="px-3 py-2.5 text-right">Valor</th>
                  <th className="px-3 py-2.5 text-center">Ação</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800/70">
                {entries.map((item) => (
                  <tr key={item.id} className="hover:bg-obsidian-800/40">
                    <td className="money-value whitespace-nowrap px-3 py-2.5 text-xs text-slate-300">
                      {item.entryDate.split('-').reverse().join('/')}
                    </td>
                    <td className="px-3 py-2.5 font-semibold text-white">
                      <div className="flex items-center gap-2">
                        {item.type === 'income' ? (
                          <ArrowUpRight className="h-4 w-4 shrink-0 text-emerald-400" />
                        ) : (
                          <ArrowDownRight className="h-4 w-4 shrink-0 text-rose-400" />
                        )}
                        <span>{item.title}</span>
                      </div>
                    </td>
                    <td className="px-3 py-2.5">
                      <div className="flex flex-wrap items-center gap-1.5">
                        <Badge tone="slate">{resolveCategoryLabel(item.category)}</Badge>
                        {item.type === 'expense' && (
                          <Badge
                            tone={
                              item.nature === 'leak'
                                ? 'rose'
                                : item.nature === 'lifestyle'
                                  ? 'gold'
                                  : 'sky'
                            }
                          >
                            {item.nature === 'leak'
                              ? 'Ralo'
                              : item.nature === 'lifestyle'
                                ? 'Estilo'
                                : 'Essencial'}
                          </Badge>
                        )}
                      </div>
                    </td>
                    <td
                      className={`money-value whitespace-nowrap px-3 py-2.5 text-right font-extrabold ${
                        item.type === 'income' ? 'text-emerald-400' : 'text-rose-300'
                      }`}
                    >
                      {item.type === 'income' ? '+' : '-'}
                      {formatBRL(item.amountBrl)}
                    </td>
                    <td className="px-3 py-2.5 text-center">
                      <button
                        type="button"
                        aria-label={`Excluir lançamento ${item.title}`}
                        onClick={() => deleteEntry.mutate(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </Card>

      {showNewModal && (
        <NewCashflowEntryModal
          referenceMonth={selectedMonth}
          onClose={() => setShowNewModal(false)}
        />
      )}

      {showRecurringModal && (
        <RecurringRulesModal
          rules={recurringRules}
          referenceMonth={selectedMonth}
          onClose={() => setShowRecurringModal(false)}
        />
      )}
    </div>
  );
}
