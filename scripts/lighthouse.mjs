// Runs Lighthouse (mobile profile) on every page of the production build and checks the scores
// against quality-budgets.json (lighthouse). Prints one line per page and category below its minimum
// and exits 1; prints nothing when every category passes. Run after `npm run build`.
// Chromium: PLAYWRIGHT_CHROMIUM_PATH if set, otherwise the browser Playwright installed.
import { existsSync, readFileSync } from 'node:fs';
import { join } from 'node:path';
import { preview } from 'vite';
import lighthouse from 'lighthouse';
import * as chromeLauncher from 'chrome-launcher';
import { chromium } from '@playwright/test';

const root = process.argv[2] || process.cwd();
const minimum = JSON.parse(readFileSync(join(root, 'quality-budgets.json'), 'utf8')).lighthouse;
const chromePath = process.env.PLAYWRIGHT_CHROMIUM_PATH || chromium.executablePath();
if (!existsSync(chromePath)) {
  console.log(
    `Chromium not found at ${chromePath}: run npx playwright install chromium, or set PLAYWRIGHT_CHROMIUM_PATH`,
  );
  process.exit(1);
}

const server = await preview({
  root,
  preview: { port: 4175, strictPort: true },
  logLevel: 'silent',
});
const chrome = await chromeLauncher.launch({
  chromePath,
  chromeFlags: ['--headless=new', '--no-sandbox', '--disable-gpu'],
});
// Every page of the site is audited: the home and each project case study (see vite.config.js).
const pages = ['/', '/projetos/glaux/', '/projetos/stroj/', '/projetos/kineo/', '/projetos/chase/'];
// LIGHTHOUSE_REPORT=1 prints every score, including passing ones (for reports).
const report = process.env.LIGHTHOUSE_REPORT === '1';
let status = 0;
try {
  for (const page of pages) {
    const result = await lighthouse(`http://localhost:4175${page}`, {
      port: chrome.port,
      output: 'json',
      logLevel: 'error',
      onlyCategories: Object.keys(minimum),
    });
    for (const [id, min] of Object.entries(minimum)) {
      const category = result.lhr.categories[id];
      const score = category?.score ?? 0;
      if (report) console.log(`${page} ${id}: ${Math.round(score * 100)}`);
      if (score < min) {
        const failing = Object.values(result.lhr.audits)
          .filter((a) => a.score !== null && a.score < 1 && a.scoreDisplayMode !== 'informative')
          .filter((a) => category?.auditRefs.some((r) => r.id === a.id && r.weight > 0))
          .map((a) => a.id)
          .slice(0, 5);
        console.log(
          `${page} ${id}: ${Math.round(score * 100)}, minimum ${Math.round(min * 100)}` +
            (failing.length ? ` (failing: ${failing.join(', ')})` : ''),
        );
        status = 1;
      }
    }
  }
} finally {
  await chrome.kill();
  await new Promise((resolve) => server.httpServer.close(resolve));
}
process.exit(status);
