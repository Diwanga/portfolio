// Runs Lighthouse against the locally served site and fails unless every
// category scores at least 90. Uses Playwright's Chromium, so no Chrome install
// is needed. Usage: npm run lighthouse  (writes lighthouse-report.html, git-ignored)
import { spawn } from 'node:child_process';
import { writeFile } from 'node:fs/promises';
import { chromium } from '@playwright/test';
import * as chromeLauncher from 'chrome-launcher';
import lighthouse from 'lighthouse';

const PORT = 4174;
const URL = `http://localhost:${PORT}/`;
const MIN_SCORE = 90;
const CATEGORIES = ['performance', 'accessibility', 'best-practices', 'seo'];

const server = spawn(process.execPath, ['tests/serve.mjs', String(PORT)], { stdio: ['ignore', 'pipe', 'inherit'] });
await new Promise((resolve) => server.stdout.once('data', resolve));

const chrome = await chromeLauncher.launch({
  chromePath: chromium.executablePath(),
  chromeFlags: ['--headless=new', '--no-sandbox'],
});

let failed = false;
try {
  // Warm-up pass: the first run in a fresh Chrome scores Performance ~20 points low.
  await lighthouse(URL, { port: chrome.port, onlyCategories: ['performance'], logLevel: 'error' });

  const results = [];
  for (const formFactor of ['mobile', 'desktop']) {
    const desktop = formFactor === 'desktop';
    const { lhr, report } = await lighthouse(
      URL,
      { port: chrome.port, output: 'html', onlyCategories: CATEGORIES, logLevel: 'error' },
      desktop
        ? {
            extends: 'lighthouse:default',
            settings: {
              formFactor: 'desktop',
              screenEmulation: { mobile: false, width: 1350, height: 940, deviceScaleFactor: 1, disabled: false },
              throttling: { rttMs: 40, throughputKbps: 10240, cpuSlowdownMultiplier: 1 },
            },
          }
        : undefined,
    );
    await writeFile(`lighthouse-report-${formFactor}.html`, report);
    for (const id of CATEGORIES) {
      const score = Math.round(lhr.categories[id].score * 100);
      if (score < MIN_SCORE) failed = true;
      results.push({ formFactor, category: lhr.categories[id].title, score, pass: score >= MIN_SCORE ? 'yes' : 'NO' });
    }
  }
  console.table(results);
} finally {
  await chrome.kill();
  server.kill();
}

if (failed) {
  console.error(`Lighthouse: a category scored below ${MIN_SCORE}.`);
  process.exit(1);
}
console.log(`Lighthouse: every category scored ${MIN_SCORE}+.`);
