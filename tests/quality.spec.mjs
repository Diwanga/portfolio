import { test, expect } from '@playwright/test';

test('a shared link shows a title, description and 1200×630 preview image', async ({ page, request }) => {
  await page.goto('/');

  await expect(page).toHaveTitle(/\S/);
  const meta = (selector) => page.locator(`head meta[${selector}]`).getAttribute('content');

  expect(await meta('name="description"')).toMatch(/\S/);
  for (const property of ['og:title', 'og:description', 'og:type', 'og:url', 'og:image', 'og:image:alt']) {
    expect(await meta(`property="${property}"`), property).toMatch(/\S/);
  }
  expect(await meta('name="twitter:card"')).toBe('summary_large_image');
  for (const name of ['twitter:title', 'twitter:description', 'twitter:image']) {
    expect(await meta(`name="${name}"`), name).toMatch(/\S/);
  }

  const image = (await meta('property="og:image"')).split('/').pop();
  const size = await page.evaluate(async (src) => {
    const img = new Image();
    img.src = src;
    await img.decode();
    return [img.naturalWidth, img.naturalHeight];
  }, image);
  expect(size).toEqual([1200, 630]);

  const icon = await page.locator('head link[rel="icon"]').getAttribute('href');
  expect((await request.get(icon)).ok()).toBe(true);
});

test('the page makes no requests to other hosts', async ({ page, baseURL }) => {
  const origin = new URL(baseURL).origin;
  const external = [];
  page.on('request', (req) => {
    const url = new URL(req.url());
    if (['http:', 'https:'].includes(url.protocol) && url.origin !== origin) external.push(req.url());
  });

  await page.goto('/', { waitUntil: 'networkidle' });
  await page.mouse.wheel(0, 10000);
  await page.waitForLoadState('networkidle');

  expect(external).toEqual([]);
});

test('keyboard Tab reaches the skip link, nav, theme toggle and Hero buttons, each with visible focus', async ({
  page,
}) => {
  await page.goto('/');

  const expected = [
    ['link', 'Skip to content'],
    ['link', 'DA'],
    ['link', 'About'],
    ['link', 'Skills'],
    ['link', 'Projects'],
    ['link', 'Experience'],
    ['link', 'Certifications'],
    ['link', 'Contact'],
    ['button', 'Light theme'],
    ['link', 'Download CV'],
    ['link', 'Contact me'],
  ];

  for (const [role, name] of expected) {
    await page.keyboard.press('Tab');
    const focused = page.getByRole(role, { name, exact: true }).first();
    await expect(focused, `${role} "${name}" has focus`).toBeFocused();
    await expect(focused, `${role} "${name}" shows a focus outline`).not.toHaveCSS('outline-style', 'none');
  }
});

test('the skip link becomes visible on focus and moves focus to the main content', async ({ page }) => {
  await page.goto('/');

  await page.keyboard.press('Tab');
  const skip = page.getByRole('link', { name: 'Skip to content' });
  await expect(skip).toBeInViewport();

  await page.keyboard.press('Enter');
  await expect(page.getByRole('main')).toBeFocused();
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Download CV' })).toBeFocused();
});

test('headings are in logical order and every link and button has an accessible name', async ({ page }) => {
  await page.goto('/');

  const levels = await page.locator('h1, h2, h3, h4, h5, h6').evaluateAll((hs) => hs.map((h) => Number(h.tagName[1])));
  expect(levels[0]).toBe(1);
  expect(levels.filter((l) => l === 1)).toHaveLength(1);
  levels.forEach((level, i) => {
    if (i > 0) expect(level - levels[i - 1], `heading ${i} skips a level`).toBeLessThanOrEqual(1);
  });

  for (const role of ['link', 'button']) {
    const elements = page.getByRole(role);
    const count = await elements.count();
    for (let i = 0; i < count; i++) {
      const name = await elements.nth(i).evaluate((el) => el.textContent.trim() || el.getAttribute('aria-label'));
      expect(name, `${role} ${i} has an accessible name`).toBeTruthy();
    }
  }
});

test.describe('at phone width', () => {
  test.use({ viewport: { width: 375, height: 812 } });

  test('there is no horizontal scroll', async ({ page }) => {
    await page.goto('/');
    const overflow = await page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);
    expect(overflow).toBeLessThanOrEqual(0);
  });
});
