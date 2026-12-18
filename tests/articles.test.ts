import { test } from 'node:test';
import assert from 'node:assert/strict';
import { ARTICLES, articlePath } from '../src/seo/articles.ts';
import { ARTICLES_INDEX } from '../src/seo/articlesIndex.ts';

const PAGES = ['/learn/', '/play/', '/practice-ground/', '/practice/', '/guidelines/', '/classroom/', '/typing-test/', '/average-typing-speed/'];

test('article slugs are unique and URLs are canonical', () => {
  const slugs = ARTICLES.map((a) => a.slug);
  assert.equal(new Set(slugs).size, slugs.length);
  for (const a of ARTICLES) {
    assert.match(a.slug, /^[a-z0-9-]+$/);
    assert.equal(articlePath(a), a.lang === 'en' ? `/articles/${a.slug}/` : `/${a.lang}/articles/${a.slug}/`);
  }
});

test('titles and descriptions fit search snippets', () => {
  for (const a of ARTICLES) {
    assert.ok(`${a.title} | TypingBull`.length <= 60, `title too long: ${a.title}`);
    assert.ok(a.description.length >= 50 && a.description.length <= 160, `description length ${a.description.length}: ${a.slug}`);
  }
  assert.ok(ARTICLES_INDEX.title.length <= 60);
  assert.ok(ARTICLES_INDEX.description.length <= 160, `index description ${ARTICLES_INDEX.description.length}`);
});

test('every article has real content and working related links', () => {
  const articlePaths = ARTICLES.map(articlePath);
  for (const a of ARTICLES) {
    assert.ok(a.sections.length >= 4, a.slug);
    assert.ok(a.faq.length >= 2, a.slug);
    assert.match(a.datePublished, /^\d{4}-\d{2}-\d{2}$/);
    for (const [path] of a.related) {
      assert.ok(PAGES.includes(path) || articlePaths.includes(path), `${a.slug} links to unknown ${path}`);
    }
  }
});
