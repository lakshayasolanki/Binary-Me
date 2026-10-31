#!/usr/bin/env node
// Keeps src/voice/cues.json in step with the voice clip.
//   npm run voice          ask when each interaction starts (Enter keeps the current value)
//   npm run voice:check    run before dev: asks only if the clip changed, otherwise just warns when not interactive
// To add a micro-interaction: add one entry to src/voice/interactions.json and run `npm run voice`.
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync, existsSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { createInterface } from "node:readline/promises";
import { fileURLToPath } from "node:url";
import { dirname, join } from "node:path";

const root = join(dirname(fileURLToPath(import.meta.url)), "..");
const audioFile = join(root, "src/assets/audio/knowledge-park.m4a");
const cuesFile = join(root, "src/voice/cues.json");
const interactions = JSON.parse(readFileSync(join(root, "src/voice/interactions.json"), "utf8"));
const checkOnly = process.argv.includes("--check");

const hash = createHash("sha1").update(readFileSync(audioFile)).digest("hex").slice(0, 12);
const saved = existsSync(cuesFile) ? JSON.parse(readFileSync(cuesFile, "utf8")) : { cues: {} };
const missing = Object.keys(interactions).filter((id) => !saved.cues?.[id]);
const stale = saved.audioHash !== hash;

if (checkOnly && !stale && !missing.length) process.exit(0);

const reason = stale ? "the voice clip changed" : `no timeline yet for: ${missing.join(", ")}`;
if (checkOnly && !process.stdin.isTTY) {
  console.warn(`\n[voice] ${reason}. Run \`npm run voice\` to set the timelines.\n`);
  process.exit(0);
}

const duration = Number(
  spawnSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", audioFile], { encoding: "utf8" }).stdout,
);
const parse = (s) => {
  const m = s.trim().match(/^(?:(\d+):)?(\d+(?:\.\d+)?)$/);
  return m ? Number(m[1] ?? 0) * 60 + Number(m[2]) : null;
};
const fmt = (n) => `${Math.floor(n / 60)}:${(n % 60).toFixed(1).padStart(4, "0")}`;

const rl = createInterface({ input: process.stdin, output: process.stdout });
const ask = async (label, current) => {
  for (;;) {
    const a = (await rl.question(`  ${label}${current != null ? ` [${fmt(current)}]` : ""}: `)).trim();
    if (!a) { if (current != null) return current; continue; }
    const t = parse(a);
    if (t != null && (!duration || t <= duration)) return t;
    console.log("    use seconds (4.2) or m:ss (0:04.2)" + (duration ? `, max ${fmt(duration)}` : ""));
  }
};

console.log(`\n[voice] ${reason}.`);
console.log(`Clip: ${audioFile.replace(root + "/", "")}${duration ? ` (${fmt(duration)} long)` : ""}`);
console.log("Tip: scrub the clip in QuickTime and note when each word starts. Enter keeps the value in [ ].");
if (process.platform === "darwin") console.log(`     open it with: open "${audioFile}"`);

const cues = {};
for (const [id, { label }] of Object.entries(interactions)) {
  console.log(`\n${label}`);
  const prev = saved.cues?.[id];
  // Only the start is needed: the animation then plays out on its own (its `hold` in interactions.json).
  cues[id] = { start: await ask("starts at", prev?.start) };
  if (prev?.end != null) cues[id].end = prev.end;
}
rl.close();

writeFileSync(cuesFile, JSON.stringify({ audio: "knowledge-park.m4a", audioHash: hash, cues }, null, 2) + "\n");
console.log("\n[voice] saved src/voice/cues.json\n");
