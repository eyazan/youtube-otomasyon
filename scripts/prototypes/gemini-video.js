#!/usr/bin/env node
"use strict";
// Gemini video (Veo) probe/generator for the POV Shorts prototype. Reads media-gen/video-request.json:
//   { "mode": "list" }                                   -> writes media-gen/video/models.json (free)
//   { "mode": "gen", "id", "model", "prompt", "negativePrompt"?, "durationSeconds", "resolution" } -> one clip
// Spend guard: one clip per run, at most MAX_PAID clips ever (media-gen/video/ledger.json), cheap tiers only,
// at most 8 seconds. The key is read from the environment and never printed.
const fs = require("fs");
const path = require("path");
const https = require("https");

const KEY = process.env.GEMINI_API_KEY;
const HOST = "generativelanguage.googleapis.com";
const OUT = "media-gen/video";
const LEDGER = path.join(OUT, "ledger.json");
const MAX_PAID = 2;
const CHEAP = /fast|lite|omni/i;

function request(method, url, body, redirects = 3) {
  const u = new URL(url.startsWith("http") ? url : `https://${HOST}${url}`);
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const headers = { ...(u.hostname === HOST ? { "x-goog-api-key": KEY } : {}), ...(data ? { "content-type": "application/json", "content-length": Buffer.byteLength(data) } : {}) };
    const req = https.request({ method, hostname: u.hostname, path: u.pathname + u.search, headers, timeout: 600000 }, (res) => {
      if ([301, 302, 303, 307, 308].includes(res.statusCode) && res.headers.location && redirects > 0) {
        res.resume(); return resolve(request("GET", new URL(res.headers.location, u).toString(), null, redirects - 1));
      }
      const chunks = []; res.on("data", (c) => chunks.push(c));
      res.on("end", () => { const buf = Buffer.concat(chunks); let json = null; try { json = JSON.parse(buf.toString("utf8")); } catch (e) {} resolve({ status: res.statusCode, json, buf, type: res.headers["content-type"] || "" }); });
    });
    req.on("timeout", () => req.destroy(new Error("timeout"))); req.on("error", reject);
    if (data) req.write(data); req.end();
  });
}
const errText = (r) => (r.json && r.json.error && r.json.error.message) || r.buf.toString("utf8").slice(0, 300);
const sleep = (ms) => new Promise((r) => setTimeout(r, ms));

async function listModels() {
  const out = []; let token = "";
  do {
    const r = await request("GET", `/v1beta/models?pageSize=1000${token ? `&pageToken=${token}` : ""}`);
    if (r.status !== 200) throw new Error(`models list HTTP ${r.status}: ${errText(r)}`);
    for (const m of r.json.models || []) {
      const methods = m.supportedGenerationMethods || [];
      if (/veo|video|omni/i.test(m.name) || methods.includes("predictLongRunning")) out.push({ name: m.name, displayName: m.displayName, methods });
    }
    token = r.json.nextPageToken || "";
  } while (token);
  return out;
}

async function generate(req) {
  const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : [];
  if (ledger.length >= MAX_PAID) { console.error(`refused: ${ledger.length} paid clips already (cap ${MAX_PAID})`); return 4; }
  if (!CHEAP.test(req.model)) { console.error(`refused: model ${req.model} is not a fast/lite tier`); return 4; }
  if (!(Number(req.durationSeconds) >= 4 && Number(req.durationSeconds) <= 8)) { console.error("refused: durationSeconds must be 4..8"); return 4; }
  const body = { instances: [{ prompt: req.prompt }], parameters: { aspectRatio: "9:16", durationSeconds: Number(req.durationSeconds), resolution: req.resolution || "720p", ...(req.negativePrompt ? { negativePrompt: req.negativePrompt } : {}) } };
  let r = await request("POST", `/v1beta/${req.model}:predictLongRunning`, body);
  if (r.status === 400 && /resolution|duration/i.test(errText(r))) {
    console.log(`400 (${errText(r)}); retrying with model defaults for resolution`);
    delete body.parameters.resolution;
    r = await request("POST", `/v1beta/${req.model}:predictLongRunning`, body);
  }
  if (r.status !== 200 || !r.json || !r.json.name) { console.error(`start failed HTTP ${r.status}: ${errText(r)}`); return 1; }
  // From here the request may be billed: record it before polling.
  ledger.push({ at: new Date().toISOString(), id: req.id, model: req.model, durationSeconds: body.parameters.durationSeconds, resolution: body.parameters.resolution || "default" });
  fs.mkdirSync(OUT, { recursive: true }); fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 1) + "\n");
  const op = r.json.name; console.log("operation started");
  let done = null;
  for (let i = 0; i < 60; i++) {
    await sleep(10000);
    const p = await request("GET", `/v1beta/${op}`);
    if (p.status !== 200) { console.log(`poll HTTP ${p.status}`); continue; }
    if (p.json.done) { done = p.json; break; }
  }
  if (!done) { console.error("operation did not finish in 10 minutes"); return 1; }
  if (done.error) { console.error(`operation error: ${done.error.message}`); return 1; }
  const meta = JSON.parse(JSON.stringify(done.response || {}));
  fs.writeFileSync(path.join(OUT, `${req.id}.response.json`), JSON.stringify(meta, null, 1) + "\n");
  const samples = (((meta.generateVideoResponse || {}).generatedSamples) || meta.generatedVideos || meta.videos || []);
  const v = samples[0] && (samples[0].video || samples[0]);
  if (!v || !(v.uri || v.bytesBase64Encoded)) { console.error(`no video in response (keys: ${Object.keys(meta).join(",")})`); return 1; }
  let buf;
  if (v.bytesBase64Encoded) buf = Buffer.from(v.bytesBase64Encoded, "base64");
  else { const d = await request("GET", v.uri); if (d.status !== 200) { console.error(`download HTTP ${d.status}`); return 1; } buf = d.buf; }
  fs.writeFileSync(path.join(OUT, `${req.id}.mp4`), buf);
  console.log(`saved ${req.id}.mp4 (${Math.round(buf.length / 1024)} KB)`);
  return 0;
}

