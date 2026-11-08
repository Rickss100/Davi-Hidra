'use client';

import React from 'react';
import { BookOpen, CheckCircle2, AlertTriangle, ShieldAlert, Scale, Microscope } from 'lucide-react';
import { Card, Badge } from '@/components/ui/primitives';

export function ValuationGuidePanel() {
  return (
    <div className="space-y-6">
      {/* 1. Por que DDM para Bancos/BEST e FCFF para Empresas Operacionais? */}
      <div className="grid gap-6 md:grid-cols-2">
        <Card className="space-y-3 border-emerald-500/30 p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <BookOpen className="h-5 w-5 text-emerald-400" />
              <h3 className="text-base font-extrabold text-white">
                Orientações: Modelo DDM de Gordon (Dividendos)
              </h3>
            </div>
            <Badge tone="emerald">Setores BEST &amp; Bancos</Badge>
          </div>

          <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
            O <strong>Modelo de Desconto de Dividendos (DDM - Gordon)</strong> calcula o Valor
            Intrínseco de empresas maduras com geração previsível de proventos (Bancos,
            Seguradoras, Transmissoras de Energia, Saneamento e Telecom — ex: <code>ITSA3</code>,{' '}
            <code>BBAS3</code>, <code>ITUB4</code>, <code>TAEE11</code>, <code>BBSE3</code>).
          </p>

          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              • <strong>Por que é mais eficaz em Bancos?</strong> Em instituições financeiras, a
              dívida é matéria-prima operacional e não existe separação industrial de CAPEX e
              Capital de Giro. Por isso, descontar os dividendos futuros pelo Custo de Capital
              Próprio (<strong className="text-emerald-300">Ke</strong>) é o padrão institucional.
            </li>
            <li>
              • <strong>Suavização de 5 Anos:</strong> Utilizamos o Lucro Líquido médio dos últimos
              5 anos para eliminar distorções de picos cíclicos ou lucros não recorrentes.
            </li>
            <li>
              • <strong>Taxa de Desconto (Ke):</strong> Soma a rentabilidade real do{' '}
              <strong>Tesouro IPCA+ 10 anos (~6,20%)</strong> com o{' '}
              <strong>Prêmio de Risco de Mercado (~6,0%)</strong>.
            </li>
          </ul>
        </Card>

        <Card className="space-y-3 border-gold-500/30 p-5">
          <div className="flex items-center justify-between border-b border-slate-800 pb-3">
            <div className="flex items-center gap-2">
              <Scale className="h-5 w-5 text-gold-400" />
              <h3 className="text-base font-extrabold text-white">
                Orientações: Modelo FCFF de Damodaran (Firma)
              </h3>
            </div>
            <Badge tone="gold">Indústria, Consumo &amp; Serviços</Badge>
          </div>

          <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
            Inspirado na metodologia do Prof. <strong>Aswath Damodaran (NYU Stern)</strong>, o{' '}
            <strong>Fluxo de Caixa Livre para a Firma (FCFF)</strong> avalia a geração operacional
            pura do negócio antes do pagamento de dívidas.
          </p>

          <ul className="space-y-2 text-xs leading-relaxed text-slate-300">
            <li>
              • <strong>Fórmula do FCFF:</strong>{' '}
              <code>NOPAT + Depreciação &amp; Amortização - CAPEX ± Variação Capital de Giro</code>,
              onde <code>NOPAT = EBIT × (1 - Alíquota Efetiva 3 Anos)</code>.
            </li>
            <li>
              • <strong>WACC (Custo Médio Ponderado de Capital):</strong> Pondera o Custo do
              Capital Próprio (<code>Ke = Selic + Beta × Risco Brasil</code>) e o Custo da Dívida
              após impostos (<code>Kd × (1 - T)</code>).
            </li>
            <li>
              • <strong>Do Enterprise Value (EV) ao Preço por Ação:</strong> Subtraímos a{' '}
              <strong>Dívida Líquida</strong> do EV descontado e dividimos pelo total de ações.
            </li>
          </ul>
        </Card>
      </div>

      {/* 2. Interpretação Prática do Resultado — Os 3 Cenários da Planilha */}
      <Card className="space-y-4 border-slate-800 p-5">
        <h3 className="text-base font-extrabold text-white">
          Semáforo Prático de Decisão: Saber Onde e Quando Aportar
        </h3>

        <div className="grid gap-4 md:grid-cols-3">
          <div className="rounded-xl border border-emerald-500/40 bg-[#071f17] p-4">
            <div className="flex items-center gap-2 font-extrabold text-emerald-400">
              <CheckCircle2 className="h-5 w-5" />
              <span>CENÁRIO 1: Abaixo do Preço Teto</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              A ação negocia com <strong>Margem de Segurança (&ge; 15%)</strong> abaixo do Valor
              Justo. Seu retorno projetado supera com folga o Tesouro Direto ajustado ao risco.{' '}
              <strong className="text-emerald-300">O que fazer: Aportar normalmente</strong> quando
              indicada pelo Motor RDM.
            </p>
          </div>

          <div className="rounded-xl border border-amber-400/40 bg-[#1c1607] p-4">
            <div className="flex items-center gap-2 font-extrabold text-amber-300">
              <AlertTriangle className="h-5 w-5" />
              <span>CENÁRIO 2: Próxima ao Preço Justo</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              A cotação está entre o Preço Teto e o Valor Justo (margem entre 0% e 15%). A empresa
              remunera exatamente o risco exigido.{' '}
              <strong className="text-amber-200">
                O que fazer: Aportar de forma moderada/parcelada
              </strong>{' '}
              se for a mais distante da sua meta.
            </p>
          </div>

          <div className="rounded-xl border border-rose-500/40 bg-[#220911] p-4">
            <div className="flex items-center gap-2 font-extrabold text-rose-400">
              <ShieldAlert className="h-5 w-5" />
              <span>CENÁRIO 3: Acima do Preço Justo (Cara)</span>
            </div>
            <p className="mt-2 text-xs leading-relaxed text-slate-200">
              A cotação atual ultrapassou o fluxo de caixa projetado. Nessa faixa de preço,{' '}
              <strong>compensa mais investir no Tesouro Direto</strong> (risco soberano quase nulo)
              ou direcionar o aporte do mês para a próxima ação descontada da sua carteira.
            </p>
          </div>
        </div>
      </Card>

      {/* 3. Ciência vs. Especulação na Comunidade de Investidores */}
      <Card className="space-y-3 border-sky-500/30 bg-[#0b1528] p-5">
        <div className="flex items-center gap-2">
          <Microscope className="h-5 w-5 text-sky-400" />
          <h3 className="text-base font-extrabold text-white">
            Ciência vs. Especulação no Valuation: A Regra de Ouro Antifrágil
          </h3>
        </div>
        <p className="text-xs leading-relaxed text-slate-200 sm:text-sm">
          Na literatura financeira internacional (Damodaran, Graham, Fama &amp; French), calcular o
          valor presente dos fluxos de caixa contra a taxa soberana livre de risco é{' '}
          <strong className="text-emerald-300">100% Ciência</strong>. Contudo, como 70% a 80% do
          valor vem da <strong>Perpetuidade</strong>, pequenas variações no WACC ou na taxa de
          crescimento alteram o preço final. Por isso, <strong>nunca trate o Preço Justo como um número mágico isolado</strong>: consulte sempre a{' '}
          <strong className="text-gold-300">Matriz de Sensibilidade 3x3</strong> e exija{' '}
          <strong className="text-emerald-300">Margem de Segurança</strong>.
        </p>
      </Card>
    </div>
  );
}
