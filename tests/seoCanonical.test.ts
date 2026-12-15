import { test } from 'node:test';
import assert from 'node:assert/strict';
import { buildCanonicalUrl, canonicalFor, hreflangAlternates } from '../src/seo/canonical.ts';
import { ROUTE_META } from '../src/seo/routeMeta.ts';

test('English home canonical is the bare origin', () => {
  assert.equal(buildCanonicalUrl('/', 'en'), 'https://typingbull.com/');
});

test('localized home pages canonicalise to themselves, not to the English home', () => {
  assert.equal(buildCanonicalUrl('/es/', 'es'), 'https://typingbull.com/es/');
  assert.equal(buildCanonicalUrl('/ja', 'ja'), 'https://typingbull.com/ja/');
  assert.equal(buildCanonicalUrl('/', 'hi'), 'https://typingbull.com/hi/');
});

test('sub-pages keep a trailing slash and a single locale prefix', () => {
  assert.equal(buildCanonicalUrl('/learn', 'en'), 'https://typingbull.com/learn/');
  assert.equal(buildCanonicalUrl('/es/learn/', 'es'), 'https://typingbull.com/es/learn/');
  assert.equal(buildCanonicalUrl('/es/learn/', 'en'), 'https://typingbull.com/learn/');
});

test('query strings and hashes never leak into canonicals', () => {
  assert.equal(buildCanonicalUrl('/practice-ground/?room=12345#x', 'en'), 'https://typingbull.com/practice-ground/');
});

test('route titles and descriptions fit search result snippets', () => {
  for (const [key, meta] of Object.entries(ROUTE_META)) {
    assert.ok(meta.title.length <= 62, `${key} title is ${meta.title.length} chars`);
    assert.ok(meta.description.length >= 70 && meta.description.length <= 160, `${key} description is ${meta.description.length} chars`);
    assert.ok(meta.path.startsWith('/') && meta.path.endsWith('/'), `${key} path needs surrounding slashes`);
  }
});

test('route titles are unique', () => {
  const titles = Object.values(ROUTE_META).map((m) => m.title);
  assert.equal(new Set(titles).size, titles.length);
});

test('landing page FAQs are complete and non-trivial', async () => {
  const { TYPING_TEST_FAQ, AVERAGE_SPEED_FAQ } = await import('../src/seo/pageFaqs.ts');
  for (const list of [TYPING_TEST_FAQ, AVERAGE_SPEED_FAQ]) {
    assert.ok(list.length >= 5);
    for (const f of list) {
      assert.ok(f.question.endsWith('?'), f.question);
      assert.ok(f.answer.length > 60, f.question);
    }
  }
});

test('localized home titles and descriptions fit snippets and lead with a target keyword', async () => {
  const { SEO_DATA_BY_LANG } = await import('../src/seo/localizedMeta.ts');
  for (const [lang, seo] of Object.entries(SEO_DATA_BY_LANG)) {
    assert.ok(seo.title.length <= 60, `${lang} title is ${seo.title.length} chars`);
    assert.ok(seo.description.length >= 70 && seo.description.length <= 160, `${lang} description is ${seo.description.length} chars`);
    const targets = seo.keywords.split(',').map((k) => k.trim().toLowerCase());
    const text = `${seo.title} ${seo.description}`.toLowerCase();
    assert.ok(targets.some((k) => text.includes(k)), `${lang} title/description uses none of its target keywords`);
  }
});

test('every locale has crawlable home content with all nav links', async () => {
  const { HOME_SEO_CONTENT } = await import('../src/seo/homeContent.ts');
  const { SEO_DATA_BY_LANG } = await import('../src/seo/localizedMeta.ts');
  const keys = ['learn', 'typingTest', 'practice', 'play', 'practiceGround', 'classroom', 'guidelines', 'averageTypingSpeed'];
  for (const lang of Object.keys(SEO_DATA_BY_LANG)) {
    const c = HOME_SEO_CONTENT[lang];
    assert.ok(c, `${lang} has no home content`);
    assert.ok(c.h1 && c.intro.length > 80 && c.sections.length >= 3, `${lang} home content is thin`);
    for (const k of keys) assert.ok(c.links[k], `${lang} is missing the ${k} link label`);
  }
});

test('only the home page is localized: sub-pages canonicalize to English with en/x-default hreflang', () => {
  assert.equal(canonicalFor('/es/', 'es'), 'https://typingbull.com/es/');
  assert.equal(canonicalFor('/', 'ja'), 'https://typingbull.com/ja/');
  assert.equal(canonicalFor('/es/learn/', 'es'), 'https://typingbull.com/learn/');
  assert.equal(canonicalFor('/typing-test', 'de'), 'https://typingbull.com/typing-test/');

  const sub = hreflangAlternates('/es/learn/');
  assert.deepEqual(sub, [['x-default', 'https://typingbull.com/learn/'], ['en', 'https://typingbull.com/learn/']]);

  const home = hreflangAlternates('/fr/');
  assert.equal(home.length, 10);
  assert.deepEqual(home[0], ['x-default', 'https://typingbull.com/']);
  assert.ok(home.some(([h, href]) => h === 'hi' && href === 'https://typingbull.com/hi/'));
});
