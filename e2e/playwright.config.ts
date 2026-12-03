// PhoneShip Playwright config. Journeys live in e2e/web/*.journey.spec.ts.
// Every test records a video and screenshots. CI turns them into before/after evidence.
import { defineConfig, devices } from '@playwright/test';

const start = process.env.PHONESHIP_START;
const url = process.env.PHONESHIP_URL || 'http://localhost:4173';

export default defineConfig({
  testDir: './web',
  testMatch: /.*\.journey\.spec\.(ts|js)$/,
  outputDir: process.env.PHONESHIP_OUT || 'test-results',
  fullyParallel: false,
  retries: 0,
  reporter: [['list']],
  use: {
    baseURL: url,
    video: 'on',
    screenshot: 'on',
    trace: 'retain-on-failure',
  },
  projects: [{ name: 'phone', use: { ...devices['Pixel 7'] } }],
  webServer: start
    ? { command: start, url, reuseExistingServer: !process.env.CI, timeout: 120_000 }
    : undefined,
});
