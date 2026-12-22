/**
 * Pure Client-Side Multi-Format Audio Encoders
 * Supports:
 *  - MP3 (via lamejs, 192 / 320 kbps)
 *  - WAV (16-bit PCM, pure JS)
 *  - FLAC (16-bit lossless verbatim-subframe FLAC, pure JS, spec-compliant)
 *  - OGG / WEBM (Opus via browser MediaRecorder)
 *  - AIFF (16-bit big-endian PCM, pure JS)
 */

function floatToInt16(sample) {
  const s = Math.max(-1, Math.min(1, sample));
  return s < 0 ? Math.round(s * 0x8000) : Math.round(s * 0x7fff);
}

/**
 * Encode AudioBuffer to 16-bit PCM WAV Blob
 */
export function encodeWAV(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const bytesPerSample = 2;
  const blockAlign = numChannels * bytesPerSample;
  const dataSize = numFrames * blockAlign;
  const ab = new ArrayBuffer(44 + dataSize);
  const view = new DataView(ab);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'RIFF');
  view.setUint32(4, 36 + dataSize, true);
  writeStr(8, 'WAVE');
  writeStr(12, 'fmt ');
  view.setUint32(16, 16, true);
  view.setUint16(20, 1, true); // PCM
  view.setUint16(22, numChannels, true);
  view.setUint32(24, sampleRate, true);
  view.setUint32(28, sampleRate * blockAlign, true);
  view.setUint16(32, blockAlign, true);
  view.setUint16(34, 16, true);
  writeStr(36, 'data');
  view.setUint32(40, dataSize, true);

  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) channels.push(buffer.getChannelData(ch));

  let offset = 44;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      view.setInt16(offset, floatToInt16(channels[ch][i]), true);
      offset += 2;
    }
  }

  return new Blob([ab], { type: 'audio/wav' });
}

/**
 * Encode AudioBuffer to 16-bit PCM AIFF Blob
 */
export function encodeAIFF(buffer) {
  const numChannels = buffer.numberOfChannels;
  const sampleRate = buffer.sampleRate;
  const numFrames = buffer.length;
  const soundDataSize = numFrames * numChannels * 2;
  const totalSize = 54 + soundDataSize;
  const ab = new ArrayBuffer(totalSize);
  const view = new DataView(ab);

  const writeStr = (offset, str) => {
    for (let i = 0; i < str.length; i++) view.setUint8(offset + i, str.charCodeAt(i));
  };

  writeStr(0, 'FORM');
  view.setUint32(4, totalSize - 8, false);
  writeStr(8, 'AIFF');

  // COMM chunk
  writeStr(12, 'COMM');
  view.setUint32(16, 18, false);
  view.setUint16(20, numChannels, false);
  view.setUint32(22, numFrames, false);
  view.setUint16(26, 16, false); // bits per sample

  // 80-bit IEEE 754 extended float for sampleRate
  const exp = Math.floor(Math.log2(sampleRate));
  const mantissa = Math.round(sampleRate * Math.pow(2, 31 - exp));
  view.setUint16(28, 16383 + exp, false);
  view.setUint32(30, mantissa >>> 0, false);
  view.setUint32(34, 0, false);

  // SSND chunk
  writeStr(38, 'SSND');
  view.setUint32(42, soundDataSize + 8, false);
  view.setUint32(46, 0, false); // offset
  view.setUint32(50, 0, false); // blockSize

  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) channels.push(buffer.getChannelData(ch));

  let pos = 54;
  for (let i = 0; i < numFrames; i++) {
    for (let ch = 0; ch < numChannels; ch++) {
      view.setInt16(pos, floatToInt16(channels[ch][i]), false);
      pos += 2;
    }
  }

  return new Blob([ab], { type: 'audio/aiff' });
}

/**
 * Encode AudioBuffer to MP3 Blob using lamejs (loaded globally via CDN script).
 */
