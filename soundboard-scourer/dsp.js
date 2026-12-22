/**
 * Pure JavaScript Audio Analysis & DSP Engine.
 * - Loudness & Quality Diagnostics (Peak dBFS, RMS dBFS, Clipping %, Bitcrush/Lo-Fi score, Noise Floor)
 * - Spectral Subtraction Noise Reduction (Radix-2 FFT, 1024-pt Hann window, 50% overlap-add)
 * - De-Bitcrush & Restoration (De-clipper + Catmull-Rom anti-staircase smoothing + harmonic warmth)
 * - Audio Enhancement (Multi-band EQ + Dynamics Compressor + Soft Safety Limiter)
 * - Exact Volume Gain Scaling
 */

function dbFromLinear(lin) {
  return 20 * Math.log10(Math.max(lin, 1e-6));
}

function linearFromDb(db) {
  return Math.pow(10, db / 20);
}

/**
 * Analyze an AudioBuffer for loudness, clipping, bitcrush/lo-fi artifacts, and background noise floor.
 */
export function analyzeAudioBuffer(buffer) {
  const numChannels = buffer.numberOfChannels;
  const length = buffer.length;
  const sampleRate = buffer.sampleRate;

  let peak = 0;
  let sumSq = 0;
  let clippedSamples = 0;
  let staircaseSteps = 0;
  let activeSamples = 0;

  // Frame-based RMS for noise floor estimation (20ms frames)
  const frameSize = Math.max(128, Math.floor(sampleRate * 0.02));
  const frameRmsList = [];

  for (let ch = 0; ch < numChannels; ch++) {
    const data = buffer.getChannelData(ch);
    let runLength = 0;

    for (let i = 0; i < length; i++) {
      const s = data[i];
      const abs = Math.abs(s);
      if (abs > peak) peak = abs;
      sumSq += s * s;

      if (abs >= 0.985) clippedSamples++;

      // Detect zero-order-hold (sample-and-hold) plateaus indicative of bitcrushing/downsampling
      if (abs > 0.015) {
        activeSamples++;
        if (i > 0 && Math.abs(s - data[i - 1]) < 1e-5) {
          runLength++;
          if (runLength === 2) staircaseSteps += 2;
          else if (runLength > 2) staircaseSteps++;
        } else {
          runLength = 0;
        }
      } else {
        runLength = 0;
      }
    }

    if (ch === 0) {
      for (let start = 0; start + frameSize <= length; start += frameSize) {
        let fSum = 0;
        for (let j = 0; j < frameSize; j++) {
          const v = data[start + j];
          fSum += v * v;
        }
        const fRms = Math.sqrt(fSum / frameSize);
        if (fRms > 1e-5) frameRmsList.push(fRms);
      }
    }
  }

  const totalSamples = length * numChannels;
  const rms = Math.sqrt(sumSq / Math.max(1, totalSamples));
  const peakDb = dbFromLinear(peak);
  const rmsDb = dbFromLinear(rms);
  const clipRatio = clippedSamples / Math.max(1, totalSamples);
  const staircaseRatio = staircaseSteps / Math.max(1, activeSamples);

  // Estimate noise floor from 10th percentile of non-silent frame RMS
  frameRmsList.sort((a, b) => a - b);
  const noiseFloorLinear =
    frameRmsList.length > 4
      ? frameRmsList[Math.floor(frameRmsList.length * 0.1)]
      : rms * 0.05;
  const noiseFloorDb = dbFromLinear(noiseFloorLinear);

  // Heuristics for badges
  const isLoud = rmsDb > -11.5 || (peakDb > -0.4 && rmsDb > -15) || clipRatio > 0.003;
  const isBitcrushed = staircaseRatio > 0.06 || sampleRate < 22050 || clipRatio > 0.015;
  const isNoisy = noiseFloorDb > -42 && (rmsDb - noiseFloorDb) < 28;

  // Recommended tame volume to bring loud clips to ~ -14 dBFS RMS
  let recommendedVolume = 1.0;
  if (isLoud) {
    const targetRmsDb = -14.5;
    const gainDb = Math.max(-24, Math.min(0, targetRmsDb - rmsDb));
    recommendedVolume = Math.max(0.1, Math.min(0.9, linearFromDb(gainDb)));
  }

  // Detect leading and trailing dead air (silence below -45 dBFS)
  const trimBounds = detectDeadAirBounds(buffer, -45, 0.015);
  const deadAirSeconds = Math.max(0, buffer.duration - (trimBounds.endSample - trimBounds.startSample) / sampleRate);

  return {
    duration: buffer.duration,
    sampleRate,
    channels: numChannels,
    peak,
    peakDb,
    rmsDb,
    clipPercent: clipRatio * 100,
    staircasePercent: staircaseRatio * 100,
    noiseFloorDb,
    isLoud,
    isBitcrushed,
    isNoisy,
    recommendedVolume,
    trimBounds,
    deadAirSeconds,
    hasDeadAir: deadAirSeconds >= 0.08,
  };
}

