'use client';

import React, { useState } from 'react';
import { CalendarClock, Plus, Trash2, X } from 'lucide-react';
import { Badge, Button, Input, Select } from '@/components/ui/primitives';
import { formatBRL } from '@/lib/money';
import {
  CASHFLOW_CATEGORIES,
  type CashflowEntryType,
  type CashflowNature
} from '@/server/engines/cashflow.engine';
import {
  useCreateCashflowEntry,
  useCreateRecurringRule,
  useDeleteRecurringRule
} from '@/hooks/use-cashflow';
import type { RecurringRuleDTO } from '@/server/dal/cashflow-dal';

function parseAmountBrl(raw: string): number {
  const cleaned = raw.trim().replace(/\./g, '').replace(',', '.');
  const parsed = Number(raw.includes(',') ? cleaned : raw);
  return Number.isFinite(parsed) ? parsed : 0;
}

export function NewCashflowEntryModal({
  referenceMonth,
  onClose
}: {
  referenceMonth: string;
  onClose: () => void;
}) {
  const createEntry = useCreateCashflowEntry();
  const todayStr = new Date().toISOString().slice(0, 10);
  const defaultDate = todayStr.startsWith(referenceMonth) ? todayStr : `${referenceMonth}-05`;

  const [type, setType] = useState<CashflowEntryType>('expense');
  const [category, setCategory] = useState('mercado');
  const [nature, setNature] = useState<CashflowNature>('essential');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [entryDate, setEntryDate] = useState(defaultDate);
  const [errorMsg, setErrorMsg] = useState('');

  const handleCategoryChange = (nextCat: string) => {
    setCategory(nextCat);
    const found = CASHFLOW_CATEGORIES.find((c) => c.id === nextCat);
    if (found) {
      setType(found.defaultType);
      setNature(found.defaultNature);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    const amountBrl = parseAmountBrl(amountInput);
    if (amountBrl <= 0) {
      setErrorMsg('Informe um valor maior que R$ 0,00.');
      return;
    }

    try {
      await createEntry.mutateAsync({
        entryDate,
        type,
        nature: type === 'income' ? 'income' : nature,
        category,
        title: title.trim() || CASHFLOW_CATEGORIES.find((c) => c.id === category)?.label || 'Lançamento',
        amountBrl
      });
      onClose();
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Erro ao registrar lançamento.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-lg rounded-2xl border border-slate-700 bg-obsidian-900 p-6 shadow-private">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-extrabold text-white">Novo Lançamento no Mês</h3>
          <button
            type="button"
            aria-label="Fechar modal de lançamento"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid grid-cols-2 gap-2">
            <button
              type="button"
              onClick={() => {
                setType('expense');
                setCategory('mercado');
                setNature('essential');
              }}
              className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                type === 'expense'
                  ? 'border-rose-500/60 bg-rose-500/15 text-rose-200'
                  : 'border-slate-800 bg-obsidian-950 text-slate-400'
              }`}
            >
              Saída / Despesa
            </button>
            <button
              type="button"
              onClick={() => {
                setType('income');
                setCategory('salario');
                setNature('income');
              }}
              className={`rounded-xl border py-2.5 text-sm font-bold transition ${
                type === 'income'
                  ? 'border-emerald-500/60 bg-emerald-500/15 text-emerald-200'
                  : 'border-slate-800 bg-obsidian-950 text-slate-400'
              }`}
            >
              Entrada / Receita
            </button>
          </div>

          <div className="grid gap-3 sm:grid-cols-2">
            <div>
              <label htmlFor="cf-cat" className="mb-1 block text-xs font-bold text-slate-200">
                Categoria
              </label>
              <Select
                id="cf-cat"
                value={category}
                onChange={(e) => handleCategoryChange(e.target.value)}
              >
                {CASHFLOW_CATEGORIES.filter((c) => c.defaultType === type).map((c) => (
                  <option key={c.id} value={c.id}>
                    {c.label}
                  </option>
                ))}
              </Select>
            </div>

            {type === 'expense' ? (
              <div>
                <label htmlFor="cf-nature" className="mb-1 block text-xs font-bold text-slate-200">
                  Classificação Antifrágil
                </label>
                <Select
                  id="cf-nature"
                  value={nature}
                  onChange={(e) => setNature(e.target.value as CashflowNature)}
                >
                  <option value="essential">🛡️ Custo de Vida Essencial</option>
                  <option value="lifestyle">✨ Estilo de Vida / Lazer</option>
                  <option value="leak">🔥 Ralo Financeiro (Evitável)</option>
                </Select>
              </div>
            ) : (
              <div>
                <label htmlFor="cf-date-inc" className="mb-1 block text-xs font-bold text-slate-200">
                  Data do Recebimento
                </label>
                <Input
                  id="cf-date-inc"
                  type="date"
                  value={entryDate}
                  onChange={(e) => setEntryDate(e.target.value)}
                />
              </div>
            )}
          </div>

          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="cf-amount" className="mb-1 block text-xs font-bold text-slate-200">
                Valor (R$)
              </label>
              <Input
                id="cf-amount"
                type="text"
                inputMode="decimal"
                placeholder="Ex: 250,00"
                required
                value={amountInput}
                onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9.,]/g, ''))}
                className="money-value font-extrabold"
              />
            </div>

            <div className="sm:col-span-7">
              <label htmlFor="cf-title" className="mb-1 block text-xs font-bold text-slate-200">
                Descrição
              </label>
              <Input
                id="cf-title"
                type="text"
                placeholder={type === 'income' ? 'Ex: Salário Mensal' : 'Ex: Compra do mês'}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
              />
            </div>
          </div>

          {type === 'expense' && (
            <div>
              <label htmlFor="cf-date-exp" className="mb-1 block text-xs font-bold text-slate-200">
                Data da Despesa
              </label>
              <Input
                id="cf-date-exp"
                type="date"
                value={entryDate}
                onChange={(e) => setEntryDate(e.target.value)}
              />
            </div>
          )}

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {errorMsg}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="gold" disabled={createEntry.isPending}>
              <Plus className="h-4 w-4" />
              {createEntry.isPending ? 'Salvando...' : 'Confirmar Lançamento'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}

export function RecurringRulesModal({
  rules,
  referenceMonth,
  onClose
}: {
  rules: RecurringRuleDTO[];
  referenceMonth: string;
  onClose: () => void;
}) {
  const createRule = useCreateRecurringRule();
  const deleteRule = useDeleteRecurringRule();

  const [type, setType] = useState<CashflowEntryType>('expense');
  const [category, setCategory] = useState('moradia');
  const [nature, setNature] = useState<CashflowNature>('essential');
  const [title, setTitle] = useState('');
  const [amountInput, setAmountInput] = useState('');
  const [dayOfMonth, setDayOfMonth] = useState('5');

  const handleAddRule = async (e: React.FormEvent) => {
    e.preventDefault();
    const amountBrl = parseAmountBrl(amountInput);
    if (amountBrl <= 0 || !title.trim()) return;

    await createRule.mutateAsync({
      type,
      nature: type === 'income' ? 'income' : nature,
      category,
      title: title.trim(),
      amountBrl,
      dayOfMonth: Number(dayOfMonth) || 5,
      applyToMonth: referenceMonth
    });
    setTitle('');
    setAmountInput('');
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="w-full max-w-2xl rounded-2xl border border-slate-700 bg-obsidian-900 p-6 shadow-private">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <div className="flex items-center gap-2">
            <CalendarClock className="h-5 w-5 text-gold-400" />
            <h3 className="text-lg font-extrabold text-white">
              Salários & Contas Fixas Recorrentes
            </h3>
          </div>
          <button
            type="button"
            aria-label="Fechar contas recorrentes"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleAddRule} className="mb-5 grid items-end gap-2.5 rounded-xl border border-slate-800 bg-obsidian-950 p-3.5 sm:grid-cols-12">
          <div className="sm:col-span-3">
            <label htmlFor="rec-type" className="mb-1 block text-xs font-bold text-slate-300">
              Tipo
            </label>
            <Select
              id="rec-type"
              value={type}
              onChange={(e) => {
                const next = e.target.value as CashflowEntryType;
                setType(next);
                setCategory(next === 'income' ? 'salario' : 'moradia');
                setNature(next === 'income' ? 'income' : 'essential');
              }}
            >
              <option value="expense">Despesa Fixa</option>
              <option value="income">Receita Fixa</option>
            </Select>
          </div>
          <div className="sm:col-span-4">
            <label htmlFor="rec-title" className="mb-1 block text-xs font-bold text-slate-300">
              Nome (ex: Salário, Condomínio)
            </label>
            <Input
              id="rec-title"
              required
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              placeholder="Ex: Energia Elétrica"
            />
          </div>
          <div className="sm:col-span-3">
            <label htmlFor="rec-val" className="mb-1 block text-xs font-bold text-slate-300">
              Valor (R$)
            </label>
            <Input
              id="rec-val"
              required
              inputMode="decimal"
              value={amountInput}
              onChange={(e) => setAmountInput(e.target.value.replace(/[^0-9.,]/g, ''))}
              placeholder="350,00"
              className="money-value font-bold"
            />
          </div>
          <div className="sm:col-span-2">
            <label htmlFor="rec-day" className="mb-1 block text-xs font-bold text-slate-300">
              Dia
            </label>
            <Input
              id="rec-day"
              type="number"
              min="1"
              max="31"
              value={dayOfMonth}
              onChange={(e) => setDayOfMonth(e.target.value)}
            />
          </div>
          {type === 'expense' && (
            <div className="sm:col-span-6">
              <label htmlFor="rec-nat" className="mb-1 block text-xs font-bold text-slate-300">
                Classificação
              </label>
              <Select
                id="rec-nat"
                value={nature}
                onChange={(e) => setNature(e.target.value as CashflowNature)}
              >
                <option value="essential">🛡️ Essencial (Custo de Vida)</option>
                <option value="lifestyle">✨ Estilo de Vida</option>
                <option value="leak">🔥 Assinatura Ociosa / Ralo</option>
              </Select>
            </div>
          )}
          <div className={type === 'expense' ? 'sm:col-span-6' : 'sm:col-span-12'}>
            <Button type="submit" variant="gold" size="md" className="w-full" disabled={createRule.isPending}>
              <Plus className="h-4 w-4" />
              Cadastrar Fixo & Lançar no Mês
            </Button>
          </div>
        </form>

        <div className="max-h-64 space-y-2 overflow-y-auto pr-1">
          {rules.length === 0 ? (
            <p className="py-6 text-center text-xs text-slate-400">
              Nenhum item recorrente cadastrado. Cadastre seu salário e contas mensais acima uma única vez!
            </p>
          ) : (
            rules.map((r) => (
              <div
                key={r.id}
                className="flex items-center justify-between gap-2 rounded-xl border border-slate-800 bg-obsidian-950 px-3.5 py-2.5 text-sm"
              >
                <div>
                  <div className="flex items-center gap-2">
                    <span className="font-bold text-white">{r.title}</span>
                    <Badge tone={r.type === 'income' ? 'emerald' : 'slate'}>
                      Dia {r.dayOfMonth}
                    </Badge>
                    {r.linkedPatrimonyId && (
                      <Badge tone="gold">Vinculado a Bem</Badge>
                    )}
                  </div>
                </div>
                <div className="flex items-center gap-3">
                  <span
                    className={`money-value font-extrabold ${
                      r.type === 'income' ? 'text-emerald-400' : 'text-rose-300'
                    }`}
                  >
                    {r.type === 'income' ? '+' : '-'}
                    {formatBRL(r.amountBrl)}
                  </span>
                  <button
                    type="button"
                    aria-label={`Remover regra recorrente ${r.title}`}
                    onClick={() => deleteRule.mutate(r.id)}
                    className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                  >
                    <Trash2 className="h-4 w-4" />
                  </button>
                </div>
              </div>
            ))
          )}
        </div>
      </div>
    </div>
  );
}
