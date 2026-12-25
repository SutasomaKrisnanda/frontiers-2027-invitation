import { useEffect, useState } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { ArrowUp } from 'lucide-react';
import { SectionHero03a } from './SectionHero03a';
import { SectionCalendar03b } from './SectionCalendar03b';
import { SectionStay03c } from './SectionStay03c';
import { SectionRegistrationCta } from './SectionRegistrationCta';
import { SectionClosing03d } from './SectionClosing03d';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

/**
 * View 3 — Isi Surat Panjang Scrollable (03a -> 03b -> 03c -> 03d).
 * One continuous vertical scroll flow (no scroll-snap) with scroll-reveal
 * animations and an optional floating back-to-top shortcut.
 */
export function LongLetterView({ guestName }) {
  const shouldReduceMotion = useReducedMotion();
  const [showBackToTop, setShowBackToTop] = useState(false);

  useEffect(() => {
    const handleScroll = () => {
      const next = window.scrollY > window.innerHeight * 0.85;
      setShowBackToTop((prev) => (prev === next ? prev : next));
    };

    handleScroll();
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  const handleBackToTop = () => {
    window.scrollTo({
      top: 0,
      behavior: shouldReduceMotion ? 'auto' : 'smooth',
    });
  };

  return (
    <div
      aria-label={`Isi surat undangan Frontiers 2027 untuk ${
        guestName || 'Fungsionaris Hermestha'
      }`}
      className="relative mx-auto w-full max-w-mobile overflow-x-hidden bg-paper-cream"
    >
      <SectionHero03a />
      <SectionCalendar03b />
      <SectionStay03c />
      <SectionRegistrationCta />
      <SectionClosing03d />

      {/* Optional floating shortcut back to the top of the letter */}
      <AnimatePresence>
        {showBackToTop && (
          <motion.button
            type="button"
            onClick={handleBackToTop}
            initial={{ opacity: 0, y: 12, scale: 0.85 }}
            animate={{ opacity: 1, y: 0, scale: 1 }}
            exit={{ opacity: 0, y: 12, scale: 0.85 }}
            transition={{ duration: 0.35, ease: EASE_SMOOTH }}
            aria-label="Kembali ke atas surat"
            title="Kembali ke atas"
            className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+1.2rem)] left-4 z-50 flex h-11 w-11 cursor-pointer items-center justify-center rounded-full border border-peach-wave/80 bg-paper-cream/95 text-wax-seal shadow-scrapbook backdrop-blur-md transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blush-deep focus-visible:ring-offset-2 focus-visible:ring-offset-paper-cream"
          >
            <ArrowUp className="h-5 w-5" strokeWidth={2.4} />
          </motion.button>
        )}
      </AnimatePresence>
    </div>
  );
}

export default LongLetterView;
