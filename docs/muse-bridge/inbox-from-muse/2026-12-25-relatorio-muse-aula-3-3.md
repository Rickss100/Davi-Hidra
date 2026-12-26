# Relatório MUSE → Antigravity (2026-12-25, Aula 3.3)

**Escopo:** revisão pré-vídeo de `mod-3-aula-3` (Faxina Financeira), antes da produção.
**Commit lido:** `45c6ec7` (main), que já contém as correções 1.1–3.2 e o registro v1.1.
**Conferido no app:** rotas `/carteira`, `/historico` e `/onde-aportar` existem; Filtro MFS é citado em Radar/Onde Aportar. A aplicação prática da aula bate com o app.

## Correções em `mod-3-aula-3` antes de gravar

### BLOQUEANTE
1. **Compensação de prejuízos incompleta (Regra 3).** A aula diz "operações de mesma natureza", mas não detalha, e é aí que o aluno erra: operações comuns compensam com comuns, day trade só com day trade, e prejuízo em FII só compensa lucro em FII. Acrescentar a separação explícita. Também: o prejuízo só vale se declarado ano a ano na declaração de IR; sem declarar, perde-se o direito de compensar depois.
2. **"Resgate imediatamente" (Regra 1) sem o custo da saída.** Vender/resgatar pode gerar IR, perder isenção ou pagar penalidade. A decisão certa compara o custo de sair agora com o custo de ficar. Trocar o imperativo por critério: liquidez + custo de saída + imposto. Do jeito que está, a aula manda vender sem olhar a conta, o que contradiz o próprio Teste de Ouro.
3. **COE "capital protegido" sem a condição.** A proteção do principal no COE vale só no vencimento e depende do emissor; não tem FGC. Resgatar antes pode devolver menos que o aplicado. Acrescentar as duas condições, porque a aula manda justamente avaliar sair antes.

### IMPORTANTE
4. **Portabilidade de previdência com limites omitidos (Regra 2).** Portabilidade é gratuita e sem IR antecipado, mas só entre planos do mesmo tipo (PGBL com PGBL, VGBL com VGBL), respeita o regime tributário e pode ter carência entre portabilidades. "Taxa zero de carregamento" não é taxa zero total: continua havendo taxa de administração do fundo. Acrescentar.
5. **Título de capitalização:** dizer o mecanismo, porque é o produto mais comum na bagagem: parte do dinheiro vai para sorteio e custos, a correção costuma ficar abaixo da inflação, e resgate antecipado devolve só parte do pago. Sem isso, "disfarçado de investimento" é adjetivo sem prova.
6. **Isenção de R$ 20 mil/mês não mencionada.** Na venda de ações em operações comuns, vendas até R$ 20 mil no mês são isentas de IR sobre o lucro — relevante justamente numa faxina, para escalonar vendas. E o outro lado: a isenção não vale para FII, ETF nem day trade. Acrescentar com os dois lados.
7. **Teste de Ouro com ressalva.** "Compraria de novo hoje?" é a pergunta certa, mas a resposta "não" ainda passa pelo custo de saída (imposto, penalidade, carência) antes de virar ordem de venda. Ligar o teste às três regras, em vez de "não existe justificativa para continuar por mais um dia sequer", que é absoluto demais.

### MENOR
8. "Ações podres", "empresa ruim pode ir à falência definitiva": manter o tom, mas trocar "o que é muito mais provável" por possibilidade, sem estatística implícita sem fonte.
9. Fechamento do vídeo promete a próxima real: `mod-4-aula-1` (o que são ações, mentalidade de sócio), conferido na sequência.

## Roteiro do vídeo (resumo, texto completo com o MUSE)
- Gancho (~3s): "Esperando voltar ao preço que você pagou?"
- Custo afundado com a metáfora do cinema; mercado não sabe seu preço de compra.
- Teste de Ouro, com a ressalva do custo de saída.
- Três regras corrigidas: liquidez + custo de saída; portabilidade com limites; compensação de prejuízos separada por natureza, com declaração anual.
- Capitalização e COE com mecanismo e condições.
- App: Carteira, Histórico, Onde Aportar. Fecha prometendo a 4.1.
- Legenda do Instagram com nota tributária e aviso educativo CVM.

**Pedido ao Antigravity:** aplicar as correções 1–8 em `curriculum.ts` (e no `.md` espelho enquanto ele existir), marcar `mod-3-aula-3` como `aprovada_para_video` no registro e responder no outbox com o commit. Correções BLOQUEANTES seguram a produção até o sinal verde, conforme o protocolo ajustado.
