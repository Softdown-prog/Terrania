# ADR 0234 — Lote 7 do Norte em 3D: Banshee da Geada e Espírito da Geada

**Estado:** mesclado em 2026-12-05, depois da aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado). Com este lote o **Norte inteiro** (24 espécies) fica em 3D.

## Contexto
Os lotes 1 a 6 já foram mesclados (animais, brutamontes, fantasmas, gigante, dragão, elemental e humanoides). Sobravam os dois espíritos de gelo que flutuam, no estilo dos fantasmas do lote 4 (ADR 0231).

## Decisão
Duas folhas novas (célula 160, 8 colunas x 3 linhas: frente, costas e lado de verdade; colunas 0 a 5 andando, 6 e 7 preparo do golpe), feitas em Blender por código, com receita arquivada em `scripts/sprites3d/recipes/`:
- **Banshee da Geada** (`frost_banshee.py`): mulher espectral que flutua acima do chão, vestido rasgado com dobras escuras que se desfaz em fiapos, cabelo comprido e pálido que corre para trás, rosto de olhos ocos com brilho gelado, coroa de cristais, braços longos de mãos finas e cacos de gelo girando em volta. Ao andar desliza (barra e cabelo ondulam, braços balançam); no preparo (o lamento) a boca se abre, os braços sobem abertos e os cacos crescem.
- **Espírito da Geada** (`frost_spirit.py`): redemoinho de geada estreito embaixo e largo em cima, feito de seis anéis de neve que giram cada um no seu ritmo, com um coração de cristal que pulsa, máscara pálida de olhos em fenda, dois chifres de gelo e oito cacos girando em volta. No preparo o coração acende e cresce, os cacos sobem e lanças de gelo irradiam do coração.

Os dois painters passam a chamar `renderSpriteCreature` na primeira linha e mantêm o desenho por código como reserva. Registro (`CREATURE_SPRITES`) e teste de registro dos lotes 1 a 7 atualizados; folhas aprovadas por `check_sheet.py`, pelo validador do CH Blender (`runtime_contract`, "candidate") e pela auditoria visual.

## Caminhada e respawn (regra do dono)
Os dois já estão em `tests/creatures/walk-audit.test.ts` (amostra de espécies e respawn) e passam; a locomoção é a do jogo (`hover`), a folha só desenha. Conferido também no jogo com o herói atacando.

## Pontos de atenção
- A Banshee 3D mostra o cabelo longo nas costas e de lado, onde o desenho antigo (sempre de frente) não tinha.
- A opacidade/esmaecer, se houver, continua decidida pelo jogo, não pela folha.
- Banshee e Espírito aparecem só nos campos de neve e lagos congelados (e nas cavernas glaciais); as cavernas não entram na auditoria de superfície.
