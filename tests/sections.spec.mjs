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

  for (let i = 0; i < roleCount; i++) {
    const role = roles.nth(i);
    await expect(role.getByRole('heading', { level: 3 })).toContainText(/\S/);
    await expect(role.getByText(/[A-Z][a-z]{2} \d{4} – ([A-Z][a-z]{2} \d{4}|Present)/)).toBeVisible();
    const results = role.getByRole('listitem');
    expect(await results.count()).toBeGreaterThanOrEqual(2);
    expect(await results.count()).toBeLessThanOrEqual(3);
  }
});

test('no [placeholder] text or links are left on the page', async ({ page }) => {
  await page.goto('/');

  const leftovers = await page.evaluate(() => {
    const found = [];
    if (document.title.includes('[')) found.push(`title: ${document.title}`);
    for (const node of document.querySelectorAll('*')) {
      for (const attr of node.attributes) if (attr.value.includes('[')) found.push(`${attr.name}="${attr.value}"`);
    }
    const walker = document.createTreeWalker(document.body, NodeFilter.SHOW_TEXT);
    while (walker.nextNode()) if (walker.currentNode.textContent.includes('[')) found.push(walker.currentNode.textContent.trim());
    return found;
  });
  expect(leftovers).toEqual([]);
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

test('a Recruiter sees each certification with its badge, issuer, date and a link to verify it', async ({ page }) => {
  await page.goto('/');

  const certifications = page.getByRole('region', { name: 'Certifications' });
  await expect(certifications.getByRole('heading', { level: 2, name: 'Certifications' })).toBeVisible();

  const links = certifications.getByRole('link');
  expect(await links.count()).toBeGreaterThanOrEqual(1);
  for (let i = 0; i < (await links.count()); i++) {
    const link = links.nth(i);
    await expect(link).toHaveAttribute('href', /^https:\/\/www\.credly\.com\/badges\//);
    await expect(link).toContainText(/AWS Certified/);
    await expect(link).toContainText(/Issued [A-Z][a-z]{2} \d{4}/);
    await expect(link).toContainText('Verify on Credly');
    const badge = link.locator('img');
    await badge.scrollIntoViewIfNeeded();
    expect(await badge.evaluate((img) => img.complete && img.naturalWidth > 0)).toBe(true);
  }
  await expect(certifications.getByRole('link', { name: /AI Practitioner/ })).toBeVisible();
  await expect(certifications.getByRole('link', { name: /Solutions Architect/ })).toBeVisible();
});

test('a Recruiter can reach the owner by email, LinkedIn, GitHub or CV from Contact', async ({ page }) => {
  await page.goto('/');

  const contact = page.getByRole('region', { name: 'Contact' });
  await expect(contact.getByRole('heading', { level: 2, name: 'Contact' })).toBeVisible();
  await expect(contact.getByRole('link', { name: /email/i })).toHaveAttribute('href', /^mailto:/);
  await expect(contact.getByRole('link', { name: /phone/i })).toHaveAttribute('href', /^tel:\+\d+$/);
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
  for (const name of ['About', 'Skills', 'Projects', 'Experience', 'Certifications', 'Contact']) {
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
