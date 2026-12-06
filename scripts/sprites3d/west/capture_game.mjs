// Capturas reais do Oeste junto ao herói. Requer npm run dev em 127.0.0.1:5173.
// Uso: node scripts/sprites3d/west/capture_game.mjs [pasta de saída]
// Não injeta entidades: só posiciona o save perto de nascimentos naturais.
import { chromium, devices } from '@playwright/test';
import { mkdirSync, writeFileSync, readFileSync } from 'node:fs';
import { resolve, join } from 'node:path';
import { createHash } from 'node:crypto';
import { regionalSurfaceSpawns } from '../../../src/actors/RegionalMonster.ts';
import { MAP_VERSION } from '../../../src/world/mapSize.ts';

const base = 'http://127.0.0.1:5173';
const out = resolve(process.argv[2] ?? 'docs/screenshots/west');
const cases = [
  { kind: 'basalt-golem', cx: -240, cy: -60, slot: 1, cell: 240 },
  { kind: 'cliff-draconid', cx: -234, cy: 25, slot: 0, cell: 192 },
  { kind: 'summit-griffin', cx: -240, cy: 36, slot: 0, cell: 192 },
  { kind: 'magma-salamander', cx: -226, cy: 6, slot: 0, cell: 192 },
];
const executablePath = process.env.CHROMIUM_PATH ?? process.env.CHROMIUM;
const browser = await chromium.launch(executablePath ? { executablePath } : {});
const captures = [];
const sha = path => createHash('sha256').update(readFileSync(path)).digest('hex');
try {
  for (const profile of ['desktop', 'android']) for (const entry of cases) {
    const seed = 842136, id = `regional:${seed}:${entry.cx}:${entry.cy}:${entry.slot}`;
    const mob = regionalSurfaceSpawns(entry.cx, entry.cy, seed).find(actor => actor.id === id);
    if (mob?.kind !== entry.kind) throw new Error(`Nascimento natural mudou: ${entry.kind}`);
    const context = await browser.newContext(profile === 'android' ? devices['Pixel 5'] : { viewport: { width: 1280, height: 720 } });
    const page = await context.newPage();
    const errors = [];
    page.on('pageerror', error => errors.push(error.message));
    await page.addInitScript(({ x, y, seed, mapVersion, kind, cell }) => {
      localStorage.setItem('terrania-origins-v1', JSON.stringify({
        mapVersion, seed, x, y, hp: 9999, experience: 23400, kills: 0, defeated: [], heroClass: 'knight',
      }));
      localStorage.setItem('terrania-preferences-v1', JSON.stringify({ zoom: 1, effects: true, cameraMotion: false }));
      const columns = [];
      Object.assign(window, { westCaptureColumns: columns });
      const original = CanvasRenderingContext2D.prototype.drawImage;
      CanvasRenderingContext2D.prototype.drawImage = function (...args) {
        const image = args[0];
        if (image instanceof HTMLImageElement && image.src.endsWith(`/creatures/${kind}.png`) && args.length === 9) {
          columns.push(Number(args[1]) / cell);
        }
        return Reflect.apply(original, this, args);
      };
    }, { x: mob.x, y: mob.y + 96, seed, mapVersion: MAP_VERSION, kind: entry.kind, cell: entry.cell });
    await page.goto(`${base}/jogar/?modo=solo`);
    await page.locator('canvas#game').waitFor();
    // Fechar os painéis pela UI, sem esconder elementos com CSS ou editar a captura.
    await page.locator('#dismissCombatHelp').waitFor({ state: 'visible' });
    await page.locator('#dismissCombatHelp').click();
    await page.locator('#dismissCombatHelp').waitFor({ state: 'hidden' });
    const quest = page.getByRole('button', { name: 'Esconder o painel da missão', exact: true });
    if (await quest.isVisible()) await quest.click();
    await page.waitForFunction(() => window.westCaptureColumns.length > 0);
    const dir = join(out, profile);
    mkdirSync(dir, { recursive: true });
    const images = [];
    for (const state of ['game', 'combate']) {
      if (state === 'combate') await page.waitForFunction(() => {
        const cols = window.westCaptureColumns;
        return cols.includes(6) && cols.includes(7);
      }, undefined, { timeout: 45000 });
      const name = `${entry.kind}-${state}.png`, path = join(dir, name);
      await page.screenshot({ path });
      images.push({ file: `${profile}/${name}`, sha256: sha(path), bytes: readFileSync(path).length });
    }
    const columns = await page.evaluate(() => [...new Set(window.westCaptureColumns)].sort());
    if (errors.length) throw new Error(JSON.stringify(errors));
    captures.push({ profile, kind: entry.kind, naturalId: id, hero: { x: mob.x, y: mob.y + 96 }, columns, images });
    console.log(`${profile}: ${entry.kind}, colunas ${columns.join(',')}`);
    await context.close();
  }
  writeFileSync(join(out, 'captures.json'), JSON.stringify({
    contract: 'TERRANIA_WEST_GAMEPLAY_CAPTURE_V1', status: 'pass',
    reproduction: 'npm run dev; node scripts/sprites3d/west/capture_game.mjs',
    environment: 'Chromium; Android emula Pixel 5, sem benchmark de aparelho físico',
    imageEditing: 'nenhuma; PNGs diretos do navegador; painéis fechados pela UI',
    captures,
  }, null, 2) + '\n');
} finally {
  await browser.close();
}
