import React, { useEffect, useRef } from 'react';
import { useLocation } from 'react-router-dom';
import { soundEngine } from '../utils/audio';
import { useTheme } from '../context/ThemeContext';
import { stripLocaleFromPathname } from '../i18n/utils';
import { KEYSTROKE_EVENT, type KeystrokeDetail } from '../utils/typingEvents';
import { createScene, type BackgroundScene } from './background/scene';
import { MODE_HOUR } from './background/sceneMath';

const clockHour = () => {
  const d = new Date();
  return d.getHours() + d.getMinutes() / 60;
};

/** The 3D valley behind the page. Follows the theme's time of day, the route, the pointer and typing. */
export const LivingBackground: React.FC = () => {
  const { mode, phase } = useTheme();
  const path = stripLocaleFromPathname(useLocation().pathname);
  const containerRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<BackgroundScene | null>(null);
  const initial = useRef({ hour: mode === 'auto' ? clockHour() : MODE_HOUR[mode], path });

  useEffect(() => {
    let scene: BackgroundScene;
    try {
      scene = createScene(containerRef.current!, initial.current.hour, initial.current.path);
    } catch {
      return; // no WebGL: the page keeps its CSS sky
    }
    sceneRef.current = scene;

    const onScroll = () => {
      const room = document.documentElement.scrollHeight - window.innerHeight;
      scene.setScroll(room > 0 ? window.scrollY / room : 0);
    };
    const onPointer = (e: PointerEvent) => scene.setPointer(e.clientX / window.innerWidth - 0.5, e.clientY / window.innerHeight - 0.5);
    const onVisibility = () => (document.hidden ? scene.stop() : scene.start());
    let lastGust = 0;
    const onKeystroke = (e: Event) => {
      const { correct, streak } = (e as CustomEvent<KeystrokeDetail>).detail;
      if (correct) scene.spark(streak);
      else if (performance.now() - lastGust > 1200) {
        lastGust = performance.now();
        scene.gust();
      }
    };
    const breeze = setInterval(scene.gust, 24000);

    window.addEventListener('scroll', onScroll, { passive: true });
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('resize', scene.resize);
    window.addEventListener(KEYSTROKE_EVENT, onKeystroke);
    document.addEventListener('visibilitychange', onVisibility);
    onVisibility();

    return () => {
      clearInterval(breeze);
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('resize', scene.resize);
      window.removeEventListener(KEYSTROKE_EVENT, onKeystroke);
      document.removeEventListener('visibilitychange', onVisibility);
      sceneRef.current = null;
      scene.dispose();
    };
  }, []);

  // Fixed modes hold one hour; Live sky follows the clock
  useEffect(() => {
    const update = () => sceneRef.current?.setHour(mode === 'auto' ? clockHour() : MODE_HOUR[mode]);
    update();
    if (mode !== 'auto') return;
    const id = setInterval(update, 60000);
    return () => clearInterval(id);
  }, [mode]);

  useEffect(() => { sceneRef.current?.setPath(path); }, [path]);

  // Night has its own sound; the rest of the day shares one
  useEffect(() => {
    soundEngine.setAmbience(phase === 'night' ? 'night' : 'day');
    return () => soundEngine.setAmbience(null);
  }, [phase]);

  useEffect(() => {
    const onVisibility = () => soundEngine.holdAmbience('hidden', document.hidden);
    onVisibility();
    document.addEventListener('visibilitychange', onVisibility);
    return () => document.removeEventListener('visibilitychange', onVisibility);
  }, []);

  return <div ref={containerRef} id="3d-background-container" aria-hidden="true" className="fixed inset-0 -z-10 overflow-hidden pointer-events-none" />;
};

export default LivingBackground;
