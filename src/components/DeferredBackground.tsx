import { Suspense, lazy, useEffect, useState } from 'react';

const LivingBackground = lazy(() => import('./LivingBackground'));

/**
 * Mounts the 3D scene only after the page has painted, never on phones, with reduced-motion or in data-saver mode,
 * so the page is usable immediately instead of waiting on the Three.js bundle.
 */
export function DeferredBackground() {
  const [ready, setReady] = useState(false);

  useEffect(() => {
    const nav = navigator as Navigator & { connection?: { saveData?: boolean } };
    const skip =
      window.matchMedia('(max-width: 767px)').matches ||
      window.matchMedia('(prefers-reduced-motion: reduce)').matches ||
      nav.connection?.saveData === true;
    if (skip) return;

    const w = window as Window & { requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number; cancelIdleCallback?: (id: number) => void };
    if (w.requestIdleCallback) {
      const id = w.requestIdleCallback(() => setReady(true), { timeout: 1500 });
      return () => w.cancelIdleCallback?.(id);
    }
    const id = window.setTimeout(() => setReady(true), 600);
    return () => window.clearTimeout(id);
  }, []);

  return ready ? (
    <Suspense fallback={null}>
      <LivingBackground />
    </Suspense>
  ) : null;
}
