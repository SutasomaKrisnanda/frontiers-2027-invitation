import { useCallback, useEffect, useRef, useState } from 'react';

export const FALLBACK_VOICE_DURATION = 25.5;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Single source of truth for the View 2 voice note playback.
 *
 * - Mirrors the shared <audio> element created by useAudioManager (play/pause,
 *   metadata, ended, error, seek) into React state.
 * - Pumps currentTime at ~30fps via requestAnimationFrame while playing so
 *   both the waveform progress and the subtitle track stay in sync.
 * - seekTo() updates audio.currentTime AND React state synchronously, so
 *   subtitles react immediately when the user scrubs the progress bar (even
 *   while paused).
 */
export function useVoicePlayback(
  audioRef,
  { autoPlay = true, onBeforePlay, onEnded } = {}
) {
  const [isPlaying, setIsPlaying] = useState(false);
  const [currentTime, setCurrentTime] = useState(0);
  const [duration, setDuration] = useState(0);
  const [autoplayBlocked, setAutoplayBlocked] = useState(false);
  const [audioError, setAudioError] = useState(false);

  const onBeforePlayRef = useRef(onBeforePlay);
  const onEndedRef = useRef(onEnded);

  useEffect(() => {
    onBeforePlayRef.current = onBeforePlay;
    onEndedRef.current = onEnded;
  }, [onBeforePlay, onEnded]);

  // Event listeners on the shared <audio> element
  useEffect(() => {
    const audio = audioRef?.current;
    if (!audio) return undefined;

    const applyDuration = () => {
      const nextDuration =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : 0;
      setDuration(nextDuration);
      setCurrentTime(audio.currentTime || 0);
    };

    const handleTimeUpdate = () => {
      setCurrentTime(audio.currentTime || 0);
    };

    const handlePlay = () => {
      setIsPlaying(true);
      setAutoplayBlocked(false);
      setAudioError(false);
    };

    const handlePause = () => {
      setIsPlaying(false);
    };

    const handleEnded = () => {
      setIsPlaying(false);
      setCurrentTime(
        Number.isFinite(audio.duration) ? audio.duration : audio.currentTime || 0
      );
      onEndedRef.current?.();
    };

    const handleError = () => {
      setAudioError(true);
      setIsPlaying(false);
    };

    // Initial sync (metadata may already be loaded before this view mounts)
    if (
      audio.readyState >= 1 &&
      Number.isFinite(audio.duration) &&
      audio.duration > 0
    ) {
      applyDuration();
    } else {
      setCurrentTime(audio.currentTime || 0);
    }
    setIsPlaying(!audio.paused && !audio.ended);
    setAudioError(Boolean(audio.error));

    audio.addEventListener('loadedmetadata', applyDuration);
    audio.addEventListener('durationchange', applyDuration);
    audio.addEventListener('timeupdate', handleTimeUpdate);
    audio.addEventListener('play', handlePlay);
    audio.addEventListener('playing', handlePlay);
    audio.addEventListener('pause', handlePause);
    audio.addEventListener('ended', handleEnded);
    audio.addEventListener('error', handleError);

    return () => {
      audio.removeEventListener('loadedmetadata', applyDuration);
      audio.removeEventListener('durationchange', applyDuration);
      audio.removeEventListener('timeupdate', handleTimeUpdate);
      audio.removeEventListener('play', handlePlay);
      audio.removeEventListener('playing', handlePlay);
      audio.removeEventListener('pause', handlePause);
      audio.removeEventListener('ended', handleEnded);
      audio.removeEventListener('error', handleError);
    };
  }, [audioRef]);

  // Auto-play the voice note on entering View 2
  useEffect(() => {
    const audio = audioRef?.current;
    if (!audio || !autoPlay) return undefined;

    try {
      if (audio.ended || audio.currentTime > 0.05) {
        audio.currentTime = 0;
      }
    } catch {
      // Ignore seek errors before metadata is ready
    }
    setCurrentTime(0);

    onBeforePlayRef.current?.();
    let playAttempt = null;
    try {
      playAttempt = audio.play();
    } catch {
      playAttempt = null;
    }

    if (playAttempt && typeof playAttempt.catch === 'function') {
      playAttempt.catch((error) => {
        if (!error || error.name === 'AbortError') return;
        if (error.name === 'NotAllowedError') {
          setAutoplayBlocked(true);
        }
      });
    }

    return () => {
      // Pause when leaving View 2 (navigation / viewport gate)
      audio.pause();
    };
  }, [audioRef, autoPlay]);

  // Smooth ~30fps progress updates while playing (timeupdate alone is ~4Hz)
  useEffect(() => {
    if (!isPlaying) return undefined;
    if (
      typeof window === 'undefined' ||
      typeof window.requestAnimationFrame !== 'function'
    ) {
      return undefined;
    }

    let rafId = null;
    let lastPaint = 0;

    const tick = (now) => {
      const audio = audioRef?.current;
      if (audio && now - lastPaint >= 33) {
        lastPaint = now;
        setCurrentTime(audio.currentTime || 0);
      }
      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);
    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
    };
  }, [isPlaying, audioRef]);

  const togglePlay = useCallback(async () => {
    const audio = audioRef?.current;
    if (!audio || audioError) return;

    if (audio.paused) {
      if (
        audio.ended ||
        (Number.isFinite(audio.duration) &&
          audio.currentTime >= audio.duration - 0.05)
      ) {
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore
        }
        setCurrentTime(0);
      }

      onBeforePlayRef.current?.();
      try {
        await audio.play();
        setAutoplayBlocked(false);
      } catch (error) {
        if (error && error.name === 'NotAllowedError') {
          setAutoplayBlocked(true);
        }
      }
    } else {
      audio.pause();
    }
  }, [audioRef, audioError]);

  const seekTo = useCallback(
    (nextTime) => {
      const audio = audioRef?.current;
      if (!audio) return;

      const maxDuration =
        Number.isFinite(audio.duration) && audio.duration > 0
          ? audio.duration
          : duration > 0
            ? duration
            : FALLBACK_VOICE_DURATION;
      const clamped = clamp(nextTime, 0, maxDuration);

      try {
        audio.currentTime = clamped;
        setCurrentTime(clamped);
      } catch {
        // Ignore seek errors before metadata is ready
      }
    },
    [audioRef, duration]
  );

  return {
    isPlaying,
    currentTime,
    duration,
    autoplayBlocked,
    audioError,
    togglePlay,
    seekTo,
  };
}

export default useVoicePlayback;