/**
 * Detect leading and trailing silence ("dead air") across all channels.
 * Uses a 10ms RMS/peak sliding window below thresholdDb, preserving a small padSec margin.
 */
export function detectDeadAirBounds(buffer, thresholdDb = -45, padSec = 0.015) {
  const numChannels = buffer.numberOfChannels;
  const length = buffer.length;
  const sampleRate = buffer.sampleRate;
  const threshold = linearFromDb(thresholdDb);
  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) {
    channels.push(buffer.getChannelData(ch));
  }

  const winSize = Math.max(64, Math.floor(sampleRate * 0.01)); // 10ms
  const padSamples = Math.floor(sampleRate * padSec);

  let firstActive = 0;
  let foundStart = false;
  for (let i = 0; i < length; i += winSize) {
    const end = Math.min(length, i + winSize);
    let maxAbs = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const data = channels[ch];
      for (let j = i; j < end; j++) {
        const a = Math.abs(data[j]);
        if (a > maxAbs) maxAbs = a;
      }
    }
    if (maxAbs >= threshold) {
      // Refine exact sample inside this window
      let exact = i;
      for (let j = i; j < end; j++) {
        let sMax = 0;
        for (let ch = 0; ch < numChannels; ch++) {
          const a = Math.abs(channels[ch][j]);
          if (a > sMax) sMax = a;
        }
        if (sMax >= threshold) {
          exact = j;
          break;
        }
      }
      firstActive = Math.max(0, exact - padSamples);
      foundStart = true;
      break;
    }
  }

  if (!foundStart) {
    return { startSample: 0, endSample: length, trimmedLeadingSec: 0, trimmedTrailingSec: 0 };
  }

  let lastActive = length;
  for (let i = length; i > firstActive; i -= winSize) {
    const start = Math.max(firstActive, i - winSize);
    let maxAbs = 0;
    for (let ch = 0; ch < numChannels; ch++) {
      const data = channels[ch];
      for (let j = start; j < i; j++) {
        const a = Math.abs(data[j]);
        if (a > maxAbs) maxAbs = a;
      }
    }
    if (maxAbs >= threshold) {
      let exact = i;
      for (let j = i - 1; j >= start; j--) {
        let sMax = 0;
        for (let ch = 0; ch < numChannels; ch++) {
          const a = Math.abs(channels[ch][j]);
          if (a > sMax) sMax = a;
        }
        if (sMax >= threshold) {
          exact = j + 1;
          break;
        }
      }
      lastActive = Math.min(length, exact + padSamples);
      break;
    }
  }

  // Ensure at least 50ms remains
  const minSamples = Math.min(length, Math.floor(sampleRate * 0.05));
  if (lastActive - firstActive < minSamples) {
    return { startSample: 0, endSample: length, trimmedLeadingSec: 0, trimmedTrailingSec: 0 };
  }

  return {
    startSample: firstActive,
    endSample: lastActive,
    trimmedLeadingSec: firstActive / sampleRate,
    trimmedTrailingSec: (length - lastActive) / sampleRate,
  };
}

/**
 * Slice an AudioBuffer to [startSample, endSample) with a subtle 5ms edge micro-fade to avoid clicks.
 */
