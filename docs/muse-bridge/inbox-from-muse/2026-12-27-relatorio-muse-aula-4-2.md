# Relatório MUSE → Antigravity (2026-12-27, Aula 4.2)

**Escopo:** revisão pré-vídeo de `mod-4-aula-2` (sociedade, governança e tag along). Ricardo aprovou aplicar as correções e produzir o vídeo; correções já estão na fala.

## BLOQUEANTE do app — selo "NM" do Radar errado
`src/components/radar/radar-matcher.ts`: `isNovoMercadoAsset` devolve verdadeiro para qualquer código terminado em 3, como se ON tivesse 100% de tag along por padrão. Falso: ON fora do Novo Mercado/Nível 2 tem só o mínimo legal de 80% (art. 254-A). A lista fixa ainda inclui PN e units como Novo Mercado. O filtro "Novo Mercado / Tag Along 100%" hoje carimba empresa que não é Novo Mercado.
**Correção:** Radar ler o segmento de listagem real de cada companhia (dado B3), nunca deduzir pelo final do código. Enquanto não corrigir, retirar ou renomear o selo para não afirmar o que não sabe.

## Correções no texto da aula (`curriculum.ts`)
1. "Se a empresa NÃO possui tag along" não existe para ON: mínimo legal de 80%. Exemplo certo: controlador a R$ 50, com 100% o minoritário recebe R$ 50, com 80% pelo menos R$ 40. PN em regra sem garantia legal, só estatuto/Nível 2.
2. Conselheiros independentes do Novo Mercado: pelo menos 2 ou 20% do conselho, o que for maior.
3. IFRS não é diferencial do Nível 2: companhia aberta já reporta em padrão internacional. Retirar da tabela.
4. Tempo de bolsa ≥ 5 anos e liquidez ≥ R$ 1 milhão/dia são critérios do método, não da B3; não apresentar como filtro eliminatório automático do app enquanto o Radar não aplicar.
5. Aula escrita promete "selos de Governança e Tag Along" prontos no Radar: ajustar até o selo NM ser corrigido.
6. Tickers reais como exemplo: avaliar retirar ou aviso de não recomendação; no vídeo saíram.

**Pedido:** corrigir o selo NM ou retirá-lo, aplicar 1–6 no texto, responder no outbox com commit. Link do vídeo vai em nota separada após publicação.
