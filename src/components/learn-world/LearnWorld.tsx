import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lock, Star, Check, Play, X, Keyboard, TrendingUp, Hash, Puzzle, Gauge } from 'lucide-react';
import { CHAPTERS, SECTIONS, getSectionById } from '../../data/curriculum';
import { getLessonsForChapter } from '../../data/lessons/index';
import { getLocalizedChapter } from '../../data/curriculumI18n';
import { getLessonProgressById, isLessonUnlocked } from '../../engine/sessionStore';
import { useI18n } from '../../context/I18nContext';
import { useTheme } from '../../context/ThemeContext';
import { KeyboardWorld3D, type WorldStation } from './KeyboardWorld3D';
import { stepIndex } from './worldMath';
import { BoardRow, BOARD_TONES } from '../railway/DepartureBoard';

type Labels = {
  now: string; next: string; platform: string; continueTo: string; start: string; replay: string;
  locked: string; lockedHint: string; lessons: string; departing: string; hint: string;
};

const LABELS: Record<string, Labels> = {
  en: { now: 'Now', next: 'Next', platform: 'Platform', continueTo: 'Continue to', start: 'Start lesson', replay: 'Replay chapter', locked: 'Locked', lockedHint: 'Finish the station before this one to open it.', lessons: 'lessons', departing: 'Departing', hint: 'Drag to spin the world. Tap a station, use the arrow keys or the stops below to travel.' },
  es: { now: 'Ahora', next: 'Siguiente', platform: 'Andén', continueTo: 'Continuar a', start: 'Empezar lección', replay: 'Repetir capítulo', locked: 'Bloqueado', lockedHint: 'Termina la estación anterior para desbloquearla.', lessons: 'lecciones', departing: 'Saliendo', hint: 'Arrastra para girar el mundo. Toca una estación, usa las flechas o las paradas de abajo para viajar.' },
  fr: { now: 'Ici', next: 'Suivant', platform: 'Quai', continueTo: 'Continuer vers', start: 'Commencer la leçon', replay: 'Rejouer le chapitre', locked: 'Verrouillé', lockedHint: 'Terminez la gare précédente pour la débloquer.', lessons: 'leçons', departing: 'Départ', hint: 'Faites glisser pour tourner le monde. Touchez une gare, utilisez les flèches ou les arrêts en bas pour voyager.' },
  de: { now: 'Jetzt', next: 'Nächster', platform: 'Gleis', continueTo: 'Weiter nach', start: 'Lektion starten', replay: 'Kapitel wiederholen', locked: 'Gesperrt', lockedHint: 'Schließe den Bahnhof davor ab, um ihn freizuschalten.', lessons: 'Lektionen', departing: 'Abfahrt', hint: 'Ziehen, um die Welt zu drehen. Tippe auf einen Bahnhof oder nutze die Pfeiltasten oder die Halte unten.' },
  pt: { now: 'Agora', next: 'Próxima', platform: 'Plataforma', continueTo: 'Continuar para', start: 'Começar lição', replay: 'Repetir capítulo', locked: 'Bloqueado', lockedHint: 'Termine a estação anterior para desbloquear.', lessons: 'lições', departing: 'Partindo', hint: 'Arraste para girar o mundo. Toque numa estação, use as setas ou as paradas abaixo para viajar.' },
  it: { now: 'Ora', next: 'Prossima', platform: 'Binario', continueTo: 'Prosegui verso', start: 'Inizia lezione', replay: 'Ripeti capitolo', locked: 'Bloccato', lockedHint: 'Completa la stazione precedente per sbloccarla.', lessons: 'lezioni', departing: 'In partenza', hint: 'Trascina per ruotare il mondo. Tocca una stazione, usa le frecce o le fermate in basso per viaggiare.' },
  ja: { now: '現在', next: '次', platform: 'ホーム', continueTo: '次へ進む:', start: 'レッスン開始', replay: '章をもう一度', locked: 'ロック中', lockedHint: '前の駅をクリアすると解放されます。', lessons: 'レッスン', departing: '発車', hint: 'ドラッグで世界を回転。駅をタップするか、矢印キーや下の停車駅で移動できます。' },
  ko: { now: '현재', next: '다음', platform: '플랫폼', continueTo: '다음으로:', start: '레슨 시작', replay: '챕터 다시 하기', locked: '잠김', lockedHint: '이전 역을 마치면 열립니다.', lessons: '레슨', departing: '출발', hint: '드래그해서 세계를 돌려 보세요. 역을 누르거나 화살표 키, 아래 정류장으로 이동합니다.' },
  hi: { now: 'अभी', next: 'अगला', platform: 'प्लेटफ़ॉर्म', continueTo: 'आगे बढ़ें:', start: 'पाठ शुरू करें', replay: 'चैप्टर दोहराएँ', locked: 'लॉक', lockedHint: 'इसे खोलने के लिए पिछला स्टेशन पूरा करें।', lessons: 'पाठ', departing: 'रवाना', hint: 'दुनिया घुमाने के लिए खींचें। स्टेशन पर टैप करें, या तीर कुंजियों और नीचे के स्टॉप से यात्रा करें।' },
};