function trimBufferRegion(buffer, startSample, endSample) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const newLen = Math.max(1, endSample - startSample);
  const ctx = new OfflineAudioContext(numChannels, newLen, sampleRate);
  const trimmed = ctx.createBuffer(numChannels, newLen, sampleRate);
  const fadeSamples = Math.min(Math.floor(sampleRate * 0.005), Math.floor(newLen / 4));

  for (let ch = 0; ch < numChannels; ch++) {
    const src = buffer.getChannelData(ch);
    const dst = trimmed.getChannelData(ch);
    for (let i = 0; i < newLen; i++) {
      dst[i] = src[startSample + i];
    }
    if (startSample > 0 && fadeSamples > 1) {
      for (let i = 0; i < fadeSamples; i++) {
        dst[i] *= i / fadeSamples;
      }
    }
    if (endSample < buffer.length && fadeSamples > 1) {
      for (let i = 0; i < fadeSamples; i++) {
        dst[newLen - 1 - i] *= i / fadeSamples;
      }
    }
  }
  return trimmed;
}

// --- Radix-2 In-Place Cooley-Tukey FFT ---
function fft(re, im, inverse = false) {
  const n = re.length;
  for (let i = 1, j = 0; i < n; i++) {
    let bit = n >> 1;
    for (; j & bit; bit >>= 1) j ^= bit;
    j ^= bit;
    if (i < j) {
      let tmp = re[i]; re[i] = re[j]; re[j] = tmp;
      tmp = im[i]; im[i] = im[j]; im[j] = tmp;
    }
  }

  const sign = inverse ? 1 : -1;
  for (let len = 2; len <= n; len <<= 1) {
    const ang = (sign * 2 * Math.PI) / len;
    const wlenRe = Math.cos(ang);
    const wlenIm = Math.sin(ang);
    for (let i = 0; i < n; i += len) {
      let wRe = 1;
      let wIm = 0;
      const half = len >> 1;
      for (let j = 0; j < half; j++) {
        const uRe = re[i + j];
        const uIm = im[i + j];
        const vRe = re[i + j + half] * wRe - im[i + j + half] * wIm;
        const vIm = re[i + j + half] * wIm + im[i + j + half] * wRe;
        re[i + j] = uRe + vRe;
        im[i + j] = uIm + vIm;
        re[i + j + half] = uRe - vRe;
        im[i + j + half] = uIm - vIm;
        const nextWRe = wRe * wlenRe - wIm * wlenIm;
        wIm = wRe * wlenIm + wIm * wlenRe;
        wRe = nextWRe;
      }
    }
  }

  if (inverse) {
    for (let i = 0; i < n; i++) {
      re[i] /= n;
      im[i] /= n;
    }
  }
}

/**
 * STFT Spectral Subtraction / Wiener-style Broadband Noise Reduction.
 * amount: 0..1
 */
