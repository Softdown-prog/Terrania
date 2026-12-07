import { expect, test } from "@playwright/test";
import { ARCHER_STARTING_GEAR, DRUID_STARTING_GEAR } from "../../src/engine/character/Equipment.ts";
import { MAP_VERSION } from "../../src/world/mapSize.ts";

const heroes = [
  { id: "knight", gear: { head: "trail-helm", chest: "quilted-vest", shield: "willow-shield", feet: "trail-boots", legs: "travel-trousers" } },
  { id: "mage", gear: { head: "apprentice-hat", chest: "apprentice-robe", feet: "apprentice-boots", legs: "apprentice-trousers" } },
  { id: "archer", gear: ARCHER_STARTING_GEAR },
  { id: "druid", gear: DRUID_STARTING_GEAR },
] as const;
interface Probe { mount: number[]; hero: number }

for (const hero of heroes) test(`${hero.id}: Alce conserva pose montada e recupera novo sprite ao desmontar`, async ({ page }, info) => {
  test.setTimeout(90_000);
  const errors: string[] = [];
  page.on("pageerror", error => errors.push(error.message));
  await page.addInitScript(({ hero, mapVersion }) => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify({ mapVersion, seed: 842136, x: 272, y: 80,
      hp: 9999, experience: 15 * 40 * 39, kills: 0, defeated: [], heroClass: hero.id, inventory: { gear: hero.gear },
      mounts: { stableTier: 2, ridingTier: 2, owned: ["warhorse", "imperial-elk"], saddled: ["imperial-elk"], active: "imperial-elk", stamina: 260 } }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, cameraMotion: false, effects: true }));
    const probe: Probe = { mount: [], hero: 0 };
    Object.assign(window, { heroMountProbe: probe });
    const draw = CanvasRenderingContext2D.prototype.drawImage;
    CanvasRenderingContext2D.prototype.drawImage = function (...args: Parameters<typeof draw>): void {
      const image = args[0];
      if (image instanceof HTMLImageElement) {
        if (image.src.endsWith("/mounts/imperial-elk.png") && args.length === 9) probe.mount.push(Number(args[1]) / 256);
        if (image.src.endsWith(`/hero-sprites/sheets/${hero.id}_locomotion.png`)) probe.hero++;
      }
      Reflect.apply(draw, this, args);
    };
  }, { hero, mapVersion: MAP_VERSION });
  await page.goto("/jogar/?modo=solo");
  const probe = () => page.evaluate(() => (window as unknown as { heroMountProbe: Probe }).heroMountProbe);
  await expect(page.locator("#mountStatus")).toContainText("Alce Imperial");
  await expect.poll(async () => (await probe()).mount.length).toBeGreaterThan(2);
  const tip = page.getByRole("button", { name: "Fechar dica" });
  if (await tip.count()) await tip.click();
  const touch = info.project.name === "android" ? await page.context().newCDPSession(page) : null;
  if (touch) {
    const box = (await page.locator("#joystick").boundingBox())!;
    await touch.send("Input.dispatchTouchEvent", { type: "touchStart", touchPoints: [{
      x: box.x + box.width * .8, y: box.y + box.height / 2, id: 1, radiusX: 3, radiusY: 3, force: 1 }] });
  } else await page.keyboard.down("d");
  await expect.poll(async () => new Set((await probe()).mount.filter(c => c > 0)).size).toBeGreaterThan(2);
  if (touch) { await touch.send("Input.dispatchTouchEvent", { type: "touchEnd", touchPoints: [] }); await touch.detach(); }
  else await page.keyboard.up("d");
  expect((await probe()).hero, "folha em pé não pode substituir a pose montada").toBe(0);
  await page.screenshot({ path: info.outputPath(`${hero.id}-mounted.png`) });
  await page.getByRole("button", { name: "Desmontar montaria", exact: true }).click();
  await expect(page.locator("#mountStatus")).toBeHidden();
  await expect.poll(async () => (await probe()).hero, { message: "novo sprite disponível volta ao desmontar" }).toBeGreaterThan(2);
  await page.screenshot({ path: info.outputPath(`${hero.id}-dismounted.png`) });
  expect(errors).toEqual([]);
});
