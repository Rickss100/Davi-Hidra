'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  ArrowUpDown,
  Calculator,
  Check,
  Filter,
  Plus,
  Search,
  Star,
  Target,
  X
} from 'lucide-react';
import { Badge, Button, Card, Input, Skeleton } from '@/components/ui/primitives';
import { AssetTickerLink } from '@/components/ui/asset-ticker-link';
import { formatBRL, formatPercent } from '@/lib/money';
import { usePortfolioData } from '@/hooks/use-portfolio';
import {
  DaviSidebarFilters,
  type DaviFilterMap
} from '@/components/radar/davi-sidebar-filters';
import {
  matchesDaviFilterMap,
  isNovoMercadoAsset,
  isBestSectorAsset,
  isMultiPropertyFii,
  isPaperFii,
  isEtfGlobalAsset,
  type ComprehensiveRadarItem
} from '@/components/radar/radar-matcher';
import { cn } from '@/lib/utils';

const CATEGORY_TABS = [
  { id: 'all', label: 'Todos' },
  { id: 'acoes', label: 'Ações BR' },
  { id: 'fiis', label: 'FIIs BR' },
  { id: 'fixed', label: 'Renda Fixa' },
  { id: 'stocks', label: 'Stocks EUA' },
  { id: 'reits', label: 'REITs EUA' }
];

type SortKey =
  | 'code'
  | 'price'
  | 'peRatio'
  | 'pbRatio'
  | 'psr'
  | 'dividendYield'
  | 'roe'
  | 'roic'
  | 'profitMargin'
  | 'debtToEquity'
  | 'currentRatio'
  | 'vacancyRate'
  | 'capRate'
  | 'ffoYield'
  | 'propertyCount'
  | 'liquidity'
  | 'userRating';

function fmtRatio(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—';
  return Number(v).toFixed(2);
}

function fmtPercentOrDash(v: number | null | undefined): string {
  if (v === null || v === undefined) return '—';
  return formatPercent(Number(v));
}

function fmtCompactMoney(val: number | null | undefined): string {
  if (val === null || val === undefined || val === 0) return '—';
  if (val >= 1_000_000_000) return `R$ ${(val / 1_000_000_000).toFixed(1)}B`;
  if (val >= 1_000_000) return `R$ ${(val / 1_000_000).toFixed(1)}M`;
  if (val >= 1_000) return `R$ ${(val / 1_000).toFixed(0)}k`;
  return formatBRL(val);
}

