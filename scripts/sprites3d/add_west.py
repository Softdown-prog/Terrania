"""Acrescenta a 4ª linha (oeste, a criatura olhando para a esquerda de verdade) a uma folha de 3 linhas, sem refazer as outras (ADR 0237).

Uso: python3 scripts/sprites3d/add_west.py <folha.png> <pasta com west_0..west_7.png> <lado da célula> [palette] [cores]
Os quadros vêm do modo `west` do script da criatura (`... -- <pasta> <res> <amostras> west`). As três primeiras linhas ficam exatamente como estavam;
a linha nova usa o mesmo tratamento do `build_atlas.py` (pré-multiplicação e LANCZOS). RGBA completo é o padrão. `palette` permite quantização legada EXPLÍCITA da quarta linha a `cores` cores (padrão 256); orçamento de 1 MiB é conferido antes de sobrescrever a folha. Se a folha já tem 4 linhas, a quarta é trocada.
"""
import io
import json
import sys
from pathlib import Path
from PIL import Image

POLICY = json.loads(Path(__file__).with_name("atlas_policy.json").read_text(encoding="utf-8"))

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
    encoded = io.BytesIO()
    out.save(encoded, format="PNG", optimize=True)
    data = encoded.getvalue()
    if len(data) > POLICY["maxSheetBytes"] or out.width * out.height * 4 > POLICY["maxDecodedSheetBytes"]:
        raise ValueError("Atlas excede orçamento de 1 MiB/8 MiB decodificados; folha original preservada")
    Path(sheet).write_bytes(data)


if __name__ == "__main__":
    a = sys.argv
    if len(a) > 4 and a[4] != "palette":
        raise ValueError("Modo inválido; quantização somente com palette explícito")
    colors = int(a[5]) if len(a) > 5 else 256
    if not 2 <= colors <= 256:
        raise ValueError("Quantidade de cores fora de 2..256")
    main(a[1], a[2], int(a[3]), len(a) > 4, colors)
