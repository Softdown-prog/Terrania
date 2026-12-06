# ADR 0250 — Lote 3 do Centro em 3D: Slime de Musgo, Cogumelo Andante, Raiz-Viva e Ent Ancião

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado). Terceiro lote da região Central; os lotes 1 (ADR 0236) e 2 (ADR 0238) já estão mesclados.

## Contexto
Os quatro bichos que faltavam no Centro são de famílias bem diferentes: uma gelatina sem ossos, um cogumelo de superfície, uma criatura de raízes de seis pernas e o chefe da Gruta, um gigante de madeira que anda em pé. As cores já foram enriquecidas no ADR 0240, então o 3D parte delas. Formato V2 (ADR 0235): folha 8 colunas x 4 linhas (frente, costas, lado, oeste), `layoutVersion: 2`.

## Decisão
Quatro folhas novas, feitas em Blender por código, com receita em `scripts/sprites3d/recipes/`:
- **Slime de Musgo** (`moss_slime.py`, célula 128, `pxPerUnit` 2,3, 135 KB): gota de gel verde translúcida com núcleo, bolhas, poça no chão e tufos de musgo sobre a cúpula; o pulo achata e estica o corpo. Preparo = boca abre.
- **Cogumelo Andante** (`walking_mushroom.py`, célula 160, `pxPerUnit` 2,15, 170 KB): chapéu vermelho-tijolo com pintas creme e lamelas, caule creme com anéis, rosto com pálpebras pesadas, dois pés que se alternam, torrões de terra. Preparo = nuvem de esporos (22 esferas de brilho cuja escala segue o preparo).
- **Raiz-Viva** (`living_root.py`, célula 160, `pxPerUnit` 2,0, 247 KB, quase no limite de 250 KB): tronco com sulcos, nós e coroa de musgo, rosto entalhado com olhos de seiva brilhante, seis pernas de raiz de dois ossos por cinemática inversa, dois chicotes de raiz enrolados em repouso que açoitam para a frente no preparo. Achatada (`SQUASH` .72) para ocupar o espaço do desenho antigo.
- **Ent Ancião da Gruta** (`elder_cave_ent.py`, célula 192, `pxPerUnit` 2,2, 244 KB, paleta de 160 cores): tronco com cavidade no peito e Coração de Madeira brilhante, faixa de musgo, cabeça com sobrancelha, olhos de brasa e barba de musgo, coroa de sete galhos com folhas; pernas com casco e braços com gravetos por cinemática inversa. Preparo = ergue os dois braços e levanta a perna próxima (pisão).

Peças de madeira em comum (patas, braços e garras em IK) ficaram no novo `scripts/sprites3d/wood.py` (`adopt`, `ik_knee`, `limb`, `clear`). Os quatro painters chamam `renderSpriteCreature` na primeira linha e mantêm o desenho por código como reserva. Registro (`CREATURE_SPRITES`) e teste de registro atualizados; receitas carimbadas; folhas aprovadas por `check_sheet.py`.

## Lições deste lote
- Cores do kit são **lineares**: partir de valores escuros e saturados desde o primeiro teste (o primeiro Ent e o Slime saíram lavados).
- Peças criadas em coordenadas do mundo e depois presas a um pai precisam do deslocamento do pai (o chapéu do cogumelo apareceu abaixo do caule).
- Raiz-Viva: sem `SQUASH` ela ficou alta e magra e encostou nas bordas da célula; achatar o corpo e abrir os pés resolveu.
- Ent: a vista de lado é muito mais estreita que a de frente; conferir as duas ao fechar o `pxPerUnit`. A emissão do coração precisa ser baixa (força ~1,2), senão estoura em branco.
- Checagem de movimento do CH (`render_sheet.py`): >= 4 quadros distintos nos 6 de caminhada e 2 distintos no preparo, por vista; testar isto em toda criatura nova (`len(set(células))`), pois `sin` puro deixa só 3 poses.
- Regra do teste de registro: `barY >= -footY / pxPerUnit`; a barra de vida não pode ficar acima do que o sprite ocupa (ajustado para slime -40, cogumelo -58, ent -73).

## Passagem pelo CH Blender (pedido do dono, 2026-12-06)
O dono pediu que os quatro itens também passem pelo CH Blender (`Ch_blender`, workflow `terrania-sheet.yml`, pedido V2 com 64 amostras). A primeira tentativa (slime) renderizou os 32 quadros, mas a checagem de movimento do CH reprovou: só 3 poses distintas nos 6 quadros de caminhada. O defeito era real e dos nossos modelos: com `sin(fase)` puro os quadros 1/2 e 4/5 saem idênticos (slime e ent). Correções feitas aqui:
- **Passo com 2º harmônico** (`sin(x) + .25 sin(2x)` no pulo do slime; função `gait` no ent): os 6 quadros ficam diferentes (5 poses distintas; o quadro 0 e o 3 continuam iguais, que é o pé no chão).
- **64 amostras** nas quatro receitas (o executor do CH exige 64; a folha do jogo passa a ser a mesma que o CH renderiza), e as quatro folhas foram re-renderizadas.
- **`palette` na receita** (`render.palette`: `true` = 256 cores, ou um número): o CH empacotava sem reduzir cores e passava de 350 KB (Raiz-Viva 438 KB, Ent 444 KB). `build_atlas.py` aceita `palette=N`; o Ent usa 160 cores para caber nos 250 KB do jogo (com 256 saía 263 KB, porque agora os quadros são todos diferentes e o PNG não repete mais células).
- O CH ganhou `render_sheet.py` lendo `render.palette` da receita, um handoff por criatura (`tools/terrania/handoffs/<espécie>/`, com `wood.py` embutido) e os pedidos `*.full-v2.001`.

## Caminhada e respawn (regra do dono)
O Cogumelo Andante já é coberto por `walk-audit-center.test.ts` (`CENTER_WILD_KINDS`); Raiz-Viva e Ent Ancião estão em `STATIONARY_ON_PATROL` do `walk-audit.test.ts`; todas as espécies do catálogo passam pela parte genérica de caminhada. Sem captura no jogo: a evidência é a prévia (`preview.mjs`, desenho antigo contra 3D, com a régua do herói).

## Pontos de atenção
- O Ent de lado fica fino (o corpo é estreito no eixo de profundidade); é a leitura natural de um tronco em pé.
- O Slime não tem rosto nas vistas de costas e de lado, como o antigo.
- Próximo: lotes do Sul, depois Oeste e Leste.
