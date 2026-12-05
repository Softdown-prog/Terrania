// Grava ~17 s do herói contra uma criatura no jogo de verdade, num Chromium de teste (docs/CRIATURAS_3D.md).
// Precisa de `npm run dev` rodando (127.0.0.1:5173). Uso:
//   node scripts/sprites3d/record-fight.mjs '<nome na lista de batalha>' <heroX> <heroY> <knight|mage> <pasta de saída>
// (heroX/heroY vêm do find-spawn.mts; o herói começa a ~230 px da criatura e anda até ela). Gera *.webm e capturas a..d.png.
// Converta o trecho útil: ffmpeg -ss <início impresso> -i x.webm -t 17 -r 30 -c:v libx264 -pix_fmt yuv420p fight.mp4
import { chromium } from "@playwright/test";

const [label, hx, hy, heroClass = "knight", outDir = "."] = process.argv.slice(2);
if (!label || hx === undefined || hy === undefined) { console.error("uso: record-fight.mjs '<nome>' <heroX> <heroY> [knight|mage] [pasta]"); process.exit(1); }
const hero = { x: Number(hx), y: Number(hy) };
const br = await chromium.launch({ executablePath: process.env.CHROMIUM ?? "/opt/pw-browsers/chromium", args: ["--no-sandbox", "--use-gl=swiftshader"] });
const ctx = await br.newContext({ viewport: { width: 960, height: 540 }, deviceScaleFactor: 1, recordVideo: { dir: outDir, size: { width: 960, height: 540 } } });
const page = await ctx.newPage();
const errors = []; page.on("pageerror", e => errors.push(e.message)); page.on("console", m => { if (m.type() === "error") errors.push(m.text()); });
// Herói forte (nível ~40) e com vida de sobra: o vídeo mostra a criatura, não a morte do herói.
const save = { seed: 842136, x: hero.x, y: hero.y, hp: 9999, kills: 0, defeated: [], experience: 15 * 40 * 39, ...(heroClass === "mage" ? { heroClass: "mage" } : {}) };
await page.addInitScript(([s]) => {
  localStorage.setItem("terrania-origins-v1", JSON.stringify(s));
  localStorage.setItem("terrania-preferences-v1", JSON.stringify({ zoom: 1.25, effects: true, cameraMotion: false }));
}, [save]);
const t0 = Date.now();
await page.goto("http://127.0.0.1:5173/jogar/?modo=solo");
await page.locator("canvas#game").waitFor();
await page.waitForTimeout(1500);
const tip = page.getByRole("button", { name: "Fechar dica" });
if (await tip.count()) await tip.click();
console.log("início do vídeo (s):", (Date.now() - t0) / 1000);
await page.waitForTimeout(1500);
await page.keyboard.down("a"); await page.waitForTimeout(900); await page.keyboard.up("a");   // entra no alcance (criatura à esquerda)
await page.waitForTimeout(1800);                                                              // ela vem andando
await page.screenshot({ path: `${outDir}/a.png` });
const target = page.locator(`text=${label}`).first();
await target.click();                                                                         // seleciona o alvo: o herói vai e ataca
await page.waitForTimeout(6000);
await page.screenshot({ path: `${outDir}/b.png` });
await page.keyboard.down("d"); await page.waitForTimeout(2200); await page.keyboard.up("d");  // foge: ela persegue
await page.screenshot({ path: `${outDir}/c.png` });
await target.click().catch(() => {});
await page.waitForTimeout(5500);
await page.screenshot({ path: `${outDir}/d.png` });
console.log("erros do navegador:", JSON.stringify(errors));
await ctx.close(); await br.close();
