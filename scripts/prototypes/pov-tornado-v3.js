#!/usr/bin/env node
"use strict";
// Tornado Short v3: the competitor style the owner asked for (2026-12-05) — Edge narration, small synced captions
// with the spoken word highlighted, a small persistent question on top, a compact EF badge with a progress row,
// smooth push-ins (no shake). Scene cuts follow the narration's measured line times.
//   node pov-tornado-v3.js <clip.mp4> <images dir> <narration.json> <narration.mp3> <music.mp3> <work dir>
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const [CLIP, IMG, NJSON, NMP3, MUSIC, W] = process.argv.slice(2).map((p) => path.resolve(p));
fs.mkdirSync(W, { recursive: true });
const ff = (args) => cp.execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const F = "/usr/share/fonts/truetype/dejavu/DejaVuSans-Bold.ttf";
const FPS = 30;
const N = JSON.parse(fs.readFileSync(NJSON, "utf8"));
const T = N.lineTimes;
const D = N.durationSec;

// --- scenes
const hookLen = T[0].end; // clip from (8 - hookLen) so the flying truck lands inside the hook
const endLen = D - T[7].start;
const seg = (name) => path.join(W, name);
ff(["-ss", String(Math.max(0, 8 - hookLen)), "-t", String(hookLen), "-i", CLIP, "-vf", `fps=${FPS},format=yuv420p`, "-an", "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", seg("s0.mp4")]);
const imgs = ["t-ef0.jpg", "t-ef1.jpg", "t-ef2.jpg", "t-ef3.jpg", "t-ef4.jpg", "t-ef5.jpg"];
imgs.forEach((img, i) => {
  const len = T[i + 2].start - T[i + 1].start;
  const n = Math.round(len * FPS);
  ff(["-loop", "1", "-i", path.join(IMG, img), "-vf", `scale=4320:7740,crop=4320:7680,zoompan=z='1.0+0.0016*on':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${n}:s=1080x1920:fps=${FPS},format=yuv420p`,
    "-frames:v", String(n), "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", seg(`s${i + 1}.mp4`)]);
});
ff(["-ss", "0", "-t", String(endLen), "-i", CLIP, "-vf", `fps=${FPS},format=yuv420p`, "-an", "-c:v", "libx264", "-crf", "17", "-preset", "veryfast", seg("s7.mp4")]);
fs.writeFileSync(seg("list.txt"), [0, 1, 2, 3, 4, 5, 6, 7].map((i) => `file 's${i}.mp4'`).join("\n") + "\n");
ff(["-f", "concat", "-safe", "0", "-i", seg("list.txt"), "-c", "copy", seg("joined.mp4")]);

// --- captions (ASS): "E F zero" -> "EF0"; chunks of up to 3 words inside one line; the spoken word in yellow
const NUM = { zero: "0", one: "1", two: "2", three: "3", four: "4", five: "5" };
const words = [];
for (let i = 0; i < N.words.length; i++) {
  const w = N.words[i];
  if (w.text === "E" && N.words[i + 1] && N.words[i + 1].text === "F" && N.words[i + 2] && NUM[N.words[i + 2].text.toLowerCase()] != null) {
    words.push({ text: "EF" + NUM[N.words[i + 2].text.toLowerCase()], start: w.start, end: N.words[i + 2].end }); i += 2;
  } else words.push({ ...w });
}
const lineOf = (t) => T.findIndex((x) => t >= x.start - 0.01 && t < x.end);
const chunks = [];
for (const w of words) {
  const last = chunks[chunks.length - 1];
  if (last && last.words.length < 3 && lineOf(last.words[0].start) === lineOf(w.start) && w.start - last.words[last.words.length - 1].end < 0.35) last.words.push(w);
  else chunks.push({ words: [w] });
}
const ts = (s) => { const cs = Math.max(0, Math.round(s * 100)); const h = Math.floor(cs / 360000), m = Math.floor(cs / 6000) % 60, sec = Math.floor(cs / 100) % 60; return `${h}:${String(m).padStart(2, "0")}:${String(sec).padStart(2, "0")}.${String(cs % 100).padStart(2, "0")}`; };
const esc = (s) => s.replace(/[{}\\]/g, "");
let ass = `[Script Info]\nScriptType: v4.00+\nPlayResX: 1080\nPlayResY: 1920\nWrapStyle: 2\n\n[V4+ Styles]\nFormat: Name, Fontname, Fontsize, PrimaryColour, SecondaryColour, OutlineColour, BackColour, Bold, Italic, Underline, StrikeOut, ScaleX, ScaleY, Spacing, Angle, BorderStyle, Outline, Shadow, Alignment, MarginL, MarginR, MarginV, Encoding\nStyle: Cap,DejaVu Sans,64,&H00FFFFFF,&H00FFFFFF,&H00000000,&H64000000,-1,0,0,0,100,100,0,0,1,5,2,2,60,60,600,1\n\n[Events]\nFormat: Layer, Start, End, Style, Name, MarginL, MarginR, MarginV, Effect, Text\n`;
chunks.forEach((c, ci) => {
  const next = chunks[ci + 1];
  const chunkEnd = next ? Math.min(next.words[0].start, c.words[c.words.length - 1].end + 0.6) : D;
  c.words.forEach((w, wi) => {
    const s = w.start, e = wi + 1 < c.words.length ? c.words[wi + 1].start : chunkEnd;
    const text = c.words.map((x, k) => (k === wi ? `{\\c&H2EE1FF&}${esc(x.text)}{\\c&HFFFFFF&}` : esc(x.text))).join(" ");
    ass += `Dialogue: 0,${ts(s)},${ts(e)},Cap,,0,0,0,,${text}\n`;
  });
});
fs.writeFileSync(seg("captions.ass"), ass);

