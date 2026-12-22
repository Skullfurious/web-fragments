import { scourWebSounds, formatDuration, sanitizeFilename } from './scourer.js?v=20261222-2';
import { analyzeAudioBuffer, processAudioBuffer } from './dsp.js?v=20261222-2';
import { exportAudioBuffer } from './encoders.js?v=20261222-2';
import { AudioRouter } from './audio-routing.js?v=20261222-2';

// --- DOM References ---
const searchForm = document.getElementById('searchForm');
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const sourceCheckboxes = [...document.querySelectorAll('.source-pill input[type="checkbox"]')];
const quickChips = [...document.querySelectorAll('.chip')];
const localFileInput = document.getElementById('localFileInput');

const resultsTitle = document.getElementById('resultsTitle');
const tabResultsBtn = document.getElementById('tabResultsBtn');
const tabFavoritesBtn = document.getElementById('tabFavoritesBtn');
const favCountBadge = document.getElementById('favCountBadge');
const resultsMeta = document.getElementById('resultsMeta');
const resultsStatus = document.getElementById('resultsStatus');
const resultsList = document.getElementById('resultsList');

const studioPane = document.getElementById('studioPane');
const studioEmpty = document.getElementById('studioEmpty');
const studioActive = document.getElementById('studioActive');
const studioTitle = document.getElementById('studioTitle');
const studioFavBtn = document.getElementById('studioFavBtn');
const studioSourceBadge = document.getElementById('studioSourceBadge');
const studioLicense = document.getElementById('studioLicense');
const studioSourceLink = document.getElementById('studioSourceLink');
const studioLoading = document.getElementById('studioLoading');

const diagnosticBadges = document.getElementById('diagnosticBadges');
const diagnosticActions = document.getElementById('diagnosticActions');

const waveformCanvas = document.getElementById('waveformCanvas');
const waveformOverlay = document.getElementById('waveformOverlay');
const playToggleBtn = document.getElementById('playToggleBtn');
const playBtnIcon = document.getElementById('playBtnIcon');
const playBtnText = document.getElementById('playBtnText');
const abProcessedBtn = document.getElementById('abProcessedBtn');
const abOriginalBtn = document.getElementById('abOriginalBtn');
const timeReadout = document.getElementById('timeReadout');

const metricPeak = document.getElementById('metricPeak');
const metricRms = document.getElementById('metricRms');
const metricRate = document.getElementById('metricRate');
const metricArtifacts = document.getElementById('metricArtifacts');

const volumeSlider = document.getElementById('volumeSlider');
const volumeReadout = document.getElementById('volumeReadout');
const safetyLimiterCheck = document.getElementById('safetyLimiterCheck');
const autoTrimCheck = document.getElementById('autoTrimCheck');
const nrSlider = document.getElementById('nrSlider');
const nrReadout = document.getElementById('nrReadout');
const deBitcrushSlider = document.getElementById('deBitcrushSlider');
const deBitcrushReadout = document.getElementById('deBitcrushReadout');
const enhanceSlider = document.getElementById('enhanceSlider');
const enhanceReadout = document.getElementById('enhanceReadout');
const resetDspBtn = document.getElementById('resetDspBtn');
const volumeMiniBtns = [...document.querySelectorAll('.mini-btn[data-vol]')];

const formatPills = [...document.querySelectorAll('.format-pill')];
const bitrateSelect = document.getElementById('bitrateSelect');
const exportBtn = document.getElementById('exportBtn');
const exportBtnText = document.getElementById('exportBtnText');
const exportStatus = document.getElementById('exportStatus');

const outputDeviceSelect = document.getElementById('outputDeviceSelect');
const refreshDevicesBtn = document.getElementById('refreshDevicesBtn');
const micPassthroughCheck = document.getElementById('micPassthroughCheck');
const routingStatus = document.getElementById('routingStatus');

// --- State ---
const FAVORITES_KEY = 'soundboard-scourer:favorites:v1';
let favorites = loadFavorites();
let activeListTab = 'results'; // 'results' | 'favorites'

let audioCtx = null;
let analyserNode = null;
const audioRouter = new AudioRouter();
let quickAudio = new Audio();
quickAudio.crossOrigin = 'anonymous';
let quickPlayingId = null;

let currentResults = [];
let selectedSound = null;
let originalBuffer = null;
let processedBuffer = null;
let originalAnalysis = null;
let processedAnalysis = null;

let abMode = 'processed'; // 'processed' | 'original'
let selectedFormat = 'mp3';

// Playback state inside Studio
let activeSource = null;
let isPlaying = false;
let playStartTime = 0;
let playOffset = 0;
let rafId = null;
let dspDebounceTimer = null;
let dspJobSeq = 0;

