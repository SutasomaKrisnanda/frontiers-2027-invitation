import { useRef, useState, useCallback, useEffect } from 'react';

export const AUDIO_SOURCES = {
  voiceNote: '/assets/audio/voice-ketua.mp3',
  bgm: '/assets/audio/bgm-frontiers.mp3',
};

export const BGM_NORMAL_VOLUME = 0.6;
export const BGM_DUCK_VOLUME = 0.12;

const BGM_FADE_IN_MS = 900;
const BGM_DUCK_MS = 240;
const BGM_STOP_MS = 260;

function clampVolume(value) {
  return Math.min(1, Math.max(0, value));
}

/**
 * Centralized audio manager for View 2 voice note & View 3 BGM handoff.
 *
 * - Primes (unlocks) both audio elements on the first user gesture in View 1
 *   (Wax Seal / Open button) so mobile browsers allow later programmatic play.
 * - While the voice note plays, any running BGM is automatically ducked
 *   (faded down to BGM_DUCK_VOLUME) so the two never clash.
 * - Leaving View 2 for View 3 stops the voice note and fades BGM in smoothly
 *   to BGM_NORMAL_VOLUME (loop) with a play/pause toggle.
 */
export function useAudioManager() {
  const voiceRef = useRef(null);
  const bgmRef = useRef(null);
  const bgmFadeFrameRef = useRef(null);
  const bgmFadeTimerRef = useRef(null);
  const isUnlockedRef = useRef(false);

  const [isAudioUnlocked, setIsAudioUnlocked] = useState(false);
  const [isBgmPlaying, setIsBgmPlaying] = useState(false);
  const [isVoicePlaying, setIsVoicePlaying] = useState(false);

  const cancelBgmFade = useCallback(() => {
    if (typeof window === 'undefined') return;
    if (bgmFadeFrameRef.current !== null) {
      window.cancelAnimationFrame(bgmFadeFrameRef.current);
      bgmFadeFrameRef.current = null;
    }
    if (bgmFadeTimerRef.current !== null) {
      window.clearTimeout(bgmFadeTimerRef.current);
      bgmFadeTimerRef.current = null;
    }
  }, []);

  const fadeBgmTo = useCallback(
    (targetVolume, durationMs) => {
      const bgm = bgmRef.current;
      if (!bgm) return;

      cancelBgmFade();
      const target = clampVolume(targetVolume);

      if (
        durationMs <= 0 ||
        typeof window === 'undefined' ||
        typeof window.requestAnimationFrame !== 'function'
      ) {
        bgm.volume = target;
        return;
      }

      const startVolume = bgm.volume;
      const delta = target - startVolume;
      const startTime = window.performance.now();

      const step = (now) => {
        const el = bgmRef.current;
        if (!el) {
          bgmFadeFrameRef.current = null;
          return;
        }
        const progress = Math.min(1, (now - startTime) / durationMs);
        const eased = 1 - (1 - progress) * (1 - progress);
        el.volume = clampVolume(startVolume + delta * eased);
        if (progress < 1) {
          bgmFadeFrameRef.current = window.requestAnimationFrame(step);
        } else {
          bgmFadeFrameRef.current = null;
        }
      };

      bgmFadeFrameRef.current = window.requestAnimationFrame(step);
    },
    [cancelBgmFade]
  );

  useEffect(() => {
    if (typeof window === 'undefined') return undefined;

    const voice = new Audio(AUDIO_SOURCES.voiceNote);
    voice.preload = 'auto';
    voice.volume = 1;

    const bgm = new Audio(AUDIO_SOURCES.bgm);
    bgm.preload = 'metadata';
    bgm.loop = true;
    bgm.volume = BGM_NORMAL_VOLUME;

    voiceRef.current = voice;
    bgmRef.current = bgm;

    const syncVoiceState = () => {
      setIsVoicePlaying(!voice.paused && !voice.ended);
    };
    const syncBgmState = () => {
      setIsBgmPlaying(!bgm.paused);
    };

    voice.addEventListener('play', syncVoiceState);
    voice.addEventListener('playing', syncVoiceState);
    voice.addEventListener('pause', syncVoiceState);
    voice.addEventListener('ended', syncVoiceState);

    bgm.addEventListener('play', syncBgmState);
    bgm.addEventListener('playing', syncBgmState);
    bgm.addEventListener('pause', syncBgmState);
    bgm.addEventListener('ended', syncBgmState);

    return () => {
      cancelBgmFade();
      voice.removeEventListener('play', syncVoiceState);
      voice.removeEventListener('playing', syncVoiceState);
      voice.removeEventListener('pause', syncVoiceState);
      voice.removeEventListener('ended', syncVoiceState);
      bgm.removeEventListener('play', syncBgmState);
      bgm.removeEventListener('playing', syncBgmState);
      bgm.removeEventListener('pause', syncBgmState);
      bgm.removeEventListener('ended', syncBgmState);

      voice.pause();
      bgm.pause();
      voiceRef.current = null;
      bgmRef.current = null;
    };
  }, [cancelBgmFade]);

  /**
   * Call directly inside the onClick handler of Wax Seal / Open button.
   * Silently plays then pauses both elements to unlock audio permissions on
   * iOS Safari & Android Chrome, ready for View 2 & View 3 programmatic play.
   */
  const unlockAudio = useCallback(() => {
    if (isUnlockedRef.current) return;
    isUnlockedRef.current = true;
    setIsAudioUnlocked(true);

    const primeElement = (audio, restoreVolume) => {
      if (!audio) return;
      const previousMuted = audio.muted;

      const restore = () => {
        audio.pause();
        try {
          audio.currentTime = 0;
        } catch {
          // Ignore elements whose metadata is not ready yet
        }
        audio.muted = previousMuted;
        audio.volume = restoreVolume;
      };

      try {
        audio.muted = true;
        const playAttempt = audio.play();
        if (playAttempt && typeof playAttempt.then === 'function') {
          playAttempt
            .then(restore)
            .catch(() => {
              audio.muted = previousMuted;
              audio.volume = restoreVolume;
            });
        } else {
          restore();
        }
      } catch {
        audio.muted = previousMuted;
        audio.volume = restoreVolume;
      }
    };

    primeElement(voiceRef.current, 1);
    primeElement(bgmRef.current, BGM_NORMAL_VOLUME);
  }, []);

  /**
   * Stop the voice note immediately. Playback position is kept so the exit
   * animation doesn't snap backwards; the next View 2 mount rewinds it to 0.
   */
  const stopVoiceNote = useCallback(({ reset = false } = {}) => {
    const voice = voiceRef.current;
    if (!voice) return;
    voice.pause();
    if (reset) {
      try {
        voice.currentTime = 0;
      } catch {
        // Ignore
      }
    }
    setIsVoicePlaying(false);
  }, []);

  /**
   * Automatically lower BGM volume while the voice note is speaking.
   * Only affects BGM that is already playing (e.g. coming from View 1).
   */
  const duckBgm = useCallback(() => {
    const bgm = bgmRef.current;
    if (!bgm || bgm.paused) return;
    fadeBgmTo(BGM_DUCK_VOLUME, BGM_DUCK_MS);
  }, [fadeBgmTo]);

  /**
   * Start / raise BGM to normal volume with a smooth fade-in (View 3).
   */
  const startBgm = useCallback(async () => {
    const bgm = bgmRef.current;
    if (!bgm) return;

    cancelBgmFade();
    bgm.muted = false;
    bgm.loop = true;

    if (!bgm.paused) {
      setIsBgmPlaying(true);
      fadeBgmTo(BGM_NORMAL_VOLUME, BGM_FADE_IN_MS);
      return;
    }

    bgm.volume = 0;
    try {
      await bgm.play();
      if (bgmRef.current !== bgm || bgm.paused) return;
      fadeBgmTo(BGM_NORMAL_VOLUME, BGM_FADE_IN_MS);
    } catch {
      // Autoplay blocked — AudioController lets the user start it with a tap.
      setIsBgmPlaying(false);
      bgm.volume = BGM_NORMAL_VOLUME;
    }
  }, [cancelBgmFade, fadeBgmTo]);

  /**
   * Fade BGM out and pause it (e.g. navigating back from View 3 to View 2).
   */
  const stopBgm = useCallback(
    ({ reset = true, immediate = false } = {}) => {
      const bgm = bgmRef.current;
      if (!bgm) return;

      cancelBgmFade();

      const finish = () => {
        const el = bgmRef.current;
        if (el) {
          el.pause();
          if (reset) {
            try {
              el.currentTime = 0;
            } catch {
              // Ignore
            }
          }
          el.volume = BGM_NORMAL_VOLUME;
        }
        setIsBgmPlaying(false);
      };

      if (bgm.paused || immediate) {
        finish();
        return;
      }

      fadeBgmTo(0, BGM_STOP_MS);
      bgmFadeTimerRef.current = window.setTimeout(() => {
        bgmFadeTimerRef.current = null;
        finish();
      }, BGM_STOP_MS + 20);
    },
    [cancelBgmFade, fadeBgmTo]
  );

  /**
   * Pause / resume BGM from the View 3 controller.
   * - Paused: pauses playback in place (position preserved) so the next tap
   *   resumes seamlessly.
   * - Playing (including after autoplay was blocked): starts/resumes the track
   *   with a smooth fade-in from silence.
   */
  const toggleBgm = useCallback(async () => {
    const bgm = bgmRef.current;
    if (!bgm) return;

    if (bgm.paused) {
      cancelBgmFade();
      bgm.muted = false;
      bgm.loop = true;
      bgm.volume = 0;
      try {
        await bgm.play();
        if (bgmRef.current !== bgm || bgm.paused) return;
        setIsBgmPlaying(true);
        fadeBgmTo(BGM_NORMAL_VOLUME, BGM_FADE_IN_MS);
      } catch {
        setIsBgmPlaying(false);
        bgm.volume = BGM_NORMAL_VOLUME;
      }
      return;
    }

    cancelBgmFade();
    bgm.pause();
    bgm.volume = BGM_NORMAL_VOLUME;
    setIsBgmPlaying(false);
  }, [cancelBgmFade, fadeBgmTo]);

  /**
   * Immediately stop all audio and reset volume/position (reset to View 1 or
   * viewport switches to Desktop QR Gate).
   */
  const stopAllAudio = useCallback(() => {
    cancelBgmFade();

    const voice = voiceRef.current;
    if (voice) {
      voice.pause();
      try {
        voice.currentTime = 0;
      } catch {
        // Ignore
      }
    }

    const bgm = bgmRef.current;
    if (bgm) {
      bgm.pause();
      try {
        bgm.currentTime = 0;
      } catch {
        // Ignore
      }
      bgm.volume = BGM_NORMAL_VOLUME;
      bgm.muted = false;
    }

    setIsVoicePlaying(false);
    setIsBgmPlaying(false);
  }, [cancelBgmFade]);

  return {
    voiceRef,
    bgmRef,
    isAudioUnlocked,
    isBgmPlaying,
    isVoicePlaying,
    setIsBgmPlaying,
    setIsVoicePlaying,
    unlockAudio,
    duckBgm,
    startBgm,
    stopBgm,
    toggleBgm,
    stopVoiceNote,
    stopAllAudio,
  };
}
