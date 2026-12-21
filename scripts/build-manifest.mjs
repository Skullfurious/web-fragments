#!/usr/bin/env node
/**
 * Zero-dependency build-time manifest generator for web-fragments.
 * Scans top-level fragment directories, extracts metadata with graceful
 * fallbacks, validates links/paths, and writes projects.json.
 */
import fs from "node:fs";
import path from "node:path";
import { execFileSync } from "node:child_process";

const ROOT = process.cwd();
const OUTPUT_FILE = path.join(ROOT, "projects.json");

const IGNORED_DIRS = new Set([
  ".git",
  ".github",
  ".vscode",
  "node_modules",
  "scripts",
  "assets",
  "dist",
]);

const EXT_TAG_MAP = {
  ".css": "CSS",
  ".js": "JavaScript",
  ".mjs": "JavaScript",
  ".ts": "TypeScript",
  ".svg": "SVG",
  ".glsl": "WebGL",
  ".wgsl": "WebGPU",
  ".wasm": "WebAssembly",
  ".json": "JSON",
};

const PREVIEW_CANDIDATES = ["preview.webp", "preview.png", "preview.jpg", "preview.jpeg", "preview.svg"];

function loadHubIgnore() {
  const ignorePath = path.join(ROOT, ".hubignore");
  if (!fs.existsSync(ignorePath)) return new Set();
  const lines = fs.readFileSync(ignorePath, "utf8").split(/\r?\n/);
  return new Set(
    lines
      .map((l) => l.trim().replace(/\/+$/, ""))
      .filter((l) => l && !l.startsWith("#"))
  );
}

function humanizeSlug(slug) {
  return slug
    .replace(/[-_]+/g, " ")
    .replace(/\b\w/g, (c) => c.toUpperCase())
    .trim();
}

function isSafeUrl(url) {
  if (typeof url !== "string" || !url.trim()) return false;
  const trimmed = url.trim();
  if (trimmed.startsWith("./") || trimmed.startsWith("/") || !trimmed.includes(":")) {
    return !trimmed.includes("..");
  }
  try {
    const parsed = new URL(trimmed);
    return parsed.protocol === "https:" || parsed.protocol === "http:";
  } catch {
    return false;
  }
}

