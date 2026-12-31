# Aula 5.2 — Fundamentos dos FIIs I: Tijolo vs Papel & Indicadores Chave

Nem todo Fundo Imobiliário é igual. Quando você abre o mercado da B3, existem centenas de códigos terminados em `11`, mas que operam com engrenagens econômicas completamente distintas.

Investidores despreparados costumam cometer um erro clássico: ordenam a lista pelo maior **Dividend Yield (DY)** e compram o fundo que mais pagou no último mês, sem verificar se o retorno veio de venda pontual, queda forte da cota ou crédito de alto risco.

Nesta aula, você aprenderá as diferenças entre **FIIs de Tijolo** e **FIIs de Papel**, como interpretar o indicador **P/VP** sem cair em armadilhas e como avaliar o **Dividend Yield** com realismo.

---

## 🧱 1. FIIs de Tijolo vs FIIs de Papel

A divisão primária do universo imobiliário se dá pelo tipo de ativo que compõe a carteira do fundo:

### 1. FIIs de Tijolo (Imóveis Físicos Reais)
- **O que são:** O fundo investe em imóveis físicos (galpões logísticos, lajes corporativas, shoppings, renda urbana, hospitais).
- **Como geram receita:** Cobram aluguéis dos locatários. Contratos costumam prever reajuste por índices de inflação (IPCA ou IGP-M), mas **reajuste em contrato não significa aumento garantido**: contratos vencem, podem ser renegociados para baixo em momentos fracos ou sofrer vacância.
- **Comportamento patrimonial:** No longo prazo, bons imóveis **podem** se valorizar — mas imóveis também **podem perder valor** com degradação da região, obsolescência ou queda na demanda.

### 2. FIIs de Papel (Crédito e Recebíveis Imobiliários)
- **O que são:** O fundo não possui imóveis físicos; ele investe em títulos de dívida ligados ao setor imobiliário (principalmente **CRIs — Certificados de Recebíveis Imobiliários** e LCIs).
- **Como geram receita:** Recebem juros e correção monetária (ex.: `IPCA + taxa` ou `CDI + taxa`).
- **Atenção tributária (Lei 15.588/2026):** A partir de **2027**, novos títulos incentivados (CRI, LCI, LCA, CRA, LIG) passam a ter **retenção definitiva de 5% de IR na fonte**, o que pesa diretamente sobre a rentabilidade líquida das novas emissões nos **FIIs de papel** — mantendo-se, porém, a isenção na distribuição ao cotista pessoa física (atendidos os requisitos legais da Aula 5.1).
- **Comportamento da cota:** Por não terem valorização física de imóveis, tendem a girar mais próximos do valor patrimonial — mas **podem cair forte** diante de juros altos, inadimplência de devedores ou marcação a mercado da carteira de crédito.

---

## 🔍 2. O Indicador P/VP: O que Ele Mostra (e o que Ele Esconde)

O múltiplo central de preço em Fundos Imobiliários é o **P/VP (Preço de Mercado sobre o Valor Patrimonial)**:
$$\text{P/VP} = \frac{\text{Preço da Cota na Bolsa}}{\text{Valor Patrimonial da Cota (Laudo / Marcação)}}$$

- **P/VP = 1,00:** cota negociada no valor patrimonial contábil.
- **P/VP < 1,00:** cota negociada com desconto sobre o valor patrimonial.
- **P/VP > 1,00:** cota negociada com ágio sobre o valor patrimonial.

> ⚠️ **Cuidado Crucial — P/VP abaixo de 1,00 NÃO significa automaticamente "barato":**
> - Nos **FIIs de Tijolo**, o laudo de avaliação pode estar **desatualizado**, ou o mercado já está precificando **vacância alta** ou **contratos grandes prestes a vencer**.
> - Nos **FIIs de Papel**, a **provisão para calote (inadimplência)** pode demorar a aparecer no valor patrimonial contábil, fazendo o P/VP parecer descontado antes de o prejuízo ser reconhecido.

### 🎯 A Régua do Método MANTFRAI para o P/VP:
- **FIIs de Tijolo:** referência de teto em **P/VP até 1,05** (evitando pagar ágio excessivo acima do patrimônio avaliado).
- **FIIs de Papel:** referência de teto em **P/VP até 1,02**. Pagar ágio relevante sobre uma carteira de crédito **dilui o rendimento efetivo** do investidor (ainda que um spread muito alto possa compensar parte desse efeito, o risco-retorno costuma piorar acima de 1,02).

