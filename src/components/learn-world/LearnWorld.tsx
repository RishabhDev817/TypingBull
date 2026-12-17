import React, { useCallback, useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { motion, AnimatePresence } from 'framer-motion';
import { ChevronLeft, ChevronRight, Lock, Star, Check, Play } from 'lucide-react';
import { CHAPTERS, SECTIONS, getSectionById } from '../../data/curriculum';
import { getLessonsForChapter } from '../../data/lessons/index';
import { getLocalizedChapter } from '../../data/curriculumI18n';
import { getLessonProgressById, isLessonUnlocked } from '../../engine/sessionStore';
import { useI18n } from '../../context/I18nContext';
import { KeyboardWorld3D, type WorldStation } from './KeyboardWorld3D';
import { stepIndex } from './worldMath';

type Labels = {
  now: string; next: string; platform: string; continueTo: string; start: string; replay: string;
  locked: string; lockedHint: string; lessons: string; departing: string; hint: string;
};

const LABELS: Record<string, Labels> = {
  en: { now: 'Now', next: 'Next', platform: 'Platform', continueTo: 'Continue to', start: 'Start lesson', replay: 'Replay chapter', locked: 'Locked', lockedHint: 'Finish the station before this one to unlock it.', lessons: 'lessons', departing: 'Departing', hint: 'Drag to spin the world. Tap a station, use the arrow keys or the stops below to travel.' },
  es: { now: 'Ahora', next: 'Siguiente', platform: 'Andén', continueTo: 'Continuar a', start: 'Empezar lección', replay: 'Repetir capítulo', locked: 'Bloqueado', lockedHint: 'Termina la estación anterior para desbloquearla.', lessons: 'lecciones', departing: 'Saliendo', hint: 'Arrastra para girar el mundo. Toca una estación, usa las flechas o las paradas de abajo para viajar.' },
  fr: { now: 'Ici', next: 'Suivant', platform: 'Quai', continueTo: 'Continuer vers', start: 'Commencer la leçon', replay: 'Rejouer le chapitre', locked: 'Verrouillé', lockedHint: 'Terminez la gare précédente pour la débloquer.', lessons: 'leçons', departing: 'Départ', hint: 'Faites glisser pour tourner le monde. Touchez une gare, utilisez les flèches ou les arrêts en bas pour voyager.' },
  de: { now: 'Jetzt', next: 'Nächster', platform: 'Gleis', continueTo: 'Weiter nach', start: 'Lektion starten', replay: 'Kapitel wiederholen', locked: 'Gesperrt', lockedHint: 'Schließe den Bahnhof davor ab, um ihn freizuschalten.', lessons: 'Lektionen', departing: 'Abfahrt', hint: 'Ziehen, um die Welt zu drehen. Tippe auf einen Bahnhof oder nutze die Pfeiltasten oder die Halte unten.' },
  pt: { now: 'Agora', next: 'Próxima', platform: 'Plataforma', continueTo: 'Continuar para', start: 'Começar lição', replay: 'Repetir capítulo', locked: 'Bloqueado', lockedHint: 'Termine a estação anterior para desbloquear.', lessons: 'lições', departing: 'Partindo', hint: 'Arraste para girar o mundo. Toque numa estação, use as setas ou as paradas abaixo para viajar.' },
  it: { now: 'Ora', next: 'Prossima', platform: 'Binario', continueTo: 'Prosegui verso', start: 'Inizia lezione', replay: 'Ripeti capitolo', locked: 'Bloccato', lockedHint: 'Completa la stazione precedente per sbloccarla.', lessons: 'lezioni', departing: 'In partenza', hint: 'Trascina per ruotare il mondo. Tocca una stazione, usa le frecce o le fermate in basso per viaggiare.' },
  ja: { now: '現在', next: '次', platform: 'ホーム', continueTo: '次へ進む:', start: 'レッスン開始', replay: '章をもう一度', locked: 'ロック中', lockedHint: '前の駅をクリアすると解放されます。', lessons: 'レッスン', departing: '発車', hint: 'ドラッグで世界を回転。駅をタップするか、矢印キーや下の停車駅で移動できます。' },
  ko: { now: '현재', next: '다음', platform: '플랫폼', continueTo: '다음으로:', start: '레슨 시작', replay: '챕터 다시 하기', locked: '잠김', lockedHint: '이전 역을 마치면 열립니다.', lessons: '레슨', departing: '출발', hint: '드래그해서 세계를 돌려 보세요. 역을 누르거나 화살표 키, 아래 정류장으로 이동합니다.' },
  hi: { now: 'अभी', next: 'अगला', platform: 'प्लेटफ़ॉर्म', continueTo: 'आगे बढ़ें:', start: 'पाठ शुरू करें', replay: 'चैप्टर दोहराएँ', locked: 'लॉक', lockedHint: 'इसे खोलने के लिए पिछला स्टेशन पूरा करें।', lessons: 'पाठ', departing: 'रवाना', hint: 'दुनिया घुमाने के लिए खींचें। स्टेशन पर टैप करें, या तीर कुंजियों और नीचे के स्टॉप से यात्रा करें।' },
};

const BOARD_CHARS = 16;

/** One row of the split-flap departure board. */
const BoardRow: React.FC<{ label: string; text: string }> = ({ label, text }) => {
  const chars = Array.from(text.toLocaleUpperCase()).slice(0, BOARD_CHARS);
  while (chars.length < BOARD_CHARS) chars.push(' ');
  return (
    <div className="flex items-center gap-2">
      <span className="w-10 text-[9px] font-black uppercase tracking-widest text-amber-200/70">{label}</span>
      <div className="flex gap-[2px]" aria-hidden="true">
        {chars.map((ch, i) => (
          <motion.span
            key={`${i}-${ch}`}
            initial={{ rotateX: -90, opacity: 0.3 }}
            animate={{ rotateX: 0, opacity: 1 }}
            transition={{ duration: 0.25, delay: i * 0.018 }}
            className="flex h-6 w-[15px] sm:w-[17px] items-center justify-center rounded-[3px] bg-slate-950 font-mono text-[12px] font-bold text-amber-100 shadow-[inset_0_-1px_0_rgba(255,255,255,0.08),inset_0_1px_0_rgba(0,0,0,0.6)]"
          >
            {ch}
          </motion.span>
        ))}
      </div>
    </div>
  );
};

interface LearnWorldProps {
  selectedChapterId: string;
  onSelectChapter: (id: string) => void;
  /** Changes when skip-ahead is turned on, so lock states are read again. */
  unlockKey: unknown;
  onUnsupported: () => void;
}

export const LearnWorld: React.FC<LearnWorldProps> = ({ selectedChapterId, onSelectChapter, unlockKey, onUnsupported }) => {
  const navigate = useNavigate();
  const { currentLang } = useI18n();
  const L = LABELS[currentLang] || LABELS.en;
  const reducedMotion = useMemo(
    () => typeof window !== 'undefined' && window.matchMedia('(prefers-reduced-motion: reduce)').matches,
    [],
  );

  const chapters = useMemo(() => [...CHAPTERS].sort((a, b) => a.order - b.order), []);
  const localized = useMemo(() => chapters.map(ch => getLocalizedChapter(ch, currentLang)), [chapters, currentLang]);

  const stations: WorldStation[] = useMemo(
    () => localized.map(ch => ({
      id: ch.id,
      label: ch.title,
      icon: ch.icon,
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
      className="relative w-full overflow-hidden rounded-3xl border border-white/10 shadow-2xl"
      style={{
        height: 'max(560px, calc(100vh - 170px))',
        background: 'radial-gradient(120% 90% at 50% 15%, #3b2a63 0%, #241a45 40%, #120d26 75%, #0b0818 100%)',
      }}
    >
      <KeyboardWorld3D
        stations={stations}
        selected={selected}
        reducedMotion={reducedMotion}
        onSelect={go}
        onDepart={() => setRiding(true)}
        onArrive={() => setRiding(false)}
        onUnsupported={onUnsupported}
      />

      {/* Departure board */}
      <div className="pointer-events-auto absolute left-3 top-3 z-10 flex items-center gap-2 rounded-2xl border border-white/10 bg-slate-900/80 p-2 shadow-xl backdrop-blur-md">
        <button
          type="button"
          onClick={() => go(stepIndex(selected, chapters.length, -1))}
          aria-label={`${L.continueTo} ${localized[stepIndex(selected, chapters.length, -1)].title}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <ChevronLeft className="h-4 w-4" />
        </button>
        <div className="flex flex-col gap-1">
          <BoardRow label={L.now} text={riding ? L.departing : chapter.title} />
          <BoardRow label={L.next} text={localized[nextIdx].title} />
        </div>
        <button
          type="button"
          onClick={() => go(nextIdx)}
          aria-label={`${L.continueTo} ${localized[nextIdx].title}`}
          className="flex h-9 w-9 items-center justify-center rounded-xl bg-white/10 text-white hover:bg-white/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
        >
          <ChevronRight className="h-4 w-4" />
        </button>
        <p className="sr-only" aria-live="polite">
          {riding ? L.departing : `${L.now}: ${chapter.title}. ${L.next}: ${localized[nextIdx].title}.`}
        </p>
      </div>

      {/* Station panel */}
      <AnimatePresence>
        {panelOpen && !riding && (
          <motion.aside
            key={chapter.id}
            initial={{ opacity: 0, x: 24 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: 24 }}
            transition={{ duration: 0.25 }}
            className="absolute z-10 flex flex-col gap-3 overflow-y-auto rounded-3xl border border-white/15 bg-slate-900/85 p-4 text-white shadow-2xl backdrop-blur-xl
              inset-x-3 bottom-20 max-h-[45%]
              md:inset-x-auto md:right-3 md:top-3 md:bottom-20 md:max-h-none md:w-[340px]"
          >
            <div className="flex items-start justify-between gap-3">
              <div>
                <p className="text-[10px] font-black uppercase tracking-widest text-slate-400">
                  {section?.icon} {section?.title}
                </p>
                <h2 className="mt-1 text-2xl font-extrabold leading-tight">
                  <span aria-hidden="true" className="mr-1.5">{chapter.icon}</span>{chapter.title}
                </h2>
              </div>
              <span className="shrink-0 rounded-lg bg-white/10 px-2 py-1 text-[10px] font-black uppercase tracking-widest text-amber-200">
                {L.platform} {chapter.order + 1}
              </span>
            </div>
            <p className="text-sm text-slate-300">{chapter.description}</p>

            <div className="flex items-center gap-3 text-xs font-extrabold">
              <span className="rounded-xl bg-emerald-500/20 px-2.5 py-1 text-emerald-300">{doneCount}/{lessons.length} {L.lessons}</span>
              <span className="flex items-center gap-1 rounded-xl bg-amber-500/20 px-2.5 py-1 text-amber-300">
                <Star className="h-3.5 w-3.5 fill-amber-400 text-amber-500" />{starCount}/{lessons.length * 3}
              </span>
            </div>
            <div className="h-2 w-full overflow-hidden rounded-full bg-white/10">
              <div className="h-full rounded-full transition-all" style={{ width: `${lessons.length ? (doneCount / lessons.length) * 100 : 0}%`, background: chapter.color }} />
            </div>

            {station.unlocked ? (
              <button
                type="button"
                onClick={() => navigate(`/learn/${nextLesson?.id ?? lessons[0].id}`)}
                className="flex min-h-11 items-center justify-center gap-2 rounded-2xl bg-amber-300 px-4 text-sm font-extrabold text-slate-900 hover:bg-amber-200 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-200"
              >
                <Play className="h-4 w-4 fill-slate-900" />
                {allDone || !nextLesson ? L.replay : `${L.start} ${nextLesson.id}`}
              </button>
            ) : (
              <div className="flex items-center gap-2 rounded-2xl bg-white/5 px-3 py-2.5 text-xs font-bold text-slate-300">
                <Lock className="h-4 w-4 shrink-0" />{L.lockedHint}
              </div>
            )}

            <ol className="grid grid-cols-6 gap-1.5" aria-label={`${chapter.title}: ${L.lessons}`}>
              {lessonState.map(l => (
                <li key={l.id}>
                  <button
                    type="button"
                    disabled={!l.unlocked}
                    onClick={() => navigate(`/learn/${l.id}`)}
                    aria-label={`${l.id}${l.done ? ` ✓ ${l.stars}★` : ''}${l.unlocked ? '' : ` ${L.locked}`}`}
                    className={`relative flex h-9 w-full items-center justify-center rounded-lg text-[11px] font-extrabold transition-colors focus-visible:outline-2 focus-visible:outline-amber-300 ${
                      l.done
                        ? 'bg-emerald-500/25 text-emerald-200 hover:bg-emerald-500/40 cursor-pointer'
                        : l.unlocked
                        ? 'bg-white/15 text-white ring-1 ring-amber-300/60 hover:bg-white/25 cursor-pointer'
                        : 'bg-white/5 text-slate-500 cursor-not-allowed'
                    }`}
                  >
                    {l.done ? <Check className="h-3.5 w-3.5" /> : l.unlocked ? l.id : <Lock className="h-3 w-3" />}
                  </button>
                </li>
              ))}
            </ol>

            <div className="mt-auto flex gap-2 pt-1">
              <button
                type="button"
                onClick={() => go(nextIdx)}
                className="flex min-h-11 flex-1 items-center justify-center gap-1.5 rounded-2xl border border-white/20 bg-white/10 px-3 text-xs font-extrabold hover:bg-white/20 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                {L.continueTo} {localized[nextIdx].title}<ChevronRight className="h-4 w-4" />
              </button>
              <button
                type="button"
                onClick={() => setPanelOpen(false)}
                aria-label="Close"
                className="min-h-11 rounded-2xl border border-white/20 px-3 text-xs font-extrabold hover:bg-white/10 cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300"
              >
                ✕
              </button>
            </div>
          </motion.aside>
        )}
      </AnimatePresence>

      {!panelOpen && !riding && (
        <button
          type="button"
          onClick={() => setPanelOpen(true)}
          className="absolute right-3 top-3 z-10 min-h-11 rounded-2xl border border-white/20 bg-slate-900/85 px-4 text-xs font-extrabold text-white shadow-xl backdrop-blur-md hover:bg-slate-800 cursor-pointer"
        >
          {chapter.icon} {chapter.title}
        </button>
      )}

      {/* Stops along the bottom: one per curriculum section */}
      <nav
        aria-label="Sections"
        className="absolute bottom-3 left-1/2 z-10 flex max-w-[calc(100%-1.5rem)] -translate-x-1/2 items-center gap-1 overflow-x-auto rounded-2xl border border-white/10 bg-slate-900/85 p-1.5 shadow-xl backdrop-blur-md"
      >
        {SECTIONS.map(sec => {
          const first = chapters.findIndex(ch => ch.id === sec.chapterIds[0]);
          const active = sec.id === chapter.sectionId;
          return (
            <button
              key={sec.id}
              type="button"
              onClick={() => go(first)}
              title={sec.title}
              aria-label={sec.title}
              aria-current={active ? 'true' : undefined}
              className={`flex h-10 min-w-10 items-center justify-center gap-1.5 rounded-xl px-2.5 text-lg transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-300 ${
                active ? 'bg-amber-300/90 text-slate-900' : 'hover:bg-white/10'
              }`}
            >
              <span aria-hidden="true">{sec.icon}</span>
              {active && <span className="hidden sm:inline text-[11px] font-extrabold whitespace-nowrap">{sec.title}</span>}
            </button>
          );
        })}
      </nav>

      <p className="pointer-events-none absolute bottom-[4.5rem] left-3 z-0 hidden max-w-xs text-[11px] font-semibold text-white/55 lg:block">
        {L.hint}
      </p>
    </div>
  );
};

export default LearnWorld;
