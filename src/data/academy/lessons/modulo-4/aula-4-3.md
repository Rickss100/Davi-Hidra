# Aula 4.3 — Fundamentos das Ações II: Lucro Consistente, Margem & ROE

Existe uma frase célebre no ambiente empresarial que resume com precisão o valor de uma companhia:
> *"Faturamento é vaidade, Lucro é sanidade, e Caixa é a pura realidade."*

Muitos investidores iniciantes se deixam encantar por empresas que estampam capas de revistas porque "faturaram bilhões no ano" ou têm milhões de usuários cadastrados.

No entanto, quando você abre a última linha da demonstração contábil (a DRE), descobre que a empresa gastou mais do que faturou, fechando o ano com **prejuízo**.

Nesta aula, você aprenderá por que o **Lucro Líquido Consistente** é o oxigênio que sustenta um negócio no longo prazo, como ler **Margem Líquida** dentro de cada setor e por que o **ROE nunca deve ser analisado isolado da dívida**.

---

## 🌬️ 1. O Lucro como Oxigênio dos Dividendos

Pense de forma pragmática: de onde vem o dividendo que cai na sua conta da corretora?
- O dividendo não é mágica nem doação da diretoria.
- Ele vem da **distribuição do lucro líquido real** apurado pela empresa após pagar salários, fornecedores, juros e impostos.

Se uma empresa acumula prejuízos recorrentes, ela costuma precisar de uma de duas saídas para continuar operando:
1. **Endividamento crescente:** tomando empréstimos e aumentando o risco financeiro.
2. **Emissão de novas ações (Follow-on / Diluição):** vendendo mais ações na Bolsa e reduzindo a participação proporcional dos acionistas atuais.

> 🚫 **Critério do Método MANTFRAI:** No Filtro MFS, evitamos empresas com histórico recente de prejuízo (usamos **5 anos sem prejuízo** como critério educacional do método). **Atenção:** lucro passado **não garante lucro futuro** — o histórico serve para filtrar fragilidades conhecidas, mas exige acompanhamento contínuo dos fundamentos.

---

## 🎯 2. A Tríade da Eficiência: Lucro, Margem e ROE

Para avaliar se uma empresa transforma receitas em retorno de forma saudável, o Filtro MFS observa três indicadores complementares:

### 1. Consistência e Crescimento de Lucros
Não basta um lucro pontual causado pela venda de um imóvel ou evento não recorrente. Buscamos uma trajetória consistente de lucros operacionais ao longo de vários anos — lembrando sempre que **resultados passados não garantem resultados futuros**.

### 2. Margem Líquida (Sempre Comparada Dentro do Mesmo Setor)
A Margem Líquida mede quantos centavos de lucro líquido sobram para cada R$ 1,00 de receita líquida:
$$\text{Margem Líquida} = \frac{\text{Lucro Líquido}}{\text{Receita Líquida}} \times 100$$
- **Regra essencial de leitura:** **Margem só se compara dentro do mesmo setor.** Um supermercado (alto giro, margem naturalmente baixa) e uma empresa de software ou transmissão de energia (margens estruturalmente altas) operam com dinâmicas completamente diferentes. Compare a margem da empresa com seus concorrentes diretos e com seu próprio histórico.

### 3. ROE — Return on Equity (Nunca Analisado Sem a Dívida!)
O ROE mede o retorno gerado sobre o patrimônio líquido dos acionistas:
$$\text{ROE} = \frac{\text{Lucro Líquido}}{\text{Patrimônio Líquido}} \times 100$$
- Um ROE consistentemente saudável indica boa eficiência no uso do capital próprio.
- **Armadilha clássica:** **ROE artificialmente alto pode vir de excesso de endividamento!** Se uma empresa reduz muito o patrimônio líquido e se alavanca em dívidas, o denominador encolhe e o ROE dispara na tela — escondendo alto risco financeiro. Por isso, **olhe sempre o ROE em conjunto com o endividamento** (tema da Aula 4.4).

---

## 📱 3. Aplicação Prática no App MANTFRAI

No **MANTFRAI Enterprise**, você utiliza o **Radar de Ativos** (`/radar`) para agilizar a triagem quantitativa:
1. Acesse o **Radar de Ativos** (`/radar`) e selecione a aba **Ações**.
2. Observe as colunas de **P/L**, **ROE** e **Margem Líquida**, ou aplique os presets do painel lateral (que filtram P/L positivo e pisos de ROE conforme o perfil: **Conservador ≥ 11%**, **Moderado ≥ 10%**, **Agressivo ≥ 8%**).
3. **Verificação complementar do método:** o critério de **5 anos consecutivos sem prejuízo** não é um filtro eliminatório automático no Radar hoje — confira o histórico plurianual de lucros nos relatórios da empresa ou na B3/RI antes de tomar qualquer decisão.

---

## ⚠️ 4. O Erro Fatal do Amador

> 🚫 **O Erro:** Comprar empresas cronicamente deficitárias apostando em uma reviravolta ("turnaround") sem fundamentos — ou olhar um ROE altíssimo isoladamente sem checar se a empresa está afundada em dívidas.
> 
> 🛡️ **A Postura MANTFRAI:** Preferimos negócios com histórico consistente de lucros, margens saudáveis para o seu setor e ROE sustentável com endividamento sob controle — sabendo que acompanhamento periódico é sempre necessário.

---

## 📊 5. Infográfico: O Motor da Eficiência Empresarial

```mermaid
flowchart TD
    Receita["💰 Receita Líquida"] --> Custo["- Custos, Despesas, Juros & Impostos"]
    Custo --> Lucro["🏆 Lucro Líquido Consistente<br/>(Histórico não garante futuro)"]
    
    Lucro -->|Distribuição| Div["Proventos ao Acionista<br/>(Dividendos & JCP) 💵"]
    Lucro -->|Retenção| Reinvest["Reinvestimento com ROE Saudável<br/>(Sempre conferido com Dívida) 📈"]
    
    Div --> MotorRDM["Reinvestimento pelo Motor RDM (/onde-aportar)"]
    Reinvest --> Receita
```

---

## 🎙️ 6. Prompt para Áudio no Google NotebookLM

> **Como gerar o podcast desta aula:**
> 1. Copie o texto desta aula.
> 2. Cole como nova fonte em [notebooklm.google.com](https://notebooklm.google.com/).
> 3. No campo de personalização do *Audio Overview*, cole a instrução abaixo e clique em **Generate**:
> 
> *"Produzam uma aula técnica e acessível sobre lucro consistente, margem líquida e ROE. Usem a máxima 'faturamento é vaidade, lucro é sanidade' deixando claro que lucro passado não garante lucro futuro. Expliquem por que margem líquida só faz sentido comparada dentro do mesmo setor (ex: supermercado vs software) e alertem sobre a armadilha do ROE alto inflado por endividamento — reforçando que ROE deve ser analisado sempre junto com a dívida. Concluam mostrando o que o Radar de Ativos do MANTFRAI filtra hoje (P/L positivo e ROE por preset) e o que o investidor confere complementarmente (histórico de 5 anos de lucros)."*
