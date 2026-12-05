# ADR 0231 — Lote 4 do Norte em 3D: Golem de Neve, Fantasma da Montanha e Espectro do Nevoeiro

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado).

## Contexto
Continua a conversão dos monstros para sprites 3D pré-renderizados por região (ADR 0224 a 0230). Os três deste lote eram desenhados sempre de frente, qualquer que fosse a direção; agora têm frente, costas e lado de verdade.

## Decisão
1. **Três folhas novas** (célula 160, 8 colunas x 3 linhas), feitas com o kit `scripts/sprites3d/kit.py`:
   - **Golem de Neve** (`snow_golem.py`): bolas de neve empilhadas, ombros e punhos de rocha, núcleo de gelo no peito, chifres de gelo; no golpe os dois punhos sobem. 146 KB.
   - **Fantasma da Montanha** (`mountain_ghost.py`): manto com capuz vazio e olhos azuis, franjas na barra, braços de fio, lascas de gelo em volta; flutua um palmo acima do chão. 158 KB.
   - **Espectro do Nevoeiro** (`mist_specter.py`): nuvem lilás com máscara que grita, cauda de fiapos, mangas de névoa e três chifres; no golpe a boca abre e a nuvem incha. 129 KB.
2. **Opacidade:** continua sendo decidida pelo jogo (esmaecer e sumir dos espíritos); as folhas são opacas.
3. **Peso:** as três usam `build_atlas.py ... palette` (256 cores) por passarem de 250 KB sem ele.
4. **Receitas** carimbadas, registro, pintores com reserva por código (primeira linha chama `renderSpriteCreature`), teste de registro dos lotes 1 a 4, folhas aprovadas por `check_sheet.py` e pelo validador do CH Blender.
5. **Caminhada e respawn (regra do dono):** as três espécies já estão em `tests/creatures/walk-audit.test.ts` (amostra e respawn) e passam; conferido também no jogo, com o herói atacando cada uma.

## Pontos de atenção
- O Espectro do Nevoeiro 3D é mais estreito de lado do que de frente (a nuvem não tem a largura das mangas); se o dono quiser mais corpo, dá para engordar as nuvens.
- Restam no Norte: Dragão de Gelo Jovem, Elemental de Gelo e os humanoides (esquimós, bárbaros, cavaleiro congelado, espírito do gelo e banshee).
