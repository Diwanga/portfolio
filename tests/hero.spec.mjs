import { test, expect } from '@playwright/test';

test('a Recruiter sees the owner name, title and both calls to action in the Hero', async ({ page }) => {
  await page.goto('/');

  const hero = page.getByRole('region', { name: 'Introduction' });
  await expect(hero.getByRole('heading', { level: 1 })).toHaveText('[Your Name]');
  await expect(
    hero.getByText('AI Engineer building LLM agents, RAG systems and evaluation pipelines.', { exact: true }),
  ).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Download CV' })).toBeVisible();
  await expect(hero.getByRole('link', { name: 'Contact me' })).toBeVisible();
});
