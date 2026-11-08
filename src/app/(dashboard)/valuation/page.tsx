'use client';

import React, { useEffect, useMemo, useState } from 'react';
import Link from 'next/link';
import { useQuery } from '@tanstack/react-query';
import {
  Calculator,
  Compass,
  Radar,
  RotateCcw,
  Save,
  Search,
  Sparkles,
  BookOpen
} from 'lucide-react';
import { Badge, Button, Card, Input, Skeleton } from '@/components/ui/primitives';
import {
  calculateClassicMultiplesValuation,
  calculateDamodaranFCFF,
  calculateGordonDDM,
  type ClassicMultiplesValuation,
  type DamodaranFCFFInput,
  type GordonDDMInput,
  type QuickAssetValuationBadge,
  type ValuationRecommendedModel
} from '@/server/engines/valuation.engine';
import { ValuationVerdictBanner } from '@/components/valuation/valuation-verdict-banner';
import { GordonDdmPanel } from '@/components/valuation/gordon-ddm-panel';
import { DamodaranFcffPanel } from '@/components/valuation/damodaran-fcff-panel';
import { ValuationGuidePanel } from '@/components/valuation/valuation-guide-panel';

interface CatalogAssetItem {
  code: string;
  name: string;
  sector: string | null;
  type: string;
  market: string;
  price: number;
  peRatio: number | null;
  pbRatio: number | null;
  roe: number | null;
  dividendYield: number | null;
  payoutRatio: number | null;
  marketCap: number | null;
  debtToEquity: number | null;
  quickBadge: QuickAssetValuationBadge;
}

interface ValuationApiResponse {
  selectedAsset: CatalogAssetItem;
  recommendedModel: ValuationRecommendedModel;
  gordonInput: GordonDDMInput;
  damodaranInput: DamodaranFCFFInput;
  classicMultiples: ClassicMultiplesValuation;
  catalog: CatalogAssetItem[];
}

const STORAGE_PREFIX = 'mantfrai_valuation_custom_v1_';