export default function RadarAtivosPage() {
  const [typeFilter, setTypeFilter] = useState('all');
  const [search, setSearch] = useState('');
  const [daviFilters, setDaviFilters] = useState<DaviFilterMap>({});
  const [togglingCode, setTogglingCode] = useState<string | null>(null);
  const [feedback, setFeedback] = useState('');
  const [sortKey, setSortKey] = useState<SortKey>('dividendYield');
  const [sortDirection, setSortDirection] = useState<'asc' | 'desc'>('desc');
  const [isMobileFiltersOpen, setIsMobileFiltersOpen] = useState(false);
  const [localRatings, setLocalRatings] = useState<Record<string, number>>({});

  const { data: portfolioData, refetch: refetchPortfolio } = usePortfolioData();

  // Respeita filtro inicial vindo de Definir Objetivos (ex: /radar?type=acoes)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const initialType = (params.get('type') || '').toLowerCase();
    if (CATEGORY_TABS.some((t) => t.id === initialType)) {
      setTypeFilter(initialType);
    }
  }, []);

  const { data, isLoading, isError, refetch } = useQuery<{
    totalCatalog: number;
    totalMatched?: number;
    items: ComprehensiveRadarItem[];
  }>({
    queryKey: ['radar-assets-full', typeFilter, search],
    queryFn: async () => {
      const params = new URLSearchParams({
        type: typeFilter,
        q: search,
        limit: '1500'
      });
      const res = await fetch(`/api/radar?${params.toString()}`, { credentials: 'include' });
      if (!res.ok) {
        throw new Error('Falha ao carregar catálogo do Radar');
      }
      return res.json();
    }
  });

  const targetCodesSet = useMemo(() => {
    const set = new Set<string>();
    const t = portfolioData?.snapshot.objectives.assetTargets;
    if (!t) return set;
    for (const cat of ['acoes', 'fiis', 'stocks', 'reits', 'fixed'] as const) {
      for (const item of t[cat] || []) {
        set.add(item.code.toUpperCase());
      }
    }
    return set;
  }, [portfolioData]);

  // Aplicação estrita dos filtros do Filtro MFS
  const filteredItems = useMemo(() => {
    const list = data?.items || [];
    return list.filter((item) => matchesDaviFilterMap(item, daviFilters));
  }, [data, daviFilters]);

  // Ordenação por coluna clicável
  const sortedItems = useMemo(() => {
    const arr = [...filteredItems];
    return arr.sort((a, b) => {
      const dir = sortDirection === 'asc' ? 1 : -1;

      if (sortKey === 'code') {
        return a.code.localeCompare(b.code) * dir;
      }

      let valA: number | null = null;
      let valB: number | null = null;

      switch (sortKey) {
        case 'price':
          valA = a.price;
          valB = b.price;
          break;
        case 'peRatio':
          valA = a.peRatio;
          valB = b.peRatio;
          break;
        case 'pbRatio':
          valA = a.pVpa ?? a.pbRatio;
          valB = b.pVpa ?? b.pbRatio;
          break;
        case 'psr':
          valA = a.psr;
          valB = b.psr;
          break;
        case 'dividendYield':
          valA = a.dividendYield;
          valB = b.dividendYield;
          break;
        case 'roe':
          valA = a.roe;
          valB = b.roe;
          break;
        case 'roic':
          valA = a.roic;
          valB = b.roic;
          break;
        case 'profitMargin':
          valA = a.profitMargin;
          valB = b.profitMargin;
          break;
        case 'debtToEquity':
          valA = a.debtToEquity;
          valB = b.debtToEquity;
          break;
        case 'currentRatio':
          valA = a.currentRatio;
          valB = b.currentRatio;
          break;
        case 'vacancyRate':
          valA = a.vacancyRate;
          valB = b.vacancyRate;
          break;
        case 'capRate':
          valA = a.capRate;
          valB = b.capRate;
          break;
        case 'ffoYield':
          valA = a.ffoYield;
          valB = b.ffoYield;
          break;
        case 'propertyCount':
          valA = a.propertyCount;
          valB = b.propertyCount;
          break;
        case 'liquidity':
          valA = a.liquidity;
          valB = b.liquidity;
          break;
        case 'userRating':
          valA = a.userRating;
          valB = b.userRating;
          break;
      }

      if (valA == null && valB == null) return 0;
      if (valA == null) return 1;
      if (valB == null) return -1;
      return (valA - valB) * dir;
    });
  }, [filteredItems, sortKey, sortDirection]);

  const handleSort = (key: SortKey) => {
    if (sortKey === key) {
      setSortDirection((prev) => (prev === 'asc' ? 'desc' : 'asc'));
    } else {
      setSortKey(key);
      setSortDirection(key === 'code' ? 'asc' : 'desc');
    }
  };

  const handleRate = async (assetCode: string, targetStar: number, currentRating: number) => {
    // Se clicou na mesma estrela da nota atual ou em 0, zera a nota (toggle off)
    const nextRating = targetStar === 0 || currentRating === targetStar ? 0 : targetStar;
    const upperCode = assetCode.toUpperCase();

    // Atualização otimista imediata na interface
    setLocalRatings((prev) => ({ ...prev, [upperCode]: nextRating }));

    try {
      await fetch('/api/radar', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ assetCode, rating: nextRating })
      });
      await refetch();
    } catch {
      // Reverte em caso de falha de rede
      setLocalRatings((prev) => ({ ...prev, [upperCode]: currentRating }));
    }
  };

  const handleToggleTarget = async (item: ComprehensiveRadarItem) => {
    setTogglingCode(item.code);
    try {
      const wasInMeta = targetCodesSet.has(item.code.toUpperCase());
      const res = await fetch('/api/portfolio/objectives', {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          toggleAsset: {
            category: item.category,
            code: item.code,
            sector: item.sector || undefined
          }
        })
      });
      if (res.ok) {
        await refetchPortfolio();
        setFeedback(
          wasInMeta
            ? `Ativo ${item.code} removido dos seus Objetivos.`
            : `✓ ${item.code} enviado para Meus Objetivos com sucesso!`
        );
        setTimeout(() => setFeedback(''), 3500);
      }
    } finally {
      setTogglingCode(null);
    }
  };

  const renderSortTh = (
    label: string,
    key?: SortKey,
    align: 'left' | 'right' | 'center' = 'right',
    className?: string
  ) => {
    const isSorted = key && sortKey === key;
    return (
      <th
        onClick={key ? () => handleSort(key) : undefined}
        className={cn(
          'px-2 py-2.5 text-[11px] font-extrabold uppercase tracking-wider text-slate-300 select-none whitespace-nowrap',
          align === 'left' ? 'text-left' : align === 'center' ? 'text-center' : 'text-right',
          key && 'cursor-pointer hover:text-white hover:bg-obsidian-900/60',
          className
        )}
      >
        <div
          className={cn(
            'inline-flex items-center gap-1',
            align === 'right' && 'justify-end',
            align === 'center' && 'justify-center'
          )}
        >
          <span>{label}</span>
          {key && (
            <ArrowUpDown
              className={cn(
                'h-3 w-3',
                isSorted ? 'text-emerald-400 opacity-100' : 'opacity-40'
              )}
            />
          )}
        </div>
      </th>
    );
  };

  const isFiis = typeFilter === 'fiis';
  const isStocks = typeFilter === 'stocks';
  const isReits = typeFilter === 'reits';
  const isFixed = typeFilter === 'fixed';
  const isAcoes = typeFilter === 'acoes';
  const isAll = typeFilter === 'all';

  return (
    <div className="space-y-4 w-full">
      {/* Top Header */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-xl font-extrabold text-white sm:text-2xl lg:text-3xl">
            Radar Fundamentalista — Filtro MFS (Máxima Filtragem por Subtração)
          </h1>
          <p className="mt-0.5 text-xs text-slate-300 sm:text-sm">
            Peneire empresas e fundos pelos fundamentos, avalie com estrelas (★) e envie suas escolhas direto para Meus Objetivos.
          </p>
        </div>

        <Link
          href="/definir-objetivos"
          className="inline-flex h-10 items-center gap-2 rounded-xl border border-gold-500/50 bg-gold-500/15 px-3.5 text-xs font-extrabold text-gold-200 transition hover:bg-gold-500/25 sm:text-sm"
        >
          <Target className="h-4 w-4 text-gold-400" />
          Meus Objetivos ({targetCodesSet.size} ativos na meta)
        </Link>
      </div>

      {/* Barra de Busca, Filtro Mobile e Tabs de Categorias */}
      <Card className="flex flex-wrap items-center justify-between gap-3 p-3 sm:p-4">
        <div className="flex w-full flex-1 items-center gap-2 max-w-md">
          <div className="relative w-full">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <label htmlFor="radar-search" className="sr-only">
              Buscar ativo por código, empresa ou setor
            </label>
            <Input
              id="radar-search"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
              placeholder="Buscar código, nome da empresa ou setor..."
              className="h-10 pl-9 text-xs sm:text-sm"
            />
          </div>

          <button
            type="button"
            onClick={() => setIsMobileFiltersOpen(true)}
            aria-label="Abrir filtros do Radar MFS"
            className="flex h-10 items-center gap-1.5 rounded-xl border border-emerald-500/50 bg-emerald-500/15 px-3 text-xs font-extrabold text-emerald-300 lg:hidden"
          >
            <Filter className="h-4 w-4" />
            Filtros
          </button>
        </div>

        <div className="flex flex-wrap gap-1.5 sm:gap-2">
          {CATEGORY_TABS.map((t) => (
            <button
              key={t.id}
              type="button"
              onClick={() => setTypeFilter(t.id)}
              className={cn(
                'rounded-lg px-3 py-1.5 text-xs font-extrabold transition sm:text-sm',
                typeFilter === t.id
                  ? 'bg-gold-500 text-obsidian-950 shadow-sm'
                  : 'border border-slate-700 bg-obsidian-950 text-slate-200 hover:border-gold-400/50 hover:text-white'
              )}
            >
              {t.label}
            </button>
          ))}
        </div>

        {/* Chips de Atalhos Rápidos do Radar MFS */}
        <div className="flex flex-wrap items-center gap-1.5 pt-2 border-t border-slate-800/80">
          <span className="text-xs font-bold text-slate-400 mr-1 flex items-center gap-1">
            <Target className="h-3.5 w-3.5 text-gold-400" />
            Atalhos do Método:
          </span>

          <button
            type="button"
            onClick={() =>
              setDaviFilters((prev) => ({
                ...prev,
                only_best_sectors: !prev.only_best_sectors
              }))
            }
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-bold transition flex items-center gap-1',
              daviFilters.only_best_sectors
                ? 'bg-amber-500/20 text-amber-300 border border-amber-500/50 shadow-sm'
                : 'border border-slate-800 bg-obsidian-900/60 text-slate-400 hover:border-amber-400/40 hover:text-slate-200'
            )}
            title="Aula 4.2: Filtra empresas dos setores perenes BEST (Bancos, Energia, Saneamento, Telecom e Seguros)"
          >
            ⚡ Setores Perenes (BEST)
          </button>

          <button
            type="button"
            onClick={() =>
              setDaviFilters((prev) => ({
                ...prev,
                only_novo_mercado: !prev.only_novo_mercado
              }))
            }
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-bold transition flex items-center gap-1',
              daviFilters.only_novo_mercado
                ? 'bg-emerald-500/20 text-emerald-300 border border-emerald-500/50 shadow-sm'
                : 'border border-slate-800 bg-obsidian-900/60 text-slate-400 hover:border-emerald-400/40 hover:text-slate-200'
            )}
            title="Aula 4.2: Filtra ações Ordinárias (final 3, direito a voto e mínimo legal de 80% de Tag Along). Confira o segmento oficial (Novo Mercado / Nível 2) no site da B3."
          >
            🗳️ Ações ON (3)
          </button>

          <button
            type="button"
            onClick={() =>
              setDaviFilters((prev) => ({
                ...prev,
                only_multi_property: !prev.only_multi_property
              }))
            }
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-bold transition flex items-center gap-1',
              daviFilters.only_multi_property
                ? 'bg-sky-500/20 text-sky-300 border border-sky-500/50 shadow-sm'
                : 'border border-slate-800 bg-obsidian-900/60 text-slate-400 hover:border-sky-400/40 hover:text-slate-200'
            )}
            title="Aula 5.1: Exige FIIs com mais de 5 imóveis físicos (elimina risco monoimóvel)"
          >
            🏢 FIIs Multiativo (&gt;5)
          </button>

          <button
            type="button"
            onClick={() =>
              setDaviFilters((prev) => ({
                ...prev,
                smart_fii_pvp: !prev.smart_fii_pvp
              }))
            }
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-bold transition flex items-center gap-1',
              daviFilters.smart_fii_pvp
                ? 'bg-purple-500/20 text-purple-300 border border-purple-500/50 shadow-sm'
                : 'border border-slate-800 bg-obsidian-900/60 text-slate-400 hover:border-purple-400/40 hover:text-slate-200'
            )}
            title="Aula 5.2: Exclui FIIs acima do teto — Papel P/VP ≤ 1,02 e Tijolo P/VP ≤ 1,05"
          >
            🎯 P/VP Inteligente
          </button>

          <button
            type="button"
            onClick={() =>
              setDaviFilters((prev) => ({
                ...prev,
                only_etfs: !prev.only_etfs
              }))
            }
            className={cn(
              'rounded-full px-2.5 py-1 text-xs font-bold transition flex items-center gap-1',
              daviFilters.only_etfs
                ? 'bg-blue-500/20 text-blue-300 border border-blue-500/50 shadow-sm'
                : 'border border-slate-800 bg-obsidian-900/60 text-slate-400 hover:border-blue-400/40 hover:text-slate-200'
            )}
            title="Aula 6.2: Filtra ETFs Globais neutros de baixo custo (VOO, VT, SPY, etc.)"
          >
            🌍 ETFs Globais
          </button>

          {Object.keys(daviFilters).some((k) => {
            const val = daviFilters[k];
            if (val === undefined || val === false) return false;
            if (typeof val === 'object' && val !== null) {
              return val.min != null || val.max != null;
            }
            return Boolean(val);
          }) && (
            <button
              type="button"
              onClick={() => setDaviFilters({})}
              className="ml-auto text-xs text-rose-400 hover:text-rose-300 underline font-semibold"
            >
              Limpar Filtros
            </button>
          )}
        </div>
      </Card>

      {feedback && (
        <div className="rounded-xl border-2 border-emerald-400/50 bg-[#081a14] p-3 text-xs font-bold text-emerald-200 sm:text-sm">
          {feedback}
        </div>
      )}

      {/* Layout Principal: Sidebar Filtro MFS à Esquerda + Tabela Totalmente Expandida à Direita */}
      <div className="flex flex-col gap-4 lg:flex-row lg:items-start w-full">
        {/* Sidebar Desktop */}
        <div className="hidden shrink-0 lg:block">
          <DaviSidebarFilters
            category={typeFilter}
            totalAssets={data?.totalCatalog ?? 0}
            filteredCount={filteredItems.length}
            externalFilters={daviFilters}
            onApplyFilters={(f) => setDaviFilters(f)}
            onClearFilters={() => setDaviFilters({})}
          />
        </div>

        {/* Modal / Drawer Mobile para os Filtros */}
        {isMobileFiltersOpen && (
          <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/80 p-4 lg:hidden">
            <div className="relative max-h-[90vh] w-full max-w-md overflow-y-auto rounded-2xl border border-slate-700 bg-obsidian-950 p-4">
              <button
                type="button"
                onClick={() => setIsMobileFiltersOpen(false)}
                className="absolute right-4 top-4 rounded-lg p-1 text-slate-400 hover:text-white"
              >
                <X className="h-5 w-5" />
              </button>
              <DaviSidebarFilters
                category={typeFilter}
                totalAssets={data?.totalCatalog ?? 0}
                filteredCount={filteredItems.length}
                externalFilters={daviFilters}
                onApplyFilters={(f) => {
                  setDaviFilters(f);
                  setIsMobileFiltersOpen(false);
                }}
                onClearFilters={() => {
                  setDaviFilters({});
                  setIsMobileFiltersOpen(false);
                }}
              />
            </div>
          </div>
        )}

        {/* Box da Tabela de Ativos — Ocupa 100% da Largura Livre */}
        <div className="min-w-0 flex-1 w-full">
          {isError ? (
            <Card className="space-y-3 border-rose-500/40 bg-rose-500/10 p-8 text-center">
              <p className="text-sm font-extrabold text-white">
                Falha ao carregar o catálogo fundamentalista do Radar
              </p>
              <p className="text-xs text-rose-200">
                Verifique sua conexão e tente atualizar a listagem.
              </p>
              <Button type="button" variant="outline" size="sm" onClick={() => refetch()}>
                Tentar Novamente
              </Button>
            </Card>
          ) : isLoading || !data ? (
            <Skeleton className="h-96 w-full" />
          ) : (
            <Card className="p-0 overflow-hidden w-full border border-slate-800 shadow-xl">
              <div className="w-full overflow-x-auto">
                <table className="w-full text-left text-xs sm:text-[13px] border-collapse">
                  <thead className="border-b border-slate-800 bg-obsidian-950 text-slate-300">
                    <tr>
                      {renderSortTh('Código / Ativo', 'code', 'left', 'pl-3 pr-2')}

                      {/* Colunas específicas por classe */}
                      {isAll && renderSortTh('Classe', undefined, 'center')}

                      {isFixed ? (
                        <>
                          {renderSortTh('Instrumento', undefined, 'left')}
                          {renderSortTh('Taxa / Indexador', undefined, 'left')}
                          {renderSortTh('Rentab. Est.', 'dividendYield')}
                          {renderSortTh('Liquidez', undefined, 'center')}
                          {renderSortTh('Aporte Mín.', undefined)}
                        </>
                      ) : isFiis ? (
                        <>
                          {renderSortTh('Cotação', 'price')}
                          {renderSortTh('P/VP', 'pbRatio')}
                          {renderSortTh('Div. Yield', 'dividendYield')}
                          {renderSortTh('FFO Yield', 'ffoYield')}
                          {renderSortTh('Vacância', 'vacancyRate')}
                          {renderSortTh('Cap Rate', 'capRate')}
                          {renderSortTh('Qtd Imóv.', 'propertyCount')}
                          {renderSortTh('Liquidez', 'liquidity')}
                        </>
                      ) : isReits ? (
                        <>
                          {renderSortTh('Cotação', 'price')}
                          {renderSortTh('P/FFO', 'peRatio')}
                          {renderSortTh('P/VP', 'pbRatio')}
                          {renderSortTh('Div. Yield', 'dividendYield')}
                          {renderSortTh('FFO Yield', 'ffoYield')}
                          {renderSortTh('Vacância', 'vacancyRate')}
                          {renderSortTh('Qtd Imóv.', 'propertyCount')}
                          {renderSortTh('Dív/PL', 'debtToEquity')}
                        </>
                      ) : isStocks ? (
                        <>
                          {renderSortTh('Cotação', 'price')}
                          {renderSortTh('P/L', 'peRatio')}
                          {renderSortTh('P/VP', 'pbRatio')}
                          {renderSortTh('PSR', 'psr')}
                          {renderSortTh('Div. Yield', 'dividendYield')}
                          {renderSortTh('ROE', 'roe')}
                          {renderSortTh('ROIC', 'roic')}
                          {renderSortTh('Mrg. Líq.', 'profitMargin')}
                          {renderSortTh('Dív/PL', 'debtToEquity')}
                        </>
                      ) : (
                        /* Ações BR e Visão Geral "Todos" */
                        <>
                          {renderSortTh('Cotação', 'price')}
                          {renderSortTh('P/L', 'peRatio')}
                          {renderSortTh('P/VP', 'pbRatio')}
                          {isAcoes && renderSortTh('PSR', 'psr')}
                          {renderSortTh('Div. Yield', 'dividendYield')}
                          {renderSortTh('ROE', 'roe')}
                          {renderSortTh('ROIC', 'roic')}
                          {isAcoes && renderSortTh('Mrg. Líq.', 'profitMargin')}
                          {renderSortTh('Liq. Corr.', 'currentRatio')}
                          {renderSortTh('Dív/PL', 'debtToEquity')}
                        </>
                      )}

                      {renderSortTh('Sua Nota', 'userRating', 'center')}
                      <th className="px-3 py-2.5 text-right text-[11px] font-extrabold uppercase tracking-wider text-slate-300 whitespace-nowrap">
                        Minha Meta
                      </th>
                    </tr>
                  </thead>

                  <tbody className="divide-y divide-slate-800/60 bg-obsidian-950/40">
                    {sortedItems.slice(0, 300).map((item) => {
                      const inMeta = targetCodesSet.has(item.code.toUpperCase());
                      const showFullName = item.name.toUpperCase() !== item.code.toUpperCase();
                      const isBusy = togglingCode === item.code;

                      return (
                        <tr
                          key={item.code}
                          className="hover:bg-obsidian-800/40 transition-colors"
                        >
                          {/* Código e Nome */}
                          <td className="pl-3 pr-2 py-2">
                            <div className="flex flex-col">
                              <div className="flex items-center gap-1.5 flex-wrap">
                                <AssetTickerLink
                                  code={item.code}
                                  categoryOrType={item.type}
                                  className="text-xs sm:text-sm tracking-wide"
                                />
                                {isNovoMercadoAsset(item) && (
                                  <span
                                    className="rounded bg-emerald-500/15 border border-emerald-500/30 px-1 py-0.2 text-[9.5px] font-bold text-emerald-400"
                                    title="Governança Novo Mercado / Tag Along 100%"
                                  >
                                    🛡️ NM
                                  </span>
                                )}
                                {isBestSectorAsset(item) && (
                                  <span
                                    className="rounded bg-amber-500/15 border border-amber-500/30 px-1 py-0.2 text-[9.5px] font-bold text-amber-400"
                                    title="Setor Perene BEST (Bancos, Energia, Saneamento, Telecom, Seguros)"
                                  >
                                    ⚡ BEST
                                  </span>
                                )}
                                {isEtfGlobalAsset(item) && (
                                  <span
                                    className="rounded bg-blue-500/15 border border-blue-500/30 px-1 py-0.2 text-[9.5px] font-bold text-blue-400"
                                    title="ETF Global Neutro / Baixo Custo"
                                  >
                                    🌍 ETF
                                  </span>
                                )}
                              </div>
                              {showFullName && (
                                <span
                                  className="text-[10.5px] text-slate-400 truncate max-w-[130px] 2xl:max-w-[180px]"
                                  title={item.name}
                                >
                                  {item.name}
                                </span>
                              )}
                            </div>
                          </td>

                          {/* Classe (se aba Todos) */}
                          {isAll && (
                            <td className="px-2 py-2 text-center whitespace-nowrap">
                              <Badge tone="slate" className="text-[10.5px] font-bold py-0.5 px-1.5">
                                {item.type}
                              </Badge>
                            </td>
                          )}

                          {/* Dados de Renda Fixa */}
                          {isFixed ? (
                            <>
                              <td className="px-2 py-2 text-slate-300 truncate max-w-[140px]">
                                {item.sector || 'Renda Fixa'}
                              </td>
                              <td className="px-2 py-2 font-medium text-slate-200 truncate max-w-[140px]">
                                {item.rateDescription || '100% CDI'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                                {fmtPercentOrDash(item.dividendYield)}
                              </td>
                              <td className="px-2 py-2 text-center text-slate-300 text-xs whitespace-nowrap">
                                {item.liquidityType || 'D+0'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {item.minInvestment ? formatBRL(item.minInvestment) : '—'}
                              </td>
                            </>
                          ) : isFiis ? (
                            /* Dados de FIIs */
                            <>
                              <td className="px-2 py-2 text-right font-mono font-semibold text-slate-100 whitespace-nowrap">
                                {item.price > 0 ? formatBRL(item.price) : '—'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                <span>{fmtRatio(item.pVpa ?? item.pbRatio)}</span>
                                {isPaperFii(item) && (item.pVpa ?? item.pbRatio ?? 0) > 1.02 && (
                                  <span
                                    className="ml-1 rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-extrabold text-amber-300"
                                    title="Alerta Aula 5.2: FII de papel com ágio acima de 1.02 (P/VP > 1.02)"
                                  >
                                    ⚠️ Ágio
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-2 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                                {fmtPercentOrDash(item.dividendYield)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtPercentOrDash(item.ffoYield)}
                              </td>
                              <td
                                className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap"
                                title={isPaperFii(item) ? 'Não se aplica a FIIs de Papel (recebíveis)' : undefined}
                              >
                                {isPaperFii(item) ? '—' : fmtPercentOrDash(item.vacancyRate)}
                              </td>
                              <td
                                className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap"
                                title={isPaperFii(item) ? 'Não se aplica a FIIs de Papel (recebíveis)' : undefined}
                              >
                                {isPaperFii(item) || !item.capRate || item.capRate <= 0 ? '—' : fmtPercentOrDash(item.capRate)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {item.propertyCount != null ? Math.round(item.propertyCount) : '—'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtCompactMoney(item.liquidity)}
                              </td>
                            </>
                          ) : isReits ? (
                            /* Dados de REITs EUA */
                            <>
                              <td className="px-2 py-2 text-right font-mono font-semibold text-slate-100 whitespace-nowrap">
                                {item.price > 0 ? `US$ ${item.price.toFixed(2)}` : '—'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtRatio(item.peRatio)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                <span>{fmtRatio(item.pVpa ?? item.pbRatio)}</span>
                                {isPaperFii(item) && (item.pVpa ?? item.pbRatio ?? 0) > 1.02 && (
                                  <span
                                    className="ml-1 rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-extrabold text-amber-300"
                                    title="Alerta Aula 5.2: FII de papel com ágio acima de 1.02 (P/VP > 1.02)"
                                  >
                                    ⚠️ Ágio
                                  </span>
                                )}
                              </td>
                              <td className="px-2 py-2 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                                {fmtPercentOrDash(item.dividendYield)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtPercentOrDash(item.ffoYield)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtPercentOrDash(item.vacancyRate)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {item.propertyCount != null ? Math.round(item.propertyCount) : '—'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtRatio(item.debtToEquity)}
                              </td>
                            </>
                          ) : isStocks ? (
                            /* Dados de Stocks EUA */
                            <>
                              <td className="px-2 py-2 text-right font-mono font-semibold text-slate-100 whitespace-nowrap">
                                {item.price > 0 ? `US$ ${item.price.toFixed(2)}` : '—'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtRatio(item.peRatio)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtRatio(item.pbRatio ?? item.pVpa)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtRatio(item.psr)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                                {fmtPercentOrDash(item.dividendYield)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtPercentOrDash(item.roe)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtPercentOrDash(item.roic)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtPercentOrDash(item.profitMargin)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtRatio(item.debtToEquity)}
                              </td>
                            </>
                          ) : (
                            /* Dados de Ações BR & Visão Geral Todos */
                            <>
                              <td className="px-2 py-2 text-right font-mono font-semibold text-slate-100 whitespace-nowrap">
                                {item.price > 0
                                  ? item.market === 'US'
                                    ? `US$ ${item.price.toFixed(2)}`
                                    : formatBRL(item.price)
                                  : '—'}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtRatio(item.peRatio)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                <span>{fmtRatio(item.pVpa ?? item.pbRatio)}</span>
                                {isPaperFii(item) && (item.pVpa ?? item.pbRatio ?? 0) > 1.02 && (
                                  <span
                                    className="ml-1 rounded bg-amber-500/20 px-1 py-0.5 text-[9px] font-extrabold text-amber-300"
                                    title="Alerta Aula 5.2: FII de papel com ágio acima de 1.02 (P/VP > 1.02)"
                                  >
                                    ⚠️ Ágio
                                  </span>
                                )}
                              </td>
                              {isAcoes && (
                                <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                  {fmtRatio(item.psr)}
                                </td>
                              )}
                              <td className="px-2 py-2 text-right font-mono font-bold text-emerald-400 whitespace-nowrap">
                                {fmtPercentOrDash(item.dividendYield)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtPercentOrDash(item.roe)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-200 whitespace-nowrap">
                                {fmtPercentOrDash(item.roic)}
                              </td>
                              {isAcoes && (
                                <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                  {fmtPercentOrDash(item.profitMargin)}
                                </td>
                              )}
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtRatio(item.currentRatio)}
                              </td>
                              <td className="px-2 py-2 text-right font-mono text-slate-300 whitespace-nowrap">
                                {fmtRatio(item.debtToEquity)}
                              </td>
                            </>
                          )}

                          {/* Avaliação por Estrelas (1 a 5) com Toggle para Zerar e Botão Limpar */}
                          <td className="px-2 py-2 text-center whitespace-nowrap">
                            {(() => {
                              const upperCode = item.code.toUpperCase();
                              const effectiveRating =
                                localRatings[upperCode] !== undefined
                                  ? (localRatings[upperCode] ?? 0)
                                  : (item.userRating ?? 0);

                              return (
                                <div
                                  className="inline-flex items-center gap-0.5"
                                  title={
                                    effectiveRating > 0
                                      ? `Nota atual: ${effectiveRating} estrela${effectiveRating > 1 ? 's' : ''}. Clique na estrela ${effectiveRating} para retirar.`
                                      : 'Clique para avaliar com 1 a 5 estrelas'
                                  }
                                >
                                  {[1, 2, 3, 4, 5].map((star) => (
                                    <button
                                      key={star}
                                      type="button"
                                      aria-label={
                                        effectiveRating === star
                                          ? `Retirar avaliação de ${item.code}`
                                          : `Avaliar ${item.code} com ${star} estrela${star > 1 ? 's' : ''}`
                                      }
                                      onClick={() => handleRate(item.code, star, effectiveRating)}
                                      className={cn(
                                        'p-0.5 transition-colors',
                                        effectiveRating >= star
                                          ? 'text-gold-400 hover:text-gold-300'
                                          : 'text-slate-700 hover:text-gold-400/80'
                                      )}
                                    >
                                      <Star className="h-3.5 w-3.5 fill-current" />
                                    </button>
                                  ))}

                                  {effectiveRating > 0 && (
                                    <button
                                      type="button"
                                      aria-label={`Retirar todas as estrelas de ${item.code}`}
                                      title="Retirar nota (zerar estrelas)"
                                      onClick={() => handleRate(item.code, 0, effectiveRating)}
                                      className="ml-1 rounded p-0.5 text-slate-500 transition-colors hover:bg-obsidian-800 hover:text-rose-400"
                                    >
                                      <X className="h-3 w-3" />
                                    </button>
                                  )}
                                </div>
                              );
                            })()}
                          </td>

                          {/* Botão Valuation + Minha Meta */}
                          <td className="px-3 py-2 text-right whitespace-nowrap">
                            <div className="inline-flex items-center justify-end gap-1.5">
                              {!isFixed && (
                                <Link
                                  href={`/valuation?ticker=${encodeURIComponent(item.code)}`}
                                  title={`Calcular Valuation e Preço Teto de ${item.code} (DDM Gordon & FCFF Damodaran)`}
                                  className="inline-flex h-7 items-center gap-1 rounded-lg border border-gold-500/40 bg-gold-500/10 px-2 text-[11px] font-bold text-gold-300 transition hover:bg-gold-500/20 hover:text-white"
                                >
                                  <Calculator className="h-3 w-3 text-gold-400" />
                                  <span>Valuation</span>
                                </Link>
                              )}
                              <Button
                                type="button"
                                size="sm"
                                variant={inMeta ? 'emerald' : 'outline'}
                                disabled={isBusy}
                                onClick={() => handleToggleTarget(item)}
                                className="h-7 px-2.5 text-xs font-bold whitespace-nowrap"
                              >
                                {inMeta ? (
                                  <>
                                    <Check className="h-3.5 w-3.5 mr-1" />
                                    Na Meta
                                  </>
                                ) : (
                                  <>
                                    <Plus className="h-3.5 w-3.5 mr-1" />
                                    + Meta
                                  </>
                                )}
                              </Button>
                            </div>
                          </td>
                        </tr>
                      );
                    })}
                  </tbody>
                </table>

                {sortedItems.length === 0 && (
                  <div className="p-8 text-center text-xs text-slate-300 sm:text-sm">
                    {data.totalCatalog === 0 ? (
                      <span>
                        Nenhum ativo cadastrado no catálogo no momento. Clique em{' '}
                        <strong className="text-gold-300">Atualizar Cotações</strong> no topo para sincronizar a base.
                      </span>
                    ) : (
                      <span>
                        Nenhum dos <strong className="text-white">{data.totalCatalog}</strong> ativos do catálogo passou pelos critérios atuais do filtro MFS. Relaxe algum indicador na barra lateral ou clique em{' '}
                        <strong className="text-gold-300">Limpar</strong>.
                      </span>
                    )}
                  </div>
                )}
              </div>
            </Card>
          )}

          {/* Rodapé de Governança & Disclaimer CVM */}
          <div className="mt-6 rounded-xl border border-slate-800/80 bg-obsidian-950/60 p-4 text-center">
            <p className="text-[11px] text-slate-400 leading-relaxed max-w-4xl mx-auto">
              <strong className="text-slate-300">Aviso Regulatório (Isenção CVM):</strong> As informações e filtros do Radar de Ativos possuem finalidade exclusivamente didática e de organização financeira pessoal. A MANTFRAI não é analista nem consultora de valores mobiliários (Resoluções CVM nº 19/2021 e nº 20/2021) e não emite recomendações de investimento. Toda decisão de aporte é de soberana e exclusiva responsabilidade do investidor.
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
