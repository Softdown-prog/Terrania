# Sprites 3D pré-renderizados (ADR 0224)

Piloto: o Gigante de Gelo. O modelo é feito por código no Blender (`bpy`), renderizado em 24 quadros e juntado numa folha PNG que o jogo carrega.

```
pip install bpy==5.3.0 pillow
python scripts/sprites3d/ice_giant.py -- /tmp/quadros 256 64 all      # pasta, resolução, amostras, "all"
python scripts/sprites3d/build_atlas.py /tmp/quadros public/creatures/ice-giant.png
```

Os quadros saem como `front_N.png`, `back_N.png` e `side_N.png` (N de 0 a 7: 0-5 caminhada, 6-7 preparo do arremesso). Não rode na CI: o Blender é pesado e a folha já está versionada em `public/creatures/`.
