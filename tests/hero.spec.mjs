import { test, expect } from '@playwright/test';

test('a Recruiter sees the owner name, title and both calls to action in the Hero', async ({ page }) => {
  await page.goto('/');

  const hero = page.getByRole('region', { name: 'Introduction' });
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText(/\S/);
  await expect(
    hero.getByText('AI Engineer building MCP chatbots and agentic systems.', { exact: true }),
  ).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Download CV' })).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Contact me' })).toBeVisible();
});