export default function ValuationPage() {
  const [selectedTicker, setSelectedTicker] = useState('ITSA3');
  const [searchQuery, setSearchQuery] = useState('');
  const [activeTab, setActiveTab] = useState<'DDM_GORDON' | 'FCFF_DAMODARAN' | 'GUIDE'>(
    'DDM_GORDON'
  );
  const [gordonInput, setGordonInput] = useState<GordonDDMInput | null>(null);
  const [damodaranInput, setDamodaranInput] = useState<DamodaranFCFFInput | null>(null);
  const [currentPrice, setCurrentPrice] = useState<number>(10.45);
  const [feedback, setFeedback] = useState('');

  // Lê ?ticker= da URL ao abrir a página (ex: vindo do Radar ou Onde Aportar)
  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const t = (params.get('ticker') || '').trim().toUpperCase();
    if (t) {
      setSelectedTicker(t);
    }
  }, []);

  const { data, isLoading } = useQuery<ValuationApiResponse>({
    queryKey: ['valuation-asset', selectedTicker],
    queryFn: async () => {
      const res = await fetch(`/api/valuation?ticker=${encodeURIComponent(selectedTicker)}`);
      return res.json();
    }
  });

  // Inicializa inputs (verificando se há cenário salvo pelo usuário no localStorage)
  useEffect(() => {
    if (!data) return;
    const code = data.selectedAsset.code.toUpperCase();
    const savedRaw = localStorage.getItem(`${STORAGE_PREFIX}${code}`);

    if (savedRaw) {
      try {
        const parsed = JSON.parse(savedRaw);
        if (parsed.gordonInput && parsed.damodaranInput) {
          setGordonInput(parsed.gordonInput);
          setDamodaranInput(parsed.damodaranInput);
          setCurrentPrice(parsed.gordonInput.currentPrice || data.selectedAsset.price);
          setActiveTab(data.recommendedModel);
          return;
        }
      } catch {
        // fallback para default
      }
    }

    setGordonInput(data.gordonInput);
    setDamodaranInput(data.damodaranInput);
    setCurrentPrice(data.selectedAsset.price);
    setActiveTab(data.recommendedModel);
  }, [data]);

  const gordonResult = useMemo(() => {
    if (!gordonInput) return null;
    return calculateGordonDDM({ ...gordonInput, currentPrice });
  }, [gordonInput, currentPrice]);

  const damodaranResult = useMemo(() => {
    if (!damodaranInput) return null;
    return calculateDamodaranFCFF({ ...damodaranInput, currentPrice });
  }, [damodaranInput, currentPrice]);

  const classicMultiples = useMemo(() => {
    if (!data) return null;
    return calculateClassicMultiplesValuation({
      currentPrice,
      peRatio: data.selectedAsset.peRatio,
      pbRatio: data.selectedAsset.pbRatio,
      dividendYieldPercent: data.selectedAsset.dividendYield
    });
  }, [data, currentPrice]);

  const filteredCatalog = useMemo(() => {
    const list = data?.catalog || [];
    const q = searchQuery.trim().toLowerCase();
    if (!q) return list.slice(0, 14);
    return list
      .filter(
        (item) =>
          item.code.toLowerCase().includes(q) ||
          item.name.toLowerCase().includes(q) ||
          (item.sector || '').toLowerCase().includes(q)
      )
      .slice(0, 18);
  }, [data?.catalog, searchQuery]);

  const handleSaveCustomScenario = () => {
    if (!data || !gordonInput || !damodaranInput) return;
    const code = data.selectedAsset.code.toUpperCase();
    localStorage.setItem(
      `${STORAGE_PREFIX}${code}`,
      JSON.stringify({
        gordonInput: { ...gordonInput, currentPrice },
        damodaranInput: { ...damodaranInput, currentPrice },
        savedAt: new Date().toISOString()
      })
    );
    setFeedback(`Parâmetros de Valuation para ${code} salvos na memória!`);
    setTimeout(() => setFeedback(''), 3500);
  };

  const handleRestoreDefaults = () => {
    if (!data) return;
    const code = data.selectedAsset.code.toUpperCase();
    localStorage.removeItem(`${STORAGE_PREFIX}${code}`);
    setGordonInput(data.gordonInput);
    setDamodaranInput(data.damodaranInput);
    setCurrentPrice(data.selectedAsset.price);
    setFeedback(`Parâmetros originais de ${code} restaurados!`);
    setTimeout(() => setFeedback(''), 3500);
  };

  if (isLoading || !data || !gordonInput || !damodaranInput || !gordonResult || !damodaranResult || !classicMultiples) {
    return (
      <div className="space-y-4">
        <Skeleton className="h-24 w-full" />
        <Skeleton className="h-44 w-full" />
        <Skeleton className="h-96 w-full" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Cabeçalho Institucional */}
      <div className="flex flex-wrap items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2.5">
            <Calculator className="h-7 w-7 text-gold-400" />
            <h1 className="text-2xl font-extrabold text-white sm:text-3xl">
              Valuation &amp; Preço Teto — Quando Aportar
            </h1>
          </div>
          <p className="mt-1 text-sm text-slate-200 sm:text-base">
            Bússola de Valor Intrínseco (DDM Gordon, FCFF Damodaran, Bazin e Graham) comparada ao Risco Soberano (Tesouro Direto).
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-2.5">
          <Link
            href="/radar"
            className="inline-flex items-center gap-2 rounded-xl border border-slate-700 bg-obsidian-900 px-3.5 py-2 text-xs font-bold text-slate-200 transition hover:border-emerald-500/40 hover:text-emerald-300"
          >
            <Radar className="h-4 w-4 text-emerald-400" />
            1º Filtrar Qualidade (Radar)
          </Link>

          <Link
            href="/onde-aportar"
            className="inline-flex items-center gap-2 rounded-xl border border-gold-500/40 bg-gold-500/10 px-3.5 py-2 text-xs font-bold text-gold-300 transition hover:bg-gold-500/20"
          >
            <Compass className="h-4 w-4 text-gold-400" />
            3º Simular Aporte (Motor RDM) ➔
          </Link>
        </div>
      </div>

      {/* Barra de Seleção de Ativo (Modo Híbrido: Pré-Preenche + Permite Edição) */}
      <Card className="space-y-3 border-slate-800 p-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="flex flex-1 items-center gap-2.5 min-w-[240px]">
            <Search className="h-4 w-4 text-slate-400 shrink-0" />
            <label htmlFor="valuation-search" className="sr-only">
              Buscar código ou nome da empresa
            </label>
            <Input
              id="valuation-search"
              type="text"
              placeholder="Buscar ativo (ex: ITSA3, BBAS3, ITUB4, TAEE11, WEGE3)..."
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="h-9 max-w-md text-xs"
            />
          </div>

          <div className="flex flex-wrap items-center gap-2.5">
            <div className="flex items-center gap-2 rounded-xl border border-slate-800 bg-obsidian-950 px-3 py-1.5">
              <label htmlFor="val-live-price" className="text-xs font-bold text-slate-300">
                Cotação Simulada (R$):
              </label>
              <Input
                id="val-live-price"
                type="number"
                step="0.01"
                value={currentPrice}
                onChange={(e) => {
                  const v = Number(e.target.value);
                  if (Number.isFinite(v) && v > 0) setCurrentPrice(v);
                }}
                className="money-value h-7 w-24 text-right text-xs font-extrabold text-gold-300"
              />
            </div>

            <Button
              type="button"
              size="sm"
              variant="gold"
              onClick={handleSaveCustomScenario}
              className="text-xs font-bold"
            >
              <Save className="h-3.5 w-3.5" />
              Salvar Cenário
            </Button>

            <Button
              type="button"
              size="sm"
              variant="outline"
              onClick={handleRestoreDefaults}
              className="text-xs font-bold"
            >
              <RotateCcw className="h-3.5 w-3.5" />
              Restaurar Padrão
            </Button>
          </div>
        </div>

        {/* Atalhos Rápidos de Ativos com Semáforo */}
        <div className="flex flex-wrap items-center gap-1.5 pt-1">
          {filteredCatalog.map((item) => {
            const isSelected = item.code.toUpperCase() === selectedTicker.toUpperCase();
            const dot =
              item.quickBadge.signal === 'DESCONTADA'
                ? '🟢'
                : item.quickBadge.signal === 'PRECO_JUSTO'
                  ? '🟡'
                  : '🔴';
            return (
              <button
                key={item.code}
                type="button"
                onClick={() => setSelectedTicker(item.code)}
                className={`inline-flex items-center gap-1.5 rounded-lg border px-2.5 py-1 text-xs font-bold transition-all ${
                  isSelected
                    ? 'border-gold-500 bg-gold-500/20 text-white shadow-sm'
                    : 'border-slate-800 bg-obsidian-950 text-slate-300 hover:border-slate-700 hover:text-white'
                }`}
              >
                <span>{dot}</span>
                <span>{item.code}</span>
              </button>
            );
          })}
        </div>

        {feedback && (
          <div className="rounded-lg border border-emerald-500/40 bg-emerald-500/10 px-3 py-2 text-xs font-bold text-emerald-300">
            ✓ {feedback}
          </div>
        )}
      </Card>

      {/* Veredito & Semáforo Comparativo das 4 Réguas */}
      <ValuationVerdictBanner
        ticker={data.selectedAsset.code}
        assetName={data.selectedAsset.name}
        sector={data.selectedAsset.sector}
        currentPrice={currentPrice}
        activeModel={activeTab === 'FCFF_DAMODARAN' ? 'FCFF_DAMODARAN' : 'DDM_GORDON'}
        recommendedModel={data.recommendedModel}
        gordonResult={gordonResult}
        damodaranResult={damodaranResult}
        classicMultiples={classicMultiples}
        onSelectModel={(model) => setActiveTab(model)}
      />

      {/* Abas das Planilhas Interativas (Estilo Excel dos Vídeos 1 e 2) */}
      <div className="flex flex-wrap items-center gap-2 border-b border-slate-800 pb-3">
        <button
          type="button"
          onClick={() => setActiveTab('DDM_GORDON')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
            activeTab === 'DDM_GORDON'
              ? 'border border-emerald-500/50 bg-emerald-500/15 text-emerald-300'
              : 'border border-slate-800 bg-obsidian-900 text-slate-400 hover:text-white'
          }`}
        >
          <Sparkles className="h-4 w-4" />
          <span>Modelo DDM — Gordon (Dividendos &amp; Bancos/BEST)</span>
          {data.recommendedModel === 'DDM_GORDON' && (
            <Badge tone="emerald" className="ml-1 text-[10px]">
              Ideal p/ {data.selectedAsset.code}
            </Badge>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('FCFF_DAMODARAN')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
            activeTab === 'FCFF_DAMODARAN'
              ? 'border border-gold-500/50 bg-gold-500/15 text-gold-300'
              : 'border border-slate-800 bg-obsidian-900 text-slate-400 hover:text-white'
          }`}
        >
          <Calculator className="h-4 w-4" />
          <span>Modelo FCFF — Damodaran (Fluxo de Caixa da Firma &amp; WACC)</span>
          {data.recommendedModel === 'FCFF_DAMODARAN' && (
            <Badge tone="gold" className="ml-1 text-[10px]">
              Ideal p/ {data.selectedAsset.code}
            </Badge>
          )}
        </button>

        <button
          type="button"
          onClick={() => setActiveTab('GUIDE')}
          className={`inline-flex items-center gap-2 rounded-xl px-4 py-2.5 text-xs font-extrabold transition-all sm:text-sm ${
            activeTab === 'GUIDE'
              ? 'border border-sky-500/50 bg-sky-500/15 text-sky-300'
              : 'border border-slate-800 bg-obsidian-900 text-slate-400 hover:text-white'
          }`}
        >
          <BookOpen className="h-4 w-4" />
          <span>Orientações &amp; Ciência vs. Especulação</span>
        </button>
      </div>

      {/* Conteúdo da Aba Selecionada */}
      {activeTab === 'DDM_GORDON' && (
        <GordonDdmPanel
          input={gordonInput}
          result={gordonResult}
          onChange={(next) => setGordonInput(next)}
        />
      )}

      {activeTab === 'FCFF_DAMODARAN' && (
        <DamodaranFcffPanel
          input={damodaranInput}
          result={damodaranResult}
          onChange={(next) => setDamodaranInput(next)}
        />
      )}

      {activeTab === 'GUIDE' && <ValuationGuidePanel />}
    </div>
  );
}
