"""Junta os quadros renderizados do Blender numa folha só (ADR 0224).

Uso: python scripts/sprites3d/build_atlas.py <pasta dos quadros> <saída.png> [lado da célula, padrão 128] [palette]
`palette` (quarto argumento) é um modo legado EXPLÍCITO de quantização (256 cores ou `palette=N`, 2 a 256). Regra ADR 0261: RGBA completo por padrão, PNG otimizado sem perda, 1 MiB por folha; jamais reduzir cores automaticamente por tamanho.

Os quadros vêm de `ice_giant.py` (`front_N.png` (de frente), `back_N.png` (de costas), `side_N.png` (de lado), `west_N.png` (oeste); N de 0 a 7: 0-5 caminhada, 6-7 preparo do arremesso).
Cada célula tem 128 x 128 px; a câmera é a mesma em todos os quadros, então os pés ficam sempre no mesmo ponto da célula (FOOT_X, FOOT_Y).
Linhas: 0 de frente (descendo), 1 de costas (subindo), 2 de lado (olhando para a direita), 3 oeste (de lado olhando para a esquerda, renderizado de verdade). Colunas: os 8 quadros.
"""
import io
import json
import sys
from pathlib import Path
from PIL import Image

POLICY = json.loads(Path(__file__).with_name("atlas_policy.json").read_text(encoding="utf-8"))
if POLICY["contract"] != "TERRANIA_SPRITE_ATLAS_POLICY_V1" or POLICY["defaultColorMode"] != "RGBA":
    raise ValueError("Contrato de cor incompatível")
CELL = int(sys.argv[3]) if len(sys.argv) > 3 else 128
PALETTE_ARG = sys.argv[4] if len(sys.argv) > 4 else ""
PALETTE = PALETTE_ARG == "palette" or PALETTE_ARG.startswith("palette=")
PALETTE_COLORS = int(PALETTE_ARG.split("=", 1)[1]) if PALETTE_ARG.startswith("palette=") else 256
if PALETTE_ARG and not PALETTE:
    raise ValueError("Modo desconhecido: informe palette ou palette=N explicitamente")
if PALETTE and not 2 <= PALETTE_COLORS <= 256:
    raise ValueError("palette=N deve ter entre 2 e 256 cores")
ROWS = ("front", "back", "side", "west")   # a 4ª linha é o oeste de verdade (ADR 0237)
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
    if PALETTE:
        sheet = sheet.quantize(colors=PALETTE_COLORS, method=Image.Quantize.FASTOCTREE, dither=Image.Dither.NONE).convert("RGBA")
    # Não faz quantização automática; rejeita o orçamento antes de criar o PNG.
    encoded = io.BytesIO()
    sheet.save(encoded, format="PNG", optimize=True)
    data = encoded.getvalue()
    if len(data) > POLICY["maxSheetBytes"]:
        raise ValueError(f"Atlas RGBA excede 1 MiB ({len(data)} bytes); não reduzir cores automaticamente")
    if sheet.width * sheet.height * 4 > POLICY["maxDecodedSheetBytes"]:
        raise ValueError("Atlas excede 8 MiB de RGBA decodificado")
    Path(out).write_bytes(data)

if __name__ == "__main__":
    main(sys.argv[1], sys.argv[2])
