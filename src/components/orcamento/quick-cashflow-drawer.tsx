'use client';

import React, { useState } from 'react';
import {
  Car,
  Check,
  Flame,
  HeartPulse,
  PlusCircle,
  ShoppingCart,
  Utensils,
  Wallet,
  X
} from 'lucide-react';
import { Button, Input } from '@/components/ui/primitives';
import { useCreateCashflowEntry } from '@/hooks/use-cashflow';
import type { CashflowEntryType, CashflowNature } from '@/server/engines/cashflow.engine';

interface QuickPreset {
  id: string;
  label: string;
  defaultTitle: string;
  type: CashflowEntryType;
  category: string;
  nature: CashflowNature;
  icon: React.ComponentType<{ className?: string }>;
}

const QUICK_PRESETS: readonly QuickPreset[] = [
  {
    id: 'mercado',
    label: 'Mercado',
    defaultTitle: 'Supermercado / Feira',
    type: 'expense',
    category: 'mercado',
    nature: 'essential',
    icon: ShoppingCart
  },
  {
    id: 'transporte',
    label: 'Combustível',
    defaultTitle: 'Transporte / Combustível',
    type: 'expense',
    category: 'transporte',
    nature: 'essential',
    icon: Car
  },
  {
    id: 'delivery',
    label: 'Delivery / Ralo',
    defaultTitle: 'Delivery / Impulso',
    type: 'expense',
    category: 'delivery_impulso',
    nature: 'leak',
    icon: Flame
  },
  {
    id: 'lazer',
    label: 'Restaurante',
    defaultTitle: 'Lazer / Restaurante',
    type: 'expense',
    category: 'lazer',
    nature: 'lifestyle',
    icon: Utensils
  },
  {
    id: 'saude',
    label: 'Saúde / Conta',
    defaultTitle: 'Farmácia / Conta Essencial',
    type: 'expense',
    category: 'saude',
    nature: 'essential',
    icon: HeartPulse
  },
  {
    id: 'receita',
    label: 'Receita / Extra',
    defaultTitle: 'Entrada / Renda Extra',
    type: 'income',
    category: 'renda_extra',
    nature: 'income',
    icon: Wallet
  }
] as const;

function parseQuickAmount(raw: string): number {
  const cleaned = raw.trim().replace(/\./g, '').replace(',', '.');
  const parsed = Number(raw.includes(',') ? cleaned : raw);
  return Number.isFinite(parsed) && parsed > 0 ? parsed : 0;
}

