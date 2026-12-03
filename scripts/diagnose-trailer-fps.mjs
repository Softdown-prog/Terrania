// Diagnóstico independente da captura do trailer. Não altera gameplay nem saves.
// Uso: node scripts/diagnose-trailer-fps.mjs http://127.0.0.1:5173/jogar
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';

const url = process.argv[2];
if (!url || !/^https?:\/\//.test(url)) {
  console.error('Uso: node scripts/diagnose-trailer-fps.mjs <URL-do-jogo>');
  process.exit(2);
}
const output = resolve(process.argv[3] ?? 'artifacts/trailer-fps');
const durationMs = 8000;
await mkdir(output, { recursive: true });
const browser = await chromium.launch({ headless: true });
const results = [];
try {
  for (const recording of [false, true]) {
    const context = await browser.newContext({
      viewport: { width: 1280, height: 720 },
      ...(recording ? { recordVideo: { dir: output, size: { width: 1280, height: 720 } } } : {}),
    });
    try {
      const page = await context.newPage();
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      // Permite que o jogo carregue; a página deve iniciar o gameplay normalmente.
      await page.waitForTimeout(3000);
      const raf = await page.evaluate(async (ms) => {
        const deltas = [];
        let previous = null;
        const start = performance.now();
        await new Promise((done) => {
          const sample = (time) => {
            if (previous !== null) deltas.push(time - previous);
            previous = time;
            if (performance.now() - start >= ms) done();
            else requestAnimationFrame(sample);
          };
          requestAnimationFrame(sample);
        });
        const sorted = [...deltas].sort((a, b) => a - b);
        const percentile = (p) => sorted[Math.min(sorted.length - 1, Math.floor(p * sorted.length))] ?? null;
        return {
          samples: deltas.length,
          averageFps: Number((1000 * deltas.length / ms).toFixed(1)),
          p95FrameMs: percentile(0.95),
          framesOver50ms: deltas.filter((d) => d > 50).length,
          framesOver100ms: deltas.filter((d) => d > 100).length,
        };
      }, durationMs);
      results.push({ recording, ...raf });
      if (recording) {
        const video = page.video();
        await context.close();
        results[results.length - 1].video = await video?.path();
      }
    } finally {
      if (!recording) await context.close();
    }
  }
} finally {
  await browser.close();
}
const report = {
  url,
  durationMs,
  warning: 'Mede cadência de requestAnimationFrame da página, não FPS interno do Phaser; gravação e cenas devem ser comparáveis.',
  results,
};
await writeFile(resolve(output, 'report.json'), JSON.stringify(report, null, 2));
console.log(JSON.stringify(report, null, 2));