function applySpectralNoiseReduction(input, amount) {
  if (amount <= 0.001) return input;
  const N = 1024;
  const hop = N >> 1;
  const len = input.length;

  // Build Hann window
  const win = new Float32Array(N);
  for (let i = 0; i < N; i++) {
    win[i] = 0.5 * (1 - Math.cos((2 * Math.PI * i) / (N - 1)));
  }

  // First pass: collect frame energies & spectra to estimate noise profile from quietest 15% of frames
  const frameCount = Math.max(1, Math.ceil((len - N) / hop) + 1);
  const frameEnergies = new Array(frameCount);
  const frameMags = new Array(frameCount);

  const re = new Float32Array(N);
  const im = new Float32Array(N);

  for (let f = 0; f < frameCount; f++) {
    const offset = f * hop;
    let energy = 0;
    for (let i = 0; i < N; i++) {
      const s = offset + i < len ? input[offset + i] * win[i] : 0;
      re[i] = s;
      im[i] = 0;
      energy += s * s;
    }
    fft(re, im, false);
    const mag = new Float32Array(N >> 1);
    for (let k = 0; k < (N >> 1); k++) {
      mag[k] = Math.hypot(re[k], im[k]);
    }
    frameEnergies[f] = { idx: f, energy };
    frameMags[f] = mag;
  }

  // Estimate per-bin noise magnitude from quietest non-zero frames
  const nonSilent = frameEnergies.filter((e) => e.energy > 1e-8).sort((a, b) => a.energy - b.energy);
  const noiseFramesCount = Math.max(1, Math.min(12, Math.floor(nonSilent.length * 0.15)));
  const noiseProfile = new Float32Array(N >> 1);

  if (nonSilent.length > 0) {
    for (let n = 0; n < noiseFramesCount; n++) {
      const m = frameMags[nonSilent[n].idx];
      for (let k = 0; k < (N >> 1); k++) {
        noiseProfile[k] += m[k];
      }
    }
    for (let k = 0; k < (N >> 1); k++) {
      noiseProfile[k] /= noiseFramesCount;
    }
  }

  // Second pass: Wiener gain suppression with smooth spectral floor
  const output = new Float32Array(len);
  const norm = new Float32Array(len);
  const overSub = 0.8 + amount * 2.2; // 0.8 .. 3.0
  const spectralFloor = 0.25 - amount * 0.20; // 0.25 .. 0.05

  for (let f = 0; f < frameCount; f++) {
    const offset = f * hop;
    for (let i = 0; i < N; i++) {
      re[i] = offset + i < len ? input[offset + i] * win[i] : 0;
      im[i] = 0;
    }
    fft(re, im, false);

    for (let k = 0; k <= (N >> 1); k++) {
      const bin = Math.min(k, (N >> 1) - 1);
      const mag = Math.hypot(re[k], im[k]);
      const noiseMag = noiseProfile[bin] * overSub;
      // Smooth Wiener-like gain
      let gain = mag > 1e-8 ? Math.max(spectralFloor, (mag - noiseMag) / mag) : spectralFloor;
      // Blend with dry signal proportionally to amount
      gain = 1 - amount * (1 - gain);

      re[k] *= gain;
      im[k] *= gain;
      if (k > 0 && k < (N >> 1)) {
        re[N - k] *= gain;
        im[N - k] *= gain;
      }
    }

    fft(re, im, true);
    for (let i = 0; i < N; i++) {
      const idx = offset + i;
      if (idx < len) {
        const w = win[i];
        output[idx] += re[i] * w;
        norm[idx] += w * w;
      }
    }
  }

  for (let i = 0; i < len; i++) {
    output[i] = norm[i] > 1e-6 ? output[i] / norm[i] : input[i];
  }
  return output;
}

/**
 * De-Bitcrush & Lo-Fi Restoration:
 * 1. De-clipping: reconstructs flat-topped clipped runs with smooth parabolic arcs
 * 2. Anti-staircase interpolation: detects sample-and-hold bitcrushed plateaus and interpolates smoothly
 * 3. Anti-aliasing gentle FIR smoothing + subtle harmonic warmth reconstruction
 */
