import { useState, useEffect } from 'react';

const MOBILE_MAX_WIDTH = 540;
const DEBOUNCE_MS = 100;

/**
 * Detects whether the current viewport is within mobile bounds (<= 540px).
 * Debounced by 100ms on resize per Blueprint Section 4.1.
 */
export function useViewportGate(maxWidth = MOBILE_MAX_WIDTH) {
  const [viewportWidth, setViewportWidth] = useState(() =>
    typeof window !== 'undefined' ? window.innerWidth : maxWidth
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    let timeoutId = null;

    const handleResize = () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      timeoutId = window.setTimeout(() => {
        setViewportWidth(window.innerWidth);
      }, DEBOUNCE_MS);
    };

    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      if (timeoutId) window.clearTimeout(timeoutId);
      window.removeEventListener('resize', handleResize);
    };
  }, [maxWidth]);

  return {
    isMobileViewport: viewportWidth <= maxWidth,
    viewportWidth,
    maxWidth,
  };
}
