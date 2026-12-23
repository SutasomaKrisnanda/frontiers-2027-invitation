import { useCallback, useEffect, useState } from 'react';
import { AUDIO_SOURCES } from './useAudioManager';

export const VISUALIZER_BAR_COUNT = 44;

const MIN_FREQUENCY = 80;
const MAX_FREQUENCY = 8000;
const FFT_SIZE = 1024;
const HOP_SIZE = 1024;
const DB_RANGE = 52;
const SPECTRUM_GAMMA = 0.78;
const PEAK_GAMMA = 0.68;

const analysisCache = new Map();

function clamp(value, min, max) {
  return Math.min(max, Math.max(min, value));
}

function createFftPlan(size) {
  const bits = Math.round(Math.log2(size));
  const reverse = new Uint32Array(size);

  for (let i = 0; i < size; i += 1) {
    let source = i;
    let reversed = 0;
    for (let bit = 0; bit < bits; bit += 1) {
      reversed = (reversed << 1) | (source & 1);
      source >>= 1;
    }
    reverse[i] = reversed;
  }

  const cos = new Float32Array(size / 2);
  const sin = new Float32Array(size / 2);
  for (let i = 0; i < size / 2; i += 1) {
    const angle = (Math.PI * 2 * i) / size;
    cos[i] = Math.cos(angle);
    sin[i] = Math.sin(angle);
  }

  return { size, reverse, cos, sin };
}

function fftInPlace(real, imag, plan) {
  const { size, reverse, cos, sin } = plan;

  for (let i = 0; i < size; i += 1) {
    const j = reverse[i];
    if (j > i) {
      const tr = real[i];
      real[i] = real[j];
      real[j] = tr;
      const ti = imag[i];
      imag[i] = imag[j];
      imag[j] = ti;
    }
  }

  for (let length = 2; length <= size; length <<= 1) {
    const half = length >> 1;
    const step = size / length;

    for (let start = 0; start < size; start += length) {
      for (let j = 0; j < half; j += 1) {
        const twiddle = j * step;
        const wr = cos[twiddle];
        const wi = -sin[twiddle];
        const a = start + j;
        const b = a + half;

        const tr = real[b] * wr - imag[b] * wi;
        const ti = real[b] * wi + imag[b] * wr;

        real[b] = real[a] - tr;
        imag[b] = imag[a] - ti;
        real[a] += tr;
        imag[a] += ti;
      }
    }
  }
}

/**
 * Down-mixes every channel into one mono buffer so the spectrum analysis sees
 * the whole recording, regardless of whether the voice note is mono or stereo.
 */
function mixToMono(audioBuffer) {
  const { numberOfChannels, length } = audioBuffer;
  const mono = new Float32Array(length);

  for (let channel = 0; channel < numberOfChannels; channel += 1) {
    const data = audioBuffer.getChannelData(channel);
    for (let i = 0; i < length; i += 1) {
      mono[i] += data[i];
    }
  }

  if (numberOfChannels > 1) {
    const scale = 1 / numberOfChannels;
    for (let i = 0; i < length; i += 1) {
      mono[i] *= scale;
    }
  }

  return mono;
}

/**
 * Assigns every FFT bin inside [minFrequency, maxFrequency] to the two nearest
 * log-spaced visualizer bands, weighted by distance. This keeps low bands
 * populated even when their width is narrower than one FFT bin, while still
 * collecting every bin in the much wider high-frequency bands.
 */
function buildBandMapping(sampleRate) {
  const nyquist = sampleRate / 2;
  const maxFrequency = Math.min(MAX_FREQUENCY, nyquist * 0.94);
  const minFrequency = Math.min(MIN_FREQUENCY, maxFrequency * 0.25);
  const binCount = FFT_SIZE / 2 + 1;
  const bandBins = Array.from({ length: VISUALIZER_BAR_COUNT }, () => []);
  const logRange = Math.log(maxFrequency / minFrequency);

  for (let bin = 1; bin < binCount; bin += 1) {
    const frequency = (bin * sampleRate) / FFT_SIZE;
    if (frequency < minFrequency || frequency > maxFrequency) continue;

    const position =
      (Math.log(frequency / minFrequency) / logRange) *
      (VISUALIZER_BAR_COUNT - 1);
    const lower = Math.floor(position);
    const upper = Math.min(VISUALIZER_BAR_COUNT - 1, lower + 1);
    const fraction = position - lower;

    bandBins[lower].push([bin, 1 - fraction]);
    if (upper !== lower) {
      bandBins[upper].push([bin, fraction]);
    }
  }

  return bandBins.map((entries) => {
    const totalWeight = entries.reduce((sum, [, weight]) => sum + weight, 0);
    const normalized = entries.map(([bin, weight]) => [
      bin,
      totalWeight > 0 ? weight / totalWeight : 0,
    ]);
    const bins = new Uint32Array(normalized.length);
    const weights = new Float32Array(normalized.length);
    normalized.forEach(([bin, weight], index) => {
      bins[index] = bin;
      weights[index] = weight;
    });
    return { bins, weights };
  });
}

function computePeaks(mono, bucketCount) {
  const { length } = mono;
  const raw = new Float32Array(bucketCount);
  const bucketLength = length / bucketCount;

  for (let bucket = 0; bucket < bucketCount; bucket += 1) {
    const start = Math.floor(bucket * bucketLength);
    const end = Math.min(length, Math.floor((bucket + 1) * bucketLength));
    let sumSquares = 0;
    for (let i = start; i < end; i += 1) {
      sumSquares += mono[i] * mono[i];
    }
    raw[bucket] = Math.sqrt(sumSquares / Math.max(1, end - start));
  }

  const sorted = Float32Array.from(raw).sort();
  const reference =
    sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.97))] || 0;

  const peaks = new Float32Array(bucketCount);
  if (reference <= 0) return peaks;

  for (let bucket = 0; bucket < bucketCount; bucket += 1) {
    peaks[bucket] = Math.pow(
      clamp(raw[bucket] / reference, 0, 1),
      PEAK_GAMMA
    );
  }

  return peaks;
}

