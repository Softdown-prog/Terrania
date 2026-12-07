import { expect, test } from "@playwright/test";
import { build } from "esbuild";
import { caveEntranceInCell } from "../../src/world/caves.ts";
import { observeArcherSheets } from "./support/archer-sheets.ts";

let bundle: string;
declare global {
  var archerReview: {
    renderHero: typeof import("../../src/render/actors.ts").renderHero;
    drawCaveView: typeof import("../../src/render/cave.ts").drawCaveView;
    generateChunkCanvas: typeof import("../../src/render/terrain.ts").generateChunkCanvas;
    CaveRoom: typeof import("../../src/engine/rooms/CaveRoom.ts").CaveRoom;
    ATTACK_DURATION: number;
    ARCHER_STARTING_GEAR: typeof import("../../src/engine/character/Equipment.ts").ARCHER_STARTING_GEAR;
    BOWS: typeof import("../../src/engine/character/Bows.ts").BOWS;
    heroSheetUrl: typeof import("../../src/render/sprites/spriteSheet.ts").heroSheetUrl;
    loadSpriteSheet: typeof import("../../src/render/sprites/spriteSheet.ts").loadSpriteSheet;
  };
}

test.beforeAll(async () => {
  const result = await build({
    stdin: { contents: `
      import { renderHero } from "./src/render/actors.ts";
      import { drawCaveView } from "./src/render/cave.ts";
      import { generateChunkCanvas } from "./src/render/terrain.ts";
      import { CaveRoom } from "./src/engine/rooms/CaveRoom.ts";
      import { ATTACK_DURATION } from "./src/engine/combat/combat.ts";
      import { ARCHER_STARTING_GEAR } from "./src/engine/character/Equipment.ts";
      import { BOWS } from "./src/engine/character/Bows.ts";
      import { heroSheetUrl, loadSpriteSheet } from "./src/render/sprites/spriteSheet.ts";
      globalThis.archerReview = { renderHero, drawCaveView, generateChunkCanvas, CaveRoom,
        ATTACK_DURATION, ARCHER_STARTING_GEAR, BOWS, heroSheetUrl, loadSpriteSheet };
    `, resolveDir: process.cwd(), loader: "ts" },
    bundle: true, format: "iife", write: false,
  });
  bundle = result.outputFiles[0]!.text;
});

