"""Acrescenta a 4ª linha (oeste, a criatura olhando para a esquerda de verdade) a uma folha de 3 linhas, sem refazer as outras (ADR 0237).

Uso: python3 scripts/sprites3d/add_west.py <folha.png> <pasta com west_0..west_7.png> <lado da célula> [palette] [cores]
Os quadros vêm do modo `west` do script da criatura (`... -- <pasta> <res> <amostras> west`). As três primeiras linhas ficam exatamente como estavam;
a linha nova passa pelo mesmo tratamento do `build_atlas.py` (pré-multiplica, reduz com LANCZOS). `palette` reduz só a linha nova a `cores` cores (padrão 256),
para o PNG não passar de 250 KB. Se a folha já tem 4 linhas, a quarta é trocada.
"""
import sys
from PIL import Image

COLUMNS = 8


def west_row(src: str, cell: int, palette: bool, colors: int) -> Image.Image:
    row = Image.new("RGBA", (cell * COLUMNS, cell), (0, 0, 0, 0))
    for c in range(COLUMNS):
        frame = Image.open(f"{src}/west_{c}.png").convert("RGBA")
        px = frame.load()
        for y in range(frame.height):
            for x in range(frame.width):
                p = px[x, y]
                px[x, y] = (p[0] * p[3] // 255, p[1] * p[3] // 255, p[2] * p[3] // 255, p[3])
        small = frame.resize((cell, cell), Image.LANCZOS)
        sp = small.load()
        for y in range(cell):
            for x in range(cell):
                p = sp[x, y]; a = p[3]
                sp[x, y] = (min(255, p[0] * 255 // a), min(255, p[1] * 255 // a), min(255, p[2] * 255 // a), a) if a else (0, 0, 0, 0)
        row.paste(small, (c * cell, 0))
    if palette:
        row = row.quantize(colors=colors, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert("RGBA")
    return row


def main(sheet: str, src: str, cell: int, palette: bool, colors: int) -> None:
    old = Image.open(sheet).convert("RGBA")
    assert old.width == COLUMNS * cell and old.height in (3 * cell, 4 * cell), f"folha {old.size} não é 8x3 nem 8x4 de {cell}"
    out = Image.new("RGBA", (COLUMNS * cell, 4 * cell), (0, 0, 0, 0))
    out.paste(old.crop((0, 0, old.width, 3 * cell)), (0, 0))
    out.paste(west_row(src, cell, palette, colors), (0, 3 * cell))
    out.save(sheet, optimize=True)


if __name__ == "__main__":
    a = sys.argv
    main(a[1], a[2], int(a[3]), len(a) > 4 and a[4] == "palette", int(a[5]) if len(a) > 5 else 256)
