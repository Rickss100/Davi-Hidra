# Aula 5.3 — Fundamentos dos FIIs II: Qualidade Imobiliária e Contratos

No mercado imobiliário, existe um princípio clássico que atravessa gerações:
> *"Os três fatores mais importantes de um imóvel são: **Localização, Localização e Localização**."*

Quando você investe em um FII de Tijolo, você detém **cotas de um fundo** que é proprietário de imóveis físicos reais (você não tem escritura individual de uma fração do prédio). Se os imóveis do fundo estiverem mal localizados ou obsoletos, a gestão terá dificuldade para manter os espaços alugados — e imóvel vazio continua gerando despesas de condomínio e IPTU para o caixa do fundo.

Nesta aula, você aprenderá os **quatro critérios essenciais de análise imobiliária** para avaliar FIIs de tijolo: concentração, localização, vacância (física e financeira) e contratos (típicos vs. atípicos).

---

## 🏢 1. Concentração: Monoativo / Monoinquilino vs Multiativo / Multilocatário

Um dos primeiros filtros de risco na análise de um FII de tijolo é o grau de concentração do portfólio:

- ⚠️ **Fundo Monoativo / Monoinquilino (Alto Risco de Concentração):** Não é "proibido", mas exige cautela extrema: o fundo possui apenas **um único imóvel** ou depende de **um único inquilino**. Se o contrato encerrar ou o locatário entrar em crise, toda a receita do fundo pode ser interrompida de uma vez, enquanto o caixa do fundo continua arcando com condomínio, IPTU e manutenção.
- ✅ **Fundo Multiativo e Multilocatário (Referência MANTFRAI):** Distribui o patrimônio em vários imóveis e diversos inquilinos de setores diferentes. **Atenção:** isso dilui bastante o risco de um único inquilino sair, mas **não torna o impacto imperceptível** — vencimentos concentrados no mesmo ano ou crises setoriais ainda podem pressionar a receita do fundo.

---

## 📍 2. Localização & Qualidade Técnica dos Imóveis

A localização determina a velocidade com que um imóvel encontra novos locatários caso fique vago:

- **Galpões Logísticos:** imóveis bem posicionados próximos a grandes centros consumidores e principais eixos rodoviários tendem a ter maior demanda do comércio eletrônico e da indústria, reduzindo o tempo de vacância.
- **Lajes Corporativas e Shoppings:** ativos situados em regiões consolidadas, com fácil acesso e padrão construtivo atualizado, costumam preservar melhor o valor de locação ao longo dos ciclos econômicos.

---

## 🚪 3. Vacância Física vs Vacância Financeira (Régua Única < 10%)

Nos relatórios gerenciais dos fundos, você encontrará dois indicadores complementares de desocupação:

1. **Vacância Física:** percentual da área locável (ABL) que está fisicamente desocupada.
2. **Vacância Financeira:** percentual da receita potencial de aluguel que não está entrando no caixa — **atenção:** ela pode diferir da vacância física e **esconder meses de carência ou descontos temporários** concedidos a novos inquilinos.

> 🛡️ **Régua Única do Método MANTFRAI:** Buscamos fundos de tijolo com **vacância abaixo de 10% avaliada ao longo do histórico** (não apenas numa foto isolada de um único mês), sempre checando tanto a vacância física quanto a financeira.

---

## 📝 4. Contratos Típicos vs Contratos Atípicos (*Built to Suit*)

O tipo de contrato define o prazo, a previsibilidade e as regras de saída do inquilino:

| Tipo de Contrato | Prazo Comum | Como Funciona a Rescisão e Revisão? | Ponto de Atenção |
| :--- | :--- | :--- | :--- |
| **Contrato Típico** | Em geral 3 a 5 anos | Multa proporcional em caso de saída antecipada; ação **revisional de aluguel em regra após 3 anos** para ajustar ao preço de mercado. | Permite reajustar para cima em ciclos aquecidos, mas também pode ser renegociado para baixo em crises. |
| **Contrato Atípico** *(Built to Suit / Sale & Leaseback)* | Em geral 10 anos ou mais | Imóvel construído ou adaptado sob medida; em rescisão antecipada, vale a **multa estipulada em contrato**, tendo a lei como **teto o saldo dos aluguéis restantes**. | **Quem paga a multa é a empresa locatária:** se o inquilino quebrar ou entrar em recuperação judicial, a cobrança enfrenta risco de crédito e disputa judicial. |

---

## 📱 5. Aplicação Prática no App MANTFRAI

No **MANTFRAI Enterprise**, você combina a triagem rápida do Radar com a leitura do relatório gerencial:
1. Abra o **Radar de Ativos** (`/radar`) na aba **FIIs BR**.
2. Utilize o filtro **🏢 FIIs Multiativo (>5)** e consulte as colunas de **Vacância** e **Qtd Imóv.** quando disponíveis no catálogo *(quando o dado não está informado ou não se aplica — como em FIIs de papel — o Radar exibe `—`, nunca `0,00%` falso)*.
3. **Verificação obrigatória fora do Radar:** o Radar não exibe a lista de estados de atuação nem o tipo predominante de contrato (típico vs. atípico) — confira sempre esses detalhes no **relatório gerencial mensal** do fundo.

---

## 📊 6. Infográfico: A Matriz de Qualidade Imobiliária

```mermaid
flowchart TD
    subgraph Alerta["⚠️ FII de Tijolo com Maior Risco"]
        F1["Monoativo / Monoinquilino (Alta Concentração)"] --> F2["Localização Secundária / Pouca Demanda"]
        F2 --> F3["Vacância Acima de 10% no Histórico"]
        F3 --> F4["Renda Mais Vulnerável a Desocupação e Custos Fixos"]
    end

    subgraph Referencia["🛡️ FII de Tijolo no Padrão MANTFRAI"]
        A1["Multiativo & Multilocatário (Dilui Risco)"] --> A2["Localização Consolidada & Boa Liquidez"]
        A2 --> A3["Vacância Abaixo de 10% no Histórico<br/>(Física e Financeira)"]
        A3 --> A4["Contratos Avaliados no Relatório Gerencial 👑"]
    end
```

---

## 🎙️ 7. Prompt para Áudio no Google NotebookLM

> **Como gerar o podcast desta aula:**
> 1. Copie o texto desta aula.
> 2. Cole como nova fonte em [notebooklm.google.com](https://notebooklm.google.com/).
> 3. No campo de personalização do *Audio Overview*, cole a instrução abaixo e clique em **Generate**:
> 
> *"Apresentem uma aula prática e tecnicamente precisa sobre como avaliar imóveis e contratos em FIIs de tijolo. Esclareçam que o cotista detém cotas do fundo (não escritura do prédio) e que imóvel vazio continua gerando condomínio e IPTU para o caixa do fundo. Contrastem monoativo (alto risco de concentração, não 'proibido') e multiativo (dilui risco, mas vencimentos e crises setoriais ainda impactam). Usem a régua única de vacância abaixo de 10% com histórico (explicando que a vacância financeira pode esconder carências), diferenciem contrato típico (multa proporcional, revisional em regra após 3 anos) e atípico (multa estipulada em contrato com teto legal nos aluguéis restantes, lembrando que quem paga é a empresa locatária), sem citar marcas ou avenidas específicas, e orientem conferir estados e contratos no relatório gerencial."*
