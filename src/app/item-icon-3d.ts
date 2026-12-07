import { ITEM_ATLAS } from './item-icon-atlas.ts';

/** Índice do ícone 3D do inventário na folha (ADR 0255); `null` quando o nome ainda não tem render (o SVG fica de reserva). */
export function itemAtlasCell(id: string): number | null {
  const i = ITEM_ATLAS.ids.indexOf(id);
  return i < 0 ? null : i;
}

/** `background-position` em % da célula `cell` (a folha usa `background-size` de `cols*100% rows*100%`). */
export function itemAtlasPosition(cell: number): string {
  const col = cell % ITEM_ATLAS.cols, row = Math.floor(cell / ITEM_ATLAS.cols);
  return `${(col / (ITEM_ATLAS.cols - 1)) * 100}% ${ITEM_ATLAS.rows > 1 ? (row / (ITEM_ATLAS.rows - 1)) * 100 : 0}%`;
}
