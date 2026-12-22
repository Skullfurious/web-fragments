/**
 * Multi-source CORS-friendly web scourer for free soundboard audio.
 * Sources:
 *  - Openverse (indexes Freesound, Wikimedia, Jamendo — direct MP3s & CC licenses)
 *  - Internet Archive (public domain & CC audio collections — direct MP3s)
 *  - Wikimedia Commons (free sound effects & audio clips)
 */

const searchCache = new Map();

function formatDuration(seconds) {
  if (!Number.isFinite(seconds) || seconds <= 0) return '--:--';
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  const tenths = Math.floor((seconds % 1) * 10);
  if (mins > 0) {
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  }
  return `${secs}.${tenths}s`;
}

function cleanTitle(raw) {
  if (!raw) return 'Untitled Sound';
  return raw
    .replace(/^File:/i, '')
    .replace(/\.(mp3|wav|ogg|flac|oga|m4a|opus)$/i, '')
    .replace(/[_]+/g, ' ')
    .replace(/\s+/g, ' ')
    .trim();
}

function sanitizeFilename(title) {
  return (title || 'soundboard-clip')
    .toLowerCase()
    .replace(/[^a-z0-9\-_ ]+/g, '')
    .trim()
    .replace(/\s+/g, '-')
    .slice(0, 64) || 'soundboard-clip';
}

async function scourOpenverse(query, limit = 16) {
  const params = new URLSearchParams({
    q: query,
    page_size: String(limit),
    filter_dead: 'true',
  });
  const url = `https://api.openverse.org/v1/audio/?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Openverse HTTP ${res.status}`);
  const data = await res.json();

  return (data.results || [])
    .filter((item) => item && item.url)
    .map((item) => {
      const durationSec = item.duration ? item.duration / 1000 : null;
      const sourceLabel = item.source === 'freesound' ? 'Freesound' : (item.source || 'Openverse');
      return {
        id: `ov-${item.id}`,
        title: cleanTitle(item.title),
        audioUrl: item.url,
        pageUrl: item.foreign_landing_url || item.url,
        source: 'openverse',
        sourceLabel,
        creator: item.creator || 'Unknown',
        license: item.license ? `CC ${item.license.toUpperCase()}` : 'Free',
        duration: durationSec,
        durationText: formatDuration(durationSec),
        format: (item.filetype || 'mp3').toUpperCase(),
        tags: (item.tags || []).slice(0, 4).map((t) => (typeof t === 'string' ? t : t.name)).filter(Boolean),
      };
    });
}

async function scourInternetArchive(query, limit = 8) {
  const q = `mediatype:audio AND (${query.trim()})`;
  const params = new URLSearchParams({
    q,
    'fl[]': 'identifier,title,creator,downloads',
    'sort[]': 'downloads desc',
    rows: String(limit),
    page: '1',
    output: 'json',
  });
  const searchUrl = `https://archive.org/advancedsearch.php?${params.toString()}`;
  const res = await fetch(searchUrl);
  if (!res.ok) throw new Error(`Archive.org HTTP ${res.status}`);
  const data = await res.json();
  const docs = data?.response?.docs || [];

  const resolved = await Promise.allSettled(
    docs.slice(0, 6).map(async (doc) => {
      const metaRes = await fetch(`https://archive.org/metadata/${encodeURIComponent(doc.identifier)}`);
      if (!metaRes.ok) return null;
      const meta = await metaRes.json();
      const files = meta?.files || [];
      // Prefer reasonably sized MP3s (< 15MB) for fast soundboard loading
      const mp3 = files.find(
        (f) =>
          f.name &&
          /\.mp3$/i.test(f.name) &&
          (!f.size || Number(f.size) < 15 * 1024 * 1024)
      ) || files.find((f) => f.name && /\.(ogg|wav)$/i.test(f.name) && (!f.size || Number(f.size) < 15 * 1024 * 1024));

      if (!mp3) return null;

      const ext = mp3.name.split('.').pop().toUpperCase();
      const dur = mp3.length ? parseFloat(mp3.length) : null;
      const encodedName = mp3.name
        .split('/')
        .map((seg) => encodeURIComponent(seg))
        .join('/');

      return {
        id: `ia-${doc.identifier}-${mp3.name}`,
        title: cleanTitle(doc.title || mp3.name),
        audioUrl: `https://archive.org/download/${encodeURIComponent(doc.identifier)}/${encodedName}`,
        pageUrl: `https://archive.org/details/${encodeURIComponent(doc.identifier)}`,
        source: 'archive',
        sourceLabel: 'Internet Archive',
        creator: Array.isArray(doc.creator) ? doc.creator[0] : (doc.creator || 'Public Archive'),
        license: 'Public / CC',
        duration: Number.isFinite(dur) ? dur : null,
        durationText: formatDuration(dur),
        format: ext,
        tags: ['Archive', ext],
      };
    })
  );

  return resolved
    .filter((r) => r.status === 'fulfilled' && r.value)
    .map((r) => r.value);
}

