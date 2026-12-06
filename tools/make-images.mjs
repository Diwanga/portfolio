// Generates the link-preview image (site/og-image.png, 1200×630) and the
// Apple touch icon (site/apple-touch-icon.png, 180×180) from the page itself.
// Re-run after replacing the [Your Name] placeholders: npm run images
import { chromium } from '@playwright/test';
import { readFile } from 'node:fs/promises';
import { fileURLToPath } from 'node:url';

const site = (name) => fileURLToPath(new URL(`../site/${name}`, import.meta.url));

const html = await readFile(site('index.html'), 'utf8');
const text = (pattern) =>
  (html.match(pattern)?.[1] ?? '')
    .replace(/<[^>]+>/g, '')
    .replace(/\s+/g, ' ')
    .trim();
const name = text(/<h1[^>]*>([\s\S]*?)<\/h1>/);
const title = text(/class="hero__title"[^>]*>([\s\S]*?)<\/p>/);
const initials = text(/class="hero__avatar"[^>]*>([\s\S]*?)<\/div>/);
const favicon = await readFile(site('favicon.svg'), 'utf8');

const escape = (s) => s.replace(/[&<>"]/g, (c) => ({ '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;' })[c]);

const ogImage = `<!doctype html>
<html><head><style>
  * { box-sizing: border-box; }
  body {
    margin: 0; width: 1200px; height: 630px; overflow: hidden;
    font-family: system-ui, -apple-system, 'Segoe UI', Roboto, Arial, sans-serif;
    color: #e6edf3; background: #0b0f14;
    background-image:
      radial-gradient(circle at 85% 15%, rgba(45, 212, 191, 0.18), transparent 45%),
      linear-gradient(rgba(31, 42, 55, 0.6) 1px, transparent 1px),
      linear-gradient(90deg, rgba(31, 42, 55, 0.6) 1px, transparent 1px);
    background-size: auto, 40px 40px, 40px 40px;
    display: flex; flex-direction: column; justify-content: center; padding: 0 96px;
  }
  .mono { font-family: ui-monospace, SFMono-Regular, Menlo, Consolas, monospace; }
  .top { display: flex; align-items: center; gap: 24px; margin-bottom: 40px; }
  .avatar {
    width: 96px; height: 96px; border-radius: 50%; background: #2dd4bf; color: #04201c;
    display: grid; place-items: center; font-weight: 700; font-size: 30px;
  }
  .label { color: #2dd4bf; font-size: 28px; letter-spacing: 0.04em; }
  h1 { margin: 0 0 20px; font-size: 84px; line-height: 1.05; letter-spacing: -0.02em; }
  p { margin: 0; font-size: 36px; line-height: 1.35; color: #9aa7b4; max-width: 960px; }
  .dot { display: inline-block; width: 22px; height: 22px; margin-left: 14px; border-radius: 50%; background: #22c55e; box-shadow: 0 0 0 8px rgba(34, 197, 94, 0.25); vertical-align: 10px; }
  .bar { position: absolute; left: 0; bottom: 0; width: 100%; height: 12px; background: #2dd4bf; }
</style></head>
<body>
  <div class="top"><div class="avatar mono">${escape(initials)}</div><div class="label mono">AI Engineer · MCP · Agents · AWS</div></div>
  <h1>${escape(name)}<span class="dot"></span></h1>
  <p>${escape(title)}</p>
  <div class="bar"></div>
</body></html>`;

const browser = await chromium.launch();
try {
  const page = await browser.newPage({ viewport: { width: 1200, height: 630 } });
  await page.setContent(ogImage);
  await page.screenshot({ path: site('og-image.png') });

  await page.setViewportSize({ width: 180, height: 180 });
  await page.setContent(
    `<body style="margin:0;background:#0b0f14">${favicon.replace('<svg ', '<svg style="display:block" width="180" height="180" ')}</body>`,
  );
  await page.screenshot({ path: site('apple-touch-icon.png') });
} finally {
  await browser.close();
}
console.log('Wrote site/og-image.png and site/apple-touch-icon.png');
