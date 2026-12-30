#!/usr/bin/env node
"use strict";
// Pilot preview: the first 10 seconds of a code-drawn scene (three.js, MIT) at 720x1280, marked PREVIEW on every frame.
// Local and free: headless Chromium, macOS `say` as a stand-in voice (never published), effects synthesised here.
// It writes nothing into channels/ and calls no service.
//
//   node scripts/pilots/render-preview.js <jump-off|crack-strip> --out <dir> [--stills 0,1.5,3] [--workers 3]
const cp = require("child_process");
const fs = require("fs");
const path = require("path");
const Fonts = require("../profitdecoded/motion/fonts");

const ROOT = path.join(__dirname, "..", ".."); const FPS = 30, SECONDS = 10, W = 1080, H = 1920, SCALE = 2 / 3;
const name = process.argv[2]; const opt = (k, d) => (process.argv.includes(k) ? process.argv[process.argv.indexOf(k) + 1] : d);
const pilot = require(`./${path.basename(name || "")}.pilot.js`);
const out = path.resolve(opt("--out", ".")); fs.mkdirSync(out, { recursive: true });

const html = () => `<!doctype html><html><head><meta charset="utf-8"><style>${Fonts.css()}
html,body{margin:0;background:#000;overflow:hidden}#gl,#hud{position:absolute;left:0;top:0;width:${W}px;height:${H}px}#hud{font-family:"PD Sans",sans-serif}</style></head>
<body><canvas id="gl" width="${W}" height="${H}"></canvas><svg id="hud" xmlns="http://www.w3.org/2000/svg" viewBox="0 0 ${W} ${H}"></svg>
<script src="/pilots/physics.js"></script><script type="importmap">{"imports":{"three":"/three/three.module.js"}}</script>
<script type="module">import * as THREE from "three"; import * as Kit from "/pilots/kit.mjs"; import { create } from "/pilots/${path.basename(name)}.mjs";
try { window.scene = await create({ THREE, Kit, captions: ${JSON.stringify(pilot.captions)} }); window.ready = true; } catch (e) { window.failed = String(e.stack || e); }</script></body></html>`;

async function open(browser) {
  const page = await browser.newPage({ viewport: { width: W, height: H }, deviceScaleFactor: SCALE }); const errors = [];
  page.on("pageerror", (e) => errors.push(e.message)); page.on("console", (m) => { if (m.type() === "error") errors.push(m.text()); });
  await page.route("http://pilot.test/**", (r) => { const p = new URL(r.request().url()).pathname; if (p === "/") return r.fulfill({ contentType: "text/html", body: html() });
    const f = p.startsWith("/three/") ? path.join(ROOT, "node_modules/three/build", path.basename(p)) : path.join(__dirname, path.basename(p));
    return fs.existsSync(f) ? r.fulfill({ contentType: "text/javascript", body: fs.readFileSync(f) }) : r.fulfill({ status: 404, body: "" }); });
  await page.goto("http://pilot.test/"); await page.waitForFunction(() => window.ready || window.failed, null, { timeout: 60000 });
  await page.evaluate(() => Promise.all([...document.fonts].map((f) => f.load())));
  const failed = await page.evaluate(() => window.failed); if (failed) throw new Error(failed);
  const bad = errors.filter((e) => !/favicon|404/.test(e)); if (bad.length) throw new Error(bad.join(" | "));
  return page;
}
const shot = async (page, t) => { await page.evaluate((x) => window.scene.frame(x), t); return page.screenshot({ type: "png" }); };

