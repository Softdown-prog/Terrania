import type { HeroVisual } from "../../actors.ts";
import { TAU, clamp01 } from "../../draw.ts";
import { ATTACK_DURATION } from "../../../engine/combat/combat.ts";
import { DEFAULT_STAFF, type StaffId } from "../../../engine/character/Staves.ts";
import { MAGE_STARTING_GEAR, type GearState } from "../../../engine/character/Equipment.ts";
import { loadSpriteSheet, mageV03SheetUrl } from "../../sprites/spriteSheet.ts";
import { STAFF_CRYSTAL } from "./mageV03Anchors.ts";

const CELL = 96, SCALE = 70 / 65;
const PIVOT_X = 48, PIVOT_Y = 76;
// Repouso/caminhada: câmera sul, leste, norte, oeste. Direção de tela
// para leste é a câmera oeste. O atlas de ataque já está em ordem do jogo.
const LOCOMOTION_ROWS = [0, 2, 3, 1] as const;
const CLOTHES = ["head", "chest", "legs", "feet"] as const;
const optsIn = () => typeof window !== "undefined" &&
  new URLSearchParams(window.location.search).get("mago") === "v03";

export function mageV03Kit(gear: GearState | undefined, staff: StaffId | undefined): boolean {
  return optsIn() && (staff ?? DEFAULT_STAFF) === DEFAULT_STAFF && !!gear &&
    CLOTHES.every(slot => gear[slot] === MAGE_STARTING_GEAR[slot]) &&
    Object.entries(gear).every(([slot, item]) => item === MAGE_STARTING_GEAR[slot as keyof GearState]);
}

const rowFor = (faceX: number, faceY: number): 0 | 1 | 2 | 3 =>
  Math.abs(faceX) > Math.abs(faceY) ? (faceX < 0 ? 3 : 2) : (faceY < 0 ? 1 : 0);

function castColumn(attackTime: number, windup: number): number | null {
  if (!(attackTime > 0 && attackTime <= ATTACK_DURATION && windup > 0 && windup < ATTACK_DURATION)) return null;
  const elapsed = ATTACK_DURATION - attackTime;
  return elapsed + 1e-9 < windup ? Math.min(2, Math.floor(3 * elapsed / windup)) :
    3 + Math.min(4, Math.floor(5 * clamp01((elapsed - windup) / (ATTACK_DURATION - windup))));
}

const asTip = (point: readonly [number, number]) =>
  ({ x: (point[0] - PIVOT_X) * SCALE, y: (point[1] - PIVOT_Y) * SCALE });
const sheet = (name: "idle" | "walk" | "cast" | "energy", width: number, height: number) => {
  const image = loadSpriteSheet(mageV03SheetUrl(name), true);
  return image?.width === width && image.height === height ? image : null;
};

export function mageV03ReleaseTip(faceX: number, faceY: number, attackTime: number, windup: number) {
  const col = castColumn(attackTime, windup);
  return col !== null && sheet("cast", 768, 384) ? asTip(STAFF_CRYSTAL[rowFor(faceX, faceY)][col]!) : null;
}

export function paintMageV03(ctx: CanvasRenderingContext2D, player: HeroVisual, moving: number, time: number): boolean {
  if (player.heroClass !== "mage" || player.ride || player.experimentalClothTint ||
      (player.hurtTime ?? 0) > 0 || (player.hp ?? 1) <= 0 ||
      !mageV03Kit(player.gear, player.equippedStaff)) return false;
  const row = rowFor(player.faceX, player.faceY);
  const attack = player.attackTime > 0;
  if (attack && player.attackStaff !== DEFAULT_STAFF) return false;
  const cast = attack ? castColumn(player.attackTime, player.attackWindup ?? 0) : null;
  if (attack && cast === null) return false;
  const walking = !attack && moving > 0.05;
  const phase = ((player.walkTime % TAU) + TAU) % TAU;
  const col = cast ?? (walking ? Math.floor(phase * 8 / TAU) : Math.floor(Math.max(time, 0) / 1.1) % 2);
  const image = sheet(attack ? "cast" : walking ? "walk" : "idle", walking || attack ? 768 : 192, 384);
  if (!image) return false;
  const sourceRow = attack ? row : LOCOMOTION_ROWS[row];
  ctx.save();
  ctx.imageSmoothingEnabled = true;
  ctx.drawImage(image as CanvasImageSource, col * CELL, sourceRow * CELL, CELL, CELL, -PIVOT_X * SCALE, -PIVOT_Y * SCALE, CELL * SCALE, CELL * SCALE);
  if (cast === 1 || cast === 2) {
    const bolt = sheet("energy",384,96);
    const tip = asTip(STAFF_CRYSTAL[row][cast]);
    const size = cast === 1 ? 8 : 13;
    if (bolt) ctx.drawImage(bolt as CanvasImageSource, 67, 15, 18, 18, tip.x - size / 2, tip.y - size / 2, size, size);
  }
  ctx.restore();
  return true;
}

export function paintMageV03Bolt(ctx: CanvasRenderingContext2D, progress: number): boolean {
  const image = sheet("energy",384,96);
  if (!image) return false;
  const frame = Math.floor(clamp01(progress) * 7);
  const width = 23 + 21 * Math.min(1, progress * 3);
  ctx.imageSmoothingEnabled = true;
  // O centro brilhante está em (76, 24) dentro da célula original.
  ctx.drawImage(image as CanvasImageSource, frame % 4 * 96, (frame >> 2) * 48, 96, 48, -width * 76 / 96, -width / 4, width, width / 2);
  return true;
}