function computeSpectrumFrames(mono, sampleRate) {
  const frameCount = Math.max(1, Math.floor((mono.length - 1) / HOP_SIZE) + 1);
  const totalValues = frameCount * VISUALIZER_BAR_COUNT;
  const rawDb = new Float32Array(totalValues);
  const bandMapping = buildBandMapping(sampleRate);

  const plan = createFftPlan(FFT_SIZE);
  const window = new Float32Array(FFT_SIZE);
  for (let i = 0; i < FFT_SIZE; i += 1) {
    window[i] = 0.5 - 0.5 * Math.cos((Math.PI * 2 * i) / (FFT_SIZE - 1));
  }

  const real = new Float32Array(FFT_SIZE);
  const imag = new Float32Array(FFT_SIZE);
  const power = new Float32Array(FFT_SIZE / 2 + 1);

  for (let frame = 0; frame < frameCount; frame += 1) {
    const start = frame * HOP_SIZE;

    for (let i = 0; i < FFT_SIZE; i += 1) {
      const index = start + i;
      real[i] = index < mono.length ? mono[index] * window[i] : 0;
      imag[i] = 0;
    }

    fftInPlace(real, imag, plan);

    for (let bin = 0; bin < power.length; bin += 1) {
      power[bin] = real[bin] * real[bin] + imag[bin] * imag[bin];
    }

    const frameOffset = frame * VISUALIZER_BAR_COUNT;
    for (let band = 0; band < VISUALIZER_BAR_COUNT; band += 1) {
      const { bins, weights } = bandMapping[band];
      let bandPower = 0;
      for (let entry = 0; entry < bins.length; entry += 1) {
        bandPower += power[bins[entry]] * weights[entry];
      }
      rawDb[frameOffset + band] = 10 * Math.log10(bandPower + 1e-12);
    }
  }

  const sorted = Float32Array.from(rawDb).sort();
  const reference =
    sorted[Math.min(sorted.length - 1, Math.floor(sorted.length * 0.995))] ||
    sorted[sorted.length - 1] ||
    0;
  const floor = reference - DB_RANGE;

  const frames = new Uint8Array(totalValues);
  for (let i = 0; i < totalValues; i += 1) {
    const normalized = clamp((rawDb[i] - floor) / DB_RANGE, 0, 1);
    frames[i] = Math.round(255 * Math.pow(normalized, SPECTRUM_GAMMA));
  }

  return { frames, frameCount, frameRate: sampleRate / HOP_SIZE };
}

/**
 * Decodes the source audio once, then derives both a real peak envelope and a
 * pre-computed spectrogram. Playback only has to sample this cached data using
 * the audio element's currentTime, so no live AudioContext routing is needed.
 */
async function analyzeAudio(url) {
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
  const mono = mixToMono(audioBuffer);
  const sampleRate = audioBuffer.sampleRate;

  const peaks = computePeaks(mono, VISUALIZER_BAR_COUNT);
  const { frames, frameCount, frameRate } = computeSpectrumFrames(
    mono,
    sampleRate
  );

  return {
    duration: audioBuffer.duration,
    bandCount: VISUALIZER_BAR_COUNT,
    frameCount,
    frameRate,
    frames,
    peaks,
  };
}

function loadAudioSpectrum(url) {
  const cached = analysisCache.get(url);
  if (cached) return cached;

  const promise = analyzeAudio(url).catch((error) => {
    // Do not pin a failed fetch/decode for the rest of the session.
    analysisCache.delete(url);
    throw error;
  });
  analysisCache.set(url, promise);
  return promise;
}

/**
 * Provides real spectral data for the voice note.
 *
 * `sampleAt(time, target)` interpolates between the two nearest spectrogram
 * frames and fills `target` (length = VISUALIZER_BAR_COUNT) with 0..1 values.
 * If analysis is unavailable it fills zeros, which renders as calm resting bars.
 */
export function useAudioSpectrum(url = AUDIO_SOURCES.voiceNote) {
  const [data, setData] = useState(null);

  useEffect(() => {
    let cancelled = false;
    setData(null);

    loadAudioSpectrum(url)
      .then((result) => {
        if (!cancelled) setData(result);
      })
      .catch(() => {
        if (!cancelled) setData(null);
      });

    return () => {
      cancelled = true;
    };
  }, [url]);

  const sampleAt = useCallback(
    (time, target) => {
      if (!data || !target || target.length < data.bandCount) {
        if (target) target.fill(0);
        return;
      }

      const position = clamp(time * data.frameRate, 0, data.frameCount - 1);
      const lower = Math.floor(position);
      const upper = Math.min(data.frameCount - 1, lower + 1);
      const fraction = position - lower;
      const lowerOffset = lower * data.bandCount;
      const upperOffset = upper * data.bandCount;

      for (let band = 0; band < data.bandCount; band += 1) {
        const a = data.frames[lowerOffset + band];
        const b = data.frames[upperOffset + band];
        target[band] = (a + (b - a) * fraction) / 255;
      }
    },
    [data]
  );

  return {
    data,
    peaks: data?.peaks ?? null,
    sampleAt,
    ready: Boolean(data),
  };
}

export default useAudioSpectrum;
