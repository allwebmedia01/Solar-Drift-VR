// Ship flow: pick a ship (5 craft with different power / speed / armor / fire style) before every launch.
// Adds: ship stats + fire styles (laser, blaster, cannon, scatter, railgun), armor, new hangar screen drawn on the game's panel.
// Hooks (game code): __sdHangar.draw (ship page), __sdFire (after each shot), cooldown factor ship.cd, ship getter. Disable: ?ships=off
import { SHIPS } from './campaign-cockpit.js?v=36';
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
  U.txt(c, label, x, y + 19, 22, U.C.dim, 700, 'left', 4);
  for (let i = 0; i < 5; i++) { c.fillStyle = i < v ? col : 'rgba(255,255,255,.12)'; c.beginPath(); c.roundRect(x + 170 + i * 64, y, 56, 22, 6); c.fill(); }
}
globalThis.__sdHangar = {
  picked: false,
  draw(c, h) {
    const U = globalThis.__sdUI; if (!U?.screen) return false;
    const ships = h.SHIPS, cur = ships[h.index] || ships[0]; if (!cur || !cur.stats) return false; const col = hex(cur.color), th = U.LANG === 'th', d = DEF[cur.id];
    const specs = ships.map((s, j) => ({ id: 'ship-' + j, kind: 'card', on: j === h.index, color: hex(s.color), x: 70 + j * 264, y: 628, w: 250, h: 110, fn: () => h.pick(j), ship: s }));
    specs.push({ id: 'launch', kind: 'primary', x: 470, y: 764, w: 500, h: 84, label: U.T('LAUNCH'), fn: h.launch }, { id: 'back', kind: 'secondary', x: 70, y: 770, w: 240, h: 72, label: U.T('BACK'), fn: h.back });
    return U.screen(c, h, specs, () => {
      U.txt(c, U.T('HANGAR'), 84, 156, 22, U.C.accent, 700, 'left', 8);
      c.save(); c.shadowColor = col; c.shadowBlur = 24; U.txt(c, cur.name, 84, 252, 84, col, 800, 'left', 4); c.restore();
      U.txt(c, th ? d.roleTh : d.role, 86, 300, 28, U.C.text, 600, 'left', 0);
      bar(c, h, U, 84, 346, 'POWER', cur.stats[0], '#FF9A5C'); bar(c, h, U, 84, 392, 'SPEED', cur.stats[1], '#5CCBFF'); bar(c, h, U, 84, 438, 'ARMOR', cur.stats[2], '#7DF0B8');
      c.strokeStyle = col; c.lineWidth = 6; c.lineCap = 'round'; c.beginPath(); ICON[cur.fire]?.(c, 158, 542); c.stroke();
      U.txt(c, cur.fireName, 270, 536, 36, col, 800, 'left', 4); U.txt(c, th ? d.descTh : d.desc, 270, 578, 24, U.C.dim, 600, 'left', 0);
    }, .6, () => {
      for (const b of specs) if (b.ship) { const s = b.ship, cc = hex(s.color); U.txt(c, s.name, b.x + b.w / 2, b.y + 48, 32, b.on ? '#FFFFFF' : cc, 800, 'center', 3); c.strokeStyle = cc; c.lineWidth = 5; c.lineCap = 'round'; c.beginPath(); ICON[s.fire]?.(c, b.x + b.w / 2, b.y + 82); c.stroke(); }
    });
  },
};

