"use strict";
const test = require("node:test");
const assert = require("node:assert/strict");
const P = require("../../scripts/pilots/physics");
const near = (a, b, tol) => assert.ok(Math.abs(a - b) <= tol, `${a} is not within ${tol} of ${b}`);

test("the pilot's bodies reproduce the published NASA figures they were not taken from", () => {
  const g = (b) => b.GM / b.R ** 2;
  near(g(P.BODIES.earth), 9.82, 0.01); near(g(P.BODIES.moon), 1.62, 0.01); // NSSDCA: 9.80 (includes rotation), 1.62
  near(P.escapeSpeed(P.BODIES.earth), 11186, 5); near(P.escapeSpeed(P.BODIES.moon), 2380, 6);
});

test("every number said or shown in the first 10 seconds", () => {
  const j = Object.fromEntries(Object.entries(P.BODIES).map(([k, b]) => [k, P.jump(b)]));
  near(j.earth.height, 0.46, 0.005); near(j.earth.airTime, 0.61, 0.005); near(j.moon.airTime, 3.7, 0.05); assert.ok(j.moon.airTime < 4);
  near(j.ceres.airTime, 21, 0.5); near(j.deimos.height, 2500, 50); near(j.deimos.airTime / 120, 32, 0.5);
  assert.deepEqual(Object.entries(j).filter(([, x]) => x.escapes).map(([k]) => k), ["bennu"], "only one of the five lets you go");
});

test("the drawn motion agrees with a step-by-step integration", () => {
  for (const b of Object.values(P.BODIES)) { let r = b.R, u = P.SPEED; const dt = 1e-4; for (let i = 0; i < 4000; i++) { const a = -b.GM / r ** 2; r += u * dt + a * dt * dt / 2; u += a * dt; } near(P.heightAt(b, 0.4), r - b.R, 1e-3); }
  const m = P.BODIES.moon, j = P.jump(m); near(P.heightAt(m, j.airTime / 2), j.height, 1e-6); assert.equal(P.heightAt(m, j.airTime), 0);
});
