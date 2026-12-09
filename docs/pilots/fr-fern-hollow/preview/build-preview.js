#!/usr/bin/env node
"use strict";
// 45-second preview of the FR long-form pilot "How Clogged Drains Helped Bring Down a Bridge" (16:9).
// Free tools already in the repo/container only: the NTSB PDF (public domain, US government work), pdfimages,
// the repo's free Edge narration (lib/edge-narration.js), Playwright/Chromium for original diagrams and labels,
// ffmpeg for the edit. Nothing is uploaded.
//   node docs/pilots/fr-fern-hollow/preview/build-preview.js <work dir>
const fs = require("fs");
const path = require("path");
const cp = require("child_process");
const ROOT = path.resolve(__dirname, "..", "..", "..", "..");
const W = path.resolve(process.argv[2] || path.join(__dirname, "work"));
fs.mkdirSync(W, { recursive: true });
const sh = (cmd, args) => cp.execFileSync(cmd, args, { stdio: ["ignore", "pipe", "inherit"] }).toString();
const ff = (args) => cp.execFileSync("ffmpeg", ["-v", "error", "-y", ...args], { stdio: "inherit" });
const probe = (f) => Number(sh("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).trim());

const LINES = [
  "On January 28, 2022, at about 6:37 in the morning, a 447-foot steel bridge in Pittsburgh fell about 100 feet into the park below.",
  "For years, inspection reports had flagged the same problem: clogged drains.",
  "So how does a clogged drain help bring down a bridge? And why is the drain only part of the answer?",
  "The Fern Hollow Bridge carried Forbes Avenue over Frick Park. When it failed, a transit bus and four cars were on the deck. A fifth car drove off the end after the collapse began and landed on its roof.",
  "Nine people were involved. Two were seriously injured. Nobody died.",
  "This video follows the official NTSB investigation, step by step, with the report's page numbers on screen.",
];

async function main() {
  // 1. NTSB figure 1 (report p. 1 / PDF 21)
  const pdf = path.join(W, "HIR2402.pdf");
  if (!fs.existsSync(pdf)) sh("curl", ["-sL", "-A", "Mozilla/5.0", "-o", pdf, "https://www.ntsb.gov/investigations/AccidentReports/Reports/HIR2402.pdf"]);
  if (!fs.existsSync(path.join(W, "fig1-000.jpg"))) sh("pdfimages", ["-j", "-f", "21", "-l", "21", pdf, path.join(W, "fig1")]);
  const photo = path.join(W, "fig1-000.jpg");

  // 2. narration (free Edge voice of the FR channel), measured line times
  const narJson = path.join(W, "narration.json");
  let nar;
  if (fs.existsSync(narJson)) nar = JSON.parse(fs.readFileSync(narJson, "utf8"));
  else {
    // In a proxied container the WebSocket must go through HTTPS_PROXY; Actions runners do not need this.
    const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
    if (proxy) {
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
  console.log(`narration ${nar.mode} ${nar.durationSec.toFixed(2)} s`);

  // 3. layers rendered from HTML (transparent PNGs, 1920x1080)
  const { chromium } = require("playwright");
  const browser = await chromium.launch();
  const page = await browser.newPage({ viewport: { width: 1920, height: 1080 } });
  const css = `*{margin:0;box-sizing:border-box}body{width:1920px;height:1080px;font-family:Inter,sans-serif;background:transparent;position:relative;overflow:hidden;color:#fff}
    .badge{position:absolute;top:44px;right:48px;background:rgba(10,14,20,.82);border:2px solid #FFD23F;color:#FFD23F;font:600 30px Inter;padding:10px 20px;border-radius:10px}
    .credit{position:absolute;right:48px;bottom:36px;font:500 24px Inter;color:rgba(255,255,255,.8);text-shadow:0 1px 3px #000}
    .label{position:absolute;left:48px;bottom:36px;font:600 22px Inter;color:rgba(255,255,255,.85);background:rgba(0,0,0,.55);padding:6px 12px;border-radius:6px;letter-spacing:.04em}`;
  const layer = async (name, body, bg = "transparent") => {
    await page.setContent(`<html><head><style>${css}body{background:${bg}}</style></head><body>${body}</body></html>`);
    await page.screenshot({ path: path.join(W, `${name}.png`), omitBackground: bg === "transparent" });
  };
  const badge = (t) => `<div class="badge">NTSB report · p. ${t}</div>`;
  await layer("band", `<div style="position:absolute;left:0;right:0;bottom:120px;height:120px;background:linear-gradient(90deg,rgba(8,12,18,.92),rgba(8,12,18,.55));display:flex;align-items:center;padding-left:72px;font:700 52px Inter">January 28, 2022 <span style="color:#FFD23F;margin:0 22px">·</span> 6:37 a.m. <span style="color:#FFD23F;margin:0 22px">·</span> Pittsburgh, PA</div>`);
  await layer("credit", `<div class="credit">Photo: NTSB</div>`);
  await layer("b_xvii", badge("xvii"));
  await layer("b_77", badge("77"));
  await layer("b_5", badge("5"));
  await layer("drains", `<div style="position:absolute;left:72px;top:110px;font:800 64px Inter;line-height:1.15;background:rgba(8,12,18,.85);padding:24px 36px;border-radius:14px">Flagged for years:<br><span style="color:#4FA3FF">clogged drains</span></div>`);
  const qbg = "#0B1118";
  await layer("q1", `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 160px"><div style="font:800 92px Inter;line-height:1.12">How does a <span style="color:#4FA3FF">clogged drain</span><br>help bring down a bridge?</div></div>`, qbg);
  await layer("q2", `<div style="position:absolute;inset:0;display:flex;flex-direction:column;justify-content:center;align-items:center;text-align:center;padding:0 160px"><div style="font:800 92px Inter;line-height:1.12">How does a <span style="color:#4FA3FF">clogged drain</span><br>help bring down a bridge?</div><div style="margin-top:56px;font:600 54px Inter;color:#FFD23F">…and why is it only part of the answer?</div></div><div class="badge">NTSB report · p. 77</div>`, qbg);
  // photo is scaled to 1920x1281 then the middle 1080 rows are used (crop y offset 100)
  const sx = 1920 / 1097, oy = 100;
  const mark = (x, y, r, text, dx, dy) => `<div style="position:absolute;left:${x * sx - r}px;top:${y * sx - oy - r}px;width:${2 * r}px;height:${2 * r}px;border:6px solid #FFD23F;border-radius:50%"></div><div style="position:absolute;left:${x * sx + dx}px;top:${y * sx - oy + dy}px;font:700 40px Inter;background:rgba(8,12,18,.85);padding:10px 18px;border-radius:8px;border-left:6px solid #FFD23F">${text}</div>`;
  await layer("annot", mark(400, 475, 150, "Transit bus", -120, -250) + mark(305, 612, 120, "Fifth car: drove off the end,<br>landed on its roof", 170, -170) + `<div class="label">ILLUSTRATION OVERLAY on NTSB photo</div>`);
  const cell = (n, l, c) => `<div style="display:flex;justify-content:space-between;align-items:baseline;padding:16px 0;border-bottom:1px solid rgba(255,255,255,.15)"><span style="font:600 40px Inter">${l}</span><span style="font:800 64px Inter;color:${c}">${n}</span></div>`;
  await layer("injuries", `<div style="position:absolute;right:96px;top:170px;width:640px;background:rgba(8,12,18,.9);border-radius:18px;padding:36px 48px"><div style="font:700 34px Inter;color:#B8C2CC;margin-bottom:12px">People involved: 9</div>${cell(0, "Killed", "#7CFF8A")}${cell(2, "Seriously injured", "#FF6B5A")}${cell(2, "Minor injuries", "#FFB04A")}${cell(4, "Uninjured", "#B8C2CC")}${cell(1, "Unknown", "#B8C2CC")}</div>`);
  const steps = ["Where the water went", "Why the steel corroded", "How the leg weakened", "The decisions around it"];
  const colors = ["#4FA3FF", "#E07A2E", "#B8C2CC", "#FFD23F"];
  for (let k = 1; k <= 4; k++) {
    const boxes = steps.map((s, i) => `<div style="width:380px;height:220px;border-radius:18px;border:4px solid ${colors[i]};background:${i < k ? "rgba(255,255,255,.06)" : "transparent"};opacity:${i < k ? 1 : 0.18};display:flex;flex-direction:column;justify-content:center;padding:0 28px"><div style="font:800 34px Inter;color:${colors[i]}">STEP ${i + 1}</div><div style="font:700 40px Inter;margin-top:10px;line-height:1.15">${s}</div></div>`).join(`<div style="font:800 60px Inter;color:rgba(255,255,255,${0.2 + 0.2 * k})">→</div>`);
    await layer(`chain${k}`, `<div style="position:absolute;top:220px;left:0;right:0;text-align:center;font:800 64px Inter">The failure chain</div><div style="position:absolute;top:420px;left:0;right:0;display:flex;justify-content:center;align-items:center;gap:22px">${boxes}</div><div style="position:absolute;bottom:120px;left:0;right:0;text-align:center;font:600 34px Inter;color:#B8C2CC">Source: NTSB Highway Investigation Report HIR-24/02</div><div class="label">ILLUSTRATION · not to scale</div>`, qbg);
  }
  await browser.close();

  // 4. edit. Scene boundaries follow the measured narration.
  const s = (i) => T[i].start, e = (i) => T[i].end;
  const tQ = s(2), tMorning = s(3), tInj = s(4), tChain = s(5);
  const photoLen = tQ, qLen = tMorning - tQ, mornLen = tChain - tMorning, chainLen = D - tChain;
  const pz = (len, out, z0, z1) => ff(["-loop", "1", "-i", photo, "-vf",
    `scale=3840:-2,crop=3840:2160:0:200,zoompan=z='${z0}+(${z1}-${z0})*on/${Math.round(len * 30)}':x='iw/2-(iw/zoom/2)':y='ih/2-(ih/zoom/2)':d=${Math.round(len * 30)}:s=1920x1080:fps=30,format=yuv420p`,
    "-frames:v", String(Math.round(len * 30)), "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", path.join(W, out)]);
  pz(photoLen, "v1.mp4", 1.0, 1.08);
  pz(mornLen, "v3.mp4", 1.0, 1.0);
  const still = (img, len, out) => ff(["-loop", "1", "-i", path.join(W, img), "-vf", "format=yuv420p", "-t", String(len), "-r", "30", "-c:v", "libx264", "-crf", "18", "-preset", "veryfast", path.join(W, out)]);
  still("q1.png", qLen, "v2.mp4");
  still("chain1.png", chainLen, "v4.mp4");
  fs.writeFileSync(path.join(W, "list.txt"), ["v1", "v2", "v3", "v4"].map((v) => `file '${v}.mp4'`).join("\n") + "\n");
  ff(["-f", "concat", "-safe", "0", "-i", path.join(W, "list.txt"), "-c", "copy", path.join(W, "base.mp4")]);

  const ov = [
    ["band", 0.4, s(1)], ["credit", 0, tQ], ["b_xvii", 0.4, s(1)], ["drains", s(1), tQ], ["b_77", s(1), tQ],
    ["q2", tQ + (T[2].end - T[2].start) * 0.55, tMorning],
    ["credit", tMorning, tChain], ["annot", tMorning + 2.0, tInj], ["b_xvii", tMorning, tInj],
    ["injuries", tInj, tChain], ["b_5", tInj, tChain],
    ["chain2", tChain + 1.2, D], ["chain3", tChain + 2.2, D], ["chain4", tChain + 3.2, D],
  ];
  const inputs = ["-i", path.join(W, "base.mp4"), "-i", path.join(W, "narration.mp3")];
  ov.forEach(([n]) => inputs.push("-loop", "1", "-i", path.join(W, `${n}.png`)));
  let chain = "[0:v]null[b0]";
  ov.forEach(([n, a, b], i) => {
    chain += `;[${i + 2}:v]format=rgba,fade=t=in:st=${a.toFixed(2)}:d=0.25:alpha=1,fade=t=out:st=${Math.max(a, b - 0.2).toFixed(2)}:d=0.2:alpha=1[l${i}];[b${i}][l${i}]overlay=0:0:enable='between(t,${a.toFixed(2)},${b.toFixed(2)})':shortest=1[b${i + 1}]`;
  });
  chain += `;[1:a]apad,atrim=0:${D.toFixed(2)},loudnorm=I=-14:TP=-1.5[a]`;
  ff([...inputs, "-filter_complex", chain, "-map", `[b${ov.length}]`, "-map", "[a]", "-t", D.toFixed(2), "-c:v", "libx264", "-crf", "19", "-preset", "medium", "-pix_fmt", "yuv420p", "-c:a", "aac", "-b:a", "160k", "-movflags", "+faststart", path.join(W, "fern-hollow-preview-45s.mp4")]);
  console.log(`preview ${probe(path.join(W, "fern-hollow-preview-45s.mp4")).toFixed(2)} s; question card at ${tQ.toFixed(2)} s`);
}
main().catch((err) => { console.error(err.message); process.exit(1); });