test("Arqueiro V3 no Canvas do jogo em 1×, sobre terreno e caverna", async ({ page }, info) => {
  await observeArcherSheets(page);
  await page.route("**/qa-arqueiro-v3", route => route.fulfill({
    contentType: "text/html",
    body: '<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0;background:#141a1d"><canvas></canvas></body>',
  }));
  await page.goto("/qa-arqueiro-v3");
  await page.addScriptTag({ content: bundle });
  await expect.poll(() => page.evaluate(() => ["archer_locomotion", "archer_shooting"].flatMap(name =>
    [false, true].map(mask => !!archerReview.loadSpriteSheet(archerReview.heroSheetUrl(name, mask)))).every(Boolean))).toBe(true);

  const observed = await page.evaluate(() => {
    const { renderHero, drawCaveView, generateChunkCanvas, CaveRoom, ATTACK_DURATION, ARCHER_STARTING_GEAR, BOWS } = archerReview;
    const rows = ["Sul", "Norte", "Leste", "Oeste", "Passo 1", "Passo 2", "Passo 3", "Passo 4", "Passo 5", "Passo 6",
      "Alcança", "Encaixa", "Meia puxada", "Puxada cheia", "Soltura", "Acompanha", "Retorno", "Tecido"];
    const w = 168, h = 160;
    const canvas = document.querySelector("canvas")!;
    canvas.width = 2 * w;
    canvas.height = (rows.length + 1) * h;
    const ctx = canvas.getContext("2d")!;
    const sample = document.createElement("canvas");
    sample.width = w;
    sample.height = h;
    const painter = sample.getContext("2d")!;
    const room = new CaveRoom({ id: "qa-archer", name: "Gruta das Raízes", theme: "verdant",
      kind: "stairs", x: 0, y: 0, tileX: 34, tileY: -78, seed: 842136 });
    room.monsters.clear();
    const terrain = generateChunkCanvas(0, 0, 842136);
    const look = { heroClass: "archer", equippedBow: "hunting" } as const;
    const gear = ARCHER_STARTING_GEAR;
    const attackWindup = BOWS.hunting.windup;
    const elapsedByRow = [0, 0.04, 0.07, 0.10, attackWindup, attackWindup + 0.06, attackWindup + 0.12];
    const sx = w / 2, sy = 113;
    ctx.fillStyle = "#141a1d";
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.fillStyle = "#eee";
    ctx.font = "12px system-ui";
    ctx.textAlign = "center";
    ctx.fillText("Superfície · 1×", sx, 35);
    ctx.fillText("Caverna · 1×", w + sx, 35);
    let tintDraws = 0;
    const draw = painter.drawImage.bind(painter);
    painter.drawImage = (source: CanvasImageSource, ...args: number[]) => {
      if (source instanceof HTMLCanvasElement && source.width === 160 && source.height === 160 && args.length === 4) tintDraws++;
      Reflect.apply(draw, null, [source, ...args]);
    };
    rows.forEach((label, row) => {
      const walk = row >= 4 && row <= 9;
      const elapsed = elapsedByRow[row - 10];
      const visual = {
        ...look, gear, id: `archer-review-${row}`, faceX: [0, 0, 1, -1][row] ?? -1,
        faceY: [1, -1, 0, 0][row] ?? 0, vx: walk ? -70 : 0, vy: 0,
        walkTime: walk ? (row - 3.5) * Math.PI / 3 : 0, attackWindup,
        attackTime: elapsed === undefined ? 0 : ATTACK_DURATION - elapsed,
        attackBow: elapsed === undefined ? null : "hunting" as const,
      };
      const y = (row + 1) * h;
      painter.drawImage(terrain, 24, 28, w, h, 0, 0, w, h);
      renderHero(painter, { ...visual, experimentalClothTint: row === 17 }, sx, sy, 0);
      ctx.drawImage(sample, 0, y);
      Object.assign(room.player, visual);
      drawCaveView(painter, room, room.player.x - sx, room.player.y - sy, w, h, 0, gear, "starter", look);
      ctx.drawImage(sample, w, y);
      ctx.fillStyle = "#141a1d";
      ctx.fillRect(0, y + 142, w * 2, 18);
      ctx.fillStyle = "#eee";
      ctx.fillText(label, sx, y + 154);
      ctx.fillText(row === 17 ? "Cor original" : label, w + sx, y + 154);
    });
    return { frames: [...archerSheetFrames], tintDraws };
  });
  expect(observed.frames).toEqual(expect.arrayContaining([
    ...Array.from({ length: 4 }, (_, row) => `locomotion:0:${row}`),
    ...Array.from({ length: 6 }, (_, col) => `locomotion:${col + 2}:3`),
    ...Array.from({ length: 7 }, (_, col) => `shooting:${col}:3`),
  ]));
  expect(observed.tintDraws).toBe(1);
  await page.locator("canvas").screenshot({ path: info.outputPath("arqueiro-superficie-caverna-1x.png"), scale: "css" });
});

test("Arqueiro V3 caminha na caverna da partida", async ({ page }, info) => {
  const seed = 842136;
  const entrance = caveEntranceInCell(0, 0, seed);
  if (!entrance) throw new Error("entrada de teste ausente");
  await observeArcherSheets(page);
  await page.addInitScript(({ x, y, seed }) => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify({
      mapVersion: 2, seed, x, y, hp: 85, defeated: [], heroClass: "archer",
    }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false }));
  }, { x: entrance.x, y: entrance.y, seed });
  await page.goto("/jogar/?modo=solo");
  const enter = page.locator("#talkButton");
  await expect(enter).toContainText("Entrar (E)");
  if (info.project.name === "android") await enter.tap();
  else await enter.click();
  const coords = page.locator("#coords");
  await expect(coords).toContainText("Subsolo");
  const before = await coords.textContent();
  const canvas = page.locator("canvas#game");
  await canvas.focus();
  await page.evaluate(() => archerSheetFrames.clear());
  await page.keyboard.down("a");
  try {
    await expect(coords).not.toHaveText(before!);
    await expect.poll(() => page.evaluate(() => [...archerSheetFrames].filter(frame => /^locomotion:[2-7]:3$/.test(frame)).length))
      .toBeGreaterThan(1);
  } finally {
    await page.keyboard.up("a");
  }
  await expect(coords).toContainText("Subsolo");
  await canvas.screenshot({ path: info.outputPath("arqueiro-caverna-partida.png"), scale: "css" });
});
