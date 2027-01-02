// "Which Worlds Could You Jump Off?": five people make the same jump at the same instant. Heights come from physics.js;
// all lanes share one clock and one scale (the grid shows it). Real time until 4.3 s, then a labelled time-lapse.
export async function create({ THREE, Kit, captions }) {
  const { lerp, clamp, ease, ramp, outBack, rng, noise3, canvasTexture, text, astronaut } = Kit; const P = window.Physics; const B = P.BODIES;
  const canvas = document.getElementById("gl"), hud = document.getElementById("hud"); const W = 1080, H = 1920;
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); gl.setPixelRatio(window.devicePixelRatio); gl.setSize(W, H, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.autoClear = false;
  const LW = W / 5, TOP = 290, BOT = 1500, LH = BOT - TOP;
  const SIM = (t) => (t < 4.3 ? t : 4.3 + (t - 4.3) * 12); // time-lapse x12 from 4.3 s
  const CUT = 6.45; const ORDER = ["earth", "moon", "ceres", "deimos", "bennu"];

  const disc = (c, x, y, r, col, dark, seed) => { const g = c.createRadialGradient(x - r * 0.4, y - r * 0.4, r * 0.1, x, y, r * 1.05); g.addColorStop(0, col); g.addColorStop(1, dark); c.save(); c.beginPath(); c.arc(x, y, r, 0, 7); c.clip(); c.fillStyle = g; c.fillRect(x - r, y - r, 2 * r, 2 * r);
    const q = rng(seed); c.globalAlpha = 0.16; for (let i = 0; i < 26; i++) { c.fillStyle = i % 2 ? "#000" : "#fff"; c.beginPath(); c.ellipse(x + (q() * 2 - 1) * r, y + (q() * 2 - 1) * r, r * (0.1 + q() * 0.35), r * (0.04 + q() * 0.1), q(), 0, 7); c.fill(); } c.restore(); };
  const stars = (c, w, h, seed, n = 90) => { const q = rng(seed); for (let i = 0; i < n; i++) { c.fillStyle = `rgba(255,255,255,${0.25 + q() * 0.7})`; const s = q() < 0.1 ? 2.6 : 1.4; c.fillRect(q() * w, q() * h, s, s); } };
  const sky = { // drawn at lane size; heights are fractions from the top
    earth: (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#1f6fd0"); g.addColorStop(0.75, "#9fd3f5"); g.addColorStop(1, "#e8f5fb"); c.fillStyle = g; c.fillRect(0, 0, w, h); const q = rng(5); c.fillStyle = "rgba(255,255,255,.75)"; for (const [x, y] of [[60, 300], [170, 520], [40, 760]]) for (let i = 0; i < 9; i++) { c.beginPath(); c.arc(x + q() * 90 - 45, y + q() * 22, 14 + q() * 20, 0, 7); c.fill(); } },
    moon: (c, w, h) => { c.fillStyle = "#0a0d14"; c.fillRect(0, 0, w, h); stars(c, w, h, 11); disc(c, w * 0.62, h * 0.24, 36, "#8fd0ff", "#0b2a66", 3); },
    ceres: (c, w, h) => { c.fillStyle = "#0b1020"; c.fillRect(0, 0, w, h); stars(c, w, h, 21, 130); const g = c.createRadialGradient(w * 0.3, h * 0.2, 0, w * 0.3, h * 0.2, 60); g.addColorStop(0, "#fff"); g.addColorStop(0.12, "#fff6d8"); g.addColorStop(1, "rgba(255,230,160,0)"); c.fillStyle = g; c.fillRect(0, 0, w, h); },
    deimos: (c, w, h) => { c.fillStyle = "#120c10"; c.fillRect(0, 0, w, h); stars(c, w, h, 31); disc(c, w * 0.95, h * 0.33, 150, "#f08a50", "#4b150b", 8); },
    bennu: (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#07131a"); g.addColorStop(1, "#0f2a33"); c.fillStyle = g; c.fillRect(0, 0, w, h); stars(c, w, h, 41, 150); },
  };
  const ground = { earth: ["#4d8f36", "#2f6424"], moon: ["#b9bcc2", "#7c8088"], ceres: ["#6d7078", "#43464e"], deimos: ["#b08e6c", "#75593f"], bennu: ["#5b646b", "#30373d"] };

  const lanes = ORDER.map((id, i) => {
    const scene = new THREE.Scene(); const bgS = new THREE.Scene(); const bgC = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 1);
    const bg = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: canvasTexture(THREE, LW * 2, LH * 2, (c) => { c.scale(2, 2); sky[id](c, LW, LH); }), toneMapped: false })); bg.position.z = -0.5; bgS.add(bg);
    const sun = new THREE.DirectionalLight(0xffffff, id === "earth" ? 3.4 : 4); sun.position.set(-4, 7, 6); sun.castShadow = true; sun.shadow.mapSize.set(1024, 1024); Object.assign(sun.shadow.camera, { left: -4, right: 4, top: 6, bottom: -2 }); scene.add(sun, new THREE.HemisphereLight(id === "earth" ? 0xbfe2ff : 0x8fa3c8, 0x40382e, id === "earth" ? 1.5 : 0.75));
    const n = noise3(3 + i); const [c1, c2] = ground[id].map((x) => new THREE.Color(x));
    const geo = new THREE.PlaneGeometry(16, 16, 150, 150); geo.rotateX(-Math.PI / 2); const p = geo.attributes.position, col = new Float32Array(p.count * 3); const c = new THREE.Color();
    for (let k = 0; k < p.count; k++) { const x = p.getX(k), z = p.getZ(k), r = Math.hypot(x, z); const flat = clamp((r - 0.55) / 1.2); const v = n(x * 0.8 + 9, 0, z * 0.8 + 9); p.setY(k, (v - 0.5) * (id === "earth" ? 0.35 : 0.95) * flat + (n(x * 5, 2, z * 5, 3) - 0.5) * 0.07 * flat); c.copy(c2).lerp(c1, clamp(n(x * 2.3, 5, z * 2.3) * 1.6 - 0.3)); c.toArray(col, k * 3); }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals(); const land = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.96 })); land.receiveShadow = true; scene.add(land);
    const q = rng(100 + i); const count = { earth: 0, moon: 26, ceres: 22, deimos: 14, bennu: 170 }[id];
    for (let k = 0; k < count; k++) { const s = id === "bennu" ? 0.08 + q() ** 3 * 0.75 : 0.04 + q() ** 3 * 0.26; const a = q() * 7, r = 0.75 + s + q() * 6; const g = new THREE.IcosahedronGeometry(s, 1); const gp = g.attributes.position; for (let m = 0; m < gp.count; m++) { const f = 0.75 + 0.5 * n(gp.getX(m) * 3 / s + k, gp.getY(m) * 3 / s, gp.getZ(m) * 3 / s, 1); gp.setXYZ(m, gp.getX(m) * f, gp.getY(m) * f * 0.75, gp.getZ(m) * f); } g.computeVertexNormals();
      const bright = id === "ceres" && k < 5; const o = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: bright ? 0xf4f7ff : c2.clone().lerp(c1, q()), roughness: 0.95, flatShading: true })); o.position.set(Math.cos(a) * r, s * 0.25, Math.sin(a) * r); o.castShadow = o.receiveShadow = true; scene.add(o); }
    const man = astronaut(THREE); man.rotation.y = [-0.25, 0.2, -0.15, 0.25, -0.2][i]; scene.add(man);
    const cam = new THREE.PerspectiveCamera(26, LW / LH, 0.1, 400);
    return { id, b: B[id], j: P.jump(B[id]), scene, bgS, bgC, man, cam, i };
  });

  // ---- second scene: Deimos, true scale (radius 6.2 km, irregular), the jumper marked by a ring --------------------------------
  const D = (() => {
    const scene = new THREE.Scene(); const R = 6.2; const n = noise3(77);
    const geo = new THREE.SphereGeometry(1, 480, 260); const p = geo.attributes.position, col = new Float32Array(p.count * 3); const c = new THREE.Color(), a = new THREE.Color("#7a5c43"), b = new THREE.Color("#d2ad86"); const v = new THREE.Vector3();
    const q = rng(9); const craters = Array.from({ length: 34 }, () => { const w = new THREE.Vector3(q() * 2 - 1, q() * 2 - 1, q() * 2 - 1).normalize(); return { w, r: 0.05 + q() ** 2 * 0.24 }; }).filter((k) => k.w.y < 0.9);
    for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i).normalize(); const top = clamp((v.y - 0.9) / 0.1); let h = 1 + ((n(v.x * 1.5 + 5, v.y * 1.5, v.z * 1.5, 3) - 0.5) * 0.22 + (n(v.x * 9, v.y * 9, v.z * 9, 4) - 0.5) * 0.03) * (1 - top);
      for (const k of craters) { const d = v.distanceTo(k.w) / k.r; if (d < 1.25) h += (d < 1 ? (d * d - 1) * 0.16 * k.r : (1.25 - d) * 0.1 * k.r) + (d < 1 ? 0.025 * k.r : 0); }
      c.copy(a).lerp(b, clamp(n(v.x * 4, v.y * 4 + 3, v.z * 4) * 1.7 - 0.35)); c.toArray(col, i * 3); v.multiplyScalar(R * h); p.setXYZ(i, v.x, v.y, v.z); }
    geo.setAttribute("color", new THREE.BufferAttribute(col, 3)); geo.computeVertexNormals();
    const globe = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ vertexColors: true, roughness: 0.97 })); scene.add(globe);
    const sun = new THREE.DirectionalLight(0xfff2e0, 4.2); sun.position.set(-8, 7, 7); scene.add(sun, new THREE.HemisphereLight(0xff9a66, 0x1a1420, 0.5));
    const mars = new THREE.Mesh(new THREE.PlaneGeometry(1, 1), new THREE.MeshBasicMaterial({ map: canvasTexture(THREE, W, H, (k, w, h) => { k.fillStyle = "#0a070b"; k.fillRect(0, 0, w, h); stars(k, w, h, 51, 420); disc(k, w * 0.86, h * 0.36, 330, "#f0905a", "#3f120a", 18); }), toneMapped: false })); const bgS = new THREE.Scene(); mars.position.z = -0.5; bgS.add(mars);
    return { scene, globe, bgS, cam: new THREE.PerspectiveCamera(30, W / H, 0.1, 200), R };
  })();
  const flat = new THREE.OrthographicCamera(-0.5, 0.5, 0.5, -0.5, 0, 1);
  const view = (x, y, w, h) => { gl.setViewport(x, H - y - h, w, h); gl.setScissor(x, H - y - h, w, h); };
  const fmt = (m) => (m < 10 ? m.toFixed(1) : Math.round(m)) + " m";

  function lanesFrame(t) {
    const s = SIM(t); const need = t < 4.3 ? Math.max(5.2, (P.SPEED * t + 1.9) / 0.76) : lerp(19.5, 24, ease(t, 4.3, 4.65)); // metres of height visible in every lane
    let o = ""; const ground = 0.13; const pxPerM = LH / need; const gy = BOT - LH * ground;
    gl.setScissorTest(true);
    for (const L of lanes) {
      const h = P.heightAt(L.b, s); const up = s > 0 && s < L.j.airTime; const landed = s >= L.j.airTime ? s - L.j.airTime : -1; const wall = t < 4.3 ? landed : landed / 12;
      const pre = 1 - ramp(t, 0, 0.09); const squash = landed >= 0 ? Math.max(0, 1 - wall / 0.35) * 0.8 : pre * 0.75;
      L.man.userData.pose({ crouch: squash, air: up ? ease(s, 0.02, 0.5) * (L.j.airTime < 1 ? 0.35 : 1) : 0, wave: s * (t < 4.3 ? 1 : 0.35), phase: L.i }); L.man.position.y = h; L.man.visible = (h + 1.9) / need < 0.855; // beyond the frame: the arrow takes over
      const dist = need / 2 / Math.tan(13 * Math.PI / 180); L.cam.position.set(0, need * (0.5 - ground), dist); L.cam.lookAt(0, need * (0.5 - ground), 0); // fixed scale at the jumper's plane
      view(L.i * LW, TOP, LW, LH); gl.clear(); gl.render(L.bgS, L.bgC); gl.clearDepth(); gl.render(L.scene, L.cam);
      const cx = L.i * LW + LW / 2, y = gy - h * pxPerM; const out = y - 1.9 * pxPerM < TOP + 20;
      if (up && !out && h > 0.8) o += `<line x1="${cx + 62}" x2="${cx + 62}" y1="${gy}" y2="${y}" stroke="#ffd34d" stroke-width="5" stroke-dasharray="2 12" stroke-linecap="round"/>`;
      if (up && (h > 0.8 || out)) o += out ? `<path d="M${cx} ${TOP + 28 + 7 * Math.sin(t * 9)}l30 36h-60z" fill="#ffd34d" stroke="#05070c" stroke-width="5" paint-order="stroke"/>` + text(cx, TOP + 118, fmt(h), { size: 42, fill: "#ffd34d" }) + text(cx, TOP + 156, "STILL RISING", { size: 24, fill: "#fff" }) : text(cx, y - 2.02 * pxPerM - 12, fmt(h), { size: 40, fill: "#ffd34d" });
      if (landed >= 0) { const k = clamp(wall / 0.22); o += text(cx, gy - 1.95 * pxPerM - 74, `${L.j.airTime < 10 ? L.j.airTime.toFixed(1) : Math.round(L.j.airTime)} s`, { size: 56, fill: "#ff6b5e", scale: outBack(k), opacity: clamp(k * 3) }) + text(cx, gy - 1.95 * pxPerM - 34, "BACK DOWN", { size: 27, scale: outBack(k), opacity: clamp(k * 3) }); }
      o += text(cx, BOT - 26, L.b.name, { size: 40 });
      if (L.i) o += `<rect x="${L.i * LW - 2}" y="${TOP}" width="4" height="${LH}" fill="#05070c"/>`;
    }
    const step = need < 9 ? 2 : 5; for (let m = step; m * pxPerM < LH * 0.8; m += step) o += `<line x1="0" x2="${W}" y1="${gy - m * pxPerM}" y2="${gy - m * pxPerM}" stroke="#fff" stroke-width="2" opacity=".16"/>` + text(8, gy - m * pxPerM - 6, `${m} m`, { size: 22, anchor: "start", weight: 600, opacity: 0.7 });
    if (t >= 4.3) o += text(540, 262, `TIME-LAPSE ×12   ${s.toFixed(0)} s`, { size: 32, fill: "#ffd34d", weight: 700 }); else o += text(540, 262, `REAL TIME   ${s.toFixed(1)} s`, { size: 32, fill: "#9fd3ff", weight: 700 });
    return o;
  }

  function deimosFrame(t) {
    const u = t - CUT; const top = lanes[3].j; const k = ease(t, CUT + 0.15, 9.45); const T = top.airTime / 2 * (1 - Math.sqrt(1 - k)); // slows towards the top, as the climb does
    const h = P.heightAt(B.deimos, Math.min(T, top.airTime / 2)) / 1000; const R = D.R;
    D.globe.rotation.y = 0.5; const z = lerp(14, 27, ease(t, CUT, 9.2)); D.cam.position.set(2.2, R + lerp(1.4, 1.1, k), z); D.cam.lookAt(lerp(0, 0.4, k), R + lerp(0.4, -1.4, k), 0); D.cam.updateMatrixWorld();
    view(0, 0, W, H); gl.setScissorTest(false); gl.clear(); gl.render(D.bgS, flat); gl.clearDepth(); gl.render(D.scene, D.cam);
    const pr = (y) => { const v = new THREE.Vector3(0, y, 0).project(D.cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; }; const [x0, y0] = pr(R), [x1, y1] = pr(R + h);
    const pulse = 26 + 5 * Math.sin(u * 8);
    return `<line x1="${x0}" y1="${y0}" x2="${x1}" y2="${y1}" stroke="#ffd34d" stroke-width="7" stroke-dasharray="3 15" stroke-linecap="round"/><circle cx="${x1}" cy="${y1}" r="${pulse}" fill="none" stroke="#ffd34d" stroke-width="6"/><circle cx="${x1}" cy="${y1}" r="9" fill="#fff"/>`
      + text(x1 + 56, y1 + 18, "YOU", { size: 40, anchor: "start" }) + text(x1 - 56, y1 + 26, h < 1 ? `${Math.round(h * 1000)} m` : `${h.toFixed(1)} km`, { size: 76, fill: "#ffd34d", anchor: "end" })
      + text(540, 1380, "DEIMOS · 12 km WIDE", { size: 44 }) + text(540, 1430, `${Math.round(Math.min(T, top.airTime / 2) / 60)} MIN AFTER TAKE-OFF`, { size: 32, fill: "#9fd3ff", weight: 700 })
      + text(540, 1476, "marker not to scale", { size: 24, weight: 600, opacity: 0.75 });
  }

  function frame(t) {
    gl.setClearColor(0x05070c); view(0, 0, W, H); gl.setScissorTest(false); gl.clear();
    let o = t < CUT ? lanesFrame(t) : deimosFrame(t);
    o += text(540, 150, "WHICH WORLDS COULD", { size: 66, weight: 800 }) + text(540, 222, "YOU JUMP OFF?", { size: 66, weight: 800, fill: "#ffd34d" });
    o += Kit.caption(captions, t, 1600) + text(540, 1690, "Same 3 m/s take-off everywhere. No air, spin or tides. Data: NASA/JPL", { size: 25, weight: 600, opacity: 0.8 }) + Kit.preview();
    if (Math.abs(t - CUT) < 0.12) o += `<rect width="${W}" height="${H}" fill="#fff" opacity="${0.6 * (1 - Math.abs(t - CUT) / 0.12)}"/>`;
    hud.innerHTML = o;
  }
  return { frame };
}
