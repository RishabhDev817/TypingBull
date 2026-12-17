/** The main line: every top-level page as a station, in sidebar order. */
export const MAIN_LINE = [
  { path: '/', key: 'nav.home' },
  { path: '/guidelines', key: 'nav.guidelines' },
  { path: '/learn', key: 'nav.learn' },
  { path: '/play', key: 'nav.play' },
  { path: '/practice', key: 'nav.practice' },
  { path: '/typing-test', key: 'nav.typingTest' },
  { path: '/classroom', key: 'nav.classroom' },
  { path: '/roadmap', key: 'nav.roadmap' },
] as const;

/** Pages that count as a station but live under another path. */
const ALIASES: Record<string, string> = { '/practice-ground': '/play' };

/** Index of the station for a pathname with its language prefix already removed, or -1 off the main line. */
export function stationIndexFor(pathname: string): number {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const path = ALIASES[clean] ?? clean;
  return MAIN_LINE.findIndex(s => s.path === path);
}
