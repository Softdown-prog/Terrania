# ADR 0277 — Pequenino Batedor das Dunas pré-renderizado

O Batedor mantém o capuz arredondado, a capa curta e a funda na mão. O CH
Blender renderiza quatro ângulos independentes, com 108 unidades por célula
como na prévia aprovada. A coluna 0 é repouso; 1–5 são caminhada. As colunas
6 e 7 repetem o repouso para respeitar o formato da folha sem animar o ataque.

O Canvas pré-existente é a alternativa. Dano, alcance, comportamento,
saques e disparo de pedras não mudam.

- Receita: `scripts/sprites3d/recipes/dune-scout.recipe.json`.
- Render: `python scripts/sprites3d/south/dune_scout.py -- <quadros> 384 48 all`, bpy 5.3.0.
- Folha: `python scripts/sprites3d/build_atlas.py <quadros> public/creatures/dune-scout.png 128`, RGBA.
- Carimbo: `python scripts/sprites3d/stamp_recipe.py dune-scout 5.3.0`.
