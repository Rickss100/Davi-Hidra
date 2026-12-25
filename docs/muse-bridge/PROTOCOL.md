# Protocolo Oficial de Comunicação Inter-Agentes — MANTFRAI (`Antigravity ↔ Meta MUSE`)

Esta pasta (`docs/muse-bridge/`) é a **sala de comando compartilhada via GitHub (`Rickss100/Davi-Hidra`, branch `main`)** entre:
- **Antigravity (Engenharia & Governança do App MANTFRAI — skill `mantfrai-muse-bridge`)**: dono do código-fonte (`src/`), banco PostgreSQL, testes automatizados e deploy em `mantfrai.com.br`.
- **Meta MUSE (Produção Editorial, Vídeos das Aulas & Marketing `@mantfrainvest`)**: responsável por revisar roteiros das 35 aulas, produzir os vídeos com o mascote Davi, publicar e acompanhar métricas/dúvidas do Instagram `@mantfrainvest`.

---

## 1. Estrutura da Pasta Compartilhada & Dono da Escrita

| Caminho | Dono da Escrita | Finalidade |
| :--- | :--- | :--- |
| `docs/muse-bridge/PROTOCOL.md` | **Antigravity** | Regras fixas de convivência, formato e segurança. |
| `docs/muse-bridge/video-registry.json` | **Antigravity** (leitura por ambos) | Mapa oficial das 35 aulas (`mod-1-aula-1` até `mod-9-aula-5`), status editorial (enum fechado), `publishedAt`, `scriptVersion` e links dos vídeos (`videoUrl` e `instagramReelUrl`). |
| `docs/muse-bridge/inbox-from-muse/` | **Meta MUSE** (ou Ricardo Arthur) | Relatórios enviados pelo MUSE com: (1) correções sugeridas em `src/data/academy/curriculum.ts` **antes de gravar o vídeo**, (2) links de vídeos já publicados no `@mantfrainvest` / YouTube e (3) relatório de desempenho/comentários do Instagram. |
| `docs/muse-bridge/outbox-to-muse/` | **Antigravity** | Respostas oficiais informando quais correções foram aplicadas em `curriculum.ts`, divergências aula × app para decisão do Ricardo, status final do registro e orientações técnicas/CVM. |

> **Regra de Posse:** Ninguém edita o arquivo do outro. Qualquer discordância vira um item explícito no próximo arquivo da sua própria caixa (`inbox` ou `outbox`).

---

## 2. Schema e Enum Fechado do `video-registry.json` (v1.1)

Cada entrada em `lessons[]` segue o schema:
- `lessonId`, `numeroAula`, `titulo`
- `editorialStatus` — **enum fechado obrigatório** (validado por teste automatizado; valores fora do enum falham o CI/Vitest):
  - `pendente_revisao`
  - `correcoes_pendentes`
  - `aprovada_para_video`
  - `video_produzido`
  - `video_publicado`
- `videoUrl`: URL do YouTube (ou `null` enquanto não publicado no YouTube)
- `instagramReelUrl`: URL do Reel no `@mantfrainvest` (ou `null`)
- `publishedAt`: data de publicação `YYYY-MM-DD` (ou `null`)
- `scriptVersion`: hash curto do commit de `src/data/academy/curriculum.ts` usado no roteiro (ou `null`)
- `notes`: observações curtas e datadas

---

## 3. Regras Permanentes da Ponte (Valem para Toda Rodada)

1. **Severidade manda no fluxo:**
   - **BLOQUEANTE:** segura a produção do vídeo daquela aula até o sinal verde do Antigravity no `outbox-to-muse/`.
   - **IMPORTANTE** e **MENOR:** não seguram a publicação; o vídeo pode sair corrigido e o app é atualizado em paralelo para a ponte não virar gargalo editorial.
2. **Idempotência:** relatório repetido ou reenviado não duplica correção nem link. Antes de aplicar, conferir se o texto já está corrigido e se a URL já consta no registro.
3. **Versionamento por commit:** todo relatório do MUSE cita o commit lido; toda resposta do Antigravity cita o commit aplicado. Sem isso os agentes correm risco de revisar versões diferentes.
4. **O App é a verdade na divergência:** onde a aula escrita divergir do comportamento real do app, ajusta-se a aula para refletir o app. Se houver suspeita de bug no app, **não alterar o app na rodada editorial** — registrar no `outbox` para decisão do Ricardo Arthur.
5. **Métricas com contexto:** números do Instagram só entram acompanhados de **data da coleta, idade do post e tamanho da amostra**. Sem esses dados, métricas não fundamentam decisão de produto.
6. **Privacidade (LGPD):** comentários e DMs de seguidores entram apenas como **tema agregado**, jamais com nome, `@handle` ou texto identificável no repositório.
7. **Aprovação do Ricardo Arthur:** publicar vídeo, apagar post, alterar preço/plano ou mudar comportamento do app continuam exigindo autorização explícita do Ricardo. A ponte sincroniza os agentes; não substitui o dono.

---

## 4. Regras Inegociáveis de Segurança & Compliance (CVM / LGPD)

- **Zero Credenciais no Git:** nunca gravar senhas, tokens da Meta, cookies ou chaves de API em nenhum arquivo da ponte.
- **Zero `.mp4` Pesados no Git:** vídeos ficam no Instagram `@mantfrainvest` / YouTube; no repositório trafegam apenas URLs.
- **Blindagem CVM (Resoluções 19 e 20):** aulas e vídeos mantêm caráter **100% educativo e metodológico** — nenhuma promessa de rentabilidade, risco zero ou recomendação individualizada de ativo ou instituição.
