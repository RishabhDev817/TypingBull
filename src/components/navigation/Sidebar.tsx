import React, { useState } from 'react';
import { NavLink, useLocation } from 'react-router-dom';
import { motion } from 'framer-motion';
import { LayoutDashboard, BookOpen, Gamepad2, Keyboard, Info, ChevronLeft, ChevronRight, Sparkles, MessageSquareHeart, School, Timer } from 'lucide-react';
import { soundEngine } from '../../utils/audio';
import { useI18n } from '../../context/I18nContext';
import { useFeedback } from '../../context/FeedbackContext';
import { stripLocaleFromPathname, localeHref } from '../../i18n/utils';

interface SidebarProps {
  collapsed?: boolean;
  onToggle?: () => void;
}

export const Sidebar: React.FC<SidebarProps> = ({ collapsed: externalCollapsed, onToggle }) => {
  const { t, currentLang } = useI18n();
  const { openFeedback } = useFeedback();
  const location = useLocation();
  const normalizedCurrentPath = stripLocaleFromPathname(location.pathname);
  const [internalCollapsed, setInternalCollapsed] = useState(false);
  const isCollapsed = externalCollapsed !== undefined ? externalCollapsed : internalCollapsed;

  const navItems = [
    { to: '/', icon: LayoutDashboard, label: t('nav.home') },
    { to: '/guidelines', icon: Info, label: t('nav.guidelines') },
    { to: '/learn', icon: BookOpen, label: t('nav.learn') },
    { to: '/play', icon: Gamepad2, label: t('nav.play'), badge: 'LIVE', isLive: true },
    { to: '/practice', icon: Keyboard, label: t('nav.practice') },
    { to: '/typing-test', icon: Timer, label: t('nav.typingTest') },
    { to: '/classroom', icon: School, label: t('nav.classroom') || 'Classroom' },
    { to: '/roadmap', icon: Sparkles, label: t('nav.roadmap') },
  ];

  const toggleSidebar = () => {
    soundEngine.playPop();
    if (onToggle) {
      onToggle();
    } else {
      setInternalCollapsed(!internalCollapsed);
    }
  };

  return (
    <aside
      className={`fixed top-0 left-0 z-40 hidden lg:flex flex-col w-64 shrink-0 h-screen h-[100dvh] max-h-screen transition-all duration-400 ease-[cubic-bezier(0.16,1,0.3,1)] ${
        isCollapsed ? '-translate-x-full !w-0 !px-0 overflow-hidden' : 'translate-x-0'
      }`}
      style={{
        background: 'var(--color-sidebar-bg)',
        backdropFilter: 'blur(16px) saturate(180%)',
        WebkitBackdropFilter: 'blur(16px) saturate(180%)',
        borderRight: '1px solid var(--color-sidebar-border)',
        boxShadow: '0 8px 32px 0 rgba(0, 0, 0, 0.12)',
      }}
    >
      {/* Toggle Button attached to right edge */}
      <button
        onClick={toggleSidebar}
        className="absolute top-6 -right-4 z-50 w-9 h-9 pointer-coarse:w-11 pointer-coarse:h-11 rounded-full bg-white/90 dark:bg-slate-800/90 border border-slate-200 dark:border-slate-700 shadow-md flex items-center justify-center text-slate-700 dark:text-slate-200 hover:text-primary active:scale-95 transition-[color,transform] cursor-pointer"
        title={isCollapsed ? 'Expand Sidebar' : 'Collapse Sidebar'}
        aria-label="Toggle Sidebar"
      >
        {isCollapsed ? <ChevronRight className="w-5 h-5" /> : <ChevronLeft className="w-5 h-5" />}
      </button>

      {/* Logo with mascot */}
      <div className="flex items-center gap-3 px-5 py-4 border-b border-hairline/50 shrink-0">
        <img src="/typingbull-logo-96.png" alt="TypingBull logo" width="44" height="44" className="w-11 h-11 object-contain shrink-0 drop-shadow-md" draggable={false} />
        <div className="flex flex-col">
          <span className="font-bold text-base leading-none text-ink">
            Typing<span className="text-primary">Bull</span>
          </span>
          <span className="text-[11px] text-mute font-medium leading-none mt-1">
            Typing coach
          </span>
        </div>
      </div>

      {/* Nav links with independent internal scrolling */}
      <nav className="flex-1 min-h-0 px-3 py-4 space-y-1 overflow-y-auto overflow-x-hidden">
        {navItems.map(({ to, icon: Icon, label, badge, isLive }) => {
          const isItemActive = to === '/' ? normalizedCurrentPath === '/' : normalizedCurrentPath.startsWith(to);

          return (
            <NavLink
              key={to}
              to={localeHref(to, currentLang)}
              id={to === '/classroom' ? 'sidebar-nav-classroom' : undefined}
              end={to === '/'}
              onClick={() => soundEngine.playPop()}
              className={`flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
                isItemActive
                  ? 'bg-amber-500/12 dark:bg-amber-400/10 shadow-[inset_0_0_0_1px_rgba(194,87,12,0.18)] dark:shadow-[inset_0_0_0_1px_rgba(240,146,46,0.2)]'
                  : 'text-body hover:text-ink hover:bg-slate-900/5 dark:hover:bg-white/5'
              }`}
            >
              <motion.div
                className="flex items-center gap-3 w-full"
                whileTap={{ scale: 0.97 }}
                tabIndex={-1}
              >
                <Icon
                  className="w-[18px] h-[18px] transition-colors duration-200 shrink-0"
                  strokeWidth={1.75}
                  style={{ color: isItemActive ? 'var(--color-primary)' : 'var(--color-mute)' }}
                />
                <span className={`truncate ${isItemActive ? 'text-ink' : 'text-body'}`}>{label}</span>
                {badge && (
                  <span
                    className="ml-auto shrink-0 inline-flex items-center gap-1.5 text-[11px] font-medium text-mute"
                  >
                    <span className={`w-1.5 h-1.5 rounded-full ${isLive ? 'bg-emerald-500' : 'bg-slate-400'}`} aria-hidden="true" />
                    {badge === 'LIVE' ? 'Live' : badge}
                  </span>
                )}
              </motion.div>
            </NavLink>
          );
        })}

        {/* Feedback & Review (directly below Coming Soon) */}
        <button
          type="button"
          onClick={() => {
            soundEngine.playPop();
            openFeedback('feature_request', 'sidebar');
          }}
          className="w-full flex items-center gap-3 px-3 py-2 rounded-xl text-sm font-semibold transition-colors text-body hover:text-ink hover:bg-slate-900/5 dark:hover:bg-white/5 cursor-pointer text-left group"
          title={t('nav.feedback') || 'Feedback & Review'}
        >
          <motion.div
            className="flex items-center gap-3 w-full"
            whileTap={{ scale: 0.97 }}
            tabIndex={-1}
          >
            <MessageSquareHeart
              strokeWidth={1.75}
              className="w-[18px] h-[18px] transition-colors duration-200 shrink-0"
              style={{ color: 'var(--color-mute)' }}
            />
            <span className="truncate text-body group-hover:text-ink">
              {t('nav.feedback') || 'Feedback & Review'}
            </span>
          </motion.div>
        </button>
      </nav>
    </aside>
  );
};

export default Sidebar;
