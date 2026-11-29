// Mede, num navegador de verdade (Chromium), quanto custa por quadro desenhar N criaturas andando, com e sem a luz comum (ADR 0090 e 0132).
// Uso: npm run perf:creatures [-- off]     ("off" desliga a luz, para ver o custo do desenho puro)
// O Chromium sem placa de vídeo (como aqui e no CI) desenha por software: é o pior caso, bom para comparar antes e depois, não para dizer quantos quadros por segundo um aparelho faz.
import { build } from "esbuild";
import { chromium } from "@playwright/test";

const lit = process.argv[2] !== "off";
const bundle = await build({
  stdin: {
    contents: `
      import { renderRegionalCreature } from "./src/render/regionalCreatures.ts";
      import { beginLightingFrame, setLightingEnabled } from "./src/render/lighting/litSprite.ts";
      import { poolStats, resetPool } from "./src/render/lighting/spritePool.ts";
      globalThis.K = { renderRegionalCreature, beginLightingFrame, setLightingEnabled, poolStats, resetPool };`,
    resolveDir: process.cwd(), loader: "ts",
  },
  bundle: true, format: "iife", write: false, logLevel: "error",
});
// Onde o Chromium do Playwright não está instalado, `CHROME_PATH=/caminho/do/chromium` aponta para um que já exista.
const browser = await chromium.launch(process.env.CHROME_PATH ? { executablePath: process.env.CHROME_PATH } : {});
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });
await page.setContent("<body><canvas id=c width=1280 height=720></canvas></body>");
await page.addScriptTag({ content: bundle.outputFiles[0].text });
const result = await page.evaluate(({ counts, lit }) => {
  const K = globalThis.K, ctx = document.getElementById("c").getContext("2d");
  const kinds = ["giant-rat", "cave-bat", "root-spider", "moss-slime", "vine-snake", "root-beetle", "wild-boar", "gray-wolf", "walking-mushroom", "living-root"];
  const out = {};
  for (const n of counts) {
    K.resetPool(); K.setLightingEnabled(lit);
    const frames = [];
    for (let f = 0; f < 360; f++) {
      const time = f / 60, t0 = performance.now();
      ctx.clearRect(0, 0, 1280, 720); ctx.save(); ctx.scale(1.5, 1.5);
      K.beginLightingFrame();
      for (let i = 0; i < n; i++) {
        const m = { kind: kinds[i % kinds.length], hp: 20, id: "m" + i, moving: 1, motionPhase: time * 7 + i, facing: i % 2 ? 1 : -1 };
        K.renderRegionalCreature(ctx, m, 40 + (i % 12) * 65, 80 + Math.floor(i / 12) * 90, time);
      }
      ctx.restore();
      frames.push(performance.now() - t0);
    }
    const warm = frames.slice(60).sort((a, b) => a - b), q = p => warm[Math.min(warm.length - 1, Math.floor(warm.length * p))];
    out[n] = { mean: warm.reduce((a, b) => a + b, 0) / warm.length, p50: q(.5), p95: q(.95), p99: q(.99), max: warm.at(-1), over: warm.filter(x => x > 16.7).length / warm.length, cache: K.poolStats().frames };
  }
  return out;
}, { counts: [10, 20, 40, 80], lit });
console.log(lit ? "Com a luz comum:" : "Sem a luz comum:");
for (const [n, r] of Object.entries(result)) console.log(`${n.padStart(3)} criaturas  média ${r.mean.toFixed(1)} ms  p50 ${r.p50.toFixed(1)}  p95 ${r.p95.toFixed(1)}  p99 ${r.p99.toFixed(1)}  máx ${r.max.toFixed(1)}  | quadros acima de 16,7 ms: ${(r.over * 100).toFixed(0)}%  | quadros no cache: ${r.cache}`);
await browser.close();
