import { JOURNEY_MESSAGES as notices } from "../src/game/messages/journeyMessages.ts";

function tile(text) {
  const match = /X\s+(-?\d+)\s+·\s+Y\s+(-?\d+)/.exec(text);
  if (!match) throw Error("Coordenadas ausentes no HUD: " + text);
  return { x: Number(match[1]), y: Number(match[2]) };
}
const equal = (a, b) => a.x === b.x && a.y === b.y;

export async function runAtlasJourney(page, origin, report) {
  await page.goto(origin + "/jogar/?modo=solo", { waitUntil: "domcontentloaded" });
  const coords = page.locator("#coords");
  await page.locator("canvas#game").waitFor();
  await coords.filter({ hasText: /X\s+-?\d+/ }).waitFor({ state: "attached" });
  report.initial = report.final = tile(await coords.textContent());
  for (const id of ["gameMenuButton", "inventoryButton", "inventoryTabMap", "mapScaleNearby"])
    await page.locator("#" + id).click();
  const canvas = page.locator("#worldAtlasCanvas");
  await canvas.scrollIntoViewIfNeeded();
  const rect = await canvas.boundingBox();
  const span = Number((await page.locator("#atlasScaleDetails").innerText()).match(/(\d+) tiles/)?.[1]);
  if (!rect || !(span > 0)) throw Error("Quadro dos Arredores indisponível.");
  const fraction = axis => .5 + (report.requested[axis] + .5 - report.initial[axis]) / span;
  const x = fraction("x"), y = fraction("y");
  if (Math.min(x, y) <= 0 || Math.max(x, y) >= 1) throw Error("Destino fora dos Arredores.");
  await page.mouse.click(rect.x + rect.width * x, rect.y + rect.height * y);
  report.selected = tile(await page.locator("#atlasTravelTarget").innerText());
  if (!equal(report.requested, report.selected)) throw Error("O Atlas selecionou outro tile.");
  await page.locator("#atlasTravelGo").click();
  for (;;) {
    const state = await page.evaluate(() => ({
      coords: document.querySelector("#coords")?.textContent ?? "",
      notice: document.querySelector("#gameNotice span")?.textContent?.trim() ?? "",
      traveling: !!document.querySelector("#journeyBar"),
    }));
    report.final = tile(state.coords);
    report.notice = state.notice;
    if (state.notice.includes(notices.blocked) || state.notice.includes(notices.stuck)) {
      report.reason = "blocked";
      return;
    }
    if (!state.traveling && state.notice.includes(notices.arrived)) {
      report.reason = equal(report.final, report.requested) ? "arrived" : "wrong-destination";
      return;
    }
    if ([notices.danger, notices.cancelled, notices.down, notices.outside, notices.here]
      .some(message => state.notice.includes(message))) return;
    await page.waitForTimeout(150);
  }
}