function ensureAudioContext() {
  if (!audioCtx) {
    audioCtx = new (window.AudioContext || window.webkitAudioContext)();
  }
  if (audioCtx.state === 'suspended') {
    audioCtx.resume();
  }
  return audioCtx;
}

function getDspSettings() {
  return {
    volume: Number(volumeSlider.value) / 100,
    noiseReduction: Number(nrSlider.value),
    deBitcrush: Number(deBitcrushSlider.value),
    enhance: Number(enhanceSlider.value),
    safetyLimiter: safetyLimiterCheck.checked,
    autoTrim: autoTrimCheck.checked,
  };
}

function updateSliderReadouts() {
  const volPct = Number(volumeSlider.value);
  const volDb = 20 * Math.log10(Math.max(volPct / 100, 1e-4));
  const sign = volDb > 0.05 ? '+' : '';
  volumeReadout.textContent = `${volPct}% (${sign}${volDb.toFixed(1)} dB)`;
  nrReadout.textContent = `${nrSlider.value}%`;
  deBitcrushReadout.textContent = `${deBitcrushSlider.value}%`;
  enhanceReadout.textContent = `${enhanceSlider.value}%`;
}

// --- Search & Results Rendering ---
function getSelectedSources() {
  const active = sourceCheckboxes.filter((cb) => cb.checked).map((cb) => cb.value);
  return active.length > 0 ? active : ['openverse'];
}

function setResultsStatus(message, isError = false) {
  if (!message) {
    resultsStatus.classList.add('hidden');
    return;
  }
  resultsStatus.textContent = message;
  resultsStatus.classList.toggle('error', isError);
  resultsStatus.classList.remove('hidden');
}

function loadFavorites() {
  try {
    const raw = localStorage.getItem(FAVORITES_KEY);
    const parsed = raw ? JSON.parse(raw) : [];
    return Array.isArray(parsed) ? parsed : [];
  } catch (_) {
    return [];
  }
}

function saveFavorites() {
  try {
    localStorage.setItem(FAVORITES_KEY, JSON.stringify(favorites));
  } catch (_) {}
  updateFavoritesUI();
}

function isFavorited(item) {
  if (!item) return false;
  return favorites.some((f) => f.id === item.id || (item.audioUrl && f.audioUrl === item.audioUrl));
}

function toggleFavorite(item) {
  if (!item || !item.audioUrl) return;
  const idx = favorites.findIndex((f) => f.id === item.id || f.audioUrl === item.audioUrl);
  if (idx >= 0) {
    favorites.splice(idx, 1);
  } else {
    favorites.unshift({
      id: item.id,
      title: item.title,
      audioUrl: item.audioUrl,
      pageUrl: item.pageUrl,
      source: item.source,
      sourceLabel: item.sourceLabel,
      creator: item.creator,
      license: item.license,
      duration: item.duration,
      durationText: item.durationText,
      format: item.format,
      savedAt: Date.now(),
    });
  }
  saveFavorites();
}

function updateFavoritesUI() {
  favCountBadge.textContent = String(favorites.length);
  if (selectedSound) {
    const fav = isFavorited(selectedSound);
    studioFavBtn.classList.toggle('active', fav);
    studioFavBtn.textContent = fav ? '★' : '☆';
    studioFavBtn.disabled = !selectedSound.audioUrl;
    studioFavBtn.title = !selectedSound.audioUrl
      ? 'Local files cannot be saved to web favorites'
      : fav
      ? 'Remove from Favorites'
      : 'Add to Favorites';
  }
  if (activeListTab === 'favorites') {
    renderActiveList();
  } else {
    document.querySelectorAll('.sound-card').forEach((card) => {
      const btn = card.querySelector('.fav-btn');
      if (!btn) return;
      const item = currentResults.find((r) => r.id === card.dataset.id);
      const fav = isFavorited(item);
      btn.classList.toggle('active', fav);
      btn.textContent = fav ? '★' : '☆';
    });
  }
}

function renderActiveList() {
  if (activeListTab === 'favorites') {
    resultsMeta.textContent = `${favorites.length} saved favorite${favorites.length === 1 ? '' : 's'}`;
    if (!favorites.length) {
      setResultsStatus('No favorites yet. Click the ★ button on any sound to save it here.');
      resultsList.innerHTML = '';
      return;
    }
    setResultsStatus('');
    renderResults(favorites);
  } else {
    resultsMeta.textContent = `${currentResults.length} free clip${currentResults.length === 1 ? '' : 's'} found`;
    renderResults(currentResults);
  }
}

