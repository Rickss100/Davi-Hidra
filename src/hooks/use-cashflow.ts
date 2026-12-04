'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { CashflowDashboardDTO } from '@/server/dal/cashflow-dal';
import type { CashflowEntryType, CashflowNature } from '@/server/engines/cashflow.engine';

export function useCashflowData(month?: string) {
  return useQuery<CashflowDashboardDTO>({
    queryKey: ['cashflow', month || 'current'],
    queryFn: async () => {
      const qs = month ? `?month=${encodeURIComponent(month)}` : '';
      const res = await fetch(`/api/cashflow${qs}`, { credentials: 'include' });
      if (res.status === 401) {
        window.location.href = '/login';
        throw new Error('Sessão expirada');
      }
      if (!res.ok) {
        throw new Error('Falha ao carregar fluxo de caixa e orçamento');
      }
      return res.json();
    }
  });
}

export function useCreateCashflowEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      entryDate: string;
      type: CashflowEntryType;
      nature: CashflowNature;
      category: string;
      title: string;
      amountBrl: number;
      notes?: string;
    }) => {
      const res = await fetch('/api/cashflow', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao criar lançamento');
      return json as { ok: true; id: number };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
    }
  });
}

export function useDeleteCashflowEntry() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/cashflow?id=${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao excluir lançamento');
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
    }
  });
}

export function useUpdateQuickCash() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: { quickCashBalanceBrl: number; quickCashNotes?: string }) => {
      const res = await fetch('/api/cashflow', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao salvar Caixa Rápido');
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
      queryClient.invalidateQueries({ queryKey: ['patrimony-360'] });
    }
  });
}

export function useCreateRecurringRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: {
      type: CashflowEntryType;
      nature: CashflowNature;
      category: string;
      title: string;
      amountBrl: number;
      dayOfMonth: number;
      applyToMonth?: string;
    }) => {
      const res = await fetch('/api/cashflow/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'create', ...payload })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao cadastrar conta fixa');
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
    }
  });
}

export function useMaterializeRecurringMonth() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (referenceMonth: string) => {
      const res = await fetch('/api/cashflow/recurring', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({ action: 'materialize', referenceMonth })
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao lançar itens fixos no mês');
      return json as { ok: true; insertedCount: number };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
    }
  });
}

export function useDeleteRecurringRule() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/cashflow/recurring?id=${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao remover item fixo');
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
    }
  });
}
