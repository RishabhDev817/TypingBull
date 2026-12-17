import React from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import { ChevronLeft, ChevronRight, LayoutDashboard, Info, BookOpen, Gamepad2, Keyboard, Timer, School, Sparkles } from 'lucide-react';

/** Same icons as the sidebar, in main-line order. */
const STOP_ICONS = [LayoutDashboard, Info, BookOpen, Gamepad2, Keyboard, Timer, School, Sparkles];
import { useI18n } from '../../context/I18nContext';
import { soundEngine } from '../../utils/audio';
import { stepIndex } from '../learn-world/worldMath';
import { BoardRow, boardLabelsFor } from './DepartureBoard';
import { MAIN_LINE, stationIndexFor } from './mainLine';
import { stripLocaleFromPathname } from '../../i18n/utils';

/**
 * Departure-board strip at the top of each main page: NOW / NEXT, arrows to ride to the
 * neighbouring page, and a line of stops. Hidden off the main line (lessons, live classrooms,
 * footer pages) and on /learn, which has its own railway.
 */
export const SiteRailwayBar: React.FC = () => {
  const location = useLocation();
  const navigate = useNavigate();
  const { t, currentLang } = useI18n();
  const idx = stationIndexFor(stripLocaleFromPathname(location.pathname));
  if (idx < 0 || MAIN_LINE[idx].path === '/learn') return null;

  const L = boardLabelsFor(currentLang);
  const n = MAIN_LINE.length;
  const prev = stepIndex(idx, n, -1);
  const next = stepIndex(idx, n, 1);
  const name = (i: number) => t(MAIN_LINE[i].key);
  const ride = (i: number) => {
    soundEngine.playPop();
    navigate(MAIN_LINE[i].path);
  };

  const arrow = 'flex h-9 w-9 shrink-0 items-center justify-center rounded-lg text-slate-700 hover:bg-black/5 dark:text-slate-200 dark:hover:bg-white/10 transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-amber-500';

  return (
    <nav
      aria-label="Site railway"
      className="mx-3 mt-3 md:mx-5 md:mt-4 lg:mx-6 flex items-center gap-2 md:gap-3 rounded-xl border border-black/5 bg-white/90 p-2 text-slate-900 shadow-sm backdrop-blur-md dark:border-white/10 dark:bg-slate-950/80 dark:text-slate-100"
    >
      <button type="button" onClick={() => ride(prev)} aria-label={name(prev)} title={name(prev)} className={arrow}>
        <ChevronLeft className="h-4 w-4" strokeWidth={1.75} />
      </button>

      <div className="flex min-w-0 flex-col gap-1 overflow-hidden rounded-lg bg-slate-900 px-2 py-1.5">
        {/* Phones show only the NOW row */}
        <div className="sm:hidden">
          <BoardRow label={L.now} text={name(idx)} chars={12} />
        </div>
        <div className="hidden sm:flex flex-col gap-1">
          <BoardRow label={L.now} text={name(idx)} chars={12} />
          <BoardRow label={L.next} text={name(next)} chars={12} />
        </div>
      </div>

      <button type="button" onClick={() => ride(next)} aria-label={name(next)} title={name(next)} className={arrow}>
        <ChevronRight className="h-4 w-4" strokeWidth={1.75} />
      </button>

      {/* Line of stops: one per page, the current one lit in its colour */}
      <ol className="ml-auto hidden lg:flex items-center" aria-label={`${L.now}: ${name(idx)}`}>
        {MAIN_LINE.map((s, i) => {
          const Icon = STOP_ICONS[i];
          return (
          <li key={s.path} className="flex items-center">
            {i > 0 && <span aria-hidden="true" className="h-0.5 w-4 xl:w-6 rounded-full bg-black/10 dark:bg-white/15" />}
            <button
              type="button"
              onClick={() => ride(i)}
              aria-label={name(i)}
              aria-current={i === idx ? 'page' : undefined}
              title={name(i)}
              className={`flex h-8 w-8 items-center justify-center rounded-full transition-colors cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-amber-500 ${
                i === idx ? 'bg-amber-400 text-slate-950' : 'text-slate-500 hover:bg-black/5 hover:text-slate-900 dark:text-slate-400 dark:hover:bg-white/10 dark:hover:text-white'
              }`}
            >
              <Icon className="h-4 w-4" strokeWidth={1.75} />
            </button>
          </li>
          );
        })}
      </ol>

      <span className="hidden sm:inline ml-auto lg:ml-2 shrink-0 text-xs text-slate-500 tabular-nums dark:text-slate-400">
        {L.platform} {idx}
      </span>
    </nav>
  );
};