function renderResults(items) {
  resultsList.innerHTML = '';
  if (!items.length) {
    setResultsStatus('No sounds matched that query. Try a broader term like "horn", "explosion", or "retro".');
    return;
  }

  const frag = document.createDocumentFragment();
  for (const item of items) {
    const card = document.createElement('div');
    card.className = 'sound-card' + (selectedSound?.id === item.id ? ' selected' : '');
    card.dataset.id = item.id;

    const playBtn = document.createElement('button');
    playBtn.type = 'button';
    playBtn.className = 'card-play-btn' + (quickPlayingId === item.id ? ' playing' : '');
    playBtn.title = 'Quick preview';
    playBtn.textContent = quickPlayingId === item.id ? '■' : '▶';
    playBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleQuickPreview(item, playBtn);
    });

    const info = document.createElement('div');
    info.className = 'card-info';

    const titleEl = document.createElement('div');
    titleEl.className = 'card-title';
    titleEl.textContent = item.title;

    const metaEl = document.createElement('div');
    metaEl.className = 'card-meta';
    metaEl.innerHTML = `
      <span class="badge">${escapeHtml(item.sourceLabel)}</span>
      <span class="badge badge-format">${escapeHtml(item.format)}</span>
      <span class="mono">${escapeHtml(item.durationText)}</span>
      <span>• ${escapeHtml(item.creator)}</span>
    `;

    info.appendChild(titleEl);
    info.appendChild(metaEl);

    const favBtn = document.createElement('button');
    favBtn.type = 'button';
    const isFav = isFavorited(item);
    favBtn.className = 'fav-btn' + (isFav ? ' active' : '');
    favBtn.title = isFav ? 'Remove from Favorites' : 'Favorite this sound';
    favBtn.textContent = isFav ? '★' : '☆';
    favBtn.addEventListener('click', (e) => {
      e.stopPropagation();
      toggleFavorite(item);
    });

    const action = document.createElement('span');
    action.className = 'card-action';
    action.textContent = 'Studio →';

    card.appendChild(playBtn);
    card.appendChild(info);
    card.appendChild(favBtn);
    card.appendChild(action);

    card.addEventListener('click', () => loadSoundIntoStudio(item));
    frag.appendChild(card);
  }
  resultsList.appendChild(frag);
}

function escapeHtml(str) {
  return String(str || '')
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;');
}

function stopQuickPreview() {
  quickAudio.pause();
  quickAudio.currentTime = 0;
  quickPlayingId = null;
  document.querySelectorAll('.card-play-btn.playing').forEach((btn) => {
    btn.classList.remove('playing');
    btn.textContent = '▶';
  });
}

function toggleQuickPreview(item, btn) {
  stopStudioPlayback();
  if (quickPlayingId === item.id) {
    stopQuickPreview();
    return;
  }
  stopQuickPreview();
  quickPlayingId = item.id;
  btn.classList.add('playing');
  btn.textContent = '■';
  quickAudio.src = item.audioUrl;
  quickAudio.volume = 0.7;
  quickAudio.play().catch(() => {
    stopQuickPreview();
  });
}

quickAudio.addEventListener('ended', stopQuickPreview);

async function runSearch(query) {
  const q = (query || '').trim();
  if (!q) return;

  stopQuickPreview();
  activeListTab = 'results';
  tabResultsBtn.classList.add('active');
  tabFavoritesBtn.classList.remove('active');
  searchBtn.disabled = true;
  searchBtn.textContent = 'Scouring…';
  resultsTitle.textContent = `Results: "${q}"`;
  resultsMeta.textContent = 'Searching free web sources…';
  setResultsStatus('Scouring Openverse/Freesound, Internet Archive, and Wikimedia Commons…');
  resultsList.innerHTML = '';

  try {
    const { results, errors } = await scourWebSounds(q, getSelectedSources());
    currentResults = results;
    resultsMeta.textContent = `${results.length} free clip${results.length === 1 ? '' : 's'} found`;
    if (errors.length && results.length === 0) {
      setResultsStatus(`Could not reach audio sources: ${errors.join('; ')}`, true);
    } else if (errors.length) {
      setResultsStatus(`Partial results (${errors.length} source temporarily unavailable).`);
    } else {
      setResultsStatus('');
    }
    renderResults(results);
  } catch (err) {
    setResultsStatus(`Search failed: ${err.message}`, true);
    resultsMeta.textContent = 'Error';
  } finally {
    searchBtn.disabled = false;
    searchBtn.textContent = 'Scour Web';
  }
}

