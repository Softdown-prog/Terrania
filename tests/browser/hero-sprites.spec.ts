import { expect, test } from "@playwright/test";
import { build } from "esbuild";

let bundle: string;
test.beforeAll(async () => {
  const result = await build({
    stdin: { contents: `
      import { renderHero } from "./src/render/actors.ts";
      import { drawCaveView } from "./src/render/cave.ts";
      import { generateChunkCanvas } from "./src/render/terrain.ts";
      import { CaveRoom } from "./src/engine/rooms/CaveRoom.ts";
      import { ATTACK_DURATION } from "./src/engine/combat/combat.ts";
      import { CASTERS } from "./src/engine/character/Casters.ts";
      import { DRUID_STARTING_GEAR } from "./src/engine/character/Equipment.ts";
      import { WEAPONS } from "./src/engine/character/Weapons.ts";
      import { heroSheetUrl, loadSpriteSheet } from "./src/render/sprites/spriteSheet.ts";
      globalThis.review = { renderHero, drawCaveView, generateChunkCanvas, CaveRoom,
        ATTACK_DURATION, CASTERS, DRUID_STARTING_GEAR, WEAPONS, heroSheetUrl, loadSpriteSheet };
    `, resolveDir: process.cwd(), loader: "ts" },
    bundle: true, format: "iife", write: false,
  });
  bundle = result.outputFiles[0]!.text;
});

declare global {
  var review: {
    renderHero: typeof import("../../src/render/actors.ts").renderHero;
    drawCaveView: typeof import("../../src/render/cave.ts").drawCaveView;
    generateChunkCanvas: typeof import("../../src/render/terrain.ts").generateChunkCanvas;
    CaveRoom: typeof import("../../src/engine/rooms/CaveRoom.ts").CaveRoom;
    ATTACK_DURATION: number;
    CASTERS: typeof import("../../src/engine/character/Casters.ts").CASTERS;
    DRUID_STARTING_GEAR: typeof import("../../src/engine/character/Equipment.ts").DRUID_STARTING_GEAR;
    WEAPONS: typeof import("../../src/engine/character/Weapons.ts").WEAPONS;
    heroSheetUrl: typeof import("../../src/render/sprites/spriteSheet.ts").heroSheetUrl;
    loadSpriteSheet: typeof import("../../src/render/sprites/spriteSheet.ts").loadSpriteSheet;
  };
}

const names = ["mage_locomotion", "mage_casting", "druid_locomotion", "druid_nature_magic", "druid_reactions", "knight_locomotion", "knight_combat"];
const mageGear = { head: "apprentice-hat", chest: "apprentice-robe", legs: "apprentice-trousers", feet: "apprentice-boots" } as const;
const knightGear = { head: "trail-helm", chest: "quilted-vest", shield: "willow-shield", feet: "trail-boots", legs: "travel-trousers" } as const;

