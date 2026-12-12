# ADR 0265 — Víbora-de-Chifre do Sul pré-renderizada

O Terrania usa a segunda prancha aprovada da Víbora-de-Chifre Comum,
sem alterar atributos, movimento, dano, veneno ou loot. O painter antigo
permanece como reserva quando a folha não está carregada ou é incompatível.

- Modelo e receita em `scripts/sprites3d/south/horned_viper.py` e
  `scripts/sprites3d/recipes/horned-viper.recipe.json`.
- CH Blender 5.3.0, Cycles CPU, 64 amostras. PNG RGBA sem fundo,
  896 × 448 e 130.327 bytes; cerca de 1,53 MiB decodificado.
- A folha tem 32 células recortadas de 112 × 112: seis fases de caminhada
  e duas de preparo em cada uma das quatro direções independentes.
- Comparação nas dunas à escala 1:1: a cabeça e os chifres ficaram
  mais visíveis no perfil, sem alargar o corpo. A frente continua mais
  compacta que o desenho anterior. A barra fica separada do corpo.
- Para reproduzir, use o modelo com `-- <quadros> 336 64 all`,
  empacote com `build_atlas.py` e carimbe a receita. GIF e comparativo
  são apenas materiais de revisão.
