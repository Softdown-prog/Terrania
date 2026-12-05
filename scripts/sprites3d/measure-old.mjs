// Mede o desenho por código (antigo) de cada espécie: largura e altura em unidades do mundo, de lado (união dos 6 passos) e de frente.
// Serve à norma de escala (docs/CRIATURAS_3D.md): o sprite 3D novo ocupa o mesmo espaço. Rode ANTES de registrar a folha da espécie.
// Uso:  node scripts/sprites3d/measure-old.mjs <espécie> [espécie...]     (imprime `oldDrawingWidthUnits` e a altura)
import { build } from "esbuild";
import { chromium } from "@playwright/test";
import { resolve } from "node:path";

const kinds = process.argv.slice(2);
if (kinds.length === 0) { console.error("uso: measure-old.mjs <espécie> [espécie...]"); process.exit(1); }
const root = resolve(import.meta.dirname, "../..");
const bundle = await build({ stdin: { contents: `
  import { renderRegionalCreature } from "./src/render/regionalCreatures.ts";
  import { CREATURE_CATALOG } from "./src/actors/CreatureCatalog.ts";
  globalThis.R = renderRegionalCreature; globalThis.MAXHP = (k) => CREATURE_CATALOG[k].maxHp;`, resolveDir: root, loader: "ts" }, bundle: true, format: "iife", write: false, logLevel: "error" });
const br = await chromium.launch({ executablePath: process.env.CHROMIUM ?? "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const page = await br.newPage();
await page.setContent("<canvas id=c width=800 height=800></canvas>");
await page.addScriptTag({ content: bundle.outputFiles[0].text });
const out = await page.evaluate((kinds) => {
  const c = document.getElementById("c"), x = c.getContext("2d"), S = 4, FX = 400, FY = 600;   // pés em (400, 600), 4 px por unidade
  const bbox = (cs) => {
    let x0 = 1e9, x1 = -1e9, y0 = 1e9, y1 = -1e9;
    for (const a of cs) {
      x.setTransform(1, 0, 0, 1, 0, 0); x.clearRect(0, 0, 800, 800); x.setTransform(S, 0, 0, S, 0, 0);
      R(x, { kind: a.kind, hp: MAXHP(a.kind), id: "m", motionPhase: 0, moving: 0, ...a }, FX / S, FY / S, 1);
      const d = x.getImageData(0, 0, 800, 800).data;
      for (let j = 0; j < 800; j++) for (let i = 0; i < 800; i++) if (d[(j * 800 + i) * 4 + 3] > 150) { if (i < x0) x0 = i; if (i > x1) x1 = i; if (j < y0) y0 = j; if (j > y1) y1 = j; }
    }
    return { width: +((x1 - x0 + 1) / S).toFixed(1), height: +((FY - y0) / S).toFixed(1) };
  };
  return kinds.map((k) => ({
    kind: k,
    side: bbox([0, 1, 2, 3, 4, 5].map((n) => ({ kind: k, vertical: 0, facing: 1, moving: 1, motionPhase: n * Math.PI / 3 + .05 }))),
    sideStill: bbox([{ kind: k, vertical: 0, facing: 1 }]),
    front: bbox([{ kind: k, vertical: 1 }]),
  }));
}, kinds);
for (const o of out) console.log(JSON.stringify(o));
await br.close();