export function encodeMP3(buffer, bitrate = 192) {
  if (!window.lamejs || !window.lamejs.Mp3Encoder) {
    throw new Error('MP3 encoder (lamejs) is still loading or unavailable. Try WAV or reload.');
  }

  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const encoder = new window.lamejs.Mp3Encoder(numChannels, sampleRate, bitrate);
  const blockSize = 1152;
  const mp3Chunks = [];

  const leftF = buffer.getChannelData(0);
  const rightF = numChannels > 1 ? buffer.getChannelData(1) : null;

  const leftI16 = new Int16Array(leftF.length);
  for (let i = 0; i < leftF.length; i++) leftI16[i] = floatToInt16(leftF[i]);

  let rightI16 = null;
  if (rightF) {
    rightI16 = new Int16Array(rightF.length);
    for (let i = 0; i < rightF.length; i++) rightI16[i] = floatToInt16(rightF[i]);
  }

  for (let i = 0; i < leftI16.length; i += blockSize) {
    const lChunk = leftI16.subarray(i, i + blockSize);
    const mp3buf = rightI16
      ? encoder.encodeBuffer(lChunk, rightI16.subarray(i, i + blockSize))
      : encoder.encodeBuffer(lChunk);
    if (mp3buf.length > 0) mp3Chunks.push(new Uint8Array(mp3buf));
  }

  const flushed = encoder.flush();
  if (flushed.length > 0) mp3Chunks.push(new Uint8Array(flushed));

  return new Blob(mp3Chunks, { type: 'audio/mpeg' });
}

/**
 * Pure JS Lossless FLAC Encoder (16-bit PCM verbatim subframes with valid CRC-8 & CRC-16).
 */
function crc8(bytes) {
  let crc = 0;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x80) ? ((crc << 1) ^ 0x07) & 0xff : (crc << 1) & 0xff;
    }
  }
  return crc;
}

function crc16(bytes) {
  let crc = 0;
  for (let i = 0; i < bytes.length; i++) {
    crc ^= bytes[i] << 8;
    for (let b = 0; b < 8; b++) {
      crc = (crc & 0x8000) ? ((crc << 1) ^ 0x8005) & 0xffff : (crc << 1) & 0xffff;
    }
  }
  return crc;
}

function encodeUTF8Num(val) {
  if (val < 0x80) return [val];
  if (val < 0x800) return [0xc0 | (val >> 6), 0x80 | (val & 0x3f)];
  if (val < 0x10000) return [0xe0 | (val >> 12), 0x80 | ((val >> 6) & 0x3f), 0x80 | (val & 0x3f)];
  return [
    0xf0 | (val >> 18),
    0x80 | ((val >> 12) & 0x3f),
    0x80 | ((val >> 6) & 0x3f),
    0x80 | (val & 0x3f),
  ];
}

export function encodeFLAC(buffer) {
  const numChannels = Math.min(2, buffer.numberOfChannels);
  const sampleRate = buffer.sampleRate;
  const totalSamples = buffer.length;
  const blockSize = 4096;
  const channels = [];
  for (let ch = 0; ch < numChannels; ch++) channels.push(buffer.getChannelData(ch));

  const chunks = [];

  // fLaC magic + STREAMINFO (last metadata block = 0x80, length = 34)
  const header = new Uint8Array(4 + 4 + 34);
  header[0] = 0x66; header[1] = 0x4c; header[2] = 0x61; header[3] = 0x43; // 'fLaC'
  header[4] = 0x80; // isLast=1, type=0 (STREAMINFO)
  header[5] = 0x00; header[6] = 0x00; header[7] = 34;

  const dv = new DataView(header.buffer, 8, 34);
  dv.setUint16(0, blockSize, false); // min block size
  dv.setUint16(2, blockSize, false); // max block size
  // min/max frame size = 0 (unknown)
  // sampleRate (20 bits) | (channels-1) (3 bits) | (bps-1) (5 bits) | totalSamples (36 bits)
  const sr = sampleRate & 0xfffff;
  const chBits = (numChannels - 1) & 0x7;
  const bpsBits = 15; // 16-bit - 1
  const tsHigh = Math.floor(totalSamples / 0x100000000) & 0xf;
  const tsLow = totalSamples >>> 0;

  header[18] = (sr >> 12) & 0xff;
  header[19] = (sr >> 4) & 0xff;
  header[20] = ((sr & 0xf) << 4) | (chBits << 1) | ((bpsBits >> 4) & 1);
  header[21] = ((bpsBits & 0xf) << 4) | tsHigh;
  dv.setUint32(14, tsLow, false);
  // MD5 = 16 zero bytes (valid per FLAC spec when unset)
  chunks.push(header);

  // Encode frames
  let frameNum = 0;
  for (let offset = 0; offset < totalSamples; offset += blockSize) {
    const curBlock = Math.min(blockSize, totalSamples - offset);
    const frameHeader = [];
    // Sync code 0xFFF8 (fixed blocksize stream)
    frameHeader.push(0xff, 0xf8);
    // Block size code: 0x0c = 4096, or 0x07 = 16-bit (n-1) at end of header
    const bsCode = curBlock === 4096 ? 0x0c : 0x07;
    // Sample rate code: 0x0d = 16-bit Hz at end of header (supports any rate up to 65535 Hz)
    const srCode = 0x0d;
    frameHeader.push((bsCode << 4) | srCode);
    // Channel assignment: 0 = mono, 1 = stereo independent; sample size: 0x04 = 16-bit
    const chAssign = numChannels === 1 ? 0x00 : 0x01;
    frameHeader.push((chAssign << 4) | (0x04 << 1));
    // UTF-8 coded frame number
    frameHeader.push(...encodeUTF8Num(frameNum++));
    if (bsCode === 0x07) {
      const bm1 = curBlock - 1;
      frameHeader.push((bm1 >> 8) & 0xff, bm1 & 0xff);
    }
    // 16-bit sample rate
    frameHeader.push((sampleRate >> 8) & 0xff, sampleRate & 0xff);
    frameHeader.push(crc8(frameHeader));

    // Subframes: each channel uses 1-byte header (0x02 = verbatim, no wasted bits) + 2 bytes per sample
    const payloadLen = numChannels * (1 + curBlock * 2);
    const frameBytes = new Uint8Array(frameHeader.length + payloadLen + 2);
    frameBytes.set(frameHeader, 0);

    let p = frameHeader.length;
    for (let ch = 0; ch < numChannels; ch++) {
      frameBytes[p++] = 0x02; // Subframe type: VERBATIM
      const chData = channels[ch];
      for (let i = 0; i < curBlock; i++) {
        const s = floatToInt16(chData[offset + i]);
        frameBytes[p++] = (s >> 8) & 0xff;
        frameBytes[p++] = s & 0xff;
      }
    }

    const fCrc = crc16(frameBytes.subarray(0, p));
    frameBytes[p++] = (fCrc >> 8) & 0xff;
    frameBytes[p++] = fCrc & 0xff;

    chunks.push(frameBytes);
  }

  return new Blob(chunks, { type: 'audio/flac' });
}

