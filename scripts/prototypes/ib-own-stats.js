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
  const v = ids.length ? await yt.call("videos", { part: "snippet,statistics,status", id: ids.join(",") }) : { items: [] };
  const result = {
    fetchedAt: new Date().toISOString(), channel: { id: c.id, title: c.snippet.title, subscribers: Number(c.statistics.subscriberCount), videos: Number(c.statistics.videoCount), views: Number(c.statistics.viewCount) },
    videos: (v.items || []).map((x) => ({ id: x.id, title: x.snippet.title, publishedAt: x.snippet.publishedAt, privacy: x.status.privacyStatus, publishAt: x.status.publishAt || null, views: Number(x.statistics.viewCount || 0), likes: Number(x.statistics.likeCount || 0), comments: Number(x.statistics.commentCount || 0) })),
    quotaUsed: yt.used, refusedRequests: log.filter((r) => !r.allowed).length,
  };
  fs.mkdirSync(path.dirname(out), { recursive: true });
  fs.writeFileSync(out, JSON.stringify(result, null, 1) + "\n");
  for (const x of result.videos.slice(0, 5)) console.log(`${x.privacy} ${x.title.slice(0, 50)}`);
  return 0;
}
if (require.main === module) main().then((c) => { process.exitCode = c; }).catch((e) => { console.error(`ib-own-stats failed: ${e.code || ""} ${String(e.message).slice(0, 200)}`); process.exitCode = 1; });
