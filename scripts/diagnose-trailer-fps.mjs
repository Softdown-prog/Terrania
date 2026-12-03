// Compara cadência de frames da jogabilidade com e sem gravação Playwright.
// Não altera estado de produção nem salva mudanças no jogo.
import { chromium } from '@playwright/test';
import { RETURNING_PLAYER_STATE } from '../tests/browser/support/returning-player.ts';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const url = process.argv[2] ?? 'http://127.0.0.1:5173/jogar';
if (!/^https?:\/\//.test(url)) throw new Error('URL inválida');
const output = resolve(process.argv[3] ?? 'artifacts/trailer-fps');
const durationMs = 10000;
await mkdir(output, { recursive: true });

const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const recording of [false, true]) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      storageState: RETURNING_PLAYER_STATE,
      ...(recording ? { recordVideo: { dir: output, size: { width: 1280, height: 720 } } } : {}),
    });
    try {
      const page = await context.newPage();
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 30000 });
      await page.waitForTimeout(3000);
      // Mesmo movimento nos dois cenários, para evitar medir apenas um canvas estático.
      await page.keyboard.down('ArrowRight');
      let raf;
      try {
        raf = await page.evaluate(async (ms) => {
          const deltas = [];
          let last = null;
          const begin = performance.now();
          await new Promise((done) => {
            const step = (t) => {
              if (last !== null) deltas.push(t - last);
              last = t;
              if (performance.now() - begin >= ms) done();
              else requestAnimationFrame(step);
            };
            requestAnimationFrame(step);
          });
          const sorted = [...deltas].sort((a,b) => a-b);
          return {
            samples: deltas.length,
            averageFps: Number((1000 * deltas.length / ms).toFixed(1)),
            p95FrameMs: sorted[Math.floor(sorted.length * .95)] ?? null,
            framesOver50ms: deltas.filter(d => d > 50).length,
            framesOver100ms: deltas.filter(d => d > 100).length,
          };
        }, durationMs);
      } finally {
        await page.keyboard.up('ArrowRight');
      }
      if (recording) {
        const video = page.video();
        await context.close();
        results.push({ recording, ...raf, video: await video?.path() });
      } else {
        results.push({ recording, ...raf });
        await context.close();
      }
    } catch (error) {
      await context.close();
      throw error;
    }
  }
} finally {
  await browser.close();
}
const report = {
  url,
  durationMs,
  note: 'Mede requestAnimationFrame sob movimento de teclado, não o FPS interno Phaser. Os resultados devem ser repetidos no mesmo hardware onde o trailer original foi gravado.',
  results,
};
await writeFile(resolve(output,'report.json'), JSON.stringify(report,null,2));
console.log(JSON.stringify(report,null,2));
