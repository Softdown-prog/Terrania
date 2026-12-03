// Diagnóstico isolado de captura. Não muda gameplay nem dados de produção.
// Uso: node --experimental-strip-types scripts/compare-trailer-capture.mjs [URL] [PASTA]
import { chromium } from '@playwright/test';
import { RETURNING_PLAYER_STATE } from '../tests/browser/support/returning-player.ts';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const url = process.argv[2] ?? 'http://127.0.0.1:5173/jogar';
if (!/^https?:\/\//.test(url)) throw new Error('URL inválida');
const out = resolve(process.argv[3] ?? 'artifacts/trailer-capture-comparison');
await mkdir(out, { recursive: true });
const durationMs = 10000;
const profiles = [
  { name: 'chromium-default', args: [] },
  { name: 'chromium-swiftshader', args: ['--use-gl=angle', '--use-angle=swiftshader'] },
];
const results = [];
for (const profile of profiles) {
  const browser = await chromium.launch({ headless: true, args: profile.args });
  try {
    for (const recording of [false, true]) {
      const context = await browser.newContext({
        viewport: { width: 1280, height: 720 },
        storageState: RETURNING_PLAYER_STATE,
        ...(recording ? { recordVideo: { dir: out, size: { width: 1280, height: 720 } } } : {}),
      });
      try {
        const page = await context.newPage();
        await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
        await page.locator('canvas').first().waitFor({ state: 'visible', timeout: 30000 });
        await page.waitForTimeout(3000);
        const renderer = await page.evaluate(() => {
          const canvas = document.createElement('canvas');
          const gl = canvas.getContext('webgl');
          if (!gl) return { webgl: false };
          const ext = gl.getExtension('WEBGL_debug_renderer_info');
          return { webgl: true, renderer: ext ? gl.getParameter(ext.UNMASKED_RENDERER_WEBGL) : 'não disponível' };
        });
        await page.keyboard.down('ArrowRight');
        let frames;
        try {
          frames = await page.evaluate(async ms => {
            const intervals = [];
            const started = performance.now();
            let previous;
            await new Promise(done => {
              const tick = t => {
                if (previous !== undefined) intervals.push(t - previous);
                previous = t;
                if (performance.now() - started >= ms) done();
                else requestAnimationFrame(tick);
              };
              requestAnimationFrame(tick);
            });
            const elapsedMs = performance.now() - started;
            const ordered = [...intervals].sort((a,b) => a-b);
            return {
              samples: intervals.length,
              elapsedMs: Math.round(elapsedMs),
              averageFps: Number((intervals.length * 1000 / elapsedMs).toFixed(1)),
              p95FrameMs: ordered[Math.min(ordered.length - 1, Math.floor(ordered.length * .95))] ?? null,
              framesOver50ms: intervals.filter(x => x > 50).length,
              framesOver100ms: intervals.filter(x => x > 100).length,
            };
          }, durationMs);
        } finally {
          await page.keyboard.up('ArrowRight');
        }
        const video = page.video();
        await context.close();
        results.push({ profile: profile.name, recording, renderer, ...frames, video: video ? await video.path() : null });
      } catch (error) {
        await context.close().catch(() => {});
        throw error;
      }
    }
  } finally {
    await browser.close();
  }
}
const report = {
  url, durationMs, results,
  note: 'Medição de requestAnimationFrame, não FPS interno do Phaser. Compare no mesmo hardware da gravação original. Sucesso do comando não garante fluidez.',
};
await writeFile(resolve(out, 'comparison.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
