// "The Strip That Stops an Aircraft Skin Crack": a pressurised skin panel (cylinder patch, outward = the viewer) with
// frames and tear straps behind it. Take 1: the crack runs along the panel, meets the strap, turns along it, and the skin
// between the straps opens as a flap. Take 2: the same crack with the straps removed runs on. Illustrative, not a stress analysis.
export async function create({ THREE, Kit, captions }) {
  const { lerp, clamp, ease, ramp, outBack, rng, noise3, canvasTexture, text } = Kit; const W = 1080, H = 1920;
  const canvas = document.getElementById("gl"), hud = document.getElementById("hud");
  const gl = new THREE.WebGLRenderer({ canvas, antialias: true, preserveDrawingBuffer: true }); gl.setPixelRatio(window.devicePixelRatio); gl.setSize(W, H, false);
  gl.shadowMap.enabled = true; gl.shadowMap.type = THREE.PCFSoftShadowMap; gl.toneMapping = THREE.ACESFilmicToneMapping; gl.toneMappingExposure = 0.86;
  const scene = new THREE.Scene(); const cam = new THREE.PerspectiveCamera(34, W / H, 0.1, 100);
  const R = 9, U = 7.5, V = 6; // cylinder radius (fuselage axis = x), half length, half arc of the drawn patch
  const S0 = -2.1, S1 = 2.1, HINGE = 2.3; // the two straps around the crack, and how far the crack runs along them
  const at = (u, v, out = 0) => { const a = v / R; return new THREE.Vector3(u, (R + out) * Math.sin(a), (R + out) * Math.cos(a) - R); };

  // ---- environment and light
  const env = new THREE.PMREMGenerator(gl); const es = new THREE.Scene(); const dome = new THREE.Mesh(new THREE.SphereGeometry(20, 32, 16), new THREE.MeshBasicMaterial({ side: THREE.BackSide, map: canvasTexture(THREE, 512, 256, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#dff0ff"); g.addColorStop(0.42, "#7fb2e6"); g.addColorStop(0.55, "#d9e7f2"); g.addColorStop(1, "#33475c"); c.fillStyle = g; c.fillRect(0, 0, w, h); c.fillStyle = "#fff"; c.fillRect(60, 40, 130, 26); c.fillRect(300, 60, 90, 18); }) })); es.add(dome);
  scene.environment = env.fromScene(es, 0.03).texture; scene.environmentIntensity = 0.42;
  scene.background = canvasTexture(THREE, 256, 512, (c, w, h) => { const g = c.createLinearGradient(0, 0, 0, h); g.addColorStop(0, "#3b86d6"); g.addColorStop(1, "#cfe6f8"); c.fillStyle = g; c.fillRect(0, 0, w, h); });
  const sun = new THREE.DirectionalLight(0xfff3df, 3.1); sun.position.set(-5, 7, 9); sun.castShadow = true; sun.shadow.mapSize.set(2048, 2048); sun.shadow.bias = -0.0006; sun.shadow.normalBias = 0.03; Object.assign(sun.shadow.camera, { left: -8, right: 8, top: 8, bottom: -8, near: 1, far: 30 }); scene.add(sun);
  const cabin = new THREE.PointLight(0xffc27a, 30, 14); cabin.position.set(0, 0.6, -2.6); scene.add(cabin);

  // ---- skin: painted aluminium, livery band above, bare metal below, rivet rows on frames and straps
  const TW = 3000, TH = 2400; const px = (u) => (u + U) / (2 * U) * TW, py = (v) => (1 - (v + V) / (2 * V)) * TH; const q = rng(4);
  const paint = canvasTexture(THREE, TW, TH, (c) => { c.fillStyle = "#e9edf1"; c.fillRect(0, 0, TW, TH); c.fillStyle = "#0f3f7f"; c.fillRect(0, py(4.6), TW, py(3.55) - py(4.6)); c.fillStyle = "#e2572b"; c.fillRect(0, py(3.45), TW, py(3.22) - py(3.45));
    for (let i = 0; i < 2600; i++) { c.fillStyle = `rgba(${q() < 0.5 ? "255,255,255" : "70,84,100"},${q() * 0.05})`; c.fillRect(q() * TW, q() * TH, 30 + q() * 260, 1 + q() * 2); }
    c.strokeStyle = "rgba(60,72,88,.5)"; c.lineWidth = 3; for (const v of [-2.9, 2.75]) { c.beginPath(); c.moveTo(0, py(v)); c.lineTo(TW, py(v)); c.stroke(); }
    const rivet = (x, y) => { c.fillStyle = "rgba(40,50,62,.55)"; c.beginPath(); c.arc(x + 1.5, y + 2.5, 7.5, 0, 7); c.fill(); const g = c.createRadialGradient(x - 2, y - 2, 0.5, x, y, 7); g.addColorStop(0, "#fff"); g.addColorStop(1, "#a9b4c0"); c.fillStyle = g; c.beginPath(); c.arc(x, y, 6, 0, 7); c.fill(); };
    for (const u of [-6.3, S0, S1, 6.3]) for (let v = -V + 0.12; v < V; v += 0.26) for (const d of [-0.16, 0.16]) rivet(px(u + d), py(v)); for (const v of [-2.75, -3.05, 2.6, 2.9]) for (let u = -U; u < U; u += 0.26) rivet(px(u), py(v)); });
  const mat = new THREE.MeshStandardMaterial({ map: paint, roughness: 0.36, metalness: 0.35, side: THREE.DoubleSide });
  // a grid patch whose vertices are recomputed every frame; bounds and shape come from callbacks
  function patch(nu, nv) { const g = new THREE.PlaneGeometry(1, 1, nu, nv); const o = new THREE.Mesh(g, mat); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; const back = new THREE.Mesh(g, new THREE.MeshStandardMaterial({ color: 0xa3b06a, roughness: 0.65, metalness: 0.25, side: THREE.BackSide })); back.frustumCulled = false; back.receiveShadow = true; o.material = Object.assign(mat.clone(), { side: THREE.FrontSide }); scene.add(o, back);
    return { set(fn) { const p = g.attributes.position, uv = g.attributes.uv; for (let j = 0; j <= nv; j++) for (let i = 0; i <= nu; i++) { const k = j * (nu + 1) + i; const [u, v, pos] = fn(i / nu, 1 - j / nv); p.setXYZ(k, pos.x, pos.y, pos.z); uv.setXY(k, (u + U) / (2 * U), (v + V) / (2 * V)); } p.needsUpdate = uv.needsUpdate = true; g.computeVertexNormals(); }, show(v) { o.visible = back.visible = v; } }; }
  const jag = noise3(21); const crackV = (u) => (jag(u * 3.1 + 40, 1, 0, 4) - 0.5) * 0.34 + (jag(u * 11 + 9, 2, 0, 2) - 0.5) * 0.07; // the crack line v(u)
  const NU = [70, 90, 70]; const row = (nv) => NU.map((n) => patch(n, nv)); const low = row(50), mid = row(46), top = row(24); // neighbours share every edge vertex, so no light leaks

  // ---- structure behind the skin: frames, stringers and the two tear straps
  const metal = new THREE.MeshStandardMaterial({ color: 0x9aa85f, roughness: 0.6, metalness: 0.3 }); const strapMat = new THREE.MeshStandardMaterial({ color: 0xffa51f, roughness: 0.38, metalness: 0.45, emissive: 0xff8a00, emissiveIntensity: 0.25 });
  const band = (u0, u1, v0, v1, o0, o1, m) => { const n = 60; const g = new THREE.BoxGeometry(1, 1, 1, 1, n, 1); const p = g.attributes.position; for (let i = 0; i < p.count; i++) { const P = at(p.getX(i) < 0 ? u0 : u1, lerp(v0, v1, p.getY(i) + 0.5), p.getZ(i) < 0 ? o0 : o1); p.setXYZ(i, P.x, P.y, P.z); } g.computeVertexNormals(); const o = new THREE.Mesh(g, m); o.castShadow = o.receiveShadow = true; o.frustumCulled = false; scene.add(o); return o; };
  for (const u of [-6.3, S0, S1, 6.3]) band(u - 0.05, u + 0.05, -V, V, -0.95, -0.12, metal);
  for (const v of [-4.2, -1.7, 1.5, 4.2]) band(-U, U, v - 0.05, v + 0.05, -0.42, -0.1, metal);
  const straps = [S0, S1].map((u) => band(u - 0.3, u + 0.3, -V, V, -0.085, -0.02, strapMat));
  const lining = new THREE.Mesh(new THREE.PlaneGeometry(20, 16), new THREE.MeshStandardMaterial({ color: 0x3a2c22, roughness: 1 })); lining.position.z = -3.4; scene.add(lining);
  // the strap seen through the skin: a glowing outline on the surface
  const ghost = [S0, S1].map((u) => { const m = new THREE.MeshBasicMaterial({ color: 0xffa51f, transparent: true, opacity: 0.5, depthWrite: false, toneMapped: false }); return band(u - 0.3, u + 0.3, -V, V, 0.012, 0.014, m); }); ghost.forEach((g) => { g.castShadow = g.receiveShadow = false; });

  // ---- crack edge glow, chips and escaping air
  const tip = new THREE.Mesh(new THREE.SphereGeometry(0.09, 16, 12), new THREE.MeshBasicMaterial({ color: 0xfff1c0, toneMapped: false })); const tip2 = tip.clone(); const glow = new THREE.PointLight(0xffb347, 0, 3); scene.add(tip, tip2, glow);
  const halo = canvasTexture(THREE, 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,220,140,1)"); g.addColorStop(0.3, "rgba(255,150,40,.55)"); g.addColorStop(1, "rgba(255,120,0,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const sprite = () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: halo, transparent: true, depthWrite: false, depthTest: false, blending: THREE.AdditiveBlending, toneMapped: false })); scene.add(s); return s; }; const h1 = sprite(), h2 = sprite();
  const puff = canvasTexture(THREE, 128, 128, (c) => { const g = c.createRadialGradient(64, 64, 0, 64, 64, 64); g.addColorStop(0, "rgba(255,255,255,.6)"); g.addColorStop(1, "rgba(255,255,255,0)"); c.fillStyle = g; c.fillRect(0, 0, 128, 128); });
  const air = Array.from({ length: 110 }, () => { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: puff, transparent: true, depthWrite: false, opacity: 0 })); s.userData = { u: q(), v: q(), p: q(), s: 0.5 + q(), d: q() - 0.5 }; scene.add(s); return s; });

  // state: strap present?, crack tips a..b along u, run c along the straps (0..HINGE), flap opening angle, and gape of the slit
  function shape({ a, b, c, open, gape, bounds }) {
    const size = clamp((b - a) / 3.4, 0.12, 1); const slit = (u) => (u > a && u < b ? Math.sin(Math.PI * clamp((u - a) / (b - a))) ** 0.8 * size : 0); const X = [-U, bounds[0], bounds[1], U];
    const rest = (u, v, side) => { const s = slit(u) * gape * (side > 0 ? 1 - clamp(open / 1.2) : 1), d = Math.abs(v - crackV(u)); return at(u, v + side * s * 0.13 * Math.exp(-d * 1.4), s * 0.26 * Math.exp(-d * 0.9)); };
    for (let k = 0; k < 3; k++) {
      low[k].set((x, y) => { const u = lerp(X[k], X[k + 1], x), v = lerp(-V, crackV(u), 1 - (1 - y) ** 2); return [u, v, rest(u, v, -1)]; });
      top[k].set((x, y) => { const u = lerp(X[k], X[k + 1], x), v = lerp(HINGE, V, y); return [u, v, rest(u, v, 1)]; });
      if (k !== 1) mid[k].set((x, y) => { const u = lerp(X[k], X[k + 1], x), v = lerp(crackV(u), HINGE, y); return [u, v, rest(u, v, 1)]; });
    }
    mid[1].set((x, y) => { const u = lerp(X[1], X[2], x), v0 = crackV(u), v = lerp(v0, HINGE, y); const free = clamp((c - v) / Math.max(c, 0.001)); // 1 at the crack, 0 where the skin still holds
      if (open <= 0 || free <= 0) return [u, v, rest(u, v, 1)];
      const L = c - v, ang = open * free ** 0.85, lift = rest(u, v, 1).sub(at(u, v)); const base = at(u, Math.min(c, HINGE)); const n = new THREE.Vector3(0, Math.sin(c / R), Math.cos(c / R)), d = new THREE.Vector3(0, -Math.cos(c / R), Math.sin(c / R)); const k = ang / 2; const len = L * (k < 0.01 ? 1 : Math.sin(k) / k); // the flap rolls outward on an arc
      return [u, v, base.addScaledVector(d, len * Math.cos(k)).addScaledVector(n, len * Math.sin(k)).add(lift)]; });
  }

  function frame(t) {
    const second = t >= 7.3; let o = ""; let a, b, c = 0, open = 0, gape = 1, pos, pos2 = null; let bounds = [S0, S1];
    if (!second) {
      const k = ramp(t, -0.9, 3.0); const e = k * 0.75 + k * k * 0.25; b = lerp(-1.6, S1, e); a = lerp(-1.8, S0, e); // both tips run outward; the right one leads the shot
      c = lerp(0.02, HINGE, ease(t, 3.25, 4.75)); open = 1.75 * outBack(ease(t, 4.45, 5.7)) + 0.05 * Math.sin(t * 23) * ramp(t, 5.0, 5.6) + 0.25 * ramp(t, 3.4, 4.5) * (1 - ramp(t, 4.45, 4.8)); gape = lerp(0.55, 1, e);
      pos = c > 0.05 ? at(S1, Math.max(crackV(S1), c), 0.03) : at(b, crackV(b), 0.05); if (c > 0.05) pos2 = at(S0, Math.max(crackV(S0), c), 0.03);
    } else {
      const k = ramp(t, 8.1, 9.9); b = lerp(-1.2, U + 1.5, k ** 1.5); a = lerp(-1.8, -U - 1.5, k ** 1.5); gape = lerp(1, 4.2, ease(t, 8.6, 10)); pos = at(b, crackV(b), 0.05);
    }
    shape({ a, b, c, open, gape, bounds });
    const gone = second ? ease(t, 7.45, 8.0) : 0; straps.forEach((s, i) => { s.visible = gone < 1; s.position.z = -gone * 2.2; }); const hit = !second ? Math.max(0, 1 - Math.abs(t - 3.05) / 0.45) : 0;
    ghost.forEach((g, i) => { g.visible = gone < 1; g.material.opacity = (1 - gone) * (0.34 + 0.12 * Math.sin(t * 5) + 0.45 * hit) * (second ? 1 : lerp(1, 0.55, ease(t, 4.4, 5))); g.position.x = second ? gone * (i ? 6 : -6) : 0; }); strapMat.emissiveIntensity = 0.25 + hit;
    const live = second ? t > 8.1 : t < 4.75; for (const [m, h, P] of [[tip, h1, pos], [tip2, h2, pos2]]) { const on = live && P; m.visible = h.visible = !!on; if (on) { m.position.copy(P); h.position.copy(P).setZ(P.z + 0.15); h.scale.setScalar(0.75 + 0.15 * Math.sin(t * 40) + 0.9 * hit); } } glow.intensity = live ? 2.2 : 0; glow.position.copy(pos).setZ(pos.z + 0.6);
    const flow = second ? ramp(t, 8.9, 9.5) : ramp(t, 4.6, 5.1); air.forEach((s) => { const w = s.userData, life = (t * 0.95 * w.s + w.p) % 1; const u = second ? lerp(-4, 4, w.u) : lerp(S0 + 0.3, S1 - 0.3, w.u), v = second ? 0 : lerp(0.1, 1.5, w.v); const P = at(u, v); s.position.set(P.x + w.d * life * 2.4, P.y - life * (second ? 0.3 : 1.7) + w.d * life, P.z - 0.4 + life * 4.6); s.scale.setScalar(0.35 + life * 1.7); s.material.opacity = flow * 0.34 * Math.sin(Math.PI * life); });
    // camera: chases the crack, holds on the strap, pulls back for the flap, then a wide second take
    const run = ease(t, 0, 2.7), pull = ease(t, 4.2, 5.5), w = second ? 1 : 0; const fx = second ? lerp(0, 1.2, ease(t, 8.2, 10)) : lerp(lerp(0.75, 1.0, run), 0, pull), shake = second ? 0.05 * ramp(t, 8.6, 9.3) : 0.07 * hit;
    const dist = second ? lerp(13.5, 14.5, ease(t, 8, 10)) : lerp(lerp(11.4, 9.8, run), 15, pull); cam.position.set(fx + lerp(-1.5, -7, second ? 0.45 : pull) + shake * Math.sin(t * 71), lerp(-1.0, -1.6, second ? 0.5 : pull) + shake * Math.cos(t * 63), dist); cam.lookAt(fx, second ? 0.2 : lerp(0.15, 0.9, pull), 0); cam.updateMatrixWorld();
    gl.render(scene, cam);

    const pr = (P) => { const v = P.clone().project(cam); return [(v.x + 1) * W / 2, (1 - v.y) * H / 2]; };
    if (!second && t < 4.4) { const [x, y] = pr(at(S1 - 0.3, 1.75, 0.05)); const k = ease(t, 0.1, 0.35) * (1 - ramp(t, 4.2, 4.4)); o += `<path d="M${x - 150} ${y - 8}H${x - 12}m-34 -26l34 26l-34 26" fill="none" stroke="#05070c" stroke-width="20" opacity="${k}"/><path d="M${x - 150} ${y - 8}H${x - 12}m-34 -26l34 26l-34 26" fill="none" stroke="#ffb02e" stroke-width="10" opacity="${k}"/>` + text(x - 170, y - 14, "TEAR", { size: 66, fill: "#ffb02e", anchor: "end", opacity: k }) + text(x - 170, y + 50, "STRAP", { size: 66, fill: "#ffb02e", anchor: "end", opacity: k }); }
    if (!second && t > 5.1) { const k = ramp(t, 5.1, 5.35); o += text(540, 1380, "CRACK STOPPED", { size: 74, weight: 800, fill: "#63e08a", scale: outBack(k), opacity: clamp(k * 3) }) + text(540, 1440, "small opening, controlled pressure loss", { size: 38, weight: 700, opacity: k }); }
    if (second) { const k = ramp(t, 7.4, 7.65); o += text(540, 440, "NO STRAP", { size: 92, weight: 800, fill: "#ff5a4a", scale: outBack(k), opacity: clamp(k * 3) }); }
    o += `<rect width="${W}" height="250" fill="url(#top)"/>` + text(540, 150, "THE STRIP THAT STOPS", { size: 64, weight: 800 }) + text(540, 222, "AN AIRCRAFT SKIN CRACK", { size: 64, weight: 800, fill: "#ffb02e" });
    o += Kit.caption(captions, t, 1610) + text(540, 1700, "Simplified illustration of the design principle. Source: FAA Lessons Learned", { size: 25, weight: 600, opacity: 0.9 }) + Kit.preview();
    if (Math.abs(t - 7.3) < 0.13) o += `<rect width="${W}" height="${H}" fill="#fff" opacity="${0.75 * (1 - Math.abs(t - 7.3) / 0.13)}"/>`;
    hud.innerHTML = `<defs><linearGradient id="top" x1="0" y1="0" x2="0" y2="1"><stop offset="0" stop-color="#05070c" stop-opacity=".75"/><stop offset="1" stop-color="#05070c" stop-opacity="0"/></linearGradient></defs>` + o;
  }
  return { frame };
}
