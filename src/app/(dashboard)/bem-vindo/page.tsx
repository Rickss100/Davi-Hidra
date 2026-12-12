'use client';

import React, { useState } from 'react';
import Link from 'next/link';
import { useRouter } from 'next/navigation';
import { useQueryClient } from '@tanstack/react-query';
import {
  ArrowRight,
  Briefcase,
  CheckCircle2,
  Compass,
  Globe,
  Radar,
  ShieldCheck,
  Sparkles,
  UploadCloud,
  Wallet
} from 'lucide-react';
import { usePortfolioData } from '@/hooks/use-portfolio';
import { Badge, Button, Card, Input, Select, Skeleton } from '@/components/ui/primitives';
import { formatBRL } from '@/lib/money';
import { MACRO_MODEL_BRASIL, MACRO_MODEL_GLOBAL } from '@/server/engines/davi-hydra.engine';
import type { EmergencyReserveConfig } from '@/db/schema';

function parseBrl(raw: string): number {
  const cleaned = raw.trim().replace(/\./g, '').replace(',', '.');
  const num = Number(raw.includes(',') ? cleaned : raw);
  return Number.isFinite(num) && num >= 0 ? num : 0;
}

export default function BemVindoOnboardingPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const { data, isLoading } = usePortfolioData();

  const [step, setStep] = useState<1 | 2 | 3 | 4>(1);
  const [expenseInput, setExpenseInput] = useState('');
  const [monthsTarget, setMonthsTarget] = useState(6);
  const [strategyMode, setStrategyMode] =
    useState<EmergencyReserveConfig['strategyMode']>('hybrid_70_30');
  const [macroPreset, setMacroPreset] = useState<'brasil' | 'global'>('brasil');
  const [saving, setSaving] = useState(false);
  const [errorMsg, setErrorMsg] = useState('');

  if (isLoading || !data) {
    return <Skeleton className="h-[520px]" />;
  }

  const firstName = data.context.portfolioOwner.name.split(' ')[0] || 'Investidor';
  const parsedExpense = parseBrl(expenseInput);

  const handleSaveStep1And2 = async () => {
    setErrorMsg('');
    if (parsedExpense <= 0) {
      setErrorMsg('Informe seu custo de vida mensal essencial maior que R$ 0,00 para continuar.');
      setStep(1);
      return;
    }

    setSaving(true);
    try {
      const macroAllocation =
        macroPreset === 'global' ? MACRO_MODEL_GLOBAL : MACRO_MODEL_BRASIL;
      const res = await fetch('/api/portfolio/objectives', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          macroAllocation,
          emergencyConfig: {
            monthlyExpense: parsedExpense,
            monthsTarget,
            manualReserveBalance: 0,
            strategyMode
          }
        })
      });
      if (!res.ok) {
        setErrorMsg('Não foi possível salvar suas configurações iniciais.');
        return;
      }
      await queryClient.invalidateQueries({ queryKey: ['portfolio-snapshot'] });
      setStep(3);
    } finally {
      setSaving(false);
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6 py-2">
      <div className="flex flex-wrap items-center justify-between gap-3">
        <div>
          <Badge tone="gold" className="mb-2">
            Configuração Inicial Guiada • 4 Passos
          </Badge>
          <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
            Bem-vindo à MANTFRAI, {firstName}!
          </h1>
          <p className="mt-1 text-xs text-slate-300 sm:text-sm">
            Configure sua realidade financeira em 1 minuto — sem números inventados e com total soberania sobre suas escolhas.
          </p>
        </div>

        <Button
          type="button"
          variant="ghost"
          size="sm"
          onClick={() => router.push('/')}
        >
          Explorar painel livremente ➔
        </Button>
      </div>

      {/* Barra de Progresso dos 4 Passos */}
      <div className="grid grid-cols-4 gap-2">
        {[
          { n: 1, label: '1. Custo & Reserva' },
          { n: 2, label: '2. Régua Macro' },
          { n: 3, label: '3. Ativos / Caixa' },
          { n: 4, label: '4. Onde Aportar' }
        ].map((s) => (
          <button
            key={s.n}
            type="button"
            onClick={() => setStep(s.n as 1 | 2 | 3 | 4)}
            className={`rounded-xl border px-2.5 py-2 text-center text-xs font-bold transition ${
              step === s.n
                ? 'border-gold-400 bg-gold-500/20 text-gold-200'
                : step > s.n
                  ? 'border-emerald-500/40 bg-emerald-500/10 text-emerald-300'
                  : 'border-slate-800 bg-obsidian-900 text-slate-400'
            }`}
          >
            {s.label}
          </button>
        ))}
      </div>

      {errorMsg && (
        <div className="rounded-xl border border-rose-500/45 bg-rose-500/15 p-3.5 text-xs font-bold text-rose-200 sm:text-sm">
          {errorMsg}
        </div>
      )}

      {step === 1 && (
        <Card className="space-y-5 border-gold-500/35 p-6">
          <div className="flex items-center gap-2.5">
            <ShieldCheck className="h-6 w-6 text-emerald-400" />
            <h2 className="text-lg font-extrabold text-white">
              Passo 1 — Seu Custo de Vida &amp; Reserva de Emergência
            </h2>
          </div>

          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="onb-expense" className="mb-1.5 block text-xs font-bold text-slate-200">
                Custo de Vida Mensal Essencial (R$)
              </label>
              <Input
                id="onb-expense"
                type="text"
                inputMode="decimal"
                autoFocus
                placeholder="Ex: 3500,00"
                value={expenseInput}
                onChange={(e) => setExpenseInput(e.target.value.replace(/[^0-9.,]/g, ''))}
                className="money-value h-11 text-base font-extrabold text-white"
              />
              <p className="mt-1 text-[11px] text-slate-400">
                Soma das contas essenciais (moradia, alimentação, saúde e transporte).
              </p>
            </div>

            <div>
              <label htmlFor="onb-months" className="mb-1.5 block text-xs font-bold text-slate-200">
                Estabilidade Profissional (Meses de Cobertura)
              </label>
              <Select
                id="onb-months"
                value={String(monthsTarget)}
                onChange={(e) => setMonthsTarget(Number(e.target.value))}
                className="h-11 font-bold"
              >
                <option value="4">🏛️ Concursado / Estável (4 meses)</option>
                <option value="6">🏢 CLT Setor Privado (6 meses)</option>
                <option value="12">💼 Autônomo / Empresário (12 meses)</option>
              </Select>
              {parsedExpense > 0 && (
                <p className="mt-1 text-xs font-bold text-emerald-300">
                  Meta calculada da Reserva: {formatBRL(parsedExpense * monthsTarget)}
                </p>
              )}
            </div>
          </div>

          <div>
            <label htmlFor="onb-strat" className="mb-1.5 block text-xs font-bold text-slate-200">
              Como dividir seus aportes enquanto a Reserva não atinge 100%?
            </label>
            <Select
              id="onb-strat"
              value={strategyMode}
              onChange={(e) =>
                setStrategyMode(e.target.value as EmergencyReserveConfig['strategyMode'])
              }
            >
              <option value="hybrid_70_30">70% Reserva / 30% Carteira (Equilíbrio Recomendado)</option>
              <option value="hybrid_50_50">50% Reserva / 50% Carteira</option>
              <option value="focus_100">100% Reserva até concluir a blindagem</option>
            </Select>
          </div>

          <div className="flex justify-end">
            <Button
              type="button"
              variant="gold"
              onClick={() => {
                if (parsedExpense <= 0) {
                  setErrorMsg('Informe seu custo de vida mensal essencial para avançar.');
                  return;
                }
                setErrorMsg('');
                setStep(2);
              }}
            >
              Próximo: Divisão Macro
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}

      {step === 2 && (
        <Card className="space-y-5 border-gold-500/35 p-6">
          <div className="flex items-center gap-2.5">
            <Globe className="h-6 w-6 text-gold-400" />
            <h2 className="text-lg font-extrabold text-white">
              Passo 2 — Escolha sua Estrutura Macro (Estratégia Barbell)
            </h2>
          </div>

          <p className="text-xs leading-relaxed text-slate-300 sm:text-sm">
            Escolha o ponto de partida das grandes classes da sua carteira (nenhum ativo individual é imposto; você escolherá seus próprios papéis a seguir):
          </p>

          <div className="grid gap-3.5 sm:grid-cols-2">
            <button
              type="button"
              onClick={() => setMacroPreset('brasil')}
              className={`rounded-2xl border p-4 text-left transition ${
                macroPreset === 'brasil'
                  ? 'border-emerald-400 bg-emerald-500/15'
                  : 'border-slate-800 bg-obsidian-950 hover:border-slate-700'
              }`}
            >
              <span className="text-sm font-extrabold text-white">🇧🇷 Modelo Base 100% Brasil</span>
              <p className="mt-1 text-xs text-slate-300">
                15% Renda Fixa • 51% Ações Brasil • 34% Fundos Imobiliários
              </p>
            </button>

            <button
              type="button"
              onClick={() => setMacroPreset('global')}
              className={`rounded-2xl border p-4 text-left transition ${
                macroPreset === 'global'
                  ? 'border-gold-400 bg-gold-500/15'
                  : 'border-slate-800 bg-obsidian-950 hover:border-slate-700'
              }`}
            >
              <span className="text-sm font-extrabold text-white">🌍 Modelo Global (BR + EUA)</span>
              <p className="mt-1 text-xs text-slate-300">
                20% Renda Fixa • 60% Brasil (Ações/FIIs) • 20% Exterior (Dólar)
              </p>
            </button>
          </div>

          <div className="flex justify-between pt-2">
            <Button type="button" variant="outline" onClick={() => setStep(1)}>
              Voltar
            </Button>
            <Button
              type="button"
              variant="gold"
              disabled={saving}
              onClick={handleSaveStep1And2}
            >
              {saving ? 'Gravando Metas...' : 'Salvar Metas Reais & Avançar'}
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}

      {step === 3 && (
        <Card className="space-y-5 border-emerald-500/35 p-6">
          <div className="flex items-center gap-2.5">
            <CheckCircle2 className="h-6 w-6 text-emerald-400" />
            <h2 className="text-lg font-extrabold text-white">
              Passo 3 — Metas Salvas! Como deseja alimentar sua conta?
            </h2>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <Link
              href="/historico"
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-obsidian-950 p-4 transition hover:border-gold-500/50"
            >
              <UploadCloud className="mt-0.5 h-5 w-5 shrink-0 text-gold-400" />
              <div>
                <strong className="block text-sm text-white">Já invisto na B3</strong>
                <span className="text-xs text-slate-400">
                  Importar planilha oficial da Área do Investidor B3
                </span>
              </div>
            </Link>

            <Link
              href="/radar"
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-obsidian-950 p-4 transition hover:border-emerald-500/50"
            >
              <Radar className="mt-0.5 h-5 w-5 shrink-0 text-emerald-400" />
              <div>
                <strong className="block text-sm text-white">Escolher Ativos para Minha Meta</strong>
                <span className="text-xs text-slate-400">
                  Filtrar ações perenes e FIIs no Radar Fundamentalista MFS
                </span>
              </div>
            </Link>

            <Link
              href="/orcamento"
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-obsidian-950 p-4 transition hover:border-sky-500/50"
            >
              <Wallet className="mt-0.5 h-5 w-5 shrink-0 text-sky-400" />
              <div>
                <strong className="block text-sm text-white">Organizar Salário &amp; Contas Fixas</strong>
                <span className="text-xs text-slate-400">
                  Descobrir ralos e calcular quanto sobra todo mês
                </span>
              </div>
            </Link>

            <Link
              href="/carteira"
              className="flex items-start gap-3 rounded-xl border border-slate-800 bg-obsidian-950 p-4 transition hover:border-slate-600"
            >
              <Briefcase className="mt-0.5 h-5 w-5 shrink-0 text-slate-300" />
              <div>
                <strong className="block text-sm text-white">Lançar Ativo Manualmente</strong>
                <span className="text-xs text-slate-400">
                  Registrar Tesouro Selic, CDB, Ações ou FIIs na Carteira
                </span>
              </div>
            </Link>
          </div>

          <div className="flex justify-end">
            <Button type="button" variant="gold" onClick={() => setStep(4)}>
              Avançar p/ Passo 4
              <ArrowRight className="h-4 w-4" />
            </Button>
          </div>
        </Card>
      )}

      {step === 4 && (
        <Card className="space-y-4 border-gold-500/40 p-6 text-center">
          <Sparkles className="mx-auto h-10 w-10 text-gold-400" />
          <h2 className="text-xl font-extrabold text-white">
            Passo 4 — Pronto para o Motor Onde Aportar!
          </h2>
          <p className="mx-auto max-w-lg text-xs leading-relaxed text-slate-300 sm:text-sm">
            Sempre que tiver dinheiro novo para investir, abra o simulador <strong>Onde Aportar</strong> (ou puxe a sobra real do seu Orçamento) para receber a divisão matemática exata respeitando sua Reserva e o Preço Teto.
          </p>
          <div className="flex flex-wrap justify-center gap-3 pt-2">
            <Link href="/definir-objetivos">
              <Button type="button" variant="outline">
                Escolher Ativos da Meta
              </Button>
            </Link>
            <Link href="/onde-aportar">
              <Button type="button" variant="gold">
                <Compass className="h-4 w-4" />
                Ir para Onde Aportar
              </Button>
            </Link>
          </div>
        </Card>
      )}
    </div>
  );
}
