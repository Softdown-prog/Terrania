# ADR 0269 — Abutre Carniceiro do Sul pré-renderizado

O abutre das dunas recebe a versão aprovada no CH Blender, com gola
marfim, bico recurvado, galho e asas articuladas. Não muda ficha,
surgimento, movimento no mapa, combate, rasante ou saque.

- Folha PNG RGBA transparente de 1120 × 560, com célula de 140 e quatro
  direções independentes. O pivô e a escala do corpo permanecem iguais
  nas poses de repouso, voo e preparo.
- Coluna 0 exclusiva de repouso no galho. O voo usa as colunas 1–5,
  sem carregar o galho; as colunas 6–7 sinalizam o preparo do rasante.
  A altura do movimento continua a cargo do jogo, sem repetir no render
  a subida usada na prévia em GIF.
- O desenho Canvas continua como reserva para folha indisponível ou inválida.
- A receita `scripts/sprites3d/recipes/carrion-vulture.recipe.json`
  guarda câmera, materiais, escala e hash. Para reproduzir com Blender
  5.3.0, renderizar
  `scripts/sprites3d/south/carrion_vulture.py -- <quadros> 420 48 all`.
  Montar com `build_atlas.py` (célula 140, sem paleta) e carimbar com
  `stamp_recipe.py carrion-vulture 5.3.0`.
