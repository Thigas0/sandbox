import { defineConfig, devices } from '@playwright/test';

// Os testes rodam contra o build de produção (vite preview), o mesmo que vai ao ar.
// PLAYWRIGHT_CHROMIUM_PATH permite usar um Chromium já instalado em vez de baixar outro.
const executablePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || undefined;

// As screenshots de referência só valem na imagem Docker do Playwright (o CI roda dentro dela, e
// scripts/visual-docker.sh a usa localmente), que define PLAYWRIGHT_DOCKER=1. Fora dela, o resto dos
// testes roda normalmente e o verify.sh chama o script do Docker para o visual.
const noDocker = process.env.PLAYWRIGHT_DOCKER === '1';

export default defineConfig({
  testDir: 'tests/e2e',
  testIgnore: noDocker ? [] : ['**/visual.spec.js'],
  forbidOnly: !!process.env.CI,
  retries: 0,
  // No CI, o 'list' também mostra o que os testes imprimem (a medição da cena, por exemplo).
  reporter: process.env.CI ? [['list'], ['github']] : 'list',
  use: {
    baseURL: 'http://localhost:4173',
    trace: 'retain-on-failure',
  },
  projects: [
    { name: 'desktop', use: { ...devices['Desktop Chrome'], launchOptions: { executablePath } } },
    { name: 'celular', use: { ...devices['Pixel 7'], launchOptions: { executablePath } } },
    // Safari do iPhone (WebKit): o que mais quebra em celular (viewport, fontes, CSP, foco).
    // O visual e o orçamento da cena continuam só no Chromium, para não duplicar referências.
    {
      name: 'iphone',
      use: { ...devices['iPhone 15'] },
      testIgnore: ['**/visual.spec.js', '**/desempenho.spec.js'],
    },
  ],
  webServer: {
    command: 'npm run build && npm run preview -- --strictPort',
    url: 'http://localhost:4173',
    reuseExistingServer: !process.env.CI,
  },
});
