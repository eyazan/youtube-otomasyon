"use strict";
// IB-FUT-042: the finished mix was 0.64-0.90 s shorter than the picture in some runs and complete in others, with the same
// inputs (sidechaincompress drops queued audio when one of its inputs ends first). The end of the narration must survive.
const test = require("node:test");
const assert = require("node:assert/strict");
const cp = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");

const MIX = path.join(__dirname, "..", "..", "scripts", "fr-premium", "mix-audio.js");
const has = (b) => cp.spawnSync(b, ["-version"]).status === 0;
const ff = (...a) => cp.execFileSync("ffmpeg", ["-v", "error", "-y", ...a]);
const length = (f, s) => parseFloat(cp.execFileSync("ffprobe", ["-v", "error", "-select_streams", s, "-show_entries", "stream=duration", "-of", "csv=p=0", f]).toString());

test("both sidechain inputs outlast the picture; the mix is cut to length last", () => {
  const src = fs.readFileSync(MIX, "utf8");
  assert.ok(!/atrim=0:\$\{D\}[^`]*sidechaincompress/.test(src) && !/apad,atrim=0:\$\{D\}/.test(src), "no input of the compressor ends with the picture");
  assert.match(src, /amix=[^`]*atrim=0:\$\{D\}\[m\]/);
});

test("the mastered audio is as long as the picture, ten times in a row", { skip: !(has("ffmpeg") && has("ffprobe")) }, () => {
  const d = fs.mkdtempSync(path.join(os.tmpdir(), "mix-")); const f = (n) => path.join(d, n);
  ff("-f", "lavfi", "-i", "sine=f=220:r=24000:d=5.4", "-ac", "1", f("n.wav")); ff("-f", "lavfi", "-i", "anoisesrc=r=44100:d=6:a=0.05", "-ac", "2", f("s.wav"));
  ff("-f", "lavfi", "-i", "color=c=gray:s=64x64:r=30:d=6", "-pix_fmt", "yuv420p", f("v.mp4"));
  for (let i = 0; i < 10; i++) {
    const r = cp.spawnSync(process.execPath, [MIX, f("n.wav"), f("s.wav"), f("v.mp4"), f("o.mp4"), "--work", d], { encoding: "utf8" });
    assert.equal(r.status, 0, r.stderr);
    assert.ok(Math.abs(length(f("o.mp4"), "a") - length(f("o.mp4"), "v")) <= 0.05, `run ${i + 1}: audio ${length(f("o.mp4"), "a")} s`);
  }
  fs.rmSync(d, { recursive: true, force: true });
});