// ---- sound: a small deterministic synth (mono, 48 kHz) and the stand-in voice --------------------------------------
function effects(cues, file) {
  const SR = 48000, x = new Float32Array(SR * SECONDS); let s = 7; const rnd = () => ((s = (s * 16807) % 2147483647) / 1073741823.5) - 1;
  for (const c of cues) { const n = Math.floor((c.dur || 0.4) * SR), at = Math.floor(c.t * SR); let ph = 0, lp = 0;
    for (let i = 0; i < n && at + i < x.length; i++) { const k = i / n, e = i / SR; let y = 0;
      if (c.kind === "thud") { ph += 2 * Math.PI * (45 + 70 * Math.exp(-e * 30)) / SR; y = Math.sin(ph) * Math.exp(-e * 11); }
      else if (c.kind === "tick") { ph += 2 * Math.PI * 1250 / SR; y = Math.sin(ph) * Math.exp(-e * 60); }
      else if (c.kind === "chime") { ph += 2 * Math.PI * 660 / SR; y = (Math.sin(ph) + 0.4 * Math.sin(ph * 2.01)) * Math.exp(-e * 6); }
      else if (c.kind === "whoosh") { lp += (rnd() - lp) * (0.02 + 0.2 * Math.sin(Math.PI * k)); y = lp * 3 * Math.sin(Math.PI * k); }
      else if (c.kind === "crackle") { lp += (rnd() - lp) * 0.6; y = (rnd() > 0.985 ? lp * 3 : lp * 0.12) * Math.min(1, 8 * (1 - k)); }
      else if (c.kind === "drone") { ph += 2 * Math.PI * (c.f || 55) / SR; y = (Math.sin(ph) + 0.5 * Math.sin(ph * 1.503)) * Math.min(1, e, (n - i) / SR); }
      x[at + i] += y * c.gain; } }
  const b = Buffer.alloc(44 + x.length * 2); b.write("RIFF", 0); b.writeUInt32LE(36 + x.length * 2, 4); b.write("WAVEfmt ", 8); b.writeUInt32LE(16, 16); b.writeUInt16LE(1, 20); b.writeUInt16LE(1, 22);
  b.writeUInt32LE(SR, 24); b.writeUInt32LE(SR * 2, 28); b.writeUInt16LE(2, 32); b.writeUInt16LE(16, 34); b.write("data", 36); b.writeUInt32LE(x.length * 2, 40);
  x.forEach((v, i) => b.writeInt16LE(Math.round(Math.max(-1, Math.min(1, v)) * 32000), 44 + i * 2)); fs.writeFileSync(file, b);
}
function sound(work) {
  effects(pilot.sounds, path.join(work, "fx.wav")); const inputs = ["-i", path.join(work, "fx.wav")]; const f = [];
  if (process.platform === "darwin") pilot.voice.forEach((v, i) => { const a = path.join(work, `v${i}.aiff`); cp.execFileSync("say", ["-v", "Samantha", "-r", String(v.rate || 190), "-o", a, v.text]);
    const d = +cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", a]).toString(); const next = i + 1 < pilot.voice.length ? pilot.voice[i + 1].t : SECONDS;
    if (v.t + d > next + 0.05) console.log(`  voice line ${i + 1} ends ${(v.t + d).toFixed(2)} s, after the next cue at ${next} s`);
    inputs.push("-i", a); f.push(`[${i + 1}:a]aresample=48000,volume=1.6,adelay=${Math.round(v.t * 1000)}:all=1[a${i}]`); });
  const n = f.length; f.push(`[0:a]volume=0.55[fx];[fx]${Array.from({ length: n }, (_, i) => `[a${i}]`).join("")}amix=inputs=${n + 1}:normalize=0,apad,atrim=0:${SECONDS},loudnorm=I=-15:TP=-1.5[m]`);
  cp.execFileSync("ffmpeg", ["-v", "error", "-y", ...inputs, "-filter_complex", f.join(";"), "-map", "[m]", "-ar", "48000", path.join(work, "mix.wav")]);
  return path.join(work, "mix.wav");
}

async function main() {
  const { chromium } = require("playwright-core");
  const browser = await chromium.launch({ ...(process.env.PD_CHROMIUM ? { executablePath: process.env.PD_CHROMIUM } : {}), args: ["--ignore-gpu-blocklist", "--enable-webgl", ...(process.platform === "darwin" ? ["--use-angle=metal"] : ["--use-angle=swiftshader", "--enable-unsafe-swiftshader"])] });
  const work = fs.mkdtempSync(path.join(require("os").tmpdir(), "pilot-"));
  try {
    const stills = opt("--stills", null);
    if (stills) { const page = await open(browser); for (const t of stills.split(",").map(Number)) fs.writeFileSync(path.join(out, `${name}-${t.toFixed(2)}.png`), await shot(page, t)); return; }
    const n = Math.max(1, +opt("--workers", 3)), total = FPS * SECONDS, t0 = Date.now();
    await Promise.all(Array.from({ length: n }, async (_, w) => { const page = await open(browser);
      for (let i = w; i < total; i += n) fs.writeFileSync(path.join(work, `f${String(i).padStart(4, "0")}.png`), await shot(page, i / FPS)); }));
    const file = path.join(out, `${name}-preview-10s.mp4`);
    cp.execFileSync("ffmpeg", ["-v", "error", "-y", "-framerate", String(FPS), "-i", path.join(work, "f%04d.png"), "-i", sound(work), "-c:v", "libx264", "-crf", "18", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", String(SECONDS), "-movflags", "+faststart", file]);
    console.log(`${file} (${total} frames in ${((Date.now() - t0) / 1000).toFixed(0)} s)`);
  } finally { await browser.close(); fs.rmSync(work, { recursive: true, force: true }); }
}
main().catch((e) => { console.error(e.message); process.exit(1); });
