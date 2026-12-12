# ADR 0268 — Escorpião das Dunas pré-renderizado

O Escorpião das Dunas recebe uma folha 2D a partir da prévia aprovada no
CH Blender. A carapaça âmbar, as oito patas de apoio e a cauda arqueada
mantêm a identidade da criatura. A ficha, o veneno, o comportamento, o
surgimento e o saque não mudam.

- PNG RGBA transparente de 960 × 480, quatro direções renderizadas
  separadamente com pivô comum. Cada célula mede 120 × 120.
- Colunas 0–5 de locomoção (0 é repouso), 6–7 de preparo das pinças e do ferrão.
  O efeito de preparo e a barra de vida continuam no renderizador do jogo.
- O painter Canvas anterior é a reserva para PNG indisponível ou incompatível.
- A receita `scripts/sprites3d/recipes/dune-scorpion.recipe.json` fixa luz
  do estúdio, escala, pivô, materiais e hash. Para reproduzir com Blender
  5.3.0: renderizar com
  `scripts/sprites3d/south/dune_scorpion.py -- <quadros> 360 52 all`,
  montar com `build_atlas.py` (célula 120, sem paleta) e carimbar com
  `stamp_recipe.py dune-scorpion 5.3.0`.
