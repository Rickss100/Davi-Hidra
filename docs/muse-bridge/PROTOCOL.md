# Protocolo Oficial de Comunicação Inter-Agentes — MANTFRAI (`Antigravity ↔ Meta MUSE`)

Esta pasta (`docs/muse-bridge/`) é a **sala de comando compartilhada via GitHub (`Rickss100/Davi-Hidra`, branch `main`)** entre:
- **Antigravity (Engenharia & Governança do App MANTFRAI — skill `mantfrai-muse-bridge`)**: dono do código-fonte (`src/`), banco PostgreSQL, testes automatizados e deploy em `mantfrai.com.br`.
- **Meta MUSE (Produção Editorial, Vídeos das Aulas & Marketing `@mantfrainvest`)**: responsável por revisar roteiros das 35 aulas, produzir os vídeos com o mascote Davi, publicar e acompanhar métricas/dúvidas do Instagram `@mantfrainvest`.

---

## 1. Estrutura da Pasta Compartilhada

| Caminho | Dono da Escrita | Finalidade |
| :--- | :--- | :--- |
| `docs/muse-bridge/PROTOCOL.md` | Antigravity | Regras fixas de convivência, formato e segurança. |
| `docs/muse-bridge/video-registry.json` | Antigravity (leitura por ambos) | Mapa oficial das 35 aulas (`mod-1-aula-1` até `mod-9-aula-5`), status editorial e links dos vídeos (`videoUrl` e `instagramReelUrl`). |
| `docs/muse-bridge/inbox-from-muse/` | **Meta MUSE** (ou Ricardo Arthur) | Relatórios enviados pelo MUSE com: (1) correções sugeridas em `src/data/academy/curriculum.ts` **antes de gravar o vídeo**, (2) links de vídeos já publicados no `@mantfrainvest` / YouTube e (3) relatório de desempenho/comentários do Instagram. |
| `docs/muse-bridge/outbox-to-muse/` | **Antigravity** | Respostas oficiais informando quais correções foram aplicadas em `curriculum.ts` (liberando a aula para produção de vídeo), quais vídeos já entraram no app e decisões técnicas/CVM. |

---

## 2. Fluxo de Trabalho Sem Retrabalho (4 Passos)

1. **Revisão Pré-Vídeo (MUSE):** Antes de produzir o vídeo da Aula `X.Y`, o MUSE lê o texto oficial em `src/data/academy/curriculum.ts` e o status em `docs/muse-bridge/video-registry.json`.
2. **Relatório no Inbox (MUSE):** O MUSE grava um arquivo `docs/muse-bridge/inbox-from-muse/YYYY-MM-DD-relatorio-muse.md` (seguindo `TEMPLATE-RELATORIO-MUSE.md`) listando:
   - Ajustes sugeridos no texto da aula (números, clareza, alinhamento com o app atual);
   - Links dos Reels/Vídeos já publicados (`Aula X.Y -> URL`);
   - Insights e perguntas recorrentes dos seguidores no Instagram `@mantfrainvest`.
   *(Se o MUSE tiver apenas acesso de leitura ao GitHub, ele gera exatamente o conteúdo do arquivo Markdown e entrega ao Ricardo Arthur para colar no Antigravity ou salvar na pasta.)*
3. **Triagem, Correção & Deploy (Antigravity):** O agente `mantfrai-muse-bridge` lê o relatório, valida compliance **CVM (Res. 19/20)**, aplica as correções aprovadas em `src/data/academy/curriculum.ts`, vincula os links em `video-registry.json`, roda `tsc --noEmit` + `vitest run` e faz `git push origin main`.
4. **Sinal Verde no Outbox (Antigravity):** O Antigravity grava `docs/muse-bridge/outbox-to-muse/YYYY-MM-DD-sync.md` confirmando `editorialStatus: "aprovada_para_video"` ou `"video_publicado"`. O MUSE lê o outbox e segue para a gravação da próxima aula com 100% de fidelidade ao app.

---

## 3. Regras Inegociáveis de Segurança & Compliance (CVM / LGPD)
- **Zero Credenciais no Git:** Nunca colocar senhas do Instagram, tokens da Meta, cookies ou chaves de API em nenhum arquivo desta pasta.
- **Zero `.mp4` Pesados no Git:** Os vídeos ficam hospedados no **YouTube (Não Listado ou Público)** e/ou **Instagram `@mantfrainvest`** (ou CDN externa). No repositório trafegam apenas **links URL**.
- **Blindagem CVM (Resoluções 19 e 20):** Tanto as aulas quanto os vídeos devem manter caráter **100% educativo e metodológico** — nunca prometer rentabilidade garantida nem emitir recomendação individualizada de compra/venda de ativos.
