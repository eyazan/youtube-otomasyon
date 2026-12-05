#!/usr/bin/env node
"use strict";
// Read-only stats of ImpossibleBrief's own latest uploads (views, likes, comments, privacy, publishAt), with the
// channel's own OAuth credentials behind the competitor collector's GET-only allowlist. Writes one JSON file.
//   node scripts/prototypes/ib-own-stats.js <out.json> [n=12]
const fs = require("fs");
const path = require("path");
const root = path.resolve(__dirname, "..", "..");
const Channel = require(path.join(root, "core/channel-context"));
const Collector = require(path.join(root, "core/profitdecoded/yt-collector"));
const { readOnly } = require(path.join(root, "scripts/intel/collect-competitors"));

// The competitor allowlist plus one read: GET youtubeanalytics /v2/reports. Anything else is refused.
function readOnlyWithAnalytics(inner, log) {
  const base = readOnly(inner, log);
  return (opt = {}, body) => {
    const method = String(opt.method || "GET").toUpperCase();
    if (method === "GET" && opt.hostname === "youtubeanalytics.googleapis.com" && /^\/v2\/reports\?/.test(String(opt.path || ""))) {
      log.push({ method, host: opt.hostname, path: "/v2/reports", allowed: true });
      return inner(opt, body);
    }
    return base(opt, body);
  };
}
const ALWAYS = ["ScTTgDcJoII", "f5Izmudy48c"]; // the two POV Shorts under test
const CURVE = new Set(ALWAYS);

// Same-source numbers from the Analytics API (it lags the Data API by about a day): views, engagedViews
// (views past the first seconds, the "stayed to watch" side of a Short), average % viewed, and the retention
// curve for the POV Shorts plus the best stock Short.
async function analytics(YouTube, tok, log, items, ids) {
  const api = YouTube.istemci(tok, readOnlyWithAnalytics(YouTube.istek, log)).analytics;
  const end = new Date().toISOString().slice(0, 10);
  const out = [];
  const best = items.filter((x) => !ALWAYS.includes(x.id)).sort((a, b) => Number(b.statistics.viewCount || 0) - Number(a.statistics.viewCount || 0))[0];
  if (best) CURVE.add(best.id);
  for (const x of items) {
    const start = x.snippet.publishedAt.slice(0, 10);
    const a = await api({ startDate: start, endDate: end, filters: "video==" + x.id, metrics: "views,engagedViews,averageViewDuration,averageViewPercentage,shares,subscribersGained" });
    const row = {};
    if (a.ok && a.veri && a.veri.rows && a.veri.rows[0]) a.veri.columnHeaders.forEach((h, i) => { row[h.name] = a.veri.rows[0][i]; });
    const r = { id: x.id, title: x.snippet.title, ok: !!a.ok, error: a.ok ? null : a.neden, ...row,
      stayedPct: row.views ? Math.round(1000 * row.engagedViews / row.views) / 10 : null };
    if (CURVE.has(x.id)) {
      const c = await api({ startDate: start, endDate: end, filters: "video==" + x.id + ";audienceType==ORGANIC", dimensions: "elapsedVideoTimeRatio", metrics: "audienceWatchRatio,relativeRetentionPerformance" });
      r.curve = c.ok && c.veri && c.veri.rows ? c.veri.rows.filter((q, i) => i % 5 === 4).map((q) => ({ at: q[0], watch: q[1], relative: q[2] })) : (c.neden || null);
    }
    out.push(r);
  }
  for (const r of out) console.log(`${r.id} views=${r.views} engaged=${r.engagedViews} stayed=${r.stayedPct}% avg%=${r.averageViewPercentage}`);
  return { note: "Analytics API, publish date to today; lags the Data API by about a day", rows: out, missing: ids.filter((i) => !out.some((r) => r.id === i)) };
}

async function main([out, n = "12"] = process.argv.slice(2)) {
  const channel = Channel.getChannel("impossible-brief");
  const YouTube = require(path.join(root, "lib/yt"));
  const log = [];
  const tok = await YouTube.token(readOnly(YouTube.istek, log), channel);
  const yt = Collector.oauthClient({ accessToken: tok.erisim, request: readOnly(YouTube.istek, log), quotaBudget: 50 });
  const ch = await yt.call("channels", { part: "snippet,statistics,contentDetails", mine: "true" });
  const c = (ch.items || [])[0]; if (!c) throw new Error("no channel for these credentials");
  const pl = await yt.call("playlistItems", { part: "contentDetails", playlistId: c.contentDetails.relatedPlaylists.uploads, maxResults: String(Math.min(50, Number(n))) });
  const ids = (pl.items || []).map((i) => i.contentDetails.videoId);
  const v = ids.length ? await yt.call("videos", { part: "snippet,statistics,status,contentDetails", id: ids.join(",") }) : { items: [] };
  const result = {
    fetchedAt: new Date().toISOString(), channel: { id: c.id, title: c.snippet.title, subscribers: Number(c.statistics.subscriberCount), videos: Number(c.statistics.videoCount), views: Number(c.statistics.viewCount) },
    videos: (v.items || []).map((x) => ({ id: x.id, title: x.snippet.title, publishedAt: x.snippet.publishedAt, privacy: x.status.privacyStatus, synthetic: x.status.containsSyntheticMedia === undefined ? null : x.status.containsSyntheticMedia, madeForKids: x.status.madeForKids, selfDeclaredMadeForKids: x.status.selfDeclaredMadeForKids, description: x.snippet.description, tags: x.snippet.tags || [], publishAt: x.status.publishAt || null, views: Number(x.statistics.viewCount || 0), likes: Number(x.statistics.likeCount || 0), comments: Number(x.statistics.commentCount || 0), duration: x.contentDetails ? x.contentDetails.duration : null })),
    analytics: await analytics(YouTube, tok, log, v.items || [], ids),
    quotaUsed: yt.used, refusedRequests: log.filter((r) => !r.allowed).length,
  };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(result, null, 1) + "\n");
  for (const x of result.videos.slice(0, 5)) console.log(`${x.privacy} ${x.title.slice(0, 50)}`);
  return 0;
}
if (require.main === module) main().then((c) => { process.exitCode = c; }).catch((e) => { console.error(`ib-own-stats failed: ${e.code || ""} ${String(e.message).slice(0, 200)}`); process.exitCode = 1; });