function applyDeBitcrush(input, amount, sampleRate) {
  if (amount <= 0.001) return input;
  const len = input.length;
  const out = new Float32Array(input);

  // Stage 1: De-clipping flat peaks
  const clipThresh = 0.96;
  let i = 0;
  while (i < len) {
    if (Math.abs(out[i]) >= clipThresh) {
      const sign = Math.sign(out[i]);
      const start = i;
      while (i < len && Math.abs(out[i]) >= clipThresh && Math.sign(out[i]) === sign) {
        i++;
      }
      const end = i - 1;
      const runLen = end - start + 1;
      if (runLen >= 2 && runLen <= 64) {
        const boost = Math.min(0.18, 0.025 * Math.sqrt(runLen)) * amount;
        for (let j = 0; j < runLen; j++) {
          const t = (j + 1) / (runLen + 1); // 0..1
          const parabola = 4 * t * (1 - t); // peaks at 1 in middle
          out[start + j] = sign * (Math.abs(out[start + j]) + boost * parabola);
        }
      }
    } else {
      i++;
    }
  }

  // Stage 2: Detect & smoothly interpolate zero-order-hold bitcrushed plateaus
  i = 1;
  while (i < len - 1) {
    if (Math.abs(out[i]) > 0.008 && Math.abs(out[i] - out[i - 1]) < 1e-4) {
      const start = i - 1;
      while (i < len && Math.abs(out[i] - out[start]) < 1e-4) i++;
      const end = i; // first changed sample
      const run = end - start;
      if (run >= 2 && run <= 24 && end < len) {
        const y0 = start > 0 ? out[start - 1] : out[start];
        const y1 = out[start];
        const y2 = out[end];
        const y3 = end + 1 < len ? out[end + 1] : y2;
        for (let k = 1; k < run; k++) {
          const t = k / run;
          // Catmull-Rom cubic interpolation
          const t2 = t * t;
          const t3 = t2 * t;
          const interp =
            0.5 *
            (2 * y1 +
              (-y0 + y2) * t +
              (2 * y0 - 5 * y1 + 4 * y2 - y3) * t2 +
              (-y0 + 3 * y1 - 3 * y2 + y3) * t3);
          out[start + k] = out[start + k] * (1 - amount) + interp * amount;
        }
      }
    } else {
      i++;
    }
  }

  // Stage 3: Gentle anti-aliasing smoothing kernel (reduces harsh quantization fizz)
  const smoothMix = amount * 0.55;
  if (smoothMix > 0.01) {
    const smoothed = new Float32Array(len);
    smoothed[0] = out[0];
    smoothed[len - 1] = out[len - 1];
    // 5-tap Gaussian-like smoothing kernel [1, 4, 6, 4, 1] / 16
    for (let k = 2; k < len - 2; k++) {
      const avg = (out[k - 2] + 4 * out[k - 1] + 6 * out[k] + 4 * out[k + 1] + out[k + 2]) / 16;
      smoothed[k] = out[k] * (1 - smoothMix) + avg * smoothMix;
    }
    if (len > 2) {
      smoothed[1] = out[1];
      smoothed[len - 2] = out[len - 2];
    }

    // Stage 4: Subtle harmonic exciter warmth to restore life after smoothing
    const warmth = amount * 0.16;
    for (let k = 0; k < len; k++) {
      const x = smoothed[k];
      // Soft tanh saturation blended subtly + gentle transient preservation
      const sat = Math.tanh(x * 1.4) / 1.4;
      out[k] = x * (1 - warmth) + sat * warmth;
    }
  }

  // Normalize slightly if de-clipping pushed peaks > 0.99
  let maxPeak = 0;
  for (let k = 0; k < len; k++) {
    const a = Math.abs(out[k]);
    if (a > maxPeak) maxPeak = a;
  }
  if (maxPeak > 0.99) {
    const scale = 0.98 / maxPeak;
    for (let k = 0; k < len; k++) out[k] *= scale;
  }

  return out;
}

/**
 * Full DSP Processing Pipeline:
 * Returns a brand-new processed AudioBuffer ready for audition or multi-format export.
 *
 * settings:
 *  - volume: linear multiplier (0.05 .. 2.0)
 *  - noiseReduction: 0 .. 100
 *  - deBitcrush: 0 .. 100
 *  - enhance: 0 .. 100
 *  - safetyLimiter: boolean (soft ceiling at -0.5 dBFS)
 */
