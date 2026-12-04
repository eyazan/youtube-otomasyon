#!/usr/bin/env node
"use strict";
// Gemini image probe/generator for the POV Shorts prototype (STATUS.md, 2026-12-04). Lists the image-capable models
// this GEMINI_API_KEY can reach, then generates the first N prompts of a prompts file into an output directory.
// The key is read from the environment and never printed.
//   GEMINI_API_KEY=... node scripts/prototypes/gemini-images.js <prompts.json> <outDir> [count] [model]
const fs = require("fs");
const path = require("path");
const https = require("https");

const KEY = process.env.GEMINI_API_KEY;
const HOST = "generativelanguage.googleapis.com";

function request(method, p, body) {
  return new Promise((resolve, reject) => {
    const data = body ? JSON.stringify(body) : null;
    const req = https.request({ method, hostname: HOST, path: p, headers: { "x-goog-api-key": KEY, ...(data ? { "content-type": "application/json", "content-length": Buffer.byteLength(data) } : {}) }, timeout: 180000 }, (res) => {
      const chunks = []; res.on("data", (c) => chunks.push(c));
      res.on("end", () => { const text = Buffer.concat(chunks).toString("utf8"); let json = null; try { json = JSON.parse(text); } catch (e) {} resolve({ status: res.statusCode, json, text }); });
    });
    req.on("timeout", () => req.destroy(new Error("timeout"))); req.on("error", reject);
    if (data) req.write(data); req.end();
  });
}

async function imageModels() {
  const out = []; let token = "";
  do {
    const r = await request("GET", `/v1beta/models?pageSize=1000${token ? `&pageToken=${token}` : ""}`);
    if (r.status !== 200) throw new Error(`models list HTTP ${r.status}: ${(r.json && r.json.error && r.json.error.message) || r.text.slice(0, 200)}`);
    for (const m of r.json.models || []) if (/image|imagen/i.test(m.name)) out.push({ name: m.name, methods: m.supportedGenerationMethods || [] });
    token = r.json.nextPageToken || "";
  } while (token);
  return out;
}

async function generate(model, prompt, file) {
  const base = { contents: [{ role: "user", parts: [{ text: prompt }] }], generationConfig: { responseModalities: ["IMAGE"] } };
  // 2K vertical first (pro image models), then 9:16 at the default size, then the model's defaults
  let r = await request("POST", `/v1beta/${model}:generateContent`, { ...base, generationConfig: { ...base.generationConfig, imageConfig: { aspectRatio: "9:16", imageSize: "2K" } } });
  if (r.status === 400) r = await request("POST", `/v1beta/${model}:generateContent`, { ...base, generationConfig: { ...base.generationConfig, imageConfig: { aspectRatio: "9:16" } } });
  if (r.status === 400) r = await request("POST", `/v1beta/${model}:generateContent`, base);
  if (r.status !== 200) return { ok: false, status: r.status, error: (r.json && r.json.error && r.json.error.message) || r.text.slice(0, 300) };
  const parts = ((((r.json.candidates || [])[0] || {}).content || {}).parts) || [];
  const img = parts.find((p) => p.inlineData && /^image\//.test(p.inlineData.mimeType || ""));
  if (!img) return { ok: false, status: 200, error: `no image part (finishReason ${((r.json.candidates || [])[0] || {}).finishReason || "?"})` };
  const ext = /png/.test(img.inlineData.mimeType) ? "png" : "jpg";
  fs.writeFileSync(`${file}.${ext}`, Buffer.from(img.inlineData.data, "base64"));
  return { ok: true, file: `${file}.${ext}`, usage: r.json.usageMetadata || null };
}

async function main([promptsFile, outDir, count = "1", modelArg] = process.argv.slice(2)) {
  if (!KEY) { console.error("GEMINI_API_KEY is not set"); return 2; }
  // Hard spend guard: at most MAX_IMAGES paid image requests per run, whatever count.txt says.
  const MAX_IMAGES = 12;
  if (!(Number(count) >= 1 && Number(count) <= MAX_IMAGES)) { console.error(`count ${count} refused: 1..${MAX_IMAGES} images per run`); return 4; }
  const models = await imageModels();
  console.log("image-capable models:"); for (const m of models) console.log(`  ${m.name}  [${m.methods.join(", ")}]`);
  const candidates = models.filter((m) => m.methods.includes("generateContent"));
  const model = modelArg || (candidates.find((m) => /flash.*image/i.test(m.name)) || candidates[0] || {}).name;
  if (!model) { console.error("no image model with generateContent is available to this key"); return 3; }
  console.log(`using model: ${model}`);
  const prompts = JSON.parse(fs.readFileSync(promptsFile, "utf8"));
  fs.mkdirSync(outDir, { recursive: true });
  let failed = 0;
  for (const p of prompts.slice(0, Number(count))) {
    const res = await generate(model, p.prompt, path.join(outDir, p.id));
    console.log(`${p.id}: ${res.ok ? `OK ${path.basename(res.file)} usage=${JSON.stringify(res.usage)}` : `FAILED HTTP ${res.status}: ${res.error}`}`);
    if (!res.ok) failed += 1;
  }
  return failed ? 1 : 0;
}

if (require.main === module) main().then((c) => process.exit(c), (e) => { console.error(e.message); process.exit(1); });
module.exports = { main };
