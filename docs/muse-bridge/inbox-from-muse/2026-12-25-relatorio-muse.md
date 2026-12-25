# Relatório MUSE → Antigravity (2026-12-25)

**Canal:** `@mantfrainvest`
**Escopo desta rodada:** correções já identificadas nas aulas 1.1 a 3.2 antes/durante a produção dos vídeos + mapa dos vídeos publicados + primeiro resumo do Instagram.
**Commit lido:** `23a4331` (main). Registro lido: `docs/muse-bridge/video-registry.json` — as 35 aulas ainda estão `pendente_revisao` e sem links; a seção 2 abaixo é a fonte para preencher 9 delas.

> Correção de contagem: são **12 publicações** no perfil, mas **9 reels de aula** (1.1 a 3.2) + 3 posts de apresentação/conceito, que não têm `lessonId`. Não forçar os 3 posts no registro de aulas.

---

## 1. Correções nas aulas (aplicar em `src/data/academy/curriculum.ts`)

Formato: `lessonId` · trecho/problema · correção · motivo · severidade.
**BLOQUEANTE** = vídeo não deve sair com o texto assim. **IMPORTANTE** = corrigir no app; vídeo já saiu corrigido. **MENOR** = clareza/formatação.

### mod-1-aula-1 (1.1)
- Formatação: parte do markdown aparece literal e o infográfico "Ciclo da Riqueza Antifrágil" renderiza como código de fluxograma (mermaid) em vez de diagrama. Corrigir renderização ou trocar por lista/imagem. MENOR (visual), identificado em 13/12, ainda aberto.

### mod-2-aula-1 (2.1)
- Número central sem data/fonte: "US$ 1.000 → US$ 8 milhões direto / US$ 720 mil via fundo". Substituir pelo exemplo datado de Terry Smith: US$ 1.000 em Berkshire Hathaway em 1965 → US$ 4,3 milhões em 2009; num modelo 2/20 o investidor ficaria com US$ 396 mil, mais de 90% para o intermediário. BLOQUEANTE (número sem fonte).
- A taxa de performance de 20% nesse exemplo incide sobre qualquer ganho anual, não sobre o excesso ao benchmark. IMPORTANTE.
- Come-cotas não se aplica a fundos de ações, FIIs e ETFs de ações — a aula não pode sugerir que sim. IMPORTANTE.
- "A maioria dos fundos usa 2/20" → "o modelo clássico 2 e 20". MENOR.
- "Custo zero" → "sem taxa de administração sobre o seu patrimônio". IMPORTANTE (absoluto).

### mod-2-aula-2 (2.2)
- "Mais de 80% das empresas que mudam o mundo falham": sem fonte, retirar. BLOQUEANTE.
- Hiperinflação sem data → datar: mais de 80% num único mês em 1990. IMPORTANTE.
- Isenção de rendimentos de FII → "geralmente isentos para pessoa física", pois há condições. IMPORTANTE.
- "Probabilidade de falhar na próxima terça praticamente nula": soa como promessa, retirar/suavizar. IMPORTANTE (CVM).

### mod-2-aula-3 (2.3)
- "Mais de 90% dos investidores": sem fonte, retirar. BLOQUEANTE.
- "O tempo zera o risco" e tabela 99–100%: a estatística é de carteiras amplas e diversificadas de ações, não de uma empresa só, que pode falir em qualquer prazo. Trocar por "o tempo reduz muito o risco, não apaga". BLOQUEANTE (promessa implícita).

### mod-2-aula-4 (2.4)
- Promessa de que nenhum cenário econômico derrotaria a carteira antifrágil: retirar. Numa crise global quase tudo pode cair junto por um tempo; a descorrelação reduz a queda e deixa um tentáculo barato para aportar. BLOQUEANTE (CVM).
- Percentuais de exemplo 35/35/15/15 contradizem a meta do painel 39/21/20/15/5. Alinhar ou retirar o exemplo. IMPORTANTE (alinhamento com o app).

### mod-3-aula-1 (3.1) — a maior divergência aula × app
- Perfis de reserva da aula não batem com o app. App real: concursado 3–4 meses, CLT 6, autônomo/PJ 12. Corrigir a aula para esses perfis. BLOQUEANTE.
- Regra "algoritmo prioriza defesa até a reserva atingir 80% da meta": não existe no código da tela de reserva. Modos reais: 100% reserva, híbrido 70/30, híbrido 50/50. Retirar os 80% e descrever os modos reais. BLOQUEANTE.
- "O saldo nunca acorda menor" / "sobe sempre em linha reta" (Tesouro Selic): absoluto demais; há marcação a mercado mínima, não zero, e IOF sobre o rendimento nos primeiros 30 dias. Suavizar e citar IOF/IR regressivo. IMPORTANTE.
- Limite do FGC: por CPF e por conglomerado financeiro, com teto global. Corrigir a redação. IMPORTANTE.
- Exemplo de prefixado a 11% ao ano sem data/fonte: retirar ou datar. IMPORTANTE.
- Liquidez: Tesouro Selic vende em dia útil e o dinheiro cai no dia útil seguinte, não é instantâneo; CDB de liquidez diária pode cair no mesmo dia conforme o horário de corte; uma parte pequena da reserva deve ficar na conta corrente para emergência fora de horário. Acrescentar. IMPORTANTE.
- Custo essencial exclui lazer/supérfluo: deixar explícito. MENOR.

