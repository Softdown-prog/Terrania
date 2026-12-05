# ADR 0229 — Lote 3 do Norte em 3D: Morsa Brutal, Foca-Leopardo e Troll do Gelo

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado).

## Contexto
Continua a decisão de converter só os monstros para sprites 3D pré-renderizados, em lotes por região (ADR 0224 a 0228). Este lote traz os dois bichos da margem dos lagos e o troll.

## Decisão
1. **Três folhas novas** (8 colunas x 3 linhas; 6 de caminhada, 2 de preparo; frente, costas e lado), feitas com o kit `scripts/sprites3d/kit.py`:
   - **Morsa Brutal** (`brutal_walrus.py`): corpo largo que balança ao andar, presas e bigodes, a cabeça avança no golpe. Célula 160, 204 KB.
   - **Foca-Leopardo** (`leopard_seal.py`): corpo em segmentos que ondula, manchas, mandíbula que abre no golpe. Célula 192, 171 KB.
   - **Troll do Gelo** (`ice_troll.py`): bípede atarracado de placas de gelo, cristais, presas, barba de gelinhos e cacete de gelo que sobe no golpe. Célula 160, 152 KB.
2. **Tamanho:** cada sprite ocupa o espaço do desenho antigo (largura medida na prévia). O troll antigo é largo e baixo, por isso o modelo é achatado 20% na altura (`ZS = .8` no script) para caber na célula com 1,5 px por unidade.
3. **Folha pesada:** o troll passou do teto de 250 KB (297 KB). `build_atlas.py` ganhou o argumento `palette` (256 cores, PNG RGBA); ficou com 152 KB sem diferença visível. As outras folhas não mudaram.
4. **Receitas** em `scripts/sprites3d/recipes/` (carimbadas com `stamp_recipe.py`); as três folhas passam em `check_sheet.py` e no validador do CH Blender (`runtime_contract.check`).
5. **Registro e pintores:** três linhas novas em `CREATURE_SPRITES`; cada pintor chama `renderSpriteCreature` na primeira linha e mantém o desenho por código como reserva.
6. **Caminhada e respawn (regra do dono):** as três espécies estão em `tests/creatures/walk-audit.test.ts` (amostra e respawn): andam de frente para onde vão, saem do lugar e voltam no prazo. Conferido também no jogo, com o herói atacando cada uma (capturas na prévia).

## Pontos de atenção
- A Foca-Leopardo 3D ficou mais fina que o desenho antigo (que era gordinho); o dono decide se quer mais volume.
- Morsa e foca só nascem na margem dos lagos congelados (`northShoreSpawns`), por isso a busca de ponto de captura usa essa função.