export async function processAudioBuffer(sourceBuffer, settings) {
  const {
    volume = 1.0,
    noiseReduction = 0,
    deBitcrush = 0,
    enhance = 0,
    safetyLimiter = true,
    autoTrim = true,
  } = settings;

  // Step 0: Auto-trim leading/trailing dead air if enabled
  let workingBuffer = sourceBuffer;
  if (autoTrim) {
    const bounds = detectDeadAirBounds(sourceBuffer, -45, 0.015);
    const trimmedTotal = bounds.trimmedLeadingSec + bounds.trimmedTrailingSec;
    if (trimmedTotal >= 0.04) {
      workingBuffer = trimBufferRegion(sourceBuffer, bounds.startSample, bounds.endSample);
    }
  }

  const numChannels = workingBuffer.numberOfChannels;
  const length = workingBuffer.length;
  // Upsample low-sample-rate lo-fi clips to 44.1 kHz when de-bitcrush or enhance is active
  const targetSampleRate =
    workingBuffer.sampleRate < 44100 && (deBitcrush > 0 || enhance > 0)
      ? 44100
      : workingBuffer.sampleRate;

  // Step 1: Sample-level DSP (De-Bitcrush + Spectral Noise Reduction)
  const nrAmt = Math.max(0, Math.min(1, noiseReduction / 100));
  const dbAmt = Math.max(0, Math.min(1, deBitcrush / 100));
  const enhAmt = Math.max(0, Math.min(1, enhance / 100));

  const tempCtx = new OfflineAudioContext(numChannels, length, workingBuffer.sampleRate);
  const stageBuffer = tempCtx.createBuffer(numChannels, length, workingBuffer.sampleRate);

  for (let ch = 0; ch < numChannels; ch++) {
    let data = new Float32Array(workingBuffer.getChannelData(ch));
    if (dbAmt > 0) {
      data = applyDeBitcrush(data, dbAmt, workingBuffer.sampleRate);
    }
    if (nrAmt > 0) {
      data = applySpectralNoiseReduction(data, nrAmt);
    }
    stageBuffer.copyToChannel(data, ch);
  }

  // Step 2: OfflineAudioContext Mastering Chain (EQ, Enhancement, Dynamics, Exact Volume)
  const outLength = Math.ceil((length / workingBuffer.sampleRate) * targetSampleRate);
  const offline = new OfflineAudioContext(numChannels, outLength, targetSampleRate);

  const src = offline.createBufferSource();
  src.buffer = stageBuffer;
  let node = src;

  // High-pass filter to remove sub-rumble when NR or Enhance is active
  if (nrAmt > 0 || enhAmt > 0) {
    const hp = offline.createBiquadFilter();
    hp.type = 'highpass';
    hp.frequency.value = 45 + nrAmt * 35; // 45..80 Hz
    hp.Q.value = 0.707;
    node.connect(hp);
    node = hp;
  }

  // Gentle low-pass anti-alias smoothing when De-Bitcrush is active
  if (dbAmt > 0) {
    const lp = offline.createBiquadFilter();
    lp.type = 'lowpass';
    // Tame harsh Nyquist aliasing fizz above 11-16 kHz depending on amount
    lp.frequency.value = Math.min(targetSampleRate * 0.45, 16500 - dbAmt * 5000);
    lp.Q.value = 0.6;
    node.connect(lp);
    node = lp;
  }

  // Audio Enhancement Chain (Clarity EQ + Air Shelf + Punch Compressor)
  if (enhAmt > 0) {
    // Clean mud around 280 Hz
    const mudDip = offline.createBiquadFilter();
    mudDip.type = 'peaking';
    mudDip.frequency.value = 280;
    mudDip.Q.value = 1.1;
    mudDip.gain.value = -2.2 * enhAmt;

    // Presence clarity lift at 3.2 kHz
    const presence = offline.createBiquadFilter();
    presence.type = 'peaking';
    presence.frequency.value = 3200;
    presence.Q.value = 0.9;
    presence.gain.value = 3.8 * enhAmt;

    // High-shelf sparkle at 9.5 kHz
    const air = offline.createBiquadFilter();
    air.type = 'highshelf';
    air.frequency.value = 9500;
    air.gain.value = 2.8 * enhAmt;

    // Subtle punchy dynamics compressor
    const comp = offline.createDynamicsCompressor();
    comp.threshold.value = -16 - enhAmt * 8;
    comp.knee.value = 18;
    comp.ratio.value = 1.5 + enhAmt * 2.5;
    comp.attack.value = 0.008;
    comp.release.value = 0.14;

    node.connect(mudDip);
    mudDip.connect(presence);
    presence.connect(air);
    air.connect(comp);
    node = comp;
  }

  // Exact User Volume Slider Gain
  const gainNode = offline.createGain();
  gainNode.gain.value = Math.max(0.01, Math.min(3.0, volume));
  node.connect(gainNode);
  node = gainNode;

  // Optional Soft Safety Limiter (prevents hard digital clipping at 0 dBFS)
  if (safetyLimiter) {
    const limiter = offline.createDynamicsCompressor();
    limiter.threshold.value = -1.0;
    limiter.knee.value = 3.0;
    limiter.ratio.value = 20;
    limiter.attack.value = 0.001;
    limiter.release.value = 0.06;
    node.connect(limiter);
    node = limiter;
  }

  node.connect(offline.destination);
  src.start(0);

  return await offline.startRendering();
}
