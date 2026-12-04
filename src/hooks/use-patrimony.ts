'use client';

import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import type { NetWorth360SummaryDTO } from '@/server/engines/net-worth.engine';
import type { UpsertPatrimonyPayload } from '@/server/dal/patrimony-dal';

export function usePatrimony360() {
  return useQuery<NetWorth360SummaryDTO>({
    queryKey: ['patrimony-360'],
    queryFn: async () => {
      const res = await fetch('/api/patrimony', { credentials: 'include' });
      if (res.status === 401) {
        window.location.href = '/login';
        throw new Error('Sessão expirada');
      }
      if (!res.ok) {
        throw new Error('Falha ao consolidar Bens, Direitos & Passivos');
      }
      return res.json();
    }
  });
}

export function useUpsertPatrimonyItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (payload: UpsertPatrimonyPayload) => {
      const res = await fetch('/api/patrimony', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify(payload)
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao salvar bem ou passivo');
      return json as { ok: true; id: number };
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patrimony-360'] });
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
    }
  });
}

export function useDeletePatrimonyItem() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (id: number) => {
      const res = await fetch(`/api/patrimony?id=${id}`, {
        method: 'DELETE',
        credentials: 'include'
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.message || 'Erro ao remover item patrimonial');
      return json;
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['patrimony-360'] });
      queryClient.invalidateQueries({ queryKey: ['cashflow'] });
    }
  });
}
