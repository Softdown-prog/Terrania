/**
 * Moradores em 3D pré-renderizado (ADR 0254): cada NPC tem uma folha 8×4 em `public/creatures/npcs/<id>.png`, feita no Blender por `scripts/sprites3d/npc.py`
 * (um modelo paramétrico, cores e adereço de cada NPC em `scripts/sprites3d/npcs/roster.json`). Todas as folhas têm o mesmo formato e a mesma escala.
 * Linhas: frente, costas, leste, oeste. Colunas 0 a 5: caminhada (0 = parado); 6 e 7: aceno com a mão esquerda do desenho (jogador perto).
 * Sem folha (ainda carregando, falha de rede, NPC fora da lista), o desenho por código de `npcs.ts` continua valendo.
 */
import { softShadow, TAU } from "../draw.ts";
import { WALK_FRAMES, WINDUP_FULL, WINDUP_MID, type SpriteCell } from "./spriteCell.ts";
import { loadSpriteSheet, type SpriteImage } from "./spriteSheet.ts";

/** Como toda folha de NPC cabe no mundo (o mesmo para as 33): célula, escala, pés e sombra. */
export const NPC_SPRITE_LAYOUT = { cell: 96, pxPerUnit: 1.45, footX: 48, footY: 77, shadowRadius: 13 } as const;

/** Os NPCs que já têm folha (mesma lista do roster do Blender). */
export const NPC_SPRITE_IDS: readonly string[] = [
  "aela",
  "mira",
  "toren",
  "lina",
  "south-gorrak",
  "south-brutha",
  "south-zinha",
  "south-madame",
  "south-pip",
  "south-ixtal",
  "south-khemet",
  "south-sylrael",
  "south-hesh",
  "south-rukh",
  "south-marn",
  "south-mirage",
  "capital-hospedeira",
  "capital-banqueiro",
  "capital-sacerdotisa",
  "capital-mestra-arcana",
  "capital-mestre-arqueiro",
  "capital-comandante-ordem",
  "capital-morador-tome",
  "capital-morador-cecilia",
  "capital-morador-rui",
  "capital-morador-marta",
  "capital-morador-bento",
  "capital-morador-ines",
  "capital-morador-olavo",
  "capital-morador-clara",
  "travel-village",
  "travel-capital",
  "travel-south"
];
const HAS_SHEET: ReadonlySet<string> = new Set(NPC_SPRITE_IDS);

export const npcSheetUrl = (id: string): string => `/creatures/npcs/${id}.png`;

/** Vista pelo lado para onde o NPC olha (para o jogador): vertical vence quando é maior; leste e oeste são vistas renderizadas de verdade. */
export function npcSpriteRow(lookX: number, lookY: number): number {
  if (Math.abs(lookY) >= Math.abs(lookX)) return lookY < 0 ? 1 : 0;
  return lookX > 0 ? 2 : 3;
}

/** Qual célula pintar: aceno (6 e 7 alternando) com o jogador perto, passo (0 a 5) andando, senão o quadro parado. `t` em segundos, `seed` do NPC. */
export function npcSpriteCell(lookX: number, lookY: number, walking: boolean, nearby: boolean, t: number, seed: number): SpriteCell {
  const row = npcSpriteRow(lookX, lookY);
  if (nearby) return { col: Math.floor(t * 3.2) % 2 === 0 ? WINDUP_FULL : WINDUP_MID, row, mirror: false };
  if (!walking) return { col: 0, row, mirror: false };
  const phase = (((t * 7 + seed) % TAU) + TAU) % TAU;
  return { col: Math.floor(phase / TAU * WALK_FRAMES) % WALK_FRAMES, row, mirror: false };
}

/** Pinta o NPC pela folha com sombra no chão (origem em `sx, sy` = pés); devolve false se não há folha pronta, para o desenho por código assumir. */
export const paintNpcSprite = (ctx: CanvasRenderingContext2D, id: string, width: number, cell: SpriteCell, sx: number, sy: number, bob: number): boolean => {
  if (!HAS_SHEET.has(id)) return false;
  const image: SpriteImage | null = loadSpriteSheet(npcSheetUrl(id));
  const L = NPC_SPRITE_LAYOUT;
  if (!image || image.width !== 8 * L.cell || image.height !== 4 * L.cell) return false;
  ctx.save(); ctx.translate(sx, sy);
  softShadow(ctx, 0, 3.5, L.shadowRadius * Math.min(width, 1.4), 4.6, 0.38);
  const size = L.cell / L.pxPerUnit;
  ctx.drawImage(image as CanvasImageSource, cell.col * L.cell, cell.row * L.cell, L.cell, L.cell, -L.footX / L.pxPerUnit, -L.footY / L.pxPerUnit + bob, size, size);
  ctx.restore();
  return true;
};