// --- Studio Loading & DSP ---
async function loadSoundIntoStudio(item) {
  stopQuickPreview();
  stopStudioPlayback();

  selectedSound = item;
  document.querySelectorAll('.sound-card').forEach((el) => {
    el.classList.toggle('selected', el.dataset.id === item.id);
  });

  studioEmpty.classList.add('hidden');
  studioActive.classList.remove('hidden');
  studioTitle.textContent = item.title;
  updateFavoritesUI();
  studioSourceBadge.textContent = item.sourceLabel;
  studioLicense.textContent = item.license;
  if (item.pageUrl) {
    studioSourceLink.href = item.pageUrl;
    studioSourceLink.classList.remove('hidden');
  } else {
    studioSourceLink.classList.add('hidden');
  }

  studioLoading.classList.remove('hidden');
  waveformOverlay.textContent = 'Fetching & decoding audio…';
  waveformOverlay.classList.remove('hidden');
  exportStatus.textContent = '';

  try {
    const ctx = ensureAudioContext();
    let arrayBuffer;
    if (item.file) {
      arrayBuffer = await item.file.arrayBuffer();
    } else {
      const res = await fetch(item.audioUrl);
      if (!res.ok) throw new Error(`HTTP ${res.status} fetching audio`);
      arrayBuffer = await res.arrayBuffer();
    }

    originalBuffer = await ctx.decodeAudioData(arrayBuffer);
    originalAnalysis = analyzeAudioBuffer(originalBuffer);

    // Reset sliders cleanly for the newly loaded clip
    resetSliders(false);
    renderDiagnostics(originalAnalysis);
    await recomputeProcessedBuffer();
  } catch (err) {
    waveformOverlay.textContent = `Could not decode audio: ${err.message}`;
    exportStatus.textContent = 'This source blocked direct audio decoding or uses an unsupported codec. Try another result.';
  } finally {
    studioLoading.classList.add('hidden');
  }
}

function resetSliders(triggerRecompute = true) {
  volumeSlider.value = '100';
  nrSlider.value = '0';
  deBitcrushSlider.value = '0';
  enhanceSlider.value = '0';
  safetyLimiterCheck.checked = true;
  autoTrimCheck.checked = true;
  updateSliderReadouts();
  if (triggerRecompute && originalBuffer) {
    recomputeProcessedBuffer();
  }
}

function renderDiagnostics(info) {
  diagnosticBadges.innerHTML = '';
  diagnosticActions.innerHTML = '';

  const badges = [];
  if (info.isLoud) {
    badges.push({ text: `LOUD (${info.rmsDb.toFixed(1)} dBFS RMS)`, cls: 'badge-danger' });
  } else {
    badges.push({ text: 'Balanced Volume', cls: 'badge-ok' });
  }

  if (info.isBitcrushed) {
    badges.push({ text: 'LOW-FI / BYTE-CRUSHED', cls: 'badge-purple' });
  }

  if (info.isNoisy) {
    badges.push({ text: 'BACKGROUND NOISE', cls: 'badge-warn' });
  }

  if (info.hasDeadAir) {
    const trimmedStr = info.deadAirSeconds.toFixed(2);
    badges.push({
      text: autoTrimCheck.checked
        ? `DEAD AIR TRIMMED (-${trimmedStr}s)`
        : `DEAD AIR DETECTED (${trimmedStr}s)`,
      cls: 'badge-ok',
    });
  }

  for (const b of badges) {
    const span = document.createElement('span');
    span.className = `badge ${b.cls}`;
    span.textContent = b.text;
    diagnosticBadges.appendChild(span);
  }

  // One-click smart fix presets
  if (info.isLoud) {
    const tamePct = Math.round(info.recommendedVolume * 100);
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.textContent = `Tame Loudness (${tamePct}%)`;
    btn.addEventListener('click', () => {
      volumeSlider.value = String(tamePct);
      safetyLimiterCheck.checked = true;
      updateSliderReadouts();
      scheduleDspRecompute(0);
    });
    diagnosticActions.appendChild(btn);
  }

  if (info.isBitcrushed || info.isNoisy) {
    const btn = document.createElement('button');
    btn.type = 'button';
    btn.className = 'preset-btn';
    btn.textContent = 'Auto Restore & Enhance';
    btn.addEventListener('click', () => {
      if (info.isBitcrushed) deBitcrushSlider.value = '70';
      if (info.isNoisy) nrSlider.value = '55';
      enhanceSlider.value = '45';
      updateSliderReadouts();
      scheduleDspRecompute(0);
    });
    diagnosticActions.appendChild(btn);
  }
}

function scheduleDspRecompute(delayMs = 130) {
  clearTimeout(dspDebounceTimer);
  dspDebounceTimer = setTimeout(() => {
    recomputeProcessedBuffer();
  }, delayMs);
}

