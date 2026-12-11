import { expect, test } from "@playwright/test";
import { build } from "esbuild";

test("Mago V03 opt-in: repouso, caminhada, saída e rota diagonal", async ({ page }) => {
  const bundle = await build({
    stdin: { contents: `
      import { paintSheetHero } from "./src/render/hero/sprites/paintHero.ts";
      import { mageV03ReleaseTip } from "./src/render/hero/sprites/mageV03.ts";
      import { loadSpriteSheet } from "./src/render/sprites/spriteSheet.ts";
      import { SpellBolts } from "./src/render/spells/SpellBolts.ts";
      import { ATTACK_DURATION } from "./src/engine/combat/combat.ts";
      import { MAGE_STARTING_GEAR } from "./src/engine/character/Equipment.ts";
      globalThis.pilot = { paintSheetHero, mageV03ReleaseTip, loadSpriteSheet, SpellBolts, ATTACK_DURATION, MAGE_STARTING_GEAR };
    `, resolveDir: process.cwd(), loader: "ts" }, bundle: true, format: "iife", write: false,
  });
  await page.route("**/qa-mago-v03?*", route => route.fulfill({ contentType: "text/html", body: "<meta name=viewport content='width=device-width'><canvas width=160 height=160></canvas>" }));
  await page.goto("/qa-mago-v03?mago=v03");
  await page.addScriptTag({ content: bundle.outputFiles[0]!.text });
  await expect.poll(() => page.evaluate(() => ["idle","walk","cast","energy"].every(n =>
    !!(window as any).pilot.loadSpriteSheet("/hero-sprites/mage-v03/" + n + ".png", true)))).toBe(true);
  const result = await page.evaluate(() => {
    const m = (window as any).pilot;
    const c = document.querySelector("canvas")!.getContext("2d")!;
    const real = c.drawImage.bind(c);
    const calls: { name: string; sx: number; sy: number }[] = [];
    c.drawImage = (image: CanvasImageSource, ...args: number[]) => {
      calls.push({ name: (image as HTMLImageElement).src?.split("/").at(-1) ?? "", sx: args[0]!, sy: args[1]! });
      (real as (...values: unknown[]) => void)(image, ...args);
    };
    const h = { heroClass: "mage", gear: m.MAGE_STARTING_GEAR, equippedStaff: "apprentice",
      faceX: 0, faceY: 1, walkTime: 5, attackTime: 0, hp: 100 };
    for (const [faceX,faceY] of [[0,1],[0,-1],[1,0],[-1,0]] as const) {
      c.setTransform(1,0,0,1,80,110);
      const p = { ...h, faceX, faceY };
      m.paintSheetHero(c, p, 0, 0);
      m.paintSheetHero(c, p, 1, 0);
      m.paintSheetHero(c, { ...p, attackTime: m.ATTACK_DURATION - .16, attackWindup: .16, attackStaff: "apprentice" }, 0, 0);
    }
    c.resetTransform();
    const b = new m.SpellBolts();
    const caster = { ...h, x: 75, y: 110, faceX: 1, faceY: 0, strikeDamage: 5,
      attackBow: null, attackStaff: "apprentice", attackTime: m.ATTACK_DURATION - .16, attackWindup: .16 };
    const target = { id: "test", x: 151, y: 149, hp: 10 };
    b.update(0,caster,[target],true);
    b.update(0,caster,[{...target,hp:5}],true);
    const rotations: number[] = [];
    const rotate = c.rotate.bind(c);
    c.rotate = a => { rotations.push(a); rotate(a); };
    b.render(c,0,0);
    const drawn = c.getImageData(0,0,160,160).data.some((a,i) => i % 4 === 3 && a > 0);
    history.replaceState(null,"","/qa-mago-v03");
    const before = calls.length;
    m.paintSheetHero(c,h,0,0);
    return { calls: calls.slice(0,before), rotations, flying: b.flying, drawn, fallback: calls.at(-1)?.name };
  });
  expect(result.calls.filter(c => c.name === "idle.png").map(c => c.sy)).toEqual([0,192,288,96]);
  expect(result.calls.filter(c => c.name === "walk.png").map(c => c.sy)).toEqual([0,192,288,96]);
  expect(result.calls.filter(c => c.name === "cast.png").map(c => [c.sx,c.sy])).toEqual([[288,0],[288,96],[288,192],[288,288]]);
  expect(result.calls.at(-1)?.name).toBe("energy.png");
  expect(result.rotations[0]).toBeGreaterThan(0);
  expect(result.rotations[0]).toBeLessThan(Math.PI/2);
  expect(result.flying).toBe(1);
  expect(result.drawn).toBe(true);
  expect(result.fallback).not.toBe("idle.png");
});