// --- overlays: small question on top, compact EF badge, speed and a six-dot progress row
const LV = [
  ["EF0", "105-137 km/h", "#7CFF8A"], ["EF1", "138-177 km/h", "#D8FF5A"], ["EF2", "178-217 km/h", "#FFE14D"],
  ["EF3", "218-266 km/h", "#FFB04A"], ["EF4", "267-322 km/h", "#FF7A3D"], ["EF5", "over 322 km/h", "#FF3B2E"],
];
const dt = (text, size, color, y, s, e, extra = "") => `drawtext=fontfile=${F}:text='${text}':fontsize=${size}:fontcolor=${color}:borderw=4:bordercolor=black@0.8:x=(w-text_w)/2:y=${y}:expansion=none:enable='between(t,${s.toFixed(2)},${e.toFixed(2)})'${extra}`;
const vf = [dt("Can you survive every tornado?", 50, "white", 210, 0, D)];
LV.forEach(([ef, speed, color], i) => {
  const s = T[i + 1].start, e = T[i + 2].start;
  vf.push(dt(ef, 120, color, 300, s, e), dt(speed, 44, "white", 440, s, e));
  const dots = LV.map((_, k) => (k <= i ? "●" : "○")).join(" ");
  vf.push(dt(dots, 34, color, 510, s, e));
});
vf.push(`drawtext=fontfile=${F}:text='AI-generated · EF scale\\: NOAA/NWS':expansion=none:fontsize=24:fontcolor=white@0.6:x=40:y=h-80`);
vf.push(`subtitles=${seg("captions.ass")}`);

// --- audio: narration on top, music low, the clip's roar under the hook and the end
ff(["-i", seg("joined.mp4"), "-i", NMP3, "-stream_loop", "2", "-i", MUSIC, "-i", CLIP, "-filter_complex",
  `[0:v]${vf.join(",")}[v];` +
  `[1:a]aresample=48000,volume=1.0[nar];` +
  `[2:a]aresample=48000,atrim=0:${D},afade=t=in:d=0.5,afade=t=out:st=${(D - 1.5).toFixed(2)}:d=1.5,volume=0.18[mus];` +
  `[3:a]aresample=48000,atrim=${Math.max(0, 8 - hookLen)}:8,asetpts=PTS-STARTPTS,afade=t=out:st=${(hookLen - 0.8).toFixed(2)}:d=0.8,volume=0.45[roar];` +
  `[3:a]aresample=48000,atrim=0:${endLen},asetpts=PTS-STARTPTS,afade=t=in:d=0.4,volume=0.35,adelay=${Math.round(T[7].start * 1000)}:all=1[roar2];` +
  `[nar][mus][roar][roar2]amix=inputs=4:normalize=0:duration=longest,atrim=0:${D},loudnorm=I=-14:TP=-1.5[a]`,
  "-map", "[v]", "-map", "[a]", "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-t", String(D), "-movflags", "+faststart", seg("tornado-v3.mp4")]);

const times = [0.3, 3, 7, 15, 20, 24, 29, 35, 41];
const ins = [];
times.forEach((t, i) => { ff(["-ss", String(t), "-i", seg("tornado-v3.mp4"), "-frames:v", "1", "-vf", "scale=216:384", seg(`h${i}.jpg`)]); ins.push("-i", seg(`h${i}.jpg`)); });
ff([...ins, "-filter_complex", `hstack=${times.length}`, seg("strip.jpg")]);
console.log(`v3 ${D.toFixed(2)} s, ${chunks.length} caption chunks`);
