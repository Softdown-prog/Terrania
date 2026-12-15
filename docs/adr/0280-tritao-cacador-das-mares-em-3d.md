# 0280 — Tritão Caçador das Marés em 3D pré-renderizado

O Tritão passa a usar o sprite aprovado no CH Blender, com armadura de escamas, cauda ondulante e o tridente sempre na mesma mão. As quatro direções foram renderizadas de verdade, sem espelhamento.

A folha RGBA V2 usa 8×4 células de 160 px. A coluna 0 é repouso, 1–5 amostram as fases 0, 2, 5, 7 e 10 do GIF de locomoção, e 6–7 mantêm a pose de repouso no preparo. A corrente elétrica de preparo é desenhada pelo Canvas e ancorada nas pontas do tridente em cada vista; não há uma nova animação de ataque. Ficha, combate, nascimento e saque permanecem iguais. O desenho original continua como reserva.

A fonte em `scripts/sprites3d/east/tide_hunter_triton.py` lê a receita e o estúdio comuns. Peso e hash do PNG ficam em `scripts/sprites3d/recipes/tide-hunter-triton.recipe.json`.
