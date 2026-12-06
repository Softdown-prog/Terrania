import { expect, test } from "@playwright/test";
import { MAP_VERSION } from "../../src/world/mapSize.ts";
import { regionalSurfaceSpawns } from "../../src/actors/RegionalMonster.ts";

const cases = [
  { kind: "basalt-golem", cx: -240, cy: -60, slot: 1, cell: 240 },
  { kind: "cliff-draconid", cx: -234, cy: 25, slot: 0, cell: 192 },
  { kind: "summit-griffin", cx: -240, cy: 36, slot: 0, cell: 192 },
  { kind: "magma-salamander", cx: -226, cy: 6, slot: 0, cell: 192 },
] as const;
const headings = [
  { view: "front", dx: 0, dy: 224, row: 0 },
  { view: "back", dx: 0, dy: -224, row: 1 },
  { view: "side", dx: 224, dy: 0, row: 2 },
  { view: "west", dx: -224, dy: 0, row: 3 },
] as const;

for (const entry of cases) for (const heading of headings) {
  test(`${entry.kind}: caminhada natural usa a vista ${heading.view} da folha 3D`, async ({ page }, info) => {
    // O relógio avança quadros reais de Canvas; CPUs sem GPU precisam do mesmo
    // orçamento usado na auditoria desktop/Android, sem alterar a simulação.
    test.setTimeout(90_000);
    const seed = 842136;
    const id = `regional:${seed}:${entry.cx}:${entry.cy}:${entry.slot}`;
    const mob = regionalSurfaceSpawns(entry.cx, entry.cy, seed).find(actor => actor.id === id);
    expect(mob?.kind).toBe(entry.kind);
    if (!mob) throw new Error("Nascimento natural ausente");
    const errors: string[] = [];
    page.on("pageerror", error => errors.push(error.message));
    await page.addInitScript(({ x, y, seed, mapVersion, kind, cell }) => {
      localStorage.setItem("terrania-origins-v1", JSON.stringify({
        mapVersion, seed, x, y, hp: 9999, kills: 0, defeated: [], experience: 15 * 40 * 39, heroClass: "knight",
      }));
      localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: .65, effects: true, cameraMotion: false }));
      // Observa drawImage do renderer real, sem trocar imagens ou criaturas.
      const draws: { row: number; col: number; determinant: number }[] = [];
      Object.assign(window, { westSpriteDraws: draws });
      const original = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (...args: Parameters<typeof original>): void {
        const image = args[0];
        if (image instanceof HTMLImageElement && image.src.endsWith(`/creatures/${kind}.png`) && args.length === 9) {
          const matrix = this.getTransform();
          draws.push({ col: Number(args[1]) / cell, row: Number(args[2]) / cell, determinant: matrix.a * matrix.d - matrix.b * matrix.c });
          if (draws.length > 3000) draws.shift();
        }
        Reflect.apply(original, this, args);
      };
    }, { x: mob.x + heading.dx, y: mob.y + heading.dy, seed, mapVersion: MAP_VERSION, kind: entry.kind, cell: entry.cell });
    await page.clock.install({ time: new Date("2026-01-01T00:00:00Z") });
    await page.clock.pauseAt(new Date("2026-01-01T00:00:01Z"));
    await page.goto("/jogar/?modo=solo");
    await expect.poll(async () => {
      await page.clock.runFor(32);
      return page.locator("canvas#game").count();
    }, { timeout: 40_000, message: "o jogo inicia enquanto o relógio de teste avança" }).toBe(1);
    await expect.poll(async () => {
      await page.clock.runFor(48);
      return page.evaluate(row => {
        const draws = (window as unknown as { westSpriteDraws: { row: number; col: number }[] }).westSpriteDraws;
        return new Set(draws.filter(draw => draw.row === row && draw.col < 6).map(draw => draw.col)).size;
      }, heading.row);
    }, { timeout: 40_000, message: "a criatura caminha com quadros diferentes da direção esperada" }).toBeGreaterThan(1);
    const tip = page.getByRole("button", { name: "Fechar dica" });
    if (await tip.count()) await tip.click();
    await page.screenshot({ path: info.outputPath(`${entry.kind}-${heading.view}.png`) });
    if (heading.view === "front") {
      await expect.poll(async () => {
        await page.clock.runFor(128);
        return page.evaluate(() => {
          const draws = (window as unknown as { westSpriteDraws: { col: number }[] }).westSpriteDraws;
          return new Set(draws.filter(draw => draw.col >= 6).map(draw => draw.col)).size;
        });
      }, { timeout: 40_000, intervals: [50], message: "o ataque natural usa os dois quadros de preparo" }).toBe(2);
      await page.screenshot({ path: info.outputPath(`${entry.kind}-preparo.png`) });
    }
    const draws = await page.evaluate(() => (window as unknown as {
      westSpriteDraws: { row: number; col: number; determinant: number }[];
    }).westSpriteDraws);
    expect(draws.every(draw => draw.determinant > 0), "V2 não espelha o corpo, inclusive oeste").toBe(true);
    expect(errors).toEqual([]);
    await info.attach("sprite-draws", { body: JSON.stringify(draws), contentType: "application/json" });
  });
}
