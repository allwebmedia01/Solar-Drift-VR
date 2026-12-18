// Procedural meteor models that replace the enemy ships (fighter / saucer / boss slots in __sdModels).
// Each template is a Group scaled to ~1 unit: [rock (userData.spin = tumble rates), fire trail].
// The game points a model's +Z along its heading, so the trail streams out toward -Z (behind the rock).
import * as THREE from 'three';
import { mergeVertices } from './vendor/utils/BufferGeometryUtils.js';

// ---------- seeded value noise ----------
function rng(seed) { let s = seed >>> 0; return () => { s = (s + 0x6D2B79F5) >>> 0; let t = s; t = Math.imul(t ^ t >>> 15, t | 1); t ^= t + Math.imul(t ^ t >>> 7, t | 61); return ((t ^ t >>> 14) >>> 0) / 4294967296; }; }
function makeNoise(seed) {
  const r = rng(seed), P = new Uint8Array(512), p = [...Array(256).keys()];
  for (let i = 255; i > 0; i--) { const j = Math.floor(r() * (i + 1)); [p[i], p[j]] = [p[j], p[i]]; }
  for (let i = 0; i < 512; i++) P[i] = p[i & 255];
  const g = (h, x, y, z) => { const u = (h & 1) ? x : -x, v = (h & 2) ? y : -y, w = (h & 4) ? z : -z; return u + v + w; };
  const fade = t => t * t * t * (t * (t * 6 - 15) + 10), lerp = (a, b, t) => a + (b - a) * t;
  return (x, y, z) => {
    const X = Math.floor(x) & 255, Y = Math.floor(y) & 255, Z = Math.floor(z) & 255; x -= Math.floor(x); y -= Math.floor(y); z -= Math.floor(z);
    const u = fade(x), v = fade(y), w = fade(z), A = P[X] + Y, AA = P[A] + Z, AB = P[A + 1] + Z, B = P[X + 1] + Y, BA = P[B] + Z, BB = P[B + 1] + Z;
    return lerp(lerp(lerp(g(P[AA], x, y, z), g(P[BA], x - 1, y, z), u), lerp(g(P[AB], x, y - 1, z), g(P[BB], x - 1, y - 1, z), u), v),
      lerp(lerp(g(P[AA + 1], x, y, z - 1), g(P[BA + 1], x - 1, y, z - 1), u), lerp(g(P[AB + 1], x, y - 1, z - 1), g(P[BB + 1], x - 1, y - 1, z - 1), u), v), w) * .6;   // ~[-1,1]
  };
}
const fbm = (n, x, y, z, o = 5) => { let a = 1, f = 1, s = 0, t = 0; for (let i = 0; i < o; i++) { s += n(x * f, y * f, z * f) * a; t += a; a *= .5; f *= 2.03; } return s / t; };

