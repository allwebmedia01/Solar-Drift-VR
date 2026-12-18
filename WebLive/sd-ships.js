// Ship flow: pick a ship (5 craft with different power / speed / armor / fire style) before every launch.
// Adds: ship stats + fire styles (laser, blaster, cannon, scatter, railgun), armor, new hangar screen drawn on the game's panel.
// Hooks (game code): __sdHangar.draw (ship page), __sdFire (after each shot), cooldown factor ship.cd, ship getter. Disable: ?ships=off
import { SHIPS } from './campaign-cockpit.js?v=41-cockpit';
import * as THREE from 'three';
if (new URLSearchParams(location.search).get('ships') !== 'off') {
const S = () => globalThis.__solarDrift, V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);

// ---------- ship table ----------
const DEF = {
  sentinel: { stats: [3, 3, 3], fire: 'laser',   cd: 1,    armor: 1,   fireName: 'LASER',    desc: "Single precise beam. Easy to use.", role: "Balanced · great for everyone", descTh: "ลำแสงเดี่ยว แม่นยำ ใช้ง่าย", roleTh: "สมดุล · เหมาะกับทุกคน" },
  spectre:  { stats: [2, 5, 2], fire: 'blaster', cd: .58,  armor: 1.3, fireName: 'BLASTER',  desc: "Very high fire rate, light shots. Fragile hull.", role: "Fast & agile · grabs items quickly", descTh: "ยิงรัวเร็วมาก แต่เบา · ยานเปราะ", roleTh: "ไว คล่อง · เก็บของเร็ว" },
  guardian: { stats: [5, 1, 5], fire: 'cannon',  cd: 1.55, armor: .55, fireName: 'CANNON',   desc: "Heavy shells with area blast. Slow fire rate.", role: "Tank · heavy hits, slow to move", descTh: "กระสุนหนัก ระเบิดวงกว้าง · ยิงช้า", roleTh: "ถึก แรง · เคลื่อนที่ช้า" },
  nova:     { stats: [3, 4, 2], fire: 'scatter', cd: 1.05, armor: 1.1, fireName: 'SCATTER',  desc: "Fires 3 beams at once. Great vs. fighters and scouts.", role: "Spread fire · sweeps small squads", descTh: "ยิง 3 ทิศพร้อมกัน เก่งกับฝูงเล็ก", roleTh: "ยิงกระจาย · กวาดฝูง" },
  lancer:   { stats: [5, 3, 2], fire: 'rail',    cd: 2.1,  armor: 1.15, fireName: 'RAILGUN', desc: "Railgun pierces every ship in line. Slow reload.", role: "Piercing power · aim carefully", descTh: "เจาะทะลุทุกลำในแนวเดียว · ยิงช้า", roleTh: "พลังทะลวง · เล็งให้ดี" },
};
Object.assign(SHIPS[0], DEF.sentinel); Object.assign(SHIPS[1], DEF.spectre); Object.assign(SHIPS[2], DEF.guardian);
SHIPS[1].damage = 0; SHIPS[2].damage = 1;
if (!SHIPS.some(s => s.id === 'nova')) SHIPS.push(
  { id: 'nova', name: 'NOVA', model: 'craft-racer', speed: 1.1, boost: 1.12, damage: 0, color: 0xff9a5c, ...DEF.nova },
  { id: 'lancer', name: 'LANCER', model: 'craft-speederb', speed: .95, boost: 1.0, damage: 2, color: 0xc08bff, ...DEF.lancer });
for (const s of SHIPS) { const d = DEF[s.id]; if (d) s.role = new URLSearchParams(location.search).get('lang') === 'th' ? d.roleTh : d.role; }

