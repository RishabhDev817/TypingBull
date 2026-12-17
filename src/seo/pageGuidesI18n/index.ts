import type { SupportedLocale } from '../../i18n/ui.ts';
import { PAGE_GUIDES, type GuideKey, type PageGuide, type PageGuides } from '../pageGuides.ts';
import { es } from './es.ts';
import { fr } from './fr.ts';
import { de } from './de.ts';
import { pt } from './pt.ts';
import { it } from './it.ts';
import { ja } from './ja.ts';
import { ko } from './ko.ts';
import { hi } from './hi.ts';

export const PAGE_GUIDES_BY_LANG: Record<SupportedLocale, PageGuides> = { en: PAGE_GUIDES, es, fr, de, pt, it, ja, ko, hi };

/** Guide copy and FAQ for a landing page in the given language, falling back to English. */
export const guideFor = (key: GuideKey, lang: SupportedLocale): PageGuide => (PAGE_GUIDES_BY_LANG[lang] ?? PAGE_GUIDES)[key];
