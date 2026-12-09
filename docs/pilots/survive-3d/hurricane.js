// "Can You Survive Every Hurricane Category?" — free 3D Short (three.js + Edge voice + ffmpeg).
// Facts: NOAA NHC Saffir-Simpson Hurricane Wind Scale, www.nhc.noaa.gov/aboutsshws.php (read 7 Dec 2026).
// usage: node hurricane.js <workdir>   (needs ./node_modules/three and a static server on :8765 serving this folder)
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "../../..");
const W = path.resolve(process.argv[2] || "work"); fs.mkdirSync(W, { recursive: true });
const probe = (f) => +cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();

const LINES = [
  "This is a Category 5 hurricane. Could you survive it?",
  "Let's start at Category 1.",
  "Winds up to 153 kilometers an hour. Shingles rip off, and the power is out for days.",
  "Category 2. Up to 177. Major roof damage, and fallen trees block the roads.",
  "Category 3. Up to 208. Roofs are torn away. No power or water for days to weeks.",
  "Category 4. Up to 251. Walls can collapse, and whole neighborhoods are cut off.",
  "Category 5. Over 252 kilometers an hour. Most homes are destroyed. The area can be uninhabitable for months.",
  "And this scale only measures wind. It ignores storm surge, floods and tornadoes, which every category can bring. Which category would you stay for?",
];

async function narration() {
  const cache = path.join(W, "narration.json");
  if (fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache, "utf8"));
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  if (proxy) {
    const id = require.resolve("msedge-tts", { paths: [ROOT] }); const tts = require(id);
    const { HttpsProxyAgent } = require(require.resolve("https-proxy-agent", { paths: [ROOT] }));
    const Base = tts.MsEdgeTTS;
    require.cache[id].exports = { ...tts, MsEdgeTTS: class extends Base { constructor(o) { super({ ...(o || {}), agent: new HttpsProxyAgent(proxy) }); } } };
  }
  const { narrate } = require(path.join(ROOT, "lib/edge-narration"));
  const r = await narrate({ lines: LINES, voice: "en-US-AndrewNeural", rate: "+6%", out: path.join(W, "voice.mp3"), probe });
  const out = { file: r.file, durationSec: r.durationSec, lineTimes: r.lineTimes, words: r.words, mode: r.mode };
  fs.writeFileSync(cache, JSON.stringify(out, null, 1));
  return out;
}

// Caption chunks from the SCRIPT tokens (keeps punctuation), timed by Edge word boundaries via char alignment.
function chunks(nar) {
  const nz = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
  let str = "", owner = [];
  nar.words.forEach((w, i) => { const n = nz(w.text); str += n; owner.push(...Array(n.length).fill(i)); });
  let pos = 0; const toks = [];
  LINES.forEach((line, li) => line.split(/\s+/).forEach((tok) => {
    const n = nz(tok); const at = n ? str.indexOf(n, pos) : -1;
    const s = at >= 0 ? nar.words[owner[at]].start : (toks.length ? toks[toks.length - 1].s : 0);
    if (at >= 0) pos = at + n.length;
    toks.push({ t: tok, s, li });
  }));
  const out = []; let cur = [];
  toks.forEach((k, i) => {
    cur.push(k);
    const next = toks[i + 1];
    if (!next || cur.length >= 4 || /[.,?!]$/.test(k.t) || next.li !== k.li) { out.push(cur); cur = []; }
  });
  return out.map((ws, i, a) => ({ a: ws[0].s, b: i + 1 < a.length ? a[i + 1][0].s : nar.durationSec + 1, words: ws.map((w) => ({ t: w.t, s: w.s })) }));
}

(async () => {
  const nar = await narration();
  const L = nar.lineTimes, wd = nar.words;
  const firstWordIn = (li, re) => { const ws = wd.filter((w) => w.start >= L[li].start - 0.05 && w.start < L[li].end); return (ws.find((w) => re.test(w.text)) || ws[0]).start; };
  // Category events keyed to the spoken words.
  const ev = [
    { t: 0, cat: 5, show: 5 },
    { t: L[1].start, cat: 1, show: 1 },
    { t: firstWordIn(3, /^Category/), cat: 2, show: 2 },
    { t: firstWordIn(4, /^Category/), cat: 3, show: 3 },
    { t: firstWordIn(5, /^Category/), cat: 4, show: 4 },
    { t: firstWordIn(6, /^Category/), cat: 5, show: 5 },
    { t: L[7].start, cat: 5, show: 0, outro: true },
  ];
  const marks = { surge: firstWordIn(7, /^surge/), floods: firstWordIn(7, /^floods/), tornadoes: firstWordIn(7, /^tornadoes/), which: firstWordIn(7, /^Which/) };
  const dur = nar.durationSec + 0.6;
  const TL = { ev, marks, caps: chunks(nar), dur };
  fs.writeFileSync(path.join(W, "timeline.json"), JSON.stringify(TL, null, 1));
  console.log("voice", nar.mode, nar.durationSec.toFixed(2), "s");

  // frames
  const { chromium } = require("playwright");
  const fr = path.join(W, "frames"); fs.rmSync(fr, { recursive: true, force: true }); fs.mkdirSync(fr);
  const b = await chromium.launch({ args: ["--use-angle=swiftshader", "--enable-unsafe-swiftshader", "--ignore-gpu-blocklist"] });
  const p = await b.newPage({ viewport: { width: 1080, height: 1920 } });
  p.on("console", (m) => m.type() === "error" && console.log("ERR", m.text()));
  await p.goto("http://127.0.0.1:8765/hurricane.html"); await p.waitForFunction(() => window.ready, null, { timeout: 30000 });
  await p.evaluate((tl) => { window.TL = tl; }, TL);
  const N = Math.ceil(dur * 30);
  for (let i = 0; i < N; i++) { await p.evaluate((t) => window.renderAt(t), i / 30); await p.screenshot({ path: path.join(fr, String(i).padStart(5, "0") + ".png") }); }
  await b.close();

  // wind bed: brown noise, louder with each category (volume steps follow the events), well under the voice
  const vol = ev.map((e, i) => `between(t,${e.t.toFixed(2)},${(ev[i + 1] ? ev[i + 1].t : dur + 1).toFixed(2)})*${(0.10 + 0.07 * (e.outro ? 3 : e.cat)).toFixed(2)}`).join("+");
  const out = path.join(__dirname, "hurricane-v1.mp4");
  cp.execFileSync("ffmpeg", ["-nostdin", "-y", "-v", "error", "-framerate", "30", "-i", path.join(fr, "%05d.png"), "-i", nar.file,
    "-f", "lavfi", "-t", String(dur), "-i", "anoisesrc=color=brown:sample_rate=48000:seed=7",
    "-filter_complex", `[2:a]lowpass=f=700,highpass=f=60,volume='${vol}':eval=frame,afade=t=in:d=0.3,afade=t=out:st=${(dur - 0.8).toFixed(2)}:d=0.8[wind];[1:a]aresample=48000,apad[v];[v][wind]amix=inputs=2:duration=shortest:normalize=0,atrim=0:${dur.toFixed(2)},loudnorm=I=-14:TP=-1.5:LRA=11[a]`,
    "-map", "0:v", "-map", "[a]", "-c:v", "libx264", "-preset", "slow", "-crf", "18", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "192k", "-ar", "48000", "-movflags", "+faststart", "-shortest", out]);
  console.log("wrote", out, probe(out).toFixed(2), "s");
})();
