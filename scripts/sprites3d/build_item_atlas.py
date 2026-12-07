"""Junta os ícones 3D do inventário numa folha só e gera a tabela que o jogo lê (ADR 0255).

Uso: python3 scripts/sprites3d/build_item_atlas.py <pasta dos ícones (icon_N.png + items.index.json)> <saída.png> [lado da célula, padrão 64] [--ts src/app/item-icon-atlas.ts]
Mesmo empacotamento dos ícones de monstro (`build_loot_atlas.py`): pré-multiplica antes de reduzir (sem halo claro) e LANCZOS. A chave de cada ícone é o `ItemIconId`.
"""
import json, math, sys
from PIL import Image

args = sys.argv[1:]
ts_out = None
if "--ts" in args:
    i = args.index("--ts"); ts_out = args[i + 1]; del args[i:i + 2]
src, out = args[0], args[1]
CELL = int(args[2]) if len(args) > 2 and args[2].isdigit() else 64
COLS = 10


def main() -> None:
    index = json.load(open(f"{src}/items.index.json", encoding="utf-8"))
    rows = math.ceil(len(index) / COLS)
    sheet = Image.new("RGBA", (CELL * COLS, CELL * rows), (0, 0, 0, 0))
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
    sheet.save(out, optimize=True)
    if ts_out:
        body = ",\n  ".join(json.dumps(e["id"]) for e in index)
        open(ts_out, "w", encoding="utf-8").write(f'''// GERADO por scripts/sprites3d/build_item_atlas.py (ADR 0255). Não edite à mão: refaça os ícones e rode o script.
/** Folha dos ícones 3D do inventário: `cell` px por célula, `cols` colunas; a posição de cada ícone é o índice do seu `ItemIconId` em `ids`. */
export const ITEM_ATLAS = {{
  src: "/loot/item-icons.png",
  cell: {CELL},
  cols: {COLS},
  rows: {rows},
  ids: [
  {body},
  ] as readonly string[],
}} as const;
''')
    print(f"{len(index)} icones, folha {CELL * COLS}x{CELL * rows}")


main()
