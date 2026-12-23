import { useCallback, useRef } from 'react';
import { motion, useReducedMotion } from 'framer-motion';
import {
  FALLBACK_VOICE_DURATION,
  useVoicePlayback,
} from '../../hooks/useVoicePlayback';
import { WaveformPlayer } from './WaveformPlayer';
import { SubtitleTrack } from './SubtitleTrack';

const EASE_SMOOTH = [0.22, 1, 0.36, 1];

/**
 * View 2: Pesan Suara Ketua (`02-pesan-suara`) — minimalist, audio-first layout
 * based on the sample: sender + synchronized subtitle, waveform player with
 * seek, and "Lewati sambutan".
 *
 * - Subtitles come from src/data/subtitles.json and follow the audio's
 *   currentTime (auto-play, pause, seek, and end are all handled by
 *   useVoicePlayback as the single source of truth).
 * - Exits to View 3 automatically on audio end, or immediately via
 *   "Lewati sambutan".
 */
export function VoiceNoteView({ voiceRef, onBeforeVoicePlay, onNavigate }) {
  const shouldReduceMotion = useReducedMotion();
  const hasExitedRef = useRef(false);

  const goToLetter = useCallback(() => {
    if (hasExitedRef.current) return;
    hasExitedRef.current = true;
    if (onNavigate) onNavigate('view3');
  }, [onNavigate]);

  const {
    isPlaying,
    currentTime,
    duration,
    autoplayBlocked,
    audioError,
    togglePlay,
    seekTo,
  } = useVoicePlayback(voiceRef, {
    autoPlay: true,
    onBeforePlay: onBeforeVoicePlay,
    onEnded: goToLetter,
  });

  const effectiveDuration =
    duration > 0 ? duration : FALLBACK_VOICE_DURATION;

  let statusText = '';
  if (audioError) {
    statusText = 'Pesan suara tidak dapat dimuat';
  } else if (autoplayBlocked && !isPlaying) {
    statusText = 'Ketuk tombol putar untuk mendengarkan pesan suara';
  } else if (isPlaying) {
    statusText = 'Sedang memutar pesan suara';
  } else if (currentTime > 0 && currentTime < effectiveDuration) {
    statusText = 'Pesan suara dijeda';
  }

  const rise = (delay = 0) => ({
    initial: { opacity: 0, y: shouldReduceMotion ? 0 : 18 },
    animate: { opacity: 1, y: 0 },
    transition: {
      duration: shouldReduceMotion ? 0.2 : 0.8,
      delay: shouldReduceMotion ? 0 : delay,
      ease: EASE_SMOOTH,
    },
  });

  return (
    <section
      aria-label="Pesan suara dari Panitia Frontiers 2027 untukmu"
      className="relative w-full min-h-[100svh] overflow-x-hidden bg-blush-bg text-mocha-text flex flex-col"
    >
      <main className="flex-1 w-full max-w-[400px] mx-auto px-6 pt-[calc(env(safe-area-inset-top,0px)+2.5rem)] pb-2 flex flex-col items-center justify-center text-center">
        {/* Sender */}
        <motion.div
          {...rise(0)}
          className="flex items-baseline justify-center gap-2"
        >
          <span className="font-sans text-[15px] font-normal leading-none text-mocha-text/85">
            dari
          </span>
          <h1 className="font-sans text-[17px] font-bold leading-none tracking-tight text-mocha-text">
            Ketua Panitia
          </h1>
        </motion.div>

        {/* Synchronized subtitle */}
        <motion.div {...rise(0.12)} className="w-full">
          <SubtitleTrack currentTime={currentTime} />
        </motion.div>

        {/* Voice note player + seek */}
        <motion.div {...rise(0.24)} className="w-full mt-8">
          <WaveformPlayer
            audioRef={voiceRef}
            isPlaying={isPlaying}
            currentTime={currentTime}
            duration={duration}
            onTogglePlay={togglePlay}
            onSeek={seekTo}
            disabled={audioError}
            statusText={statusText}
          />
        </motion.div>
      </main>

      {/* Skip */}
      <footer className="w-full max-w-[400px] mx-auto px-6 pb-[calc(env(safe-area-inset-bottom,0px)+1.75rem)] flex justify-center">
        <motion.button
          type="button"
          onClick={goToLetter}
          {...rise(0.36)}
          className="min-h-[44px] px-4 rounded-md font-sans text-[17px] font-normal italic text-mocha-text/80 hover:text-mocha-text transition-colors cursor-pointer focus:outline-none focus-visible:ring-2 focus-visible:ring-blush-deep focus-visible:ring-offset-4 focus-visible:ring-offset-blush-bg"
        >
          Lewati sambutan
        </motion.button>
      </footer>
    </section>
  );
}

export default VoiceNoteView;
