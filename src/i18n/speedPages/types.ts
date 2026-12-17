import type { FaqItem } from '../../seo/pageFaqs.ts';

export interface PageMeta {
  title: string;
  description: string;
  h1: string;
  intro: string;
  crumb: string;
}

/** A sentence with an optional inline link: before + <Link>link.text</Link> + after. */
export interface LinkedLine {
  before: string;
  link?: { to: string; text: string };
  after?: string;
}

/**
 * All visible text of the typing test (page + component) and the average-speed page,
 * in one language. English lives in en.ts; the others mirror it key for key.
 */
export interface SpeedPagesText {
  testMeta: PageMeta;
  speedMeta: PageMeta;
  test: {
    bannerTitle: string;
    bannerBody: string;
    bannerMore: string;
    howH2: string;
    howP1: string;
    howP2: LinkedLine;
    tipsH2: string;
    tips: string[];
    faqH2: string;
    faq: FaqItem[];
    ctaH2: string;
    ctaBody: string;
    ctaButton: string;
  };
  ui: {
    durations: [string, string, string, string];
    testLabel: string;
    lengthLabel: string;
    inputLabel: string;
    drill: (keys: string) => string;
    startTouch: string;
    startKeys: string;
    restartTouch: string;
    restartKeys: string;
    srResult: (wpm: number, accuracy: number, title: string) => string;
    accuracyFirst: string;
    lowAccuracy: string;
    shaky: string;
    firstResult: string;
    newBest: (diff: number) => string;
    fasterThanLast: (diff: number) => string;
    yourBest: (best: number) => string;
    learnCta: string;
    shareLabel: string;
    share: string;
    tryAgain: string;
    enterHint: string;
    accuracy: string;
    correct: string;
    mistake: string;
    mistakes: string;
    keysToPractise: string;
    drillKeys: string;
    accuracyUnder95: string;
    saved: string;
    compare: (wpm: number) => string;
    restart: string;
    modeName: (seconds: number) => string;
  };
  speed: {
    bannerTitle: string;
    bannerBody: string;
    checkH2: string;
    yourWpm: string;
    placeholder: string;
    takeTest: string;
    implausible: string;
    nextLevel: (title: string, min: number, diff: number) => string;
    reachCta: (min: number) => string;
    keepEdge: string;
    bandsH2: string;
    bandsCaption: string;
    colLevel: string;
    colWpm: string;
    colMeaning: string;
    bandsNote: string;
    jobsH2: string;
    jobsCaption: string;
    colPurpose: string;
    colTypical: string;
    colNote: string;
    raiseH2: string;
    raise: LinkedLine[];
    faqH2: string;
    faq: FaqItem[];
  };
  /** Keyed by SpeedBand.id. */
  bands: Record<'beginner' | 'below' | 'average' | 'good' | 'fast' | 'expert', { label: string; title: string; blurb: string; encourage: string }>;
  /** Same order as TARGETS_BY_PURPOSE. */
  purposes: { purpose: string; note: string }[];
}
