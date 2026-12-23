import { motion } from 'framer-motion';

const BARS = [
  { height: 46, delay: 0 },
  { height: 92, delay: 0.14 },
  { height: 68, delay: 0.28 },
  { height: 54, delay: 0.42 },
];

/**
 * Floating 4-bar equalizer button for View 3 BGM mute/unmute
 * (Blueprint Section 3 & 7 shared/AudioController.jsx).
 * A tap also restarts BGM if browser autoplay policy blocked it.
 */
export function AudioController({ isPlaying = false, isMuted = false, onToggle }) {
  const isActive = isPlaying && !isMuted;
  const label = isActive ? 'Senyapkan musik latar' : 'Nyalakan musik latar';

  return (
    <motion.button
      type="button"
      onClick={onToggle}
      initial={{ opacity: 0, scale: 0.8, y: 12 }}
      animate={{ opacity: 1, scale: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.8, y: 12 }}
      transition={{ duration: 0.4, ease: [0.22, 1, 0.36, 1] }}
      aria-label={label}
      aria-pressed={isMuted}
      title={label}
      className="fixed bottom-[calc(env(safe-area-inset-bottom,0px)+1.25rem)] right-4 z-50 w-[52px] h-[52px] rounded-full bg-paper-cream/95 border border-peach-wave/80 text-wax-seal shadow-scrapbook backdrop-blur-md flex items-center justify-center transition-transform active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blush-deep focus-visible:ring-offset-2 focus-visible:ring-offset-paper-cream cursor-pointer"
    >
      <span
        aria-hidden="true"
        className="relative flex items-end justify-center gap-[3px] h-5 w-6"
      >
        {BARS.map((bar, index) => (
          <span
            key={index}
            className="eq-bar w-[3px] rounded-full bg-current"
            style={{
              height: `${bar.height}%`,
              animationDelay: `${bar.delay}s`,
              animationPlayState: isActive ? 'running' : 'paused',
              opacity: isActive ? 1 : 0.4,
            }}
          />
        ))}

        {!isActive && (
          <span className="pointer-events-none absolute left-1/2 top-1/2 h-[2px] w-8 -translate-x-1/2 -translate-y-1/2 rotate-[-42deg] rounded-full bg-wax-seal/80" />
        )}
      </span>
    </motion.button>
  );
}

export default AudioController;
