// Grava cenas reais, isoladas e sem modificar o motor do Terrania.
// Executar com o servidor de desenvolvimento local já iniciado.
import { chromium } from '@playwright/test';
import { mkdir, copyFile, writeFile } from 'node:fs/promises';
import { resolve } from 'node:path';
import { MAP_VERSION } from '../src/world/mapSize.ts';

const origin = 'http://127.0.0.1:5173';
const url = origin + '/jogar';
const dir = resolve('artifacts/terrania-trailer');
await mkdir(dir, { recursive: true });
const scenes = [
  { id: 'vila', label: 'Uma aventura começa', x: 16, y: 16, key: 'ArrowRight' },
  { id: 'campos', label: 'Explore um mundo vivo', x: 1600, y: 1600, key: 'ArrowDown' },
  { id: 'norte', label: 'Descubra novos horizontes', x: 0, y: -192000, key: 'ArrowRight' },
  { id: 'sul', label: 'Enfrente o desconhecido', x: 0, y: 220000, key: 'ArrowLeft' },
];
const browser = await chromium.launch({ headless: true });
const report = [];
try {
  for (const scene of scenes) {
    const save = { mapVersion: MAP_VERSION, seed: 842136, x: scene.x, y: scene.y, hp: 100, kills: 0, defeated: [] };
    const storageState = { cookies: [], origins: [{ origin, localStorage: [
      { name: 'terrania-origins-v1', value: JSON.stringify(save) },
    ] }] };
    const context = await browser.newContext({
      viewport: { width: 720, height: 1280 },
      deviceScaleFactor: 1,
      storageState,
      recordVideo: { dir, size: { width: 720, height: 1280 } },
    });
    try {
      const page = await context.newPage();
      await page.goto(url, { waitUntil: 'domcontentloaded', timeout: 60000 });
      await page.locator('#game').waitFor({ state: 'visible', timeout: 45000 });
      await page.locator('#game').focus();
      await page.waitForTimeout(1500);
      const frame = resolve(dir, scene.id + '.png');
      await page.screenshot({ path: frame });
      const video = page.video();
      await page.keyboard.down(scene.key);
      await page.waitForTimeout(8500);
      await page.keyboard.up(scene.key);
      await context.close();
      const target = resolve(dir, scene.id + '.webm');
      await copyFile(await video.path(), target);
      report.push({ ...scene, video: target, screenshot: frame });
      console.log('Gravada cena real:', scene.id);
    } catch (error) {
      await context.close().catch(() => {});
      throw error;
    }
  }
} finally {
  await browser.close();
}
await writeFile(resolve(dir, 'scenes.json'), JSON.stringify(report, null, 2));
