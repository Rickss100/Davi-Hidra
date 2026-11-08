'use client';

import React from 'react';
import { CheckCircle2, AlertTriangle, ShieldAlert, Scale, Landmark } from 'lucide-react';
import { Badge, Card } from '@/components/ui/primitives';
import { AssetTickerLink } from '@/components/ui/asset-ticker-link';
import { formatBRL, formatPercent } from '@/lib/money';
import type {
  ClassicMultiplesValuation,
  DamodaranFCFFResult,
  GordonDDMResult,
  ValuationRecommendedModel
} from '@/server/engines/valuation.engine';

interface ValuationVerdictBannerProps {
  ticker: string;
  assetName: string;
  sector: string | null;
  currentPrice: number;
  activeModel: ValuationRecommendedModel;
  recommendedModel: ValuationRecommendedModel;
  gordonResult: GordonDDMResult;
  damodaranResult: DamodaranFCFFResult;
  classicMultiples: ClassicMultiplesValuation;
  onSelectModel: (model: ValuationRecommendedModel) => void;
}

export function ValuationVerdictBanner({
  ticker,
  assetName,
  sector,
  currentPrice,
  activeModel,
  recommendedModel,
  gordonResult,
  damodaranResult,
  classicMultiples,
  onSelectModel
}: ValuationVerdictBannerProps) {
  const primary = activeModel === 'DDM_GORDON' ? gordonResult : damodaranResult;

  const signalStyles =
    primary.signal === 'DESCONTADA'
      ? {
          border: 'border-emerald-500/50 bg-[#071f17]',
          badgeTone: 'emerald' as const,
          icon: <CheckCircle2 className="h-6 w-6 text-emerald-400 shrink-0" />,
          label: '🟢 SINAL VERDE — AÇÃO DESCONTADA (COMPRAR / APORTAR)'
        }
      : primary.signal === 'PRECO_JUSTO'
        ? {
            border: 'border-amber-400/50 bg-[#1c1607]',
            badgeTone: 'gold' as const,
            icon: <AlertTriangle className="h-6 w-6 text-amber-300 shrink-0" />,
            label: '🟡 SINAL AMARELO — PRÓXIMA AO PREÇO JUSTO (NEUTRO)'
          }
        : {
            border: 'border-rose-500/50 bg-[#220911]',
            badgeTone: 'rose' as const,
            icon: <ShieldAlert className="h-6 w-6 text-rose-400 shrink-0" />,
            label: '🔴 SINAL VERMELHO — AÇÃO ESTICADA / CARA (PRIORIZAR TESOURO OU OUTRO ATIVO)'
          };

  return (
    <div className="space-y-4">
      {/* Semáforo Executivo de Decisão */}
      <div className={`rounded-2xl border-2 p-5 shadow-lg ${signalStyles.border}`}>
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div className="flex items-start gap-3.5">
            <div className="mt-0.5">{signalStyles.icon}</div>
            <div>
              <div className="flex flex-wrap items-center gap-2">
                <AssetTickerLink code={ticker} categoryOrType="Acao" className="text-xl font-extrabold" />
                <span className="text-sm font-semibold text-slate-200">{assetName}</span>
                {sector && (
                  <Badge tone="slate" className="text-xs font-bold">
                    {sector}
                  </Badge>
                )}
                <Badge tone={signalStyles.badgeTone} className="text-xs font-extrabold">
                  {signalStyles.label}
                </Badge>
              </div>
              <h2 className="mt-2 text-base font-extrabold text-white sm:text-lg">
                {primary.scenarioTitle}
              </h2>
              <p className="mt-1 text-xs leading-relaxed text-slate-200 sm:text-sm">
                {primary.scenarioDescription}
              </p>
              <div className="mt-2.5 flex items-center gap-2 rounded-lg border border-slate-700/80 bg-obsidian-950/80 px-3 py-2 text-xs text-gold-200">
                <Landmark className="h-4 w-4 shrink-0 text-gold-400" />
                <span>
                  <strong>Risco Soberano (Damodaran):</strong> {primary.treasuryComparisonText}
                </span>
              </div>
            </div>
          </div>

          <div className="flex flex-wrap items-center gap-4 rounded-xl border border-slate-800 bg-obsidian-950/90 p-3.5">
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                Cotação Atual
              </span>
              <span className="money-value text-lg font-extrabold text-white">
                {formatBRL(currentPrice)}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                Valor Justo ({activeModel === 'DDM_GORDON' ? 'DDM' : 'FCFF'})
              </span>
              <span className="money-value text-lg font-extrabold text-emerald-400">
                {formatBRL(primary.fairPricePerShareBrl)}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                Preço Teto (Margem)
              </span>
              <span className="money-value text-lg font-extrabold text-gold-400">
                {formatBRL(primary.ceilingPriceBrl)}
              </span>
            </div>
            <div className="h-8 w-px bg-slate-800" />
            <div>
              <span className="block text-[11px] uppercase tracking-wider text-slate-400">
                Potencial (Upside)
              </span>
              <span
                className={`money-value text-lg font-extrabold ${
                  primary.upsidePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {primary.upsidePercent >= 0 ? '+' : ''}
                {formatPercent(primary.upsidePercent)}
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Painel Comparativo das 4 Réguas Fundamentalistas */}
      <div className="grid gap-3.5 sm:grid-cols-2 lg:grid-cols-4">
        <Card
          className={`cursor-pointer p-4 transition-all ${
            activeModel === 'DDM_GORDON'
              ? 'border-2 border-emerald-500 bg-emerald-500/10'
              : 'border-slate-800 hover:border-slate-700'
          }`}
          onClick={() => onSelectModel('DDM_GORDON')}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-emerald-300">
              1. DDM Gordon (Dividendos)
            </span>
            {recommendedModel === 'DDM_GORDON' && (
              <Badge tone="emerald" className="text-[10px]">
                Recomendado Setor
              </Badge>
            )}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="money-value text-xl font-extrabold text-white">
              {formatBRL(gordonResult.fairPricePerShareBrl)}
            </span>
            <span
              className={`text-xs font-bold ${
                gordonResult.upsidePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {gordonResult.upsidePercent >= 0 ? '+' : ''}
              {formatPercent(gordonResult.upsidePercent)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-300">
            Preço Teto: <strong>{formatBRL(gordonResult.ceilingPriceBrl)}</strong> (Ke:{' '}
            {formatPercent(gordonResult.discountRateKePercent)})
          </p>
        </Card>

        <Card
          className={`cursor-pointer p-4 transition-all ${
            activeModel === 'FCFF_DAMODARAN'
              ? 'border-2 border-gold-500 bg-gold-500/10'
              : 'border-slate-800 hover:border-slate-700'
          }`}
          onClick={() => onSelectModel('FCFF_DAMODARAN')}
        >
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-gold-300">
              2. FCFF Damodaran (Firma)
            </span>
            {recommendedModel === 'FCFF_DAMODARAN' && (
              <Badge tone="gold" className="text-[10px]">
                Recomendado Setor
              </Badge>
            )}
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="money-value text-xl font-extrabold text-white">
              {formatBRL(damodaranResult.fairPricePerShareBrl)}
            </span>
            <span
              className={`text-xs font-bold ${
                damodaranResult.upsidePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
              }`}
            >
              {damodaranResult.upsidePercent >= 0 ? '+' : ''}
              {formatPercent(damodaranResult.upsidePercent)}
            </span>
          </div>
          <p className="mt-1 text-[11px] text-slate-300">
            Preço Teto: <strong>{formatBRL(damodaranResult.ceilingPriceBrl)}</strong> (WACC:{' '}
            {formatPercent(damodaranResult.waccPercent)})
          </p>
        </Card>

        <Card className="border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-sky-300">
              3. Preço Teto Bazin (6%)
            </span>
            <Scale className="h-3.5 w-3.5 text-sky-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="money-value text-xl font-extrabold text-white">
              {classicMultiples.bazinCeilingPrice6PercentBrl
                ? formatBRL(classicMultiples.bazinCeilingPrice6PercentBrl)
                : '—'}
            </span>
            {classicMultiples.bazinUpsidePercent !== null && (
              <span
                className={`text-xs font-bold ${
                  classicMultiples.bazinUpsidePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {classicMultiples.bazinUpsidePercent >= 0 ? '+' : ''}
                {formatPercent(classicMultiples.bazinUpsidePercent)}
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-300">
            DPA Estimado: <strong>{formatBRL(classicMultiples.dpa12m)}</strong> / ação
          </p>
        </Card>

        <Card className="border-slate-800 p-4">
          <div className="flex items-center justify-between">
            <span className="text-xs font-extrabold uppercase tracking-wider text-purple-300">
              4. Fórmula de Graham
            </span>
            <Scale className="h-3.5 w-3.5 text-purple-400" />
          </div>
          <div className="mt-2 flex items-baseline justify-between">
            <span className="money-value text-xl font-extrabold text-white">
              {classicMultiples.grahamFairPriceBrl
                ? formatBRL(classicMultiples.grahamFairPriceBrl)
                : '—'}
            </span>
            {classicMultiples.grahamUpsidePercent !== null && (
              <span
                className={`text-xs font-bold ${
                  classicMultiples.grahamUpsidePercent >= 0 ? 'text-emerald-400' : 'text-rose-400'
                }`}
              >
                {classicMultiples.grahamUpsidePercent >= 0 ? '+' : ''}
                {formatPercent(classicMultiples.grahamUpsidePercent)}
              </span>
            )}
          </div>
          <p className="mt-1 text-[11px] text-slate-300">
            LPA: <strong>{formatBRL(classicMultiples.lpa)}</strong> • VPA:{' '}
            <strong>{formatBRL(classicMultiples.vpa)}</strong>
          </p>
        </Card>
      </div>
    </div>
  );
}
