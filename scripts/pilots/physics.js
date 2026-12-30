"use strict";
// Vertical jump on a sphere with constant take-off speed: no air, no rotation, no pull of a parent planet.
// GM and mean radius from the primary tables, read 2026-12-30:
//   Moon, Deimos: JPL Planetary Satellite Physical Parameters  https://ssd.jpl.nasa.gov/sats/phys_par/sep.html
//   Ceres, Bennu: JPL Small-Body Database (diameter, GM)       https://ssd-api.jpl.nasa.gov/sbdb.api?sstr=1&phys-par=1  (…sstr=101955)
//   Earth:        NASA NSSDCA fact sheet                       https://nssdc.gsfc.nasa.gov/planetary/factsheet/moonfact.html
// The take-off speed is our assumption, the same everywhere: 3 m/s, which lifts a person 46 cm on Earth.
(function (root) {
  const SPEED = 3;
  const BODIES = {
    earth: { name: "EARTH", GM: 398600e9, R: 6371000 },
    moon: { name: "MOON", GM: 4902.8e9, R: 1737400 },
    ceres: { name: "CERES", GM: 62.6284e9, R: 469700 },
    deimos: { name: "DEIMOS", GM: 96200, R: 6200 },
    bennu: { name: "BENNU", GM: 4.8904, R: 242.22 },
  };
  const escapeSpeed = (b) => Math.sqrt(2 * b.GM / b.R);
  // closed form: a radial Kepler orbit. Returns { escapes, height, airTime }
  function jump(b, v = SPEED) {
    const E = v * v / 2 - b.GM / b.R;
    if (E >= 0) return { escapes: true, height: Infinity, airTime: Infinity };
    const top = -b.GM / E, a = top / 2; const eta = Math.acos(1 - b.R / a); // eccentric anomaly at the ground (e = 1)
    return { escapes: false, height: top - b.R, airTime: 2 * Math.sqrt(a ** 3 / b.GM) * (Math.PI - eta + Math.sin(eta)) };
  }
  // height above the ground t seconds after take-off (0 once landed)
  function heightAt(b, t, v = SPEED) {
    if (t <= 0) return 0;
    const j = jump(b, v); if (t >= j.airTime) return 0;
    if (j.escapes) { let r = b.R, u = v; const n = Math.max(20, Math.ceil(t / 0.05)), dt = t / n; for (let i = 0; i < n; i++) { u -= b.GM / (r * r) * dt; r += u * dt; } return r - b.R; }
    const a = (j.height + b.R) / 2; const tau = Math.abs(t - j.airTime / 2) * Math.sqrt(b.GM / a ** 3); // time from the top
    let lo = 0, hi = Math.PI; for (let i = 0; i < 60; i++) { const m = (lo + hi) / 2; if (m + Math.sin(m) < tau) lo = m; else hi = m; }
    return a * (1 + Math.cos((lo + hi) / 2)) - b.R;
  }
  const api = { SPEED, BODIES, escapeSpeed, jump, heightAt };
  if (typeof module !== "undefined") module.exports = api; else root.Physics = api;
})(typeof window !== "undefined" ? window : globalThis);
