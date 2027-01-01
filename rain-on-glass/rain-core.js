/**
 * Rain on Glass: droplet sprite generation and file encoding.
 *
 * Pure functions with no DOM or Node dependency, shared by the page and by
 * export.js. All randomness comes from a seeded generator, so the same
 * settings give the same files.
 *
 * How a drop is made: an outline is described as a smooth union of circles with
 * a little noise. A Poisson equation is solved inside it, whose square root is
 * the height of a liquid cap with that outline (an exact half-ellipsoid for a
 * circle). Its normals drive the refracted scene, the rim and the highlight, so
 * all three follow the shape.
 */

const TAU = Math.PI * 2;
const clamp = (v, lo, hi) => (v < lo ? lo : v > hi ? hi : v);
const mix = (a, b, t) => a + (b - a) * t;

/** Hermite step from 0 at a to 1 at b. */
function smooth(a, b, v) {
  const t = clamp((v - a) / (b - a), 0, 1);
  return t * t * (3 - 2 * t);
}

/* ---------- settings ---------- */

/** Every numeric setting: [minimum, maximum, step, default]. */
export const RANGES = {
  sizeMin: [4, 32, 1, 8],
  sizeMax: [12, 64, 1, 34],
  roundness: [0, 100, 1, 52],
  irregularity: [0, 100, 1, 45],
  rim: [0, 100, 1, 62],
  highlight: [0, 100, 1, 75],
  highlightAngle: [0, 359, 1, 315],
  blur: [0, 100, 1, 18],
  refraction: [0, 100, 1, 70],
  body: [10, 100, 1, 62],
  fog: [0, 100, 1, 45],
  rain: [0, 100, 1, 50],
  seed: [0, 999999, 1, 2026],
};

export const TONES = ["day", "overcast", "night"];

export const DEFAULTS = Object.freeze({
  ...Object.fromEntries(Object.entries(RANGES).map(([k, r]) => [k, r[3]])),
  tone: "overcast",
});

/** Returns complete, in-range settings from any object; unknown keys are dropped. */
export function cleanSettings(raw) {
  const src = raw && typeof raw === "object" ? raw : {};
  const out = {};
  for (const [key, [lo, hi, step, def]] of Object.entries(RANGES)) {
    const given = src[key];
    const n = typeof given === "number" || (typeof given === "string" && given.trim()) ? Number(given) : NaN;
    out[key] = Number.isFinite(n) ? clamp(Math.round(n / step) * step, lo, hi) : def;
  }
  if (out.sizeMax < out.sizeMin) out.sizeMax = out.sizeMin;
  out.tone = TONES.includes(src.tone) ? src.tone : DEFAULTS.tone;
  return out;
}

/* ---------- random numbers ---------- */

