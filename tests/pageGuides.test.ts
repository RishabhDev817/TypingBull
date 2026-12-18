import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PAGE_GUIDES } from '../src/seo/pageGuides.ts';
import { CHAPTERS } from '../src/data/curriculum.ts';
import { MULTIPLAYER_CONSTANTS } from '../src/types/multiplayer.ts';

// The guide copy quotes product numbers; fail loudly when the product changes and the copy does not.
const allText = (g: { sections: { text: string }[]; faq: { answer: string }[] }) =>
  [...g.sections.map((s) => s.text), ...g.faq.map((f) => f.answer)].join(' ');

test('learn guide matches the curriculum size', () => {
  const lessons = Math.max(...CHAPTERS.map((c) => c.lessonRange[1]));
  const text = allText(PAGE_GUIDES.learn);
  assert.ok(text.includes(`${lessons} short lessons`), `expected ${lessons} lessons in copy`);
  assert.ok(text.includes(`${CHAPTERS.length} chapters`), `expected ${CHAPTERS.length} chapters in copy`);
});

test('race guide matches room size and race length', () => {
  const text = allText(PAGE_GUIDES.practiceGround);
  assert.ok(text.includes(`up to ${MULTIPLAYER_CONSTANTS.MAX_PLAYERS} players`) || text.includes(`2 to ${MULTIPLAYER_CONSTANTS.MAX_PLAYERS} racers`));
  assert.equal(MULTIPLAYER_CONSTANTS.DEFAULT_RACE_DURATION_SECONDS, 150, 'copy says 2.5 minutes');
});

test('every guide has sections and at least 4 FAQs', () => {
  for (const [key, g] of Object.entries(PAGE_GUIDES)) {
    assert.ok(g.sections.length >= 3, key);
    assert.ok(g.faq.length >= 4, key);
  }
});

import { PAGE_GUIDES_BY_LANG } from '../src/seo/pageGuidesI18n/index.ts';

test('every language has at least the English guide structure and the same product numbers as English', () => {
  for (const [lang, guides] of Object.entries(PAGE_GUIDES_BY_LANG)) {
    for (const [key, en] of Object.entries(PAGE_GUIDES)) {
      const g = guides[key as keyof typeof guides];
      // A language may add market-specific sections (e.g. romaji in Japanese), never drop English ones.
      assert.ok(g.sections.length >= en.sections.length, `${lang}/${key} sections`);
      assert.ok(g.faq.length >= en.faq.length, `${lang}/${key} faq`);
    }
    assert.ok(allText(guides.learn).includes('685'), `${lang} learn lesson count`);
    assert.ok(allText(guides.learn).includes('25'), `${lang} learn chapter count`);
    assert.ok(allText(guides.practiceGround).includes('8'), `${lang} race size`);
  }
});
