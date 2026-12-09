// Narration for a 3D Short: free Edge voice through lib/edge-narration.js (unchanged), word times out.
// usage: node core/blender/narrate.js <script.json> <workdir>
//   script.json: { "voice": "en-US-AndrewNeural", "rate": "+6%", "lines": ["...", ...] }
// writes <workdir>/voice.mp3 and <workdir>/narration.json {durationSec, lineTimes, words, lines}
"use strict";
const fs = require("fs"), path = require("path"), cp = require("child_process");
const ROOT = path.resolve(__dirname, "../..");
const [scriptPath, work] = process.argv.slice(2);
const spec = JSON.parse(fs.readFileSync(scriptPath, "utf8"));
fs.mkdirSync(work, { recursive: true });
const out = path.join(work, "narration.json");
if (fs.existsSync(out) && JSON.parse(fs.readFileSync(out, "utf8")).lines.join("\n") === spec.lines.join("\n")) { console.log("narration cached"); process.exit(0); }
const probe = (f) => +cp.execFileSync("ffprobe", ["-v", "error", "-show_entries", "format=duration", "-of", "csv=p=0", f]).toString();
const proxy = process.env.HTTPS_PROXY || process.env.https_proxy;
if (proxy) { // proxied cloud container: the Edge WebSocket must go through HTTPS_PROXY
  const id = require.resolve("msedge-tts", { paths: [ROOT] }); const tts = require(id);
  const { HttpsProxyAgent } = require(require.resolve("https-proxy-agent", { paths: [ROOT] }));
  const Base = tts.MsEdgeTTS;
  require.cache[id].exports = { ...tts, MsEdgeTTS: class extends Base { constructor(o) { super({ ...(o || {}), agent: new HttpsProxyAgent(proxy) }); } } };
}
const { narrate } = require(path.join(ROOT, "lib/edge-narration"));
narrate({ lines: spec.lines, voice: spec.voice || "en-US-AndrewNeural", rate: spec.rate || "+6%", out: path.join(work, "voice.mp3"), probe })
  .then((r) => { fs.writeFileSync(out, JSON.stringify({ durationSec: r.durationSec, lineTimes: r.lineTimes, words: r.words, mode: r.mode, lines: spec.lines }, null, 1)); console.log("voice", r.mode, r.durationSec.toFixed(2), "s"); })
  .catch((e) => { console.error(e); process.exit(1); });
