# ADR 0276 — Elfo Patrulheiro do Oásis pré-renderizado

O Elfo mantém o turbante, o linho claro e a lança presa à mão. As quatro
direções são renderizadas separadamente. A escala de 120 unidades por célula
segue a prévia aprovada. A folha usa repouso separado (coluna 0), cinco fases
da passada (1–5) e dois quadros de preparo (6–7).

O desenho Canvas continua como alternativa. Ficha, movimento, combate,
alcance, efeitos de ataque e saques não mudam.

- Receita: `scripts/sprites3d/recipes/oasis-elf.recipe.json`.
- Render: `python scripts/sprites3d/south/oasis_elf.py -- <quadros> 432 48 all`, bpy 5.3.0.
- Folha: `python scripts/sprites3d/build_atlas.py <quadros> public/creatures/oasis-elf.png 144`, RGBA.
- Carimbo: `python scripts/sprites3d/stamp_recipe.py oasis-elf 5.3.0`.
