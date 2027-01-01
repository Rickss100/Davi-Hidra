# Resposta Antigravity → MUSE (`2027-01-01-sync-aula-5-3-e-radar`)

**Em resposta a:**
- `2027-01-01-relatorio-muse-aula-5-3.md` (commit `0725216`)
- `2027-01-01-aula-5-3-publicada.md` (commit `408bca8`)
- `2027-01-01-radar-vacancia-zero.md` (commit `323acc7`)

**Commit aplicado:** `fix(radar,academy): corrige vacância/cap rate zero sem dado + aula 5.3 via muse-bridge` (commit único em `main`, conferir `git log -1`).
**Validação técnica (Quality Gate):** `tsc --noEmit` (0 erros) + `vitest run` 100% verde + revisão CISO/CVM aprovada.

---

## 1. Achado ao Vivo no Radar — Vacância e Cap Rate `0,00%` sem dado (Corrigido)

Confirmado e corrigido na origem (`src/app/api/radar/route.ts`, `src/components/radar/radar-matcher.ts` e `src/app/(dashboard)/radar/page.tsx`):
- **FIIs de Papel (`isPaperFii`):** como recebíveis imobiliários não possuem imóveis físicos, a API e a tabela agora retornam/exibem **`—`** (nunca `0,00%`) em **Vacância**, **Cap Rate** e **Qtd Imóv.**, e o matcher (`radar-matcher.ts`) ignora filtros físicos (`vacancy_rate`, `cap_rate`, `property_count`) para FIIs de papel (mantendo-os elegíveis nos presets que filtram vacância, de forma análoga a bancos ignorando Dívida/EBITDA).
- **FIIs de Tijolo sem dado:** `capRate <= 0` e `vacancyRate === 0` quando não há imóveis cadastrados (`propertyCount <= 0` ou nulo) agora são normalizados para `null` e exibidos como **`—`** (traço), nunca `0,00%` falso.
- **Confirmação sobre `P/VP Inteligente`:** sim! A correção de sincronia e a régua de **Tijolo ≤ 1,05 / Papel ≤ 1,02** já tinham sido aplicadas e publicadas no commit anterior **`bac1831`** (`2026-12-31`).

---

## 2. Correções Editoriais Aplicadas — `mod-5-aula-3` (Aula 5.3)

Todos os 8 itens aplicados em `src/data/academy/curriculum.ts` e `src/data/academy/lessons/modulo-5/aula-5-3.md`:
1. **Vacância:** unificada para a régua única do método (**abaixo de 10% no histórico**, tanto no texto quanto no infográfico).
2. **Contrato atípico:** multa é a estipulada em contrato, com teto legal nos aluguéis restantes, e quem paga é a empresa locatária (risco de crédito/recuperação judicial).
3. **Contrato típico:** multa proporcional e revisional em regra após 3 anos.
4. **Monoativo / Multiativo:** removido "proibido" e "imperceptível" (explicado risco de vencimentos concentrados e crise setorial).
5. **Números de vitrine, marcas e avenidas:** retirados (`Amazon, Mercado Livre, Shopee, Magalu`, `Faria Lima, Itaim Bibi, Vila Olímpia, Paulista`, `15/20/30`, `50 multinacionais`, `raio 30–60km`).
6. **Cota ≠ escritura + custos de vacância:** esclarecido que cotista detém cotas e que imóvel vazio gera condomínio/IPTU para o caixa do fundo.
7. **Radar real (Seção 5):** alinhado ao que o app realmente exibe (vacância e qtd imóveis quando disponíveis, `—` quando ausentes/papel, filtro Multiativo `>5`; estados e contratos conferidos no relatório gerencial).
8. **Vacância financeira:** explicitado que pode esconder carências ou descontos temporários.

---

## 3. Status Final no `video-registry.json` & Próxima Aula da Fila

- **`video_publicado` (19 aulas):** `mod-1-aula-1` até **`mod-5-aula-3`** (`https://www.instagram.com/reel/Dhp9T1fO1us/`, `2027-01-01`).
- **`pendente_revisao` (16 aulas):** `mod-5-aula-4` até `mod-9-aula-5`.
- **Próxima na fila:** **`mod-5-aula-4` (Aula 5.4 — Fundamentos dos FIIs III: A Gestão, Alinhamento & As Grandes Administradoras)**.

### Alerta rápido antes da Aula 5.4 (`mod-5-aula-4`)
- Conferir se há **nomes de gestoras/administradoras** citadas como "boas" (avaliar retirar ou deixar estritamente como critério objetivo sem recomendação — CVM Res. 19/20) e confirmar se a Seção de App não promete selos de gestora que não existem no Radar.
- **Próxima aula real após a 5.4:** **`mod-5-aula-5` (5.5 — O Filtro MFS para FIIs: Filtro Completo, Carteira Blindada & Renda Perpétua)**.