// ---------- hangar screen ----------
const ICON = {   // little pictograms of each fire pattern, drawn at (x,y) in 'col'
  laser: (c, x, y) => { c.moveTo(x - 60, y); c.lineTo(x + 60, y); },
  blaster: (c, x, y) => { for (let i = -3; i <= 3; i++) { c.moveTo(x + i * 18 - 6, y); c.lineTo(x + i * 18 + 6, y); } },
  cannon: (c, x, y) => { c.moveTo(x - 60, y); c.lineTo(x + 20, y); c.moveTo(x + 52, y); c.arc(x + 36, y, 16, 0, 6.3); },
  scatter: (c, x, y) => { c.moveTo(x - 50, y); c.lineTo(x + 60, y - 34); c.moveTo(x - 50, y); c.lineTo(x + 64, y); c.moveTo(x - 50, y); c.lineTo(x + 60, y + 34); },
  rail: (c, x, y) => { c.moveTo(x - 64, y); c.lineTo(x + 64, y); for (const d of [-14, 16, 44]) { c.moveTo(x + d, y - 14); c.lineTo(x + d, y + 14); } },
};
const hex = n => '#' + n.toString(16).padStart(6, '0');
function bar(c, h, U, x, y, label, v, col) {
  U.txt(c, label, x, y + 16, 17, U.C.dim, 700, 'left', 3);
  for (let i = 0; i < 5; i++) { c.fillStyle = i < v ? col : 'rgba(255,255,255,.11)'; c.beginPath(); c.roundRect(x + 114 + i * 48, y, 40, 16, 5); c.fill(); }
}
globalThis.__sdHangar = {
  picked: false,
  draw(c, h) {
    const U = globalThis.__sdUI; if (!U?.screen) return false;
    const ships = h.SHIPS, cur = ships[h.index] || ships[0]; if (!cur || !cur.stats) return false; const col = hex(cur.color), th = new URLSearchParams(location.search).get('lang') !== 'en', d = DEF[cur.id];
    const specs = ships.map((s, j) => ({ id: 'ship-' + j, kind: 'card', on: j === h.index, color: hex(s.color), x: 185 + j * 218, y: 486, w: 204, h: 84, fn: () => h.pick(j), ship: s }));
    specs.push({ id: 'launch', kind: 'primary', x: 510, y: 590, w: 420, h: 74, label: h.ready === false ? 'กำลังโหลด…' : 'เริ่มภารกิจ', fn: h.launch });
    for (const b of specs) h.button(b.id, b.x, b.y, b.w, b.h, '', b.fn, false);
    c.clearRect(0, 0, 1440, 900);
    const shade = c.createLinearGradient(180, 0, 790, 0); shade.addColorStop(0, 'rgba(4,13,24,.82)'); shade.addColorStop(.78, 'rgba(4,13,24,.45)'); shade.addColorStop(1, 'rgba(4,13,24,0)');
    c.fillStyle = shade; c.beginPath(); c.roundRect(182, 120, 610, 344, 22); c.fill();
    c.fillStyle = col; c.fillRect(182, 142, 4, 300);
    U.txt(c, 'SOLAR DRIFT', 206, 156, 18, U.C.dim, 700, 'left', 4);
    U.txt(c, cur.name, 204, 226, 62, U.C.text, 800, 'left', 3);
    // weapon badge + pictogram
    c.fillStyle = 'rgba(92,225,230,.12)'; c.beginPath(); c.roundRect(206, 244, 232, 34, 9); c.fill();
    c.strokeStyle = col; c.lineWidth = 1.5; c.stroke();
    const weaponTh = { LASER: 'เลเซอร์', BLASTER: 'บลาสเตอร์', CANNON: 'ปืนใหญ่', SCATTER: 'ปืนกระจาย', RAILGUN: 'ปืนรางแม่เหล็ก' }; U.txt(c, th ? weaponTh[d.fireName] : d.fireName, 222, 267, 17, col, 800, 'left', 2);
    c.save(); c.translate(384, 261); c.scale(.48, .48); c.strokeStyle = col; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); ICON[cur.fire]?.(c, 0, 0); c.stroke(); c.restore();
    U.txt(c, th ? d.roleTh : d.role, 206, 306, 22, U.C.text, 500, 'left', 0);
    bar(c, h, U, 206, 332, th ? 'พลังโจมตี' : 'POWER', cur.stats[0], '#FF9A5C');
    bar(c, h, U, 206, 364, th ? 'ความเร็ว' : 'SPEED', cur.stats[1], '#5CCBFF');
    bar(c, h, U, 206, 396, th ? 'เกราะ' : 'ARMOR', cur.stats[2], '#7DF0B8');
    if (document.documentElement.dataset.xr === '1') {
      U.txt(c, th ? 'VR: ชี้ + Trigger ยิง · จอยซ้าย/กำมือซ้าย บิน · B/Y พักเกม' : 'VR: AIM + TRIGGER FIRE · LEFT STICK / GRIP FLY · B/Y PAUSE', 720, 468, 17, U.C.accent, 700, 'center', 2);
    }
    for (const b of specs) {
      U.draw(c, b, h.hover === b.id);
      if (b.ship) {
        const s = b.ship, cc = hex(s.color);
        U.txt(c, s.name, b.x + b.w / 2, b.y + 36, 23, b.on ? '#FFFFFF' : U.C.text, 800, 'center', 2);
        c.save(); c.translate(b.x + b.w / 2, b.y + 62); c.scale(.52, .52); c.strokeStyle = b.on ? cc : 'rgba(180,215,235,.48)'; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); ICON[s.fire]?.(c, 0, 0); c.stroke(); c.restore();
      }
    }
    return true;
  },
};

