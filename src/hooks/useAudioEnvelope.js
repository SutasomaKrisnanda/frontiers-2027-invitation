import { useEffect, useMemo, useState } from 'react';
import { AUDIO_SOURCES } from './useAudioManager';

const ENVELOPE_WINDOW_SECONDS = 0.04;
const SMOOTH_RADIUS = 2;

let envelopePromise = null;

/**
 * Decodes the voice note offline (no AudioContext output routing, so actual
 * playback stays untouched) and computes a smoothed RMS loudness envelope
 * across the clip. Result is cached for the whole page session.
 */
async function analyzeEnvelope(url) {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error(`Gagal memuat audio (${response.status})`);
  }
  const arrayBuffer = await response.arrayBuffer();

  const OfflineContext =
    window.OfflineAudioContext || window.webkitOfflineAudioContext;
  if (!OfflineContext) {
    throw new Error('OfflineAudioContext tidak tersedia');
  }

  const context = new OfflineContext(1, 1, 44100);
  const audioBuffer = await context.decodeAudioData(arrayBuffer);
  const { numberOfChannels, length, sampleRate, duration } = audioBuffer;

  const windowLength = Math.max(1, Math.round(sampleRate * ENVELOPE_WINDOW_SECONDS));
  const bucketCount = Math.max(1, Math.ceil(length / windowLength));
  const channels = [];
  for (let c = 0; c < numberOfChannels; c += 1) {
    channels.push(audioBuffer.getChannelData(c));
  }

  const raw = new Float32Array(bucketCount);
  let maxRms = 0;

  for (let b = 0; b < bucketCount; b += 1) {
    const start = b * windowLength;
    const end = Math.min(length, start + windowLength);
    let sumSquares = 0;

    for (let c = 0; c < numberOfChannels; c += 1) {
      const data = channels[c];
      for (let i = start; i < end; i += 1) {
        sumSquares += data[i] * data[i];
      }
    }

    const rms = Math.sqrt(
      sumSquares / Math.max(1, (end - start) * numberOfChannels)
    );
    raw[b] = rms;
    if (rms > maxRms) maxRms = rms;
  }

  if (maxRms <= 0) {
    return { curve: null, duration };
  }

  // Normalize, compress dynamics a bit so quieter syllables still move the
  // wave, then smooth across neighbouring buckets.
  const normalized = new Float32Array(bucketCount);
  for (let b = 0; b < bucketCount; b += 1) {
    normalized[b] = Math.pow(Math.min(1, raw[b] / maxRms), 0.65);
  }

  const curve = new Float32Array(bucketCount);
  for (let b = 0; b < bucketCount; b += 1) {
    let sum = 0;
    let count = 0;
    for (let k = -SMOOTH_RADIUS; k <= SMOOTH_RADIUS; k += 1) {
      const index = b + k;
      if (index >= 0 && index < bucketCount) {
        sum += normalized[index];
        count += 1;
      }
    }
    curve[b] = sum / count;
  }

  return { curve, duration };
}

function loadEnvelope(url) {
  if (!envelopePromise) {
    envelopePromise = analyzeEnvelope(url).catch(() => ({
      curve: null,
      duration: 0,
    }));
  }
  return envelopePromise;
}

/**
 * Returns energyAt(time) in the range 0..1 representing how loud the voice
 * note is around that playback time, or null while unavailable.
 */
export function useAudioEnvelope(url = AUDIO_SOURCES.voiceNote) {
  const [envelope, setEnvelope] = useState(null);

  useEffect(() => {
    let cancelled = false;

    loadEnvelope(url).then((result) => {
      if (!cancelled) setEnvelope(result);
    });

    return () => {
      cancelled = true;
    };
  }, [url]);

  const energyAt = useMemo(() => {
    const curve = envelope?.curve;
    const totalDuration = envelope?.duration || 0;

    return (time) => {
      if (!curve || !curve.length || totalDuration <= 0) return null;

      const ratio = Math.min(1, Math.max(0, time / totalDuration));
      const position = ratio * (curve.length - 1);
      const index0 = Math.floor(position);
      const index1 = Math.min(curve.length - 1, index0 + 1);
      const fraction = position - index0;

      return curve[index0] * (1 - fraction) + curve[index1] * fraction;
    };
  }, [envelope]);

  return { envelope, energyAt };
}

export default useAudioEnvelope;
