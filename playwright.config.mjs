import { defineConfig } from '@playwright/test';
import path from 'node:path';

const viewports = [[320,720], [360,800], [390,844], [430,932], [768,1024], [1024,768], [1440,900]];
const baseURL = 'http://127.0.0.1:19429';
const artifacts = path.resolve(process.env.NDH_TEST_OUTPUT || 'test-results');

export default defineConfig({
  testDir: './tests',
  outputDir: path.join(artifacts, 'runs'),
  reporter: [['list'], ['html', { outputFolder: path.join(artifacts, 'report'), open: 'never' }]],
  workers: 3,
  timeout: 45000,
  use: { baseURL, browserName: 'chromium', channel: 'chromium', screenshot: 'only-on-failure', serviceWorkers: 'block', actionTimeout: 7000 },
  projects: viewports.map(([width, height]) => ({
    name: width + 'x' + height,
    use: { viewport: { width, height }, isMobile: width < 960, hasTouch: width < 960 }
  })),
  webServer: { command: 'node scripts/build-public.mjs && node scripts/static-server.mjs dist 19429', url: baseURL, reuseExistingServer: false }
});
