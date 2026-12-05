# Sprites 3D pré-renderizados (ADR 0224)

Piloto: o Gigante de Gelo. O modelo é feito por código no Blender (`bpy`), renderizado em 24 quadros e juntado numa folha PNG que o jogo carrega.

```
pip install bpy==5.3.0 pillow
python scripts/sprites3d/ice_giant.py -- /tmp/quadros 256 64 all      # pasta, resolução, amostras, "all"
python scripts/sprites3d/build_atlas.py /tmp/quadros public/creatures/ice-giant.png
```

Os quadros saem como `front_N.png`, `back_N.png`, `side_N.png` e `west_N.png` (N de 0 a 7: 0-5 caminhada, 6-7 preparo do arremesso). Para acrescentar só o oeste a uma folha antiga de 3 linhas: rode o script da criatura com o modo `west` (`-- <pasta> <res> <amostras> west`) e `python3 scripts/sprites3d/add_west.py <folha> <pasta> <célula> palette` (ADR 0237). Não rode na CI: o Blender é pesado e a folha já está versionada em `public/creatures/`.

## Ver a criatura no jogo (ADR 0225, guia em `docs/CRIATURAS_3D.md`)

```
npx tsx scripts/sprites3d/find-spawn.mts ice-giant -9000 -5200      # onde ela nasce (y em tiles) e onde pôr o herói
npm run dev &                                                        # jogo em 127.0.0.1:5173
node scripts/sprites3d/record-fight.mjs 'Gigante de Gelo' <heroX> <heroY> knight /tmp/luta   # vídeo + capturas a..d
```
