'use client';

import React from 'react';
import { AlertTriangle } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { formatBRL, formatPercent } from '@/lib/money';
import type { ExpensiveLiabilityAlertDTO } from '@/server/engines/net-worth.engine';

interface ExpensiveDebtAlertProps {
  alerts: ExpensiveLiabilityAlertDTO[];
  cvmDisclaimer: string;
}

export function ExpensiveDebtAlert({ alerts, cvmDisclaimer }: ExpensiveDebtAlertProps) {
  if (alerts.length === 0) return null;

  return (
    <Card className="space-y-3.5 border-rose-500/45 bg-[#1c0a10] p-5">
      <div className="flex flex-wrap items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <AlertTriangle className="h-5 w-5 text-rose-400" />
          <h3 className="text-base font-extrabold text-white">
            Alerta Matemático de Passivo Acima da Taxa Selic
          </h3>
        </div>
        <Badge tone="rose">
          {alerts.length} {alerts.length === 1 ? 'contrato caro' : 'contratos caros'}
        </Badge>
      </div>

      <div className="space-y-2.5">
        {alerts.map((alert) => (
          <div
            key={alert.itemId}
            className="rounded-xl border border-rose-500/30 bg-obsidian-950/85 p-3.5 text-xs leading-relaxed text-slate-200 sm:text-sm"
          >
            <div className="mb-1 flex flex-wrap items-center justify-between gap-2">
              <strong className="text-white">{alert.name}</strong>
              <span className="money-value font-extrabold text-rose-300">
                CET {formatPercent(alert.annualInterestCetPercent)} a.a. • Juros ~{formatBRL(alert.estimatedAnnualInterestCostBrl)}/ano
              </span>
            </div>
            <p>{alert.educationalNote}</p>
          </div>
        ))}
      </div>

      <p className="text-[11px] leading-relaxed text-slate-400">{cvmDisclaimer}</p>
    </Card>
  );
}