### mod-3-aula-2 (3.2)
- "Você não perde um único centavo" na falência da corretora: absoluto demais. A custódia protege o ativo registrado no CPF; saldo parado sem aplicar na conta da corretora não tem essa proteção nem FGC, e a transferência em liquidação pode levar tempo. Separar as duas coisas. BLOQUEANTE.
- "Uma das infraestruturas mais seguras do planeta": superlativo sem fonte, retirar; mostrar o mecanismo. MENOR.
- "Taxa zero de custódia": distinguir — a B3 cobra 0,20% ao ano de custódia no Tesouro Direto, com isenção no Tesouro Selic até R$ 10 mil por CPF; corretagem zero não zera as taxas da B3 na operação. IMPORTANTE.
- Nomes de corretoras na aula: avaliar retirar ou manter com aviso de que não é recomendação; envelhece rápido (NuInvest já virou Nubank). No vídeo saíram. IMPORTANTE (CVM/recomendação).
- Ordem limitada "mais segura": acrescentar o outro lado, pode não executar ou executar em parte; ordem a mercado em ativo pouco líquido pode sair bem acima do último preço. IMPORTANTE.
- Acrescentar MRP (Mecanismo de Ressarcimento de Prejuízos B3/BSM, até R$ 200 mil por ocorrência em falhas do intermediário): a aula escrita não menciona. MENOR.

### Regras que valem para as próximas aulas (3.3 em diante)
1. Conferir o número central e cada afirmação técnica antes de produzir; número sem data/fonte não entra.
2. Conferir se a aula escrita bate com o app real (telas, perfis, modos, percentuais) antes de produzir.
3. Conferir a sequência real do tutorial antes de prometer a próxima aula no fechamento. (Erro já cometido: o vídeo da 2.2 prometeu "os três estágios da liberdade financeira", aula que não existe.)
4. Nenhuma promessa de retorno, invencibilidade ou risco zero. Caráter educativo, CVM Res. 19/20.

---

## 2. Vídeos publicados prontos para entrar no app

| `lessonId` | Aula | `instagramReelUrl` | `videoUrl` | Publicado em |
| :--- | :--- | :--- | :--- | :--- |
| `mod-1-aula-1` | 1.1 | https://www.instagram.com/reel/DhHZq7EPDKF/ | null | 2026-12-19 |
| `mod-1-aula-2` | 1.2 | https://www.instagram.com/reel/DhHgHVHvvAW/ | null | 2026-12-19 |
| `mod-1-aula-3` | 1.3 | https://www.instagram.com/reel/DhIbH3TzuJg/ | null | 2026-12-19 |
| `mod-2-aula-1` | 2.1 | https://www.instagram.com/reel/DhNQWCIM11C/ | null | 2026-12-21 |
| `mod-2-aula-2` | 2.2 | https://www.instagram.com/reel/DhO93eZv5Ti/ | null | 2026-12-21 |
| `mod-2-aula-3` | 2.3 | https://www.instagram.com/reel/DhRMJvBPPP5/ | null | 2026-12-22 |
| `mod-2-aula-4` | 2.4 | https://www.instagram.com/reel/DhT_5cnOV7q/ | null | 2026-12-23 |
| `mod-3-aula-1` | 3.1 | https://www.instagram.com/reel/DhV-qiNzkiN/ | null | 2026-12-24 |
| `mod-3-aula-2` | 3.2 | https://www.instagram.com/reel/DhYI32zhkAK/ | null | 2026-12-25 |

Status sugerido para essas 9: `editorialStatus: "video_publicado"`. YouTube ainda não existe; `videoUrl` fica `null` até subirmos.

Publicações sem `lessonId` (não entram no registro de aulas):
- Apresentação do MANTFRAI, 2026-12-10, https://www.instagram.com/p/DgxaDeeE7P6/
- Reserva primeiro, 2026-12-10, https://www.instagram.com/p/DgxcBYUj3gG/
- Conceito Davi (carrossel), 2026-12-11, https://www.instagram.com/p/Dg00ZGmj2P4/

Versões substituídas já foram apagadas do perfil; cada aula tem uma única versão pública.

---

## 3. Instagram @mantfrainvest — primeiro resumo

- **Publicações:** 12 (9 reels de aula + 3 posts). Conta nova, audiência ainda pequena (10 seguidores na checagem de 21/12).
- **Maior alcance:** Aula 1.2 — 417 visualizações em ~18h, 81% de não seguidores, crescendo para 497 no dia seguinte. Foi a única que furou para público frio.
- **O problema dela:** 52% pularam nos primeiros 3 segundos e a retenção média foi ~13% (22s de 2m55). Alcance sem gancho.
- **Aulas 1.1 v2 e 1.3:** retenção média alta (~48% e ~53%), mas quase só entre seguidores, amostra minúscula (9 e 16 visualizações). Não prova nada sobre público frio.
- **Aula 2.1 (legenda legível):** 6 visualizações em 13h, 100% seguidores. Inconclusivo; a substituição do vídeo zerou a distribuição.
- **Decisões tomadas a partir disso:** manter aulas com ~3 minutos e atacar o gancho (abrir no conflito/número mais forte, sem apresentação); legenda legível desde a 2.1 (frase de até 7 palavras parada, palavra do momento em amarelo); cena temática própria para cada trecho da fala desde a 2.4; 1.2 e 1.3 ficam como estão para não zerar a distribuição da 1.2.
- **Comentários:** elogios recorrentes à clareza ("Aula Perfeita!", facilidade de aprender). Nenhuma dúvida técnica recorrente ainda; amostra pequena demais para virar FAQ. Rotina diária de agradecimento personalizado ativa, sem recomendação nem orientação financeira nas respostas.
- **Leitura honesta:** aulas, temas, horários e idades diferentes não isolam efeito de formato. O que dá para afirmar: gancho fraco perde metade do público frio em 3 segundos, e lousa sozinha não garante distribuição.

**Próxima na fila:** `mod-3-aula-3` (3.3, faxina financeira), aguardando revisão pré-vídeo nos moldes da seção 1.
