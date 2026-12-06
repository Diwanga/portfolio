import { test, expect } from '@playwright/test';
import { fileURLToPath } from 'node:url';

const projectsSection = (page) => page.getByRole('region', { name: 'Projects' });

// Serve a test fixture in place of the shipped site/projects.json.
const useProjectsFixture = (page, name) =>
  page.route('**/projects.json', (route) =>
    route.fulfill({ path: fileURLToPath(new URL(`fixtures/${name}`, import.meta.url)) }),
  );

test('a Visitor sees every detail of a fully populated Project', async ({ page }) => {
  await useProjectsFixture(page, 'projects-full.json');
  await page.goto('/');
  const section = projectsSection(page);
  const card = section.getByRole('article', { name: 'Support Ticket RAG Assistant' });

  await expect(card.getByRole('heading', { name: 'Support Ticket RAG Assistant' })).toBeVisible();
  await expect(card.getByText('Answers support questions from 40k internal docs with citations.')).toBeVisible();
  await expect(card.getByText('Agents spent 9 minutes per ticket searching scattered docs.')).toBeVisible();
  await expect(card.getByText('A hybrid-search RAG pipeline with reranking and an eval harness.')).toBeVisible();
  await expect(card.getByText('Cut average handling time by 38% at 92% answer accuracy.')).toBeVisible();
  for (const tag of ['Python', 'LangGraph', 'pgvector']) {
    await expect(card.getByRole('listitem').filter({ hasText: tag })).toBeVisible();
  }
  await expect(card.getByRole('link', { name: /GitHub/ })).toHaveAttribute('href', 'https://github.com/example/rag-assistant');
  await expect(card.getByRole('link', { name: /demo/i })).toHaveAttribute('href', 'https://demo.example.com/rag');
  await expect(card.getByRole('link', { name: /video/i })).toHaveAttribute('href', 'https://video.example.com/rag');
  await expect(card.getByRole('img', { name: 'Architecture diagram of the retrieval pipeline' })).toBeAttached();
  await expect(section.getByText('Projects coming soon')).toHaveCount(0);
});

test('a Project with only required fields renders cleanly, with no links, image or placeholders', async ({ page }) => {
  await useProjectsFixture(page, 'projects-required-only.json');
  await page.goto('/');
  const card = projectsSection(page).getByRole('article');

  await expect(card).toHaveCount(1);
  await expect(card.getByText('Scores agent runs against a golden set.')).toBeVisible();
  await expect(card.getByText('Caught 3 regressions before release in the first month.')).toBeVisible();
  await expect(card.getByRole('listitem').filter({ hasText: 'pytest' })).toBeVisible();
  await expect(card.getByRole('link')).toHaveCount(0);
  await expect(card.getByRole('img')).toHaveCount(0);
  await expect(card).not.toContainText(/undefined|null/);
});

test('Project text from the data file is shown as text, not interpreted as HTML', async ({ page }) => {
  await useProjectsFixture(page, 'projects-required-only.json');
  await page.goto('/');
  const card = projectsSection(page).getByRole('article');

  await expect(card.getByRole('heading', { level: 3 })).toHaveText('Eval Harness <b>for</b> Agents');
});

test('a Visitor sees "Projects coming soon" when the project data fails to load', async ({ page }) => {
  await page.route('**/projects.json', (route) => route.fulfill({ status: 500, body: 'oops' }));
  await page.goto('/');
  await expect(projectsSection(page).getByText('Projects coming soon')).toBeVisible();
});

test('a Visitor sees "Projects coming soon" when the project data is not valid JSON', async ({ page }) => {
  await page.route('**/projects.json', (route) => route.fulfill({ status: 200, body: '[{ broken' }));
  await page.goto('/');
  await expect(projectsSection(page).getByText('Projects coming soon')).toBeVisible();
});

test.describe('with JavaScript disabled', () => {
  test.use({ javaScriptEnabled: false });

  test('a Visitor sees "Projects coming soon"', async ({ page }) => {
    await useProjectsFixture(page, 'projects-full.json');
    await page.goto('/');
    await expect(projectsSection(page).getByText('Projects coming soon')).toBeVisible();
    await expect(projectsSection(page).getByRole('article')).toHaveCount(0);
  });
});

test('a Visitor sees "Projects coming soon" when the shipped data file is empty', async ({ page }) => {
  await page.goto('/');
  await expect(projectsSection(page).getByText('Projects coming soon')).toBeVisible();
});
