#!/usr/bin/env node
"use strict";
// Free Edge narration for a POV prototype: reads media-gen/narration-request.json {id, voice, rate, lines[]},
// writes media-gen/narration/<id>.mp3 and <id>.json (line times and word boundaries, for synced captions).
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const root = path.resolve(__dirname, "..", "..");
const { narrate } = require(path.join(root, "lib/edge-narration"));
const FF = require(path.join(root, "ff-yol.js"));
const probe = (f) => Number(cp.execFileSync(FF.ffprobe || "ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString().trim());
(async () => {
  const req = JSON.parse(fs.readFileSync("media-gen/narration-request.json", "utf8"));
  fs.mkdirSync("media-gen/narration", { recursive: true });
  const out = path.resolve(`media-gen/narration/${req.id}.mp3`);
  const r = await narrate({ lines: req.lines, voice: req.voice, rate: req.rate || "+0%", out, probe });
  fs.writeFileSync(`media-gen/narration/${req.id}.json`, JSON.stringify({ voice: req.voice, rate: req.rate, mode: r.mode, durationSec: r.durationSec, lines: req.lines, lineTimes: r.lineTimes, words: r.words }, null, 1) + "\n");
  console.log(`narration ${r.mode} ${r.durationSec.toFixed(2)} s`);
})().catch((e) => { console.error(`narrate failed: ${e.message}`); process.exit(1); });
