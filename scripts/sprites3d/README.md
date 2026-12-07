# Sprites 3D pré-renderizados (ADR 0224)

Piloto: o Gigante de Gelo. O modelo é feito por código no Blender (`bpy`), renderizado em 24 quadros e juntado numa folha PNG que o jogo carrega.

```
pip install bpy==5.3.0 pillow
python scripts/sprites3d/ice_giant.py -- /tmp/quadros 256 64 all      # pasta, resolução, amostras, "all"
python scripts/sprites3d/build_atlas.py /tmp/quadros public/creatures/ice-giant.png
```

Os quadros saem como `front_N.png`, `back_N.png`, `side_N.png` e `west_N.png` (N de 0 a 7: 0-5 caminhada, 6-7 preparo do arremesso). Para acrescentar só o oeste a uma folha antiga de 3 linhas: rode o script da criatura com o modo `west` (`-- <pasta> <res> <amostras> west`) e `python3 scripts/sprites3d/add_west.py <folha> <pasta> <célula>` (ADR 0237). Não rode Blender pesado na CI nem substitua automaticamente imagens publicadas.

**ADR 0261:** `atlas_policy.json` fixa **1 MiB por folha**, PNG **RGBA completo** (8 bits/canal), compressão **sem perda**, até 8 MiB decodificados por folha, e **12 MiB agregados** para criaturas/NPCs. Se exceder o limite, o empacotador falha antes de gravar: não reduzir automaticamente para 256/160 cores. `palette`/`palette=N` segue opção legada explícita, com revisão de aparência e registro de motivo.

## Ver a criatura no jogo (ADR 0225, guia em `docs/CRIATURAS_3D.md`)

```
npx tsx scripts/sprites3d/find-spawn.mts ice-giant -9000 -5200      # onde ela nasce (y em tiles) e onde pôr o herói
npm run dev &                                                        # jogo em 127.0.0.1:5173
node scripts/sprites3d/record-fight.mjs 'Gigante de Gelo' <heroX> <heroY> knight /tmp/luta   # vídeo + capturas a..d
```
