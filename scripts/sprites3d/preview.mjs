// Prévia lado a lado para o dono aprovar (docs/CRIATURAS_3D.md): para cada espécie, uma linha com o desenho por código (antigo) e outra com o 3D,
// pelo MESMO desenhador do jogo (renderRegionalCreature), em 3x, com uma régua do tamanho do herói (37 unidades).
// Uso:  node scripts/sprites3d/preview.mjs <saída.png> <espécie> [espécie...]
import { build } from "esbuild";
import { chromium } from "@playwright/test";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { resolve } from "node:path";

const [out, ...kinds] = process.argv.slice(2);
if (!out || kinds.length === 0) { console.error("uso: preview.mjs <saída.png> <espécie> [espécie...]"); process.exit(1); }
const root = resolve(import.meta.dirname, "../..");
const bundle = await build({ stdin: { contents: `
  import { renderRegionalCreature } from "./src/render/regionalCreatures.ts";
  import { CREATURE_CATALOG } from "./src/actors/CreatureCatalog.ts";
  globalThis.R = renderRegionalCreature; globalThis.MAXHP = (k) => CREATURE_CATALOG[k].maxHp;`, resolveDir: root, loader: "ts" }, bundle: true, format: "iife", write: false, logLevel: "error" });
const COLS = 11, CELLW = 110, ROWH = 130, SCALE = 3;
const W = COLS * CELLW + 90, H = kinds.length * 2 * ROWH + 20;
const br = await chromium.launch({ executablePath: process.env.CHROMIUM ?? "/opt/pw-browsers/chromium", args: ["--no-sandbox"] });
const page = await br.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE });
await page.route("http://t.local/**", r => {
  const f = new URL(r.request().url()).pathname;
  if (f.endsWith(".png") && existsSync(`${root}/public${f}`)) return r.fulfill({ body: readFileSync(`${root}/public${f}`), contentType: "image/png" });
  return r.fulfill({ body: `<body style="margin:0"><canvas id=c width=${W * SCALE} height=${H * SCALE} style="width:${W}px;height:${H}px"></canvas></body>`, contentType: "text/html" });
});
await page.goto("http://t.local/");
await page.addScriptTag({ content: bundle.outputFiles[0].text });
await page.evaluate(async ({ kinds, CELLW, ROWH, SCALE, W, H }) => {
  const c = document.getElementById("c"), x = c.getContext("2d");
  x.fillStyle = "#e3ecf3"; x.fillRect(0, 0, W * SCALE, H * SCALE); x.scale(SCALE, SCALE);
  // Colunas: parado de frente, de costas, 6 quadros de lado andando (leste), o preparo do golpe no auge e, no fim, o oeste: andando e preparo (linha 4 da folha, ADR 0236).
  const cases = [{ vertical: 1 }, { vertical: -1 }, ...[0, 1, 2, 3, 4, 5].map(n => ({ vertical: 0, facing: 1, moving: 1, motionPhase: n * Math.PI / 3 + .05 })), { vertical: 0, facing: 1, casting: 1 }, { vertical: 0, facing: -1, moving: 1, motionPhase: 2 * Math.PI / 3 + .05 }, { vertical: 0, facing: -1, casting: 1 }];
  const paintRow = (kind, ki, row) => {
    const y = 20 + (ki * 2 + row) * ROWH + ROWH - 30;
    x.fillStyle = "#44546a"; x.font = "10px sans-serif"; x.fillText(`${kind}: ${row ? "3D" : "antigo (por código)"}`, 4, y - ROWH + 40);
    cases.forEach((cs, i) => R(x, { kind, hp: MAXHP(kind), id: "p" + i, motionPhase: 0, moving: 0, ...cs }, 70 + i * CELLW, y, 1));
    x.strokeStyle = "#c0504d"; x.lineWidth = 1; x.beginPath(); x.moveTo(W - 14, y); x.lineTo(W - 14, y - 37); x.moveTo(W - 20, y - 37); x.lineTo(W - 8, y - 37); x.stroke();   // régua: o herói (37)
  };
  kinds.forEach((k, ki) => paintRow(k, ki, 0));      // 1ª passada: as folhas ainda não chegaram, então sai o desenho por código
  await new Promise(r => setTimeout(r, 600));        // o carregamento das folhas começou na 1ª passada
  kinds.forEach((k, ki) => paintRow(k, ki, 1));      // 2ª passada: já com a folha 3D
}, { kinds, CELLW, ROWH, SCALE, W, H });
const png = await page.locator("canvas#c").screenshot({ type: "png" });
writeFileSync(out, png);
await br.close();