/** One line icon per curriculum section, shown in the stops along the bottom. */
const SECTION_ICONS: Record<string, React.ComponentType<{ className?: string; strokeWidth?: number }>> = {
  'core-keyboard': Keyboard,
  'basic-fluency': TrendingUp,
  'specialized-mechanics': Hash,
  'micro-drills': Puzzle,
  'advanced-speed': Gauge,
};

/** Sky behind the planet for each time of day. Night is a moonlit blue, not black. */
const SKY = {
  day: 'linear-gradient(180deg, #a9d8f0 0%, #d6ecf5 55%, #f6e7d2 100%)',
  evening: 'linear-gradient(180deg, #4a3f7a 0%, #b8647a 52%, #f4a76a 100%)',
  night: 'linear-gradient(180deg, #1b2552 0%, #2b3a72 55%, #4a4a86 100%)',
} as const;

function hasWebGL(): boolean {
  try {
    const c = document.createElement('canvas');
    return !!(c.getContext('webgl2') || c.getContext('webgl'));
  } catch {
    return false;
  }
}

interface LearnWorldProps {
  selectedChapterId: string;
  onSelectChapter: (id: string) => void;
  /** Changes when skip-ahead is turned on, so lock states are read again. */
  unlockKey: unknown;
  height: string;
}

/** Panels per time of day: white by day, warm cream at sunset, lit blue at night. */
const SURFACE = {
  day: 'border border-black/5 bg-white/90 text-slate-900 shadow-sm backdrop-blur-md',
  evening: 'border border-orange-900/10 bg-[#fff4ea]/92 text-slate-900 shadow-sm backdrop-blur-md',
  night: 'border border-white/10 bg-[#1c2850]/85 text-slate-100 shadow-sm backdrop-blur-md',
} as const;
const iconBtn = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500';

