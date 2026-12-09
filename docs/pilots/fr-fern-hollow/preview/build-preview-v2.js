#!/usr/bin/env node
"use strict";
// Preview v2 of "How Clogged Drains Helped Bring Down a Bridge" (16:9). Opens on the mechanism:
// question + an original diagram of water going the wrong way in the first frame; by ~25 s the viewer has
// seen how water reached the steel and why that matters. No injury card, no vehicle markings.
// Free tools only: NTSB PDF (public domain) + pdfimages, repo Edge narration, Playwright, ffmpeg.
//   node docs/pilots/fr-fern-hollow/preview/build-preview-v2.js <work dir>
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const W = path.resolve(process.argv[2] || path.join(__dirname, "work-v2"));
fs.mkdirSync(W, { recursive: true });
const sh = (cmd, args) => cp.execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"] }).toString();
const ff = (args) => cp.execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const probe = (f) => Number(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).trim());

// Each line maps to the claim table in 02-anlatim-metni.md (page badges below).
const LINES = [
  "How does a clogged drain help bring down a bridge?",                                                        // question
  "Rain was supposed to leave through drains and pipes, away from the steel.",                                 // C09 p. xi
  "But the drains clogged. Water seeped through the deck, ran down the steel legs, and pooled at their feet.", // C10 p. 79, C12 p. 75
  "That matters: this steel protects itself with a layer of rust, but only if it dries out.",                 // C15 p. 59
  "Wet steel never forms that layer. It just keeps losing metal.",                                            // C16/C17 p. 59, 79
  "After the collapse, much of one leg's tie plate had only about an eighth of its thickness left.",          // C22 p. 74
  "But the drains were only the start. The NTSB's probable cause is the city's failure to act on repeated maintenance and repair recommendations.", // C32 p. xviii
  "This is the Fern Hollow Bridge in Pittsburgh, January 2022.",                                              // C01, photo fig. 1
  "Here is the full chain, step by step, with the report's pages on screen.",
];

const C = { bg: "#0B1118", water: "#4FA3FF", rust: "#E07A2E", steel: "#B8C2CC", ok: "#7CFF8A", bad: "#FF4D4D", gold: "#FFD23F" };