async function recomputeProcessedBuffer() {
  if (!originalBuffer) return;
  const seq = ++dspJobSeq;
  const settings = getDspSettings();

  const isBypass =
    Math.abs(settings.volume - 1.0) < 0.001 &&
    settings.noiseReduction === 0 &&
    settings.deBitcrush === 0 &&
    settings.enhance === 0 &&
    !settings.safetyLimiter &&
    !settings.autoTrim;

  waveformOverlay.textContent = 'Applying DSP…';
  waveformOverlay.classList.remove('hidden');

  try {
    const nextBuf = isBypass
      ? originalBuffer
      : await processAudioBuffer(originalBuffer, settings);

    if (seq !== dspJobSeq) return; // superseded by newer slider change

    processedBuffer = nextBuf;
    processedAnalysis = analyzeAudioBuffer(processedBuffer);

    updateMetricsDisplay();
    drawWaveform();

    // If currently playing, seamlessly restart from current position with updated audio
    if (isPlaying) {
      const curPos = getCurrentPlayhead();
      startStudioPlayback(curPos);
    }
  } finally {
    if (seq === dspJobSeq) {
      waveformOverlay.classList.add('hidden');
    }
  }
}

function updateMetricsDisplay() {
  const active = abMode === 'processed' ? processedAnalysis : originalAnalysis;
  if (!active) return;

  metricPeak.textContent = `${active.peakDb.toFixed(1)} dBFS`;
  metricPeak.style.color = active.peakDb > -0.5 ? 'var(--red)' : 'var(--text)';
  metricRms.textContent = `${active.rmsDb.toFixed(1)} dBFS`;
  metricRate.textContent = `${(active.sampleRate / 1000).toFixed(1)} kHz`;
  metricArtifacts.textContent = `${(active.clipPercent + active.staircasePercent).toFixed(1)}%`;

  const buf = getActiveBuffer();
  if (buf) {
    timeReadout.textContent = `${getCurrentPlayhead().toFixed(1)}s / ${buf.duration.toFixed(1)}s`;
  }
}

function getActiveBuffer() {
  return abMode === 'processed' ? (processedBuffer || originalBuffer) : originalBuffer;
}

// --- Studio Audio Playback & Waveform ---
function getCurrentPlayhead() {
  const buf = getActiveBuffer();
  if (!buf) return 0;
  if (!isPlaying || !audioCtx) return playOffset;
  return Math.min(buf.duration, playOffset + (audioCtx.currentTime - playStartTime));
}

function stopStudioPlayback(resetOffset = false) {
  if (activeSource) {
    try {
      activeSource.onended = null;
      activeSource.stop();
    } catch (_) {}
    activeSource = null;
  }
  if (isPlaying && !resetOffset) {
    playOffset = getCurrentPlayhead();
  }
  if (resetOffset) playOffset = 0;
  isPlaying = false;
  cancelAnimationFrame(rafId);
  playBtnIcon.textContent = '▶';
  playBtnText.textContent = 'Play';
  drawWaveform();
}

function startStudioPlayback(offsetSec = 0) {
  stopQuickPreview();
  const buf = getActiveBuffer();
  if (!buf) return;

  stopStudioPlayback(false);
  const ctx = ensureAudioContext();
  const src = ctx.createBufferSource();
  src.buffer = buf;

  if (!analyserNode) {
    analyserNode = ctx.createAnalyser();
    analyserNode.fftSize = 256;
    analyserNode.smoothingTimeConstant = 0.78;
    const routedDest = audioRouter.attachContext(ctx);
    analyserNode.connect(routedDest);
  }
  src.connect(analyserNode);

  playOffset = Math.max(0, Math.min(offsetSec, buf.duration - 0.01));
  playStartTime = ctx.currentTime;
  isPlaying = true;
  activeSource = src;

  playBtnIcon.textContent = '■';
  playBtnText.textContent = 'Stop';

  src.onended = () => {
    if (activeSource === src) {
      stopStudioPlayback(true);
      updateMetricsDisplay();
    }
  };

  src.start(0, playOffset);
  tickWaveform();
}

function tickWaveform() {
  if (!isPlaying) return;
  const buf = getActiveBuffer();
  if (buf) {
    timeReadout.textContent = `${getCurrentPlayhead().toFixed(1)}s / ${buf.duration.toFixed(1)}s`;
  }
  drawWaveform();
  rafId = requestAnimationFrame(tickWaveform);
}

