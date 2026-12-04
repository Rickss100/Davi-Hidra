'use client';

import React from 'react';
import Link from 'next/link';
import { Building2, Landmark, Layers, ShieldAlert, Wallet } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { formatBRL, formatPercent } from '@/lib/money';
import type { NetWorth360SummaryDTO } from '@/server/engines/net-worth.engine';

interface NetWorth360BannerProps {
  data: NetWorth360SummaryDTO;
  compactForHome?: boolean;
}

export function NetWorth360Banner({ data, compactForHome = false }: NetWorth360BannerProps) {
  return (
    <Card className="space-y-4 border-gold-500/30 bg-obsidian-900/95 p-5">
      <div className="flex flex-wrap items-center justify-between gap-3 border-b border-slate-800/80 pb-3.5">
        <div className="flex items-center gap-2.5">
          <Layers className="h-5 w-5 text-gold-400" />
          <div>
            <h2 className="text-base font-extrabold text-white sm:text-lg">
              Patrimônio Líquido Global 360º (Regra das 3 Gavetas)
            </h2>
            <p className="text-xs text-slate-400">
              Soma Investimentos + Caixa Rápido + Bens Reais descontando Financiamentos, sem misturar pesos no Motor RDM.
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-2">
          <Badge tone="gold">
            Imobilizado: {formatPercent(data.immobilizationPercent, 1)}
          </Badge>
          {data.drawer2TotalLiabilitiesBrl > 0 && (
            <Badge tone={data.debtToAssetRatioPercent > 30 ? 'rose' : 'slate'}>
              Passivos: {formatPercent(data.debtToAssetRatioPercent, 1)}
            </Badge>
          )}
        </div>
      </div>

      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <div className="rounded-xl border border-emerald-500/30 bg-obsidian-950/90 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Gaveta 3 • Investimentos</span>
            <Landmark className="h-4 w-4 text-emerald-400" />
          </div>
          <p className="money-value mt-1.5 text-lg font-extrabold text-emerald-400 sm:text-xl">
            {formatBRL(data.drawer3InvestmentsBrl)}
          </p>
          <span className="text-[11px] text-slate-400">Carteira Barbell &amp; RDM</span>
        </div>

        <div className="rounded-xl border border-sky-500/30 bg-obsidian-950/90 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Gaveta 1 • Caixa Rápido</span>
            <Wallet className="h-4 w-4 text-sky-400" />
          </div>
          <p className="money-value mt-1.5 text-lg font-extrabold text-white sm:text-xl">
            {formatBRL(data.drawer1QuickCashBrl)}
          </p>
          <Link
            href="/orcamento"
            className="text-[11px] font-bold text-sky-300 underline-offset-4 hover:underline"
          >
            Gerenciar giro mensal ➔
          </Link>
        </div>

        <div className="rounded-xl border border-slate-700/80 bg-obsidian-950/90 p-3.5">
          <div className="flex items-center justify-between text-xs text-slate-400">
            <span>Gaveta 2 • Bens Líquidos</span>
            <Building2 className="h-4 w-4 text-gold-400" />
          </div>
          <p className="money-value mt-1.5 text-lg font-extrabold text-white sm:text-xl">
            {formatBRL(data.drawer2NetGoodsBrl)}
          </p>
          <span className="block truncate text-[11px] text-slate-400">
            Bruto {formatBRL(data.drawer2GrossGoodsBrl)} • Dívidas {formatBRL(data.drawer2TotalLiabilitiesBrl)}
          </span>
        </div>

        <div className="rounded-xl border-2 border-gold-500/45 bg-[#171307] p-3.5">
          <div className="flex items-center justify-between text-xs font-bold text-gold-300">
            <span>Patrimônio Líquido 360º</span>
            {data.expensiveDebtAlerts.length > 0 && (
              <ShieldAlert className="h-4 w-4 text-rose-400" />
            )}
          </div>
          <p className="money-value mt-1.5 text-xl font-extrabold text-gold-300 sm:text-2xl">
            {formatBRL(data.netWorth360Brl)}
          </p>
          {compactForHome ? (
            <Link
              href="/bens-e-direitos"
              className="text-[11px] font-extrabold text-white underline-offset-4 hover:underline"
            >
              Abrir Bens &amp; Passivos ➔
            </Link>
          ) : (
            <span className="text-[11px] text-slate-300">
              Custo mensal bens: {formatBRL(data.totalMonthlyCarryingCostBrl)}/mês
            </span>
          )}
        </div>
      </div>
    </Card>
  );
}
