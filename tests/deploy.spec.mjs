import { test, expect } from '@playwright/test';
import { spawnSync } from 'node:child_process';
import { mkdtempSync, readFileSync, readdirSync, statSync, existsSync } from 'node:fs';
import { tmpdir } from 'node:os';
import { dirname, join, relative } from 'node:path';
import { fileURLToPath } from 'node:url';

// Seam 2: the deploy script, run with a fake `aws` on PATH so no AWS call is ever made.
const root = join(dirname(fileURLToPath(import.meta.url)), '..');
const script = join(root, 'deploy.sh');
const fakeAwsDir = join(root, 'tests', 'fake-aws');

function deploy(args = [], env = {}) {
  const log = join(mkdtempSync(join(tmpdir(), 'deploy-test-')), 'aws-calls.log');
  const result = spawnSync('bash', [script, ...args], {
    cwd: root,
    encoding: 'utf8',
    env: {
      PATH: `${fakeAwsDir}:${process.env.PATH}`,
      HOME: process.env.HOME,
      FAKE_AWS_LOG: log,
      ...env,
    },
  });
  const calls = existsSync(log)
    ? readFileSync(log, 'utf8').trim().split('\n').filter(Boolean).map((line) => JSON.parse(line))
    : [];
  return { ...result, calls };
}

const settings = { S3_BUCKET: 'fake-portfolio-bucket', CLOUDFRONT_DISTRIBUTION_ID: 'EFAKEDIST123' };

function siteFiles(dir = join(root, 'site')) {
  return readdirSync(dir).flatMap((name) => {
    const full = join(dir, name);
    return statSync(full).isDirectory() ? siteFiles(full) : [relative(join(root, 'site'), full)];
  });
}

test('the dry run lists every site file and nothing from outside the site folder', () => {
  const { status, stdout, calls } = deploy(['--dry-run'], settings);
  expect(status).toBe(0);

  const listed = [...stdout.matchAll(/s3:\/\/fake-portfolio-bucket\/(\S+)/g)].map((m) => m[1]);
  expect(listed.sort()).toEqual(siteFiles().sort());
  const sources = [...stdout.matchAll(/upload: (\S+) to /g)].map((m) => relative(root, m[1]));
  expect(sources.length).toBeGreaterThan(0);
  for (const source of sources) expect(source.startsWith('site/')).toBe(true);
  for (const key of listed) {
    expect(key).not.toMatch(/^(\.scratch|\.claude|GLOSSARY|CLAUDE|docs|tests|node_modules|package|playwright|skills)/);
  }

  // Nothing changes: every sync is a dry run and CloudFront is not invalidated.
  for (const call of calls) {
    expect(call.slice(0, 2)).toEqual(['s3', 'sync']);
    expect(call).toContain('--dryrun');
  }
});

for (const missing of ['S3_BUCKET', 'CLOUDFRONT_DISTRIBUTION_ID']) {
  test(`the deploy refuses to run without ${missing} and uploads nothing`, () => {
    const { status, stderr, calls } = deploy([], { ...settings, [missing]: '' });
    expect(status).not.toBe(0);
    expect(stderr).toContain(missing);
    expect(calls).toEqual([]);
  });
}

test('a real deploy syncs only the site folder with deletes, caches by file type, then invalidates CloudFront', () => {
  const { status, calls } = deploy([], settings);
  expect(status).toBe(0);

  const syncs = calls.filter((c) => c[1] === 'sync');
  expect(syncs.length).toBeGreaterThan(0);
  for (const sync of syncs) {
    expect(relative(root, sync[2])).toBe('site');
    expect(sync[3]).toBe('s3://fake-portfolio-bucket');
    expect(sync).toContain('--delete');
    expect(sync).not.toContain('--dryrun');
  }
  const maxAge = (sync) => Number(/max-age=(\d+)/.exec(sync[sync.indexOf('--cache-control') + 1])[1]);
  const pageSync = syncs.find((s) => s.includes('--include'));
  const assetSync = syncs.find((s) => !s.includes('--include'));
  expect(pageSync).toEqual(expect.arrayContaining(['*.html', '*.json']));
  expect(maxAge(pageSync)).toBeLessThanOrEqual(600);
  expect(maxAge(assetSync)).toBeGreaterThanOrEqual(86400);

  const last = calls.at(-1);
  expect(last.slice(0, 2)).toEqual(['cloudfront', 'create-invalidation']);
  expect(last).toContain('EFAKEDIST123');
});