// ---------- one rock ----------
// cfg: seed, detail, stretch[x,y,z], rough, craters, lava:[r,g,b] glow colour, rock0/rock1: [r,g,b] dark/light albedo, crackScale, crackWidth
function buildRock(cfg) {
  const N = makeNoise(cfg.seed), N2 = makeNoise(cfg.seed + 77), R = rng(cfg.seed + 5);
  let geo = new THREE.IcosahedronGeometry(1, cfg.detail); geo.deleteAttribute('normal'); geo.deleteAttribute('uv'); geo = mergeVertices(geo, 1e-4);
  const pos = geo.attributes.position, n = pos.count, col = new Float32Array(n * 3), glow = new Float32Array(n);
  const craters = Array.from({ length: cfg.craters }, () => { const d = new THREE.Vector3(R() - .5, R() - .5, R() - .5).normalize(); return { d, r: .28 + R() * .3, depth: .09 + R() * .1 }; });
  const v = new THREE.Vector3(), c0 = new THREE.Color(...cfg.rock0), c1 = new THREE.Color(...cfg.rock1), cc = new THREE.Color();
  for (let i = 0; i < n; i++) {
    v.fromBufferAttribute(pos, i).normalize();
    const big = fbm(N, v.x * 1.3, v.y * 1.3, v.z * 1.3, 3), mid = fbm(N, v.x * 3.2 + 9, v.y * 3.2, v.z * 3.2, 4), fine = fbm(N, v.x * 9 + 3, v.y * 9, v.z * 9 + 5, 3);
    let h = 1 + big * cfg.rough + mid * cfg.rough * .45 + fine * .035;
    // craters: smooth bowl with a raised rim
    for (const c of craters) { const dd = Math.acos(Math.min(1, v.dot(c.d))) / c.r; if (dd < 1.35) h -= dd < 1 ? c.depth * (1 - dd * dd) * (1 - dd * dd) : -c.depth * .25 * Math.sin((dd - 1) / .35 * Math.PI); }
    // glowing fissures: thin zero-set of a low-frequency noise
    const cr = Math.abs(fbm(N2, v.x * cfg.crackScale, v.y * cfg.crackScale, v.z * cfg.crackScale, 3));
    const gl = Math.max(0, 1 - cr / cfg.crackWidth); glow[i] = gl * gl * gl * (3 - 2 * gl);
    h -= glow[i] * .035;                                 // fissures sit slightly sunken
    v.multiplyScalar(h); pos.setXYZ(i, v.x * cfg.stretch[0], v.y * cfg.stretch[1], v.z * cfg.stretch[2]);
    const t = Math.min(1, Math.max(0, .5 + mid * 1.4 + fine * .8)); cc.copy(c0).lerp(c1, t); const dark = 1 - glow[i] * .75; col[i * 3] = cc.r * dark; col[i * 3 + 1] = cc.g * dark; col[i * 3 + 2] = cc.b * dark;
  }
  geo.setAttribute('color', new THREE.BufferAttribute(col, 3)); geo.setAttribute('glow', new THREE.BufferAttribute(glow, 1)); geo.computeVertexNormals(); geo.computeBoundingBox();
  const mat = new THREE.MeshStandardMaterial({ vertexColors: true, roughness: .92, metalness: .12, flatShading: false });
  const lava = new THREE.Color(...cfg.lava);
  mat.onBeforeCompile = sh => {
    sh.uniforms.uLava = { value: lava }; sh.uniforms.uTime = mat.userData.uTime = { value: 0 };
    sh.vertexShader = sh.vertexShader.replace('#include <common>', '#include <common>\nattribute float glow; varying float vGlow;').replace('#include <begin_vertex>', '#include <begin_vertex>\nvGlow = glow;');
    sh.fragmentShader = sh.fragmentShader.replace('#include <common>', '#include <common>\nvarying float vGlow; uniform vec3 uLava; uniform float uTime;')
      .replace('#include <emissivemap_fragment>', '#include <emissivemap_fragment>\nfloat pulse = .78 + .22 * sin(uTime * 3.0 + vGlow * 9.0);\ntotalEmissiveRadiance += uLava * vGlow * pulse * 1.7 + uLava * pow(vGlow, 3.0) * 1.1;');
  };
  const mesh = new THREE.Mesh(geo, mat); mesh.userData.isRock = true; return mesh;
}

