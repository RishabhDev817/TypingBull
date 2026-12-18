import { test, after } from 'node:test';
import assert from 'node:assert/strict';
import { createServer } from 'vite';

// src/i18n/utils.ts imports modules without .ts extensions, so load it through Vite like scripts/prerender-seo.mjs does.
const vite = await createServer({ server: { middlewareMode: true }, appType: 'custom', logLevel: 'error' });
after(() => vite.close());
const { localeHref, LOCALIZED_PAGE_PATHS } = await vite.ssrLoadModule('/src/i18n/utils.ts');
const { LOCALIZED_PATHS } = await vite.ssrLoadModule('/src/seo/localizedRouteMeta.ts');

test('localeHref gives the canonical, trailing-slash href', () => {
  assert.equal(localeHref('/', 'en'), '/');
  assert.equal(localeHref('/', 'ja'), '/ja/');
  assert.equal(localeHref('/learn', 'en'), '/learn/');
  assert.equal(localeHref('/learn', 'ja'), '/ja/learn/');
  assert.equal(localeHref('/average-typing-speed', 'de'), '/de/average-typing-speed/');
  // English-only pages stay English in every language.
  assert.equal(localeHref('/about', 'ko'), '/about/');
  assert.equal(localeHref('/roadmap', 'hi'), '/roadmap/');
});

test('LOCALIZED_PAGE_PATHS matches the SEO list of translated pages', () => {
  const seo = (Object.values(LOCALIZED_PATHS) as string[]).map((p) => p.replace(/\/$/, '')).sort();
  assert.deepEqual([...LOCALIZED_PAGE_PATHS].sort(), seo);
});
