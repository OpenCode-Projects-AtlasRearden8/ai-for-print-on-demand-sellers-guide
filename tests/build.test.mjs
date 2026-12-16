import assert from 'node:assert/strict';
import { test } from 'node:test';
import { readFile, readdir } from 'node:fs/promises';
import { build } from '../scripts/build.mjs';

test('build.mjs generates all expected pages', async () => {
  const { outDir, built } = await build({
    outDir: './tests/.tmp-build',
  });

  const slugs = ['index', '01-ai-brainstorming', '02-niche-research', '03-listing-copy', '04-ip-caution', '05-mockup-checks', '06-weekly-workflow', 'printables'];
  assert.equal(built.length, slugs.length);
  for (const slug of slugs) {
    const exists = built.some((page) => page.slug === slug);
    assert.ok(exists, `missing built page: ${slug}`);
  }
});

test('build output contains navigation and footer copyright', async () => {
  await build({ outDir: './tests/.tmp-build' });
  const home = await readFile('./tests/.tmp-build/index.html', 'utf8');
  assert.ok(home.includes('Print on Demand Without the Panic'));
  assert.ok(home.includes('assets/style.css'));
  assert.ok(home.includes('Copyright (c) 2026 Asdale Dynamics, LLC'));
  assert.ok(home.includes('href="LICENSE"') || home.includes('href="../LICENSE"'));
  const guide = await readFile('./tests/.tmp-build/guide/04-ip-caution.html', 'utf8');
  assert.ok(guide.includes('Trademark-Verification Routine'));
  assert.ok(guide.includes('href="../index.html"'));
});

test('printable pages exist', async () => {
  const dir = './site/printables';
  const entries = await readdir(dir);
  assert.ok(entries.includes('design-planner.html'));
  assert.ok(entries.includes('listing-checklist.html'));
  assert.ok(entries.includes('trademark-check-log.html'));
});

test('LICENSE has the required copyright line', async () => {
  const license = await readFile('./LICENSE', 'utf8');
  assert.ok(license.includes('Copyright (c) 2026 Asdale Dynamics, LLC'));
});

test('README credits Asdale Dynamics, LLC', async () => {
  const readme = await readFile('./README.md', 'utf8');
  assert.ok(readme.includes('Asdale Dynamics, LLC'));
});