// ---------- fire / ion trail ----------
let trailTex = null;
function trailTexture() {
  if (trailTex) return trailTex; const c = document.createElement('canvas'); c.width = 16; c.height = 128; const g = c.getContext('2d'), gr = g.createLinearGradient(0, 0, 0, 128);   // y=0 head -> y=128 tail
  gr.addColorStop(0, 'rgba(255,255,255,.95)'); gr.addColorStop(.12, 'rgba(255,200,110,.75)'); gr.addColorStop(.45, 'rgba(255,90,20,.33)'); gr.addColorStop(1, 'rgba(120,20,0,0)'); g.fillStyle = gr; g.fillRect(0, 0, 16, 128);
  trailTex = new THREE.CanvasTexture(c); trailTex.colorSpace = THREE.SRGBColorSpace; return trailTex;
}
function glowTexture(rgb) { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), col = `rgb(${rgb.map(x => Math.round(x * 255)).join(',')})`, r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, col); r.addColorStop(1, 'rgba(0,0,0,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function buildTrail(len, rad, tint) {
  const grp = new THREE.Group(), tex = glowTexture([1, .6, .25]), N = 11;
  for (let i = 0; i < N; i++) {                    // soft comet tail: a chain of additive glows shrinking and fading behind the rock
    const f = i / (N - 1), s = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, color: i < 2 ? new THREE.Color(1, .85, .6) : tint, opacity: .62 * (1 - f) ** 1.6 + .03, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending }));
    s.scale.setScalar(rad * (2.3 - f * 1.7)); s.position.z = -.12 - f * len; grp.add(s);
  }
  return grp;
}

// ---------- templates ----------
function chunk(cfg, scale, p, spin) { const m = buildRock({ ...cfg, detail: Math.max(8, cfg.detail - 10), craters: 1 }); m.scale.setScalar(scale); m.position.copy(p); m.userData.isRock = false; m.userData.selfSpin = spin; return m; }
function template(cfg, trail, orbiters = 0) {
  const root = new THREE.Group(), rockGrp = new THREE.Group(), rock = buildRock(cfg);
  const box = rock.geometry.boundingBox, size = box.getSize(new THREE.Vector3()), k = 1 / Math.max(size.x, size.y, size.z); rockGrp.add(rock); rockGrp.scale.setScalar(k);
  rockGrp.userData.spin = cfg.spin;
  for (let i = 0; i < orbiters; i++) { const a = i / orbiters * Math.PI * 2, r = 1.25 + i % 2 * .35; rockGrp.add(chunk(cfg, .11 + (i % 3) * .035, new THREE.Vector3(Math.cos(a) * r * size.x * .5, (i % 2 - .5) * .5, Math.sin(a) * r * size.z * .5), 1)); }
  const tr = buildTrail(trail.len, trail.rad, trail.tint); tr.userData.trail = true; root.add(rockGrp, tr); root.userData.meteor = true; return root;
}
export function makeMeteorTemplates() {
  // small, fast scout-rock (class FIGHTER / SCOUT) : jagged charcoal rock with orange magma veins
  const fighter = template({ seed: 11, detail: 34, stretch: [1, .86, 1.28], rough: .34, craters: 5, lava: [1, .3, .04], rock0: [.04, .035, .035], rock1: [.2, .15, .12], crackScale: 1.5, crackWidth: .02, spin: [.7, .45, .25] }, { len: 1.5, rad: .34, tint: new THREE.Color(1, .7, .45) });
  // saucer slot: flattened ice-iron asteroid with cyan-green crystal fissures
  const saucer = template({ seed: 29, detail: 34, stretch: [1.15, .62, 1.05], rough: .26, craters: 7, lava: [.15, .9, .75], rock0: [.035, .05, .06], rock1: [.2, .25, .29], crackScale: 1.8, crackWidth: .018, spin: [.2, .6, .1] }, { len: 1.3, rad: .3, tint: new THREE.Color(.55, 1, .8) });
  // heavy / boss: huge fractured planetoid, magma-red fissures + orbiting debris
  const boss = template({ seed: 53, detail: 42, stretch: [1.05, .95, 1.1], rough: .3, craters: 9, lava: [1, .12, .18], rock0: [.03, .022, .025], rock1: [.2, .11, .11], crackScale: 1.7, crackWidth: .032, spin: [.12, .2, .07] }, { len: 1.8, rad: .42, tint: new THREE.Color(1, .4, .45) }, 7);
  return { enemy_fighter: fighter, enemy_saucer: saucer, boss_dreadnought: boss };
}
// per-frame: tumble rocks + animate lava pulse (called from arcade-wow flight / globally)
export function tumble(root, dt, t) {
  root.traverse(o => { if (o.userData.spin) { const s = o.userData.spin; o.rotation.x += s[0] * dt; o.rotation.y += s[1] * dt; o.rotation.z += s[2] * dt; } if (o.userData.selfSpin) { o.rotation.y += 1.2 * dt; o.rotation.x += .7 * dt; } if (o.material?.userData?.uTime) o.material.userData.uTime.value = t; });
}

