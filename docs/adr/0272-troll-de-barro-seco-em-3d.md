# ADR 0272 — Troll de Barro Seco pré-renderizado

O troll usa a prévia aprovada no CH Blender: corpo largo, textura de
barro seco e clava amarrada à mão. O pé de apoio permanece rente ao chão;
as rachaduras acompanham as malhas animadas. A fotografia usa o estúdio
canônico do Terrania e quatro direções independentes, sem espelhamento.
A folha tem seis fases (a primeira serve de repouso) e duas poses de
preparo. O desenho Canvas fica como reserva. Regeneração, arremesso,
colisão, surgimento e saque continuam como no original.

- Receita: `scripts/sprites3d/recipes/clay-troll.recipe.json`.
- Render: `scripts/sprites3d/south/clay_troll.py -- <quadros> 348 48 all`, bpy 5.3.0.
- Folha: `build_atlas.py <quadros> public/creatures/clay-troll.png 116`, RGBA.
- Carimbo: `stamp_recipe.py clay-troll 5.3.0`.