export function QuickCashflowDrawer({
  open,
  onClose
}: {
  open: boolean;
  onClose: () => void;
}) {
  const createEntry = useCreateCashflowEntry();
  const [selectedPresetId, setSelectedPresetId] = useState<string>('mercado');
  const [natureOverride, setNatureOverride] = useState<CashflowNature | null>(null);
  const [amountInput, setAmountInput] = useState('');
  const [customTitle, setCustomTitle] = useState('');
  const [errorMsg, setErrorMsg] = useState('');
  const [savedToast, setSavedToast] = useState(false);

  if (!open) return null;

  const activePreset =
    QUICK_PRESETS.find((p) => p.id === selectedPresetId) ?? QUICK_PRESETS[0]!;
  const effectiveNature: CashflowNature =
    activePreset.type === 'income' ? 'income' : (natureOverride ?? activePreset.nature);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const amountBrl = parseQuickAmount(amountInput);
    if (amountBrl <= 0) {
      setErrorMsg('Digite um valor maior que R$ 0,00.');
      return;
    }

    const todayStr = new Date().toISOString().slice(0, 10);
    try {
      await createEntry.mutateAsync({
        entryDate: todayStr,
        type: activePreset.type,
        nature: effectiveNature,
        category: activePreset.category,
        title: customTitle.trim() || activePreset.defaultTitle,
        amountBrl
      });
      setSavedToast(true);
      setAmountInput('');
      setCustomTitle('');
      setTimeout(() => {
        setSavedToast(false);
        onClose();
      }, 650);
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Falha ao salvar lançamento rápido.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/75 backdrop-blur-sm sm:items-center sm:p-4">
      <div className="w-full max-w-md rounded-t-3xl border border-gold-500/35 bg-obsidian-900 p-5 shadow-private sm:rounded-2xl">
        <div className="mb-3 flex items-center justify-between border-b border-slate-800 pb-2.5">
          <div className="flex items-center gap-2">
            <PlusCircle className="h-5 w-5 text-gold-400" />
            <h3 className="text-base font-extrabold text-white">
              Lançamento Relâmpago (Bolso)
            </h3>
          </div>
          <button
            type="button"
            aria-label="Fechar lançamento rápido"
            onClick={onClose}
            className="rounded-lg p-1.5 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-3.5">
          {/* 1. Valor em Destaque para Polegar */}
          <div>
            <label
              htmlFor="quick-entry-amount"
              className="mb-1 block text-xs font-bold text-slate-300"
            >
              Valor (R$)
            </label>
            <Input
              id="quick-entry-amount"
              type="text"
              inputMode="decimal"
              autoFocus
              required
              placeholder="0,00"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9.,]/g, ''))}
              className="money-value h-12 text-center text-2xl font-extrabold text-white"
            />
          </div>

          {/* 2. Chips Grandes de 1 Toque */}
          <div>
            <span className="mb-1.5 block text-xs font-bold text-slate-300">
              Toque na Categoria
            </span>
            <div className="grid grid-cols-3 gap-2">
              {QUICK_PRESETS.map((preset) => {
                const Icon = preset.icon;
                const selected = preset.id === activePreset.id;
                const isIncome = preset.type === 'income';
                const isLeak = preset.nature === 'leak';

                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => {
                      setSelectedPresetId(preset.id);
                      setNatureOverride(null);
                    }}
                    className={`flex flex-col items-center justify-center gap-1 rounded-xl border px-2 py-2.5 text-xs font-bold transition ${
                      selected
                        ? isIncome
                          ? 'border-emerald-400 bg-emerald-500/20 text-emerald-200'
                          : isLeak
                            ? 'border-rose-400 bg-rose-500/20 text-rose-200'
                            : 'border-gold-400 bg-gold-500/20 text-gold-200'
                        : 'border-slate-800 bg-obsidian-950 text-slate-300 hover:border-slate-700'
                    }`}
                  >
                    <Icon className="h-4 w-4" />
                    <span className="truncate">{preset.label}</span>
                  </button>
                );
              })}
            </div>
          </div>

          {/* 3. Ajuste fino opcional de Natureza para Despesa */}
          {activePreset.type === 'expense' && (
            <div className="grid grid-cols-3 gap-1.5 rounded-xl border border-slate-800 bg-obsidian-950 p-1">
              {(
                [
                  { key: 'essential', label: '🛡️ Essencial' },
                  { key: 'lifestyle', label: '✨ Estilo' },
                  { key: 'leak', label: '🔥 Ralo' }
                ] as const
              ).map((opt) => (
                <button
                  key={opt.key}
                  type="button"
                  onClick={() => setNatureOverride(opt.key)}
                  className={`rounded-lg py-1.5 text-[11px] font-bold transition ${
                    effectiveNature === opt.key
                      ? 'bg-obsidian-800 text-white shadow-sm'
                      : 'text-slate-400 hover:text-slate-200'
                  }`}
                >
                  {opt.label}
                </button>
              ))}
            </div>
          )}

          {/* 4. Descrição Opcional */}
          <div>
            <label htmlFor="quick-entry-desc" className="sr-only">
              Observação opcional
            </label>
            <Input
              id="quick-entry-desc"
              type="text"
              placeholder={`Descrição opcional (padrão: ${activePreset.defaultTitle})`}
              value={customTitle}
              onChange={(e) => setCustomTitle(e.target.value)}
              className="h-9 text-xs"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-1.5 text-xs text-rose-200">
              {errorMsg}
            </p>
          )}

          {savedToast ? (
            <div className="flex h-11 items-center justify-center gap-2 rounded-xl bg-emerald-500 font-extrabold text-obsidian-950">
              <Check className="h-5 w-5" />
              <span>Registrado no Orçamento!</span>
            </div>
          ) : (
            <Button
              type="submit"
              variant={activePreset.type === 'income' ? 'emerald' : 'gold'}
              size="lg"
              className="h-11 w-full text-base font-extrabold"
              disabled={createEntry.isPending}
            >
              {createEntry.isPending
                ? 'Salvando...'
                : activePreset.type === 'income'
                  ? 'Registrar Entrada'
                  : 'Registrar Gasto Agora'}
            </Button>
          )}
        </form>
      </div>
    </div>
  );
}