// Gemini Omni (generateContent with video output). The request shape is not documented where this session can
// read, so a few shapes are tried; a 400 is a rejected request (not generated, not billed). The first 200 is
// recorded in the ledger before anything else.
async function omni(req) {
  const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : [];
  if (ledger.length >= MAX_PAID) { console.error(`refused: ${ledger.length} paid clips already (cap ${MAX_PAID})`); return 4; }
  if (!CHEAP.test(req.model)) { console.error(`refused: model ${req.model} is not a fast/lite/omni tier`); return 4; }
  const secs = Number(req.durationSeconds);
  if (!(secs >= 3 && secs <= 8)) { console.error("refused: durationSeconds must be 3..8"); return 4; }
  const contents = [{ role: "user", parts: [{ text: req.prompt }] }];
  const shapes = [
    { responseModalities: ["VIDEO"], videoConfig: { aspectRatio: "9:16", durationSeconds: secs, resolution: req.resolution || "720p" } },
    { responseModalities: ["VIDEO"], videoConfig: { aspectRatio: "9:16", durationSeconds: secs } },
    { responseModalities: ["VIDEO"], videoConfig: { aspectRatio: "9:16" } },
    { responseModalities: ["VIDEO"] },
  ];
  const tried = [];
  let r = null, used = null;
  for (const g of shapes) {
    r = await request("POST", `/v1beta/${req.model}:generateContent`, { contents, generationConfig: g });
    tried.push({ generationConfig: g, status: r.status, error: r.status === 200 ? null : errText(r) });
    console.log(`shape ${JSON.stringify(g)} -> HTTP ${r.status}${r.status === 200 ? "" : `: ${errText(r).slice(0, 200)}`}`);
    if (r.status === 200) { used = g; break; }
    if (r.status !== 400) break;
  }
  fs.writeFileSync(path.join(OUT, `${req.id}.attempts.json`), JSON.stringify(tried, null, 1) + "\n");
  if (!used) return 1;
  ledger.push({ at: new Date().toISOString(), id: req.id, model: req.model, generationConfig: used, usage: r.json.usageMetadata || null });
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 1) + "\n");
  const parts = ((((r.json.candidates || [])[0] || {}).content || {}).parts) || [];
  const meta = { usageMetadata: r.json.usageMetadata || null, finishReason: ((r.json.candidates || [])[0] || {}).finishReason || null,
    parts: parts.map((p) => p.inlineData ? { inlineData: { mimeType: p.inlineData.mimeType, bytes: Math.round((p.inlineData.data || "").length * 0.75) } } : p) };
  fs.writeFileSync(path.join(OUT, `${req.id}.response.json`), JSON.stringify(meta, null, 1) + "\n");
  const vid = parts.find((p) => (p.inlineData && /^video\//.test(p.inlineData.mimeType || "")) || (p.fileData && p.fileData.fileUri));
  if (!vid) { console.error(`no video part (finishReason ${meta.finishReason})`); return 1; }
  let buf;
  if (vid.inlineData) buf = Buffer.from(vid.inlineData.data, "base64");
  else { const d = await request("GET", vid.fileData.fileUri.includes("?") ? vid.fileData.fileUri + "&alt=media" : vid.fileData.fileUri + "?alt=media"); if (d.status !== 200) { console.error(`download HTTP ${d.status}`); return 1; } buf = d.buf; }
  fs.writeFileSync(path.join(OUT, `${req.id}.mp4`), buf);
  console.log(`saved ${req.id}.mp4 (${Math.round(buf.length / 1024)} KB) usage=${JSON.stringify(meta.usageMetadata)}`);
  return 0;
}

// Gemini Omni through the Interactions API (POST /v1beta/interactions, body {model, input, response_format}).
// Shape from a third-party quote of Google's doc; unknown fields are tried first and dropped on a 400.
function findVideo(obj) {
  let hit = null;
  (function walk(o) {
    if (hit || !o || typeof o !== "object") return;
    if ((o.type === "video" || /^video\//.test(o.mime_type || o.mimeType || "")) && (o.data || o.uri)) { hit = o; return; }
    for (const v of Array.isArray(o) ? o : Object.values(o)) walk(v);
  })(obj);
  return hit;
}
const strip = (o) => JSON.parse(JSON.stringify(o, (k, v) => (k === "data" && typeof v === "string" && v.length > 200 ? `<${Math.round(v.length * 0.75)} bytes>` : v)));

async function interactions(req) {
  const ledger = fs.existsSync(LEDGER) ? JSON.parse(fs.readFileSync(LEDGER, "utf8")) : [];
  if (ledger.length >= MAX_PAID) { console.error(`refused: ${ledger.length} paid clips already (cap ${MAX_PAID})`); return 4; }
  if (!CHEAP.test(req.model)) { console.error(`refused: model ${req.model} is not a fast/lite/omni tier`); return 4; }
  const fmts = [
    { type: "video", aspect_ratio: "9:16", resolution: req.resolution || "720p", duration_seconds: Number(req.durationSeconds) || 8 },
    { type: "video", aspect_ratio: "9:16", resolution: req.resolution || "720p" },
    { type: "video", aspect_ratio: "9:16" },
  ];
  const tried = []; let r = null, used = null;
  for (const model of [req.model.replace(/^models\//, ""), req.model.startsWith("models/") ? req.model : `models/${req.model}`]) {
    for (const f of fmts) {
      r = await request("POST", "/v1beta/interactions", { model, input: req.prompt, response_format: f });
      tried.push({ model, response_format: f, status: r.status, error: r.status === 200 ? null : errText(r) });
      console.log(`${model} ${JSON.stringify(f)} -> HTTP ${r.status}${r.status === 200 ? "" : `: ${errText(r).slice(0, 200)}`}`);
      if (r.status === 200) { used = { model, response_format: f }; break; }
      if (r.status !== 400 && r.status !== 404) break;
    }
    if (used || (r.status !== 400 && r.status !== 404)) break;
  }
  fs.writeFileSync(path.join(OUT, `${req.id}.attempts.json`), JSON.stringify(tried, null, 1) + "\n");
  if (!used) return 1;
  ledger.push({ at: new Date().toISOString(), id: req.id, ...used, usage: r.json.usage || r.json.usageMetadata || null });
  fs.writeFileSync(LEDGER, JSON.stringify(ledger, null, 1) + "\n");
  let body = r.json;
  for (let i = 0; i < 60 && !findVideo(body) && body.id && !/completed|failed|cancel/i.test(body.status || ""); i++) {
    await sleep(10000);
    const p = await request("GET", `/v1beta/interactions/${encodeURIComponent(body.id)}`);
    if (p.status === 200) body = p.json; else console.log(`poll HTTP ${p.status}`);
  }
  fs.writeFileSync(path.join(OUT, `${req.id}.response.json`), JSON.stringify(strip(body), null, 1) + "\n");
  const v = findVideo(body);
  if (!v) { console.error(`no video in response (status ${body.status})`); return 1; }
  let buf;
  if (v.data) buf = Buffer.from(v.data, "base64");
  else { const d = await request("GET", v.uri); if (d.status !== 200) { console.error(`download HTTP ${d.status}`); return 1; } buf = d.buf; }
  fs.writeFileSync(path.join(OUT, `${req.id}.mp4`), buf);
  console.log(`saved ${req.id}.mp4 (${Math.round(buf.length / 1024)} KB)`);
  return 0;
}

async function main() {
  if (!KEY) { console.error("GEMINI_API_KEY is not set"); return 2; }
  const req = JSON.parse(fs.readFileSync("media-gen/video-request.json", "utf8"));
  fs.mkdirSync(OUT, { recursive: true });
  if (req.mode === "list") {
    const models = await listModels();
    fs.writeFileSync(path.join(OUT, "models.json"), JSON.stringify({ at: new Date().toISOString(), models }, null, 1) + "\n");
    console.log(`${models.length} video-capable models written`);
    return 0;
  }
  if (req.mode === "gen") return generate(req);
  if (req.mode === "omni") return omni(req);
  if (req.mode === "interactions") return interactions(req);
  console.error(`unknown mode ${req.mode}`); return 2;
}

if (require.main === module) main().then((c) => process.exit(c), (e) => { console.error(e.message); process.exit(1); });
