import { test, expect } from '@playwright/test';

const DARK_BG = 'rgb(11, 15, 20)';
const LIGHT_BG = 'rgb(248, 250, 252)';

const pageBackground = (page) => page.evaluate(() => getComputedStyle(document.body).backgroundColor);

test('a Visitor whose system prefers dark sees the dark theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');
  expect(await pageBackground(page)).toBe(DARK_BG);
});

test('a Visitor whose system prefers light sees the light theme', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  expect(await pageBackground(page)).toBe(LIGHT_BG);
});

test('a Visitor can switch theme with the keyboard-reachable toggle in the nav', async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  const toggle = page.getByRole('navigation', { name: 'Main' }).getByRole('button', { name: 'Light theme' });
  await expect(toggle).toHaveAttribute('aria-pressed', 'false');

  await toggle.focus();
  await page.keyboard.press('Enter');

  await expect(toggle).toHaveAttribute('aria-pressed', 'true');
  expect(await pageBackground(page)).toBe(LIGHT_BG);
});

test("a returning Visitor's theme choice survives a reload, overriding the system preference", async ({ page }) => {
  await page.emulateMedia({ colorScheme: 'light' });
  await page.goto('/');
  await page.getByRole('button', { name: 'Light theme' }).click();
  expect(await pageBackground(page)).toBe(DARK_BG);

  await page.reload();

  expect(await pageBackground(page)).toBe(DARK_BG);
  await expect(page.getByRole('button', { name: 'Light theme' })).toHaveAttribute('aria-pressed', 'false');
});

test('the toggle still works for the visit when browser storage is unavailable', async ({ page }) => {
  await page.addInitScript(() => {
    const fail = () => {
      throw new DOMException('blocked', 'SecurityError');
    };
    Object.defineProperty(window, 'localStorage', { get: fail });
  });
  await page.emulateMedia({ colorScheme: 'dark' });
  await page.goto('/');

  await page.getByRole('button', { name: 'Light theme' }).click();

  expect(await pageBackground(page)).toBe(LIGHT_BG);
});