// ---------- fire styles (after every shot) ----------
const lines = [], beamMat = col => new THREE.LineBasicMaterial({ color: col, transparent: true, opacity: .95, toneMapped: false, blending: THREE.AdditiveBlending });
function flashLine(a, b, col) {
  const A = S(); let l = lines.find(x => !x.on); if (!l) { const g = new THREE.BufferGeometry().setFromPoints([V(), V()]); const o = new THREE.Line(g, beamMat(col)); o.frustumCulled = false; A.scene.add(o); l = { o, on: false, until: 0 }; lines.push(l); }
  const p = l.o.geometry.attributes.position; p.setXYZ(0, a.x, a.y, a.z); p.setXYZ(1, b.x, b.y, b.z); p.needsUpdate = true; l.o.material.color.setHex(col); l.o.visible = true; l.on = true; l.until = performance.now() + 110;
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
  const dmg = A.game.weapon.damage + Math.floor((st.level - 1) / 2) + (ship.damage || 0) + (st.overdrive > 0 ? 2 : 0), col = ship.color;
  const style = ship.fire, triple = buff.tripleUntil > now;
  const up = V(0, 1, 0), end = target ? target.root.position : muzzle.clone().addScaledVector(dir, 40);
  if (style === 'scatter' || triple) {
    const spread = style === 'scatter' && triple ? [-.24, -.12, .12, .24] : [-.13, .13];
    for (const a of spread) { const d = dir.clone().applyAxisAngle(up, a); const h = ray(muzzle, d, 44, false)[0]; const e = h?.e; flashLine(muzzle, e ? e.root.position : muzzle.clone().addScaledVector(d, 30), col); if (e && e !== target) A.damageTarget(e, Math.max(1, dmg - (triple ? 0 : 0))); }
  }
  if (style === 'rail') {
    const hits = ray(muzzle, dir, 70, true); flashLine(muzzle, muzzle.clone().addScaledVector(dir, hits.length ? hits[hits.length - 1].along + 2 : 60), col);
    for (const { e } of hits) if (e !== target && A.enemies.includes(e)) A.damageTarget(e, dmg);
  }
  if (style === 'cannon' && target) {
    A.explode(target.root.position.clone(), 8);
    for (const e of A.enemies.slice()) if (e !== target && !e.training && e.root.position.distanceTo(target.root.position) < 5.5) A.damageTarget(e, Math.max(1, dmg - 1));
  }
};

// ---------- VR: the whole ship turns with your head ----------
// The cockpit shell follows the head's yaw + pitch with a short, eased lag (so you can still glance around inside it),
// and flight + weapons already use the head's forward direction, so the entire ship points where you look. ?vrturn=off disables; ?vrturn=0.4 sets lag (s).
const turnQ = new THREE.Quaternion(), turnTarget = new THREE.Quaternion(), turnEuler = new THREE.Euler(0, 0, 0, 'YXZ'); let turnT = 0, turnInit = false;
globalThis.__sdShipQ = function () {
  const A = S(), P = new URLSearchParams(location.search).get('vrturn'); if (P === 'off' || !A?.camera) return null;
  const lag = Math.max(.05, Number(P) || .22), now = performance.now() / 1000, dt = Math.min(.1, now - turnT || .016); turnT = now;
  turnEuler.setFromQuaternion(A.camera.quaternion, 'YXZ'); turnEuler.z = 0; turnTarget.setFromEuler(turnEuler);
  if (!turnInit) { turnQ.copy(turnTarget); turnInit = true; } else turnQ.slerp(turnTarget, 1 - Math.exp(-dt / lag));
  return turnQ;
};

// ---------- armor + per-frame ----------
let lastHull = 100, lastMode = '';
const prev = globalThis.__sdTick;
globalThis.__sdTick = function (dt) {
  prev?.(dt); const A = S(); if (!A?.game) return; const st = A.game.state, ship = A.ship, now = performance.now();
  for (const l of lines) if (l.on && now > l.until) { l.on = false; l.o.visible = false; }
  if (st.mode !== 'play') { lastHull = st.hull; lastMode = st.mode; return; }
  if (lastMode !== 'play') lastHull = st.hull; lastMode = 'play';
  if (st.hull < lastHull && ship?.armor && ship.armor !== 1) { const loss = lastHull - st.hull; st.hull = Math.max(.5, Math.min(100, lastHull - loss * ship.armor)); }
  lastHull = st.hull;
};
}
