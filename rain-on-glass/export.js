#!/usr/bin/env node
/**
 * Writes the Rain on Glass textures to a folder, without a browser.
 *
 *   node export.js --out <folder> [--settings <file.json>] [--set key=value]...
 *
 * --settings takes a file saved by the page or an exported settings.json.
 * --set changes one setting and can be repeated, for example --set tone=night.
 */
import fs from "node:fs";
import path from "node:path";
import { DEFAULTS, buildExport, cleanSettings } from "./rain-core.js";

/** Prints a message and stops with an error code. */
function fail(message) {
  console.error(message);
  process.exit(1);
}

const args = process.argv.slice(2);
let out = null, settings = {};
const changes = {};
for (let i = 0; i < args.length; i++) {
  const value = args[i + 1];
  if (args[i] === "--help") {
    console.log("node export.js --out <folder> [--settings <file.json>] [--set key=value]...\nSettings: " + Object.keys(DEFAULTS).join(", "));
    process.exit(0);
  }
  if (value === undefined) fail(`${args[i]} needs a value. Try --help.`);
  if (args[i] === "--out") out = value;
  else if (args[i] === "--settings") {
    const read = JSON.parse(fs.readFileSync(value, "utf8"));
    settings = read.settings || read;
  } else if (args[i] === "--set") {
    const [key, ...rest] = value.split("=");
    if (!(key in DEFAULTS) || !rest.length) fail(`Unknown setting "${value}". Settings: ${Object.keys(DEFAULTS).join(", ")}`);
    changes[key] = rest.join("=");
  } else fail(`Unknown option ${args[i]}. Try --help.`);
  i++;
}
if (!out) fail("Missing --out <folder>. Try --help.");

fs.mkdirSync(out, { recursive: true });
for (const { name, bytes } of buildExport(cleanSettings({ ...settings, ...changes }))) {
  fs.writeFileSync(path.join(out, name), bytes);
  console.log(`${name}  ${bytes.length} bytes`);
}