/**
 * Encode AudioBuffer to OGG/Opus or WebM/Opus using native MediaRecorder.
 * Note: MediaRecorder runs in real-time, so we cap/notify cleanly for soundboard clips.
 */
export async function encodeOpusContainer(buffer, preferOgg = true) {
  const candidates = preferOgg
    ? ['audio/ogg;codecs=opus', 'audio/webm;codecs=opus', 'audio/webm']
    : ['audio/webm;codecs=opus', 'audio/ogg;codecs=opus', 'audio/webm'];

  const mimeType = candidates.find((m) => window.MediaRecorder && MediaRecorder.isTypeSupported(m));
  if (!mimeType) {
    throw new Error('This browser does not support Opus/MediaRecorder encoding. Please choose MP3, WAV, or FLAC.');
  }

  const ctx = new (window.AudioContext || window.webkitAudioContext)({ sampleRate: buffer.sampleRate });
  const dest = ctx.createMediaStreamDestination();
  const src = ctx.createBufferSource();
  src.buffer = buffer;
  src.connect(dest);

  const recorder = new MediaRecorder(dest.stream, { mimeType, audioBitsPerSecond: 160000 });
  const chunks = [];

  return await new Promise((resolve, reject) => {
    recorder.ondataavailable = (e) => {
      if (e.data && e.data.size > 0) chunks.push(e.data);
    };
    recorder.onerror = (err) => {
      ctx.close().catch(() => {});
      reject(err.error || new Error('Opus recording failed'));
    };
    recorder.onstop = () => {
      ctx.close().catch(() => {});
      const ext = mimeType.includes('ogg') ? 'ogg' : 'webm';
      resolve({ blob: new Blob(chunks, { type: mimeType }), ext, mimeType });
    };

    src.onended = () => {
      setTimeout(() => {
        if (recorder.state !== 'inactive') recorder.stop();
      }, 80);
    };

    recorder.start();
    src.start(0);
  });
}

export async function exportAudioBuffer(buffer, format, options = {}) {
  switch (format) {
    case 'mp3':
      return { blob: encodeMP3(buffer, options.bitrate || 192), ext: 'mp3' };
    case 'wav':
      return { blob: encodeWAV(buffer), ext: 'wav' };
    case 'flac':
      return { blob: encodeFLAC(buffer), ext: 'flac' };
    case 'aiff':
      return { blob: encodeAIFF(buffer), ext: 'aiff' };
    case 'opus':
      return await encodeOpusContainer(buffer, true);
    default:
      return { blob: encodeWAV(buffer), ext: 'wav' };
  }
}