/** Seeded generator (mulberry32) returning numbers in [0, 1). */
export function makeRng(seed) {
  let a = seed >>> 0;
  return () => {
    a = (a + 0x6d2b79f5) >>> 0;
    let t = a;
    t = Math.imul(t ^ (t >>> 15), t | 1);
    t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

/** An independent generator for one sheet, so that sheets do not affect each other. */
const streamRng = (seed, stream) => makeRng(Math.imul(seed + 1, 2654435761) ^ Math.imul(stream + 1, 40503));
const between = (rng, lo, hi) => lo + (hi - lo) * rng();

/* ---------- the scene seen through a drop ---------- */

const PALETTES = {
  day: { top: [138, 168, 204], low: [240, 244, 247], ground: [58, 66, 58], near: [104, 106, 96] },
  overcast: { top: [158, 167, 176], low: [232, 237, 241], ground: [40, 45, 49], near: [82, 87, 90] },
  night: { top: [16, 22, 36], low: [66, 78, 104], ground: [7, 9, 13], near: [26, 29, 37] },
};

/** Out-of-focus lights for the night scene: x, y, radius, colour. */
const LIGHTS = [
  [-0.95, 0.06, 0.1, [255, 196, 120]], [-0.62, -0.1, 0.07, [190, 214, 255]],
  [-0.3, 0.1, 0.12, [255, 214, 150]], [0.02, -0.03, 0.08, [255, 168, 120]],
  [0.33, 0.12, 0.1, [214, 228, 255]], [0.61, -0.08, 0.08, [255, 206, 140]],
  [0.9, 0.05, 0.11, [255, 226, 180]],
];

/**
 * Colour of the soft generic landscape at x (any), y (-1 top, 1 bottom).
 * blur is 0 to 1. Writes r, g, b (0 to 255) to out.
 */
export function sampleScene(x, y, tone, blur, out) {
  const p = PALETTES[tone];
  const soft = 0.1 + blur * 0.6;
  const detail = 1 - blur * 0.75;
  const ridge = 0.06 + detail * (0.09 * Math.sin(x * 4.1 + 0.6) + 0.035 * Math.sin(x * 9.7 + 2.1));
  const ground = smooth(ridge - soft, ridge + soft, y);
  const sky = smooth(-1.1, 0.1, y);
  const near = smooth(0.25, 1.1, y);
  const cloud = tone === "night" ? 0 : 9 * detail * Math.sin(x * 3.1 + y * 5.3 + 1) * (1 - ground);
  for (let c = 0; c < 3; c++) {
    out[c] = mix(mix(p.top[c], p.low[c], sky) + cloud, mix(p.ground[c], p.near[c], near), ground);
  }
  if (tone === "night") {
    for (const [lx, ly, r, colour] of LIGHTS) {
      const wide = r * (0.75 + blur * 1.2);
      const dx = x - lx, dy = y - ly;
      const power = Math.exp(-(dx * dx + dy * dy) / (wide * wide)) * (1 - blur * 0.35);
      for (let c = 0; c < 3; c++) out[c] = mix(out[c], colour[c], power);
    }
  }
  return out;
}

/* ---------- drop outlines ---------- */

/** Smooth minimum: joins two distances with a fillet of size k. */
function smin(a, b, k) {
  const h = clamp(0.5 + (0.5 * (b - a)) / k, 0, 1);
  return mix(b, a, h) - k * h * (1 - h);
}

const NOISE_STEPS = 720;

/** Random outline noise as a table over the angle: low harmonics only, so the edge stays liquid. */
function makeNoise(rng, amount) {
  const table = new Float32Array(NOISE_STEPS);
  for (let n = 2; n <= 7; n++) {
    const size = (amount * between(rng, 0.3, 1)) / Math.pow(n, 1.25), phase = rng() * TAU;
    for (let i = 0; i < NOISE_STEPS; i++) table[i] += size * Math.cos((n * i * TAU) / NOISE_STEPS + phase);
  }
  return table;
}

/**
 * Outline of a resting bead. big is 0 (smallest in the size range) to 1:
 * surface tension keeps small drops round, and large ones sag and merge.
 */
function beadShape(rng, s, big) {
  const loose = 1 - s.roundness / 100;
  const rough = s.irregularity / 100;
  const scale = 0.4 + 0.6 * big;
  const circles = [[0, 0, 1]];
  // A fuller underside, slightly to one side.
  const sag = loose * scale * between(rng, 0.1, 0.55);
  circles.push([between(rng, -0.25, 0.25) * loose, sag, 1 + sag * 0.1]);
  // Neighbours that have run together: overlapping well, so there is no thin neck.
  if (rng() < loose * (0.3 + big * 1.2)) {
    const count = rng() < 0.45 * big ? 2 : 1;
    for (let i = 0; i < count; i++) {
      const a = rng() * TAU, r = between(rng, 0.6, 0.86), d = between(rng, 0.55, 0.95);
      circles.push([Math.cos(a) * d, Math.sin(a) * d * 0.8, r]);
    }
  }
  const stretch = 1 + between(rng, -0.3, 0.3) * loose * scale;
  return { circles, k: 0.5, stretch, noise: makeNoise(rng, 0.14 * rough * scale) };
}

/** Outline of a heavy drop: a little taller than wide, full at the bottom, blunt at the top. */
function sliderShape(rng, s) {
  const loose = 1 - s.roundness / 100;
  const rough = s.irregularity / 100;
  const lean = between(rng, -0.14, 0.14), rise = between(rng, 0.66, 0.98);
  const circles = [
    [0, 0, 1],
    [lean * 0.5, -rise * 0.5, between(rng, 0.9, 0.96)],
    [lean, -rise, between(rng, 0.76, 0.86)],
  ];
  if (rng() < 0.3 + loose * 0.6) {
    const side = rng() < 0.5 ? -1 : 1;
    circles.push([side * between(rng, 0.3, 0.5), between(rng, -0.6, 0.2), between(rng, 0.62, 0.78)]);
  }
  return { circles, k: 0.4, stretch: 1, noise: makeNoise(rng, 0.15 * rough) };
}

/** Distance-like value at a point: negative inside the drop. */
function outline(shape, x, y) {
  const ex = x / shape.stretch;
  let d = Infinity;
  for (const [cx, cy, r] of shape.circles) {
    const ox = ex - cx, oy = y - cy, v = Math.sqrt(ox * ox + oy * oy) - r;
    d = d === Infinity ? v : smin(d, v, shape.k);
  }
  if (d > 0.5 || d < -0.5) return d;                        // too far from the edge for the noise to matter
  const turn = (Math.atan2(y, ex) / TAU + 1) * NOISE_STEPS, i = Math.floor(turn);
  return d + mix(shape.noise[i % NOISE_STEPS], shape.noise[(i + 1) % NOISE_STEPS], turn - i);
}

/** Bounding box of an outline, in shape units; worked out once for each shape. */
function bounds(shape) {
  if (shape.box) return shape.box;
  let x0 = 9, y0 = 9, x1 = -9, y1 = -9;
  for (let y = -2.6; y <= 2.6; y += 0.05) {
    for (let x = -2.6; x <= 2.6; x += 0.05) {
      if (outline(shape, x, y) < 0) {
        x0 = Math.min(x0, x); x1 = Math.max(x1, x);
        y0 = Math.min(y0, y); y1 = Math.max(y1, y);
      }
    }
  }
  return (shape.box = { x0: x0 - 0.03, y0: y0 - 0.03, x1: x1 + 0.03, y1: y1 + 0.03 });
}

/* ---------- drawing ---------- */

/** A premultiplied floating-point image; colour and alpha run from 0 to 1. */
function makeSheet(w, h) {
  return { w, h, data: new Float32Array(w * h * 4) };
}

/** Draws one premultiplied pixel over the sheet. */
function over(sheet, x, y, r, g, b, a) {
  if (x < 0 || y < 0 || x >= sheet.w || y >= sheet.h) return;
  const i = (y * sheet.w + x) * 4, d = sheet.data, keep = 1 - a;
  d[i] = r + d[i] * keep;
  d[i + 1] = g + d[i + 1] * keep;
  d[i + 2] = b + d[i + 2] * keep;
  d[i + 3] = a + d[i + 3] * keep;
}

/**
 * Solves for the liquid surface inside an n x n mask. Returns u, whose square
 * root is the height; for a circle u is R^2 - r^2. weight pulls the volume
 * towards the bottom. A half-size solution is the starting point, so few passes
 * of over-relaxation are needed at full size.
 */
function solveSurface(mask, n, weight) {
  const u = new Float32Array(n * n), coarse = n >= 40 && n % 2 === 0;
  if (coarse) {
    const m = n / 2, small = new Uint8Array(m * m);
    for (let y = 0; y < m; y++) for (let x = 0; x < m; x++) small[y * m + x] = mask[(y * 2 + 1) * n + x * 2 + 1];
    const start = solveSurface(small, m, weight);
    for (let y = 0; y < n; y++) for (let x = 0; x < n; x++) {
      if (mask[y * n + x]) u[y * n + x] = 4 * start[(y >> 1) * m + (x >> 1)];
    }
  }
  const omega = 2 / (1 + Math.sin(Math.PI / n)), passes = Math.ceil(n * (coarse ? 0.3 : 1.2)) + 8;
  const inside = [];
  for (let i = 0; i < n * n; i++) if (mask[i]) inside.push(i);
  const cells = Int32Array.from(inside);
  const source = Float32Array.from({ length: n }, (_, y) => 4 * (1 + weight * ((2 * y) / n - 1)));
  for (let pass = 0; pass < passes; pass++) {
    for (let k = 0; k < cells.length; k++) {
      const i = cells[k];
      u[i] += omega * ((u[i - 1] + u[i + 1] + u[i - n] + u[i + n] + source[(i / n) | 0]) / 4 - u[i]);
    }
  }
  return u;
}

/**
 * Draws a drop whose outline fits a width x height box centred on (cx, cy), in
 * sheet pixels. The aspect ratio of the outline is kept. strength fades the whole drop.
 */
function drawDrop(sheet, s, shape, cx, cy, width, height, rng, strength = 1) {
  const box = bounds(shape);
  const bw = box.x1 - box.x0, bh = box.y1 - box.y0;
  const scale = Math.min(width / bw, height / bh);          // sheet pixels per shape unit
  const midX = (box.x0 + box.x1) / 2, midY = (box.y0 + box.y1) / 2;
  const large = Math.max(bw, bh) * scale;
  const ss = large > 24 ? 3 : 6;                            // samples per pixel, each way
  const size = (Math.ceil(large / 4) + 2) * 4;              // a multiple of 4, for solveSurface
  const n = size * ss;
  const left = Math.floor(cx - size / 2), top = Math.floor(cy - size / 2);

  const mask = new Uint8Array(n * n);
  for (let y = 0; y < n; y++) {
    const sy = (top + (y + 0.5) / ss - cy) / scale + midY;
    for (let x = 0; x < n; x++) {
      const sx = (left + (x + 0.5) / ss - cx) / scale + midX;
      if (outline(shape, sx, sy) < 0) mask[y * n + x] = 1;
    }
  }
  const u = solveSurface(mask, n, 0.35);

  const tall = 0.62;                                        // height of the cap against a half sphere
  const rim = s.rim / 100, shine = s.highlight / 100, body = s.body / 100, blur = s.blur / 100;
  const bend = 0.25 + (s.refraction / 100) * 1.15;
  const shiftX = between(rng, -0.35, 0.35), shiftY = between(rng, -0.07, 0.07);
  const angle = (s.highlightAngle - 90) * (Math.PI / 180);
  const lx = Math.cos(angle), ly = Math.sin(angle);
  const colour = [0, 0, 0];
  const sum = new Float32Array(4);

  for (let py = 0; py < size; py++) {
    for (let px = 0; px < size; px++) {
      sum.fill(0);
      for (let j = 0; j < ss; j++) {
        for (let i = 0; i < ss; i++) {
          const x = px * ss + i, y = py * ss + j, at = y * n + x;
          if (!mask[at]) continue;
          // Surface normal, as the sideways part only. It reaches length 1 at the edge.
          // The wide (Sobel) difference evens out the steps of the mask.
          const ul = u[at - n - 1], ur = u[at - n + 1], dl = u[at + n - 1], dr = u[at + n + 1];
          const gx = (ul + 2 * u[at - 1] + dl - ur - 2 * u[at + 1] - dr) / 8;
          const gy = (ul + 2 * u[at - n] + ur - dl - 2 * u[at + n] - dr) / 8;
          const len = Math.sqrt(4 * u[at] + tall * tall * (gx * gx + gy * gy)) || 1;
          const nx = (tall * gx) / len, ny = (tall * gy) / len;
          const steep = Math.hypot(nx, ny);

          // The scene is upside down and squeezed towards the edge, as in a strong lens.
          const squeeze = bend * (1 + 0.6 * steep * steep);
          sampleScene(-nx * squeeze + shiftX, -ny * squeeze + shiftY, s.tone, blur, colour);
          const grey = colour[0] * 0.3 + colour[1] * 0.59 + colour[2] * 0.11;
          let r = mix(grey, colour[0], 0.6) / 255, g = mix(grey, colour[1], 0.6) / 255, b = mix(grey, colour[2], 0.6) / 255;
          // Least opaque in the middle, where a real drop shows mostly what is behind it.
          let a = body * mix(0.42, 1, smooth(0.1, 0.72, steep));

          // Rim: light leaves sideways, so it goes dark, less so on the side away from the light.
          const facing = steep > 0 ? (nx * lx + ny * ly) / steep : 0;
          const dark = rim * smooth(0.6, 0.96, steep) * (0.68 + 0.32 * facing);
          r = mix(r, 0.05, dark); g = mix(g, 0.058, dark); b = mix(b, 0.066, dark);
          a = Math.max(a, mix(a, 0.94, dark));

          // Light gathered on the far side of the drop, just inside the rim.
          const gather = shine * 0.85 * smooth(0, 0.95, -facing) * Math.exp(-Math.pow((steep - 0.6) / 0.16, 2));
          // Mirror-like highlight on the near side.
          const hx = nx - lx * 0.46, hy = ny - ly * 0.46;
          const along = hx * -ly + hy * lx, across = hx * lx + hy * ly;
          const spot = shine * clamp(2.2 * Math.exp(-(along * along) / 0.026 - (across * across) / 0.011), 0, 1);
          const light = 1 - (1 - gather) * (1 - spot);
          r = mix(r, 0.97, light); g = mix(g, 0.985, light); b = mix(b, 1, light);
          a = mix(a, 1, light * 0.92);

          sum[0] += r * a; sum[1] += g * a; sum[2] += b * a; sum[3] += a;
        }
      }
      const k = strength / (ss * ss);
      if (sum[3] > 0) over(sheet, left + px, top + py, sum[0] * k, sum[1] * k, sum[2] * k, sum[3] * k);
    }
  }
}

/** Draws a small soft dot, used for splash crowns and rings. */
function stamp(sheet, cx, cy, radius, grey, alpha) {
  const reach = Math.ceil(radius * 2.5);
  for (let y = Math.floor(cy - reach); y <= cy + reach; y++) {
    for (let x = Math.floor(cx - reach); x <= cx + reach; x++) {
      const dx = x + 0.5 - cx, dy = y + 0.5 - cy;
      const a = alpha * Math.exp(-(dx * dx + dy * dy) / (radius * radius));
      if (a > 0.004) over(sheet, x, y, grey * a, grey * a, Math.min(1, grey * 1.02) * a, a);
    }
  }
}

/* ---------- sheets ---------- */

/** Averages a sheet down to half size. */
function halve(sheet) {
  const out = makeSheet(sheet.w / 2, sheet.h / 2);
  for (let y = 0; y < out.h; y++) {
    for (let x = 0; x < out.w; x++) {
      for (let c = 0; c < 4; c++) {
        const i = (y * 2 * sheet.w + x * 2) * 4 + c, d = sheet.data;
        out.data[(y * out.w + x) * 4 + c] = (d[i] + d[i + 4] + d[i + sheet.w * 4] + d[i + sheet.w * 4 + 4]) / 4;
      }
    }
  }
  return out;
}

/** 32 resting beads, ordered from the smallest and roundest to the largest. */
function makeBeads(s) {
  const rng = streamRng(s.seed, 1), sheet = makeSheet(512, 256);
  for (let i = 0; i < 32; i++) {
    const shape = beadShape(rng, s, i / 31);
    drawDrop(sheet, s, shape, (i % 8) * 64 + 32, Math.floor(i / 8) * 64 + 32, 52, 52, rng);
  }
  return sheet;
}

/** 8 heavy drops. */
function makeSliders(s) {
  const rng = streamRng(s.seed, 2), sheet = makeSheet(512, 256);
  for (let i = 0; i < 8; i++) {
    drawDrop(sheet, s, sliderShape(rng, s), (i % 4) * 128 + 64, Math.floor(i / 4) * 128 + 64, 104, 112, rng);
  }
  return sheet;
}

/** 4 columns of small separate beads, as left behind by a sliding drop. */
function makeTrails(s) {
  const rng = streamRng(s.seed, 3), sheet = makeSheet(256, 256);
  for (let col = 0; col < 4; col++) {
    const phase = rng() * TAU, swing = between(rng, 2, 6);
    let y = between(rng, 8, 16);
    while (y < 246) {
      const big = Math.pow(rng(), 2.2);
      const size = mix(4, 15, big);
      const x = col * 64 + 32 + Math.sin(y / 42 + phase) * swing + between(rng, -4, 4);
      const shape = beadShape(rng, s, big * 0.7);
      if (y + size / 2 > 251) break;
      drawDrop(sheet, s, shape, x, y, size, size * 1.15, rng);
      // Mostly close together, now and then a longer break.
      y += size * between(rng, 0.9, 1.6) + (rng() < 0.24 ? between(rng, 14, 30) : between(rng, 2, 8));
    }
  }
  return sheet;
}

/** 8 soft falling-rain streaks, fading at both ends. */
function makeStreaks(s) {
  const rng = streamRng(s.seed, 4), sheet = makeSheet(256, 256);
  const grey = s.tone === "night" ? 0.78 : 0.9;
  for (let col = 0; col < 8; col++) {
    const width = between(rng, 0.9, 2.6), length = between(rng, 110, 226);
    const start = (256 - length) / 2 + between(rng, -6, 6);
    const peak = between(rng, 0.34, 0.62), mid = between(rng, 0.45, 0.65);
    for (let y = 0; y < 256; y++) {
      const t = (y + 0.5 - start) / length;
      if (t <= 0 || t >= 1) continue;
      const fade = smooth(0, mid, t) * (1 - smooth(mid, 1, t));
      for (let x = 2; x < 30; x++) {
        const d = (x + 0.5 - 16) / width;
        const a = peak * fade * Math.exp(-d * d);
        if (a > 0.003) over(sheet, col * 32 + x, y, grey * a, grey * 1.01 * a, Math.min(1, grey * 1.03) * a, a);
      }
    }
  }
  return sheet;
}

/** Smooth value noise built on a seeded lattice. */
function makeValueNoise(rng) {
  const grid = new Float32Array(1024).map(() => rng());
  const at = (x, y) => grid[((y & 31) << 5) | (x & 31)];
  return (x, y) => {
    const ix = Math.floor(x), iy = Math.floor(y), fx = smooth(0, 1, x - ix), fy = smooth(0, 1, y - iy);
    return mix(mix(at(ix, iy), at(ix + 1, iy), fx), mix(at(ix, iy + 1), at(ix + 1, iy + 1), fx), fy);
  };
}

/** Condensation to stretch over the whole screen: thick at the edges, clear in the middle. */
function makeFog(s) {
  const rng = streamRng(s.seed, 5), sheet = makeSheet(256, 256), noise = makeValueNoise(rng);
  const grey = s.tone === "night" ? 0.62 : 0.86, amount = s.fog / 100;
  for (let y = 0; y < 256; y++) {
    for (let x = 0; x < 256; x++) {
      const u = (x + 0.5) / 128 - 1, v = (y + 0.5) / 128 - 1;
      const cloud = noise(x / 46, y / 46) * 0.55 + noise(x / 21 + 9, y / 21 + 5) * 0.3 + noise(x / 10 + 3, y / 10 + 17) * 0.15;
      // Rounded-box distance, pushed in and out by the cloud so the limit is uneven.
      const edge = Math.pow(Math.pow(Math.abs(u), 4) + Math.pow(Math.abs(v), 4), 0.25) + 0.06 * v;
      const a = amount * smooth(0.58, 1.16, edge + (cloud - 0.5) * 0.3) * (0.62 + 0.5 * cloud);
      // Spread the rounding of faint values so that the gradient does not band when stretched.
      const level = clamp(a + (a > 0 ? (rng() - 0.5) / 255 : 0), 0, 1);
      over(sheet, x, y, grey * level, grey * 1.01 * level, grey * 1.03 * level, level);
    }
  }
  return sheet;
}

/** Height of the surface that a splash lands on, in pixels from the top of its frame. */
const SPLASH_BASE = 54;

/** 8 frames of a small splash on a level edge. */
function makeSplash(s) {
  const rng = streamRng(s.seed, 6), sheet = makeSheet(256, 128);
  const drops = [];
  for (let i = 0; i < 9; i++) {
    const side = i % 2 ? 1 : -1;
    drops.push({ vx: side * between(rng, 12, 30), vy: between(rng, 40, 94), r: between(rng, 2.2, 5), shape: beadShape(rng, s, 0.25) });
  }
  const jets = [];
  for (let i = 0; i < 15; i++) jets.push([(i / 15) * TAU + between(rng, -0.15, 0.15), between(rng, 0.45, 1)]);

  for (let f = 0; f < 8; f++) {
    const cell = makeSheet(64, 64), t = (f + 0.5) / 8, base = SPLASH_BASE;
    // Ring of water spreading along the surface.
    const ring = 4 + 21 * Math.sqrt(t), ringAlpha = 0.34 * Math.pow(1 - t, 1.3);
    for (let i = 0; i < 90; i++) {
      const a = (i / 90) * TAU;
      stamp(cell, 32 + Math.cos(a) * ring, base + Math.sin(a) * ring * 0.13, 0.95, 0.88, ringAlpha * (0.45 + 0.55 * Math.abs(Math.cos(a))));
    }
    // Crown: short uneven jets that rise and fall back in the first half.
    const rise = Math.sin(Math.PI * clamp(t / 0.56, 0, 1));
    if (rise > 0.02) {
      const wide = 3 + 12 * t;
      for (const [a, strength] of jets) {
        const bx = Math.cos(a) * wide, by = Math.sin(a) * wide * 0.14, h = 17 * rise * strength;
        for (let k = 0; k <= 12; k++) {
          const q = k / 12;
          stamp(cell, 32 + bx * (1 + 0.5 * q), base + by - h * q, 1.15 - 0.35 * q, 0.9, 0.2 * (1 - 0.6 * q) * Math.min(1, rise * 1.4));
        }
      }
    }
    // Separate droplets thrown clear, falling back under gravity.
    const late = 1 - smooth(0.72, 1, t);
    for (const d of drops) {
      const x = 32 + d.vx * t, y = base - 2 - d.vy * t + 92 * t * t;
      const size = d.r * (1 - 0.35 * t);
      if (t < 0.15 || y > base - size / 2 || late <= 0) continue;
      drawDrop(cell, s, d.shape, x, y, size, size, rng, late);
    }
    const ox = (f % 4) * 64, oy = Math.floor(f / 4) * 64;
    for (let y = 1; y < 63; y++) for (let x = 1; x < 63; x++) {
      const i = (y * 64 + x) * 4;
      over(sheet, ox + x, oy + y, cell.data[i], cell.data[i + 1], cell.data[i + 2], cell.data[i + 3]);
    }
  }
  return sheet;
}

/** Layout of every sheet. Cells run left to right, then top to bottom. */
export const LAYOUT = Object.freeze({
  "rain_beads.tga": { width: 512, height: 256, columns: 8, rows: 4, frames: 32, cellWidth: 64, cellHeight: 64, drawnSize: 52, use: "resting beads shown larger than about 20 px, smallest and roundest first" },
  "rain_beads_small.tga": { width: 256, height: 128, columns: 8, rows: 4, frames: 32, cellWidth: 32, cellHeight: 32, drawnSize: 26, use: "the same beads at half size, for beads shown at about 20 px or less" },
  "rain_sliders.tga": { width: 512, height: 256, columns: 4, rows: 2, frames: 8, cellWidth: 128, cellHeight: 128, drawnSize: 112, use: "heavy drops that stick and slide" },
  "rain_trails.tga": { width: 256, height: 256, columns: 4, rows: 1, frames: 4, cellWidth: 64, cellHeight: 256, use: "separate beads left behind a sliding drop; reveal from the top with texture coordinates" },
  "rain_streaks.tga": { width: 256, height: 256, columns: 8, rows: 1, frames: 8, cellWidth: 32, cellHeight: 256, use: "falling rain behind the glass" },
  "rain_fog.tga": { width: 256, height: 256, columns: 1, rows: 1, frames: 1, cellWidth: 256, cellHeight: 256, use: "condensation stretched over the whole screen" },
  "rain_splash.tga": { width: 256, height: 128, columns: 4, rows: 2, frames: 8, cellWidth: 64, cellHeight: 64, baseline: SPLASH_BASE, framesPerSecond: 20, use: "splash on a level edge; baseline is the pixel row, from the top of the cell, that sits on the edge" },
});

/**
 * Converts a premultiplied sheet to 8-bit straight-alpha RGBA, top row first.
 * Clear pixels beside a drop take the colour of the drop's edge, so filtering
 * does not draw a dark or light fringe.
 */
function toPixels(sheet) {
  const { w, h, data } = sheet, out = new Uint8ClampedArray(w * h * 4);
  let known = new Uint8Array(w * h);
  for (let i = 0; i < w * h; i++) {
    const a = data[i * 4 + 3], a8 = Math.round(clamp(a, 0, 1) * 255);
    if (!a8) continue;
    for (let c = 0; c < 3; c++) out[i * 4 + c] = Math.round(clamp(data[i * 4 + c] / a, 0, 1) * 255);
    out[i * 4 + 3] = a8;
    known[i] = 1;
  }
  for (let pass = 0; pass < 3; pass++) {
    const next = known.slice();
    for (let y = 0; y < h; y++) for (let x = 0; x < w; x++) {
      const i = y * w + x;
      if (known[i]) continue;
      let r = 0, g = 0, b = 0, count = 0;
      for (let dy = -1; dy <= 1; dy++) for (let dx = -1; dx <= 1; dx++) {
        const xx = x + dx, yy = y + dy;
        if (xx < 0 || yy < 0 || xx >= w || yy >= h || !known[yy * w + xx]) continue;
        const j = (yy * w + xx) * 4;
        r += out[j]; g += out[j + 1]; b += out[j + 2]; count++;
      }
      if (count) {
        out[i * 4] = Math.round(r / count); out[i * 4 + 1] = Math.round(g / count); out[i * 4 + 2] = Math.round(b / count);
        next[i] = 1;
      }
    }
    known = next;
  }
  for (let i = 0; i < w * h; i++) if (!known[i]) out[i * 4] = out[i * 4 + 1] = out[i * 4 + 2] = 128;
  return { width: w, height: h, data: out };
}

/** Generates every sheet. Returns { fileName: { width, height, data } } with straight-alpha RGBA. */
export function generateSheets(settings) {
  const s = cleanSettings(settings), beads = makeBeads(s);
  return {
    "rain_beads.tga": toPixels(beads),
    "rain_beads_small.tga": toPixels(halve(beads)),
    "rain_sliders.tga": toPixels(makeSliders(s)),
    "rain_trails.tga": toPixels(makeTrails(s)),
    "rain_streaks.tga": toPixels(makeStreaks(s)),
    "rain_fog.tga": toPixels(makeFog(s)),
    "rain_splash.tga": toPixels(makeSplash(s)),
  };
}

/* ---------- files ---------- */

/** Encodes RGBA as a 32-bit run-length encoded TGA, bottom row first, 8 alpha bits. */
export function encodeTga({ width, height, data }) {
  const out = new Uint8Array(18 + width * height * 5);
  out[2] = 10;
  out[12] = width & 255; out[13] = width >> 8;
  out[14] = height & 255; out[15] = height >> 8;
  out[16] = 32; out[17] = 8;
  let at = 18;
  const pixels = new Uint32Array(data.buffer, data.byteOffset, width * height);
  const put = (i) => {
    out[at++] = data[i * 4 + 2]; out[at++] = data[i * 4 + 1]; out[at++] = data[i * 4]; out[at++] = data[i * 4 + 3];
  };
  for (let y = height - 1; y >= 0; y--) {
    const end = (y + 1) * width;
    let i = y * width;
    while (i < end) {
      let run = 1;
      while (run < 128 && i + run < end && pixels[i + run] === pixels[i]) run++;
      if (run > 1) {
        out[at++] = 127 + run;
        put(i);
        i += run;
      } else {
        const head = at++, from = i;
        do put(i++); while (i < end && i - from < 128 && !(i + 1 < end && pixels[i] === pixels[i + 1]));
        out[head] = i - from - 1;
      }
    }
  }
  return out.slice(0, at);
}

/** Text of settings.json: the settings and the layout of every sheet. */
export function settingsJson(settings) {
  return JSON.stringify({
    tool: "rain-on-glass",
    format: 1,
    settings: cleanSettings(settings),
    notes: "Straight alpha. Cells run left to right, then top to bottom, from the top-left corner of the picture.",
    sheets: LAYOUT,
  }, null, 2) + "\n";
}

/** Every exported file as { name, bytes }. Pass sheets that were already generated to save time. */
export function buildExport(settings, sheets = generateSheets(settings)) {
  const files = Object.entries(sheets).map(([name, sheet]) => ({ name, bytes: encodeTga(sheet) }));
  files.push({ name: "settings.json", bytes: new TextEncoder().encode(settingsJson(settings)) });
  return files;
}

/** CRC-32 as used by ZIP. */
function crc32(bytes) {
  let crc = -1;
  for (const byte of bytes) {
    crc ^= byte;
    for (let k = 0; k < 8; k++) crc = (crc >>> 1) ^ (crc & 1 ? 0xedb88320 : 0);
  }
  return ~crc >>> 0;
}

/** Packs files into an uncompressed ZIP with a fixed date. */
export function makeZip(files) {
  const parts = [], directory = [];
  let offset = 0;
  const record = (signature, fields) => {
    const bytes = new Uint8Array(4 + fields.reduce((n, f) => n + f[0], 0)), view = new DataView(bytes.buffer);
    view.setUint32(0, signature, true);
    let at = 4;
    for (const [size, value] of fields) {
      if (size === 2) view.setUint16(at, value, true); else view.setUint32(at, value, true);
      at += size;
    }
    return bytes;
  };
  for (const { name, bytes } of files) {
    const label = new TextEncoder().encode(name), crc = crc32(bytes);
    const common = [[2, 20], [2, 0], [2, 0], [2, 0], [2, 0x21], [4, crc], [4, bytes.length], [4, bytes.length], [2, label.length], [2, 0]];
    const head = record(0x04034b50, common);
    parts.push(head, label, bytes);
    directory.push(record(0x02014b50, [[2, 20], ...common, [2, 0], [2, 0], [2, 0], [4, 0], [4, offset]]), label);
    offset += head.length + label.length + bytes.length;
  }
  const size = directory.reduce((n, p) => n + p.length, 0);
  const end = record(0x06054b50, [[2, 0], [2, 0], [2, files.length], [2, files.length], [4, size], [4, offset], [2, 0]]);
  const all = [...parts, ...directory, end], out = new Uint8Array(offset + size + end.length);
  let at = 0;
  for (const part of all) { out.set(part, at); at += part.length; }
  return out;
}
