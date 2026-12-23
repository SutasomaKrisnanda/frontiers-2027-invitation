import {
  useCallback,
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
} from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { FALLBACK_VOICE_DURATION } from '../../hooks/useVoicePlayback';
import { AUDIO_SOURCES } from '../../hooks/useAudioManager';
import {
  VISUALIZER_BAR_COUNT,
  useAudioSpectrum,
} from '../../hooks/useAudioSpectrum';

const DEFAULT_COLORS = {
  played: '#9E7E63',
  unplayed: '#E8CFAF',
};

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

function traceRoundedRect(ctx, x, y, width, height, radius) {
  const r = Math.min(radius, width / 2, height / 2);
  ctx.beginPath();
  ctx.moveTo(x + r, y);
  ctx.lineTo(x + width - r, y);
  ctx.arcTo(x + width, y, x + width, y + r, r);
  ctx.lineTo(x + width, y + height - r);
  ctx.arcTo(x + width, y + height, x + width - r, y + height, r);
  ctx.lineTo(x + r, y + height);
  ctx.arcTo(x, y + height, x, y + height - r, r);
  ctx.lineTo(x, y + r);
  ctx.arcTo(x, y, x + r, y, r);
  ctx.closePath();
}

/**
 * Draws mirrored rounded bars on a canvas. `levels` holds 0..1 amplitudes for
 * the live spectrum (or the real peak envelope when motion is reduced), and
 * bars are tinted by whether they sit before or after the playback progress.
 */
function drawBars(ctx, width, height, levels, progress, colors) {
  ctx.clearRect(0, 0, width, height);

  if (width <= 0 || height <= 0) return;

  const count = levels.length;
  const slot = width / count;
  const barWidth = clamp(slot * 0.58, 1.6, 4.5);
  const centerY = height / 2;
  const maxHalf = height * 0.4;
  const minHalf = Math.max(1.25, height * 0.022);
  const radius = barWidth / 2;

  for (let i = 0; i < count; i += 1) {
    const level = clamp(levels[i], 0, 1);
    const half = minHalf + Math.pow(level, 0.95) * maxHalf;
    const x = slot * (i + 0.5) - barWidth / 2;
    const y = centerY - half;

    ctx.fillStyle =
      (i + 0.5) / count <= progress ? colors.played : colors.unplayed;

    traceRoundedRect(ctx, x, y, barWidth, half * 2, radius);
    ctx.fill();
  }
}

/**
 * Voice note player with a real audio-reactive visualizer:
 * - The voice note is decoded once and turned into a spectrogram.
 * - While playing, bars follow the audio element's currentTime, so they move
 *   with the actual syllables and frequencies being heard.
 * - Pausing freezes the exact frame; seeking while paused jumps to that frame.
 * - A transparent range input over the visualizer keeps tap/drag and keyboard
 *   seeking intact, and the remaining time stays in the original layout.
 */
