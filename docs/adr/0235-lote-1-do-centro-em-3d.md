# ADR 0235 — Lote 1 do Centro em 3D: Lobo Cinzento, Javali e Rato Gigante

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado). Primeiro lote da região Central; o Norte inteiro já está em 3D (ADR 0234).

## Contexto
O dono pediu a "região central" depois do Norte. O Centro tem 11 espécies mais o slime base. Este lote pega as três que andam de quatro patas, porque reaproveitam o esqueleto de quadrúpede do kit (`quad_legs`, `trot_pose`) já testado com as feras do Norte.

## Decisão
Três folhas novas (8 colunas x 4 linhas: frente, costas, lado e oeste de verdade, ver ADR 0236; colunas 0 a 5 andando, 6 e 7 preparo do golpe), feitas em Blender por código, com receita em `scripts/sprites3d/recipes/`:
- **Lobo Cinzento** (`gray_wolf.py`, célula 160): parente do lobo glacial sem os cristais; pelagem cinza com crina nas costas, olhos amarelos. Preparo = bote (agacha, baixa a cabeça, abre a mandíbula).
- **Javali** (`wild_boar.py`, célula 160, `pxPerUnit` 1,42): corpo baixo e pesado, crina eriçada, focinho de disco, presas, rabo enrolado. Preparo = investida (cabeça baixa, uma pata raspa o chão).
- **Rato Gigante** (`giant_rat.py`, célula 112, `pxPerUnit` 1,4): corpo arqueado, cauda longa e rosada (curvada para cima para caber na célula), bigodes, olhos vermelhos. Preparo = bote curto.

Os três painters chamam `renderSpriteCreature` na primeira linha e mantêm o desenho por código como reserva. Registro (`CREATURE_SPRITES`) e teste de registro atualizados. Folhas aprovadas por `check_sheet.py` e pelo validador do CH Blender (`runtime_contract`, "candidate"). Pesos: 77 KB, 78 KB e 43 KB.

## Caminhada e respawn (regra do dono)
- Novo `tests/creatures/walk-audit-center.test.ts`: para lobo, javali e cogumelo (que nascem pela superfície via `centerSurfaceSpawns`, longe da vila) confere no mundo de verdade que o bicho sai do lugar quando o herói chega (com caminho livre até ele) e que o respawn é regular (30 a 600 s).
- O rato gigante só nasce em caverna; ele já entra na parte do `walk-audit.test.ts` que vale para todas as espécies do catálogo (anda de frente).
- Na primeira versão do teste, 1 javali em 7 não saiu do lugar: havia uma parede de obstáculos entre ele e o herói (o herói estava do outro lado). Era falha do teste, não do jogo; o teste agora só coloca o herói onde há caminho livre (`clearPath`), como acontece quando o bicho de fato o persegue.
- `find-spawn.mts` passou a procurar também em `centerSurfaceSpawns`.

## Pontos de atenção
- O Rato Gigante não tem captura no jogo (só nasce em caverna); a prévia vem do painter.
- O Javali ocupa ~6% menos largura que o desenho antigo (o desenho antigo tinha o focinho comprido); compensado com `pxPerUnit` 1,42.
- Os próximos lotes do Centro: morcego, aranha, cobra-cipó e besouro (lote 2); slime, cogumelo, raiz-viva e ent (lote 3).