function drawWaveform() {
  const ctx = waveformCanvas.getContext('2d');
  const dpr = window.devicePixelRatio || 1;
  const rect = waveformCanvas.getBoundingClientRect();
  const width = Math.max(200, Math.floor(rect.width * dpr));
  const height = Math.max(80, Math.floor(rect.height * dpr));

  if (waveformCanvas.width !== width || waveformCanvas.height !== height) {
    waveformCanvas.width = width;
    waveformCanvas.height = height;
  }

  ctx.clearRect(0, 0, width, height);

  // Center line
  const midY = height / 2;
  ctx.strokeStyle = 'rgba(255,255,255,0.08)';
  ctx.lineWidth = 1 * dpr;
  ctx.beginPath();
  ctx.moveTo(0, midY);
  ctx.lineTo(width, midY);
  ctx.stroke();

  if (!originalBuffer) return;

  // Draw dual-layer Peak + RMS soundwave
  const drawBufWave = (buffer, peakColor, rmsColor) => {
    const data = buffer.getChannelData(0);
    const barW = Math.max(1, Math.floor(2 * dpr));
    const gap = Math.max(1, Math.floor(1 * dpr));
    const stride = barW + gap;
    const numBars = Math.floor(width / stride);
    const samplesPerBar = Math.max(1, Math.floor(data.length / numBars));
    const maxAmp = midY - 8 * dpr;

    for (let b = 0; b < numBars; b++) {
      let min = 1.0;
      let max = -1.0;
      let sumSq = 0;
      const start = b * samplesPerBar;
      const end = Math.min(data.length, start + samplesPerBar);
      for (let j = start; j < end; j++) {
        const v = data[j];
        if (v < min) min = v;
        if (v > max) max = v;
        sumSq += v * v;
      }
      const rms = Math.sqrt(sumSq / Math.max(1, end - start));
      const x = b * stride;

      // Outer peak envelope
      const yTop = midY - max * maxAmp;
      const yBot = midY - min * maxAmp;
      ctx.fillStyle = peakColor;
      ctx.fillRect(x, yTop, barW, Math.max(1.5 * dpr, yBot - yTop));

      // Inner RMS core
      if (rmsColor) {
        const rmsH = Math.max(1.5 * dpr, rms * maxAmp);
        ctx.fillStyle = rmsColor;
        ctx.fillRect(x, midY - rmsH, barW, rmsH * 2);
      }
    }
  };

  // Live background spectrum bars while playing
  if (isPlaying && analyserNode) {
    const freqData = new Uint8Array(analyserNode.frequencyBinCount);
    analyserNode.getByteFrequencyData(freqData);
    const binCount = 48;
    const colW = width / binCount;
    ctx.fillStyle = 'rgba(52, 211, 153, 0.14)';
    for (let i = 0; i < binCount; i++) {
      const val = freqData[i] / 255;
      const barH = val * height * 0.78;
      ctx.fillRect(i * colW, height - barH, Math.max(1, colW - 2 * dpr), barH);
    }
  }

  if (abMode === 'processed' && processedBuffer) {
    drawBufWave(processedBuffer, 'rgba(96, 165, 250, 0.42)', '#60a5fa');
  } else {
    drawBufWave(originalBuffer, 'rgba(148, 163, 184, 0.45)', '#cbd5e1');
    // Visualize trimmed dead-air regions on the Original waveform
    if (originalAnalysis?.hasDeadAir && originalAnalysis.trimBounds) {
      const { startSample, endSample } = originalAnalysis.trimBounds;
      const total = originalBuffer.length;
      const startX = (startSample / total) * width;
      const endX = (endSample / total) * width;
      ctx.fillStyle = 'rgba(248, 113, 113, 0.16)';
      if (startX > 2) ctx.fillRect(0, 0, startX, height);
      if (width - endX > 2) ctx.fillRect(endX, 0, width - endX, height);
    }
  }

  // Live oscilloscope wave line during playback
  if (isPlaying && analyserNode) {
    const timeData = new Uint8Array(analyserNode.fftSize);
    analyserNode.getByteTimeDomainData(timeData);
    ctx.strokeStyle = 'rgba(52, 211, 153, 0.85)';
    ctx.lineWidth = 1.6 * dpr;
    ctx.beginPath();
    const slice = width / timeData.length;
    for (let i = 0; i < timeData.length; i++) {
      const v = (timeData[i] - 128) / 128;
      const y = midY + v * (midY * 0.65);
      if (i === 0) ctx.moveTo(0, y);
      else ctx.lineTo(i * slice, y);
    }
    ctx.stroke();
  }

  // Playhead
  const activeBuf = getActiveBuffer();
  if (activeBuf && activeBuf.duration > 0) {
    const pct = getCurrentPlayhead() / activeBuf.duration;
    const px = Math.floor(pct * width);
    ctx.strokeStyle = '#34d399';
    ctx.lineWidth = 2 * dpr;
    ctx.beginPath();
    ctx.moveTo(px, 0);
    ctx.lineTo(px, height);
    ctx.stroke();
  }
}

