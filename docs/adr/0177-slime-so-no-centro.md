# ADR 0177 — O slime só nasce na região Central

**Estado:** aceito (relato do dono em 2026-12-04: "hoje tem slime para tudo quanto é lado; os slimes são só da região central").

## O que se achou
`slimeSpawns` (`src/actors/Slime.ts`), que sorteia os slimes de cada chunk na superfície, **não olhava a região**: todo chunk do mapa recebia um ou dois slimes (três nas faixas de dificuldade mais altas), além da fauna própria de cada região. Eram os slimes que "estavam por todo lado" e que pesavam no desenho sem pertencer a lugar nenhum.

## Decisão
O sorteio de um slime só vale se o tile está na região **Central** (`getWorldRegion(tx, ty) === "center"`); fora dela o ponto é descartado, como já acontecia perto da vila ou em tile intransitável. A conta do sorteio (semente, posição e nome `cx,cy,índice`) **não mudou**, então os slimes do Centro continuam exatamente os mesmos e o save de quem foi derrotado segue valendo. Norte, Sul, Leste e Oeste ficam só com a fauna regional (`regionalSurfaceSpawns`, `southCommonSpawns`, `southSiteSpawns`).

## Fora desta fatia
Os slimes de **dentro das cavernas** das outras regiões (a mistura de cada caverna tem regra própria por tema, ADR 0105); o cogumelo e a fruta colhíveis do mapa (frente "Comida além do NPC" em `docs/PENDENCIAS.md`); e a conta nova de quantos monstros restam por região depois da mudança, para o bot de QA.

## Verificação
`tests/monsters/slime-region.test.ts` (3 testes): em três sementes e 1.681 chunks por semente todo slime está no Centro; em 260 a 284 chunks para cada lado (regiões Norte, Sul, Leste e Oeste) nenhum slime nasce; e os nomes do Centro continuam `cx,cy,0..2`. O segundo teste **falha sem a mudança** (conferido). A suíte inteira continua passando, inclusive o bot de QA (que caça slimes perto da vila, no Centro).