function diagram(o) {
  // side view, not to scale. o: {intent, clog, seep, leg, pool, tie, dim}
  const rain = Array.from({ length: 26 }, (_, i) => `<line x1="${200 + i * 60}" y1="${250 + (i % 3) * 18}" x2="${190 + i * 60}" y2="${285 + (i % 3) * 18}" stroke="${C.water}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`).join("");
  const arrow = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
  const lbl = (x, y, t, col, w = 520) => `<foreignObject x="${x}" y="${y}" width="${w}" height="140"><div xmlns="http://www.w3.org/1999/xhtml" style="font:700 34px Inter;color:#fff;background:rgba(8,12,18,.88);border-left:6px solid ${col};padding:10px 16px;border-radius:8px;display:inline-block;line-height:1.2">${t}</div></foreignObject>`;
  let s = `<svg width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;opacity:${o.dim ? 0.28 : 1}">
  <defs>${arrow("ag", C.ok)}${arrow("ab", C.water)}</defs>
  ${rain}
  <path d="M0,960 L560,960 Q900,900 1180,940 L1920,920 L1920,1080 L0,1080 z" fill="#1C2630"/>
  <rect x="160" y="360" width="1600" height="40" fill="#5A6570"/>
  <rect x="160" y="400" width="1600" height="48" fill="#8894A0"/>
  <line x1="980" y1="448" x2="1270" y2="890" stroke="${C.steel}" stroke-width="58"/>
  <line x1="1700" y1="448" x2="1420" y2="890" stroke="${C.steel}" stroke-width="58" opacity=".45"/>
  <rect x="1200" y="890" width="300" height="70" fill="#6B6B6B"/>
  <rect x="742" y="356" width="36" height="48" fill="${C.bg}"/>
  <path d="M760,448 L760,800 Q760,860 690,900 L600,950" fill="none" stroke="#7A848E" stroke-width="22" stroke-linecap="round"/>
  <text x="560" y="640" font-family="Inter" font-weight="600" font-size="28" fill="#B8C2CC">downspout</text>
  <text x="1040" y="700" font-family="Inter" font-weight="600" font-size="28" fill="#B8C2CC" transform="rotate(57 1040 700)">steel leg</text>`;
  if (o.intent) s += `<path d="M640,350 L745,350 L760,420 L760,790 Q758,850 690,895 L600,945" fill="none" stroke="${C.ok}" stroke-width="8" stroke-dasharray="22 14" marker-end="url(#ag)"/>`;
  if (o.clog) s += `${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${748 + (i % 3) * 12}" cy="${352 + Math.floor(i / 3) * 14}" r="11" fill="#7A5A2E"/>`).join("")}
    <g stroke="${C.bad}" stroke-width="10" stroke-linecap="round"><line x1="730" y1="520" x2="790" y2="580"/><line x1="790" y1="520" x2="730" y2="580"/></g>
    <rect x="780" y="352" width="260" height="10" rx="5" fill="${C.water}" opacity=".9"/>`;
  if (o.seep) s += `${[0, 1, 2].map((i) => `<path d="M${1000 + i * 18},${470 + i * 26} q-8,14 0,22 q8,-8 0,-22z" fill="${C.water}"/>`).join("")}`;
  if (o.leg) s += `<line x1="1010" y1="500" x2="1236" y2="845" stroke="${C.water}" stroke-width="10" stroke-linecap="round" marker-end="url(#ab)"/>`;
  if (o.pool) s += `<ellipse cx="1250" cy="890" rx="120" ry="20" fill="${C.water}" opacity=".85"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${1170 + i * 38}" cy="${884 + (i % 2) * 8}" r="9" fill="#7A5A2E"/>`).join("")}`;
  if (o.tie) s += `<rect x="1222" y="842" width="96" height="22" fill="${C.rust}" stroke="${C.gold}" stroke-width="4" transform="rotate(-33 1270 853)"/>`;
  // step labels
  if (o.intent) s += lbl(170, 470, "Designed path: drain → pipe →<br>away from the steel", C.ok, 560);
  if (o.clog && o.n >= 1) s += lbl(330, 690, "① drain clogged", C.bad, 360);
  if (o.seep && o.n >= 2) s += lbl(1080, 250, "② water seeps through the deck", C.water, 620);
  if (o.leg && o.n >= 3) s += lbl(1330, 560, "③ runs down the leg", C.water, 480);
  if (o.pool && o.n >= 4) s += lbl(1350, 760, "④ pools at the foot<br>with leaves and dirt", C.water, 500);
  return s + "</svg>";
}

