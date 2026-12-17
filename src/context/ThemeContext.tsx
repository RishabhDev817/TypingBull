import React, { createContext, useContext, useState, useEffect } from 'react';

export type ThemeMode = 'auto' | 'day' | 'evening' | 'night';
export type ActiveTheme = 'light' | 'dark';
/** Time of day the scenery shows. Evening keeps light UI chrome over a sunset sky. */
export type Phase = 'day' | 'evening' | 'night';

/** Live sky: day 6:00-17:00, evening 17:00-19:30, night otherwise. */
export const phaseForHour = (hour: number): Phase =>
  hour >= 6 && hour < 17 ? 'day' : hour >= 17 && hour < 19.5 ? 'evening' : 'night';

interface ThemeContextType {
  mode: ThemeMode;
  setMode: (mode: ThemeMode) => void;
  activeTheme: ActiveTheme;
  phase: Phase;
  toggleTheme: () => void;
}

const ThemeContext = createContext<ThemeContextType | undefined>(undefined);

export const ThemeProvider: React.FC<{ children: React.ReactNode }> = ({ children }) => {
  const [mode, setModeState] = useState<ThemeMode>(() => {
    const saved = localStorage.getItem('tb_theme_mode');
    return (saved as ThemeMode) || 'night';
  });

  const phaseFor = (m: ThemeMode): Phase => {
    if (m !== 'auto') return m;
    const d = new Date();
    return phaseForHour(d.getHours() + d.getMinutes() / 60);
  };

  const [phase, setPhase] = useState<Phase>(() => phaseFor(mode));
  const activeTheme: ActiveTheme = phase === 'night' ? 'dark' : 'light';

  const setMode = (newMode: ThemeMode) => {
    setModeState(newMode);
    localStorage.setItem('tb_theme_mode', newMode);
  };

  const toggleTheme = () => {
    if (activeTheme === 'light') {
      setMode('night');
    } else {
      setMode('day');
    }
  };

  useEffect(() => {
    const updateActiveTheme = () => {
      const nextPhase = phaseFor(mode);
      const nextActive: ActiveTheme = nextPhase === 'night' ? 'dark' : 'light';
      setPhase(nextPhase);
      document.documentElement.setAttribute('data-theme', nextActive);
      document.documentElement.setAttribute('data-phase', nextPhase);
      if (nextActive === 'dark') {
        document.documentElement.classList.add('dark');
      } else {
        document.documentElement.classList.remove('dark');
      }
    };

    updateActiveTheme();

    // Check every minute if in auto mode
    const interval = setInterval(() => {
      if (mode === 'auto') {
        updateActiveTheme();
      }
    }, 60000);

    return () => clearInterval(interval);
  }, [mode]);

  return (
    <ThemeContext.Provider value={{ mode, setMode, activeTheme, phase, toggleTheme }}>
      {children}
    </ThemeContext.Provider>
  );
};

export const useTheme = () => {
  const context = useContext(ThemeContext);
  if (!context) {
    throw new Error('useTheme must be used within a ThemeProvider');
  }
  return context;
};
