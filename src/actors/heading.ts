/**
 * Para onde a criatura vai, em três vistas: -1 de costas (subindo na tela), 1 de frente (descendo) e 0 de lado (o `facing` diz esquerda ou direita).
 * Só o desenho lê isto; nada aqui decide movimento. O lado ganha quando o deslocamento horizontal é de pelo menos 1/1,2 do vertical.
 */
export type Vertical = -1 | 0 | 1;
export const SIDE_BIAS = 1.2;

export function verticalHeading(dx: number, dy: number): Vertical {
  if (!Number.isFinite(dx) || !Number.isFinite(dy)) return 1;
  return Math.abs(dy) > Math.abs(dx) * SIDE_BIAS ? (dy < 0 ? -1 : 1) : 0;
}
