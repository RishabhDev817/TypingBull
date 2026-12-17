import type { SupportedLocale } from '../ui.ts';
import type { SpeedPagesText } from './types.ts';
import { en } from './en.ts';
import { es } from './es.ts';
import { fr } from './fr.ts';
import { de } from './de.ts';
import { pt } from './pt.ts';
import { it } from './it.ts';
import { ja } from './ja.ts';
import { ko } from './ko.ts';
import { hi } from './hi.ts';

export const SPEED_PAGES_TEXT: Record<SupportedLocale, SpeedPagesText> = { en, es, fr, de, pt, it, ja, ko, hi };

export const speedPagesText = (lang: SupportedLocale): SpeedPagesText => SPEED_PAGES_TEXT[lang] ?? en;

export type { SpeedPagesText, LinkedLine } from './types.ts';
