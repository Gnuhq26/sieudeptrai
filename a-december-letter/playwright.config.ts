import { defineConfig, devices } from '@playwright/test';

const devOrigin = 'http://127.0.0.1:5173';
const previewOrigin = 'http://127.0.0.1:4174';

export default defineConfig({
  testDir: './tests',
  fullyParallel: true,
  workers: 4,
  use: { trace: 'retain-on-failure' },
  webServer: [
    {
      command: 'npm run dev',
      url: devOrigin,
      reuseExistingServer: !process.env.CI,
    },
    {
      command: 'npm run build && npm run preview -- --port 4174',
      url: previewOrigin,
      reuseExistingServer: !process.env.CI,
    },
  ],
  projects: [
    {
      name: 'chromium',
      testMatch: ['**/screen-00.spec.ts', '**/surprise.spec.ts'],
      use: { ...devices['Desktop Chrome'], baseURL: devOrigin },
    },
    {
      name: 'webkit',
      testMatch: ['**/screen-00.spec.ts', '**/surprise.spec.ts'],
      use: { ...devices['iPhone 16'], viewport: { width: 393, height: 852 }, baseURL: devOrigin },
    },
    {
      name: 'production',
      testMatch: '**/screen-00.production.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: previewOrigin },
    },
    {
      name: 'review',
      testMatch: '**/*.screenshots.spec.ts',
      use: { ...devices['Desktop Chrome'], baseURL: previewOrigin, reducedMotion: 'reduce' },
    },
  ],
});
