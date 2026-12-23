import { useId, useMemo } from 'react';
import { useReducedMotion } from 'framer-motion';
import { Pause, Play } from 'lucide-react';
import { FALLBACK_VOICE_DURATION } from '../../hooks/useVoicePlayback';
import { useAudioEnvelope } from '../../hooks/useAudioEnvelope';

const VIEWBOX_WIDTH = 320;
const VIEWBOX_HEIGHT = 68;
const WAVE_SAMPLES = 140;

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

/**
 * Builds one organic, speech-like waveform stroke from layered sines so the
 * peach track and the mocha progress layer share the exact same silhouette.
 *
 * When `animate` is true the resting silhouette is morphed by a travelling
 * ripple whose phase follows the audio time, with extra liveliness around the
 * playhead scaled by `energy` (the decoded loudness at that moment). When
 * paused (animate=false) it rests in the calm sample silhouette.
 */
function buildWaveStrokePath({
  time = 0,
  progress = 0,
  energy = 0,
  animate = false,
} = {}) {
  const centerY = VIEWBOX_HEIGHT / 2;
  const maxAmplitude = VIEWBOX_HEIGHT * 0.37;
  const points = [];
  const motion = animate ? 0.5 + 0.5 * clamp(energy, 0, 1) : 0;

  for (let i = 0; i <= WAVE_SAMPLES; i += 1) {
    const t = i / WAVE_SAMPLES;
    const x = t * VIEWBOX_WIDTH;

    // Soft taper at both ends so the wave fades in/out like a voice line
    const edgeFade = Math.pow(Math.sin(Math.PI * t), 0.32);

    // Slower envelope shapes louder & quieter stretches of speech
    const envelope =
      0.4 +
      0.34 * Math.abs(Math.sin(t * Math.PI * 2.1 + 0.5)) +
      0.2 * Math.abs(Math.sin(t * Math.PI * 5.3 + 1.1));

    // Fast carrier + harmonic detail create rounded peaks and troughs
    const restingCarrier =
      Math.sin(t * Math.PI * 2 * 5.2 + 0.8) +
      0.32 * Math.sin(t * Math.PI * 2 * 13.4 + 2.1);

    let carrier = restingCarrier;

    if (motion > 0) {
      // Ripple travels left -> right with playback time; around the playhead
      // the wave is most alive, driven by the voice's current loudness.
      const ripple =
        Math.sin(t * Math.PI * 2 * 3.4 - time * 4.6) +
        0.42 * Math.sin(t * Math.PI * 2 * 7.3 + time * 3.7 + 1.3);
      const distance = t - progress;
      const proximity = Math.exp(-(distance * distance) / (0.17 * 0.17));
      const weight = clamp(motion * (0.42 + 0.4 * proximity), 0, 0.82);
      carrier = restingCarrier * (1 - weight) + ripple * weight;
    }

    const y = centerY - carrier * maxAmplitude * envelope * edgeFade;
    points.push([x, y]);
  }

  return points
    .map(
      ([x, y], index) =>
        `${index === 0 ? 'M' : 'L'}${x.toFixed(1)} ${y.toFixed(2)}`
    )
    .join(' ');
}

function formatTime(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '0:00';
  const totalSeconds = Math.floor(seconds);
  const minutes = Math.floor(totalSeconds / 60);
  const remainder = totalSeconds % 60;
  return `${minutes}:${String(remainder).padStart(2, '0')}`;
}

/**
 * Minimal voice note player matching 02-pesan-suara.png:
 * outline play/pause button, two-tone stroke waveform with clipPath progress,
 * and a remaining-time readout. A transparent range input over the waveform
 * provides tap/drag seeking (and keyboard control) for the whole row.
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
}) {
  const shouldReduceMotion = useReducedMotion();
  const rawId = useId();
  const clipId = `wave-progress-${rawId.replace(/[^a-zA-Z0-9_-]/g, '')}`;
  const { energyAt } = useAudioEnvelope();

  const effectiveDuration = duration > 0 ? duration : FALLBACK_VOICE_DURATION;
  const progress =
    duration > 0 ? clamp(currentTime / duration, 0, 1) : 0;
  const clipWidth = progress * VIEWBOX_WIDTH;

  // Live waveform: animates only while playing (unless reduced motion),
  // with loudness taken from the decoded voice note at currentTime.
  const isWaveMoving = isPlaying && !shouldReduceMotion && !disabled;
  const liveEnergy = isWaveMoving ? energyAt(currentTime) ?? 0.5 : 0;
  const wavePath = useMemo(
    () =>
      buildWaveStrokePath({
        time: currentTime,
        progress,
        energy: liveEnergy,
        animate: isWaveMoving,
      }),
    [currentTime, progress, liveEnergy, isWaveMoving]
  );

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

        {/* Stroke waveform + invisible seek slider */}
        <div className="relative flex-1 min-w-0 h-[68px] rounded-full focus-within:ring-2 focus-within:ring-blush-deep/45 focus-within:ring-offset-4 focus-within:ring-offset-blush-bg">
          <svg
            viewBox={`0 0 ${VIEWBOX_WIDTH} ${VIEWBOX_HEIGHT}`}
            preserveAspectRatio="none"
            role="presentation"
            aria-hidden="true"
            className="block w-full h-full overflow-visible select-none pointer-events-none"
          >
            <defs>
              <clipPath id={clipId}>
                <rect
                  x="0"
                  y="0"
                  width={clipWidth}
                  height={VIEWBOX_HEIGHT}
                />
              </clipPath>
            </defs>

            {/* Unplayed track */}
            <path
              d={wavePath}
              fill="none"
              stroke="var(--color-peach-wave, #E8CFAF)"
              strokeWidth="4"
              strokeLinecap="round"
              strokeLinejoin="round"
              vectorEffect="non-scaling-stroke"
            />

            {/* Played progress, clipped to currentTime / duration */}
            <g clipPath={`url(#${clipId})`}>
              <path
                d={wavePath}
                fill="none"
                stroke="var(--color-mocha-text, #9E7E63)"
                strokeWidth="4"
                strokeLinecap="round"
                strokeLinejoin="round"
                vectorEffect="non-scaling-stroke"
              />
            </g>
          </svg>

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