test("piloto 1× em terreno e caverna, quatro direções e estados reais de render", async ({ page }, info) => {
  await page.route("**/qa-herois", route => route.fulfill({
    contentType: "text/html",
    body: '<meta name="viewport" content="width=device-width, initial-scale=1"><body style="margin:0;background:#141a1d"><canvas></canvas></body>',
  }));
  await page.goto("/qa-herois");
  await page.addScriptTag({ content: bundle });
  await expect.poll(() => page.evaluate(names => names.flatMap(name => [false, true].map(mask =>
    !!review.loadSpriteSheet(review.heroSheetUrl(name, mask)))).every(Boolean), names)).toBe(true);
  const drawn = await page.evaluate(({ mageGear, knightGear }) => {
    const { renderHero, drawCaveView, generateChunkCanvas, CaveRoom, DRUID_STARTING_GEAR, WEAPONS, CASTERS, ATTACK_DURATION } = review;
    const canvas = document.querySelector("canvas")!;
    const w = 168, h = 160, rows = 15;
    canvas.width = w * 3;
    canvas.height = h * rows;
    const ctx = canvas.getContext("2d")!;
    const sample = document.createElement("canvas");
    sample.width = w; sample.height = h;
    const painter = sample.getContext("2d")!;
    const original = painter.drawImage.bind(painter);
    const sheets = new Set<string>();
    let tintedCells = 0;
    painter.drawImage = (source: CanvasImageSource, ...args: number[]) => {
      if (source instanceof HTMLImageElement) sheets.add(new URL(source.src).pathname);
      if (source instanceof HTMLCanvasElement && source.width === 160 && source.height === 160 && args.length === 4) tintedCells++;
      if (args.length === 8) original(source, args[0]!, args[1]!, args[2]!, args[3]!, args[4]!, args[5]!, args[6]!, args[7]!);
      else if (args.length === 4) original(source, args[0]!, args[1]!, args[2]!, args[3]!);
      else original(source, args[0]!, args[1]!);
    };
    const room = new CaveRoom({ id: "qa-hero", name: "Gruta das Raízes", theme: "verdant",
      kind: "stairs", x: 0, y: 0, tileX: 34, tileY: -78, seed: 842136 });
    room.monsters.clear();
    const terrain = generateChunkCanvas(0, 0, 842136);
    const heroes = [
      { heroClass: "mage", gear: mageGear, attackStaff: "apprentice", attackWindup: CASTERS.apprentice.windup },
      { heroClass: "druid", gear: DRUID_STARTING_GEAR, attackStaff: "branch", attackWindup: CASTERS.branch.windup },
      { heroClass: "knight", gear: knightGear, attackWeapon: "starter", attackWindup: WEAPONS.starter.windup },
    ] as const;
    const rowsText = ["Sul", "Norte", "Leste", "Oeste", "Passo 1", "Passo 2", "Passo 3", "Passo 4", "Passo 5", "Passo 6",
      "Preparo", "Saída", "Reação", "Queda", "Tecido"];
    heroes.forEach((hero, col) => rowsText.forEach((label, row) => {
      const walking = row >= 4 && row <= 9;
      const attackTime = row === 10 ? ATTACK_DURATION - hero.attackWindup / 2 :
        row === 11 ? ATTACK_DURATION - hero.attackWindup : 0;
      const visual = { ...hero, id: `hero-pilot-${col}-${row}`, faceX: [0, 0, 1, -1][row] ?? -1,
        faceY: [1, -1, 0, 0][row] ?? 0, vx: walking ? -70 : 0, vy: 0,
        walkTime: walking ? (row - 3.5) * Math.PI / 3 : 0, attackTime,
        hurtTime: row === 12 ? 0.2 : row === 13 ? 0.02 : 0, hp: row === 13 ? 0 : 100 };
      const x = col * w, y = row * h;
      if (row < 4 || row === 14) {
        painter.drawImage(terrain, 24, 28, w, h, 0, 0, w, h);
        renderHero(painter, { ...visual, experimentalClothTint: row === 14 }, 84, 113, 0);
      } else {
        Object.assign(room.player, visual);
        drawCaveView(painter, room, room.player.x - 84, room.player.y - 113, w, h, 0, hero.gear, "starter", hero);
      }
      ctx.drawImage(sample, x, y);
      ctx.fillStyle = "#141a1d"; ctx.fillRect(x, y + 142, w, 18);
      ctx.fillStyle = "#eee"; ctx.font = "11px system-ui"; ctx.textAlign = "center";
      ctx.fillText(`${["Mago", "Druida", "Cavaleiro"][col]} · ${label}`, x + w / 2, y + 154);
    }));
    return { sheets: [...sheets].sort(), tintedCells };
  }, { mageGear, knightGear });
  expect(drawn.sheets).toEqual(names.map(name => `/hero-sprites/sheets/${name}.png`).sort());
  expect(drawn.tintedCells).toBe(3);
  await page.locator("canvas").screenshot({ path: info.outputPath("herois-1x.png"), scale: "css" });
});

test("superfície do jogo carrega o sprite do equipamento real e recua ao trocar a roupa", async ({ page }, info) => {
  const requested: string[] = [];
  page.on("request", request => {
    const path = new URL(request.url()).pathname;
    if (path.startsWith("/hero-sprites/")) requested.push(path);
  });
  await page.addInitScript(gear => {
    const params = new URLSearchParams(location.search);
    const inventory = { gear: params.has("roupa-alterada") ? { ...gear, head: undefined } : gear };
    localStorage.setItem("terrania-origins-v1", JSON.stringify({
      mapVersion: 2, seed: 842136, x: 16, y: 16, hp: 80, defeated: [], heroClass: "mage", inventory,
    }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, effects: false, cameraMotion: false }));
  }, mageGear);
  const loading = page.waitForResponse(response => response.url().endsWith("/hero-sprites/sheets/mage_locomotion.png"));
  await page.goto("/jogar/?modo=solo");
  await expect(page.locator("canvas#game")).toBeVisible();
  expect((await loading).ok()).toBe(true);
  await page.locator("canvas#game").screenshot({ path: info.outputPath("mago-superficie-1x.png"), scale: "css" });
  requested.length = 0;
  await page.goto("/jogar/?modo=solo&roupa-alterada");
  const canvas = page.locator("canvas#game");
  await expect(canvas).toBeVisible();
  await canvas.screenshot({ path: info.outputPath("mago-fallback-1x.png"), scale: "css" });
  expect(requested).toEqual([]);
});
