/** The main line: every top-level page as a station, in sidebar order. */
export const MAIN_LINE = [
  { path: '/', key: 'nav.home', color: '#2196F3', icon: '🏠' },
  { path: '/guidelines', key: 'nav.guidelines', color: '#9C27B0', icon: '🧭' },
  { path: '/learn', key: 'nav.learn', color: '#4CAF50', icon: '📘' },
  { path: '/play', key: 'nav.play', color: '#FF4081', icon: '🎮' },
  { path: '/practice', key: 'nav.practice', color: '#FF9800', icon: '⌨️' },
  { path: '/typing-test', key: 'nav.typingTest', color: '#10B981', icon: '⏱️' },
  { path: '/classroom', key: 'nav.classroom', color: '#3B82F6', icon: '🏫' },
  { path: '/roadmap', key: 'nav.roadmap', color: '#06B6D4', icon: '✨' },
] as const;

/** Pages that count as a station but live under another path. */
const ALIASES: Record<string, string> = { '/practice-ground': '/play' };

/** Index of the station for a pathname with its language prefix already removed, or -1 off the main line. */
export function stationIndexFor(pathname: string): number {
  const clean = pathname.replace(/\/+$/, '') || '/';
  const path = ALIASES[clean] ?? clean;
  return MAIN_LINE.findIndex(s => s.path === path);
}
