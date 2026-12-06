# ADR 0238 — Lote 2 do Centro em 3D: Morcego de Caverna, Aranha das Raízes, Cobra-Cipó e Besouro de Raiz

**Estado:** implementado, aguardando a aprovação do dono (regra do ADR 0224: cada lote é mostrado antes de ser mesclado). Segundo lote da região Central; o lote 1 (ADR 0236) já está mesclado.

## Contexto
Depois do lote 1 (lobo, javali e rato, que andam de quatro), o Centro pede criaturas de esqueletos bem diferentes: uma que voa, uma de oito patas, uma sem patas e uma de seis. Todas só nascem em caverna (as espécies de superfície do Centro são o lobo, o javali e o cogumelo). Já saem no formato V2 do ADR 0235: folha 8 colunas x 4 linhas (frente, costas, lado, oeste de verdade), registradas com `layoutVersion: 2`.

## Decisão
Quatro folhas novas, feitas em Blender por código, com receita em `scripts/sprites3d/recipes/`:
- **Morcego de Caverna** (`cave_bat.py`, célula 128, `pxPerUnit` 1,8): corpo peludo, orelhas enormes com miolo rosado, folha nasal, olhos amarelos, presas, duas asas de membrana com quatro dedos e borda recortada. Quadro 0 = asas relaxadas; quadros 1 a 5 = batida (tabela `FLAP`). Preparo = asas erguidas, boca aberta e garras para a frente. O corpo é maior que a primeira ideia (escala 1,32) para ocupar o espaço do desenho antigo, e as asas desfazem a escala para manter a envergadura.
- **Aranha das Raízes** (`root_spider.py`, célula 128, `pxPerUnit` 1,4): cefalotórax de carapaça com oito olhos, quelíceras com presas, abdômen peludo com o desenho de raízes e tufo de musgo; oito patas de dois ossos por cinemática inversa, em tetrápode alternado, refeitas a cada quadro. Parada fica em pé. Preparo = ergue as patas da frente e abre as quelíceras.
- **Cobra-Cipó** (`vine_snake.py`, célula 160, `pxPerUnit` 1,55): corpo em S refeito a cada quadro ao longo de uma onda que anda com a fase (lateral e vertical, para ler de lado), escamas verdes, losangos escuros no dorso, barriga amarelada, folhas e gavinhas nas costas, língua bifurcada. Preparo = pescoço arqueado para trás, boca aberta com presas e língua para fora.
- **Besouro de Raiz** (`root_beetle.py`, célula 128, `pxPerUnit` 1,5): casco em cúpula de élitros com costura e estrias, musgo nas dobras, pronoto, olhos de facetas, antenas de clava, mandíbulas dentadas que abrem no golpe; seis patas de dois ossos em tripés alternados. Preparo = ergue a frente e abre as mandíbulas.

Os quatro painters chamam `renderSpriteCreature` na primeira linha e mantêm o desenho por código como reserva (folha carregando, falha de rede, testes em Node). Registro (`CREATURE_SPRITES`) e teste de registro atualizados; receitas carimbadas (`stamp_recipe.py`). Folhas aprovadas por `check_sheet.py` (nenhuma das 32 células vazia ou encostando na borda). Pesos: 148 KB, 173 KB, 122 KB e 114 KB (limite 250 KB por folha).

## Lições deste lote (para os próximos)
- Criaturas cujas peças são refeitas a cada quadro (patas por cinemática inversa, corpo da cobra) devem prender as peças ao `root` **sem compensar o giro atual dele** (`matrix_parent_inverse` identidade, função `adopt`), senão as peças ficam paradas enquanto o corpo gira nas vistas de lado, de costas e do oeste.
- Modelos longos precisam estar **centrados** na célula nas quatro vistas: a cobra e o besouro saíram deslocados para o lado da cabeça e encostaram na borda; a correção foi centralizar o modelo (`rig` deslocado em y no besouro, deslocamento na espinha da cobra) e usar uma caixa maior (`box`) com `pxPerUnit` ajustado para manter o tamanho do desenho antigo.
- O corpo do morcego pequeno demais deixou o sprite mais baixo que o desenho antigo; medir na prévia (`preview.mjs`) antes de fechar.

## Caminhada e respawn (regra do dono)
As quatro só nascem em caverna. Elas já entram na parte do `walk-audit.test.ts` que vale para todas as espécies do catálogo (anda de frente olhando para onde anda) e no respawn de caverna. Não há captura no jogo para este lote: o painter e a prévia (`preview.mjs`, desenho antigo contra 3D, com a régua do herói) são a evidência, como no Rato Gigante.

## Pontos de atenção
- A cobra de frente (vista de quem a vê vindo) é naturalmente curta, porque o corpo se estende para trás da câmera; o desenho antigo mostrava sempre o perfil.
- O Morcego voa: o jogo já sacode e ergue o corpo pelo jeito de andar (`gait flap`), então as asas e a cabeça são o que está assado nos quadros.
- Próximo: lote 3 do Centro (slime de musgo e slime base, cogumelo andante, raiz-viva e ent ancião).
