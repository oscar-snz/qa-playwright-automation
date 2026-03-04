import { defineConfig, devices } from '@playwright/test';

export default defineConfig({
  // testDir is intentionally omitted here — each project defines its own testMatch.
  fullyParallel: false,
  forbidOnly: !!process.env.CI,
  retries: process.env.CI ? 2 : 1,
  workers: 1,
  timeout: 60_000,
  expect: {
    timeout: 10_000,
  },
  reporter: [
    ['html', { outputFolder: 'playwright-report', open: 'never' }],
    ['list'],
  ],
  use: {
    baseURL: 'https://www.demoblaze.com',
    trace: 'on-first-retry',
    screenshot: 'only-on-failure',
    video: 'retain-on-failure',
    headless: true,
    actionTimeout: 15_000,
    navigationTimeout: 30_000,
  },
  projects: [
    // ── UI (E2E) projects ────────────────────────────────────────────────────
    {
      name: 'chromium',
      testDir: './tests',
      use: { ...devices['Desktop Chrome'] },
    },
    {
      name: 'firefox',
      testDir: './tests',
      use: { ...devices['Desktop Firefox'] },
    },
    // ── API project ──────────────────────────────────────────────────────────
    {
      name: 'api',
      testDir: './api/tests',
      use: {
        baseURL: 'https://api.demoblaze.com',
      },
    },
  ],
  outputDir: 'test-results',
});
