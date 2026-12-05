"""Junta os quadros renderizados do Blender numa folha só (ADR 0224).

Uso: python scripts/sprites3d/build_atlas.py <pasta dos quadros> <saída.png> [lado da célula, padrão 128]

Os quadros vêm de `ice_giant.py` (`front_N.png` (de frente), `back_N.png` (de costas), `side_N.png` (de lado); N de 0 a 7: 0-5 caminhada, 6-7 preparo do arremesso).
Cada célula tem 128 x 128 px; a câmera é a mesma em todos os quadros, então os pés ficam sempre no mesmo ponto da célula (FOOT_X, FOOT_Y).
Linhas: 0 de frente (descendo), 1 de costas (subindo), 2 de lado (olhando para a direita). Colunas: os 8 quadros.
"""
import sys
from PIL import Image

CELL = int(sys.argv[3]) if len(sys.argv) > 3 else 128
ROWS = ("front", "back", "side")
COLUMNS = 8

def main(src: str, out: str) -> None:
    sheet = Image.new("RGBA", (CELL * COLUMNS, CELL * len(ROWS)), (0, 0, 0, 0))
    for r, name in enumerate(ROWS):
        for c in range(COLUMNS):
            frame = Image.open(f"{src}/{name}_{c}.png").convert("RGBA")
            # Pré-multiplica antes de reduzir: evita o halo claro nas bordas transparentes.
            px = frame.load()
            for y in range(frame.height):
                for x in range(frame.width):
                    p = px[x, y]
                    px[x, y] = (p[0] * p[3] // 255, p[1] * p[3] // 255, p[2] * p[3] // 255, p[3])
            small = frame.resize((CELL, CELL), Image.LANCZOS)
            sp = small.load()
            for y in range(CELL):
                for x in range(CELL):
                    p = sp[x, y]
                    a = p[3]
                    sp[x, y] = (min(255, p[0] * 255 // a), min(255, p[1] * 255 // a), min(255, p[2] * 255 // a), a) if a else (0, 0, 0, 0)
            sheet.paste(small, (c * CELL, r * CELL))
    sheet.save(out, optimize=True)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
