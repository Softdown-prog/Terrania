# ADR 0275 — Orc Nômade do Deserto pré-renderizado

O orc preserva a pele oliva, as presas, o arnês cruzado e o porrete de osso.
O Blender renderiza separadamente as quatro direções, com a escala aprovada
de 126 unidades por célula. A coluna 0 é repouso, as colunas 1 a 5 compõem a
passada bípede com o porrete preso à mão e as 6 e 7 mostram o preparo.

O Canvas anterior fica como alternativa; poeira e grito de guerra continuam
como efeitos desenhados. A ficha, o dano, os saques e o empurrão no terceiro
golpe não mudam.

- Receita: `scripts/sprites3d/recipes/desert-orc.recipe.json`.
- Render: `python scripts/sprites3d/south/desert_orc.py -- <quadros> 432 48 all`, bpy 5.3.0.
- Folha: `python scripts/sprites3d/build_atlas.py <quadros> public/creatures/desert-orc.png 144`, RGBA.
- Carimbo: `python scripts/sprites3d/stamp_recipe.py desert-orc 5.3.0`.
