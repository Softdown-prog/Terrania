import process from "node:process";
import { createRequire } from "node:module";
import { RETURNING_PLAYER_STATE } from "../tests/browser/support/returning-player.ts";
import { runAtlasJourney } from "./browser-journey.mjs";

const started = performance.now();
const report = { scenario: "atlas-go-to", unit: "tile", toleranceTiles: 0,
  requested: null, selected: null, initial: null, final: null, notice: null,
  status: "failed", reason: "invalid-input", elapsedMs: 0 };
let browser;
let deadline;
try {
  const [originInput, rawX, rawY, rawTimeout = "120"] = process.argv.slice(2);
  const origin = new URL(originInput);
  if (process.argv.length > 6 || !["http:", "https:"].includes(origin.protocol) ||
      !["localhost", "127.0.0.1", "[::1]"].includes(origin.hostname) ||
      origin.href !== origin.origin + "/" || !process.env.CHROMIUM_PATH)
    throw Error("Informe uma origem loopback e CHROMIUM_PATH para o executável instalado.");
  const integer = value => /^-?\d+$/.test(value) && Number.isSafeInteger(Number(value));
  if (![rawX, rawY, rawTimeout].every(integer) || Number(rawTimeout) < 1 || Number(rawTimeout) > 300)
    throw Error("Uso: browser-cli.mjs ORIGEM_LOCAL TILE_X TILE_Y [SEGUNDOS: 1–300]");
  report.requested = { x: Number(rawX), y: Number(rawY) };
  report.reason = "navigation-failed";
  const budget = Number(rawTimeout) * 1000;
  const remaining = () => Math.max(1, budget - (performance.now() - started));
  const { chromium } = createRequire(import.meta.url)("playwright");
  browser = await chromium.launch({ executablePath: process.env.CHROMIUM_PATH, timeout: remaining() });
  report.chromium = browser.version();
  deadline = setTimeout(() => {
    report.reason = "timeout";
    void browser.close().catch(() => {});
  }, remaining());
  const context = await browser.newContext({ viewport: { width: 1280, height: 900 },
    serviceWorkers: "block", storageState: { cookies: [], origins: [{
      ...RETURNING_PLAYER_STATE.origins[0], origin: origin.origin,
    }] } });
  await context.route("**/*", async route => {
    if (new URL(route.request().url()).origin !== origin.origin) return route.abort();
    if (!route.request().isNavigationRequest()) return route.continue();
    const response = await route.fetch({ maxRedirects: 0, timeout: remaining() });
    if (response.status() >= 300 && response.status() < 400) return route.abort();
    await route.fulfill({ response });
  });
  await context.routeWebSocket("**/*", socket => socket.close());
  const page = await context.newPage();
  page.setDefaultTimeout(remaining());
  await runAtlasJourney(page, origin.origin, report);
  if (report.reason === "arrived") report.status = "passed";
} catch (error) {
  if (error.name === "TimeoutError") report.reason = "timeout";
  report.detail = error.message;
} finally {
  clearTimeout(deadline);
  await browser?.close();
  report.elapsedMs = Math.round(performance.now() - started);
  report.exitCode = report.status === "passed" ? 0 : report.reason === "invalid-input" ? 2 : 1;
  console.log(JSON.stringify(report));
  process.exitCode = report.exitCode;
}