// ---------- low "incoming" rumble (own AudioContext, WebAudio synth) ----------
// brown-noise body swelling through a low-pass + a sub sine gliding upward as the rock closes in. pan: -1..1, mass: 1 small .. 3 huge
let actx = null, noiseBuf = null;
function audioCtx() {
  if (!actx) { const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return null; actx = new AC(); }
  if (actx.state === 'suspended') actx.resume().catch(() => {}); return actx;
}
for (const ev of ['pointerdown', 'keydown']) addEventListener(ev, () => audioCtx(), { passive: true });
export function rumble({ pan = 0, mass = 1, dur = 5, gain = .5 } = {}) {
  const c = audioCtx(); if (!c || c.state !== 'running') return; const t = c.currentTime;
  if (!noiseBuf) { noiseBuf = c.createBuffer(1, c.sampleRate * 2, c.sampleRate); const d = noiseBuf.getChannelData(0); let last = 0; for (let i = 0; i < d.length; i++) { last = (last + .02 * (Math.random() * 2 - 1)) / 1.02; d[i] = last * 3.2; } }
  const out = c.createGain(), env = out.gain; env.setValueAtTime(0, t); env.linearRampToValueAtTime(gain * (.55 + mass * .25), t + dur * .78); env.exponentialRampToValueAtTime(.001, t + dur * 1.12);
  const p = c.createStereoPanner ? c.createStereoPanner() : null; if (p) { p.pan.setValueAtTime(pan, t); p.pan.linearRampToValueAtTime(pan * .25, t + dur); out.connect(p).connect(c.destination); } else out.connect(c.destination);
  const n = c.createBufferSource(); n.buffer = noiseBuf; n.loop = true; const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 2.2; lp.frequency.setValueAtTime(70, t); lp.frequency.exponentialRampToValueAtTime(190 + mass * 40, t + dur * .85);
  n.connect(lp).connect(out); n.start(t); n.stop(t + dur * 1.2);
  const f0 = 44 / (.6 + mass * .4), sub = c.createOscillator(), sg = c.createGain(); sub.type = 'sine'; sub.frequency.setValueAtTime(f0, t); sub.frequency.exponentialRampToValueAtTime(f0 * 1.55, t + dur * .85); sg.gain.value = .9; sub.connect(sg).connect(out); sub.start(t); sub.stop(t + dur * 1.2);
  const th = c.createOscillator(), tg = c.createGain(); th.type = 'sawtooth'; th.frequency.setValueAtTime(f0 * 1.5, t); th.frequency.exponentialRampToValueAtTime(f0 * 2.6, t + dur * .85); tg.gain.value = .12; const tlp = c.createBiquadFilter(); tlp.type = 'lowpass'; tlp.frequency.value = 160; th.connect(tlp).connect(tg).connect(out); th.start(t); th.stop(t + dur * 1.2);
}

// short UI blip (lock-on ticks etc.)
export function beep(freq = 880, dur = .09, gain = .12, type = 'sine') {
  const c = audioCtx(); if (!c || c.state !== 'running') return; const t = c.currentTime, o = c.createOscillator(), g = c.createGain();
  o.type = type; o.frequency.setValueAtTime(freq, t); o.frequency.exponentialRampToValueAtTime(freq * 1.5, t + dur); g.gain.setValueAtTime(gain, t); g.gain.exponentialRampToValueAtTime(.001, t + dur); o.connect(g).connect(c.destination); o.start(t); o.stop(t + dur + .02);
}
