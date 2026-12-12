# ADR 0267 — Brotinho de Cacto do Sul pré-renderizado

O novo visual preserva os braços espinhosos, a corpo verde nervurado
e a flor rosa, com a escala da prévia aprovada. Não altera atributos,
surgimento, movimento no mundo, ataque de espinhos ou saque.

- O PNG RGBA de 768 × 384 tem quatro direções renderizadas separadamente.
  As colunas 0–5 são as poses de locomoção (0 também é repouso); 6–7
  são poses do preparo. O desenho Canvas antigo é a reserva.
- No atlas ficam a compressão do corpo e o balanço dos brotos e da flor.
  A altura continua vindo do pulinho no renderer do Terrania para
  não duplicar o deslocamento visto na prévia.
- Receita com escala, pivô, cores, iluminação do estúdio e hash em
  `scripts/sprites3d/recipes/cactus-sprout.recipe.json`. Para refazer,
  use `scripts/sprites3d/south/cactus_sprout.py -- <quadros> 288 48 all`
  com Blender 5.3.0, `build_atlas.py` (célula 96, sem paleta reduzida)
  e `stamp_recipe.py cactus-sprout 5.3.0`.
