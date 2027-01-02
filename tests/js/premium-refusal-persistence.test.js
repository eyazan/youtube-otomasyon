"use strict";
// A refused topic must stay refused on the next runner. IB-FUT-042 was reserved afresh and refused by QA in 252 runs (from
// 2026-11-14 to 2026-12-30): channels/impossible-brief/premium/.gitignore ignored approvals/, so the refusal never
// reached main. Two real checkouts of one remote, committed the way the workflow commits (`git add channels`).
const test = require("node:test");
const assert = require("node:assert/strict");
const cp = require("child_process");
const fs = require("fs");
const os = require("os");
const path = require("path");
const Channel = require("../../core/channel-context");
const Lane = require("../../core/pipeline/premium-lane");
const Publish = require("../../core/pipeline/premium-publish");

const ROOT = path.resolve(__dirname, "..", "..");
const PREFIX = { "impossible-brief": "IB", "failure-reconstructed": "FR", "behind-the-ordinary": "HLT", "goal-lore-lab": "GLL" };
const W = (f, o) => { fs.mkdirSync(path.dirname(f), { recursive: true }); fs.writeFileSync(f, typeof o === "string" ? o : JSON.stringify(o, null, 1)); };
const topic = (id) => ({ id, slug: id.toLowerCase(), title: `Topic ${id}`, coreQuestion: "Why?", facts: [], narration: [] });

for (const slug of Object.keys(PREFIX)) test(`${slug}: a QA refusal in one checkout is seen by the next clean checkout, which takes the next topic`, () => {
  const tmp = fs.mkdtempSync(path.join(os.tmpdir(), "refusal-")); const remote = path.join(tmp, "remote.git");
  const env = { ...process.env, GIT_CONFIG_GLOBAL: "/dev/null", GIT_CONFIG_NOSYSTEM: "1" };
  const git = (cwd, ...a) => { const r = cp.spawnSync("git", ["-c", "user.name=t", "-c", "user.email=t@example.invalid", ...a], { cwd, env, encoding: "utf8" }); assert.equal(r.status, 0, `git ${a.join(" ")}: ${r.stderr}`); return r.stdout; };
  const channelIn = (checkout) => { const real = Channel.getChannel(slug); const base = path.join(checkout, "channels", slug);
    return { ...real, entry: { ...real.entry, enabled: true }, retired: null, paths: { ...real.paths, base, state: path.join(base, "state"), production: path.join(base, "state", "production"), packages: path.join(base, "reports") } }; };
  // ImpossibleBrief, where it happened: its real researched topics and the lane's own selection
  const real = slug === "impossible-brief" ? Lane.qualified(Channel.getChannel(slug), { bar: null }).ok.map((q) => q.topic) : null;
  const topics = real ? real.slice(0, 2) : [topic(`${PREFIX[slug]}-T1`), topic(`${PREFIX[slug]}-T2`)];
  assert.equal(topics.length, 2);
  const seen = [];
  const run = (checkout) => { const ch = channelIn(checkout);
    // the studio renders whatever it is asked for; objective QA blocks it
    const spawn = (bin, args) => { const id = args[args.indexOf("--topic") + 1]; seen.push(id); W(path.join(ch.paths.base, "premium", id, "out", "review-package.json"), { verdict: "BLOCKED" }); return { status: 0, stdout: "", stderr: "" }; };
    const reserved = () => new Set(Publish.approvals(ch).map((a) => a.topicId));
    const P = PREFIX[slug];
    assert.equal(Publish.run(ch, { env: { PUBLISH: "1", [`${P}_PREMIUM_PUBLISH`]: "1", [`${P}_PREMIUM_MIN_FREE_MB`]: "1", [`${P}_PREMIUM_MIN_DISK_MB`]: "1", PREMIUM_RENDER_LOCK_DIR: tmp }, spawn, gate: () => ({}), log: () => {}, nextTopic: () => (real ? Lane.qualified(ch, { bar: null }).ok.map((q) => q.topic).find((t) => topics.some((x) => x.id === t.id)) : topics.find((t) => !reserved().has(t.id))) || null }), null); };
  try {
    git(tmp, "init", "-q", "--bare", "-b", "main", remote);
    const a = path.join(tmp, "a"), b = path.join(tmp, "b");
    git(tmp, "clone", "-q", remote, a); git(a, "checkout", "-q", "-B", "main");
    const premium = path.join("channels", slug, "premium");
    W(path.join(a, premium, ".gitignore"), fs.readFileSync(path.join(ROOT, premium, ".gitignore"), "utf8"));
    if (fs.existsSync(path.join(ROOT, ".gitignore"))) W(path.join(a, ".gitignore"), fs.readFileSync(path.join(ROOT, ".gitignore"), "utf8"));
    W(path.join(a, premium, "publication-policy.json"), { schema: "premium.publication-policy.v1", channel: slug, status: "SIGNED", signedBy: "test", signedAt: "2026-01-01T00:00:00Z" });
    git(a, "add", "-A"); git(a, "commit", "-qm", "base"); git(a, "push", "-q", "origin", "main");
    run(a);
    git(a, "add", "channels"); git(a, "commit", "-qm", "state"); git(a, "push", "-q", "origin", "main");
    git(tmp, "clone", "-q", remote, b); run(b);
    assert.deepEqual(seen, topics.map((t) => t.id), "the second checkout renders the next topic, not the refused one");
    const rec = JSON.parse(fs.readFileSync(path.join(b, premium, "approvals", `${topics[0].id}.json`), "utf8")); assert.match(rec.refused.why, /BLOCKED/);
    assert.ok(!git(b, "ls-files").includes("review-package.json") || slug === "behind-the-ordinary", "render output stays out of git");
  } finally { fs.rmSync(tmp, { recursive: true, force: true }); }
});

test("the two ImpossibleBrief refusals lost between runs are restored and never qualify again", () => {
  const Channel = require("../../core/channel-context"); const Lane = require("../../core/pipeline/premium-lane"); const Premium = require("../../core/pipeline/premium-publish");
  const channel = Channel.getChannel("impossible-brief"); const { ok, refused } = Lane.qualified(channel, { bar: Lane.growthBar });
  for (const id of ["IB-FUT-042", "IB-EAR-059"]) {
    const a = Premium.approvals(channel).find((x) => x.topicId === id);
    assert.ok(a && a.refused && a.refused.why === "package verdict BLOCKED", `${id} carries its refusal`);
    assert.equal(a.publish, null, "a restored refusal is not an approval");
    assert.ok(!ok.some((r) => r.topic.id === id)); assert.ok(refused.find((r) => r.topic.id === id).why.includes("reserved for a premium publication"));
  }
  assert.ok(ok.length > 0, "the lane has a next topic");
});