---

## ⚠️ 3. A Armadilha do Dividend Yield (DY) Alto Demais

O **Dividend Yield** divide os proventos pagos nos últimos 12 meses pelo preço atual da cota. Um DY muito acima da média do mercado exige investigação imediata — ele costuma surgir por um de três motivos:
1. **Queda forte da cota:** se o preço da cota despencou porque o mercado precificou problemas no fundo, o DY olhando para trás (12 meses) fica artificialmente inflado.
2. **Ganho extraordinário não recorrente:** venda pontual de um imóvel ou multa rescisória que não vai se repetir nos próximos meses.
3. **Risco elevado de crédito (High Yield):** fundos de papel expostos a devedores frágeis prometem taxas maiores, mas podem sofrer inadimplência severa e quedas abruptas de cota e proventos.

> 🛡️ **O Padrão MANTFRAI:** Em vez de fixar uma faixa rígida de yield (que muda conforme o patamar da Selic e dos juros reais), compare sempre o DY do fundo com o rendimento do **Tesouro IPCA+** e com pares do mesmo segmento, priorizando qualidade de ativos e crédito (**High Grade**).

---

## 📱 4. Aplicação Prática no App MANTFRAI

No **MANTFRAI Enterprise**, o **Radar de Ativos** (`/radar`) já aplica exatamente essa régua:
1. Abra o **Radar de Ativos** (`/radar`) e selecione a aba **FIIs BR**.
2. Ative o filtro **🎯 P/VP Inteligente** (que exclui automaticamente FIIs de **Papel acima de 1,02** e FIIs de **Tijolo acima de 1,05**).
3. Quando o filtro estiver desligado para você explorar o catálogo completo, o Radar exibe o alerta visual **`⚠️ Ágio`** nos FIIs de papel acima de `1,02` para lembrar você da regra.

---

## 📊 5. Infográfico: Tijolo vs Papel

```mermaid
flowchart TD
    subgraph Tijolo["🧱 FII de Tijolo (Ativo Físico)"]
        T1["Galpões, Lajes, Shoppings, Renda Urbana"] --> T2["Aluguéis (IPCA/IGP-M sujeitos a renegociação e vacância)"]
        T1 --> T3["Imóvel pode valorizar ou perder valor no longo prazo"]
        T2 & T3 --> T4["Régua P/VP MANTFRAI: até 1,05 🎯"]
    end

    subgraph Papel["📄 FII de Papel (Crédito Imobiliário)"]
        P1["Títulos de Dívida (CRIs / LCIs)"] --> P2["Juros + Inflação (atenção à Lei 15.588/2026 a partir de 2027)"]
        P1 --> P3["Cota pode cair forte com juros altos ou inadimplência"]
        P2 & P3 --> P4["Régua P/VP MANTFRAI: até 1,02 ⚠️"]
    end
```

---

## 🎙️ 6. Prompt para Áudio no Google NotebookLM

> **Como gerar o podcast desta aula:**
> 1. Copie o texto desta aula.
> 2. Cole como nova fonte em [notebooklm.google.com](https://notebooklm.google.com/).
> 3. No campo de personalização do *Audio Overview*, cole a instrução abaixo e clique em **Generate**:
> 
> *"Apresentem uma aula técnica e realista sobre FIIs de Tijolo versus FIIs de Papel, P/VP e Dividend Yield. Expliquem que imóveis podem valorizar ou perder valor, reajuste por IPCA/IGP-M não é aumento garantido (há renegociação e vacância), e cotas de papel podem cair forte com juros ou calotes — além do peso da Lei 15.588/2026 (5% retidos em títulos novos a partir de 2027, preservando a isenção na distribuição PF). Ensinem que P/VP abaixo de 1 não significa automaticamente barato (laudo antigo, vacância ou provisão atrasada no papel), detalhem a régua MANTFRAI (Tijolo até 1,05 e Papel até 1,02, já aplicada no filtro P/VP Inteligente do Radar) e alertem que DY muito alto pode ser reflexo de cota que caiu, ganho extraordinário ou crédito arriscado — comparando sempre com o patamar atual dos juros em vez de uma faixa fixa."*
