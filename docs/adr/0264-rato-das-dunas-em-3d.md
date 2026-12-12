# ADR 0264 — Rato das Dunas em 3D pré-renderizado

A segunda prancha do Rato das Dunas foi aprovada pelo proprietário após
comparação em escala 1:1 com o painter atual no chão real das dunas.
Cabeça e ombros ficaram mais largos e a pelagem ganhou contraste na
areia; o perfil manteve a largura da primeira prévia. Não muda nenhum
outro monstro, nem a lógica de caminhada, infecção, dano, vida ou loot.

- Modelo: `scripts/sprites3d/south/dune_rat.py`, adaptado do Rato Gigante.
  Parâmetros e hashes em `scripts/sprites3d/recipes/dune-rat.recipe.json`.
- CH Blender com bpy 5.3.0, Cycles CPU/OIDN, 64 amostras. PNG RGBA
  transparente 768 × 384 (81.130 bytes), 32 quadros com seis fases de
  marcha e duas de preparo por vista; oeste renderizado separadamente.
- O painter carrega a folha registrada e usa o desenho original como
  reserva. O aviso de preparo usa a cor verde da infecção. A barra de
  vida fica acima da cabeça nas quatro vistas. O GIF é material de revisão
  e não é carregado no jogo.
- Para refazer, rode o modelo no kit do Terrania com `-- <quadros> 288 64 all`,
  empacote com `build_atlas.py` sem redução de paleta e atualize o carimbo.