async function scourWikimedia(query, limit = 10) {
  const params = new URLSearchParams({
    action: 'query',
    origin: '*',
    format: 'json',
    generator: 'search',
    gsrnamespace: '6',
    gsrsearch: `filetype:audio ${query}`,
    gsrlimit: String(limit),
    prop: 'imageinfo',
    iiprop: 'url|size|mime|extmetadata',
  });
  const url = `https://commons.wikimedia.org/w/api.php?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Wikimedia HTTP ${res.status}`);
  const data = await res.json();
  const pages = Object.values(data?.query?.pages || {});

  return pages
    .map((page) => {
      const info = page.imageinfo?.[0];
      if (!info || !info.url) return null;
      const ext = info.url.split('.').pop().split('?')[0].toUpperCase();
      const licenseShort = info.extmetadata?.LicenseShortName?.value || 'Wikimedia Free';
      const artistHtml = info.extmetadata?.Artist?.value || 'Wikimedia Contributor';
      const artistText = artistHtml.replace(/<[^>]+>/g, '').trim().slice(0, 40) || 'Wikimedia';

      return {
        id: `wm-${page.pageid}`,
        title: cleanTitle(page.title),
        audioUrl: info.url,
        pageUrl: info.descriptionurl || info.url,
        source: 'wikimedia',
        sourceLabel: 'Wikimedia',
        creator: artistText,
        license: licenseShort,
        duration: null,
        durationText: info.size ? `${Math.max(1, Math.round(info.size / 1024))} KB` : '--:--',
        format: ext.length <= 4 ? ext : 'AUDIO',
        tags: ['Wikimedia', ext.length <= 4 ? ext : 'Audio'],
      };
    })
    .filter(Boolean);
}

async function scourVoicemodTuna(query, limit = 16) {
  const params = new URLSearchParams({
    search: query,
    page: '1',
    size: String(limit),
  });
  const url = `https://tuna-api.voicemod.net/v1/sounds/search?${params.toString()}`;
  const res = await fetch(url);
  if (!res.ok) throw new Error(`Voicemod Tuna HTTP ${res.status}`);
  const data = await res.json();

  return (data.items || [])
    .filter((item) => item && (item.path || item.oggPath) && !item.dmca)
    .map((item) => {
      const audioUrl = item.path || item.oggPath;
      const ext = /\.ogg(\?|$)/i.test(audioUrl) ? 'OGG' : 'MP3';
      const durMs = item.properties?.duration || item.duration || null;
      const durSec = durMs ? (durMs > 1000 ? durMs / 1000 : durMs) : null;
      return {
        id: `tuna-${item.id}`,
        title: cleanTitle(item.title),
        audioUrl,
        pageUrl: item.permalink ? `https://tuna.voicemod.net/sound/${item.permalink}` : 'https://tuna.voicemod.net/',
        source: 'tuna',
        sourceLabel: 'Voicemod Tuna',
        creator: item.owner?.name || 'Tuna Community',
        license: 'Community Soundboard',
        duration: durSec,
        durationText: formatDuration(durSec),
        format: ext,
        tags: (item.tags || []).slice(0, 4),
      };
    });
}

