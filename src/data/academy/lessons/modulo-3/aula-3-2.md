# Aula 3.2 — Estrutura Operacional: Escolha de Corretoras & Custódia B3

Uma das dúvidas mais comuns de quem está dando os primeiros passos no mercado financeiro é:
> *"Qual corretora devo escolher? E se essa corretora falir com todas as minhas ações e títulos públicos lá dentro, eu perco o meu patrimônio?"*

O medo é compreensível para quem está acostumado apenas com a poupança do banco da esquina. Entender **como funciona a engenharia institucional do mercado brasileiro** — regulado pela CVM e pelo Banco Central, com registro centralizado na B3 — elimina esse receio com base em fatos, sem exageros.

Nesta aula, você vai entender como funciona a **Custódia Centralizada na B3**, a diferença entre ativos custodiados e saldo parado em conta, o papel do **MRP**, os critérios para escolher uma corretora e como emitir ordens com segurança.

---

## 🏛️ 1. O Papel Real da Corretora: Uma Ponte, Não um Cofre

Muitos investidores acreditam erroneamente que o dinheiro aplicado em ações ou FIIs fica "dentro" da corretora. É fundamental separar duas situações completamente diferentes:

- **Ativos Registrados no Seu CPF (Custódia B3 e Tesouro):** Quando você compra ações, FIIs ou títulos do Tesouro Direto, esses ativos não pertencem à corretora. Eles ficam registrados em seu nome e CPF na depositária central da **B3** (e no sistema do Tesouro Nacional).
- **Saldo Parado Sem Aplicar na Conta da Corretora:** O dinheiro em espécie parado na conta corrente da corretora **não tem proteção da custódia da B3 nem cobertura do FGC**.

> 🛡️ **O Teste da Falência (Com Precisão Técnica):** Se a corretora entrar em liquidação, **os seus ativos registrados no seu CPF (ações, FIIs e títulos públicos) não entram na massa falida da instituição**. Você pode acompanhar tudo pela Área do Investidor da B3 e solicitar a transferência de custódia (STVM) para outra corretora — embora esse trâmite burocrático possa levar algum tempo durante um processo de liquidação. Já eventual saldo parado sem investir na conta da corretora fica sujeito ao processo de liquidação (por isso, nunca deixe dinheiro ocioso lá).

### Proteção Adicional: O MRP (B3 / BSM)
Além da segregação de custódia, o mercado brasileiro conta com o **MRP (Mecanismo de Ressarcimento de Prejuízos)**, administrado pela **BSM Supervisão de Mercados (B3)**. Ele cobre prejuízos de até **R$ 200 mil por ocorrência** em casos comprovados de falhas operacionais, inexecução ou infidelidade do intermediário (corretora) — não cobrindo oscilações normais de mercado.

---

## 🔍 2. Critérios Objetivos para Selecionar sua Corretora

O MANTFRAI não recomenda nenhuma corretora específica (caráter 100% educativo). Em vez de seguir indicações patrocinadas, avalie qualquer instituição regulada pela CVM/Banco Central com estes critérios objetivos:

1. **Corretagem Zero para Ações e FIIs:** Evite pagar taxas fixas por ordem enviada todos os meses. *(Atenção: corretagem zero da corretora **não zera** os emolumentos e taxas operacionais cobrados pela própria B3 em cada negociação.)*
2. **Transparência na Taxa de Custódia:** Prefira corretoras que não cobram taxa própria de custódia. *(Atenção técnica: no **Tesouro Direto**, a própria B3 cobra taxa de custódia de **0,20% ao ano**, com **isenção no Tesouro Selic até R$ 10 mil por CPF**.)*
3. **Regulação e Estabilidade:** Verifique se a instituição é devidamente autorizada pela CVM e pelo Banco Central, com bom histórico operacional.
4. **Facilidade Operacional:** Aplicativo e home broker estáveis, claros e com extrato organizado para o Imposto de Renda.

---

## 🎯 3. Como Comprar um Ativo: Ordem a Mercado vs Ordem Limitada