async function main() {
  const pdf = path.join(W, "HIR2402.pdf");
  if (!fs.existsSync(pdf)) sh("curl", ["-sL", "-A", "Mozilla/5.0", "-o", pdf, "https://www.ntsb.gov/investigations/AccidentReports/Reports/HIR2402.pdf"]);
  if (!fs.existsSync(path.join(W, "fig1-000.jpg"))) sh("pdfimages", ["-j", "-f", "21", "-l", "21", pdf, path.join(W, "fig1")]);
  const photo = path.join(W, "fig1-000.jpg");

  const narJson = path.join(W, "narration.json");
  let nar;
  if (fs.existsSync(narJson)) nar = JSON.parse(fs.readFileSync(narJson, "utf8"));
  else {
    const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
    if (proxy) { // in a proxied container the Edge WebSocket must use HTTPS_PROXY; lib/ is not changed
      const id = require.resolve("msedge-tts", { paths: [ROOT] });
      const tts = require(id);
      const { HttpsProxyAgent } = require(require.resolve("https-proxy-agent", { paths: [ROOT] }));
      const Base = tts.MsEdgeTTS;
      require.cache[id].exports = { ...tts, MsEdgeTTS: class extends Base { constructor(o) { super({ ...(o || {}), agent: new HttpsProxyAgent(proxy) }); } } };
    }
    const { narrate } = require(path.join(ROOT, "lib/edge-narration"));
    const r = await narrate({ lines: LINES, voice: "en-US-AndrewNeural", rate: "+6%", out: path.join(W, "narration.mp3"), probe });
    nar = { mode: r.mode, durationSec: r.durationSec, lineTimes: r.lineTimes };
    fs.writeFileSync(narJson, JSON.stringify(nar, null, 1));
  }
  const T = nar.lineTimes, D = nar.durationSec + 0.6;
  console.log(`narration ${nar.mode} ${nar.durationSec.toFixed(2)} s; lines start at ${T.map((t) => t.start.toFixed(1)).join(", ")}`);

  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const css = `*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;font-family:Inter,sans-serif;position:relative;overflow:hidden;color:#fff}
    .badge{position:absolute;top:44px;right:48px;background:rgba(10,14,20,.85);border:2px solid ${C.gold};color:${C.gold};font:600 30px Inter;padding:10px 20px;border-radius:10px}
    .label{position:absolute;left:48px;bottom:30px;font:600 22px Inter;color:rgba(255,255,255,.85);background:rgba(0,0,0,.55);padding:6px 12px;border-radius:6px;letter-spacing:.04em}
    .title{position:absolute;left:72px;top:56px;font:800 64px Inter;line-height:1.12}
    .small{position:absolute;left:72px;top:60px;font:700 40px Inter;color:#B8C2CC}`;
  const frame = async (name, body, bg = C.bg) => {
    await page.setContent(`<html><head><style>${css}body{background:${bg}}</style></head><body>${body}</body></html>`);
    await page.screenshot({ path: path.join(W, `${name}.png`), omitBackground: bg === "transparent" });
  };
  const badge = (t) => `<div class="badge">NTSB report · p. ${t}</div>`;
  const ill = (t = "ILLUSTRATION · not to scale") => `<div class="label">${t}</div>`;
  const wrong = { clog: 1, seep: 1, leg: 1, pool: 1, n: 4 };

  // f0: question + wrong water path, together from frame 1
  await frame("f0", diagram({ ...wrong, n: 0 }) + `<div class="title">How does a <span style="color:${C.water}">clogged drain</span><br>help bring down a bridge?</div>` + ill());
  await frame("f1", diagram({ intent: 1 }) + `<div class="small">How the drainage was designed to work</div>` + badge("xi") + ill());
  for (let k = 1; k <= 4; k++) await frame(`f2_${k}`, diagram({ clog: 1, seep: k >= 2, leg: k >= 3, pool: k >= 4, n: k }) + `<div class="small">What happened instead</div>` + badge(k <= 2 ? "79" : "75") + ill());

  const bar = (label, pct, col, note) => `<div style="margin:26px 0"><div style="font:700 36px Inter;margin-bottom:12px">${label}</div><div style="width:860px;height:64px;background:rgba(255,255,255,.08);border-radius:8px"><div style="width:${pct}%;height:64px;background:${col};border-radius:8px"></div></div><div style="font:600 30px Inter;color:#B8C2CC;margin-top:8px">${note}</div></div>`;
  const steelPanel = (x, head, headCol, layer, steelH, cap, on) => `<div style="position:absolute;left:${x}px;top:250px;width:780px;height:640px;border-radius:20px;border:4px solid ${headCol};background:rgba(255,255,255,${on ? 0.05 : 0.01});opacity:${on ? 1 : 0.22};padding:36px">
    <div style="font:800 44px Inter;color:${headCol}">${head}</div>
    <div style="position:absolute;left:60px;right:60px;top:220px;height:${layer.h}px;background:${layer.c};${layer.dash ? "background-image:repeating-linear-gradient(90deg,transparent 0 30px,#0B1118 30px 42px);" : ""}border-radius:6px"></div>
    <div style="position:absolute;left:60px;right:60px;top:${220 + layer.h}px;height:${steelH}px;background:${C.steel};border-radius:4px"></div>
    <div style="position:absolute;left:36px;right:36px;bottom:36px;font:600 36px Inter;line-height:1.25">${cap}</div></div>`;
  const good = steelPanel(120, "Wet → dry → wet", C.ok, { h: 26, c: "#7A4A22" }, 180, "Dense rust layer forms and<br>protects the steel", true);
  await frame("f3", `<div class="small">Why the water mattered: this steel needs to dry out</div>` + good + steelPanel(1020, "Always wet", C.bad, { h: 40, c: C.rust, dash: 1 }, 70, "No protective layer.<br>Metal keeps thinning", false) + badge("59") + ill());
  await frame("f4", `<div class="small">Why the water mattered: this steel needs to dry out</div>` + good.replace("opacity:1", "opacity:.45") + steelPanel(1020, "Always wet: leaves, dirt, road salt", C.bad, { h: 40, c: C.rust, dash: 1 }, 70, "No protective layer.<br>Metal keeps thinning", true) + badge("59 · 79") + ill());
  const inset = `<div style="position:absolute;left:1060px;top:300px;width:800px;height:450px;overflow:hidden;border-radius:16px;border:2px solid rgba(255,255,255,.15)"><div style="position:absolute;left:-1150px;top:-620px;width:1920px;height:1080px;transform:scale(1.4);transform-origin:1250px 870px">${diagram({ ...wrong, tie: 1, n: 0 })}</div></div><div style="position:absolute;left:1080px;top:770px;font:700 32px Inter;color:${C.gold}">▲ tie plate: holds the leg's base together</div>`;
  await frame("f5", inset + `<div style="position:absolute;left:96px;top:200px"><div style="font:800 52px Inter;margin-bottom:24px">Southwest leg · transverse tie plate</div>${bar("Thickness as built", 100, C.steel, "0.75 in. (design plan)")}${bar("What was left across much of it", 12.5, C.rust, "about 12.5% — roughly one eighth")}</div>` + badge("74") + ill("ILLUSTRATION · proportions from NTSB"));
  const box = (t, col, sub) => `<div style="width:340px;height:170px;border-radius:16px;border:4px solid ${col};display:flex;flex-direction:column;justify-content:center;padding:0 24px"><div style="font:700 36px Inter;line-height:1.15">${t}</div>${sub ? `<div style="font:600 24px Inter;color:${col};margin-top:8px">${sub}</div>` : ""}</div>`;
  const arr = `<div style="font:800 52px Inter;color:#B8C2CC">→</div>`;
  await frame("f6", `<div class="small">Not the drains alone</div><div style="position:absolute;top:190px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:18px">${box("Clogged drains", C.water, "where it starts")}${arr}${box("Water on the legs", C.water)}${arr}${box("Corrosion", C.rust)}${arr}${box("Tie plate fails", C.bad)}</div>
    <div style="position:absolute;left:150px;right:150px;top:470px;border-left:8px solid ${C.gold};background:rgba(255,255,255,.06);padding:36px 44px;border-radius:12px"><div style="font:700 30px Inter;color:${C.gold};margin-bottom:14px">NTSB PROBABLE CAUSE (excerpt)</div><div style="font:600 42px Inter;line-height:1.3">“…corrosion and section loss resulting from the City of Pittsburgh’s failure to act on repeated maintenance and repair recommendations from inspection reports.”</div><div style="font:600 28px Inter;color:#B8C2CC;margin-top:20px">Also contributing: inspection quality, fracture-critical identification, load ratings, state oversight (p. 103)</div></div>` + badge("xviii"));
  await frame("band", `<div style="position:absolute;left:0;right:0;bottom:120px;height:120px;background:linear-gradient(90deg,rgba(8,12,18,.92),rgba(8,12,18,.55));display:flex;align-items:center;padding-left:72px;font:700 52px Inter">Fern Hollow Bridge <span style="color:${C.gold};margin:0 22px">·</span> Pittsburgh <span style="color:${C.gold};margin:0 22px">·</span> January 28, 2022</div><div style="position:absolute;right:48px;bottom:36px;font:500 24px Inter;color:rgba(255,255,255,.85);text-shadow:0 1px 3px #000">Photo: NTSB, figure 1</div>`, "transparent");
  const steps = ["Where the water went", "Why the steel corroded", "How the leg weakened", "The decisions around it"];
  const cols = [C.water, C.rust, C.steel, C.gold];
  for (let k = 1; k <= 4; k++) {
    const boxes = steps.map((s, i) => `<div style="width:380px;height:220px;border-radius:18px;border:4px solid ${cols[i]};background:${i < k ? "rgba(255,255,255,.06)" : "transparent"};opacity:${i < k ? 1 : 0.18};display:flex;flex-direction:column;justify-content:center;padding:0 28px"><div style="font:800 34px Inter;color:${cols[i]}">STEP ${i + 1}</div><div style="font:700 40px Inter;margin-top:10px;line-height:1.15">${s}</div></div>`).join(`<div style="font:800 60px Inter;color:rgba(255,255,255,.6)">→</div>`);
    await frame(`chain${k}`, `<div style="position:absolute;top:220px;left:0;right:0;text-align:center;font:800 64px Inter">The failure chain</div><div style="position:absolute;top:420px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:22px">${boxes}</div><div style="position:absolute;bottom:120px;left:0;right:0;text-align:center;font:600 34px Inter;color:#B8C2CC">Source: NTSB Highway Investigation Report HIR-24/02</div>` + ill());
  }
  await browser.close();

  // timeline (still segments) from measured line times
  const s = (i) => T[i].start;
  const L2 = T[2].end - T[2].start;
  const seg = [
    ["f0", 0, s(1)], ["f1", s(1), s(2)],
    ["f2_1", s(2), s(2) + L2 * 0.22], ["f2_2", s(2) + L2 * 0.22, s(2) + L2 * 0.45], ["f2_3", s(2) + L2 * 0.45, s(2) + L2 * 0.72], ["f2_4", s(2) + L2 * 0.72, s(3)],
    ["f3", s(3), s(4)], ["f4", s(4), s(5)], ["f5", s(5), s(6)], ["f6", s(6), s(7)],
    ["PHOTO", s(7), s(8)],
    ["chain1", s(8), s(8) + 1.0], ["chain2", s(8) + 1.0, s(8) + 2.0], ["chain3", s(8) + 2.0, s(8) + 3.0], ["chain4", s(8) + 3.0, D],
  ];
  const parts = [];
  seg.forEach(([n, a, b], i) => {
    const len = Math.max(0.2, b - a), out = path.join(W, `seg${String(i).padStart(2, "0")}.mp4`), frames = Math.round(len * 30);
    if (n === "PHOTO") {
      ff(["-loop", "1", "-i", photo, "-loop", "1", "-i", path.join(W, "band.png"), "-filter_complex",
        `[0:v]scale=3840:-2,crop=3840:2160:0:200,zoompan=z='1+0.06*on/${frames}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=30[p];[p][1:v]overlay=0:0,format=yuv420p`,
        "-frames:v", String(frames), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", out]);
    } else {
      ff(["-loop", "1", "-i", path.join(W, `${n}.png`), "-vf", `fps=30,format=yuv420p${i > 0 && !n.startsWith("f2_") && !n.startsWith("chain") || n === "chain1" || n === "f2_1" ? ",fade=t=in:st=0:d=0.25" : ""}`, "-frames:v", String(frames), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", out]);
    }
    parts.push(out);
  });
  fs.writeFileSync(path.join(W, "list.txt"), parts.map((p) => `file '${p}'`).join("\n") + "\n");
  ff(["-f", "concat", "-safe", "0", "-i", path.join(W, "list.txt"), "-c", "copy", path.join(W, "base.mp4")]);
  const final = path.join(W, "fern-hollow-preview-v2.mp4");
  ff(["-i", path.join(W, "base.mp4"), "-i", path.join(W, "narration.mp3"), "-filter_complex", `[1:a]apad,atrim=0:${D.toFixed(2)},loudnorm=I=-14:TP=-1.5[a]`,
    "-map", "0:v", "-map", "[a]", "-t", D.toFixed(2), "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", final]);
  console.log(`preview ${probe(final).toFixed(2)} s`);
  fs.writeFileSync(path.join(W, "timeline.json"), JSON.stringify(seg.map(([n, a, b]) => ({ n, a: +a.toFixed(2), b: +b.toFixed(2) })), null, 1));
}
main().catch((err) => { console.error(err.message); process.exit(1); });
