'use client';

import React, { useState } from 'react';
import { Building2, Car, Edit3, FileText, Landmark, Plus, Trash2 } from 'lucide-react';
import { Badge, Button, Card, Skeleton } from '@/components/ui/primitives';
import { formatBRL, formatPercent } from '@/lib/money';
import { useDeletePatrimonyItem, usePatrimony360 } from '@/hooks/use-patrimony';
import type { PatrimonyItemComputedDTO } from '@/server/engines/net-worth.engine';
import { NetWorth360Banner } from '@/components/patrimonio/net-worth-360-banner';
import { ExpensiveDebtAlert } from '@/components/patrimonio/expensive-debt-alert';
import { PatrimonyFormModal } from '@/components/patrimonio/patrimony-form-modal';

export default function BensEDireitosPage() {
  const { data, isLoading } = usePatrimony360();
  const deleteItem = useDeletePatrimonyItem();

  const [modalOpen, setModalOpen] = useState(false);
  const [editingItem, setEditingItem] = useState<PatrimonyItemComputedDTO | null>(null);

  if (isLoading || !data) {
    return <Skeleton className="h-[560px]" />;
  }

  return (
    <div className="space-y-6">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-extrabold tracking-tight text-white">
            Bens, Direitos &amp; Passivos (Patrimônio 360º)
          </h1>
          <p className="text-xs text-slate-400 sm:text-sm">
            Consolide imóveis, veículos, FGTS e financiamentos sem contaminar os pesos percentuais da sua Carteira de Investimentos.
          </p>
        </div>

        <Button
          type="button"
          variant="gold"
          size="md"
          onClick={() => {
            setEditingItem(null);
            setModalOpen(true);
          }}
        >
          <Plus className="h-4 w-4" />
          Novo Bem ou Financiamento
        </Button>
      </div>

      {/* Painel Consolidado 3 Gavetas */}
      <NetWorth360Banner data={data} />

      {/* Alerta Educativo de Dívida Cara (CET > Selic) */}
      <ExpensiveDebtAlert
        alerts={data.expensiveDebtAlerts}
        cvmDisclaimer={data.cvmDisclaimer}
      />

      {/* Lista de Bens e Passivos */}
      {data.items.length === 0 ? (
        <Card className="py-12 text-center">
          <Building2 className="mx-auto mb-3 h-10 w-10 text-gold-400" />
          <h2 className="text-base font-extrabold text-white">
            Nenhum bem ou financiamento registrado na Gaveta 2
          </h2>
          <p className="mx-auto mt-1 max-w-lg text-xs leading-relaxed text-slate-400 sm:text-sm">
            Adicione seu apartamento, veículo, saldo de FGTS ou financiamentos para enxergar seu Patrimônio Líquido Real Total e organizar sua declaração anual de Bens e Direitos.
          </p>
          <Button
            type="button"
            variant="gold"
            size="sm"
            className="mt-4"
            onClick={() => {
              setEditingItem(null);
              setModalOpen(true);
            }}
          >
            <Plus className="h-4 w-4" />
            Adicionar Primeiro Registro
          </Button>
        </Card>
      ) : (
        <div className="grid gap-4 md:grid-cols-2">
          {data.items.map((item) => {
            const isDebtOnly = item.itemType === 'divida_avulsa';
            const Icon = item.itemType === 'veiculo' ? Car : item.itemType === 'fgts_previdencia' ? Landmark : Building2;

            return (
              <Card key={item.id} className="flex flex-col justify-between space-y-4 p-5">
                <div className="space-y-3">
                  <div className="flex items-start justify-between gap-2">
                    <div className="flex items-start gap-3">
                      <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-xl border border-slate-700 bg-obsidian-950 text-gold-400">
                        <Icon className="h-5 w-5" />
                      </div>
                      <div>
                        <h3 className="text-base font-extrabold text-white">{item.name}</h3>
                        <div className="mt-1 flex flex-wrap items-center gap-1.5">
                          <Badge tone={isDebtOnly ? 'rose' : 'slate'}>{item.typeLabel}</Badge>
                          {item.syncToBudget && (
                            <Badge tone="sky">Integrado ao Orçamento</Badge>
                          )}
                          {item.isHighCostDebt && (
                            <Badge tone="rose">CET &gt; Selic</Badge>
                          )}
                        </div>
                      </div>
                    </div>

                    <div className="flex items-center gap-1">
                      <button
                        type="button"
                        aria-label={`Editar ${item.name}`}
                        onClick={() => {
                          setEditingItem(item);
                          setModalOpen(true);
                        }}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-obsidian-800 hover:text-gold-300"
                      >
                        <Edit3 className="h-4 w-4" />
                      </button>
                      <button
                        type="button"
                        aria-label={`Excluir ${item.name}`}
                        onClick={() => deleteItem.mutate(item.id)}
                        className="rounded-lg p-1.5 text-slate-400 hover:bg-rose-500/15 hover:text-rose-300"
                      >
                        <Trash2 className="h-4 w-4" />
                      </button>
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3 rounded-xl border border-slate-800 bg-obsidian-950 p-3 text-xs">
                    {!isDebtOnly && (
                      <div>
                        <span className="text-slate-400">Valor Estimado</span>
                        <p className="money-value mt-0.5 text-sm font-extrabold text-white">
                          {formatBRL(item.estimatedCurrentValueBrl)}
                        </p>
                        <span className="text-[11px] text-slate-400">
                          Custo: {formatBRL(item.acquisitionValueBrl)} (
                          {item.appreciationPercent >= 0 ? '+' : ''}
                          {formatPercent(item.appreciationPercent, 1)})
                        </span>
                      </div>
                    )}

                    <div>
                      <span className="text-slate-400">Patrimônio Líquido no Item</span>
                      <p
                        className={`money-value mt-0.5 text-sm font-extrabold ${
                          item.netEquityValueBrl >= 0 ? 'text-emerald-400' : 'text-rose-400'
                        }`}
                      >
                        {formatBRL(item.netEquityValueBrl)}
                      </p>
                      {item.hasFinancing && (
                        <span className="text-[11px] text-rose-300">
                          Saldo devedor: {formatBRL(item.outstandingDebtBalanceBrl)}
                        </span>
                      )}
                    </div>
                  </div>

                  {(item.totalMonthlyCarryingCostBrl > 0 || item.remainingInstallments > 0) && (
                    <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-300">
                      <span>
                        Saída mensal total:{' '}
                        <strong className="money-value text-rose-300">
                          {formatBRL(item.totalMonthlyCarryingCostBrl)}/mês
                        </strong>
                      </span>
                      {item.hasFinancing && item.remainingInstallments > 0 && (
                        <span>
                          {item.remainingInstallments}x restantes
                          {item.annualInterestCetPercent != null &&
                            ` • CET ${formatPercent(item.annualInterestCetPercent)} a.a.`}
                        </span>
                      )}
                    </div>
                  )}

                  {item.irpfDescription && (
                    <p className="flex items-start gap-1.5 rounded-lg border border-slate-800/80 bg-obsidian-950/60 px-2.5 py-1.5 text-[11px] text-slate-400">
                      <FileText className="mt-0.5 h-3.5 w-3.5 shrink-0 text-slate-500" />
                      <span>{item.irpfDescription}</span>
                    </p>
                  )}
                </div>
              </Card>
            );
          })}
        </div>
      )}

      {modalOpen && (
        <PatrimonyFormModal
          initialItem={editingItem}
          onClose={() => {
            setModalOpen(false);
            setEditingItem(null);
          }}
        />
      )}
    </div>
  );
}
