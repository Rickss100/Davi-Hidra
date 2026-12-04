'use client';

import React, { useState } from 'react';
import { Save, X } from 'lucide-react';
import { Button, Input, Select } from '@/components/ui/primitives';
import {
  PATRIMONY_ITEM_TYPES,
  type PatrimonyItemComputedDTO,
  type PatrimonyItemType
} from '@/server/engines/net-worth.engine';
import { useUpsertPatrimonyItem } from '@/hooks/use-patrimony';

function parseNum(raw: string): number {
  const cleaned = raw.trim().replace(/\./g, '').replace(',', '.');
  const parsed = Number(raw.includes(',') ? cleaned : raw);
  return Number.isFinite(parsed) && parsed >= 0 ? parsed : 0;
}

export function PatrimonyFormModal({
  initialItem,
  onClose
}: {
  initialItem: PatrimonyItemComputedDTO | null;
  onClose: () => void;
}) {
  const upsertItem = useUpsertPatrimonyItem();

  const [itemType, setItemType] = useState<PatrimonyItemType>(
    initialItem?.itemType ?? 'imovel'
  );
  const [name, setName] = useState(initialItem?.name ?? '');
  const [acqVal, setAcqVal] = useState(
    initialItem ? String(initialItem.acquisitionValueBrl) : ''
  );
  const [estVal, setEstVal] = useState(
    initialItem ? String(initialItem.estimatedCurrentValueBrl) : ''
  );
  const [acqDate, setAcqDate] = useState(initialItem?.acquisitionDate ?? '');
  const [maintCost, setMaintCost] = useState(
    initialItem ? String(initialItem.monthlyMaintenanceCostBrl) : '0'
  );
  const [hasFinancing, setHasFinancing] = useState(
    initialItem?.hasFinancing ?? false
  );
  const [debtBalance, setDebtBalance] = useState(
    initialItem ? String(initialItem.outstandingDebtBalanceBrl) : ''
  );
  const [installment, setInstallment] = useState(
    initialItem ? String(initialItem.monthlyInstallmentBrl) : ''
  );
  const [remainingInst, setRemainingInst] = useState(
    initialItem ? String(initialItem.remainingInstallments) : '0'
  );
  const [cetInput, setCetInput] = useState(
    initialItem?.annualInterestCetPercent != null
      ? String(initialItem.annualInterestCetPercent)
      : ''
  );
  const [syncToBudget, setSyncToBudget] = useState(
    initialItem?.syncToBudget ?? true
  );
  const [irpfDesc, setIrpfDesc] = useState(initialItem?.irpfDescription ?? '');
  const [errorMsg, setErrorMsg] = useState('');

  const isLiabilityOnly = itemType === 'divida_avulsa';
  const showDebtFields = hasFinancing || isLiabilityOnly;

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setErrorMsg('');
    if (!name.trim()) {
      setErrorMsg('Informe uma identificação para o bem ou passivo.');
      return;
    }

    try {
      await upsertItem.mutateAsync({
        id: initialItem?.id,
        itemType,
        name: name.trim(),
        acquisitionValueBrl: isLiabilityOnly ? 0 : parseNum(acqVal),
        estimatedCurrentValueBrl: isLiabilityOnly ? 0 : parseNum(estVal),
        acquisitionDate: acqDate || null,
        monthlyMaintenanceCostBrl: parseNum(maintCost),
        hasFinancing: showDebtFields,
        outstandingDebtBalanceBrl: showDebtFields ? parseNum(debtBalance) : 0,
        monthlyInstallmentBrl: showDebtFields ? parseNum(installment) : 0,
        remainingInstallments: showDebtFields ? Math.round(parseNum(remainingInst)) : 0,
        annualInterestCetPercent:
          showDebtFields && cetInput.trim() ? parseNum(cetInput) : null,
        syncToBudget,
        irpfDescription: irpfDesc.trim() || null
      });
      onClose();
    } catch (err) {
      setErrorMsg((err as Error)?.message || 'Falha ao salvar registro patrimonial.');
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/75 p-4 backdrop-blur-sm">
      <div className="max-h-[92vh] w-full max-w-2xl overflow-y-auto rounded-2xl border border-slate-700 bg-obsidian-900 p-6 shadow-private">
        <div className="mb-4 flex items-center justify-between border-b border-slate-800 pb-3">
          <h3 className="text-lg font-extrabold text-white">
            {initialItem ? 'Editar Bem ou Passivo' : 'Cadastrar Bem, Direito ou Financiamento'}
          </h3>
          <button
            type="button"
            aria-label="Fechar modal patrimonial"
            onClick={onClose}
            className="rounded-lg p-1 text-slate-400 hover:text-white"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="grid gap-3 sm:grid-cols-12">
            <div className="sm:col-span-5">
              <label htmlFor="pat-type" className="mb-1 block text-xs font-bold text-slate-200">
                Categoria Patrimonial
              </label>
              <Select
                id="pat-type"
                value={itemType}
                onChange={(e) => {
                  const next = e.target.value as PatrimonyItemType;
                  setItemType(next);
                  if (next === 'divida_avulsa') setHasFinancing(true);
                }}
              >
                {PATRIMONY_ITEM_TYPES.map((t) => (
                  <option key={t.id} value={t.id}>
                    {t.label}
                  </option>
                ))}
              </Select>
            </div>

            <div className="sm:col-span-7">
              <label htmlFor="pat-name" className="mb-1 block text-xs font-bold text-slate-200">
                Identificação (ex: Apto Centro, Honda Civic, FGTS)
              </label>
              <Input
                id="pat-name"
                required
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="Ex: Apartamento Residencial"
              />
            </div>
          </div>

          {!isLiabilityOnly && (
            <div className="grid gap-3 sm:grid-cols-3">
              <div>
                <label htmlFor="pat-acq" className="mb-1 block text-xs font-bold text-slate-200">
                  Valor Pago / Custo IRPF (R$)
                </label>
                <Input
                  id="pat-acq"
                  inputMode="decimal"
                  value={acqVal}
                  onChange={(e) => setAcqVal(e.target.value.replace(/[^0-9.,]/g, ''))}
                  placeholder="350000,00"
                  className="money-value font-bold"
                />
              </div>
              <div>
                <label htmlFor="pat-est" className="mb-1 block text-xs font-bold text-slate-200">
                  Valor Estimado Hoje (R$)
                </label>
                <Input
                  id="pat-est"
                  required
                  inputMode="decimal"
                  value={estVal}
                  onChange={(e) => setEstVal(e.target.value.replace(/[^0-9.,]/g, ''))}
                  placeholder="420000,00"
                  className="money-value font-extrabold text-emerald-300"
                />
              </div>
              <div>
                <label htmlFor="pat-maint" className="mb-1 block text-xs font-bold text-slate-200">
                  Manutenção Mensal (R$)
                </label>
                <Input
                  id="pat-maint"
                  inputMode="decimal"
                  value={maintCost}
                  onChange={(e) => setMaintCost(e.target.value.replace(/[^0-9.,]/g, ''))}
                  placeholder="Condomínio/Seguro"
                  className="money-value"
                />
              </div>
            </div>
          )}

          {!isLiabilityOnly && (
            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <label htmlFor="pat-date" className="mb-1 block text-xs font-bold text-slate-200">
                  Data de Aquisição (opcional)
                </label>
                <Input
                  id="pat-date"
                  type="date"
                  value={acqDate}
                  onChange={(e) => setAcqDate(e.target.value)}
                />
              </div>
              <div className="flex items-end pb-1">
                <label
                  htmlFor="pat-has-fin"
                  className="flex cursor-pointer items-center gap-2.5 text-xs font-bold text-gold-300"
                >
                  <input
                    id="pat-has-fin"
                    type="checkbox"
                    checked={hasFinancing}
                    onChange={(e) => setHasFinancing(e.target.checked)}
                    className="h-4 w-4 rounded border-slate-700 bg-obsidian-950"
                  />
                  <span>Este bem possui saldo financiado / consórcio em aberto</span>
                </label>
              </div>
            </div>
          )}

          {showDebtFields && (
            <div className="space-y-3 rounded-xl border border-rose-500/30 bg-obsidian-950 p-4">
              <p className="text-xs font-extrabold uppercase tracking-wider text-rose-300">
                Dados do Passivo / Financiamento (Descontado do Patrimônio Líquido)
              </p>
              <div className="grid gap-3 sm:grid-cols-4">
                <div>
                  <label htmlFor="pat-debt" className="mb-1 block text-xs font-bold text-slate-300">
                    Saldo Devedor (R$)
                  </label>
                  <Input
                    id="pat-debt"
                    inputMode="decimal"
                    value={debtBalance}
                    onChange={(e) => setDebtBalance(e.target.value.replace(/[^0-9.,]/g, ''))}
                    placeholder="120000,00"
                    className="money-value font-bold text-rose-200"
                  />
                </div>
                <div>
                  <label htmlFor="pat-inst" className="mb-1 block text-xs font-bold text-slate-300">
                    Parcela Mensal (R$)
                  </label>
                  <Input
                    id="pat-inst"
                    inputMode="decimal"
                    value={installment}
                    onChange={(e) => setInstallment(e.target.value.replace(/[^0-9.,]/g, ''))}
                    placeholder="1450,00"
                    className="money-value"
                  />
                </div>
                <div>
                  <label htmlFor="pat-rem" className="mb-1 block text-xs font-bold text-slate-300">
                    Parcelas Restantes
                  </label>
                  <Input
                    id="pat-rem"
                    type="number"
                    min="0"
                    value={remainingInst}
                    onChange={(e) => setRemainingInst(e.target.value)}
                  />
                </div>
                <div>
                  <label htmlFor="pat-cet" className="mb-1 block text-xs font-bold text-slate-300">
                    CET Juros (% a.a.)
                  </label>
                  <Input
                    id="pat-cet"
                    inputMode="decimal"
                    value={cetInput}
                    onChange={(e) => setCetInput(e.target.value.replace(/[^0-9.,]/g, ''))}
                    placeholder="Ex: 11,5"
                    className="money-value"
                  />
                </div>
              </div>
            </div>
          )}

          <label
            htmlFor="pat-sync-budget"
            className="flex cursor-pointer items-center gap-2.5 rounded-xl border border-slate-800 bg-obsidian-950/70 p-3 text-xs text-slate-200"
          >
            <input
              id="pat-sync-budget"
              type="checkbox"
              checked={syncToBudget}
              onChange={(e) => setSyncToBudget(e.target.checked)}
              className="h-4 w-4 rounded border-slate-700 bg-obsidian-950"
            />
            <span>
              Espelhar automaticamente parcela e custo mensal deste item nos <strong>Fixos Mensais do Orçamento</strong>
            </span>
          </label>

          <div>
            <label htmlFor="pat-irpf" className="mb-1 block text-xs font-bold text-slate-200">
              Notas / Discriminação Auxiliar p/ IRPF (opcional)
            </label>
            <Input
              id="pat-irpf"
              value={irpfDesc}
              onChange={(e) => setIrpfDesc(e.target.value)}
              placeholder="Ex: Matrícula, CNPJ da construtora/banco, placa ou observações fiscais"
            />
          </div>

          {errorMsg && (
            <p className="rounded-lg border border-rose-500/40 bg-rose-500/10 px-3 py-2 text-xs text-rose-200">
              {errorMsg}
            </p>
          )}

          <div className="flex justify-end gap-2 pt-2">
            <Button type="button" variant="outline" onClick={onClose}>
              Cancelar
            </Button>
            <Button type="submit" variant="gold" disabled={upsertItem.isPending}>
              <Save className="h-4 w-4" />
              {upsertItem.isPending ? 'Salvando...' : 'Salvar no Patrimônio 360º'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
