import { useMemo } from 'react';
import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import subtitles from '../../data/subtitles.json';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];
const OPENING_QUOTE = 'Untukmu, pokoknya harus datang ...';

/**
 * Returns the latest cue whose start time has been reached.
 * Holding the last cue through the short gaps between lines keeps the
 * subtitle from blinking out (film-style) and falls back to the opening
 * quote before the first cue begins (0.5s).
 */
function getActiveCue(cues, time) {
  let activeCue = null;
  for (let i = 0; i < cues.length; i += 1) {
    const cue = cues[i];
    if (cue.start <= time && (!activeCue || cue.start >= activeCue.start)) {
      activeCue = cue;
    }
  }
  return activeCue;
}

/**
 * Single-line fade subtitle display ("ala film") driven by the audio
 * currentTime. Layers are stacked absolutely inside a fixed-height area so
 * wrapping 1-3 lines never causes layout shift during the cross-fade.
 */
export function SubtitleTrack({ currentTime = 0, className = '' }) {
  const shouldReduceMotion = useReducedMotion();
  const activeCue = useMemo(
    () => getActiveCue(subtitles, currentTime),
    [currentTime]
  );

  const layerMotion = shouldReduceMotion
    ? {
        initial: { opacity: 0 },
        animate: { opacity: 1 },
        exit: { opacity: 0 },
        transition: { duration: 0.15 },
      }
    : {
        initial: { opacity: 0, y: 10 },
        animate: { opacity: 1, y: 0 },
        exit: { opacity: 0, y: -8 },
        transition: { duration: 0.28, ease: EASE_SMOOTH },
      };

  const layerClass =
    'absolute inset-0 flex items-center justify-center px-1 font-sans text-[26px] xs:text-[31px] leading-[1.32] font-medium italic tracking-[-0.01em] text-mocha-text text-center text-balance break-words';

  return (
    <div
      role="status"
      aria-live="polite"
      aria-atomic="true"
      className={`relative w-full min-h-[8.5rem] ${className}`}
    >
      <AnimatePresence initial={false} mode="sync">
        {activeCue ? (
          <motion.p
            key={`cue-${activeCue.id}`}
            {...layerMotion}
            className={layerClass}
          >
            {activeCue.text}
          </motion.p>
        ) : (
          <motion.p key="opening-quote" {...layerMotion} className={layerClass}>
            &ldquo;{OPENING_QUOTE}&rdquo;
          </motion.p>
        )}
      </AnimatePresence>
    </div>
  );
}

export default SubtitleTrack;
