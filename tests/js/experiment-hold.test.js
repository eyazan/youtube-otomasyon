"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const cp = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const Hold = require("../../lib/experiment-hold");

const ROOT = path.join(__dirname, "..", "..");
const IB = "impossible-brief", FR = "failure-reconstructed";
const write = (body, name = "hold.json") => { const f = path.join(fs.mkdtempSync(path.join(os.tmpdir(), "hold-")), name); fs.writeFileSync(f, typeof body === "string" ? body : JSON.stringify(body)); return f; };
const ON = { enabled: true, startsAt: "2027-01-04T00:00:00Z", endsAt: "2027-01-18T00:00:00Z", channels: [FR, IB], allowSlugs: ["pilot-a"] };
const at = (iso) => new Date(iso);

test("the committed hold is OFF: nothing is held on any channel at any time", () => {
  assert.equal(JSON.parse(fs.readFileSync(Hold.FILE, "utf8")).enabled, false, "activation is an owner decision, never shipped by code");
  for (const c of [IB, FR, "goal-lore-lab"]) for (const d of ["2026-12-30", "2027-01-10"]) assert.equal(Hold.check(c, null, { now: at(d) }).held, false);
});

test("switched on: only the named channels, only inside the window, only slugs of the experiment pass", () => {
  const file = write(ON); const c = (ch, slug, iso) => Hold.check(ch, slug, { file, now: at(iso) }).held;
  assert.equal(c(IB, null, "2027-01-03T23:59:59Z"), false);
  assert.equal(c(IB, null, "2027-01-04T00:00:00Z"), true);
  assert.equal(c(FR, "some-old-topic", "2027-01-10T00:00:00Z"), true);
  assert.equal(c(FR, "pilot-a", "2027-01-10T00:00:00Z"), false);
  assert.equal(c("goal-lore-lab", null, "2027-01-10T00:00:00Z"), false);
  assert.equal(c(IB, null, "2027-01-18T00:00:00Z"), false, "it ends by itself");
});

test("a damaged or mistyped hold holds; it never lets a video through", () => {
  for (const body of ["{ enabled: true", { ...ON, enabled: "true" }, { ...ON, endsAt: null }, { ...ON, endsAt: ON.startsAt }, { ...ON, allowSlugs: "pilot-a" }]) {
    const r = Hold.check(IB, "pilot-a", { file: write(body), now: at("2027-01-10") });
    assert.equal(r.held, true); assert.equal(r.until, null, "not a planned pause, so the watchdog still alerts");
  }
});

// The real entry points with an active hold. The hold module is replaced inside the child only; the repository file stays
// off, and a run-stage directory in a temp file system keeps the channel state untouched.
function child(script, args, env = {}) {
  const pre = write(`const H = require(${JSON.stringify(path.join(ROOT, "lib", "experiment-hold.js"))}); const c = H.check; const f = ${JSON.stringify(write(ON))};
    H.check = (a, b) => c(a, b, { file: f, now: new Date("2027-01-10") });
    const S = require(${JSON.stringify(path.join(ROOT, "lib", "run-stages.js"))}); S.start = () => ({ outcome: (k, w) => console.log("OUTCOME " + k + " " + w) });
    require("child_process").spawnSync = () => { throw new Error("a held run started a child process"); };`, "pre.js");
  return cp.spawnSync(process.execPath, ["--require", pre, path.join(ROOT, script), ...args], { cwd: ROOT, encoding: "utf8", env: { PATH: process.env.PATH, HOME: process.env.HOME, ...env } });
}

test("held: the lane starts nothing on either channel, premium primary or not", () => {
  for (const c of [IB, FR]) for (const prim of ["1", "off"]) {
    const r = child("shorts-sira.js", ["--channel", c], { PUBLISH: "1", IB_PREMIUM_PRIMARY: prim, FR_PREMIUM_PRIMARY: prim, IB_PREMIUM_PUBLISH: "1", FR_PREMIUM_PUBLISH: "1" });
    assert.equal(r.status, 0, r.stderr); assert.match(r.stdout, /OUTCOME NOT_DUE EXPERIMENT_HOLD/); assert.match(r.stdout, /nothing produced/);
  }
});

test("held: the uploader refuses an old-format slug before anything else and lets a pilot continue to its own checks", () => {
  const old = child("youtube-yukle.js", ["--channel", FR, "some-old-topic"]);
  assert.equal(old.status, 18); assert.match(old.stderr, /EXPERIMENT_HOLD.*\n?.*Nothing uploaded/);
  const pilot = child("youtube-yukle.js", ["--channel", FR, "pilot-a"]);
  assert.equal(pilot.status, 1); assert.match(pilot.stderr, /Is bulunamadi/, "passes the hold, then stops: no such package");
});

test("a held day is neither recovered nor reported as a failure by the SLA check", async () => {
  const { check } = require("../../production-sla-check"); const channel = require("../../core/channel-context").getChannel(IB);
  const youtube = { token: async () => "t", istemci: () => ({}), verifyChannelIdentity: async () => {}, yuklemeler: async () => ({ ids: [] }), videolar: async () => [] };
  const base = { channel, date: "2026-01-05", verifyYouTube: true, youtube };
  const normal = await check({ ...base, hold: () => ({ held: false }) });
  assert.equal(normal.safeToRecover, true, "without a hold the empty day is recovered");
  const held = await check({ ...base, hold: () => ({ held: true, until: "2027-01-18T00:00:00Z", why: "EXPERIMENT_HOLD" }) });
  assert.equal(held.safeToRecover, false); assert.equal(held.healthy, true);
  const broken = await check({ ...base, hold: () => ({ held: true, until: null, why: "EXPERIMENT_HOLD: broken" }) });
  assert.equal(broken.safeToRecover, false); assert.equal(broken.healthy, false);
});
