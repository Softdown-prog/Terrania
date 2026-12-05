# ADR 0233 — Lote 6 do Norte em 3D: os humanoides (esquimós, bárbaros e cavaleiro congelado)

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado).

## Contexto
Os lotes 1 a 5 cobriram os animais, os brutamontes, os espíritos, o gigante, o dragão e o elemental. Sobravam os personagens em forma de pessoa, que pediam um esqueleto bípede de pessoa no kit.

## Decisão
1. **Esqueleto de pessoa novo:** `scripts/sprites3d/biped.py` monta o corpo rechonchudo de cabeça grande (como o desenho antigo): pernas de dois ossos com bota, tronco com cintura e saia opcional, braços de dois ossos com mão e punho, cabeça com olhos, sobrancelhas e nariz. Cada espécie escolhe os materiais (pele, roupa, manga, calça, pele de enfeite, bota), veste o corpo e arma a mão. `walk()` faz o passo em oposição; `aim()` mantém a arma na inclinação certa mesmo com o braço erguido (preparo do golpe).
2. **Seis folhas novas** (célula 144, 8 colunas x 3 linhas, frente, costas e lado de verdade):
   - **Caçador Esquimó** (`eskimo_hunter.py`): parka marrom, capuz de pele branca, barba, contas azuis, lança; no preparo a lança recua com a ponta para a frente.
   - **Xamã Esquimó** (`eskimo_shaman.py`): manto azul com zigue-zague, galhada de osso, rosto pintado, cajado do totem com caveira e cristal; no preparo o cajado sobe, o cristal cresce e a mão livre estende lascas de gelo.
   - **Bárbaro da Neve** (`snow_barbarian.py`): peito e braços pintados de azul, capa de urso, capacete de chifres, machado de gelo; no preparo o machado sobe acima da cabeça.
   - **Bárbaro Berserker** (`snow_berserker.py`): magro, tinta vermelha, colar de dentes, saiote de peles, cabelo selvagem e dois machadinhos de osso.
   - **Arqueiro Bárbaro** (`snow_archer.py`): capuz de lobo, aljava com flechas de gelo, arco longo; no preparo o braço do arco estica e a flecha de gelo aparece encaixada.
   - **Cavaleiro Congelado** (`frozen_knight.py`): armadura de placas com geada, elmo com fenda azul brilhante e penacho de cristais, ombreiras, capa rasgada, espada de gelo e escudo redondo.
3. **Armas do lado +X:** a arma principal fica na mão do lado de +X, a que aparece quando a criatura anda para a direita (o desenho antigo as punha do outro lado; trocar deixa a arma visível no perfil).
4. **Peso e corpo:** todas usam `build_atlas.py ... palette` (256 cores) e uma pequena engorda lateral (`model.bulk` na receita) para ocupar o espaço do desenho antigo.
5. **Receitas** carimbadas, registro, pintores com reserva por código (primeira linha chama `renderSpriteCreature`), teste de registro dos lotes 1 a 6, folhas aprovadas por `check_sheet.py` e pelo validador do CH Blender.
6. **Caminhada e respawn (regra do dono):** as seis espécies já estão em `tests/creatures/walk-audit.test.ts` (amostra e respawn) e passam; conferido também no jogo, com o herói atacando.

## Pontos de atenção
- O rosto dos esquimós e do arqueiro fica mais escondido pelo capuz que no desenho antigo.
- Os bárbaros 3D têm o machado e os machadinhos mais finos de frente (a lâmina fica de perfil).
- Restam no Norte só a **Banshee da Geada** e o **Espírito do Gelo** (fantasmas, no estilo do lote 4); ficam para o lote 7.
