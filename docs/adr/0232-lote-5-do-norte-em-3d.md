# ADR 0232 — Lote 5 do Norte em 3D: Dragão de Gelo Jovem e Elemental de Gelo

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado).

## Contexto
Continua a conversão dos monstros para sprites 3D pré-renderizados por região (ADR 0224 a 0231). Depois deste lote só restam no Norte os humanoides, que pedem um esqueleto bípede novo no kit.

## Decisão
1. **Duas folhas novas** (8 colunas x 3 linhas), feitas com o kit `scripts/sprites3d/kit.py`:
   - **Dragão de Gelo Jovem** (`ice_dragon.py`, célula 192): dragão bípede com pescoço e cauda em três segmentos, asas de membrana que batem, espinhos e cristais; no golpe abre a boca e solta o sopro de gelo (cone de cristais) para a frente. 90 KB.
   - **Elemental de Gelo** (`ice_elemental.py`, célula 160): corpo de cristal que flutua, núcleo brilhante no peito, cabeça em losango com chifres, lâminas de gelo nos braços, cauda de cristais e cacos que giram em volta; no golpe os braços abrem e o núcleo incha. 116 KB.
2. **Peso:** as duas usam `build_atlas.py ... palette` (256 cores).
3. **Receitas** carimbadas, registro, pintores com reserva por código (primeira linha chama `renderSpriteCreature`), teste de registro dos lotes 1 a 5, folhas aprovadas por `check_sheet.py` e pelo validador do CH Blender.
4. **Caminhada e respawn (regra do dono):** o Dragão já está em `tests/creatures/walk-audit.test.ts` (amostra e respawn) e passa; conferido também no jogo, com o herói atacando-o e ele perseguindo. O **Elemental só mora nas cavernas de gelo** (`caveThemes: ["glacial"]`, sem bioma de superfície), por isso não entra no teste de superfície; sua marcha ("float") não mudou e foi conferida na prévia lado a lado, não numa luta dentro da caverna.

## Pontos de atenção
- O Elemental 3D é bem estreito de lado (o corpo é um cristal alto), mais que o desenho antigo.
- O Dragão 3D ficou um pouco menor e mais pálido que o desenho antigo; as asas são membranas simples.
- Restam no Norte só os humanoides (esquimós, bárbaros, cavaleiro congelado, espírito do gelo e banshee).