// --- Export Handler ---
async function handleExport() {
  const buf = processedBuffer || originalBuffer;
  if (!buf || !selectedSound) return;

  exportBtn.disabled = true;
  exportStatus.textContent =
    selectedFormat === 'opus'
      ? `Encoding OGG/Opus (${buf.duration.toFixed(1)}s real-time capture)…`
      : `Encoding ${selectedFormat.toUpperCase()}…`;

  try {
    // Yield a frame so UI updates
    await new Promise((r) => setTimeout(r, 20));
    const bitrate = Number(bitrateSelect.value) || 192;
    const { blob, ext } = await exportAudioBuffer(buf, selectedFormat, { bitrate });

    const settings = getDspSettings();
    const volSuffix = Math.round(settings.volume * 100) !== 100 ? `-vol${Math.round(settings.volume * 100)}` : '';
    const dspSuffix =
      settings.noiseReduction > 0 || settings.deBitcrush > 0 || settings.enhance > 0
        ? '-enhanced'
        : '';
    const filename = `${sanitizeFilename(selectedSound.title)}${dspSuffix}${volSuffix}.${ext}`;

    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = filename;
    document.body.appendChild(a);
    a.click();
    a.remove();
    setTimeout(() => URL.revokeObjectURL(url), 5000);

    const sizeKb = (blob.size / 1024).toFixed(1);
    exportStatus.textContent = `Downloaded ${filename} (${sizeKb} KB)`;
  } catch (err) {
    exportStatus.textContent = `Export failed: ${err.message}`;
  } finally {
    exportBtn.disabled = false;
  }
}

// --- Local File Loading & Drag-and-Drop ---
function loadLocalFile(file) {
  if (!file) return;
  const item = {
    id: `local-${Date.now()}`,
    title: file.name.replace(/\.[^.]+$/, ''),
    audioUrl: null,
    pageUrl: null,
    file,
    source: 'local',
    sourceLabel: 'Local File',
    creator: 'Local Upload',
    license: 'User File',
    duration: null,
    durationText: `${Math.max(1, Math.round(file.size / 1024))} KB`,
    format: (file.name.split('.').pop() || 'AUDIO').toUpperCase(),
  };
  loadSoundIntoStudio(item);
}

// --- Event Listeners ---
tabResultsBtn.addEventListener('click', () => {
  activeListTab = 'results';
  tabResultsBtn.classList.add('active');
  tabFavoritesBtn.classList.remove('active');
  setResultsStatus('');
  renderActiveList();
});

tabFavoritesBtn.addEventListener('click', () => {
  activeListTab = 'favorites';
  tabFavoritesBtn.classList.add('active');
  tabResultsBtn.classList.remove('active');
  renderActiveList();
});

studioFavBtn.addEventListener('click', () => {
  if (selectedSound) toggleFavorite(selectedSound);
});

searchForm.addEventListener('submit', (e) => {
  e.preventDefault();
  runSearch(searchInput.value);
});

quickChips.forEach((chip) => {
  chip.addEventListener('click', () => {
    searchInput.value = chip.dataset.query;
    runSearch(chip.dataset.query);
  });
});

localFileInput.addEventListener('change', (e) => {
  const file = e.target.files?.[0];
  if (file) loadLocalFile(file);
  localFileInput.value = '';
});

['dragenter', 'dragover'].forEach((evt) => {
  studioPane.addEventListener(evt, (e) => {
    e.preventDefault();
    studioPane.classList.add('drag-over');
  });
});

['dragleave', 'drop'].forEach((evt) => {
  studioPane.addEventListener(evt, (e) => {
    e.preventDefault();
    studioPane.classList.remove('drag-over');
  });
});

studioPane.addEventListener('drop', (e) => {
  const file = e.dataTransfer?.files?.[0];
  if (file) loadLocalFile(file);
});

playToggleBtn.addEventListener('click', () => {
  if (isPlaying) {
    stopStudioPlayback(false);
  } else {
    const buf = getActiveBuffer();
    const startAt = buf && playOffset >= buf.duration - 0.05 ? 0 : playOffset;
    startStudioPlayback(startAt);
  }
});

waveformCanvas.addEventListener('click', (e) => {
  const buf = getActiveBuffer();
  if (!buf) return;
  const rect = waveformCanvas.getBoundingClientRect();
  const pct = Math.max(0, Math.min(1, (e.clientX - rect.left) / rect.width));
  startStudioPlayback(pct * buf.duration);
});

abProcessedBtn.addEventListener('click', () => {
  if (abMode === 'processed') return;
  abMode = 'processed';
  abProcessedBtn.classList.add('active');
  abOriginalBtn.classList.remove('active');
  updateMetricsDisplay();
  drawWaveform();
  if (isPlaying) startStudioPlayback(getCurrentPlayhead());
});

abOriginalBtn.addEventListener('click', () => {
  if (abMode === 'original') return;
  abMode = 'original';
  abOriginalBtn.classList.add('active');
  abProcessedBtn.classList.remove('active');
  updateMetricsDisplay();
  drawWaveform();
  if (isPlaying) startStudioPlayback(getCurrentPlayhead());
});

