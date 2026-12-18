// Multi-lock targeting: look near the rocks and they get numbered locks (1, 2, 3, 4...). One shot then sends homing bolts to every locked rock.
//  - Lock cone (half-angle) depends on difficulty: Easy 18 deg / Normal 13 / Hard 8. Max locks grow by stage: 4 / 5 / 6.
//  - A lock fills in ~0.35 s (faster the closer to the aim centre) and is kept for 0.5 s after you look away.
//  - fire() in earth-defense-campaign.js asks globalThis.__sdLock.take() for the locked list and calls .volley() after the first hit.
// Desktop aims with the screen centre (pointer lock) or the cursor; in VR with the head direction. Disable with ?lock=off.
import * as THREE from 'three';
import { beep } from './sd-meteors.js';
if (new URLSearchParams(location.search).get('lock') !== 'off') {
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;
const CONE = [18, 13, 8], MAXLOCK = [4, 5, 6], GRACE = .5, FILL = .35;
const S = () => globalThis.__solarDrift;
let locks = [], seq = 0, last = performance.now() / 1000, mouse = null, coneEl = null, bolts = [], lastLockMode = '', lockGuideVoPlayed = false, multiLockVoPlayed = false, lockReadyVoPlayed = false;
addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; }, { passive: true });

// ---------- sprites ----------
function numTex(n) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'); g.font = '900 92px system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 12; g.strokeStyle = '#001'; g.strokeText(n, 64, 70); g.fillStyle = '#fff'; g.fillText(n, 64, 70); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function ringTex() { const c = document.createElement('canvas'); c.width = c.height = 256; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 9; g.beginPath(); g.arc(128, 128, 100, 0, 6.2832); g.stroke(); g.lineWidth = 14; for (let i = 0; i < 4; i++) { const a = i * 1.5708 + .785; g.beginPath(); g.arc(128, 128, 100, a - .22, a + .22); g.stroke(); g.beginPath(); g.moveTo(128 + Math.cos(a) * 100, 128 + Math.sin(a) * 100); g.lineTo(128 + Math.cos(a) * 124, 128 + Math.sin(a) * 124); g.stroke(); } const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const NUM = [], RING = ringTex(), glow = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.3, '#9dffd0'); r.addColorStop(1, 'rgba(60,255,160,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); return new THREE.CanvasTexture(c); })();
const spr = (map, o = {}) => new THREE.Sprite(new THREE.SpriteMaterial({ map, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, ...o }));
function mkMark(n) {
  const grp = new THREE.Group(), ring = spr(RING, { color: 0xffd25a }), num = spr(NUM[n] ||= numTex(n), { opacity: .95 }); ring.renderOrder = 997; num.renderOrder = 998; num.center.set(.1, .0);
  grp.add(ring, num); grp.userData = { ring, num }; return grp;
}

// ---------- helpers ----------
const aimRay = A => {
  const cam = A.camera, o = cam.getWorldPosition(V()); let d;
  if (!A.xr() && mouse && !document.pointerLockElement) { const nx = mouse[0] / innerWidth * 2 - 1, ny = -(mouse[1] / innerHeight) * 2 + 1; d = V(nx, ny, .5).unproject(cam).sub(o).normalize(); }
  else d = cam.getWorldDirection(V());
  return [o, d];
};
const earthBlocks = (A, o, p) => { const seg = p.clone().sub(o), L = seg.length(), dir = seg.divideScalar(L), oc = o.clone().sub(A.center), b = oc.dot(dir), c = oc.lengthSq() - A.radius * A.radius * .98, h = b * b - c; if (h < 0) return false; const t = -b - Math.sqrt(h); return t > 0 && t < L; };

// ---------- API used by fire() ----------
globalThis.__sdLock = {
  take() { const st = S()?.game.state; if (!st || st.mode !== 'play' || globalThis.__sdExplore) return null; const ready = locks.filter(l => l.prog >= 1 && S().enemies.includes(l.e)).sort((a, b) => a.num - b.num); if (!ready.length) return null; ready.forEach(l => { l.fired = true; }); return ready.map(l => l.e); },
  volley(list, damage) {
    if (!list || !list.length) return; const A = S(), st = A.game.state, n = list.length, killed = { n: list.includes(list[0]) && !A.enemies.includes(list[0]) ? 1 : 0, arrived: 1 };
    const cam = A.camera, o = cam.getWorldPosition(V()), q = cam.getWorldQuaternion(new THREE.Quaternion()), fwd = V(0, 0, -1).applyQuaternion(q), right = V(1, 0, 0).applyQuaternion(q);
    list.slice(1).forEach((e, i) => {
      const b = new THREE.Group(); b.add(spr(glow, { blending: THREE.AdditiveBlending, opacity: .95 })); b.children[0].scale.setScalar(.9); b.children[0].renderOrder = 996;
      const trail = []; for (let k = 0; k < 6; k++) { const t = spr(glow, { blending: THREE.AdditiveBlending, opacity: .5 - k * .07 }); t.scale.setScalar(.7 - k * .08); t.renderOrder = 996; b.add(t); trail.push(t); }
      A.scene.add(b); const p0 = o.clone().addScaledVector(fwd, 1.2).addScaledVector(right, (i % 2 ? .5 : -.5)).add(V(0, -.35, 0)), side = right.clone().multiplyScalar((i % 2 ? 1 : -1) * (5 + i * 1.5)).add(V(0, 2 + i, 0));
      bolts.push({ b, e, p0, c: p0.clone().addScaledVector(fwd, 7).add(side), t0: performance.now() / 1000 + .09 * (i + 1), dur: .42, trail, hist: [], damage, A, group: { killed, n, st, total: n } });
    });
    if (n === 1) return; setTimeout(() => finishGroup(killed, n, st, A), 1200);
  },
};
function finishGroup(k, n, st, A) { if (k.n >= 3) { const bonus = 50 * k.n; st.score += bonus; A.signal('MULTI-KILL ×' + k.n + ' · +' + bonus, 1.8); beep(1320, .22, .16, 'triangle'); } }

// ---------- per-frame ----------
const prevTick = globalThis.__sdTick, marks = new Map();
globalThis.__sdTick = function (dt) {
  prevTick?.(dt); const A = S(); if (!A?.game) return; const now = performance.now() / 1000, d = clamp(now - last, 0, .1); last = now; const st = A.game.state;
  // fly bolts
  for (let i = bolts.length - 1; i >= 0; i--) {
    const B = bolts[i], u = (now - B.t0) / B.dur; if (u < 0) { B.b.visible = false; continue; } B.b.visible = true;
    if (!A.enemies.includes(B.e)) { A.scene.remove(B.b); bolts.splice(i, 1); B.group.killed.arrived++; continue; }
    const tgt = B.e.root.position, k = clamp(u, 0, 1), a = B.p0.clone().lerp(B.c, k), c = B.c.clone().lerp(tgt, k), p = a.lerp(c, k);
    B.b.position.copy(p); B.hist.unshift(p.clone()); if (B.hist.length > 14) B.hist.pop(); B.trail.forEach((t, j) => { const h = B.hist[Math.min(B.hist.length - 1, (j + 1) * 2)]; if (h) t.position.copy(h).sub(p); });
    if (u >= 1) { A.scene.remove(B.b); bolts.splice(i, 1); B.A.damageTarget(B.e, B.damage); if (!A.enemies.includes(B.e)) B.group.killed.n++; B.group.killed.arrived++; beep(520 + B.group.killed.arrived * 90, .07, .09); }
  }
  const active = st.mode === 'play' && !globalThis.__sdExplore && document.documentElement.dataset.paused !== 'true' && document.documentElement.dataset.shipPage !== 'true';
  if (st.mode === 'play' && lastLockMode !== 'play') { lockGuideVoPlayed = multiLockVoPlayed = lockReadyVoPlayed = false; }
  lastLockMode = st.mode;
  if (!active) { locks.length = 0; for (const [, m] of marks) m.visible = false; if (coneEl) coneEl.style.display = 'none'; return; }
  const diff = clamp(A.game.difficulty ?? 1, 0, 2), cone = CONE[diff] * Math.PI / 180, max = MAXLOCK[clamp((st.stage || 1) - 1, 0, 2)], [o, dir] = aimRay(A);
  // candidates inside the cone
  const cands = []; for (const e of A.enemies) { if (e.training || e.projectile || !e.root.visible) continue; const v = e.root.position.clone().sub(o), dist = v.length(), ang = Math.acos(clamp(v.dot(dir) / dist, -1, 1)), pad = Math.atan2(e.radius * .8, dist); if (dist > 160 || ang - pad > cone || earthBlocks(A, o, e.root.position)) continue; cands.push({ e, ang, dist }); }
  cands.sort((a, b) => a.ang - b.ang);
  // update existing locks
  for (const l of locks) { const c = cands.find(c => c.e === l.e); if (c) { l.seen = now; l.ang = c.ang; l.dist = c.dist; l.prog = Math.min(1, l.prog + d / (FILL + .35 * c.ang / cone)); if (l.prog >= 1 && !l.beeped) { l.beeped = true; beep(660 + l.num * 140, .08, .11); } } }
  for (const c of cands) { if (locks.length >= max) break; if (!locks.some(l => l.e === c.e)) locks.push({ e: c.e, num: 0, prog: 0, seen: now, ang: c.ang, dist: c.dist }); }
  locks = locks.filter(l => !l.fired && A.enemies.includes(l.e) && now - l.seen < GRACE);
  if (locks.length && !lockGuideVoPlayed) { lockGuideVoPlayed = true; A.vo?.play('lockGuide', { key: 'lock-guide', interrupt: false }); }
  if (locks.length >= 2 && !multiLockVoPlayed) { multiLockVoPlayed = true; A.vo?.play('multiLock', { key: 'multi-lock', interrupt: false }); }
  if (locks.some(l => l.prog >= 1) && !lockReadyVoPlayed) { lockReadyVoPlayed = true; A.vo?.play('lockReady', { key: 'lock-ready', interrupt: false }); }
  // numbers: reuse the lowest free number so 1..n stay compact
  const used = new Set(locks.filter(l => l.num).map(l => l.num)); for (const l of locks) if (!l.num) { let n = 1; while (used.has(n)) n++; l.num = n; used.add(n); }
  // marks (3D sprites: visible in VR too)
  const live = new Set(); for (const l of locks) {
    let m = marks.get(l.e); if (!m || m.userData.n !== l.num) { if (m) A.scene.remove(m); m = mkMark(l.num); m.userData.n = l.num; marks.set(l.e, m); A.scene.add(m); } live.add(l.e); m.visible = true;
    const dist = A.camera.getWorldPosition(V()).distanceTo(l.e.root.position), s = Math.max(l.e.radius * 2.5, dist * .075), full = l.prog >= 1, close = 1 + (1 - l.prog) * 1.1, pulse = full ? 1 + Math.sin(now * 12) * .04 : 1, { ring, num } = m.userData;
    m.position.copy(l.e.root.position); ring.scale.setScalar(s * close * pulse); ring.material.color.setHex(full ? 0x62ffb0 : 0xffd25a); ring.material.opacity = .45 + .55 * l.prog; num.scale.setScalar(s * .32); num.position.set(s * .42, s * .42, 0).applyQuaternion(A.camera.getWorldQuaternion(new THREE.Quaternion())); num.material.opacity = full ? 1 : .6;
  }
  for (const [e, m] of marks) if (!live.has(e)) { A.scene.remove(m); marks.delete(e); }
  // desktop lock-zone hint (faint dashed circle)
  if (!A.xr()) { if (!coneEl) { coneEl = document.createElement('div'); coneEl.style.cssText = 'position:fixed;pointer-events:none;z-index:7;border:1px dashed rgba(130,255,200,.28);border-radius:50%;transform:translate(-50%,-50%)'; document.body.append(coneEl); }
    const fov = A.camera.fov * Math.PI / 180, r = Math.tan(cone) / Math.tan(fov / 2) * innerHeight / 2, cx = !document.pointerLockElement && mouse ? mouse[0] : innerWidth / 2, cy = !document.pointerLockElement && mouse ? mouse[1] : innerHeight / 2;
    coneEl.style.display = 'block'; coneEl.style.width = coneEl.style.height = r * 2 + 'px'; coneEl.style.left = cx + 'px'; coneEl.style.top = cy + 'px'; coneEl.style.borderColor = locks.some(l => l.prog >= 1) ? 'rgba(98,255,176,.55)' : 'rgba(130,255,200,.28)'; } else if (coneEl) coneEl.style.display = 'none';
};
}
