#!/usr/bin/env node
"use strict";
// Full review draft (16:9) of "How Clogged Drains Helped Bring Down a Bridge" for Failure Reconstructed.
// Not a publish approval. Free tools only: NTSB PDF (public domain) + pdfimages, the repo's Edge narration,
// Playwright/Chromium for original diagrams and cards, ffmpeg. Narration lines and claims: script.js.
//   node docs/pilots/fr-fern-hollow/full/build-full.js <work dir> [--srt-only]
// Outputs in <work dir>: fern-hollow-draft.mp4, fern-hollow-draft.srt, thumbnail-A.png, timeline.json
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const HERE = __dirname;
const ROOT = path.resolve(HERE, "..", "..", "..", "..");
const W = path.resolve(process.argv[2] || path.join(HERE, "work"));
const FRAMES = path.join(W, "frames");
fs.mkdirSync(FRAMES, { recursive: true });
const SECTIONS = require("./script.js");
const sh = (cmd, args) => cp.execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"], maxBuffer: 1 << 26 }).toString();
const ff = (args) => cp.execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const probe = (f) => Number(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).trim());
const SECTION_GAP = 1.3; // silence between sections (s)
const GAP_AFTER = { 0: 0.3 }; // shorter pause after the opening question (owner revision, 6 Dec)
const gapAfter = (si) => (GAP_AFTER[si] ?? SECTION_GAP);
const TAIL = 4.0;        // end-card hold after the last line (s)
const C = { bg: "#0B1118", water: "#4FA3FF", rust: "#E07A2E", steel: "#B8C2CC", ok: "#7CFF8A", bad: "#FF4D4D", gold: "#FFD23F", mute: "#8B97A3" };

