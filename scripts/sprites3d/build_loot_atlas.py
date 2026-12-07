"""Junta os ícones 3D dos itens de monstro numa folha só e gera a tabela que o jogo lê (ADR 0251).

Uso: python scripts/sprites3d/build_loot_atlas.py <pasta dos ícones (icon_N.png + looks.index.json)> <saída.png> [lado da célula, padrão 64] [palette] [--ts src/app/loot-icon-atlas.ts]
Mesmo empacotamento das criaturas (`build_atlas.py`): pré-multiplica antes de reduzir (sem halo claro), LANCZOS, e `palette` reduz a 256 cores (continua RGBA).
A chave de cada ícone é `forma|a|b|c` (forma e três cores da paleta), a mesma combinação que `lootLook()` devolve para os nomes dos itens.
"""
import json, math, sys
from PIL import Image

args = [a for a in sys.argv[1:]]
ts_out = None
if "--ts" in args:
    i = args.index("--ts"); ts_out = args[i + 1]; del args[i:i + 2]
src, out = args[0], args[1]
CELL = int(args[2]) if len(args) > 2 and args[2].isdigit() else 64
PALETTE = "palette" in args[2:]
COLS = 12


def main() -> None:
    index = json.load(open(f"{src}/looks.index.json", encoding="utf-8"))
    rows = math.ceil(len(index) / COLS)
    sheet = Image.new("RGBA", (CELL * COLS, CELL * rows), (0, 0, 0, 0))
    keys = []
    for i, e in enumerate(index):
        frame = Image.open(f"{src}/icon_{e['n']}.png").convert("RGBA")
        px = frame.load()
        for y in range(frame.height):
            for x in range(frame.width):
                p = px[x, y]
                px[x, y] = (p[0] * p[3] // 255, p[1] * p[3] // 255, p[2] * p[3] // 255, p[3])
        small = frame.resize((CELL, CELL), Image.LANCZOS)
        sp = small.load()
        for y in range(CELL):
            for x in range(CELL):
                p = sp[x, y]; a = p[3]
                sp[x, y] = (min(255, p[0] * 255 // a), min(255, p[1] * 255 // a), min(255, p[2] * 255 // a), a) if a else (0, 0, 0, 0)
        sheet.paste(small, ((i % COLS) * CELL, (i // COLS) * CELL))
        p = e["palette"]; keys.append(f"{e['shape']}|{p['a']}|{p['b']}|{p['c']}")
    if PALETTE:
        sheet = sheet.quantize(colors=256, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert("RGBA")
    sheet.save(out, optimize=True)
    if ts_out:
        body = ",\n  ".join(json.dumps(k) for k in keys)
        open(ts_out, "w", encoding="utf-8").write(f'''// GERADO por scripts/sprites3d/build_loot_atlas.py (ADR 0251). Não edite à mão: refaça os ícones e rode o script.
/** Folha dos ícones 3D dos itens de monstro: `cell` px por célula, `cols` colunas; a posição de cada ícone é o índice em `keys`. */
export const LOOT_ATLAS = {{
  src: "/loot/loot-icons.png",
  cell: {CELL},
  cols: {COLS},
  rows: {rows},
  keys: [
  {body},
  ],
}} as const;
''')


main()