function parseHtmlMeta(htmlPath) {
  if (!fs.existsSync(htmlPath)) return {};
  const html = fs.readFileSync(htmlPath, "utf8").slice(0, 16384);
  const titleMatch = html.match(/<title[^>]*>([^<]+)<\/title>/i);
  const descMatch =
    html.match(/<meta[^>]+name=["']description["'][^>]+content=["']([^"']+)["']/i) ||
    html.match(/<meta[^>]+content=["']([^"']+)["'][^>]+name=["']description["']/i);
  return {
    title: titleMatch ? decodeEntities(titleMatch[1].trim()) : null,
    description: descMatch ? decodeEntities(descMatch[1].trim()) : null,
  };
}

function parseReadmeMeta(readmePath) {
  if (!fs.existsSync(readmePath)) return {};
  const lines = fs.readFileSync(readmePath, "utf8").split(/\r?\n/);
  let title = null;
  let description = null;
  for (const raw of lines) {
    const line = raw.trim();
    if (!line) continue;
    if (!title && line.startsWith("# ")) {
      title = line.replace(/^#+\s*/, "").trim();
      continue;
    }
    if (!description && !line.startsWith("#") && !line.startsWith("![") && !line.startsWith("```")) {
      description = line.replace(/\[([^\]]+)\]\([^)]+\)/g, "$1").slice(0, 180);
      break;
    }
  }
  return { title, description };
}

function decodeEntities(str) {
  return str
    .replace(/&amp;/g, "&")
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#39;/g, "'");
}

function inferTags(dirPath) {
  const tags = new Set();
  const entries = fs.readdirSync(dirPath, { withFileTypes: true });
  for (const entry of entries) {
    if (!entry.isFile()) continue;
    const ext = path.extname(entry.name).toLowerCase();
    if (EXT_TAG_MAP[ext]) tags.add(EXT_TAG_MAP[ext]);
  }
  if (tags.size === 0) tags.add("HTML");
  return [...tags].slice(0, 4);
}

function getLastUpdated(slug, dirPath) {
  try {
    const out = execFileSync("git", ["log", "-1", "--format=%cI", "--", slug], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    if (out) return out;
  } catch {
    // Not a git repo or git unavailable — fall back to filesystem mtime
  }
  return fs.statSync(dirPath).mtime.toISOString();
}

function detectRepoSlug() {
  if (process.env.GITHUB_REPOSITORY) return process.env.GITHUB_REPOSITORY;
  try {
    const remote = execFileSync("git", ["config", "--get", "remote.origin.url"], {
      cwd: ROOT,
      encoding: "utf8",
      stdio: ["ignore", "pipe", "ignore"],
    }).trim();
    const m = remote.match(/github\.com[:/]([^/]+\/[^/.]+)(?:\.git)?$/i);
    if (m) return m[1];
  } catch {
    // ignore
  }
  return null;
}

function buildManifest() {
  const hubIgnore = loadHubIgnore();
  const entries = fs.readdirSync(ROOT, { withFileTypes: true });
  const projects = [];
  const warnings = [];

  for (const entry of entries) {
    if (!entry.isDirectory()) continue;
    const slug = entry.name;
    if (slug.startsWith(".") || IGNORED_DIRS.has(slug) || hubIgnore.has(slug)) continue;

    const dirPath = path.join(ROOT, slug);
    const metaPath = path.join(dirPath, "fragment.json");
    let meta = {};

    if (fs.existsSync(metaPath)) {
      try {
        meta = JSON.parse(fs.readFileSync(metaPath, "utf8"));
      } catch (err) {
        warnings.push(`Invalid JSON in ${slug}/fragment.json: ${err.message}`);
        continue;
      }
    }

    if (meta.hidden === true) continue;

    // Determine and validate entry link
    let href = null;
    if (typeof meta.url === "string" && meta.url.trim()) {
      if (!isSafeUrl(meta.url)) {
        warnings.push(`Skipping ${slug}: unsafe url "${meta.url}"`);
        continue;
      }
      href = meta.url.trim();
    } else {
      const entryFile = typeof meta.entry === "string" ? meta.entry.replace(/^\/+/, "") : "index.html";
      const fullEntryPath = path.join(dirPath, entryFile);
      if (!fs.existsSync(fullEntryPath)) {
        warnings.push(`Skipping ${slug}: missing entry file "${entryFile}"`);
        continue;
      }
      href = `./${slug}/${entryFile === "index.html" ? "" : entryFile}`;
    }

    const htmlMeta = parseHtmlMeta(path.join(dirPath, "index.html"));
    const readmeMeta = parseReadmeMeta(path.join(dirPath, "README.md"));

    const title = String(meta.title || htmlMeta.title || readmeMeta.title || humanizeSlug(slug)).slice(0, 80);
    const description = String(
      meta.description ||
        htmlMeta.description ||
        readmeMeta.description ||
        "Interactive web fragment."
    ).slice(0, 200);

    const tags = Array.isArray(meta.tags) && meta.tags.length > 0
      ? meta.tags.map((t) => String(t).trim()).filter(Boolean).slice(0, 5)
      : inferTags(dirPath);

    let preview = null;
    if (typeof meta.preview === "string" && isSafeUrl(meta.preview)) {
      preview = meta.preview.startsWith("http") ? meta.preview : `./${slug}/${meta.preview.replace(/^\.\//, "")}`;
    } else {
      const found = PREVIEW_CANDIDATES.find((f) => fs.existsSync(path.join(dirPath, f)));
      if (found) preview = `./${slug}/${found}`;
    }

    const updatedAt = typeof meta.date === "string" && !Number.isNaN(Date.parse(meta.date))
      ? new Date(meta.date).toISOString()
      : getLastUpdated(slug, dirPath);

    projects.push({
      slug,
      title,
      description,
      tags,
      href,
      preview,
      featured: Boolean(meta.featured),
      updatedAt,
    });
  }

  // Default sort: featured first, then newest updatedAt
  projects.sort((a, b) => {
    if (a.featured !== b.featured) return a.featured ? -1 : 1;
    return new Date(b.updatedAt) - new Date(a.updatedAt);
  });

  const manifest = {
    generatedAt: new Date().toISOString(),
    repo: detectRepoSlug(),
    count: projects.length,
    projects,
  };

  fs.writeFileSync(OUTPUT_FILE, JSON.stringify(manifest, null, 2) + "\n", "utf8");
  console.log(`Generated projects.json with ${projects.length} fragment(s).`);
  for (const w of warnings) console.warn(`  [warn] ${w}`);
}

buildManifest();
