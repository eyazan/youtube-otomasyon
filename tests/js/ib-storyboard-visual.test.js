"use strict";
// IB-FUT-042 (252 runs, 2026-11-14 to 2026-12-30) was blocked by two objective checks of the automatic storyboard: frame 0 had
// no subject (the orbit faded in from 0: luma 24.8, sd 15.6) and at 21.25 s the "100" readout was still leaving as the
// "2032" year ruler came in on the same band. The QA thresholds are unchanged; the generator avoids both by construction.
const test = require("node:test");
const assert = require("node:assert/strict");
const Adapter = require("../../scripts/bto-studio/adapter");
const Channel = require("../../core/channel-context");
const Generator = require("../../scripts/bto-studio/auto/impossible-brief");
const style = require("../../channels/impossible-brief/premium/style-pack.json");

const topics = require("../../channels/impossible-brief/topics/topic-universe.json").topics.map((t) => t.id).filter(Boolean);
const FADE = 0.28; // exit fade of the text components (page/components/core.js)
function boards() {
  const channel = Channel.getChannel("impossible-brief"); const out = [];
  for (const id of topics) { try { const { topic } = Adapter.loadTopic("impossible-brief", id); const script = Adapter.studioScript(channel, topic); if (!script.facts.length || script.lines.length < 3) continue; out.push({ id, script, sb: Generator.build(script, style, topic) }); } catch (e) { /* unresearched record: nothing to draw */ } }
  return out;
}
// line ids -> seconds, with no pause between lines (the tightest cut the narrator can produce)
const clock = (script) => { const at = {}; let t = 0; for (const l of script.lines) { const d = 0.34 * l.text.split(/\s+/).length; at[l.id] = { start: t, end: t + d }; t += d; } return at; };
const sec = (v, at) => { if (typeof v === "number") return v; const m = /^(\w+?)(\.end)?([+-][\d.]+)?$/.exec(v); return at[m[1]][m[2] ? "end" : "start"] + Number(m[3] || 0); };
const lower = (sc) => sc.layers.flatMap((l) => (l.component === "kinetic-type" ? l.props.items.filter((it) => it.y >= 1100).map((it) => ({ at: it.at, outAt: it.outAt }))
  : l.component === "timeline-ruler" ? [{ at: l.props.enterAt, outAt: l.props.outAt }] : l.component === "depth-probe" ? (l.props.readouts || []).filter((r) => r.y >= 1100).map((r) => ({ at: r.at, outAt: r.outAt })) : []));

const all = boards();
test("the world's subject is on screen in frame 0, in every researched IB topic", () => {
  assert.ok(all.length > 20 && all.some((b) => b.id === "IB-FUT-042"), `${all.length} storyboards`);
  for (const { id, sb } of all) { const subject = sb.scenes[0].layers.filter((l) => !l.screen && l.component !== "starfield"); assert.ok(subject.length, id);
    for (const l of subject) assert.equal(l.props.enterAt, undefined, `${id}: ${l.component} fades in from an empty first frame`); }
});
test("a lower-band readout or year has left before the next scene's lower-band text arrives, in every researched IB topic", () => {
  let pairs = 0;
  for (const { id, script, sb } of all) { const at = clock(script);
    sb.scenes.slice(0, -1).forEach((sc, k) => { for (const a of lower(sc)) for (const b of lower(sb.scenes[k + 1])) { pairs += 1;
      assert.ok(a.outAt != null, `${id} ${sc.id}: no exit time`); assert.ok(sec(a.outAt, at) + FADE <= sec(b.at, at) + 1e-6, `${id} ${sc.id} -> ${sb.scenes[k + 1].id}`);
      assert.ok(sec(a.outAt, at) - sec(a.at, at) >= 0.5, `${id} ${sc.id}: the number stays long enough to read`); } }); }
  assert.ok(pairs > 10, `${pairs} pairs`);
});
