'use client';

import React, { useEffect, useState } from 'react';
import { Check, Edit3, Info, Wallet, X } from 'lucide-react';
import { Badge, Button, Card, Input } from '@/components/ui/primitives';
import { formatBRL } from '@/lib/money';
import { useUpdateQuickCash } from '@/hooks/use-cashflow';

interface QuickCashBannerProps {
  quickCashBalanceBrl: number;
  quickCashNotes: string | null;
}

export function QuickCashBanner({
  quickCashBalanceBrl,
  quickCashNotes
}: QuickCashBannerProps) {
  const updateQuickCash = useUpdateQuickCash();
  const [editing, setEditing] = useState(false);
  const [balanceInput, setBalanceInput] = useState(String(quickCashBalanceBrl || 0));
  const [notesInput, setNotesInput] = useState(quickCashNotes || '');

  useEffect(() => {
    setBalanceInput(String(quickCashBalanceBrl || 0));
    setNotesInput(quickCashNotes || '');
  }, [quickCashBalanceBrl, quickCashNotes]);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleaned = balanceInput.trim().replace(/\./g, '').replace(',', '.');
    const numeric = Number(balanceInput.includes(',') ? cleaned : balanceInput);
    await updateQuickCash.mutateAsync({
      quickCashBalanceBrl: Number.isFinite(numeric) && numeric >= 0 ? numeric : 0,
      quickCashNotes: notesInput.trim() || undefined
    });
    setEditing(false);
  };

  return (
    <Card className="border-sky-500/30 bg-obsidian-900/95 p-4 sm:p-5">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div className="flex items-start gap-3.5">
          <div className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl border border-sky-500/35 bg-sky-500/15 text-sky-300">
            <Wallet className="h-5 w-5" />
          </div>
          <div>
            <div className="flex flex-wrap items-center gap-2">
              <h2 className="text-sm font-extrabold text-white sm:text-base">
                Gaveta 1 • Meu Caixa Rápido (Conta Corrente / Giro)
              </h2>
              <Badge tone="sky">Fora do Motor RDM</Badge>
            </div>
            <p className="mt-1 flex items-center gap-1.5 text-xs text-slate-300">
              <Info className="h-3.5 w-3.5 shrink-0 text-sky-400" />
              <span>
                Dinheiro parado para contas do mês. Soma no seu Patrimônio 360º, mas não distorce a rentabilidade dos seus investimentos.
              </span>
            </p>
          </div>
        </div>

        {!editing ? (
          <div className="flex items-center gap-3">
            <div className="text-right">
              <p className="money-value text-xl font-extrabold text-white sm:text-2xl">
                {formatBRL(quickCashBalanceBrl)}
              </p>
              {quickCashNotes && (
                <p className="text-xs text-slate-400">{quickCashNotes}</p>
              )}
            </div>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={() => setEditing(true)}
            >
              <Edit3 className="h-3.5 w-3.5 text-sky-400" />
              Ajustar Caixa
            </Button>
          </div>
        ) : (
          <form onSubmit={handleSave} className="flex flex-wrap items-end gap-2.5">
            <div>
              <label htmlFor="quick-cash-val" className="mb-1 block text-xs font-bold text-slate-200">
                Saldo Atual em Conta (R$)
              </label>
              <Input
                id="quick-cash-val"
                type="text"
                inputMode="decimal"
                value={balanceInput}
                onChange={(e) => setBalanceInput(e.target.value.replace(/[^0-9.,]/g, ''))}
                className="money-value h-9 w-36 font-bold"
              />
            </div>
            <div>
              <label htmlFor="quick-cash-note" className="mb-1 block text-xs font-bold text-slate-200">
                Onde está (opcional)
              </label>
              <Input
                id="quick-cash-note"
                type="text"
                placeholder="Ex: Conta Itaú + Nubank"
                value={notesInput}
                onChange={(e) => setNotesInput(e.target.value)}
                className="h-9 w-48 text-xs"
              />
            </div>
            <Button type="submit" variant="emerald" size="sm" disabled={updateQuickCash.isPending}>
              <Check className="h-3.5 w-3.5" />
              Salvar
            </Button>
            <Button
              type="button"
              variant="ghost"
              size="icon"
              aria-label="Cancelar edição do caixa rápido"
              onClick={() => setEditing(false)}
            >
              <X className="h-4 w-4" />
            </Button>
          </form>
        )}
      </div>
    </Card>
  );
}