export const LearnWorld: React.FC<LearnWorldProps> = ({ selectedChapterId, onSelectChapter, unlockKey, height }) => {
  const navigate = useNavigate();
  const { currentLang } = useI18n();
  const { phase } = useTheme();
  const surface = SURFACE[phase];
  const L = LABELS[currentLang] || LABELS.en;
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );
  // Without WebGL the board, panel and stops still work over a plain sky
  const [supported, setSupported] = useState(hasWebGL);

  const chapters = useMemo(() => [...CHAPTERS].sort((a, b) => a.order - b.order), []);
  const localized = useMemo(() => chapters.map(ch => getLocalizedChapter(ch, currentLang)), [chapters, currentLang]);

  const stations: WorldStation[] = useMemo(
    () => localized.map(ch => ({
      id: ch.id,
      label: ch.title,
      color: ch.color,
      unlocked: isLessonUnlocked(ch.lessonRange[0]),
    })),
    // unlockKey forces a fresh read of saved progress
    [localized, unlockKey],
  );

  const selected = Math.max(0, chapters.findIndex(ch => ch.id === selectedChapterId));
  const [riding, setRiding] = useState(false);
  const [panelOpen, setPanelOpen] = useState(true);

  const go = useCallback((i: number) => {
    onSelectChapter(chapters[i].id);
    setPanelOpen(true);
  }, [chapters, onSelectChapter]);

  // Arrow keys travel between stations, unless the user is typing somewhere
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      const target = e.target as HTMLElement | null;
      if (target && (target.isContentEditable || /^(INPUT|TEXTAREA|SELECT)$/.test(target.tagName))) return;
      if (e.key === 'ArrowRight') { e.preventDefault(); go(stepIndex(selected, chapters.length, 1)); }
      if (e.key === 'ArrowLeft') { e.preventDefault(); go(stepIndex(selected, chapters.length, -1)); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [go, selected, chapters.length]);

  const chapter = localized[selected];
  const station = stations[selected];
  const prevIdx = stepIndex(selected, chapters.length, -1);
  const nextIdx = stepIndex(selected, chapters.length, 1);
  const section = getSectionById(chapter.sectionId);

  const lessons = useMemo(() => getLessonsForChapter(chapter.id), [chapter.id]);
  const lessonState = useMemo(
    () => lessons.map(l => {
      const p = getLessonProgressById(l.id);
      return { id: l.id, done: !!p?.completed, stars: p?.starsEarned ?? 0, unlocked: isLessonUnlocked(l.id) };
    }),
    [lessons, unlockKey],
  );
  const doneCount = lessonState.filter(l => l.done).length;
  const starCount = lessonState.reduce((s, l) => s + l.stars, 0);
  const nextLesson = lessonState.find(l => !l.done && l.unlocked);
  const allDone = doneCount === lessons.length && lessons.length > 0;

  return (
    <div
      className="relative w-full overflow-hidden rounded-2xl border border-black/5 dark:border-white/10"
      style={{ height, background: SKY[phase] }}
    >
      {supported && (
        <KeyboardWorld3D
          stations={stations}
          selected={selected}
          theme={phase}
          reducedMotion={reducedMotion}
          onSelect={go}
          onDepart={() => setRiding(true)}
          onArrive={() => setRiding(false)}
          onUnsupported={() => setSupported(false)}
        />
      )}

      {/* Departure board */}
      <div className={`absolute left-3 top-3 z-10 flex items-center gap-2 rounded-xl p-2 ${surface}`}>
        <button type="button" onClick={() => go(prevIdx)} aria-label={localized[prevIdx].title} title={localized[prevIdx].title} className={iconBtn}>
          <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <div className={`flex flex-col gap-1 rounded-lg px-2 py-1.5 transition-colors ${BOARD_TONES[phase].panel}`}>
          <BoardRow label={L.now} text={riding ? L.departing : chapter.title} tone={phase} />
          <BoardRow label={L.next} text={localized[nextIdx].title} tone={phase} />
        </div>
        <button type="button" onClick={() => go(nextIdx)} aria-label={localized[nextIdx].title} title={localized[nextIdx].title} className={iconBtn}>
          <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
        </button>
        <p className="sr-only" aria-live="polite">
          {riding ? L.departing : `${L.now}: ${chapter.title}. ${L.next}: ${localized[nextIdx].title}.`}
        </p>
      </div>

      {/* Station panel */}
      <AnimatePresence>
        {panelOpen && !riding && (
          <motion.section
            key={chapter.id}
            aria-label={chapter.title}
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: 8 }}
            transition={{ duration: 0.2, ease: [0.2, 0, 0, 1] }}
            className={`absolute z-10 flex flex-col gap-4 overflow-y-auto rounded-2xl p-5
              inset-x-3 bottom-20 max-h-[46%]
              md:inset-x-auto md:right-3 md:top-3 md:bottom-20 md:max-h-none md:w-[340px] ${surface}`}
          >
            <div className="flex items-start justify-between gap-3">
              <div className="min-w-0">
                <p className="text-xs text-slate-500 dark:text-slate-400">
                  {L.platform} {chapter.order + 1} · {section?.title}
                </p>
                <h2 className="mt-1 flex items-center gap-2 text-xl font-semibold leading-tight">
                  <span aria-hidden="true" className="h-2.5 w-2.5 shrink-0 rounded-full" style={{ background: chapter.color }} />
                  {chapter.title}
                </h2>
              </div>
              <button type="button" onClick={() => setPanelOpen(false)} aria-label="Close" className={iconBtn}>
                <X className="h-4 w-4" strokeWidth={1.75} />
              </button>
            </div>
            <p className="text-sm text-slate-600 dark:text-slate-300">{chapter.description}</p>

            <div>
              <div className="flex items-baseline justify-between text-sm tabular-nums">
                <span>{doneCount}/{lessons.length} {L.lessons}</span>
                <span className="flex items-center gap-1 text-slate-500 dark:text-slate-400">
                  <Star className="h-3.5 w-3.5" strokeWidth={1.75} />{starCount}/{lessons.length * 3}
                </span>
              </div>
              <div className="mt-2 h-1.5 w-full overflow-hidden rounded-full bg-black/10 dark:bg-white/10">
                <div className="h-full rounded-full transition-[width] duration-500" style={{ width: `${lessons.length ? (doneCount / lessons.length) * 100 : 0}%`, background: chapter.color }} />
              </div>
            </div>

            {station.unlocked ? (
              <button
                type="button"
                onClick={() => navigate(`/learn/${nextLesson?.id ?? lessons[0].id}`)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-lg bg-amber-400 px-4 text-sm font-medium text-slate-950 hover:bg-amber-300 active:scale-[0.98] transition-[background-color,transform] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500"
              >
                <Play className="h-4 w-4" strokeWidth={1.75} />
                {allDone || !nextLesson ? L.replay : `${L.start} ${nextLesson.id}`}
              </button>
            ) : (
              <p className="flex items-center gap-2 rounded-lg bg-black/5 px-3 py-2.5 text-sm text-slate-600 dark:bg-white/5 dark:text-slate-300">
                <Lock className="h-4 w-4 shrink-0" strokeWidth={1.75} />{L.lockedHint}
              </p>
            )}

            <ol className="grid grid-cols-6 gap-1.5" aria-label={`${chapter.title}: ${L.lessons}`}>
              {lessonState.map(l => (
                <li key={l.id}>
                  <button
                    type="button"
                    disabled={!l.unlocked}
                    onClick={() => navigate(`/learn/${l.id}`)}
                    aria-label={`${l.id}${l.done ? ` ✓ ${l.stars}★` : ''}${l.unlocked ? '' : ` ${L.locked}`}`}
                    className={`flex h-9 w-full items-center justify-center rounded-md text-xs font-medium tabular-nums transition-colors focus-visible:outline-2 focus-visible:outline-amber-500 ${
                      l.done
                        ? 'bg-emerald-600/15 text-emerald-700 hover:bg-emerald-600/25 dark:bg-emerald-400/15 dark:text-emerald-300 dark:hover:bg-emerald-400/25 cursor-pointer'
                        : l.unlocked
                        ? 'bg-black/5 text-slate-900 ring-1 ring-amber-500/70 hover:bg-black/10 dark:bg-white/10 dark:text-white dark:hover:bg-white/15 cursor-pointer'
                        : 'bg-black/[0.03] text-slate-400 dark:bg-white/5 dark:text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {l.done ? <Check className="h-3.5 w-3.5" strokeWidth={2} /> : l.unlocked ? l.id : <Lock className="h-3 w-3" strokeWidth={1.75} />}
                  </button>
                </li>
              ))}
            </ol>

            <button
              type="button"
              onClick={() => go(nextIdx)}
              className="mt-auto flex min-h-11 items-center justify-center gap-1.5 rounded-lg border border-black/10 px-3 text-sm hover:bg-black/5 dark:border-white/15 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500"
            >
              {L.continueTo} {localized[nextIdx].title}<ChevronRight className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </motion.section>
        )}
      </AnimatePresence>

      {!panelOpen && !riding && (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className={`absolute right-3 top-3 z-10 flex min-h-11 items-center gap-2 rounded-xl px-4 text-sm transition-colors cursor-pointer ${surface}`}
        >
          <span aria-hidden="true" className="h-2 w-2 rounded-full" style={{ background: chapter.color }} />
          {chapter.title}
        </button>
      )}

      {/* Stops along the bottom: one per curriculum section */}
      <nav
        aria-label="Sections"
        className={`absolute bottom-3 left-1/2 z-10 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-xl p-1.5 ${surface}`}
      >
        {SECTIONS.map(sec => {
          const first = chapters.findIndex(ch => ch.id === sec.chapterIds[0]);
          const active = sec.id === chapter.sectionId;
          const Icon = SECTION_ICONS[sec.id] ?? Keyboard;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => go(first)}
              title={sec.title}
              aria-label={sec.title}
              aria-current={active ? 'true' : undefined}
              className={`flex h-9 min-w-9 items-center justify-center gap-2 rounded-lg px-2.5 text-sm transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500 ${
                active
                  ? 'bg-amber-400 text-slate-950'
                  : 'text-slate-600 hover:bg-black/5 dark:text-slate-300 dark:hover:bg-white/10'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
              {active && <span className="hidden sm:inline whitespace-nowrap font-medium">{sec.title}</span>}
            </button>
          );
        })}
      </nav>

      <p className="pointer-events-none absolute bottom-[4.5rem] left-3 z-0 hidden max-w-xs text-xs text-slate-700/80 dark:text-white/55 lg:block">
        {L.hint}
      </p>
    </div>
  );
};

export default LearnWorld;