[volumeSlider, nrSlider, deBitcrushSlider, enhanceSlider].forEach((slider) => {
  slider.addEventListener('input', () => {
    updateSliderReadouts();
    scheduleDspRecompute(140);
  });
});

safetyLimiterCheck.addEventListener('change', () => {
  scheduleDspRecompute(40);
});

autoTrimCheck.addEventListener('change', () => {
  if (originalAnalysis) renderDiagnostics(originalAnalysis);
  scheduleDspRecompute(40);
});

volumeMiniBtns.forEach((btn) => {
  btn.addEventListener('click', () => {
    volumeSlider.value = btn.dataset.vol;
    updateSliderReadouts();
    scheduleDspRecompute(40);
  });
});

resetDspBtn.addEventListener('click', () => resetSliders(true));

formatPills.forEach((pill) => {
  pill.addEventListener('click', () => {
    selectedFormat = pill.dataset.format;
    formatPills.forEach((p) => p.classList.toggle('active', p === pill));
    bitrateSelect.classList.toggle('hidden', selectedFormat !== 'mp3');
    const labelMap = {
      mp3: 'MP3',
      wav: 'WAV',
      flac: 'FLAC',
      opus: 'OGG / Opus',
      aiff: 'AIFF',
    };
    exportBtnText.textContent = `Download Processed ${labelMap[selectedFormat] || 'Audio'}`;
  });
});

// --- Audio Output Device Routing ---
async function populateOutputDevices(unlockLabels = false) {
  try {
    const { devices, supported, labelsUnlocked } = await audioRouter.listOutputDevices(unlockLabels);
    outputDeviceSelect.innerHTML = '';

    const defaultOpt = document.createElement('option');
    defaultOpt.value = '';
    defaultOpt.textContent = 'System Default Output';
    outputDeviceSelect.appendChild(defaultOpt);

    if (!supported) {
      outputDeviceSelect.disabled = true;
      routingStatus.textContent = 'Output switching requires Chromium/Edge/Firefox';
      return;
    }

    outputDeviceSelect.disabled = false;
    devices.forEach((dev, idx) => {
      if (dev.deviceId === 'default') return;
      const opt = document.createElement('option');
      opt.value = dev.deviceId;
      opt.textContent = dev.label || `Audio Output ${idx + 1} (click Unlock Devices)`;
      if (dev.deviceId === audioRouter.selectedSinkId) opt.selected = true;
      outputDeviceSelect.appendChild(opt);
    });

    if (audioRouter.selectedSinkId && !devices.some((d) => d.deviceId === audioRouter.selectedSinkId)) {
      outputDeviceSelect.value = '';
    }

    routingStatus.textContent = labelsUnlocked
      ? `${devices.length} output device${devices.length === 1 ? '' : 's'} ready`
      : 'Click "Unlock / Refresh Devices" to show device names';
  } catch (err) {
    routingStatus.textContent = `Device lookup failed: ${err.message}`;
  }
}

outputDeviceSelect.addEventListener('change', async () => {
  try {
    const ctx = ensureAudioContext();
    audioRouter.attachContext(ctx);
    await audioRouter.setOutputDevice(outputDeviceSelect.value, quickAudio);
    const label = outputDeviceSelect.options[outputDeviceSelect.selectedIndex]?.textContent || 'Default';
    routingStatus.textContent = `Routed to: ${label}`;
  } catch (err) {
    routingStatus.textContent = `Could not switch output: ${err.message}`;
  }
});

refreshDevicesBtn.addEventListener('click', () => populateOutputDevices(true));

micPassthroughCheck.addEventListener('change', async () => {
  try {
    const ctx = ensureAudioContext();
    if (micPassthroughCheck.checked) {
      await audioRouter.setMicPassthrough(true, ctx, 1.0);
      routingStatus.textContent = 'Live Mic + Soundboard mixing active';
      populateOutputDevices(false);
    } else {
      audioRouter.stopMicPassthrough();
      routingStatus.textContent = 'Mic passthrough stopped';
    }
  } catch (err) {
    micPassthroughCheck.checked = false;
    routingStatus.textContent = `Mic error: ${err.message}`;
  }
});

if (navigator.mediaDevices && navigator.mediaDevices.addEventListener) {
  navigator.mediaDevices.addEventListener('devicechange', () => populateOutputDevices(false));
}

exportBtn.addEventListener('click', handleExport);
window.addEventListener('resize', drawWaveform);

// --- Initial Boot ---
updateFavoritesUI();
updateSliderReadouts();
populateOutputDevices(false);
runSearch('airhorn');
