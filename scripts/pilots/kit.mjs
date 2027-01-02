// Shared helpers of the pilot scenes. Everything is a pure function of t; all randomness is seeded.
export const clamp = (x, a = 0, b = 1) => Math.min(b, Math.max(a, x));
export const lerp = (a, b, k) => a + (b - a) * k;
export const ramp = (t, a, b) => clamp((t - a) / (b - a));
export const smooth = (k) => k * k * (3 - 2 * k);
export const ease = (t, a, b) => smooth(ramp(t, a, b));
export const outBack = (k) => 1 + 2.2 * (k - 1) ** 3 + 1.2 * (k - 1) ** 2;
export function rng(seed) { let s = seed % 2147483647 || 1; return () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646; }
export function noise3(seed) { // value noise, 0..1
  const h = (x, y, z) => { const n = Math.sin(x * 127.1 + y * 311.7 + z * 74.7 + seed * 13.37) * 43758.5453; return n - Math.floor(n); };
  const one = (x, y, z) => { const X = Math.floor(x), Y = Math.floor(y), Z = Math.floor(z), u = smooth(x - X), v = smooth(y - Y), w = smooth(z - Z); let s = 0;
    for (let i = 0; i < 8; i++) { const a = i & 1, b = (i >> 1) & 1, c = i >> 2; s += h(X + a, Y + b, Z + c) * (a ? u : 1 - u) * (b ? v : 1 - v) * (c ? w : 1 - w); } return s; };
  return (x, y, z, oct = 4) => { let s = 0, a = 0.5, n = 0; for (let i = 0; i < oct; i++) { s += one(x, y, z) * a; n += a; a /= 2; x *= 2.03; y *= 2.03; z *= 2.03; } return s / n; };
}
export function canvasTexture(THREE, w, h, draw, srgb = true) { const c = document.createElement("canvas"); c.width = w; c.height = h; draw(c.getContext("2d"), w, h); const t = new THREE.CanvasTexture(c); if (srgb) t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 8; return t; }

const esc = (s) => String(s).replace(/&/g, "&amp;").replace(/</g, "&lt;");
export function text(x, y, s, { size = 40, fill = "#fff", weight = 800, anchor = "middle", opacity = 1, stroke = "#05070c", sw = 0.16, font = "PD Sans", spacing = 0, scale = 1 } = {}) {
  return opacity <= 0 ? "" : `<text transform="translate(${x} ${y}) scale(${scale})" font-family="${font}" font-size="${size}" font-weight="${weight}" letter-spacing="${spacing}" text-anchor="${anchor}" fill="${fill}" opacity="${opacity}" stroke="${stroke}" stroke-width="${size * sw}" stroke-linejoin="round" paint-order="stroke">${esc(s)}</text>`;
}
export function caption(captions, t, y = 1610) { const c = captions.find((x) => t >= x.from && t < x.to); return c ? text(540, y, c.text, { size: 62, scale: lerp(0.94, 1, ease(t, c.from, c.from + 0.1)) }) : ""; }
export const preview = () => text(1040, 60, "PREVIEW", { size: 24, weight: 700, anchor: "end", opacity: 0.6 });

// A spacesuit figure 1.8 m tall, feet at the origin. pose: crouch 0..1, air 0..1, wave (seconds, drives the drift)
export function astronaut(THREE) {
  const g = new THREE.Group(); const suit = new THREE.MeshStandardMaterial({ color: 0xf2f3f5, roughness: 0.75 }), grey = new THREE.MeshStandardMaterial({ color: 0x7d8694, roughness: 0.7 }), accent = new THREE.MeshStandardMaterial({ color: 0xff6a2b, roughness: 0.6 });
  const visor = new THREE.MeshStandardMaterial({ color: 0xd9962e, roughness: 0.12, metalness: 0.85, emissive: 0x3a2205 });
  const mesh = (geo, m, p, x = 0, y = 0, z = 0) => { const o = new THREE.Mesh(geo, m); o.position.set(x, y, z); o.castShadow = true; o.receiveShadow = true; p.add(o); return o; };
  const body = new THREE.Group(); g.add(body);
  mesh(new THREE.CapsuleGeometry(0.235, 0.3, 8, 20), suit, body, 0, 1.12, 0); mesh(new THREE.BoxGeometry(0.44, 0.58, 0.2), grey, body, 0, 1.2, -0.27); mesh(new THREE.BoxGeometry(0.24, 0.15, 0.08), grey, body, 0, 1.14, 0.235);
  mesh(new THREE.TorusGeometry(0.2, 0.035, 10, 28), accent, body, 0, 1.4, 0).rotation.x = Math.PI / 2;
  mesh(new THREE.SphereGeometry(0.215, 28, 22), suit, body, 0, 1.585, 0); const v = mesh(new THREE.SphereGeometry(0.185, 28, 20), visor, body, 0, 1.585, 0.066); v.scale.set(1, 0.82, 0.95);
  const limb = (x, y, up, low, r) => { const a = new THREE.Group(); a.position.set(x, y, 0); body.add(a); mesh(new THREE.CapsuleGeometry(r, up, 6, 14), suit, a, 0, -up / 2 - r * 0.4, 0); const b = new THREE.Group(); b.position.y = -up - r * 0.8; a.add(b); mesh(new THREE.CapsuleGeometry(r * 0.92, low, 6, 14), suit, b, 0, -low / 2 - r * 0.4, 0); return [a, b]; };
  const [aL, eL] = limb(-0.29, 1.33, 0.24, 0.22, 0.082), [aR, eR] = limb(0.29, 1.33, 0.24, 0.22, 0.082); const [hL, kL] = limb(-0.125, 0.86, 0.3, 0.3, 0.105), [hR, kR] = limb(0.125, 0.86, 0.3, 0.3, 0.105);
  for (const e of [eL, eR]) { mesh(new THREE.SphereGeometry(0.085, 14, 12), grey, e, 0, -0.33, 0); mesh(new THREE.TorusGeometry(0.08, 0.018, 8, 20), accent, e, 0, -0.24, 0).rotation.x = Math.PI / 2; }
  for (const k of [kL, kR]) mesh(new THREE.BoxGeometry(0.2, 0.13, 0.32), grey, k, 0, -0.42, 0.05);
  g.userData.pose = ({ crouch = 0, air = 0, wave = 0, phase = 0 }) => {
    const s = Math.sin(wave * 1.3 + phase), c = Math.cos(wave * 0.9 + phase);
    for (const [h, k, d] of [[hL, kL, 1], [hR, kR, -1]]) { h.rotation.x = -crouch * 1.05 - air * (0.32 + 0.2 * s * d); k.rotation.x = crouch * 1.95 + air * (0.62 - 0.22 * s * d); h.rotation.z = d * -0.09 * air; }
    body.position.y = -crouch * 0.33; body.rotation.x = crouch * 0.32;
    for (const [a, e, d] of [[aL, eL, -1], [aR, eR, 1]]) { a.rotation.x = crouch * 0.85; a.rotation.z = d * (0.14 + air * (1.85 + 0.22 * c)); e.rotation.x = -crouch * 0.4; e.rotation.z = d * air * 0.35; }
  };
  return g;
}
