#!/usr/bin/env node
"use strict";
// Read-only: the most-viewed Shorts (<= 3 min) of each reference channel, through IB's OAuth token behind the
// collector's GET-only allowlist. Writes media-gen/competitors/top.json.  usage: competitor-top.js [perChannel=2]
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..", "..");
const Channel = require(path.join(root, "core/channel-context"));
const Collector = require(path.join(root, "core/profitdecoded/yt-collector"));
const { readOnly } = require(path.join(root, "scripts/intel/collect-competitors"));
const CHANNELS = {
  UChaXRIr4oVDcYONKGUbamfw: "Space Journey", "UCD_e-42ZdW4F04jI3ypD2YA": "Almost Made It", "UC63KneSeB7YjCLVx0-Jzang": "Molli Kroni",
  UCdIjjlFZczvKPlcqEdaoXlg: "Lunarzone Animates", UCAwcGfN09HLn5oTcIOi9miA: "FACTODS", UCXOT5UWS62K5JUyY2YnkY1Q: "Behind Scenes",
  UCY6IOAHri62jtPs1ocW0Q6g: "What If Calculated", UCI3RZutA9xfsSyTKj_LN0MA: "Yodhar", "UCXzdClnk--DiuRuDU8KpEwQ": "space 385",
  "UC5h1WrC25S7-RCc5yF3YZfQ": "redmark.", UC2D4PYJP5Z37lcxu3yG9ZhQ: "Stellar Collision", UCSEMqo6YXfiod_b3AGhY7Tg: "Ouranos",
  UCeDkJIjv4fYRL4pPefPDzZQ: "Atomic What If",
};
const secs = (d) => { const m = /PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/.exec(d || "") || []; return (+m[1] || 0) * 3600 + (+m[2] || 0) * 60 + (+m[3] || 0); };
async function main(per = Number(process.argv[2] || 2)) {
  const YouTube = require(path.join(root, "lib/yt"));
  const log = [];
  const tok = await YouTube.token(readOnly(YouTube.istek, log), Channel.getChannel("impossible-brief"));
  const yt = Collector.oauthClient({ accessToken: tok.erisim, request: readOnly(YouTube.istek, log), quotaBudget: 120 });
  const ch = await yt.call("channels", { part: "contentDetails,statistics", id: Object.keys(CHANNELS).join(",") });
  const out = [];
  for (const c of ch.items || []) {
    const pl = await yt.call("playlistItems", { part: "contentDetails", playlistId: c.contentDetails.relatedPlaylists.uploads, maxResults: "50" });
    const ids = (pl.items || []).map((i) => i.contentDetails.videoId);
    if (!ids.length) continue;
    const v = await yt.call("videos", { part: "snippet,statistics,contentDetails", id: ids.join(",") });
    const shorts = (v.items || []).map((x) => ({ id: x.id, channel: CHANNELS[c.id], subs: Number(c.statistics.subscriberCount), title: x.snippet.title,
      publishedAt: x.snippet.publishedAt, seconds: secs(x.contentDetails.duration), views: Number(x.statistics.viewCount || 0), likes: Number(x.statistics.likeCount || 0), comments: Number(x.statistics.commentCount || 0) }))
      .filter((x) => x.seconds > 0 && x.seconds <= 180);
    const views = shorts.map((x) => x.views).sort((a, b) => a - b);
    const median = views.length ? views[Math.floor(views.length / 2)] : null;
    for (const x of shorts.sort((a, b) => b.views - a.views).slice(0, per)) out.push({ ...x, channelMedianViews: median, channelShortsSampled: shorts.length });
  }
  fs.mkdirSync("media-gen/competitors", { recursive: true });
  fs.writeFileSync("media-gen/competitors/top.json", JSON.stringify({ at: new Date().toISOString(), quotaUsed: yt.used, videos: out }, null, 1) + "\n");
  fs.writeFileSync("media-gen/competitors/ids.txt", out.map((x) => x.id).join("\n") + "\n");
  console.log(`${out.length} videos`);
}
main().catch((e) => { console.error(`competitor-top failed: ${e.code || ""} ${String(e.message).slice(0, 200)}`); process.exitCode = 1; });