async function scourBBCSfx(query, limit = 10) {
  const res = await fetch('https://sound-effects-api.bbcrewind.co.uk/api/sfx/search', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      criteria: {
        from: 0,
        size: limit,
        query,
      },
    }),
  });
  if (!res.ok) throw new Error(`BBC SFX HTTP ${res.status}`);
  const data = await res.json();

  return (data.results || [])
    .filter((item) => item && item.id)
    .map((item) => {
      const durSec = item.duration ? item.duration / 1000 : null;
      const desc = item.description || `BBC SFX ${item.id}`;
      const shortTitle = desc.length > 72 ? desc.slice(0, 69).trim() + '…' : desc;
      return {
        id: `bbc-${item.id}`,
        title: cleanTitle(shortTitle),
        audioUrl: `https://sound-effects-media.bbcrewind.co.uk/mp3/${item.id}.mp3`,
        pageUrl: `https://sound-effects.bbcrewind.co.uk/search?q=${encodeURIComponent(item.id)}`,
        source: 'bbc',
        sourceLabel: 'BBC Sound Effects',
        creator: 'BBC Archive',
        license: 'BBC RemArc (Personal/Ed)',
        duration: durSec,
        durationText: formatDuration(durSec),
        format: 'MP3',
        tags: (item.categories || []).slice(0, 3).map((c) => c.className).filter(Boolean),
      };
    });
}

export async function scourWebSounds(
  query,
  selectedSources = ['tuna', 'openverse', 'bbc', 'archive', 'wikimedia']
) {
  const trimmed = (query || '').trim() || 'sound effect';
  const cacheKey = `${trimmed.toLowerCase()}::${[...selectedSources].sort().join(',')}`;
  if (searchCache.has(cacheKey)) {
    return searchCache.get(cacheKey);
  }

  const tasks = [];
  if (selectedSources.includes('tuna')) {
    tasks.push(scourVoicemodTuna(trimmed, 16).then((items) => ({ source: 'tuna', items })));
  }
  if (selectedSources.includes('openverse')) {
    tasks.push(scourOpenverse(trimmed, 16).then((items) => ({ source: 'openverse', items })));
  }
  if (selectedSources.includes('bbc')) {
    tasks.push(scourBBCSfx(trimmed, 10).then((items) => ({ source: 'bbc', items })));
  }
  if (selectedSources.includes('archive')) {
    tasks.push(scourInternetArchive(trimmed, 8).then((items) => ({ source: 'archive', items })));
  }
  if (selectedSources.includes('wikimedia')) {
    tasks.push(scourWikimedia(trimmed, 8).then((items) => ({ source: 'wikimedia', items })));
  }

  const settled = await Promise.allSettled(tasks);
  const allItems = [];
  const errors = [];

  for (const result of settled) {
    if (result.status === 'fulfilled') {
      allItems.push(...result.value.items);
    } else {
      errors.push(result.reason?.message || 'Source request failed');
    }
  }

  // Deduplicate by audioUrl
  const seen = new Set();
  const deduped = [];
  for (const item of allItems) {
    if (!seen.has(item.audioUrl)) {
      seen.add(item.audioUrl);
      deduped.push(item);
    }
  }

  // Sort: prefer shorter soundboard-friendly clips (< 20s) and MP3s first
  deduped.sort((a, b) => {
    const aMp3 = a.format === 'MP3' ? 0 : 1;
    const bMp3 = b.format === 'MP3' ? 0 : 1;
    if (aMp3 !== bMp3) return aMp3 - bMp3;
    const aShort = a.duration && a.duration <= 15 ? 0 : 1;
    const bShort = b.duration && b.duration <= 15 ? 0 : 1;
    return aShort - bShort;
  });

  const payload = { results: deduped, errors };
  if (deduped.length > 0) {
    searchCache.set(cacheKey, payload);
  }
  return payload;
}

export { formatDuration, sanitizeFilename };