// ---------- claim -> printed page, from the table in 02 ----------
function claimPages() {
  const md = fs.readFileSync(path.join(HERE, "..", "02-anlatim-metni.md"), "utf8");
  const map = {};
  for (const row of md.split("\n")) {
    const m = row.match(/^\| (C\d\d) \|[^|]*\| ([^|]*)\|/);
    if (!m) continue;
    map[m[1]] = [...m[2].matchAll(/s\. ([^/;]+?) \//g)].map((x) => x[1].trim());
  }
  return map;
}
const PAGES = claimPages();
const pagesOf = (claims) => [...new Set(claims.flatMap((c) => PAGES[c] || []))];

// ---------- narration (one Edge request group per section; cached) ----------
async function narration() {
  const cache = path.join(W, "narration.json");
  if (fs.existsSync(cache)) return JSON.parse(fs.readFileSync(cache, "utf8"));
  const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
  if (proxy) { // proxied container: Edge WebSocket must use HTTPS_PROXY (lib/ unchanged)
    const id = require.resolve("msedge-tts", { paths: [ROOT] });
    const tts = require(id);
    const { HttpsProxyAgent } = require(require.resolve("https-proxy-agent", { paths: [ROOT] }));
    const Base = tts.MsEdgeTTS;
    require.cache[id].exports = { ...tts, MsEdgeTTS: class extends Base { constructor(o) { super({ ...(o || {}), agent: new HttpsProxyAgent(proxy) }); } } };
  }
  const { narrate } = require(path.join(ROOT, "lib/edge-narration"));
  const out = { sections: [] };
  for (const [si, sec] of SECTIONS.entries()) {
    const file = path.join(W, `nar-${si}.mp3`);
    const r = await narrate({ lines: sec.lines.map((l) => l[1]), voice: "en-US-AndrewNeural", rate: "+6%", out: file, probe });
    out.sections.push({ file, mode: r.mode, durationSec: probe(file), lineTimes: r.lineTimes, words: r.words });
    console.log(`section ${si} ${r.mode} ${probe(file).toFixed(1)} s`);
  }
  fs.writeFileSync(cache, JSON.stringify(out));
  return out;
}

// ---------- drawing helpers ----------
const arrowDef = (id, col) => `<marker id="${id}" viewBox="0 0 10 10" refX="5" refY="5" markerWidth="5" markerHeight="5" orient="auto-start-reverse"><path d="M0,0 L10,5 L0,10 z" fill="${col}"/></marker>`;
const lbl = (x, y, t, col, w = 520) => `<foreignObject x="${x}" y="${y}" width="${w}" height="140"><div xmlns="http://www.w3.org/1999/xhtml" style="font:700 34px Inter;color:#fff;background:rgba(8,12,18,.88);border-left:6px solid ${col};padding:10px 16px;border-radius:8px;display:inline-block;line-height:1.2">${t}</div></foreignObject>`;
// Side view of one bridge leg under the deck (not to scale). The seep point is at x=1060 on the girder
// underside; drops fall to the leg (x=1060, y=570) and run down it to the foot (1236, 845).
function diagram(o) {
  const rain = Array.from({ length: 26 }, (_, i) => `<line x1="${200 + i * 60}" y1="${250 + (i % 3) * 18}" x2="${190 + i * 60}" y2="${285 + (i % 3) * 18}" stroke="${C.water}" stroke-width="4" stroke-linecap="round" opacity=".7"/>`).join("");
  let s = `<svg width="1920" height="1080" viewBox="0 0 1920 1080" xmlns="http://www.w3.org/2000/svg" style="position:absolute;inset:0;opacity:${o.dim || 1}">
  <defs>${arrowDef("ag", C.ok)}${arrowDef("ab", C.water)}</defs>${rain}
  <path d="M0,960 L560,960 Q900,900 1180,940 L1920,920 L1920,1080 L0,1080 z" fill="#1C2630"/>
  <rect x="160" y="360" width="1600" height="40" fill="#5A6570"/><rect x="160" y="400" width="1600" height="48" fill="#8894A0"/>
  <line x1="980" y1="448" x2="1270" y2="890" stroke="${C.steel}" stroke-width="58"/>
  <line x1="1700" y1="448" x2="1420" y2="890" stroke="${C.steel}" stroke-width="58" opacity=".45"/>
  <rect x="1200" y="890" width="300" height="70" fill="#6B6B6B"/>
  <rect x="742" y="356" width="36" height="48" fill="${C.bg}"/>
  <path d="M760,448 L760,800 Q760,860 690,900 L600,950" fill="none" stroke="#7A848E" stroke-width="22" stroke-linecap="round"/>
  <text x="560" y="640" font-family="Inter" font-weight="600" font-size="28" fill="#B8C2CC">downspout</text>
  <text x="930" y="760" font-family="Inter" font-weight="600" font-size="28" fill="#B8C2CC" transform="rotate(57 930 760)">steel leg</text>`;
  if (o.intent) s += `<path d="M640,350 L745,350 L760,420 L760,790 Q758,850 690,895 L600,945" fill="none" stroke="${C.ok}" stroke-width="8" stroke-dasharray="22 14" marker-end="url(#ag)"/>`;
  if (o.clog) s += `${[0, 1, 2, 3, 4, 5].map((i) => `<circle cx="${748 + (i % 3) * 12}" cy="${352 + Math.floor(i / 3) * 14}" r="11" fill="#7A5A2E"/>`).join("")}
    <g stroke="${C.bad}" stroke-width="10" stroke-linecap="round"><line x1="730" y1="520" x2="790" y2="580"/><line x1="790" y1="520" x2="730" y2="580"/></g>
    <rect x="780" y="352" width="300" height="10" rx="5" fill="${C.water}" opacity=".9"/>`;
  if (o.seep) s += `<circle cx="1060" cy="450" r="12" fill="${C.water}" stroke="#fff" stroke-width="3"/>
    <line x1="1060" y1="470" x2="1060" y2="555" stroke="${C.water}" stroke-width="5" stroke-dasharray="4 14" stroke-linecap="round"/>`;
  if (o.leg) s += `<line x1="1068" y1="580" x2="1236" y2="845" stroke="${C.water}" stroke-width="10" stroke-linecap="round" marker-end="url(#ab)"/>`;
  if (o.pool) s += `<ellipse cx="1250" cy="890" rx="120" ry="20" fill="${C.water}" opacity=".85"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${1170 + i * 38}" cy="${884 + (i % 2) * 8}" r="9" fill="#7A5A2E"/>`).join("")}`;
  if (o.tie) s += `<rect x="1222" y="842" width="96" height="22" fill="${C.rust}" stroke="${C.gold}" stroke-width="4" transform="rotate(-33 1270 853)"/>`;
  if (o.intent) s += lbl(170, 470, "Designed path: drain → pipe →<br>away from the steel", C.ok, 560);
  if (o.clog && o.n >= 1) s += lbl(330, 690, "① drain clogged", C.bad, 360);
  if (o.seep && o.n >= 2) s += lbl(1110, 230, "② seeps through the deck,<br>drips onto the leg", C.water, 560);
  if (o.leg && o.n >= 3) s += lbl(1330, 620, "③ runs down the leg", C.water, 480);
  if (o.pool && o.n >= 4) s += lbl(1350, 760, "④ pools at the foot<br>with leaves and dirt", C.water, 500);
  return s + "</svg>";
}
const DROP_FRAMES = new Set(["f0", "f2_2", "f2_3", "f2_4"]); // animated drops overlaid on these
// Sub-frames switched on the spoken word (owner revision, 6 Dec): [frame, first word] per line
const SPLITS = {
  f5: [["f5a"], ["f5b", "across"], ["f5c", "only"]],
  fQ: [["fQa"], ["fQb", "so"]],
  d1: [["d1a"], ["d1b", "girders"], ["d1c", "slanted"]],
  d2: [["d1c"], ["d2b", "tie"], ["d2c", "tension"]],
  d3: [["d2c"], ["d3b", "backup"], ["d3c", "fracture"]],
};
const CUT_AT_SPEECH_END = new Set(["fQ"]);

// K-frame side view (not to scale). o: {deck, leg, plate, tension, nobackup, fcm} = highlighted parts
function kframe(o) {
  const G = C.gold, dimDeck = o.leg || o.plate ? 0.55 : 1;
  const plate = `<g transform="rotate(32 585 800)"><rect x="535" y="789" width="100" height="22" fill="${C.rust}" stroke="${o.plate ? G : "none"}" stroke-width="6"/></g>`;
  let svg = `<svg width="1920" height="1080" style="position:absolute;inset:0"><defs>${arrowDef("ar", C.bad)}</defs>
    <path d="M0,560 Q300,560 520,860 L1400,860 Q1620,560 1920,560 L1920,1080 L0,1080z" fill="#1C2630"/>
    <g opacity="${o.deck ? 1 : dimDeck}"><rect x="120" y="370" width="1680" height="30" fill="#5A6570"/><rect x="120" y="400" width="1680" height="56" fill="#8894A0"/>
    ${o.deck ? `<rect x="112" y="362" width="1696" height="102" fill="none" stroke="${G}" stroke-width="6" rx="6"/>` : ""}</g>
    <line x1="1120" y1="456" x2="1360" y2="840" stroke="${C.steel}" stroke-width="54" opacity="${o.leg || o.plate ? 0.45 : 1}"/>
    <line x1="800" y1="456" x2="560" y2="840" stroke="${C.steel}" stroke-width="54"/>
    ${o.leg ? `<line x1="800" y1="456" x2="560" y2="840" stroke="${G}" stroke-width="66" opacity=".35"/>` : ""}
    <rect x="470" y="840" width="170" height="60" fill="#6B6B6B"/><rect x="1280" y="840" width="170" height="60" fill="#6B6B6B"/>
    ${o.plate ? plate : ""}
    ${o.plate ? `<circle cx="585" cy="800" r="78" fill="none" stroke="${G}" stroke-width="5"/>` : ""}
    ${o.tension ? `<g transform="rotate(32 585 800)"><line x1="520" y1="800" x2="440" y2="800" stroke="${C.bad}" stroke-width="10" marker-end="url(#ar)"/><line x1="650" y1="800" x2="730" y2="800" stroke="${C.bad}" stroke-width="10" marker-end="url(#ar)"/></g>` : ""}
    </svg>`;
  const tag = (x, y, t, col = G, w = 560) => `<div style="position:absolute;left:${x}px;top:${y}px;max-width:${w}px;font:700 36px Inter;background:rgba(8,12,18,.88);border-left:6px solid ${col};padding:10px 18px;border-radius:8px;line-height:1.2">${t}</div>`;
  let html = svg + `<div style="position:absolute;left:150px;top:150px;font:600 34px Inter;color:#B8C2CC">Opened 1973 · three-span rigid K-frame</div>`;
  if (o.deck) html += tag(150, 250, "Girders + deck");
  if (o.leg) html += tag(130, 560, "Slanted steel leg", G, 420);
  if (o.plate) html += tag(700, 880, "Transverse tie plate", G, 600);
  if (o.tension) html += tag(130, 660, "Pulled in tension", C.bad, 420);
  if (o.nobackup) html += `<div style="position:absolute;left:1000px;top:560px;width:800px;font:800 52px Inter;line-height:1.15;background:rgba(8,12,18,.92);border:5px solid ${C.bad};border-radius:16px;padding:26px 32px">No backup if this plate fails${o.fcm ? `<div style="font:700 36px Inter;color:${G};margin-top:16px">= a fracture-critical member</div>` : ""}</div>`;
  return html;
}

const css = `*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;font-family:Inter,sans-serif;position:relative;overflow:hidden;color:#fff}
 .badge{position:absolute;top:44px;right:48px;background:rgba(10,14,20,.85);border:2px solid ${C.gold};color:${C.gold};font:600 30px Inter;padding:10px 20px;border-radius:10px}
 .label{position:absolute;left:48px;bottom:30px;font:600 22px Inter;color:rgba(255,255,255,.85);background:rgba(0,0,0,.55);padding:6px 12px;border-radius:6px;letter-spacing:.04em}
 .title{position:absolute;left:72px;top:56px;font:800 64px Inter;line-height:1.12}
 .chap{position:absolute;left:72px;top:60px;font:700 36px Inter;color:#B8C2CC}
 .center{position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 140px}
 .card{background:rgba(255,255,255,.05);border-radius:18px;padding:36px 44px}
 .q{font:600 44px Inter;line-height:1.32}
 .src{font:600 28px Inter;color:${C.mute};margin-top:20px}`;
const badge = (pages) => (pages.length ? `<div class="badge">NTSB report · p. ${pages.join(", ")}</div>` : "");
const ill = (t = "ILLUSTRATION · not to scale") => `<div class="label">${t}</div>`;
const chap = (t) => `<div class="chap">${t}</div>`;
const quote = (head, text, col = C.gold) => `<div class="card" style="border-left:8px solid ${col};text-align:left"><div style="font:700 30px Inter;color:${col};margin-bottom:14px">${head}</div><div class="q">${text}</div></div>`;
const box = (t, col, sub, on = true) => `<div style="width:340px;min-height:170px;border-radius:16px;border:4px solid ${col};opacity:${on ? 1 : 0.2};display:flex;flex-direction:column;justify-content:center;padding:18px 24px"><div style="font:700 36px Inter;line-height:1.15">${t}</div>${sub ? `<div style="font:600 24px Inter;color:${col};margin-top:8px">${sub}</div>` : ""}</div>`;
const arr = `<div style="font:800 52px Inter;color:#B8C2CC">→</div>`;
const row = (items, top = 300) => `<div style="position:absolute;top:${top}px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:18px">${items.join(arr)}</div>`;
const bar = (label, pct, col, note, w = 860) => `<div style="margin:26px 0"><div style="font:700 36px Inter;margin-bottom:12px">${label}</div><div style="width:${w}px;height:64px;background:rgba(255,255,255,.08);border-radius:8px"><div style="width:${pct}%;height:64px;background:${col};border-radius:8px"></div></div><div style="font:600 30px Inter;color:#B8C2CC;margin-top:8px">${note}</div></div>`;
const wrong = { clog: 1, seep: 1, leg: 1, pool: 1, n: 0 };

function steelPanel(x, head, headCol, layer, steelH, cap, op) {
  return `<div style="position:absolute;left:${x}px;top:250px;width:780px;height:640px;border-radius:20px;border:4px solid ${headCol};background:rgba(255,255,255,.04);opacity:${op};padding:36px">
    <div style="font:800 44px Inter;color:${headCol}">${head}</div>
    <div style="position:absolute;left:60px;right:60px;top:220px;height:${layer.h}px;background:${layer.c};${layer.dash ? "background-image:repeating-linear-gradient(90deg,transparent 0 30px,#0B1118 30px 42px);" : ""}border-radius:6px"></div>
    <div style="position:absolute;left:60px;right:60px;top:${220 + layer.h}px;height:${steelH}px;background:${C.steel};border-radius:4px"></div>
    <div style="position:absolute;left:36px;right:36px;bottom:36px;font:600 36px Inter;line-height:1.25">${cap}</div></div>`;
}
const goodPanel = (op) => steelPanel(120, "Wet → dry → wet", C.ok, { h: 26, c: "#7A4A22" }, 180, "Dense rust layer forms and<br>protects the steel", op);
const badPanel = (op, head = "Always wet") => steelPanel(1020, head, C.bad, { h: 40, c: C.rust, dash: 1 }, 70, "No protective layer.<br>Metal keeps thinning", op);

// timeline of what inspections recorded; k = index of the highlighted entry
const TL = [
  { y: 2005, x: 0, t: "Deck drainage leaking onto the southwest leg · holes up to 2×4 in. · “fair to poor”", hole: [2, 4] },
  { y: 2009, x: 4, t: "Rehabilitation project replaces the downspouts" },
  { y: 2011, x: 6, t: "Some drains clogged again" },
  { y: 2013, x: 8, t: "100% section loss, 11×11 in. · stiffeners on all four legs rusted through", hole: [11, 11] },
  { y: "2019 / 2021", x: 15, t: "Holes up to 12×12 in. · 2021: “poor condition”", hole: [12, 12] },
];
function timeline(k) {
  const x0 = 160, x1 = 1760, px = (yr) => x0 + ((yr - 2005) / 17) * (x1 - x0);
  const marks = TL.map((e, i) => { const x = px(2005 + e.x); const on = i <= k; return `<div style="position:absolute;left:${x - 12}px;top:288px;width:24px;height:24px;border-radius:50%;background:${i === k ? C.gold : on ? C.steel : "#2A3540"}"></div><div style="position:absolute;left:${x - 90}px;top:236px;width:180px;text-align:center;font:700 30px Inter;color:${on ? "#fff" : "#4A5560"}">${e.y}</div>`; }).join("");
  const cur = TL[k];
  const holes = TL.filter((e, i) => e.hole && i <= k).map((e) => `<div style="display:flex;flex-direction:column;align-items:center;margin:0 34px"><div style="width:${e.hole[0] * 22}px;height:${e.hole[1] * 22}px;background:${C.bg};border:5px solid ${C.rust};border-radius:4px"></div><div style="font:700 30px Inter;margin-top:12px">${e.hole[0]}×${e.hole[1]} in.</div><div style="font:600 24px Inter;color:${C.mute}">${e.y}</div></div>`).join("");
  return chap("What the inspections saw") + `<div style="position:absolute;left:${x0}px;width:${x1 - x0}px;top:298px;height:4px;background:#2A3540"></div><div style="position:absolute;left:${x1 - 20}px;top:330px;font:600 24px Inter;color:${C.mute}">2022</div>${marks}
   <div style="position:absolute;left:160px;right:160px;top:380px;font:700 40px Inter;line-height:1.25;border-left:6px solid ${C.gold};padding-left:22px">${cur.t}</div>
   <div style="position:absolute;left:0;right:0;top:${holes ? 560 : 9999}px;display:flex;justify-content:center;align-items:flex-end">${holes}</div>
   <div style="position:absolute;left:160px;bottom:80px;font:600 24px Inter;color:${C.mute}">Hole sizes drawn to the same scale (dimensions from NTSB)</div>`;
}

function frameHtml(name, pages) {
  const B = badge(pages);
  switch (name) {
    case "f0": return diagram(wrong) + `<div class="title">How does a <span style="color:${C.water}">clogged drain</span><br>help bring down a bridge?</div>` + ill();
    case "f1": return diagram({ intent: 1 }) + chap("How the drainage was designed to work") + B + ill();
    case "f2_1": case "f2_2": case "f2_3": case "f2_4": { const k = +name.slice(3); return diagram({ clog: 1, seep: k >= 2, leg: k >= 3, pool: k >= 4, n: k }) + chap("What happened instead") + B + ill(); }
    case "f3": return chap("Why the water mattered: this steel needs to dry out") + goodPanel(1) + badPanel(0.22) + B + ill();
    case "f4": return chap("Why the water mattered: this steel needs to dry out") + goodPanel(0.45) + badPanel(1, "Always wet: leaves, dirt, road salt") + B + ill();
    case "f5": {
      const inset = `<div style="position:absolute;left:1060px;top:300px;width:800px;height:450px;overflow:hidden;border-radius:16px;border:2px solid rgba(255,255,255,.15)"><div style="position:absolute;left:-1150px;top:-620px;width:1920px;height:1080px;transform:scale(1.4);transform-origin:1250px 870px">${diagram({ ...wrong, tie: 1 })}</div></div><div style="position:absolute;left:1080px;top:770px;font:700 32px Inter;color:${C.gold}">▲ tie plate: holds the leg's base together</div>`;
      return inset + `<div style="position:absolute;left:96px;top:190px"><div style="font:800 52px Inter;margin-bottom:12px">Southwest leg · transverse tie plate</div><div style="display:inline-block;font:700 30px Inter;color:${C.bg};background:${C.gold};padding:6px 14px;border-radius:6px;margin-bottom:10px">ONE PLATE · NOT THE WHOLE BRIDGE</div>${bar("Thickness as built", 100, C.steel, "0.75 in. (design plan)")}${bar("What was left across much of this plate", 12.5, C.rust, "about 12.5% — roughly one eighth")}</div>` + B + ill("ILLUSTRATION · proportions from NTSB");
    }
    case "fQ": return diagram({ ...wrong, dim: 0.35 }) + `<div class="center"><div style="font:600 40px Inter;color:#B8C2CC;margin-bottom:28px">Inspection reports flagged the drains and the rust for years</div><div style="font:800 84px Inter;line-height:1.12">If the inspections saw it,<br><span style="color:${C.gold}">why was it never fixed?</span></div></div>` + B;
    case "p3": return `<div class="center"><div style="font:800 56px Inter;margin-bottom:48px">Following the NTSB investigation</div>${["Why one plate mattered", "What the inspections saw", "Why it was not fixed", "What changed"].map((t, i) => `<div style="font:700 44px Inter;margin:12px 0;color:${i === 0 ? "#fff" : "#B8C2CC"}"><span style="color:${C.gold}">${i + 1}</span>&nbsp;&nbsp;${t}</div>`).join("")}<div class="src">Source: NTSB Highway Investigation Report HIR-24/02 (2024)</div></div>`;
    case "d1a": return chap("Why one plate mattered") + kframe({}) + B + ill();
    case "d1b": return chap("Why one plate mattered") + kframe({ deck: 1 }) + B + ill();
    case "d1c": return chap("Why one plate mattered") + kframe({ leg: 1 }) + B + ill();
    case "d2b": return chap("Why one plate mattered") + kframe({ plate: 1 }) + B + ill();
    case "d2c": return chap("Why one plate mattered") + kframe({ plate: 1, tension: 1 }) + B + ill();
    case "d3b": return chap("Why one plate mattered") + kframe({ plate: 1, tension: 1, nobackup: 1 }) + B + ill();
    case "d3c": return chap("Why one plate mattered") + kframe({ plate: 1, tension: 1, nobackup: 1, fcm: 1 }) + B + ill();
    case "f5a": return diagram({ ...wrong, tie: 1 }) + `<svg width="1920" height="1080" style="position:absolute;inset:0"><circle cx="1270" cy="853" r="84" fill="none" stroke="${C.gold}" stroke-width="6"/></svg>` + chap("One critical piece") + `<div style="position:absolute;left:1340px;top:640px;font:700 36px Inter;background:rgba(8,12,18,.9);border-left:6px solid ${C.gold};padding:10px 18px;border-radius:8px;line-height:1.2">Tie plate<br><span style="color:#B8C2CC;font-size:30px">foot of the southwest leg</span></div>` + B + ill();
    case "f5b": case "f5c": {
      const inset = `<div style="position:absolute;left:1060px;top:300px;width:800px;height:450px;overflow:hidden;border-radius:16px;border:2px solid rgba(255,255,255,.15)"><div style="position:absolute;left:-1150px;top:-620px;width:1920px;height:1080px;transform:scale(1.4);transform-origin:1250px 870px">${diagram({ ...wrong, tie: 1 })}</div></div><div style="position:absolute;left:1080px;top:770px;font:700 32px Inter;color:${C.gold}">▲ tie plate, southwest leg (close-up)</div>`;
      const bars = name === "f5c" ? `${bar("Thickness as built", 100, C.steel, "0.75 in. (design plan)")}<div style="position:relative">${bar("What was left across much of this plate", 12.5, C.rust, "about 12.5% of the original thickness")}<div style="position:absolute;left:150px;top:52px;font:800 52px Inter;color:${C.rust}">≈ 1/8 left</div></div>` : "";
      return inset + `<div style="position:absolute;left:96px;top:190px"><div style="font:800 52px Inter;margin-bottom:12px">Southwest leg · transverse tie plate</div><div style="display:inline-block;font:700 30px Inter;color:${C.bg};background:${C.gold};padding:6px 14px;border-radius:6px;margin-bottom:10px">ONE PLATE · NOT THE WHOLE BRIDGE</div>${bars}</div>` + B + ill("ILLUSTRATION · proportions from NTSB");
    }
    case "fQa": return diagram(wrong) + chap("Flagged in inspection reports for years") + `<div style="position:absolute;left:300px;top:640px;font:700 36px Inter;background:rgba(8,12,18,.9);border-left:6px solid ${C.gold};padding:10px 18px;border-radius:8px">clogged drains</div><div style="position:absolute;left:1340px;top:700px;font:700 36px Inter;background:rgba(8,12,18,.9);border-left:6px solid ${C.gold};padding:10px 18px;border-radius:8px">rust and holes in the legs</div>` + B + ill();
    case "fQb": return diagram({ ...wrong, dim: 0.35 }) + `<div class="center"><div style="font:800 84px Inter;line-height:1.12">If the inspections saw it,<br><span style="color:${C.gold}">why was it never fixed?</span></div></div>` + B;
    case "d1": return chap("Why one plate mattered") + `<svg width="1920" height="1080" style="position:absolute;inset:0"><path d="M0,560 Q300,560 520,860 L1400,860 Q1620,560 1920,560 L1920,1080 L0,1080z" fill="#1C2630"/>
      <rect x="120" y="400" width="1680" height="56" fill="#8894A0"/><rect x="120" y="370" width="1680" height="30" fill="#5A6570"/>
      <line x1="800" y1="456" x2="560" y2="840" stroke="${C.steel}" stroke-width="54"/><line x1="1120" y1="456" x2="1360" y2="840" stroke="${C.steel}" stroke-width="54"/>
      <rect x="470" y="840" width="170" height="60" fill="#6B6B6B"/><rect x="1280" y="840" width="170" height="60" fill="#6B6B6B"/></svg>
      ${`<div style="position:absolute;left:150px;top:300px;font:700 32px Inter">girder + deck</div><div style="position:absolute;left:260px;top:640px;font:700 32px Inter;color:${C.steel}">slanted steel leg</div><div style="position:absolute;left:1480px;top:900px;font:700 30px Inter;color:#B8C2CC">concrete thrust block</div><div style="position:absolute;left:150px;top:180px;font:600 34px Inter;color:#B8C2CC">Opened 1973 · three-span rigid K-frame · uncoated weathering steel</div>`}` + B + ill();
    case "d2": return chap("Why one plate mattered") + `<svg width="1920" height="1080" style="position:absolute;inset:0"><defs>${arrowDef("ar", C.bad)}</defs>
      <rect x="640" y="220" width="70" height="620" fill="${C.steel}"/><rect x="1210" y="220" width="70" height="620" fill="${C.steel}"/><rect x="710" y="220" width="500" height="620" fill="#5F6B76"/>
      <rect x="640" y="760" width="640" height="60" fill="${C.rust}" stroke="${C.gold}" stroke-width="5"/>
      <line x1="620" y1="790" x2="400" y2="790" stroke="${C.bad}" stroke-width="12" marker-end="url(#ar)"/><line x1="1300" y1="790" x2="1520" y2="790" stroke="${C.bad}" stroke-width="12" marker-end="url(#ar)"/></svg>
      <div style="position:absolute;left:300px;top:380px;font:700 32px Inter">flange</div><div style="position:absolute;left:1320px;top:380px;font:700 32px Inter">flange</div><div style="position:absolute;left:900px;top:480px;font:700 32px Inter">web</div>
      <div style="position:absolute;left:700px;top:860px;font:800 40px Inter;color:${C.gold}">transverse tie plate</div><div style="position:absolute;left:1300px;top:700px;font:800 36px Inter;color:${C.bad}">pulled in tension</div>` + B + ill("ILLUSTRATION · simplified leg foot, not to scale");
    case "d3": return chap("Why one plate mattered") + `<div class="center"><div style="font:800 64px Inter;margin-bottom:50px">Fracture-critical member</div><div style="display:flex;gap:36px">${[["made of steel", C.steel], ["in tension", C.bad], ["no backup: if it breaks, the bridge can fall", C.gold]].map(([t, c]) => `<div style="width:440px;min-height:200px;border:4px solid ${c};border-radius:18px;display:flex;align-items:center;justify-content:center;padding:24px;font:700 40px Inter;line-height:1.2">${t}</div>`).join("")}</div></div>` + B;
    case "d4": return chap("Why one plate mattered") + `<div class="center"><div style="font:800 60px Inter;margin-bottom:30px">Uncoated weathering steel</div><div style="font:600 42px Inter;color:#B8C2CC">Protects itself with rust, but only if it can dry out</div></div>` + B;
    case "t1": case "t2": return timeline(0) + B;
    case "t3": return timeline(2) + B;
    case "t4": return timeline(3) + B;
    case "t5": return timeline(4) + B;
    case "t6": return chap("What the inspections saw") + `<div class="center">${quote("NTSB REPORT", "“Except for the 2009 inspection report, every routine inspection report recommended that the clogged drainage inlets on the bridge deck be cleaned.”")}</div>` + B;
    case "t7": case "t8": return chap("What the inspections saw") + `<div class="center">${quote("NTSB FINDING 1", "“None of the following were factors in the collapse: (1) the use of uncoated weathering steel, (2) the design of the bridge …”", C.ok)}</div>` + B;
    case "q1": return `<div class="center"><div style="font:700 48px Inter;color:#B8C2CC;margin-bottom:30px">Seen. Measured. Written down.</div><div style="font:800 96px Inter;color:${C.gold}">Why was it not fixed?</div></div>`;
    case "q2": return chap("Why it was not fixed") + row([box("2007 onward", C.steel, "every report"), box("Repair section loss in the legs", C.gold, "within 24 months"), box("Never repaired", C.bad, "or reinforced")], 380) + B;
    case "q3": case "q3b": return chap("Why it was not fixed") + `<div style="position:absolute;left:160px;right:160px;top:240px">${[0, 1, 2, 3, 4, 5].map((c) => `<div style="display:flex;align-items:center;margin:14px 0;opacity:${c === 2 || c === 0 ? 1 : 0.45}"><div style="width:110px;height:92px;border-radius:12px;background:${c === 2 ? C.gold : c === 0 ? C.bad : "#2A3540"};color:${c === 2 || c === 0 ? C.bg : "#fff"};font:800 56px Inter;display:flex;align-items:center;justify-content:center">${c}</div><div style="margin-left:28px;font:700 40px Inter">${c === 0 ? "Critical · act within 7 days" : c === 1 ? "High" : c === 2 ? "Within 24 months  ← the leg repairs" : c === 5 ? "Lowest" : ""}</div></div>`).join("")}</div>` + B;
    case "q4": return chap("Why it was not fixed") + `<div style="position:absolute;left:160px;top:230px;width:640px;height:300px;border:4px solid ${C.ok};border-radius:18px;padding:30px"><div style="font:800 40px Inter;color:${C.ok}">Tracking report</div><div style="display:flex;gap:20px;margin-top:40px">${[0, 1].map((c) => `<div style="width:110px;height:100px;border-radius:12px;background:${c ? "#FF8A3D" : C.bad};color:${C.bg};font:800 60px Inter;display:flex;align-items:center;justify-content:center">${c}</div>`).join("")}</div></div>
      <div style="position:absolute;left:900px;top:260px;display:flex;gap:22px">${[2, 3, 4, 5].map((c, i) => `<div style="width:110px;height:100px;border-radius:12px;background:${c === 2 ? C.gold : "#2A3540"};color:${c === 2 ? C.bg : "#fff"};font:800 60px Inter;display:flex;align-items:center;justify-content:center;transform:translateY(${120 + i * 40}px) rotate(${(i - 1.5) * 9}deg);opacity:.85">${c}</div>`).join("")}</div>
      <div style="position:absolute;left:160px;right:160px;bottom:110px">${quote("PennDOT engineer, quoted by the NTSB", "Items with priority codes 2 through 5 “fall off of any type of report.”")}</div>` + B;
    case "q5": return chap("Why it was not fixed") + row([box("Recommended", C.gold, "repair the legs"), box("Coded 2", C.gold, "24 months"), box("Not on the tracking report", C.mute), box("Recommended again", C.gold)], 360) + `<div style="position:absolute;left:0;right:0;top:640px;text-align:center;font:700 40px Inter;color:${C.bad}">↺ The legs were never repaired</div>` + B + ill("ILLUSTRATION · summary of NTSB findings");
    case "i1": case "i2": { const n = name === "i1" ? 1 : 3; return chap("What the inspections missed") + `<div style="position:absolute;left:200px;top:260px">${["Did not clean off the corrosion before measuring", "Did not accurately measure the remaining steel", "Did not recommend a structural review of the legs"].map((t, i) => `<div style="display:flex;align-items:center;margin:34px 0;opacity:${i < n ? 1 : 0.15}"><div style="font:800 60px Inter;color:${C.bad};width:80px">✕</div><div style="font:700 46px Inter">${t}</div></div>`).join("")}<div style="font:600 32px Inter;color:${C.mute};margin-top:30px">Over more than 15 years of inspections</div></div>` + B; }
    case "i3": case "i4": { const both = name === "i4"; return chap("What the inspections missed") + `<div style="position:absolute;left:140px;top:250px;width:780px;border:4px solid ${C.gold};border-radius:18px;padding:36px"><div style="font:700 32px Inter;color:${C.mute}">AS INSPECTED</div><div style="font:800 46px Inter;margin:16px 0">Legs and tie plates not identified as fracture-critical</div><div style="font:700 40px Inter;color:${C.gold}">Leg repairs coded 2 · 24 months</div></div>
      <div style="position:absolute;left:1000px;top:250px;width:780px;border:4px solid ${C.bad};border-radius:18px;padding:36px;opacity:${both ? 1 : 0.15}"><div style="font:700 32px Inter;color:${C.mute}">IF IDENTIFIED (NTSB: likely)</div><div style="font:800 46px Inter;margin:16px 0">Fracture-critical members</div><div style="font:700 40px Inter;color:${C.bad}">Priority code 0 · action within 7 days</div></div>` + B; }
    case "m1": return chap("The math") + `<div class="center"><div style="width:420px;border:10px solid #fff;border-radius:16px;padding:30px;background:#fff;color:#111"><div style="font:800 54px Inter">WEIGHT<br>LIMIT</div><div style="font:800 130px Inter;line-height:1">26</div><div style="font:800 54px Inter">TONS</div></div><div style="font:600 34px Inter;color:#B8C2CC;margin-top:30px">Posted after a 2014 load rating</div></div>` + B + ill("ILLUSTRATION · generic sign");
    case "m2": case "m2b": return chap("The math") + `<div style="position:absolute;left:200px;top:260px">${bar("Asphalt assumed in the rating", 3 / 6.625 * 100, C.steel, "3 in.", 1100)}${bar("Measured at the west end", 100, C.rust, "5.5 – 6.625 in. (“almost double”)", 1100)}</div>` + B + ill("ILLUSTRATION · dimensions from NTSB");
    case "m3": return chap("The math") + `<div style="position:absolute;left:200px;top:280px">${["Wrong buckling factor used for the legs", "Local section loss spread across the whole leg"].map((t) => `<div style="display:flex;align-items:center;margin:40px 0"><div style="font:800 60px Inter;color:${C.bad};width:80px">✕</div><div style="font:700 50px Inter">${t}</div></div>`).join("")}</div>` + B;
    case "m4": return chap("The math") + `<div class="center"><div style="font:700 50px Inter;color:#B8C2CC">A correct load rating</div><div style="font:800 110px Inter;color:${C.bad};margin-top:20px">→ close the bridge</div></div>` + B;
    case "o1": return chap("So, was it the drains?") + `<div class="center">${quote("NTSB FINDING", "PennDOT’s oversight of the City of Pittsburgh’s bridge inspection program was <b>insufficient</b>.")}</div>` + B;
    case "o2": return chap("So, was it the drains?") + `<div class="center">${quote("NTSB PROBABLE CAUSE (excerpt)", "The transverse tie plate on the southwest leg failed “due to corrosion and section loss resulting from the City of Pittsburgh’s failure to act on repeated maintenance and repair recommendations from inspection reports.”")}</div>` + B;
    case "o3": return chap("So, was it the drains?") + `<div style="position:absolute;top:250px;left:0;right:0;text-align:center;font:800 50px Inter">Contributing factors</div>` + `<div style="position:absolute;top:380px;left:0;right:0;display:flex;justify-content:center;gap:28px">${[["Poor-quality inspections", C.steel], ["Fracture-critical members not fully identified", C.gold], ["Incorrect load rating calculations", C.rust], ["Insufficient state oversight", C.bad]].map(([t, c]) => box(t, c)).join("")}</div>` + B;
    case "o4": case "o5": return chap("So, was it the drains?") + row([box("Clogged drains", C.water, "where it started"), box("Water on the legs", C.water), box("Corrosion", C.rust), box("Tie plate fails", C.bad)], 260) + `<div style="position:absolute;left:240px;right:240px;top:500px;height:60px;border:5px solid ${C.gold};border-top:none;border-radius:0 0 24px 24px"></div><div style="position:absolute;left:0;right:0;top:600px;text-align:center;font:800 48px Inter;color:${C.gold}">Years of written warnings, not acted on</div>` + B + ill("ILLUSTRATION · summary of NTSB findings");
    case "w1": return chap("What changed") + `<div style="position:absolute;left:200px;top:250px">${["Pittsburgh: more bridge staff", "Pittsburgh: streamlined funding for repairs", "Pittsburgh: review of load ratings", "PennDOT: field examinations of fracture-critical K-frame bridges"].map((t) => `<div style="font:700 46px Inter;margin:30px 0"><span style="color:${C.ok}">✓</span>&nbsp; ${t}</div>`).join("")}</div>` + B;
    case "w2": return chap("What changed") + `<div class="center"><div style="font:800 220px Inter;color:${C.gold};line-height:1">11</div><div style="font:700 56px Inter;margin-top:10px">new NTSB safety recommendations</div></div>` + B;
    case "w3": case "w4": return chap("What changed") + `<div class="center">${quote("NTSB RECOMMENDATION H-24-7 · to PennDOT", "“Develop and implement a plan to publish yearly aggregate data on bridge maintenance and repair recommendations to monitor completion of these recommendations.”", C.ok)}</div>` + B;
    case "end": return `<div class="center"><div style="font:700 44px Inter;color:#B8C2CC;margin-bottom:40px">Which link was easiest to break?</div><div style="display:flex;gap:24px">${[["The drains", C.water], ["The inspections", C.steel], ["The math", C.rust], ["The follow-up", C.gold]].map(([t, c]) => `<div style="width:340px;height:160px;border:5px solid ${c};border-radius:18px;display:flex;align-items:center;justify-content:center;font:800 44px Inter">${t}</div>`).join("")}</div><div class="src" style="margin-top:60px">Source: NTSB Highway Investigation Report HIR-24/02 · page numbers on screen · full source list in the description</div></div>`;
    default: throw new Error(`no frame ${name}`);
  }
}
const band = (t) => `<div style="position:absolute;left:0;right:0;bottom:120px;height:120px;background:linear-gradient(90deg,rgba(8,12,18,.92),rgba(8,12,18,.55));display:flex;align-items:center;padding-left:72px;font:700 50px Inter">${t}</div><div style="position:absolute;right:48px;bottom:36px;font:500 24px Inter;color:rgba(255,255,255,.85);text-shadow:0 1px 3px #000">Photo: NTSB, figure 1</div>`;
const PHOTO_OVERLAY = {
  p1: (pages) => band(`Fern Hollow Bridge <span style="color:${C.gold};margin:0 20px">·</span> Pittsburgh <span style="color:${C.gold};margin:0 20px">·</span> Jan 28, 2022, 6:37 a.m.`) + badge(pages),
  p2: (pages) => `<div style="position:absolute;right:80px;top:150px;width:620px;background:rgba(8,12,18,.9);border-radius:18px;padding:34px 40px;font:700 38px Inter;line-height:1.5">On the bridge: a transit bus and 4 cars<br><span style="color:#B8C2CC">A 5th car drove off the east end</span><div style="height:2px;background:rgba(255,255,255,.15);margin:18px 0"></div>9 people involved<br><span style="color:${C.bad}">2 seriously injured</span> · <span style="color:${C.ok}">0 killed</span></div><div style="position:absolute;right:48px;bottom:36px;font:500 24px Inter;color:rgba(255,255,255,.85);text-shadow:0 1px 3px #000">Photo: NTSB, figure 1</div>` + badge(pages),
};

function srt(words, lines) {
  // Cue text comes from the script (keeps punctuation); timing from Edge word boundaries when the token
  // count matches, otherwise spread over the line by character length. Max ~42 chars, no orphan words.
  const ts = (t) => { const ms = Math.max(0, Math.round(t * 1000)); const h = Math.floor(ms / 3600000), m = Math.floor(ms / 60000) % 60, s = Math.floor(ms / 1000) % 60; return `${String(h).padStart(2, "0")}:${String(m).padStart(2, "0")}:${String(s).padStart(2, "0")},${String(ms % 1000).padStart(3, "0")}`; };
  const cues = [];
  for (const L of lines) {
    const toks = L.text.split(/\s+/);
    const ws = words.filter((w) => w.start >= L.start - 0.05 && w.start < L.end - 0.01);
    const speechEnd = ws.length ? ws[ws.length - 1].end : L.end;
    // Align script tokens to Edge word boundaries by their letters/digits: Edge may split a token
    // ("K-frame" -> "K", "frame") or merge tokens, so counts can differ while the text is the same.
    const nz = (x) => x.toLowerCase().replace(/[^a-z0-9]/g, "");
    let times = null;
    if (ws.length && nz(toks.join("")) === nz(ws.map((w) => w.text).join(""))) {
      const owner = []; ws.forEach((w, wi) => { for (const ch of nz(w.text)) owner.push(wi); });
      let pos = 0;
      times = toks.map((t) => { const n = nz(t).length; if (!n) { const wi = owner[Math.min(pos, owner.length - 1)]; return [ws[wi].start, ws[wi].start, wi, wi]; } const a0 = owner[pos], a1 = owner[pos + n - 1]; pos += n; return [ws[a0].start, ws[a1].end, a0, a1]; });
    } else {
      console.warn(`srt: text and spoken words differ, proportional timing for: ${L.text.slice(0, 60)}`);
      const total = toks.reduce((n, t) => n + t.length + 1, 0); let acc = 0; const a0 = ws.length ? ws[0].start : L.start, span = speechEnd - a0;
      times = toks.map((t) => { const s0 = a0 + (acc / total) * span; acc += t.length + 1; return [s0, a0 + (acc / total) * span]; });
    }
    const len = (i, j) => toks.slice(i, j).join(" ").length;
    let i = 0;
    while (i < toks.length) {
      let j = i + 1;
      while (j < toks.length) {
        const rest = len(j, toks.length);
        const oneWord = times[j][2] !== undefined && times[j][2] === times[j - 1][3]; // Edge read both tokens as one word ("January 28, 2022")
        if (!oneWord && len(i, j + 1) > 42 && !(rest <= 12 && len(i, toks.length) <= 54)) break;
        if (!oneWord && /[.?!:;,]["”]?$/.test(toks[j - 1]) && len(i, j) >= 20 && len(j, toks.length) > 12) break;
        j++;
      }
      cues.push({ a: times[i][0], b: times[j - 1][1], t: toks.slice(i, j).join(" ") });
      i = j;
    }
  }
  return cues.map((c, k) => { const next = cues[k + 1]; const b = Math.min(Math.max(c.b + 0.15, c.a + 0.9), next ? next.a - 0.02 : c.b + 1); return `${k + 1}\n${ts(c.a)} --> ${ts(b)}\n${c.t}\n`; }).join("\n");
}

async function main() {
  const t0 = Date.now();
  const pdf = path.join(W, "HIR2402.pdf");
  if (!fs.existsSync(pdf)) sh("curl", ["-sL", "-A", "Mozilla/5.0", "-o", pdf, "https://www.ntsb.gov/investigations/AccidentReports/Reports/HIR2402.pdf"]);
  if (!fs.existsSync(path.join(W, "fig1-000.jpg"))) sh("pdfimages", ["-j", "-f", "21", "-l", "21", pdf, path.join(W, "fig1")]);
  const photo = path.join(W, "fig1-000.jpg");

  // 1. narration -> one track with section gaps; absolute line times and words
  const nar = await narration();
  const lines = []; const words = []; let off = 0; const audioParts = [];
  nar.sections.forEach((sec, si) => {
    SECTIONS[si].lines.forEach((l, li) => lines.push({ frame: l[0], text: l[1], claims: l[2], section: si, start: off + sec.lineTimes[li].start, end: off + sec.lineTimes[li].end }));
    (sec.words || []).forEach((w) => words.push({ text: w.text, start: off + w.start, end: off + w.end }));
    audioParts.push({ file: sec.file, pad: si < nar.sections.length - 1 ? gapAfter(si) : TAIL });
    off += sec.durationSec + (si < nar.sections.length - 1 ? gapAfter(si) : TAIL);
  });
  lines.forEach((l, i) => { l.end = i < lines.length - 1 ? lines[i + 1].start : off; });
  const D = off;
  fs.writeFileSync(path.join(W, "words.json"), JSON.stringify(words));
  if (process.argv.includes("--srt-only")) { fs.writeFileSync(path.join(W, "fern-hollow-draft.srt"), srt(words, lines)); console.log("srt written"); return; }
  const audio = path.join(W, "narration-full.wav");
  ff([...audioParts.flatMap((p) => ["-i", p.file]), "-filter_complex", audioParts.map((p, i) => `[${i}:a]aresample=48000,aformat=channel_layouts=mono,apad=pad_dur=${p.pad}[a${i}]`).join(";") + ";" + audioParts.map((_, i) => `[a${i}]`).join("") + `concat=n=${audioParts.length}:v=0:a=1[o]`, "-map", "[o]", audio]);
  console.log(`narration total ${D.toFixed(1)} s (${(D / 60).toFixed(2)} min)`);

  // 2. frames
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const shot = async (file, body, bg = C.bg) => { await page.setContent(`<html><head><style>${css}body{background:${bg}}</style></head><body>${body}</body></html>`); await page.screenshot({ path: file, omitBackground: bg === "transparent" }); };
  const segs = [];
  for (const l of lines) {
    const pages = pagesOf(l.claims);
    if (l.frame === "f2") { // four build steps across the line
      const len = l.end - l.start, cuts = [0, 0.22, 0.45, 0.72, 1];
      for (let k = 1; k <= 4; k++) segs.push({ name: `f2_${k}`, a: l.start + len * cuts[k - 1], b: l.start + len * cuts[k], pages });
    } else if (SPLITS[l.frame]) { // sub-frames that change on a spoken word
      const lw = words.filter((w) => w.start >= l.start - 0.05 && w.start < l.end);
      const at = (cue) => { const w = lw.find((x) => x.text.toLowerCase().replace(/[^a-z-]/g, "").startsWith(cue)); if (!w) throw new Error(`cue "${cue}" not in line ${l.frame}`); return w.start; };
      const steps = SPLITS[l.frame].map(([n, cue]) => [n, cue ? at(cue) : l.start]);
      steps.forEach(([n, a], k) => segs.push({ name: n, a, b: k < steps.length - 1 ? steps[k + 1][1] : l.end, pages }));
      if (CUT_AT_SPEECH_END.has(l.frame)) segs[segs.length - 1].cutAt = lw[lw.length - 1].end + 0.2; // next picture as soon as the question ends
    } else segs.push({ name: l.frame, a: l.start, b: l.end, pages });
  }
  segs.forEach((s, k) => { if (s.cutAt && segs[k + 1]) { s.b = s.cutAt; segs[k + 1].a = s.cutAt; } });
  // merge consecutive identical frames
  const merged = [];
  for (const s of segs) { const p = merged[merged.length - 1]; if (p && p.name === s.name) p.b = s.b; else merged.push({ ...s }); }
  for (const s of merged) {
    s.png = path.join(FRAMES, `${s.name}.png`);
    if (s.name === "p1" || s.name === "p2") await shot(s.png, PHOTO_OVERLAY[s.name](s.pages), "transparent");
    else await shot(s.png, frameHtml(s.name, s.pages));
  }
  // drop sprite + thumbnail A
  await shot(path.join(W, "drop.png"), `<svg width="40" height="56" style="position:absolute;left:0;top:0"><path d="M20,2 C20,2 4,26 4,36 a16,16 0 0 0 32,0 C36,26 20,2 20,2z" fill="${C.water}" stroke="#fff" stroke-width="3"/></svg>`, "transparent");
  await page.setViewportSize({ width: 1280, height: 720 });
  const b64 = fs.readFileSync(photo).toString("base64");
  const thumbDiagram = `<svg width="576" height="720" viewBox="0 0 576 720" style="position:absolute;left:704px;top:0"><rect width="576" height="720" fill="${C.bg}"/>
    <rect x="0" y="150" width="576" height="34" fill="#5A6570"/><rect x="0" y="184" width="576" height="40" fill="#8894A0"/>
    <rect x="120" y="140" width="70" height="20" fill="#333"/>${[0, 1, 2, 3, 4].map((i) => `<circle cx="${128 + i * 13}" cy="${138 - (i % 2) * 10}" r="12" fill="#8A6A2E"/>`).join("")}
    <line x1="300" y1="224" x2="470" y2="620" stroke="${C.steel}" stroke-width="64"/>
    ${[0, 1, 2].map((i) => `<path d="M${330},${250 + i * 40} q-12,20 0,30 q12,-10 0,-30z" fill="${C.water}" stroke="#fff" stroke-width="2"/>`).join("")}
    <line x1="350" y1="370" x2="452" y2="590" stroke="${C.water}" stroke-width="10" stroke-linecap="round"/>
    <ellipse cx="470" cy="635" rx="110" ry="22" fill="${C.water}"/><circle cx="455" cy="600" r="30" fill="${C.rust}"/><circle cx="455" cy="600" r="14" fill="${C.bg}"/>
    <rect x="380" y="640" width="196" height="80" fill="#6B6B6B"/></svg>`;
  await shot(path.join(W, "thumbnail-A.png"), `<img src="data:image/jpeg;base64,${b64}" style="position:absolute;left:0;top:0;width:704px;height:720px;object-fit:cover;object-position:30% 50%;filter:contrast(1.15) saturate(1.1)">${thumbDiagram}
    <div style="position:absolute;left:704px;top:0;width:12px;height:720px;background:${C.gold}"></div>
    <div style="position:absolute;left:740px;width:504px;top:280px;font:900 92px Inter;line-height:1;color:${C.gold};text-align:right;text-shadow:0 4px 18px #000;background:rgba(11,17,24,.82);padding:22px 26px;border-radius:14px">JUST A<br>DRAIN?</div>
    <div style="position:absolute;left:16px;top:688px;font:600 18px Inter;color:rgba(255,255,255,.85);text-shadow:0 1px 3px #000">Photo: NTSB</div>
    <div style="position:absolute;left:1150px;top:690px;font:600 16px Inter;color:rgba(255,255,255,.7)">Illustration</div>`, C.bg);
  await browser.close();

  // 3. segments
  const parts = []; let cursor = 0; // frames written so far
  const KEEP_UNTIL = 23.9; // opening approved as is: keep its original per-segment rounding so its frames stay identical
  merged.forEach((s, i) => {
    const frames = s.b <= KEEP_UNTIL ? Math.max(9, Math.round(Math.max(0.3, s.b - s.a) * 30)) : Math.max(9, Math.round(s.b * 30) - cursor); // later: no cumulative drift
    cursor += frames;
    const out = path.join(W, `seg${String(i).padStart(3, "0")}.mp4`);
    if (s.name === "p1" || s.name === "p2") {
      const z = s.name === "p1" ? `1+0.06*on/${frames}` : `1.06+0.04*on/${frames}`;
      ff(["-loop", "1", "-i", photo, "-loop", "1", "-i", s.png, "-filter_complex", `[0:v]scale=3840:-2,crop=3840:2160:0:200,zoompan=z='${z}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${frames}:s=1920x1080:fps=30[p];[p][1:v]overlay=0:0,format=yuv420p`, "-frames:v", String(frames), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", out]);
    } else if (DROP_FRAMES.has(s.name)) {
      // two drops, 2 s cycle: fall from the deck to the leg, then run down the leg (illustration)
      const P = 2.0, X = (o) => `if(lt(mod(t+${o},${P}),0.6),1040,1040+(mod(t+${o},${P})-0.6)/1.4*176)`, Y = (o) => `if(lt(mod(t+${o},${P}),0.6),440+mod(t+${o},${P})/0.6*110,550+(mod(t+${o},${P})-0.6)/1.4*270)`;
      ff(["-loop", "1", "-i", s.png, "-loop", "1", "-i", path.join(W, "drop.png"), "-filter_complex", `[0:v]fps=30[b];[b][1:v]overlay=x='${X(0)}':y='${Y(0)}'[c];[c][1:v]overlay=x='${X(1)}':y='${Y(1)}',format=yuv420p${i > 0 ? ",fade=t=in:st=0:d=0.25" : ""}`, "-frames:v", String(frames), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", out]);
    } else {
      const fade = /^(f2_[234]|f5[bc]|fQb|d1[bc]|d2[bc]|d3[bc])$/.test(s.name) ? "" : ",fade=t=in:st=0:d=0.25"; // build steps of one picture: cut, no fade
      ff(["-loop", "1", "-i", s.png, "-vf", `fps=30,format=yuv420p${i > 0 ? fade : ""}`, "-frames:v", String(frames), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", out]);
    }
    parts.push(out);
  });
  fs.writeFileSync(path.join(W, "list.txt"), parts.map((p) => `file '${p}'`).join("\n") + "\n");
  ff(["-f", "concat", "-safe", "0", "-i", path.join(W, "list.txt"), "-c", "copy", path.join(W, "base.mp4")]);
  const final = path.join(W, "fern-hollow-draft.mp4");
  ff(["-i", path.join(W, "base.mp4"), "-i", audio, "-filter_complex", `[1:a]apad,atrim=0:${D.toFixed(2)},loudnorm=I=-14:TP=-1.5[a]`, "-map", "0:v", "-map", "[a]", "-t", D.toFixed(2),
    "-c:v", "libx264", "-crf", "20", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", final]);
  fs.writeFileSync(path.join(W, "fern-hollow-draft.srt"), srt(words, lines));
  fs.writeFileSync(path.join(W, "timeline.json"), JSON.stringify({ durationSec: D, lines: lines.map((l) => ({ frame: l.frame, start: +l.start.toFixed(2), claims: l.claims, pages: pagesOf(l.claims) })) }, null, 1));
  console.log(`draft ${probe(final).toFixed(1)} s; build ${((Date.now() - t0) / 60000).toFixed(1)} min`);
}
main().catch((err) => { console.error(err.stack || err.message); process.exit(1); });
