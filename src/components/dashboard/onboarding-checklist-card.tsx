'use client';

import React from 'react';
import Link from 'next/link';
import { ArrowRight, CheckCircle2, Circle, Sparkles } from 'lucide-react';
import { Badge, Button, Card } from '@/components/ui/primitives';
import type { PortfolioSnapshotDTO } from '@/server/engines/portfolio.service';

export function OnboardingChecklistCard({ snapshot }: { snapshot: PortfolioSnapshotDTO }) {
  const step1Done =
    snapshot.objectives.hasCustomObjectives &&
    snapshot.objectives.emergencyConfig.monthlyExpense > 0;

  const targets = snapshot.objectives.assetTargets;
  const totalTargetedAssets =
    (targets.acoes?.length || 0) +
    (targets.fiis?.length || 0) +
    (targets.fixed?.length || 0) +
    (targets.stocks?.length || 0) +
    (targets.reits?.length || 0);
  const step2Done = totalTargetedAssets > 0;
  const step3Done = snapshot.flatHoldings.length > 0;

  if (step1Done && step2Done && step3Done) return null;

  const completedCount = [step1Done, step2Done, step3Done].filter(Boolean).length;

  const steps = [
    {
      done: step1Done,
      title: '1. Definir Custo de Vida & Reserva',
      href: '/bem-vindo',
      cta: 'Configurar'
    },
    {
      done: step2Done,
      title: '2. Escolher Ativos nas Metas',
      href: '/definir-objetivos',
      cta: 'Escolher'
    },
    {
      done: step3Done,
      title: '3. Importar B3 ou 1º Aporte',
      href: '/carteira',
      cta: 'Registrar'
    },
    {
      done: false,
      title: '4. Simular Onde Aportar',
      href: '/onde-aportar',
      cta: 'Simular'
    }
  ];

  return (
    <Card className="space-y-4 border-gold-500/40 bg-gradient-to-r from-obsidian-900 to-[#141107] p-5">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div className="flex items-center gap-2.5">
          <Sparkles className="h-5 w-5 text-gold-400" />
          <div>
            <h2 className="text-base font-extrabold text-white">
              Primeiros Passos na MANTFRAI ({completedCount}/3 etapas base concluídas)
            </h2>
            <p className="text-xs text-slate-300">
              Complete sua configuração inicial para destravar diagnósticos 100% calibrados à sua realidade.
            </p>
          </div>
        </div>

        <Link href="/bem-vindo">
          <Button type="button" variant="gold" size="sm">
            Assistente de Boas-Vindas
            <ArrowRight className="h-3.5 w-3.5" />
          </Button>
        </Link>
      </div>

      <div className="grid gap-2.5 sm:grid-cols-2 lg:grid-cols-4">
        {steps.map((s) => (
          <Link
            key={s.title}
            href={s.href}
            className={`flex items-center justify-between gap-2 rounded-xl border px-3.5 py-2.5 text-xs transition ${
              s.done
                ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-200'
                : 'border-slate-800 bg-obsidian-950 text-slate-200 hover:border-gold-500/40'
            }`}
          >
            <span className="flex items-center gap-2 font-bold">
              {s.done ? (
                <CheckCircle2 className="h-4 w-4 shrink-0 text-emerald-400" />
              ) : (
                <Circle className="h-4 w-4 shrink-0 text-gold-400" />
              )}
              <span>{s.title}</span>
            </span>
            <Badge tone={s.done ? 'emerald' : 'gold'}>{s.done ? 'OK' : s.cta}</Badge>
          </Link>
        ))}
      </div>
    </Card>
  );
}
