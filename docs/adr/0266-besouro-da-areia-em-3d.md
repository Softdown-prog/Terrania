# ADR 0266 — Besouro da Areia do Sul pré-renderizado

O Besouro da Areia recebe a carapaça dourada e as seis patas articuladas
da prévia aprovada, com a escala revista (+19% em relação à primeira
comparação 3D). Atributos, locomoção do motor, ataque, loot e habitats
não mudam.

- A folha RGBA 512 × 256 tem quatro vistas independentes, seis colunas
  de caminhada (repouso na primeira) e duas de preparo com as
  mandíbulas abertas. Não usa o GIF de revisão como fonte.
- Reusa o kit e a iluminação do CH Blender, com geometria baseada no
  desenho procedural da espécie e articulação derivada do Besouro de Raiz.
- O painter 2D original é utilizado durante o carregamento, para uma
  folha incompatível e sempre que o besouro se enterra com menos de
  20% de vida. Sombra de contato, brilho de dano e barra ficam no painter.
- Receita carimbada em `scripts/sprites3d/recipes/sand-beetle.recipe.json`.
  Para reproduzir, renderize `scripts/sprites3d/south/sand_beetle.py -- <quadros> 192 48 all`
  com Blender 5.3.0, empacote com `build_atlas.py` (célula 64, sem redução
  de paleta) e rode `stamp_recipe.py sand-beetle 5.3.0`.