// ---------- AAA Space-Sim Sci-Fi Weapon Visuals (Wing Cannons + Shader Beams + Shield Impacts) ----------
const pulses = [], bolts = [], sparks3d = [], impacts = [];
const cylGeo = new THREE.CylinderGeometry(1, 1, 1, 12, 1, true);
const sphGeo = new THREE.SphereGeometry(1, 14, 10);
const ringGeo = new THREE.RingGeometry(.62, 1, 28);
const sparkGeo = new THREE.BoxGeometry(.032, .032, .52);
const shieldCapGeo = new THREE.SphereGeometry(1, 18, 12, 0, Math.PI * 2, 0, Math.PI * .52);

// Soft radial flare + star cross texture for blazing muzzle flashes & plasma cores
const flareTex = (() => {
  const cv = document.createElement('canvas'); cv.width = cv.height = 128;
  const g = cv.getContext('2d'), r = g.createRadialGradient(64, 64, 0, 64, 64, 64);
  r.addColorStop(0, 'rgba(255,255,255,1)'); r.addColorStop(.16, 'rgba(255,255,255,.92)');
  r.addColorStop(.42, 'rgba(180,245,255,.32)'); r.addColorStop(1, 'rgba(0,0,0,0)');
  g.fillStyle = r; g.fillRect(0, 0, 128, 128);
  g.fillStyle = 'rgba(255,255,255,.85)';
  g.fillRect(62, 10, 4, 108); g.fillRect(10, 62, 108, 4);
  const t = new THREE.CanvasTexture(cv); t.colorSpace = THREE.SRGBColorSpace; return t;
})();

const addMat = (col, op = .9) => new THREE.MeshBasicMaterial({ color: col, transparent: true, opacity: op, toneMapped: false, depthWrite: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide });

