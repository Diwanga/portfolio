import { test, expect } from '@playwright/test';

test('a Recruiter reads who the owner is and what they are looking for in About', async ({ page }) => {
  await page.goto('/');

  const about = page.getByRole('region', { name: 'About' });
  await expect(about.getByRole('heading', { level: 2, name: 'About' })).toBeVisible();
  await expect(about.getByText(/looking for/i)).toBeVisible();
});

test('a Recruiter sees skills in five labelled groups of plain tags, with no ratings', async ({ page }) => {
  await page.goto('/');

  const skills = page.getByRole('region', { name: 'Skills' });
  await expect(skills.getByRole('heading', { level: 2, name: 'Skills' })).toBeVisible();

  const groups = ['LLMs and agents', 'RAG and data', 'Evaluation and safety', 'Engineering', 'Cloud and MLOps'];
  await expect(skills.getByRole('heading', { level: 3 })).toHaveText(groups);
  for (const name of groups) {
    const tags = skills.getByRole('list', { name, exact: true });
    expect(await tags.getByRole('listitem').count()).toBeGreaterThan(0);
  }

  await expect(skills.getByRole('progressbar')).toHaveCount(0);
  await expect(skills.getByRole('meter')).toHaveCount(0);
  await expect(skills.getByText(/\d+\s*%/)).toHaveCount(0);
});

test('a Recruiter sees each Role with title, company, dates and 2–3 Results in Experience', async ({ page }) => {
  await page.goto('/');

  const experience = page.getByRole('region', { name: 'Experience' });
  await expect(experience.getByRole('heading', { level: 2, name: 'Experience' })).toBeVisible();

  const roles = experience.getByRole('article');
  const roleCount = await roles.count();
  expect(roleCount).toBeGreaterThanOrEqual(1);
  expect(roleCount).toBeLessThanOrEqual(2);

  for (let i = 0; i < roleCount; i++) {
    const role = roles.nth(i);
    await expect(role.getByRole('heading', { level: 3 })).toContainText(/\S/);
    await expect(role.getByText(/\[Company/)).toBeVisible();
    await expect(role.getByText(/\[\w{3} \d{4}\]/).first()).toBeVisible();
    const results = role.getByRole('listitem');
    expect(await results.count()).toBeGreaterThanOrEqual(2);
    expect(await results.count()).toBeLessThanOrEqual(3);
  }
});

test('every invented date in Experience is findable by a search for "[", including in attributes', async ({ page }) => {
  await page.goto('/');

  const attributes = await page
    .getByRole('region', { name: 'Experience' })
    .evaluate((section) =>
      [...section.querySelectorAll('*')].flatMap((node) => [...node.attributes].map((a) => `${a.name}="${a.value}"`)),
    );
  const datelike = attributes.filter((a) => /\d{4}/.test(a) && !a.includes('['));
  expect(datelike).toEqual([]);
});

test.describe('a Visitor who prefers reduced motion', () => {
  test.use({ reducedMotion: 'reduce' });

  test('gets instant scrolling and no transitions or animations', async ({ page }) => {
    await page.goto('/');

    const moving = await page.evaluate(() => {
      const still = (durations) => durations.split(',').every((d) => parseFloat(d) <= 0.01);
      return [document.documentElement, ...document.body.querySelectorAll('*')]
        .filter((node) => {
          const style = getComputedStyle(node);
          return (
            (node === document.documentElement && style.scrollBehavior !== 'auto') ||
            !still(style.transitionDuration) ||
            !still(style.animationDuration)
          );
        })
        .map((node) => node.tagName + (node.className ? `.${node.className}` : ''));
    });
    expect(moving).toEqual([]);
  });
});

test('a Recruiter can reach the owner by email, LinkedIn, GitHub or CV from Contact', async ({ page }) => {
  await page.goto('/');

  const contact = page.getByRole('region', { name: 'Contact' });
  await expect(contact.getByRole('heading', { level: 2, name: 'Contact' })).toBeVisible();
  await expect(contact.getByRole('link', { name: /email/i })).toHaveAttribute('href', /^mailto:/);
  await expect(contact.getByRole('link', { name: /linkedin/i })).toHaveAttribute('href', /\S/);
  await expect(contact.getByRole('link', { name: /github/i })).toHaveAttribute('href', /\S/);
  await expect(contact.getByRole('link', { name: /cv/i })).toHaveAttribute('href', 'cv.pdf');
});

test('"Contact me" in the Hero jumps to Contact and "Download CV" points at the CV', async ({ page }) => {
  await page.goto('/');

  const hero = page.getByRole('region', { name: 'Introduction' });
  await expect(hero.getByRole('link', { name: 'Download CV' })).toHaveAttribute('href', 'cv.pdf');

  await hero.getByRole('link', { name: 'Contact me' }).click();
  await expect(page).toHaveURL(/#contact$/);
  await expect(page.getByRole('heading', { level: 2, name: 'Contact' })).toBeInViewport();
});

test('each nav link scrolls to its Section', async ({ page }) => {
  await page.goto('/');

  const nav = page.getByRole('navigation', { name: 'Main' });
  for (const name of ['About', 'Skills', 'Projects', 'Experience', 'Contact']) {
    await nav.getByRole('link', { name, exact: true }).click();
    await expect(page.getByRole('region', { name, exact: true }).getByRole('heading', { level: 2 })).toBeInViewport();
  }
});

test('every link has an href and no internal anchor is broken', async ({ page }) => {
  await page.goto('/');

  const links = page.getByRole('link');
  const count = await links.count();
  expect(count).toBeGreaterThan(0);

  for (let i = 0; i < count; i++) {
    const href = await links.nth(i).getAttribute('href');
    expect(href, `link ${i} has an href`).toBeTruthy();
    if (href.startsWith('#')) {
      await expect(page.locator(`[id="${href.slice(1)}"]`), `anchor ${href} has a target`).toHaveCount(1);
    }
  }
});
