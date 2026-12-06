# ADR 0253 — Lote do pântano do Sul em 3D: Sapo Batedor Venenoso, Hidra de Lodo e Ent Apodrecido

Data: 2026-12-06. Segue o ADR 0252 (jogo 2D com arte pré-renderizada no Blender) e o molde dos lotes do Centro (ADR 0236, 0238, 0250).

## O que entrou

Os três monstros do brejo (Masmorra do Brejo, Sul-Sudeste) viram folhas 3D pré-renderizadas, no formato V2 (8 colunas × 4 linhas: frente, costas, lado e oeste de verdade; 6 quadros de andar e 2 de preparo). O desenho por código de cada um continua como reserva se a folha não carregar.

| Criatura | Folha | Célula | Tamanho | Movimento |
| --- | --- | ---: | ---: | --- |
| Sapo Batedor Venenoso (`poison-scout-toad`) | `public/creatures/poison-scout-toad.png` | 128 | 146 KB | pulos (estica no ar com as pernas de trás, achata ao pousar); preparo agacha e dispara a língua |
| Hidra de Lodo (`mire-hydra`) | `public/creatures/mire-hydra.png` | 192 | 184 KB | quatro patas em passo, três pescoços balançando em fases diferentes; preparo: a cabeça do meio recua e abre a boca, as laterais abaixam |
| Ent Apodrecido do Pântano (`rotten-marsh-ent`) | `public/creatures/rotten-marsh-ent.png` | 192 | 246 KB | duas pernas e dois braços de galho por cinemática inversa; preparo: braços erguidos, sacos de esporos acesos e boca aberta |

Modelos em `scripts/sprites3d/poison_scout_toad.py`, `mire_hydra.py` e `rotten_marsh_ent.py` (este parte do Ent Ancião, ADR 0250, com prateleiras de fungo, sacos de esporos e cores de madeira podre); números nas receitas `recipes/*.recipe.json`, carimbadas com `stamp_recipe.py`.

## Números e checagens

- 64 amostras; folhas com paleta reduzida (hidra e ent 128 cores; sapo 256) para ficar até 250 KB.
- `check_sheet.py`: nenhuma das 32 células de cada folha vazia ou encostando na borda. Para isso o enquadramento foi ampliado (sapo 5,6; hidra 11; ent 8) e o preparo do sapo e da hidra encurtado (língua, recuo da cabeça).
- Registro em `creatureSprites.ts` e teste em `tests/creatures/sprite-registry.test.ts`; a barra de vida do sapo (-32) e da hidra (-56) fica logo acima da cabeça.
- Lição do kit: peças filhas são posicionadas em coordenadas do mundo (o pai guarda só o giro e a escala a partir da sua origem); quem gira ou escala um grupo precisa criar as peças já na posição final, não relativas ao pai.

## O que NÃO foi verificado

- Captura real de gameplay (desktop e Android, ao lado do herói; escala, andar, direções, ataque) dos três: só as folhas e a montagem de vistas foram conferidas. A escala (`pxPerUnit`) foi estimada pelo tamanho do desenho antigo, sem medir na prévia.
- Passagem pelo CH Blender: este lote foi renderizado localmente; o CH não foi usado (o empacotador dele não usa paleta reduzida e passaria do limite no ent e na hidra).

## Revisão do desenho (2026-12-06)

O dono apontou que não havia desenho prévio dessas criaturas e que a primeira versão ficou fraca. Revisadas as três, sem mudar o tamanho de cada uma no jogo:

- **Sapo Batedor Venenoso:** pele mais clara e variada, verrugas laranja maiores, manchas escuras no dorso, patas e dedos mais grossos.
- **Hidra de Lodo:** cabeças maiores com chifres, pescoços mais grossos com espinhos e abertos para os lados e em alturas diferentes (as três cabeças se leem de frente e de lado), patas com joelho e pés largos, pústulas tóxicas nas costas. O palco do Blender subiu de 11 para 12,5 e o `pxPerUnit` caiu de 1,9 para 1,67, para o tamanho no jogo ficar igual (`cell / ppu / (box * 10)` constante); `footY` 126 e `barY` -60.
- **Ent Apodrecido:** casca bem mais clara, tronco mais fundo (de lado deixa de parecer um graveto), sulcos finos, pés menos pontiagudos. Paleta de 96 cores para caber nos 250 KB.

Continua valendo o que não foi verificado: sem captura real no jogo ao lado do herói e escala estimada, não medida.