// Animated scrolling energy-pulse beam shader
function makeEnergyBeamMat(col) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col) }, uTime: { value: 0 }, uAlpha: { value: 1 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV;
      void main(){ vUv = uv; vN = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uTime, uAlpha; varying vec2 vUv; varying vec3 vN, vV;
      void main(){
        float rim = pow(abs(dot(normalize(vN), normalize(vV))), 1.35);
        float pulse = 0.65 + 0.35 * sin(vUv.y * 38.0 - uTime * 46.0);
        float tip = smoothstep(0.0, 0.06, vUv.y) * smoothstep(1.0, 0.92, vUv.y);
        vec3 c = mix(uCol, vec3(1.0), pow(rim, 2.4) * 0.85);
        gl_FragColor = vec4(c * (1.1 + pulse * 0.45), rim * pulse * tip * uAlpha);
      }`,
    transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
}

// Fresnel shield-ripple dome shader on enemy impact
function makeShieldHitMat(col) {
  return new THREE.ShaderMaterial({
    uniforms: { uCol: { value: new THREE.Color(col) }, uProg: { value: 0 } },
    vertexShader: `varying vec2 vUv; varying vec3 vN, vV;
      void main(){ vUv = uv; vN = normalize(normalMatrix * normal);
      vec4 mv = modelViewMatrix * vec4(position, 1.0); vV = normalize(-mv.xyz);
      gl_Position = projectionMatrix * mv; }`,
    fragmentShader: `uniform vec3 uCol; uniform float uProg; varying vec2 vUv; varying vec3 vN, vV;
      void main(){
        float fres = pow(1.0 - abs(dot(normalize(vN), normalize(vV))), 2.0);
        float wave = smoothstep(0.22, 0.0, abs(vUv.y - (1.0 - uProg)));
        float grid = 0.72 + 0.28 * sin(vUv.x * 36.0) * sin(vUv.y * 22.0);
        float a = (fres * 0.55 + wave * 0.95) * (1.0 - uProg) * grid;
        gl_FragColor = vec4(mix(uCol, vec3(1.0), wave * 0.7), a);
      }`,
    transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide
  });
}

let muzzleLight = null, impactLight = null, muzzleLightT = 0, impactLightT = 0;
function ensureLights(scene) {
  if (!muzzleLight) { muzzleLight = new THREE.PointLight(0x66f0ff, 0, 9, 1.6); scene.add(muzzleLight); }
  if (!impactLight) { impactLight = new THREE.PointLight(0xffaa55, 0, 16, 1.5); scene.add(impactLight); }
}

// Compute left/right space-fighter wing cannon world positions below the cockpit canopy
let barrelToggle = 0;
// Guns are mounted on the hull OUTSIDE the cockpit shell (ship frame: VR = rig, desktop = camera), so shots visibly leave the ship
// through the windshield instead of from the pilot's hands/head. Positions are shared with cockpit-360.js (__sdGunMounts).
function getWingMuzzles(A) {
  const G = globalThis.__sdGunMounts || { x: 2.6, y: -1.0, z: -5.4, cy: -1.3, cz: -5.8 };
  let frame;
  if (A.xr?.()) frame = A.rig; else { frame = A.camera; frame.updateMatrixWorld(true); }
  const pos = frame.getWorldPosition(V()), q = frame.getWorldQuaternion(new THREE.Quaternion());
  const at = (x, y, z) => V(x, y, z).applyQuaternion(q).add(pos);
  return [at(-G.x, G.y, G.z), at(G.x, G.y, G.z), at(0, G.cy, G.cz)];
}

const MUZZLE_FLASH = .12;   // overall muzzle flash size (wing guns are ~6 m out, so keep it small)
function spawnMuzzleFlash(pos, dir, col, scale = .45) {
  const A = S(); if (!A?.scene) return;
  scale *= MUZZLE_FLASH;
  ensureLights(A.scene);
  muzzleLight.color.setHex(col); muzzleLight.position.copy(pos); muzzleLight.intensity = 4.2 * scale; muzzleLightT = .075;
  let fl = pulses.find(x => !x.on && x.isFlare);
  if (!fl) {
    const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    const ring = new THREE.Mesh(ringGeo, addMat(col, .85));
    const g = new THREE.Group(); g.add(sp, ring); A.scene.add(g);
    fl = { g, sp, ring, isFlare: true, on: false, age: 0, dur: .09, w: scale }; pulses.push(fl);
  }
  fl.sp.material.color.setHex(0xffffff); fl.ring.material.color.setHex(col);
  fl.g.position.copy(pos); fl.ring.lookAt(pos.clone().add(dir));
  fl.sp.scale.setScalar(scale * 1.35); fl.ring.scale.setScalar(scale * .42);
  fl.g.visible = true; fl.on = true; fl.age = 0; fl.dur = .095; fl.w = scale;
}

function spawnImpactFX(pos, normalDir, col, radius = 1.1, heavy = false) {
  const A = S(); if (!A?.scene) return;
  ensureLights(A.scene);
  impactLight.color.setHex(col); impactLight.position.copy(pos); impactLight.intensity = heavy ? 9 : 4.5; impactLightT = heavy ? .22 : .12;
  // Energy shield ripple dome facing the incoming shot
  let im = impacts.find(x => !x.on);
  if (!im) {
    const dome = new THREE.Mesh(shieldCapGeo, makeShieldHitMat(col));
    const ring = new THREE.Mesh(ringGeo, addMat(col, .9));
    const fl = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, color: 0xffffff, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    const g = new THREE.Group(); g.add(dome, ring, fl); A.scene.add(g);
    im = { g, dome, ring, fl, on: false, age: 0, dur: .28, r: 1 }; impacts.push(im);
  }
  im.dome.material.uniforms.uCol.value.setHex(col); im.dome.material.uniforms.uProg.value = 0;
  im.ring.material.color.setHex(col); im.fl.material.color.setHex(col);
  im.g.position.copy(pos);
  const lookTarget = pos.clone().sub(normalDir);
  im.dome.quaternion.setFromUnitVectors(V(0, 1, 0), normalDir.clone().negate());
  im.ring.lookAt(lookTarget);
  im.r = Math.max(.7, radius * (heavy ? 1.45 : .95));
  im.dome.scale.setScalar(im.r); im.ring.scale.setScalar(im.r * .35); im.fl.scale.setScalar(im.r * (heavy ? 2.4 : 1.5));
  im.g.visible = true; im.on = true; im.age = 0; im.dur = heavy ? .38 : .24;

  // Directional glowing plasma sparks ricocheting off the hull
  const count = heavy ? 14 : 7;
  for (let i = 0; i < count; i++) {
    let sp = sparks3d.find(x => !x.on);
    if (!sp) {
      const m = new THREE.Mesh(sparkGeo, addMat(col, .95)); A.scene.add(m);
      sp = { m, on: false, v: V(), age: 0, dur: .3 }; sparks3d.push(sp);
    }
    const rnd = V(Math.random() - .5, Math.random() - .5, Math.random() - .5).normalize();
    sp.v.copy(normalDir).multiplyScalar(-(3 + Math.random() * 6)).addScaledVector(rnd, 6 + Math.random() * (heavy ? 11 : 7));
    sp.m.material.color.setHex(i % 2 ? 0xffffff : col);
    sp.m.position.copy(pos); sp.m.lookAt(pos.clone().add(sp.v));
    sp.m.scale.set(1, 1, heavy ? 1.4 : .9);
    sp.m.visible = true; sp.on = true; sp.age = 0; sp.dur = .22 + Math.random() * .18;
  }
}

function spawnBeamFX(a, b, col, width = .052, dur = .16, spiral = false) {
  const A = S(); if (!A?.scene) return;
  let p = pulses.find(x => !x.on && !x.isRing && !x.isFlare);
  if (!p) {
    const g = new THREE.Group(), core = new THREE.Mesh(cylGeo, addMat(0xffffff, .98)), halo = new THREE.Mesh(cylGeo, makeEnergyBeamMat(col));
    g.add(core, halo); g.frustumCulled = false; A.scene.add(g);
    p = { g, core, halo, on: false, age: 0, dur: .16, w: .05 }; pulses.push(p);
  }
  const span = b.clone().sub(a), len = Math.max(.2, span.length()), mid = a.clone().addScaledVector(span, .5), dir = span.clone().normalize(), q = new THREE.Quaternion().setFromUnitVectors(V(0, 1, 0), dir);
  p.core.position.copy(mid); p.core.quaternion.copy(q); p.core.scale.set(width * .42, len, width * .42);
  p.halo.position.copy(mid); p.halo.quaternion.copy(q); p.halo.scale.set(width * 2.15, len, width * 2.15);
  p.halo.material.uniforms.uCol.value.setHex(col); p.halo.material.uniforms.uAlpha.value = 1;
  p.g.visible = true; p.on = true; p.age = 0; p.dur = dur; p.w = width;
  spawnMuzzleFlash(a, dir, col, Math.min(.75, width * 10));
  if (spiral) {
    const steps = Math.min(6, Math.max(2, Math.floor(len / 7)));
    for (let i = 1; i <= steps; i++) {
      let rg = pulses.find(x => !x.on && x.isRing);
      if (!rg) { const mesh = new THREE.Mesh(ringGeo, addMat(col, .85)); A.scene.add(mesh); rg = { g: mesh, isRing: true, on: false, age: 0, dur: .32, w: .45 }; pulses.push(rg); }
      rg.g.material.color.setHex(i % 2 ? 0xffffff : col);
      rg.g.position.copy(a).addScaledVector(dir, (len * i) / (steps + .6));
      rg.g.lookAt(b); rg.g.scale.setScalar(.18 + i * .06);
      rg.g.visible = true; rg.on = true; rg.age = 0; rg.dur = .26 + i * .035; rg.w = .32 + i * .10;
    }
  }
}

function spawnBoltFX(a, b, col, size = .11, speed = 155, rings = false, hitTargetObj = null, heavy = false) {
  const A = S(); if (!A?.scene) return;
  let o = bolts.find(x => !x.on);
  if (!o) {
    const m = new THREE.Group();
    const head = new THREE.Mesh(sphGeo, addMat(0xffffff, .98));
    const shell = new THREE.Mesh(sphGeo, addMat(col, .65));
    const tail = new THREE.Mesh(cylGeo, addMat(col, .78));
    const glow = new THREE.Sprite(new THREE.SpriteMaterial({ map: flareTex, color: col, transparent: true, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false }));
    tail.rotation.x = Math.PI / 2; tail.position.z = .85;
    m.add(head, shell, tail, glow); A.scene.add(m);
    o = { m, head, shell, tail, glow, on: false, pos: V(), end: V(), dir: V(), left: 0, speed: 150, size: .11, col, hit: false, radius: 1, heavy: false }; bolts.push(o);
  }
  const span = b.clone().sub(a), dist = Math.max(.5, span.length()), dir = span.normalize();
  o.pos.copy(a); o.end.copy(b); o.dir.copy(dir); o.left = dist; o.speed = speed; o.size = size;
  o.col = col; o.hit = !!hitTargetObj; o.radius = hitTargetObj?.radius || 1.1; o.heavy = heavy;
  o.head.scale.set(size * .72, size * .72, size * 2.1);
  o.shell.scale.set(size * 1.35, size * 1.35, size * 2.8); o.shell.material.color.setHex(col);
  o.tail.scale.set(size * .85, size * 7.5, size * .85); o.tail.material.color.setHex(col);
  o.glow.material.color.setHex(col); o.glow.scale.setScalar(size * (heavy ? 9.5 : 6.2));
  o.m.position.copy(a); o.m.lookAt(b); o.m.visible = true; o.on = true;
  spawnMuzzleFlash(a, dir, col, heavy ? .78 : .42);
  if (rings) {
    for (let i = 1; i <= 3; i++) {
      let rg = pulses.find(x => !x.on && x.isRing);
      if (!rg) { const mesh = new THREE.Mesh(ringGeo, addMat(col, .8)); A.scene.add(mesh); rg = { g: mesh, isRing: true, on: false, age: 0, dur: .28, w: .4 }; pulses.push(rg); }
      rg.g.material.color.setHex(col); rg.g.position.copy(a).addScaledVector(dir, Math.min(dist * .85, i * 3.8));
      rg.g.lookAt(b); rg.g.scale.setScalar(.24 + i * .08); rg.g.visible = true; rg.on = true; rg.age = 0; rg.dur = .26 + i * .04; rg.w = .38 + i * .12;
    }
  }
}

// ---------- distinct synthesized space-sim weapon audio layer ----------
let sfxCtx = null, sfxBus = null, noiseBuf = null;
function playSciFiShot(style) {
  if (document.documentElement.dataset.muted === 'true') return;
  try {
    sfxCtx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    if (sfxCtx.state === 'suspended') sfxCtx.resume().catch(() => {});
    if (!sfxBus) { sfxBus = sfxCtx.createGain(); sfxBus.gain.value = .24; sfxBus.connect(sfxCtx.destination); }
    if (!noiseBuf) {
      noiseBuf = sfxCtx.createBuffer(1, sfxCtx.sampleRate * .3, sfxCtx.sampleRate);
      const d = noiseBuf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    }
    const vol = Number(document.documentElement.dataset.sfxVolume); if (Number.isFinite(vol)) sfxBus.gain.value = vol * .36;
    const c = sfxCtx, t = c.currentTime;
    const tone = (type, f0, f1, dur, amp, delay = 0) => {
      const o = c.createOscillator(), g = c.createGain(); o.type = type;
      o.frequency.setValueAtTime(f0, t + delay); o.frequency.exponentialRampToValueAtTime(Math.max(26, f1), t + delay + dur);
      g.gain.setValueAtTime(.0001, t + delay); g.gain.linearRampToValueAtTime(amp, t + delay + .005); g.gain.exponentialRampToValueAtTime(.0001, t + delay + dur);
      o.connect(g).connect(sfxBus); o.start(t + delay); o.stop(t + delay + dur + .01);
    };
    const burstNoise = (freq, q, dur, amp) => {
      const s = c.createBufferSource(), f = c.createBiquadFilter(), g = c.createGain();
      s.buffer = noiseBuf; f.type = 'bandpass'; f.frequency.setValueAtTime(freq, t); f.frequency.exponentialRampToValueAtTime(Math.max(120, freq * .25), t + dur); f.Q.value = q;
      g.gain.setValueAtTime(amp, t); g.gain.exponentialRampToValueAtTime(.0001, t + dur);
      s.connect(f).connect(g).connect(sfxBus); s.start(t); s.stop(t + dur + .01);
    };
    if (style === 'laser') {
      tone('sawtooth', 1950, 260, .11, .20); tone('sine', 2900, 540, .08, .15); burstNoise(2600, 3.5, .06, .12);
    } else if (style === 'blaster') {
      tone('sawtooth', 2250, 420, .065, .18); tone('triangle', 1150, 260, .06, .16); burstNoise(3200, 4, .04, .09);
    } else if (style === 'cannon') {
      tone('sawtooth', 360, 44, .28, .34); tone('sine', 165, 34, .32, .38); burstNoise(750, 1.8, .22, .26);
    } else if (style === 'scatter') {
      tone('sawtooth', 1480, 310, .09, .15, 0); tone('triangle', 1760, 380, .09, .14, .016); tone('sine', 2150, 460, .09, .12, .032); burstNoise(2200, 2.5, .09, .14);
    } else if (style === 'rail') {
      tone('sawtooth', 3200, 140, .24, .26); tone('sine', 240, 48, .28, .32); tone('triangle', 4200, 920, .14, .16); burstNoise(3800, 2.2, .18, .22);
    }
  } catch {}
}

function ray(origin, dir, maxD, all) {
  const A = S(), hits = [];
  const oc = A.center.clone().sub(origin), tc = oc.dot(dir), earthD = tc > 0 && oc.clone().addScaledVector(dir, -tc).length() < A.radius * 1.02 ? tc - Math.sqrt(Math.max(0, (A.radius * 1.02) ** 2 - (oc.lengthSq() - tc * tc))) : Infinity;
  for (const e of A.enemies) {
    if (e.training) continue; const d = e.root.position.clone().sub(origin), along = d.dot(dir); if (along <= 0 || along > maxD || along > earthD) continue;
    if (d.clone().addScaledVector(dir, -along).length() < e.radius + .35 + along * .035) hits.push({ e, along });
  }
  hits.sort((a, b) => a.along - b.along); return all ? hits : hits.slice(0, 1);
}

globalThis.__sdFire = function (muzzle, dir, target) {
  const A = S(), ship = A.ship; if (!ship) return; const st = A.game.state, buff = globalThis.__sdBuff || {}, now = performance.now();
  const dmg = A.game.weapon.damage + Math.floor((st.level - 1) / 2) + (ship.damage || 0) + (st.overdrive > 0 ? 2 : 0);
  const col = st.overdrive > 0 ? 0x66ffff : ship.color;
  const style = ship.fire, triple = buff.tripleUntil > now;
  const up = V(0, 1, 0);
  const [mL, mR, mC] = getWingMuzzles(A, muzzle);
  const end = target ? target.root.position.clone() : mC.clone().addScaledVector(dir, 46);
  playSciFiShot(style);
  globalThis.__sdRecoil?.(style);

  if (style === 'laser') {
    // Twin converging wing lasers + high-velocity photon tracer + shield ripple impact
    spawnBeamFX(mL, end, col, .052, .16, false);
    spawnBeamFX(mR, end, col, .052, .16, false);
    spawnBoltFX(mL, end, col, .075, 240, false, null, false);
    spawnBoltFX(mR, end, col, .075, 240, false, null, false);
    if (target) spawnImpactFX(end, dir, col, target.radius, false);
  } else if (style === 'blaster') {
    // Rapid-fire alternating left/right plasma bolts with crisp tracer streak
    const wing = (barrelToggle++ % 2 === 0) ? mL : mR;
    const bDir = end.clone().sub(wing).normalize();
    spawnBoltFX(wing, end, col, .115, 185, false, target, false);
    spawnBeamFX(wing, wing.clone().addScaledVector(bDir, Math.min(14, wing.distanceTo(end))), col, .028, .075, false);
  } else if (style === 'cannon') {
    // Heavy dual wing plasma-torpedo convergence + central shockwave cannon
    spawnBoltFX(mL, end, col, .13, 125, false, null, true);
    spawnBoltFX(mR, end, col, .13, 125, false, target, true);
    spawnBeamFX(mC, end, col, .068, .20, true);
    if (target) spawnImpactFX(end, dir, col, target.radius * 1.25, true);
  }

  if (style === 'scatter' || triple) {
    // Fan of 3-5 wing-launched starfighter plasma bolts + energy beams
    const spread = style === 'scatter' && triple ? [-.22, -.11, 0, .11, .22] : style === 'scatter' ? [-.14, 0, .14] : [-.13, .13];
    spread.forEach((a, idx) => {
      const origin = a < 0 ? mL : a > 0 ? mR : mC;
      const d = dir.clone().applyAxisAngle(up, a);
      const h = a === 0 && target ? { e: target } : ray(mC, d, 48, false)[0];
      const e = h?.e;
      const bEnd = e ? e.root.position.clone() : origin.clone().addScaledVector(d, 38);
      spawnBeamFX(origin, bEnd, col, .038, .14, false);
      spawnBoltFX(origin, bEnd, col, .095, 175, false, e, false);
      if (e && e !== target && idx !== 99) A.damageTarget(e, Math.max(1, dmg));
    });
  }

  if (style === 'rail') {
    // Hyper-velocity piercing railgun: twin wing charge beams converging into a massive shockwave lance
    const hits = ray(mC, dir, 76, true);
    const rEnd = mC.clone().addScaledVector(dir, hits.length ? hits[hits.length - 1].along + 4 : 66);
    spawnBeamFX(mL, rEnd, col, .042, .22, false);
    spawnBeamFX(mR, rEnd, col, .042, .22, false);
    spawnBeamFX(mC, rEnd, 0xffffff, .088, .28, true);
    spawnBoltFX(mC, rEnd, col, .15, 260, true, target, true);
    if (target) spawnImpactFX(target.root.position.clone(), dir, col, target.radius * 1.2, true);
    for (const { e } of hits) {
      if (e !== target && A.enemies.includes(e)) {
        spawnImpactFX(e.root.position.clone(), dir, col, e.radius, true);
        A.damageTarget(e, dmg);
      }
    }
  }

  if (style === 'cannon' && target) {
    A.explode(target.root.position.clone(), 12);
    for (const e of A.enemies.slice()) if (e !== target && !e.training && e.root.position.distanceTo(target.root.position) < 5.8) {
      spawnImpactFX(e.root.position.clone(), dir, col, e.radius, false);
      A.damageTarget(e, Math.max(1, dmg - 1));
    }
  }
};

// ---------- VR: the whole ship turns with your head ----------
// The cockpit shell follows the head's yaw + pitch with a short, eased lag (so you can still glance around inside it),
// and flight + weapons already use the head's forward direction, so the entire ship points where you look. ?vrturn=off disables; ?vrturn=0.4 sets lag (s).
const turnQ = new THREE.Quaternion(), turnTarget = new THREE.Quaternion(); let turnT = 0, turnInit = false;
globalThis.__sdShipQ = function () {
  const A = S(), P = new URLSearchParams(location.search).get('vrturn'); if (P === 'off' || !A?.camera) return null;
  const lag = Math.max(.05, Number(P) || .22), now = performance.now() / 1000, dt = Math.min(.1, now - turnT || .016); turnT = now;
  const tracked=A.headPose||A.camera; turnTarget.copy(tracked.quaternion).normalize();
  if (!turnInit) { turnQ.copy(turnTarget); turnInit = true; } else turnQ.slerp(turnTarget, 1 - Math.exp(-dt / lag));
  return turnQ;
};

// ---------- armor + AAA sci-fi weapon animation per-frame ----------
let lastHull = 100, lastMode = '', fxClock = 0;
const prev = globalThis.__sdTick;
globalThis.__sdTick = function (dt) {
  prev?.(dt); const A = S(); const d = Math.min(.05, dt || .016); fxClock += d;
  if (muzzleLight && muzzleLightT > 0) { muzzleLightT = Math.max(0, muzzleLightT - d); muzzleLight.intensity *= Math.max(0, muzzleLightT / .075); }
  if (impactLight && impactLightT > 0) { impactLightT = Math.max(0, impactLightT - d); impactLight.intensity *= Math.max(0, impactLightT / .15); }
  for (const p of pulses) if (p.on) {
    p.age += d; const k = 1 - p.age / p.dur;
    if (k <= 0) { p.on = false; p.g.visible = false; }
    else if (p.isRing) { p.g.scale.setScalar(p.w * (1 + (1 - k) * 2.8)); p.g.material.opacity = k * .82; }
    else if (p.isFlare) {
      p.sp.scale.setScalar(p.w * (.75 + k * 1.15)); p.sp.material.opacity = k;
      p.ring.scale.setScalar(p.w * (.35 + (1 - k) * 1.4)); p.ring.material.opacity = k * .85;
    } else {
      p.core.material.opacity = Math.pow(k, .7) * .98;
      p.core.scale.x = p.core.scale.z = p.w * .42 * (.55 + k * .55);
      p.halo.material.uniforms.uTime.value = fxClock;
      p.halo.material.uniforms.uAlpha.value = k * .92;
      p.halo.scale.x = p.halo.scale.z = p.w * 2.15 * (.75 + (1 - k) * .45);
    }
  }
  for (const o of bolts) if (o.on) {
    const step = o.speed * d; o.pos.addScaledVector(o.dir, step); o.left -= step; o.m.position.copy(o.pos);
    if (o.left <= 0) {
      o.on = false; o.m.visible = false;
      if (o.hit) spawnImpactFX(o.end, o.dir, o.col, o.radius, o.heavy);
    }
  }
  for (const im of impacts) if (im.on) {
    im.age += d; const prog = im.age / im.dur;
    if (prog >= 1) { im.on = false; im.g.visible = false; }
    else {
      im.dome.material.uniforms.uProg.value = prog;
      im.dome.scale.setScalar(im.r * (.85 + prog * .42));
      im.ring.scale.setScalar(im.r * (.35 + prog * 1.65)); im.ring.material.opacity = (1 - prog) * .88;
      im.fl.scale.setScalar(im.r * (1.7 - prog * 1.1)); im.fl.material.opacity = Math.pow(1 - prog, 1.8);
    }
  }
  for (const sp of sparks3d) if (sp.on) {
    sp.age += d; const k = 1 - sp.age / sp.dur;
    if (k <= 0) { sp.on = false; sp.m.visible = false; }
    else {
      sp.m.position.addScaledVector(sp.v, d); sp.v.multiplyScalar(.92);
      sp.m.material.opacity = k; sp.m.scale.set(k, k, .5 + k * .9);
    }
  }
  if (!A?.game) return; const st = A.game.state, ship = A.ship;
  if (st.mode !== 'play') { lastHull = st.hull; lastMode = st.mode; return; }
  if (lastMode !== 'play') lastHull = st.hull; lastMode = 'play';
  if (st.hull < lastHull && ship?.armor && ship.armor !== 1) { const loss = lastHull - st.hull; st.hull = Math.max(.5, Math.min(100, lastHull - loss * ship.armor)); }
  lastHull = st.hull;
};
}
