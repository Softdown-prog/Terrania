/**
 * Captura promocional REAL em navegador, sem modificar o jogo.
 * Executar com Node 24: node --experimental-strip-types scripts/trailer/capture.mjs
 * A gravação é local no GitHub runner e não utiliza saves ou dados de produção.
 */
import { chromium } from '@playwright/test';
import { mkdir, writeFile } from 'node:fs/promises';
import path from 'node:path';
import { browserEncounter, SEED } from '../../tests/helpers/browserEncounter.ts';
import { caveEntranceInCell } from '../../src/world/caves.ts';
import { CAPITAL_CITIZENS } from '../../src/npcs/center/capital/index.ts';
import { centerSurfaceSpawns } from '../../src/actors/centerSpawns.ts';

const output = path.resolve('test-results/trailer');
await mkdir(path.join(output, 'videos'), { recursive: true });
await mkdir(path.join(output, 'frames'), { recursive: true });
const site = process.env.TERRANIA_TRAILER_URL || 'http://127.0.0.1:5173/jogar/?modo=solo';
const encounter = browserEncounter(true);
const tome = CAPITAL_CITIZENS.find(npc => npc.name === 'Tomé');
const cave = caveEntranceInCell(8, -10, SEED);
let wild;
for (let r = 16; r < 70 && !wild; r++) {
  for (let cx = -r; cx <= r && !wild; cx++) {
    for (const cy of [-r, r]) {
      const mobs = centerSurfaceSpawns(cx, cy, SEED);
      if (mobs.length) { wild = mobs[0]; break; }
    }
  }
}
const walk = async (page, key, ms) => {
  await page.keyboard.down(key);
  await page.waitForTimeout(ms);
  await page.keyboard.up(key);
};
const fight = async (page) => {
  const toggle = page.locator('#battleToggle');
  if (await toggle.getAttribute('aria-expanded') !== 'true') await toggle.click();
  const row = page.locator('.battle-entry[data-creature-id="' + encounter.mob.id + '"]');
  await row.waitFor({ state: 'visible', timeout: 12000 });
  await row.click();
};
const scenes = [
  { id: '01-vila', label: 'Vila inicial: chegada', p: { x: 16, y: 16 }, action: async p => { await walk(p,'d',1400); await walk(p,'s',950); } },
  { id: '02-trilhas', label: 'Arredores da vila', p: { x: -660, y: -1008 }, action: async p => { await walk(p,'d',1500); await walk(p,'w',950); } },
  ...(tome ? [{ id: '03-capital-npc', label: 'Concórdia: conversa com Tomé', p: { x: tome.x, y: tome.y + 24 }, action: async p => {
    const button = p.locator('#talkButton');
    if (await button.isVisible()) await button.click();
    await p.waitForTimeout(1300);
  } }] : []),
  ...(tome ? [{ id: '04-capital-ruas', label: 'Concórdia: ruas e moradores', p: { x: tome.x + 64, y: tome.y + 24 }, action: async p => { await walk(p,'s',1400); await walk(p,'a',800); } }] : []),
  ...(wild ? [{ id: '05-bosque', label: 'Centro: floresta e criatura natural', p: { x: wild.x + 96, y: wild.y }, hp: 150, action: async p => { await walk(p,'a',800); await p.waitForTimeout(950); } }] : []),
  { id: '06-combate-cavaleiro', label: 'Combate real: Cavaleiro contra slime natural', p: encounter.hero, hp: 100, action: fight },
  { id: '07-combate-mago', label: 'Combate real: Mago', p: encounter.hero, hp: 80, heroClass: 'mage', mana: 50, action: fight },
  { id: '08-combate-arqueiro', label: 'Combate real: Arqueiro', p: encounter.hero, hp: 85, heroClass: 'archer', action: fight },
  { id: '09-leste', label: 'Estrada do Leste', p: { x: 300.5 * 32, y: .5 * 32 }, action: async p => { await walk(p,'d',1400); await walk(p,'w',1000); } },
  { id: '10-norte', label: 'Estrada do Norte', p: { x: 1.5 * 32, y: 300.5 * 32 }, action: async p => { await walk(p,'w',1300); await walk(p,'d',800); } },
  { id: '11-deserto', label: 'Deserto do Sul', p: { x: 20.5 * 32, y: 15590.5 * 32 }, action: async p => { await walk(p,'s',1300); await walk(p,'d',1000); } },
  ...(cave ? [{ id: '12-caverna', label: 'Gruta das Raízes: ambiente subterrâneo', p: { x: cave.x, y: cave.y }, action: async p => {
    const button = p.locator('#talkButton');
    await button.waitFor({ state: 'visible', timeout: 12000 });
    await button.click();
    await p.locator('#coords').getByText('Subsolo').waitFor({ timeout: 7000 }).catch(() => {});
    await walk(p,'d',1300);
  } }] : []),
];
const browser = await chromium.launch({ headless: true });
const results = [];
for (const scene of scenes) {
  const started = Date.now();
  const context = await browser.newContext({
    viewport: { width: 1280, height: 720 },
    deviceScaleFactor: 1,
    recordVideo: { dir: path.join(output, 'videos'), size: { width: 1280, height: 720 } }
  });
  const page = await context.newPage();
  const video = page.video();
  const errors = [];
  page.on('pageerror', e => errors.push(e.message));
  try {
    await page.addInitScript(data => {
      localStorage.setItem('terrania-origins-v1', JSON.stringify({
        mapVersion: 2, seed: data.seed, x: data.x, y: data.y,
        hp: data.hp, kills: 0, defeated: [], experience: 3000,
        ...(data.heroClass ? { heroClass: data.heroClass } : {}),
        ...(data.mana ? { mana: data.mana } : {})
      }));
      localStorage.setItem('terrania-preferences-v1', JSON.stringify({
        zoom: 1, effects: true, cameraMotion: false
      }));
    }, { seed: SEED, ...scene.p, hp: scene.hp || 100, heroClass: scene.heroClass, mana: scene.mana });
    await page.goto(site, { waitUntil: 'domcontentloaded', timeout: 45000 });
    await page.locator('canvas#game').waitFor({ state: 'visible', timeout: 25000 });
    await page.waitForTimeout(1250);
    // Fechar a dica de combate nativa, para não ocultar os sprites do trailer.
    const dismissHint = page.getByRole('button', { name: 'Fechar dica' });
    if (await dismissHint.isVisible()) await dismissHint.click();
    await page.waitForTimeout(350);
    await page.screenshot({ path: path.join(output, 'frames', scene.id + '.png') });
    await scene.action(page);
    await page.waitForTimeout(5800);
    const coords = await page.locator('#coords').textContent().catch(() => null);
    results.push({ id: scene.id, label: scene.label, ok: true, coords, runtimeMs: Date.now() - started, pageErrors: errors });
  } catch (error) {
    results.push({ id: scene.id, label: scene.label, ok: false, error: String(error), runtimeMs: Date.now() - started, pageErrors: errors });
  } finally {
    await context.close();
    if (video) {
      try { await video.saveAs(path.join(output, 'videos', scene.id + '.webm')); }
      catch (error) { console.error('Video error', scene.id, error); }
    }
  }
  console.log(JSON.stringify(results.at(-1)));
}
await browser.close();
await writeFile(path.join(output,'manifest.json'),JSON.stringify({seed:SEED, source:'Playwright Chromium / Angular Phaser', scenes: results},null,2)+'\n');
if (results.filter(r => r.ok).length < 6) process.exitCode = 1;