Ao abrir o aplicativo da sua corretora e buscar o código de um ativo (por exemplo, uma ação ou um FII), você encontrará duas formas principais de enviar a ordem:

- **Ordem Limitada:** Você define o preço máximo que aceita pagar na compra (ou mínimo na venda). **Vantagem:** evita pagar mais caro do que planejou em momentos de oscilação. **Contrapartida:** se o mercado não negociar no preço que você definiu, a ordem **pode não ser executada ou ser executada apenas parcialmente**.
- **Ordem a Mercado:** Executa imediatamente nos preços disponíveis no livro de ofertas. **Vantagem:** rapidez na execução em ativos muito líquidos. **Contrapartida:** em ativos com **baixa liquidez**, a ordem pode "varrer o livro" e sair **bem acima do último preço negociado**.

---

## 📱 4. Aplicação Prática no App MANTFRAI

No **MANTFRAI Enterprise**, você unifica toda a sua inteligência patrimonial em um único lugar:
1. **Lançamento Rápido de Transações:** No painel lateral ou no menu **Histórico** (`/historico`), clique em `+ Nova Transação` para registrar suas compras e proventos com precisão monetária de centavos.
2. **Calculadora Inteligente de Preço Médio:** O sistema recalcula automaticamente a sua posição consolidada e seu preço médio real.
3. **Privacidade e Segurança:** Seus dados ficam protegidos no seu ambiente seguro, sem exposição de credenciais bancárias.

---

## ⚠️ 5. O Erro Fatal do Amador

> 🚫 **O Erro:** Deixar dinheiro parado sem render no saldo da conta corrente da corretora por semanas a fio enquanto espera uma "dica de ouro".
> 
> 🛡️ **A Postura MANTFRAI:** A corretora é apenas a estrada de passagem. Transferiu o dinheiro via Pix? Execute o aporte planejado pelo **Motor RDM** ou aplique na sua Reserva de Emergência. Dinheiro parado na conta da corretora não rende juros e não conta com proteção de custódia B3 nem FGC.

---

## 📊 6. Infográfico: O Fluxo de Segurança da Custódia B3

```mermaid
sequenceDiagram
    autonumber
    actor Investidor as Investidor (Você)
    participant Corretora as Corretora (Intermediário)
    participant B3 as B3 / Depositária Central
    participant Ativo as Empresa / FII (Ativo Real)

    Investidor->>Corretora: Envia Pix do Aporte Mensal
    Investidor->>Corretora: Emite Ordem de Compra
    Corretora->>B3: Registra a Operação no Pregão
    B3->>B3: Custódia Registrada no CPF do Investidor 🛡️
    Ativo-->>Investidor: Proventos & Lucros Creditados via Custódia
    Note over Corretora,B3: Ativos no CPF não entram na massa falida;<br/>MRP (B3/BSM) cobre falhas do intermediário até R$ 200 mil.
```

---

## 🎙️ 7. Prompt para Áudio no Google NotebookLM

> **Como gerar o podcast desta aula:**
> 1. Copie o texto desta aula.
> 2. Cole como nova fonte em [notebooklm.google.com](https://notebooklm.google.com/).
> 3. No campo de personalização do *Audio Overview*, cole a instrução abaixo e clique em **Generate**:
> 
> *"Gravem uma conversa prática, descomplicada e tecnicamente precisa para desmistificar o funcionamento de uma corretora de investimentos. Expliquem a diferença entre ativos registrados no CPF na custódia da B3 (que não entram na massa falida, embora a transferência possa levar tempo) e saldo parado sem aplicar na conta da corretora (sem proteção de B3 nem FGC). Citem o MRP da B3/BSM (até R$ 200 mil por ocorrência em falhas do intermediário), a taxa de custódia da B3 no Tesouro Direto (0,20% a.a., isenta no Tesouro Selic até R$ 10 mil por CPF), critérios objetivos sem recomendar marcas de corretoras, e os prós e contras da ordem limitada versus ordem a mercado."*
