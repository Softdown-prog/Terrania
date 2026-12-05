import { expect, test } from "@playwright/test";
import { MAP_VERSION } from "../../src/world/mapSize.ts";

test("Golem de Basalto gerado no Oeste acerta o herói no jogo solo", async ({ page }, info) => {
  const android = info.project.name === "android";
  const seed = 842136;
  // Neste trecho de pico rochoso, o Golem nasce seis tiles a leste do save.
  // Só a posição inicial do herói vem do save. A criatura vem do gerador do jogo.
  const golemId = `regional:${seed}:-230:5:0`;
  await page.addInitScript(({ seed, mapVersion }) => {
    localStorage.setItem("terrania-origins-v1", JSON.stringify({
      seed, mapVersion, x: -117744, y: 2832, hp: 100, kills: 0, defeated: [],
    }));
    localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1, cameraMotion: false }));
  }, { seed, mapVersion: MAP_VERSION });

  const time = new Date("2026-01-01T00:00:00Z");
  await page.clock.install({ time });
  await page.clock.pauseAt(new Date(time.getTime() + 1000));
  await page.goto("/jogar/?modo=solo");

  const canvas = page.locator("canvas#game");
  const hp = page.locator("#hpText");
  const coords = page.locator("#coords");
  const toggle = page.locator("#battleToggle");
  const golem = page.locator(`.battle-entry[data-creature-id="${golemId}"]`);
  await expect.poll(async () => {
    await page.clock.runFor(32);
    return canvas.count();
  }, { intervals: [50] }).toBe(1);
  if (android) await toggle.tap();
  await expect.poll(async () => {
    await page.clock.runFor(32);
    return golem.evaluateAll(rows => rows[0]?.getAttribute("aria-label") ?? "");
  }, { intervals: [50], message: "o Golem natural aparece na Battle List" }).toContain("Selecionar Golem de Basalto");
  await expect(page.locator(".battle-entry")).toHaveCount(1);
  await expect(coords).toHaveText("X -3680 · Y 88");
  await expect(hp).toHaveText("100 / 100");

  if (android) {
    await toggle.tap();
    await page.clock.runFor(16);
    const bounds = (await canvas.boundingBox())!;
    await canvas.tap({ position: { x: bounds.width / 2 + 32, y: bounds.height / 2 } });
    await page.clock.runFor(240);
  } else {
    await page.keyboard.down("d");
    await page.clock.runFor(180);
    await page.keyboard.up("d");
  }
  await expect(coords).toHaveText("X -3679 · Y 88");

  // A pedrada causa 21 de dano. Um golpe de contato causaria 28.
  await expect.poll(async () => {
    await page.clock.runFor(80);
    return hp.textContent();
  }, { intervals: [50], message: "o Golem causa dano após a aproximação" }).not.toBe("100 / 100");
  expect(await hp.textContent(), "o primeiro golpe é a pedrada do Golem").toBe("79 / 100");
});