export function WaveformPlayer({
  isPlaying = false,
  currentTime = 0,
  duration = 0,
  onTogglePlay,
  onSeek,
  disabled = false,
  statusText = '',
  className = '',
  audioRef = null,
  audioSrc = AUDIO_SOURCES.voiceNote,
}) {
  const shouldReduceMotion = useReducedMotion();
  const canvasRef = useRef(null);
  const levelsRef = useRef(new Float32Array(VISUALIZER_BAR_COUNT));
  const targetRef = useRef(new Float32Array(VISUALIZER_BAR_COUNT));
  const lastFrameTimeRef = useRef(null);
  const [colors, setColors] = useState(DEFAULT_COLORS);

  const { peaks, sampleAt } = useAudioSpectrum(audioSrc);

  const effectiveDuration = duration > 0 ? duration : FALLBACK_VOICE_DURATION;
  const progress =
    duration > 0 && Number.isFinite(duration)
      ? clamp(currentTime / duration, 0, 1)
      : 0;

  const currentTimeRef = useRef(currentTime);
  const progressRef = useRef(progress);
  currentTimeRef.current = currentTime;
  progressRef.current = progress;

  // Resolve the palette from the shared design tokens after the canvas exists.
  useLayoutEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const computed = getComputedStyle(canvas);
    const played =
      computed.getPropertyValue('--color-mocha-text').trim() ||
      DEFAULT_COLORS.played;
    const unplayed =
      computed.getPropertyValue('--color-peach-wave').trim() ||
      DEFAULT_COLORS.unplayed;

    setColors((previous) =>
      previous.played === played && previous.unplayed === unplayed
        ? previous
        : { played, unplayed }
    );
  }, []);

  const readAudioTime = useCallback(() => {
    const element = audioRef?.current;
    if (element && Number.isFinite(element.currentTime)) {
      return Math.max(0, element.currentTime);
    }
    const fallback = currentTimeRef.current;
    return Number.isFinite(fallback) ? Math.max(0, fallback) : 0;
  }, [audioRef]);

  const syncCanvasSize = useCallback(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return null;

    const rect = canvas.getBoundingClientRect();
    if (rect.width <= 0 || rect.height <= 0) return null;

    const dpr = clamp(window.devicePixelRatio || 1, 1, 3);
    const pixelWidth = Math.max(1, Math.round(rect.width * dpr));
    const pixelHeight = Math.max(1, Math.round(rect.height * dpr));

    if (canvas.width !== pixelWidth || canvas.height !== pixelHeight) {
      canvas.width = pixelWidth;
      canvas.height = pixelHeight;
    }

    const ctx = canvas.getContext('2d');
    if (!ctx) return null;

    // Work in CSS pixels while keeping the backing store sharp on high-DPI screens.
    ctx.setTransform(
      pixelWidth / rect.width,
      0,
      0,
      pixelHeight / rect.height,
      0,
      0
    );

    return { ctx, width: rect.width, height: rect.height };
  }, []);

  const paintBars = useCallback(
    (time, dt, { snap = false, timeline = false } = {}) => {
      const surface = syncCanvasSize();
      if (!surface) return;

      const levels = levelsRef.current;

      if (timeline) {
        // Reduced motion: show the true peak silhouette of the recording.
        if (peaks && peaks.length === VISUALIZER_BAR_COUNT) {
          levels.set(peaks);
        } else {
          levels.fill(0);
        }
      } else {
        const target = targetRef.current;
        sampleAt(time, target);

        if (snap || !(dt > 0)) {
          levels.set(target);
        } else {
          // Fast attack, softer release: bars jump with consonants then decay
          // smoothly through the vowel instead of flickering every frame.
          const rise = 1 - Math.exp(-dt / 0.045);
          const fall = 1 - Math.exp(-dt / 0.17);

          for (let i = 0; i < levels.length; i += 1) {
            const next = target[i];
            const coefficient = next > levels[i] ? rise : fall;
            levels[i] += (next - levels[i]) * coefficient;
          }
        }
      }

      drawBars(
        surface.ctx,
        surface.width,
        surface.height,
        levels,
        clamp(progressRef.current, 0, 1),
        colors
      );
    },
    [colors, peaks, sampleAt, syncCanvasSize]
  );

  const isLive = isPlaying && !disabled && !shouldReduceMotion;

  // Live playback loop: read the audio clock directly at display refresh rate
  // and paint imperatively, without triggering a React render per frame.
  useEffect(() => {
    if (!isLive) return undefined;

    if (
      typeof window === 'undefined' ||
      typeof window.requestAnimationFrame !== 'function'
    ) {
      paintBars(readAudioTime(), 0, { snap: true });
      return undefined;
    }

    let rafId = null;
    let lastPaint = null;
    lastFrameTimeRef.current = null;

    const tick = (now) => {
      const time = readAudioTime();
      const previousTime = lastFrameTimeRef.current;
      // A large jump means the user scrubbed while playing; snap to the new
      // spectrum instead of smoothly sliding through unrelated frames.
      const jumped =
        previousTime !== null && Math.abs(time - previousTime) > 0.25;
      const dt =
        lastPaint === null
          ? 1 / 60
          : clamp((now - lastPaint) / 1000, 0.001, 0.05);

      lastPaint = now;
      lastFrameTimeRef.current = time;
      paintBars(time, dt, { snap: jumped });

      rafId = window.requestAnimationFrame(tick);
    };

    rafId = window.requestAnimationFrame(tick);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      lastFrameTimeRef.current = null;
    };
  }, [isLive, paintBars, readAudioTime]);

  // Paused / reduced-motion frame. Re-paints whenever the position changes
  // (including while scrubbing) so the frozen frame always matches the audio.
  useEffect(() => {
    if (isLive) return;
    paintBars(readAudioTime(), 0, {
      snap: true,
      timeline: Boolean(shouldReduceMotion),
    });
  }, [isLive, shouldReduceMotion, currentTime, paintBars, readAudioTime]);

  // Keep the canvas crisp when the layout changes (rotation, resize, zoom) and
  // perform the initial paint once the element has its measured size.
  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas || typeof window === 'undefined') return undefined;

    const redraw = () => {
      paintBars(readAudioTime(), 0, {
        snap: true,
        timeline: Boolean(shouldReduceMotion),
      });
    };

    let observer = null;
    if (typeof ResizeObserver !== 'undefined') {
      observer = new ResizeObserver(redraw);
      observer.observe(canvas);
    } else {
      window.addEventListener('resize', redraw);
    }

    redraw();

    return () => {
      if (observer) {
        observer.disconnect();
      } else {
        window.removeEventListener('resize', redraw);
      }
    };
  }, [paintBars, readAudioTime, shouldReduceMotion]);

  const elapsed = clamp(currentTime, 0, effectiveDuration);
  const elapsedLabel = formatTime(elapsed);
  const remainingLabel = formatTime(effectiveDuration - elapsed);
  const totalLabel = formatTime(effectiveDuration);

  const handleSeek = (event) => {
    if (duration <= 0) return;
    const nextProgress = Number(event.target.value) / 100;
    if (!Number.isFinite(nextProgress)) return;
    onSeek?.(clamp(nextProgress, 0, 1) * duration);
  };

  return (
    <div className={`relative w-full ${className}`}>
      <div className="flex items-center gap-3 xs:gap-4">
        {/* Outline Play / Pause button */}
        <button
          type="button"
          onClick={onTogglePlay}
          disabled={disabled}
          aria-label={isPlaying ? 'Jeda pesan suara' : 'Putar pesan suara'}
          className="shrink-0 w-12 h-12 rounded-full border-[1.5px] border-mocha-text/80 bg-transparent text-mocha-text flex items-center justify-center cursor-pointer transition-transform duration-200 hover:scale-[1.04] active:scale-95 focus:outline-none focus-visible:ring-2 focus-visible:ring-blush-deep focus-visible:ring-offset-2 focus-visible:ring-offset-blush-bg disabled:opacity-40 disabled:cursor-not-allowed"
        >
          {isPlaying ? (
            <Pause className="w-5 h-5 fill-current" aria-hidden="true" />
          ) : (
            <Play
              className="w-5 h-5 fill-current translate-x-[1px]"
              aria-hidden="true"
            />
          )}
        </button>

        {/* Live spectrum visualizer + invisible seek slider */}
        <div className="relative flex-1 min-w-0 h-[68px] rounded-full focus-within:ring-2 focus-within:ring-blush-deep/45 focus-within:ring-offset-4 focus-within:ring-offset-blush-bg">
          <canvas
            ref={canvasRef}
            role="presentation"
            aria-hidden="true"
            className="block w-full h-full select-none pointer-events-none"
          />

          <input
            type="range"
            min="0"
            max="100"
            step="0.1"
            value={Math.round(progress * 1000) / 10}
            onChange={handleSeek}
            disabled={disabled || duration <= 0}
            aria-label="Geser posisi pemutaran pesan suara"
            aria-valuetext={`Posisi ${elapsedLabel} dari ${totalLabel}`}
            className="absolute inset-0 w-full h-full opacity-0 cursor-pointer disabled:cursor-default"
          />
        </div>

        {/* Remaining time */}
        <span
          aria-hidden="true"
          className="shrink-0 min-w-[58px] text-right font-sans text-[26px] leading-none font-medium tabular-nums text-mocha-text select-none"
        >
          {remainingLabel}
        </span>
      </div>

      {statusText ? (
        <span className="sr-only" role="status">
          {statusText}
        </span>
      ) : null}
    </div>
  );
}

export default WaveformPlayer;
