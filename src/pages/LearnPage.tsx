import React, { useState, useMemo, lazy, Suspense } from 'react';
import { LESSONS } from '../data/lessonData';
import { CHAPTERS, getChapterById, getChapterByLessonId } from '../data/curriculum';
import { getLocalizedChapter } from '../data/curriculumI18n';
import { getTotalStars, getCompletedLessonCount, getLessonProgress, isSkipAheadEnabled, enableSkipAhead } from '../engine/sessionStore';
import { Mascot } from '../components/Mascot';
import { CoinCounter } from '../components/CoinCounter';
import { useI18n } from '../context/I18nContext';
import { usePageSEO } from '../hooks/usePageSEO';
import { routeMetaFor } from '../seo/localizedRouteMeta.ts';
import { LearnGuideSection } from '../components/educational/LearnGuideSection';
import { SiteFooter } from '../components/navigation/SiteFooter';
import { PageGuide } from '../components/PageGuide';
import { guideFor } from '../seo/pageGuidesI18n';

// three.js only loads with the Learn page
const LearnWorld = lazy(() => import('../components/learn-world/LearnWorld'));

const SKIP_AHEAD_LABEL: Record<string, string> = {
  en: 'Already know the basics? Open all chapters',
  es: '¿Ya sabes lo básico? Abre todos los capítulos',
  ja: '基礎は習得済み？すべての章を開く',
  fr: 'Vous maîtrisez les bases ? Ouvrir tous les chapitres',
  de: 'Grundlagen schon drauf? Alle Kapitel öffnen',
  pt: 'Já sabe o básico? Abrir todos os capítulos',
  ko: '기본을 아시나요? 모든 챕터 열기',
  it: 'Conosci già le basi? Apri tutti i capitoli',
  hi: 'बेसिक्स आते हैं? सभी चैप्टर खोलें',
};

/** Leading emoji in translated titles is decoration; the page shows the words only. */
const stripEmoji = (s: string) => s.replace(/^[\p{Extended_Pictographic}️‍\s]+/u, '');

const WORLD_HEIGHT = 'max(560px, calc(100vh - 200px))';

export const LearnPage: React.FC = () => {
  const { t, currentLang } = useI18n();
  usePageSEO({
    lang: currentLang,
    canonicalPath: '/learn/',
    title: routeMetaFor('learn', currentLang).title,
    description: routeMetaFor('learn', currentLang).description,
  });
  const totalStars = getTotalStars();
  const completedCount = getCompletedLessonCount();

  // Start at the chapter of the first unfinished lesson
  const initialChapterId = useMemo(() => {
    const progressList = getLessonProgress();
    for (const lesson of LESSONS) {
      const p = progressList.find(item => item.lessonId === lesson.id);
      if (!p?.completed) return getChapterByLessonId(lesson.id)?.id ?? 'home-row';
    }
    return 'home-row';
  }, []);

  const [selectedChapterId, setSelectedChapterId] = useState<string>(initialChapterId);
  const [skipAhead, setSkipAhead] = useState(isSkipAheadEnabled);

  const selectedChapter = getLocalizedChapter(getChapterById(selectedChapterId) || CHAPTERS[0], currentLang);
  const percent = Math.round((completedCount / LESSONS.length) * 100);

  const mascotMood = completedCount >= LESSONS.length
    ? ('cheering' as const)
    : completedCount > 0
    ? ('happy' as const)
    : ('idle' as const);

  return (
    <div className="w-full flex-1 flex flex-col min-h-screen relative p-3 md:p-5 lg:p-6 text-ink">
      <header className="w-full mb-4 flex flex-col md:flex-row md:items-center justify-between gap-4 rounded-2xl border border-black/5 dark:border-white/10 bg-white/85 dark:bg-slate-900/80 p-4 md:p-5 backdrop-blur-md shadow-sm">
        <div className="flex items-center gap-3">
          <Mascot mood={mascotMood} size="sm" className="shrink-0" />
          <div>
            <h1 className="text-xl md:text-2xl font-semibold tracking-tight text-ink">
              {stripEmoji(t('learn.title'))}
            </h1>
            <p className="mt-1 text-sm text-body">
              {completedCount >= LESSONS.length
                ? t('learn.allMastered')
                : `${t('learn.exploring')} ${selectedChapter.title} (${selectedChapter.lessonRange[0]}–${selectedChapter.lessonRange[1]})`}
            </p>
          </div>
        </div>

        <div className="flex flex-wrap items-center gap-x-5 gap-y-3 text-sm">
          <dl className="flex items-center gap-5 tabular-nums">
            <div>
              <dt className="text-xs text-mute">{t('learn.lessonsCount')}</dt>
              <dd className="font-medium text-ink">{completedCount}/{LESSONS.length}</dd>
            </div>
            <div>
              <dt className="text-xs text-mute">{t('learn.starsCount')}</dt>
              <dd className="font-medium text-ink">{totalStars}/{LESSONS.length * 3}</dd>
            </div>
            <div className="hidden md:block">
              <dt className="sr-only">Coins</dt>
              <dd className="text-ink"><CoinCounter compact /></dd>
            </div>
          </dl>
          <div className="w-full md:w-40">
            <div className="flex justify-between text-xs text-mute tabular-nums">
              <span>{t('learn.curriculum')}</span>
              <span>{percent}%</span>
            </div>
            <div className="mt-1 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
              <div className="h-full rounded-full bg-amber-500 transition-[width] duration-700" style={{ width: `${percent}%` }} />
            </div>
          </div>
        </div>
      </header>

      {!skipAhead && (
        <div className="w-full flex justify-end -mt-1 mb-3">
          <button
            type="button"
            onClick={() => { enableSkipAhead(); setSkipAhead(true); }}
            className="min-h-10 px-3 rounded-lg text-sm text-body hover:text-ink hover:bg-black/5 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
          >
            {SKIP_AHEAD_LABEL[currentLang] || SKIP_AHEAD_LABEL.en}
          </button>
        </div>
      )}

      <Suspense fallback={<div className="w-full rounded-2xl bg-slate-200 dark:bg-slate-900" style={{ height: WORLD_HEIGHT }} />}>
        <LearnWorld
          selectedChapterId={selectedChapterId}
          onSelectChapter={setSelectedChapterId}
          unlockKey={skipAhead}
          height={WORLD_HEIGHT}
        />
      </Suspense>

      {/* English-only long read; other languages get the translated PageGuide. */}
      {currentLang === 'en' && (
        <div className="max-w-6xl mx-auto w-full px-2">
          <LearnGuideSection />
        </div>
      )}

      {<PageGuide guide={guideFor('learn', currentLang)} className="mt-10 px-2" />}

      <div className="mt-12 max-w-6xl mx-auto w-full">
        <SiteFooter />
      </div>
    </div>
  );
};

export default LearnPage;
