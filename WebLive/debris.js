// Hit / destruction debris: rock chunks and glowing chips fly off a struck meteor, tumble through space and can damage the player's ship.
//  - hit  (explode n=4 next to a rock): a few hot chips + a small shockwave ring
//  - kill (n=15 / 36 boss): a burst of chunks (bigger rocks first), shockwave ring, flash, desktop camera shake
//  - chunks >= medium size that strike the ship cost hull (1-4%), with a short invulnerability window; small chips are harmless
//  - heated chunks glow orange and cool down; everything disappears after ~6 s, or on hitting Earth
// Disable with ?debris=off.
import * as THREE from 'three';
import { beep } from './sd-meteors.js';
if (new URLSearchParams(location.search).get('debris') !== 'off') {
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp, S = () => globalThis.__solarDrift;
const MAX = 160, geo = new THREE.DodecahedronGeometry(1, 0), mat = new THREE.MeshStandardMaterial({ color: 0x4a3f38, roughness: .95, metalness: .1, flatShading: true, emissive: 0xff5a14, emissiveIntensity: 0 });
let mesh = null, glows = [], rings = [], chunks = [], hitAt = 0, shake = 0, wrapped = false, last = performance.now() / 1000;
const dummy = new THREE.Object3D(), glowTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'), r = g.createRadialGradient(32, 32, 0, 32, 32, 32); r.addColorStop(0, '#fff'); r.addColorStop(.25, '#ffb060'); r.addColorStop(1, 'rgba(255,90,20,0)'); g.fillStyle = r; g.fillRect(0, 0, 64, 64); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), r = g.createRadialGradient(64, 64, 34, 64, 64, 62); r.addColorStop(0, 'rgba(255,220,160,0)'); r.addColorStop(.7, 'rgba(255,200,130,.9)'); r.addColorStop(1, 'rgba(255,140,60,0)'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
const add = { transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending };

function init(A) {
  mesh = new THREE.InstancedMesh(geo, mat, MAX); mesh.instanceMatrix.setUsage(THREE.DynamicDrawUsage); mesh.count = 0; mesh.frustumCulled = false; A.scene.add(mesh);
  for (let i = 0; i < MAX; i++) { const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex, opacity: 0, ...add })); s.visible = false; A.scene.add(s); glows.push(s); }
}
function spawn(A, pos, n, boss, inherit) {
  const kill = n >= 15, count = kill ? (boss ? 46 : 20 + Math.floor(Math.random() * 8)) : 5 + Math.floor(Math.random() * 3);
  for (let i = 0; i < count; i++) {
    if (chunks.length >= MAX) chunks.shift();
    const big = kill && i < (boss ? 10 : 4), size = big ? .22 + Math.random() * (boss ? .5 : .28) : .05 + Math.random() * .12, dir = V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize(), sp = (kill ? 3 + Math.random() * 11 : 2 + Math.random() * 7) * (big ? .7 : 1);
    chunks.push({ p: pos.clone().addScaledVector(dir, .3), v: dir.multiplyScalar(sp).add(inherit), r: V(Math.random() * 6, Math.random() * 6, Math.random() * 6), rot: V(Math.random() * 6, Math.random() * 6, Math.random() * 6), s: size, sx: V(1, .6 + Math.random() * .6, .7 + Math.random() * .5), life: 5 + Math.random() * 2.5, age: 0, heat: 1, dmg: size >= .2 ? (size > .45 ? 4 : size > .3 ? 3 : 2) : 0, glow: glows[0] });
  }
  rings.push({ s: new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, ...add, opacity: .9 })), pos: pos.clone(), age: 0, dur: kill ? .55 : .3, max: kill ? (boss ? 16 : 7) : 2.4 }); A.scene.add(rings.at(-1).s);
  if (kill) { const d = pos.distanceTo(A.rig.position); shake = Math.max(shake, (boss ? .5 : .2) * clamp(1 - d / 60, .15, 1)); }
}
function wrap() {
  if (wrapped) return; wrapped = true; const prev = globalThis.__sdBoom;
  globalThis.__sdBoom = (pos, n) => {
    prev?.(pos, n); try { const A = S(); if (!A || !mesh || ![4, 15, 36].includes(n) || globalThis.__sdExplore) return;
    let near = null, dmin = 1e9; for (const e of A.enemies) { if (e.training || e.projectile) continue; const d = e.root.position.distanceTo(pos); if (d < dmin) { dmin = d; near = e; } }
    if (n === 4 && !(near && dmin < near.radius + 3)) return;     // n=4 also used for non-hit effects (e.g. atmosphere burn)
    const inherit = near ? A.center.clone().sub(pos).normalize().multiplyScalar(2.2) : V(); spawn(A, pos.clone(), n, n === 36, inherit);
    } catch (e) { console.warn('debris boom', e); }
  };
}
const prevTick = globalThis.__sdTick;
globalThis.__sdTick = function (dt) {
  prevTick?.(dt); try { tick(); } catch (e) { if (!tick.warned) { tick.warned = true; console.warn('debris tick', e); } }
};
function tick() {
  const A = S(); if (!A?.scene) return; if (!mesh) init(A); wrap();
  const now = performance.now() / 1000, d = clamp(now - last, 0, .05); last = now; const mode = A.game.state.mode, rig = A.rig.position, cam = A.camera;
  if (mode !== 'play' && mode !== 'training') { chunks.length = 0; }
  // shockwave rings
  for (let i = rings.length - 1; i >= 0; i--) { const R = rings[i]; R.age += d; const u = R.age / R.dur; if (u >= 1) { A.scene.remove(R.s); R.s.material.dispose(); rings.splice(i, 1); continue; } R.s.position.copy(R.pos); R.s.scale.setScalar(.4 + R.max * Math.sqrt(u)); R.s.material.opacity = .9 * (1 - u); }
  // chunks
  let k = 0; const hitR = 1.2;
  for (let i = chunks.length - 1; i >= 0; i--) {
    const c = chunks[i]; c.age += d; c.p.addScaledVector(c.v, d); c.heat = Math.max(0, c.heat - d / 2.2);
    const toE = c.p.clone().sub(A.center), dead = c.age > c.life || toE.length() < A.radius * 1.02;
    if (!dead && c.dmg && mode === 'play' && now - hitAt > .45 && c.p.distanceTo(rig) < hitR + c.s) {   // struck the player's ship
      hitAt = now; A.game.playerHit(c.dmg); A.explode(c.p.clone(), 3); A.sound('impact'); A.signal('DEBRIS HIT · HULL −' + c.dmg + '%', 1.4); beep(180, .12, .14, 'sawtooth'); shake = Math.max(shake, .22); c.age = 99;
    }
    if (dead || c.age > c.life) { chunks.splice(i, 1); continue; }
  }
  for (const c of chunks) {
    if (k >= MAX) break; const fade = clamp((c.life - c.age) / .9, 0, 1), sc = c.s * fade;
    dummy.position.copy(c.p); dummy.rotation.set(c.rot.x + c.r.x * c.age, c.rot.y + c.r.y * c.age, c.rot.z + c.r.z * c.age); dummy.scale.set(sc * c.sx.x, sc * c.sx.y, sc * c.sx.z); dummy.updateMatrix(); mesh.setMatrixAt(k, dummy.matrix);
    const g = glows[k]; g.visible = c.heat > .05; if (g.visible) { g.position.copy(c.p); g.scale.setScalar(c.s * (2.5 + c.heat * 5)); g.material.opacity = c.heat * .8 * fade; }
    k++;
  }
  for (let j = k; j < glows.length; j++) glows[j].visible = false;
  mesh.count = k; mesh.instanceMatrix.needsUpdate = true; mat.emissiveIntensity = chunks.length ? .12 : 0;
  // desktop camera shake (never in VR: comfort); the camera's own resting position is restored afterwards
  if (!A.xr()) {
    if (shake > .003) { cam.userData.base ||= cam.position.clone(); cam.position.set(cam.userData.base.x + (Math.random() - .5) * shake * .25, cam.userData.base.y + (Math.random() - .5) * shake * .25, cam.userData.base.z); shake *= Math.pow(.02, d); }
    else if (cam.userData.base) { cam.position.copy(cam.userData.base); cam.userData.base = null; shake = 0; }
  }
}
}
