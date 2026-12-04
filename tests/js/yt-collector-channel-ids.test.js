"use strict";
// Reference channels can be given by channel id (referenceChannelIds) as well as by handle, and the snapshot keeps
// each channel's creation date and total video count (AI Shorts channel study, STATUS.md 2026-12-04).
const test = require("node:test");
const assert = require("node:assert");
const Collector = require("../../core/profitdecoded/yt-collector");

function fakeClient() {
  const calls = [];
  return { calls, used: 0, budget: 10000, async call(endpoint, params) {
    calls.push([endpoint, params]);
    if (endpoint === "channels" && params.forHandle) return { items: [] };
    if (endpoint === "channels") return { items: params.id.split(",").map((id) => ({ id, snippet: { title: `T-${id}`, publishedAt: "2025-06-01T00:00:00Z" }, statistics: { subscriberCount: "1200", videoCount: "345" }, contentDetails: { relatedPlaylists: { uploads: `UU-${id}` } } })) };
    if (endpoint === "playlistItems") return { items: [{ contentDetails: { videoId: "v1" } }] };
    if (endpoint === "videos") return { items: [{ id: "v1", snippet: { channelId: "x", title: "What If?", publishedAt: "2026-11-01T00:00:00Z" }, statistics: { viewCount: "100000", likeCount: "900", commentCount: "12" }, contentDetails: { duration: "PT21S" } }] };
    return { items: [] };
  } };
}

test("referenceChannelIds are collected without a handle lookup, with creation date and video count", async () => {
  const yt = fakeClient();
  const { snapshot } = await Collector.collect({ referenceChannelIds: ["UC_A", "UC_B"], baselineVideos: 50 }, { client: yt });
  assert.deepEqual(snapshot.channels.map((c) => c.id).sort(), ["UC_A", "UC_B"]);
  const a = snapshot.channels.find((c) => c.id === "UC_A");
  assert.equal(a.createdAt, "2025-06-01T00:00:00Z");
  assert.equal(a.videoCount, 345);
  assert.equal(a.videos[0].durationSec, 21);
  assert.ok(!yt.calls.some(([e, p]) => e === "channels" && p.forHandle), "no handle lookups when only ids are given");
});
