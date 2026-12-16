import { defineConfig, devices } from '@playwright/test';
import { BASE_URL, RETURNING_PLAYER_STATE } from './tests/browser/support/returning-player.ts';
export default defineConfig({
  testDir: './tests/browser', timeout: 45_000, expect: { timeout: 12_000 },
  fullyParallel: false, workers: 1, reporter: 'list',
  use: { baseURL: BASE_URL, trace: 'retain-on-failure', storageState: RETURNING_PLAYER_STATE },
  projects: [{ name: 'desktop', use: { ...devices['Desktop Chrome'] } },
    { name: 'android', use: { ...devices['Pixel 5'] } }],
  webServer: {command:'npm run dev',url:'http://127.0.0.1:5173',timeout:120_000},
});
