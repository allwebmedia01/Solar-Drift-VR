// Arcade "wow" layer v2: readable raids + loot variety.
//  - Enemies arrive as SQUADS from one far-away direction, in formation (wedge/line/column/diamond).
//  - Mixed ship classes (scout / fighter / saucer / heavy / elite) with colour-coded markers, HP bars, edge arrows.
//  - Flight patterns per squad (straight / weave / spiral / swoop / dive), converging on Earth at the end.
//  - Loot: weapon up, shield, wingmen + NOVA BOMB, OVERDRIVE, TIME FREEZE, HULL REPAIR. Smart drop weights.
//  - Extra AI wingmen (up to 3), glowing crystals with pillars/labels, big pickup call-outs.
// Driven by the game loop hook __sdTick (works in VR too). Disable with ?wow=off.
import * as THREE from 'three';
import { tumble, rumble } from './sd-meteors.js';
if (new URLSearchParams(location.search).get('wow') !== 'off') {
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z);
const S = () => globalThis.__solarDrift;
const clamp = (x, a, b) => Math.max(a, Math.min(b, x));

// ======================= ship classes =======================
const CLASS = {
  scout:   { model: 'enemy_fighter', size: 1.05, spd: 1.55, hpx: 0,  color: 0xffd84a, css: '#ffd84a', name: 'SCOUT' },
  fighter: { model: 'enemy_fighter', size: 1.7, spd: 1.0,  hpx: 1,  color: 0xff4a55, css: '#ff5a64', name: 'FIGHTER' },
  saucer:  { model: 'enemy_saucer',  size: 1.95, spd: .9,  hpx: 1,  color: 0x59ff9a, css: '#59ff9a', name: 'SAUCER' },
  heavy:   { model: 'boss_dreadnought', size: 2.6, spd: .85, hpx: 3,  color: 0xb06bff, css: '#c08bff', name: 'HEAVY' },
};
const SQUADS = {   // composition by stage; two variants alternate squad to squad
  1: [['fighter', 'scout', 'scout', 'fighter', 'scout'], ['saucer', 'scout', 'fighter', 'scout', 'scout']],
  2: [['heavy', 'scout', 'saucer', 'scout', 'fighter'], ['saucer', 'fighter', 'scout', 'saucer', 'scout']],
  3: [['heavy', 'saucer', 'fighter', 'scout', 'fighter'], ['heavy', 'fighter', 'saucer', 'scout', 'scout']],
};
const FORM = {    // [side, up, back] per slot
  wedge:   [[0, 0, 0], [-2.6, 0, 2.2], [2.6, 0, 2.2], [-5.2, 0, 4.4], [5.2, 0, 4.4]],
  line:    [[0, 0, 0], [-3, 0, 0], [3, 0, 0], [-6, 0, 0], [6, 0, 0]],
  column:  [[0, 0, 0], [0, 0, 3.4], [0, 0, 6.8], [0, 0, 10.2], [0, 0, 13.6]],
  diamond: [[0, 0, 0], [-2.6, 1.6, 2.2], [2.6, 1.6, 2.2], [0, -1.8, 3.6], [0, 0, 6.2]],
};
const PATTERNS = ['straight', 'weave', 'spiral', 'swoop', 'dive'];
const SECTORS = [125, 132, 140, 148];             // degrees around Earth measured from the player's side: 125-150 = beyond Earth, flanking, inside the camera's field of view
const FAR = 240;                                   // spawn distance above Earth's surface: meteors are seen coming from far away
const STAGE_SIZE = { 1: .8, 2: 1.05, 3: 1.35 };   // rocks get bigger every stage (counts already grow 5 -> 7/8 -> 9/10)
const ROCK = { scout: 'CHONDRITE', fighter: 'CHONDRITE', saucer: 'IRON-NICKEL', heavy: 'ASTEROID' };   // stony ~86% of falls, iron ~5%
let squadKey = '', squad = null, lastAz = 0, squadNo = 0;
const pending = [], seen = new WeakSet();

globalThis.__sdIncoming = { pos(idx, boss, center, radius) {
  if (boss) {   // bosses also arrive from far away, on a flank, and then HUNT THE PLAYER
    const sgn = Math.random() < .5 ? -1 : 1, az = sgn * (132 + Math.random() * 12) * Math.PI / 180, el = (Math.random() - .5) * .5;
    const d = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize(); squadKey = ''; squadAlert((sgn < 0 ? 'LEFT' : 'RIGHT'), 1, 'BOSS HUNTER'); rumble({ pan: sgn * .8, mass: 3, dur: 7, gain: .85 });
    return center.clone().addScaledVector(d, radius + FAR + 8);
  }
  const A = S(), st = A.game.state, wv = A.game.waves[Math.max(0, st.wave - 1)] || { count: 5 };
  const size = Math.ceil(wv.count / Math.ceil(wv.count / 5)), key = st.wave + ':' + Math.floor(idx / size), slot = idx % size;
  if (key !== squadKey) {                         // a new squad: choose direction, formation, flight pattern
    squadKey = key; squadNo++;
    const sgn = squadNo === 1 ? (Math.random() < .5 ? -1 : 1) : (Math.random() < .7 ? -Math.sign(lastAz) : Math.sign(lastAz)), deg = sgn * (SECTORS[Math.floor(Math.random() * SECTORS.length)] + (Math.random() - .5) * 6);
    lastAz = deg; const az = deg * Math.PI / 180, el = (Math.random() - .5) * .75, elDeg = el * 57.3;
    const d = V(Math.sin(az) * Math.cos(el), Math.sin(el), Math.cos(az) * Math.cos(el)).normalize();
    const form = Object.keys(FORM)[Math.floor(Math.random() * 4)], pattern = squadNo === 1 ? 'straight' : PATTERNS[Math.floor(Math.random() * PATTERNS.length)];
    const comp = (SQUADS[st.stage] || SQUADS[3])[squadNo % 2];
    squad = { d, form, pattern, dir: Math.random() < .5 ? -1 : 1, phase: Math.random() * 6, comp, size, born: performance.now() };
    const where = (deg < 0 ? 'LEFT' : 'RIGHT') + (elDeg > 14 ? ' · HIGH' : elDeg < -14 ? ' · LOW' : '');
    squadAlert(where, size, pattern); rumble({ pan: Math.sign(deg) * .75, mass: STAGE_SIZE[st.stage] * 1.6, dur: 5.5, gain: .42 + size * .05 });
  }
  const f = FORM[squad.form][Math.min(slot, 4)], side = V().crossVectors(V(0, 1, 0), squad.d).normalize(), up = V().crossVectors(squad.d, side).normalize();
  const p = center.clone().addScaledVector(squad.d, radius + FAR).addScaledVector(side, f[0]).addScaledVector(up, f[1]).addScaledVector(squad.d, f[2]);
  pending.push({ pos: p.clone(), squad, type: squad.comp[Math.min(slot, 4)], slot, at: performance.now() });
  return p;
} };

// ======================= loot =======================
let dry = 0, bombing = false;
const POWER = ['bomb', 'rapid', 'freeze', 'repair', 'magnet', 'triple'];
globalThis.__sdMagnet = 5; globalThis.__sdBuff = {}; let magnetUntil = 0, supplyAt = 0, lastMode = '';
globalThis.__sdLoot = {
  pick(st, target) {
    if (bombing) return null;
    const A = S(), n = A.enemies.filter(e => !e.projectile && !e.training).length, elite = target?.sd?.type === 'heavy';
    const hurt = st.shield < 55 || st.hull < 55, hot = st.combo >= 5;
    if (!(elite || st.kills < 3 || hurt || hot || Math.random() < .62)) { dry++; return null; }
    const w = {
      core: .30 + (hot ? .22 : 0) + (dry >= 2 ? .4 : 0), shield: hurt ? .42 : .08, drone: st.drone <= 0 ? .24 : st.drone > 30 ? .02 : .07,
      repair: st.hull < 60 ? .32 : .02, bomb: (n >= 4 ? .12 : .03) + (elite ? .3 : 0), rapid: .10 + (hot ? .06 : 0), magnet: .06, triple: .08, freeze: (hurt || n >= 5) ? .12 : .04,
    };
    if (st.cores >= 8) w.core = 0;
    let r = Math.random() * Object.values(w).reduce((a, b) => a + b, 0), type = 'shield';
    for (const [k, v] of Object.entries(w)) { if ((r -= v) < 0) { type = k; break; } }
    dry = type === 'core' ? 0 : dry + 1; return type;
  },
  spawn(type, target) { if (!POWER.includes(type)) return false; makePower(type, target.root.position.clone()); return true; },
};

// ======================= DOM =======================
const css = document.createElement('style');
css.textContent = `#aw-arrows{position:fixed;inset:0;width:100%;height:100%;pointer-events:none;z-index:9}
#aw-toast{position:fixed;left:50%;top:49%;transform:translate(-50%,0) scale(.6);opacity:0;pointer-events:none;z-index:10;text-align:center;font:900 34px/1 'Sarabun',system-ui,sans-serif;letter-spacing:.14em;color:#fff;text-shadow:0 0 18px var(--c),0 2px 0 #000,0 0 3px #000}
#aw-toast small{display:block;margin-top:8px;font-size:15px;letter-spacing:.2em;color:#e8fbff}
#aw-toast.on{animation:awpop 1.5s ease-out forwards}
@keyframes awpop{0%{opacity:0;transform:translate(-50%,10px) scale(.5)}12%{opacity:1;transform:translate(-50%,0) scale(1.18)}25%{transform:translate(-50%,0) scale(1)}80%{opacity:1}100%{opacity:0;transform:translate(-50%,-30px) scale(1)}}
#aw-flash{position:fixed;inset:0;pointer-events:none;z-index:8;opacity:0;background:radial-gradient(circle,transparent 45%,var(--c) 130%)}
#aw-flash.on{animation:awflash .6s ease-out forwards}@keyframes awflash{0%{opacity:.55}100%{opacity:0}}
#aw-squad{position:fixed;left:50%;top:26%;transform:translateX(-50%);opacity:0;pointer-events:none;z-index:10;font:800 17px/1 'Sarabun',system-ui,sans-serif;letter-spacing:.2em;color:#ffd9dc;padding:8px 18px;border:1px solid #ff5a64;border-radius:6px;background:rgba(40,4,10,.62);text-shadow:0 0 10px #ff2a3c,0 1px 0 #000;white-space:nowrap}
#aw-squad.on{animation:awsq 2.8s ease-out forwards}@keyframes awsq{0%{opacity:0;transform:translateX(-50%) scale(.8)}10%{opacity:1;transform:translateX(-50%) scale(1.06)}20%{transform:translateX(-50%) scale(1)}85%{opacity:1}100%{opacity:0}}`;
document.head.append(css);
const cv = document.createElement('canvas'); cv.id = 'aw-arrows';
const toast = document.createElement('div'); toast.id = 'aw-toast';
const flash = document.createElement('div'); flash.id = 'aw-flash';
const sq = document.createElement('div'); sq.id = 'aw-squad';
document.body.append(cv, toast, flash, sq);
const TH = new URLSearchParams(location.search).get('lang') === 'th';
function announce(title, sub, hex) { toast.style.setProperty('--c', hex); flash.style.setProperty('--c', hex); toast.innerHTML = title + (sub ? '<small>' + sub + '</small>' : ''); for (const el of [toast, flash]) { el.classList.remove('on'); void el.offsetWidth; el.classList.add('on'); } }
function squadAlert(where, n, pattern) { sq.textContent = '☄ INCOMING METEORS · ' + where + ' · ' + n + (n === 1 ? ' ROCK · ' : ' ROCKS · ') + pattern.toUpperCase(); sq.classList.remove('on'); void sq.offsetWidth; sq.classList.add('on'); }

// ======================= sprites / pickups =======================
function glowTex(hex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), col = '#' + new THREE.Color(hex).getHexString(); const r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.18, col); r.addColorStop(.5, col + '55'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function labelTex(text, css) { const c = document.createElement('canvas'); c.width = 384; c.height = 96; const g = c.getContext('2d'); g.font = '900 46px Sarabun, system-ui, sans-serif'; g.textAlign = 'center'; g.textBaseline = 'middle'; g.lineWidth = 8; g.strokeStyle = '#000'; g.strokeText(text, 192, 50); g.fillStyle = css; g.shadowColor = css; g.shadowBlur = 14; g.fillText(text, 192, 50); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
const sprMat = (map, o = {}) => new THREE.SpriteMaterial({ map, transparent: true, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, ...o });
const glows = {}, labels = {}, glowFor = hex => glows[hex] ||= glowTex(hex);
const TYPE = {
  core:   { color: 0xbba3ff, css: '#c9b6ff', label: 'WEAPON UP', geo: () => new THREE.OctahedronGeometry(.3, 0), tall: 1.5 },
  shield: { color: 0x72fbc8, css: '#72fbc8', label: 'SHIELD +25', geo: () => new THREE.IcosahedronGeometry(.28, 1), ghost: 1 },
  drone:  { color: 0x69caff, css: '#69caff', label: 'WINGMAN' },
  bomb:   { color: 0xff5a3c, css: '#ff7a5c', label: 'NOVA BOMB', geo: () => new THREE.DodecahedronGeometry(.3, 0) },
  rapid:  { color: 0xffd84a, css: '#ffd84a', label: 'OVERDRIVE', geo: () => new THREE.TetrahedronGeometry(.4, 0) },
  freeze: { color: 0xa8e8ff, css: '#bff0ff', label: 'TIME FREEZE', geo: () => new THREE.IcosahedronGeometry(.3, 0), ghost: 1 },
  magnet: { color: 0x7dffb0, css: '#9dffc4', label: 'MAGNET', geo: () => new THREE.TorusGeometry(.26, .09, 8, 16) },
  triple: { color: 0xff9a5c, css: '#ffb27f', label: 'TRIPLE SHOT', geo: () => new THREE.ConeGeometry(.28, .6, 3) },
  repair: { color: 0xff7aa8, css: '#ff8db5', label: 'HULL REPAIR', geo: () => new THREE.BoxGeometry(.34, .34, .34) },
};
function dress(p) {
  const t = TYPE[p.type]; if (!t) return; p._wow = true;
  labels[p.type] ||= labelTex(t.label, t.css);
  const g = new THREE.Group();
  if (p._custom && !t.geo && p.type === 'drone') { const T = S().templates['craft-racer']; if (T) { const m = T.clone(true); m.scale.multiplyScalar(.7); g.add(m); p._gem = m; } }
  if (t.geo) {
    const old = p.root.children[0]; if (old && !p._custom) old.visible = false;
    const geo = t.geo(), gem = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: t.color, emissive: t.color, emissiveIntensity: .55, metalness: .1, roughness: .35, transparent: !!t.ghost, opacity: t.ghost ? .75 : 1 }));
    if (t.tall) gem.scale.y = t.tall;
    gem.add(new THREE.LineSegments(new THREE.EdgesGeometry(geo), new THREE.LineBasicMaterial({ color: t.color, toneMapped: false, transparent: true, opacity: .9 }))); g.add(gem); p._gem = gem;
  }
  const halo = new THREE.Sprite(sprMat(glowFor(t.color), { opacity: .75 })); halo.scale.setScalar(1.9); g.add(halo);
  const pillar = new THREE.Mesh(new THREE.CylinderGeometry(.03, .12, 4, 10, 1, true), new THREE.MeshBasicMaterial({ color: t.color, transparent: true, opacity: .16, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending, side: THREE.DoubleSide })); pillar.position.y = 2; g.add(pillar);
  const ring = new THREE.Mesh(new THREE.TorusGeometry(.62, .012, 8, 48), new THREE.MeshBasicMaterial({ color: t.color, transparent: true, opacity: .55, toneMapped: false, blending: THREE.AdditiveBlending, depthWrite: false })); ring.rotation.x = Math.PI / 2; g.add(ring);
  const lab = new THREE.Sprite(sprMat(labels[p.type], { blending: THREE.NormalBlending })); lab.scale.set(1.5, .375, 1); lab.position.y = 1.0; g.add(lab);
  p.root.add(g); p._fx = { halo, ring, lab, pillar };
}
function animPickup(p, t) {
  const f = p._fx; if (!f) return;
  f.halo.scale.setScalar(1.9 * (1 + Math.sin(t * 5 + p.age) * .12)); if (p._gem) { p._gem.rotation.y = t * 1.6; p._gem.rotation.x = Math.sin(t * 1.3) * .3; }
  f.ring.rotation.z = t * 2.4; f.ring.scale.setScalar(1 + (Math.sin(t * 3) * .5 + .5) * .25); f.pillar.material.opacity = .14 + Math.sin(t * 6) * .04; f.pillar.parent.quaternion.copy(p.root.quaternion).invert();
}

// custom power pickups (own list; the game only knows weapon / shield / drone)
const mine = []; globalThis.__sdWowDbg = { mine };
function makePower(type, pos) { const A = S(), root = new THREE.Group(); root.position.copy(pos); A.scene.add(root); const p = { root, type, age: 0, _custom: true }; dress(p); mine.push(p); A.explode(pos.clone(), 6); }
function usePower(type) {
  const A = S(), st = A.game.state, T = TYPE[type];
  if (type === 'core' || type === 'shield' || type === 'drone') { A.game.pickup(type); A.sound('pickup'); if (type === 'drone') announce('WINGMAN JOINED', TH ? 'ยานผู้ช่วยเข้าร่วม' : 'Wingman joined the fight', T.css); else if (type === 'shield') announce('SHIELD +25%', TH ? 'เกราะโลก' : 'Planet shield', T.css); else A.signal('อัปเกรด ' + A.game.weapon.name + ' Lv.' + st.level, 1.8); A.explode(A.rig.position.clone(), 12); return; }
  if (type === 'magnet') { magnetUntil = performance.now() + 8000; announce('MAGNET', TH ? 'ดูดไอเทมทั้งฉาก 8 วิ' : 'Pulls in every item · 8 s', T.css); return; }
  if (type === 'triple') { globalThis.__sdBuff.tripleUntil = performance.now() + 14000; announce('TRIPLE SHOT', TH ? 'ยิงสามทิศ 14 วิ' : 'Fires three beams · 14 s', T.css); return; }
  if (type === 'bomb') {
    announce('NOVA BOMB', TH ? 'ล้างศัตรูทั้งจอ' : 'Clears every enemy on screen', T.css);
    const list = A.enemies.filter(e => !e.training).sort((a, b) => a.root.position.distanceTo(A.rig.position) - b.root.position.distanceTo(A.rig.position)); bombing = true;
    list.forEach((e, i) => setTimeout(() => { if (A.enemies.includes(e)) A.damageTarget(e, e.boss ? Math.ceil(e.maxHP * .35) : e.hp); if (i === list.length - 1) setTimeout(() => bombing = false, 80); }, 140 + i * 110));
    if (!list.length) bombing = false;
  } else if (type === 'rapid') { st.overdrive = Math.max(st.overdrive, 10); announce('OVERDRIVE', TH ? 'ยิงเร็ว · คะแนนพิเศษ 10 วิ' : 'Rapid fire · bonus score · 10 s', T.css); }
  else if (type === 'freeze') { for (const e of A.enemies) e.stunned = Math.max(e.stunned, e.boss ? 2.5 : 4.5); announce('TIME FREEZE', TH ? 'ศัตรูหยุดนิ่ง' : 'Enemies frozen', T.css); }
  else if (type === 'repair') { st.hull = Math.min(100, st.hull + 40); st.shield = Math.min(100, st.shield + 10); announce('HULL REPAIR', TH ? 'ซ่อมตัวยาน +40%' : 'Hull +40%', T.css); }
  A.explode(A.rig.position.clone().add(V(0, 0, -2).applyQuaternion(A.camera.getWorldQuaternion(new THREE.Quaternion()))), 14);
}

// ======================= enemy configuration + flight =======================
function configure(e, info) {
  const A = S(), C = CLASS[info.type]; if (!C) return;
  const o0 = e.radius / .64 * (STAGE_SIZE[A.game.state.stage] || 1);          // game's size for this rock, grown by stage
  e.sd = { type: info.type, squad: info.squad, born: performance.now() / 1000, off: V(), cssColor: C.css };
  if (info.type === 'scout') e.maxHP = e.hp = 1; else if (info.type === 'heavy') e.maxHP = e.hp = Math.max(3, e.hp * 3);
  e.speed *= C.spd; e.radius = o0 * C.size * .64; e.marker.scale.setScalar(o0 * C.size * 1.12); e.marker.material.color.setHex(C.color);
  const tpl = globalThis.__sdModels?.[C.model];
  if (tpl && e.visual) {
    for (const c of [...e.visual.children]) c.visible = false;
    for (const c of tpl.children) { const k = c.clone(true); e.visual.add(k); }
    e.visual.scale.copy(tpl.scale).multiplyScalar(o0 * C.size);
    if (info.type === 'heavy' && !tpl.userData.meteor) e.visual.traverse(m => { if (m.isMesh && m.visible !== false) { m.material = [].concat(m.material).map(x => { const y = x.clone(); y.color?.multiply(new THREE.Color(.85, .6, 1)); return y; })[0]; } });
  }
  e.sd.trail = []; e.visual?.traverse(o => { if (o.isSprite && o.parent?.userData.trail) { o.material = o.material.clone(); o.userData.base = o.material.opacity; e.sd.trail.push(o); } });
  makePath(e, C);
  const halo = new THREE.Sprite(sprMat(glowFor(C.color), { opacity: .55 })); halo.scale.setScalar(o0 * C.size * 1.9); e.root.add(halo); e.sd.halo = halo;
  if (e.maxHP > 1) { // hp bar
    const mk = (col, o) => new THREE.Sprite(new THREE.SpriteMaterial({ color: col, transparent: true, depthWrite: false, depthTest: false, toneMapped: false, opacity: o })); const bg = mk(0x000000, .6), fg = mk(C.color, .95);
    const w = o0 * C.size * .85; bg.scale.set(w, w * .09, 1); fg.center.set(0, .5); bg.renderOrder = 998; fg.renderOrder = 999; const y = o0 * C.size * .7; bg.position.y = y; fg.position.set(-w / 2, y, 0); e.root.add(bg, fg); e.sd.bar = { fg, w, h: w * .09 };
  }
}
// thin path line: from the rock to its impact point on Earth, fading toward Earth; plus a small ring where it will land
const paths = new Map(), ringTex = (() => { const c = document.createElement('canvas'); c.width = c.height = 64; const g = c.getContext('2d'); g.strokeStyle = '#fff'; g.lineWidth = 3; g.beginPath(); g.arc(32, 32, 24, 0, 6.2832); g.stroke(); g.lineWidth = 1.5; g.beginPath(); g.arc(32, 32, 8, 0, 6.2832); g.stroke(); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; })();
function makePath(e, C) {
  const A = S(), geo = new THREE.BufferGeometry(), col = new THREE.Color(C.color); geo.setAttribute('position', new THREE.BufferAttribute(new Float32Array(6), 3));
  geo.setAttribute('color', new THREE.BufferAttribute(new Float32Array([col.r, col.g, col.b, 0, 0, 0]), 3));
  const line = new THREE.Line(geo, new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: .8, blending: THREE.AdditiveBlending, depthWrite: false, toneMapped: false })); line.frustumCulled = false; line.renderOrder = 5;
  const ring = new THREE.Sprite(new THREE.SpriteMaterial({ map: ringTex, color: C.color, transparent: true, opacity: .8, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); ring.scale.setScalar(2.2);
  A.scene.add(line, ring); paths.set(e, { line, ring });
}
function updatePath(e, inward, A) {
  const P = paths.get(e); if (!P) return; const dd = e.sd.dd, a = P.line.geometry.attributes.position, hit = A.center.clone().addScaledVector(inward, -A.radius * 1.01);   // inward points rock -> center; surface point faces the rock
  a.setXYZ(0, ...e.root.position.toArray()); a.setXYZ(1, ...hit.toArray()); a.needsUpdate = true;
  const show = dd > 7; P.line.visible = P.ring.visible = show; P.ring.position.copy(hit).addScaledVector(inward, -.15); P.ring.scale.setScalar(2.2 * (1 + (1 - clamp(dd / FAR, 0, 1)) * .8) * (1 + Math.sin(performance.now() / 180) * .06));
}
function cleanPaths(A) { for (const [e, P] of paths) if (globalThis.__sdExplore) P.line.visible = P.ring.visible = false; else if (!A.enemies.includes(e) || S().game.state.mode !== 'play') { A.scene.remove(P.line, P.ring); P.line.geometry.dispose(); paths.delete(e); } }
// thin distance tracks (HUD, top-left): one hairline per rock, dot = how far it has travelled, label = rock type + seconds to impact
function drawTracks(A, g, t) {
  if (globalThis.__sdExplore) return; const list = A.enemies.filter(e => e.sd && e.sd.dd !== undefined && !e.projectile && !e.training).sort((a, b) => a.sd.dd - b.sd.dd).slice(0, 7); if (!list.length) return;
  const x0 = 150, w = 160, y0 = 124, rowH = 15; g.save(); g.font = '600 9.5px system-ui, sans-serif'; g.textBaseline = 'middle';
  g.fillStyle = 'rgba(190,225,240,.75)'; g.fillText('METEOR PATH · TIME TO IMPACT', x0, y0 - 12);
  list.forEach((e, i) => {
    const s = e.sd, y = y0 + i * rowH, prog = clamp(1 - s.dd / (FAR + A.radius * .2), 0, 1), v = Math.max(s.v || 0, .5), eta = Math.max(0, (s.dd - 1) / v), col = s.cssColor;
    g.strokeStyle = 'rgba(160,200,220,.28)'; g.lineWidth = 1; g.beginPath(); g.moveTo(x0, y + .5); g.lineTo(x0 + w, y + .5); g.stroke();                  // full journey
    g.strokeStyle = col; g.globalAlpha = .9; g.beginPath(); g.moveTo(x0, y + .5); g.lineTo(x0 + w * prog, y + .5); g.stroke(); g.globalAlpha = 1;              // travelled
    g.fillStyle = col; g.shadowColor = col; g.shadowBlur = 6; g.beginPath(); g.arc(x0 + w * prog, y + .5, 2.6, 0, 6.2832); g.fill(); g.shadowBlur = 0;     // the rock
    g.strokeStyle = 'rgba(255,255,255,.55)'; g.beginPath(); g.moveTo(x0 + w + .5, y - 4); g.lineTo(x0 + w + .5, y + 5); g.stroke();                               // Earth
    g.fillStyle = eta < 4 ? '#ff8a7a' : 'rgba(215,240,250,.9)'; g.textAlign = 'left'; g.fillText(eta.toFixed(1) + ' s', x0 + w + 8, y); g.fillStyle = col; g.textAlign = 'right'; g.fillText(ROCK[s.type] || '', x0 - 6, y);
  }); g.restore();
}
function flight(e, dt, t, A) {
  const s = e.sd; if (!s || e.stunned > 0 || e.projectile) return;
  if (e.visual) tumble(e.visual, dt, t);
  const toC = A.center.clone().sub(e.root.position), dist = toC.length(), dd = dist - A.radius, inward = toC.divideScalar(dist || 1);
  const far = clamp((dd - 18) / 26, 0, 1); if (far > 0) e.root.position.addScaledVector(inward, dt * e.speed * (2.0 + 8 * clamp((dd - 40) / 190, 0, 1)) * far);   // hurtles in from far away, slows near Earth        // fast approach from far away, slows near Earth
  const sq = s.squad, age = t - s.born, g = clamp((dd - 4) / FAR, 0, 1), fade = clamp((dd - 7) / 16, 0, 1);
  const side = V().crossVectors(V(0, 1, 0), inward); if (side.lengthSq() < .01) side.set(1, 0, 0); side.normalize(); const up = V().crossVectors(inward, side).normalize();
  const off = V();
  switch (sq.pattern) {
    case 'weave': off.addScaledVector(side, Math.sin(age * 1.15 + sq.phase) * 3.4 * fade); break;
    case 'spiral': { const w = age * 1.5; off.addScaledVector(side, Math.sin(w) * 2.8 * fade).addScaledVector(up, (1 - Math.cos(w)) * 1.4 * fade); break; }
    case 'swoop': off.addScaledVector(side, sq.dir * 11 * Math.sin(Math.PI * (1 - g))); break;
    case 'dive': off.addScaledVector(up, sq.dir * 7 * Math.sin(Math.PI * (1 - g))); break;
  }
  e.root.position.add(off.clone().sub(s.off)); s.off.copy(off);
  s.halo.material.opacity = .45 + Math.sin(t * 4 + sq.phase) * .12;
  const heat = .16 + .84 * clamp(1 - (dd - 6) / 46, 0, 1);   // real meteors only glow once they hit the upper atmosphere: faint dust tail in deep space, fireball near Earth
  for (const sp of s.trail) sp.material.opacity = sp.userData.base * heat;
  s.dd = dd; s.v = s.v === undefined ? 0 : s.v + ((s.prevDd - dd) / Math.max(dt, 1e-3) - s.v) * .08; s.prevDd = dd; updatePath(e, inward, A);
  if (s.bar) { const r = clamp(e.hp / e.maxHP, 0, 1); s.bar.fg.scale.set(Math.max(.001, s.bar.w * r), s.bar.h, 1); }
}

function swapBoss(e) { const tpl = globalThis.__sdModels?.boss_dreadnought; if (!tpl || !e.visual) return; for (const c of [...e.visual.children]) c.visible = false; for (const c of tpl.children) e.visual.add(c.clone(true)); e.visual.scale.copy(tpl.scale).multiplyScalar(e.radius / .64); }
// supply crates scattered across the arena: fly there to collect (the player steers by hand)
function supply(A, st, first) {
  for (let tries = 0; tries < 12; tries++) {
    const d = V(Math.random() - .5, (Math.random() - .5) * .9, Math.random() - .5).normalize(), r = A.radius + 10 + Math.random() * 30, pos = A.center.clone().addScaledVector(d, r);
    if (pos.distanceTo(A.rig.position) < 9 || pos.distanceTo(A.center) > 46) continue;
    const hurt = st.shield < 55 || st.hull < 55, w = { core: .26, shield: hurt ? .3 : .1, drone: st.drone <= 0 ? .16 : .05, repair: st.hull < 70 ? .2 : .04, bomb: .07, rapid: .08, freeze: .05, magnet: .06, triple: .09 };
    if (first) { w.bomb = 0; w.freeze = 0; }
    let r2 = Math.random() * Object.values(w).reduce((a, b) => a + b, 0), type = 'core'; for (const [k, v] of Object.entries(w)) { if ((r2 -= v) < 0) { type = k; break; } }
    makePower(type, pos); return;
  }
}
// ======================= boss: hunts the player, not the Earth =======================
// The game steers toward rig.position while e.chase is set (one-line hook). Here: speed schedule, orbiting, telegraphed charges, Earth guard.
function hunt(e, dt, t, A) {
  const s = e.sd2, rigP = A.rig.position, off = e.root.position.clone().sub(rigP), d = off.length(), out = off.clone().divideScalar(d || 1);
  const tangent = V().crossVectors(V(0, 1, 0), out).normalize();
  if (e.visual) tumble(e.visual, dt, t);
  if (e.stunned > 0) return;
  if (s.state === 'approach') { e.speed = d > 30 ? 7 : d > 17 ? 2.2 : .02; if (d <= 17) { s.state = 'orbit'; s.next = t + 5; } }
  else if (s.state === 'orbit') {
    e.speed = .02; e.root.position.addScaledVector(tangent, dt * 2.4 * s.dir); e.root.position.y += Math.sin(t * .9) * dt * .8;
    if (d < 13) e.root.position.addScaledVector(out, (13 - d) * dt * 1.5); else if (d > 17) e.root.position.addScaledVector(out, -(d - 17) * dt * 1.2);
    if (t > s.next && A.game.state.mode === 'play') { s.state = 'telegraph'; s.until = t + 1.3; announce('WARNING', TH ? 'บอสกำลังพุ่งชนคุณ!' : 'Boss is charging at you!', '#ff4a55'); A.vo?.play('bossCharge',{key:'boss-charge',priority:2}); }
  } else if (s.state === 'telegraph') {                     // shudder + glow, then dash
    e.root.position.addScaledVector(out, Math.sin(t * 60) * dt * 3); e.speed = .02;
    if (t > s.until) { s.state = 'dash'; s.until = t + 3; }
  } else if (s.state === 'dash') {
    e.speed = .02; e.root.position.addScaledVector(out, -dt * 17);
    if (d < e.radius + 3.2) { A.game.playerHit(14); A.explode(e.root.position.clone(), 24); A.sound('impact'); A.signal(TH ? 'บอสพุ่งชน! ตัวยาน -14%' : 'BOSS RAM! HULL -14%', 1.6); s.state = 'retreat'; s.until = t + 1.6; s.dir *= -1; }
    else if (t > s.until) { s.state = 'retreat'; s.until = t + 1.2; }
  } else if (s.state === 'retreat') {
    e.speed = .02; e.root.position.addScaledVector(out, dt * 11); if (t > s.until || d > 18) { s.state = 'orbit'; s.next = t + 7 + Math.random() * 3; }
  }
  const toC = e.root.position.clone().sub(A.center), min = A.radius + e.radius + 2.5;   // never fly into Earth: a boss impact would end the run
  if (toC.length() < min) e.root.position.copy(A.center).addScaledVector(toC.normalize(), min);
}

// ======================= wingmen =======================
const wing = [];
function mkWing(i) {
  const A = S(), T = A.templates['craft-racer'], root = new THREE.Group(), m = T ? T.clone(true) : new THREE.Mesh(new THREE.ConeGeometry(.3, 1, 6), new THREE.MeshBasicMaterial({ color: 0x69caff }));
  m.scale.multiplyScalar(.8); root.add(m);
  const eng = new THREE.Sprite(sprMat(glowFor(0x69caff))); eng.scale.setScalar(.9); eng.position.z = .45; root.add(eng);
  A.scene.add(root); root.scale.setScalar(.01);
  const line = new THREE.Line(new THREE.BufferGeometry().setFromPoints([V(), V()]), new THREE.LineBasicMaterial({ color: 0x8ff6ff, transparent: true, opacity: .9, toneMapped: false })); line.visible = false; line.frustumCulled = false; A.scene.add(line);
  return { root, line, until: 0, last: 0, born: performance.now(), slot: i };
}
const slots = [V(-1.7, .8, -1.3), V(0, 1.7, -2.2), V(.2, -1.1, -1.9)];
let lastLevel = 1, prevPickups = [], lastT = performance.now() / 1000, lastImpactVo = -Infinity;

// ======================= main per-frame tick =======================
globalThis.__sdTick = function () {
  const A = S(); if (!A?.game) return; const st = A.game.state, now = performance.now(), t = now / 1000, dt = clamp(t - lastT, 0, .05); lastT = t; const xr = A.xr();
  // configure newly spawned squad members
  for (const e of A.enemies) {
    if (seen.has(e)) continue; seen.add(e); if (e.boss && !e.projectile && !e.training && globalThis.__solarDrift) { swapBoss(e); e.chase = true; e.sd2 = { state: 'approach', next: t + 7, dir: Math.random() < .5 ? -1 : 1, until: 0 }; e.speed = 7; continue; }
    if (e.boss || e.projectile || e.training) continue;
    const i = pending.findIndex(p => p.pos.distanceToSquared(e.root.position) < 1.2); if (i >= 0) configure(e, pending.splice(i, 1)[0]);
  }
  while (pending.length && now - pending[0].at > 4000) pending.shift();
  if (st.mode !== 'play') { pending.length = 0; squadKey = ''; squadNo = 0; lastAz = 0; for (const p of mine) A.scene.remove(p.root); mine.length = 0; }
  cleanPaths(A);
  for (const e of A.enemies) { if (e.sd) flight(e, dt, t, A); else if (e.chase) hunt(e, dt, t, A); }
  const imminent=A.enemies.filter(e=>e.sd&&e.sd.dd!==undefined&&!e.projectile).map(e=>({e,eta:Math.max(0,(e.sd.dd-1)/Math.max(e.sd.v||.5,.5))})).sort((a,b)=>a.eta-b.eta)[0];if(st.mode==='play'&&imminent?.eta<=5&&now-lastImpactVo>12000){lastImpactVo=now;A.vo?.play('impactImminent',{key:'meteor-impact-warning',priority:2})}
  // game pickups: dress + animate + collection detection
  const live = new Set(A.pickups);
  for (const p of A.pickups) { if (!p._wow) dress(p); animPickup(p, t); }
  for (const p of prevPickups) if (!live.has(p) && p.root.position.distanceTo(A.rig.position) < 3 && st.mode === 'play') collected(p);
  prevPickups = [...A.pickups];
  // custom power pickups
  for (let i = mine.length - 1; i >= 0; i--) {
    const p = mine[i]; p.age += dt; p.root.rotation.y += dt * .8; animPickup(p, t);
    const delta = A.rig.position.clone().sub(p.root.position), d = delta.length();
    const rng = globalThis.__sdMagnet; if (d < rng) p.root.position.addScaledVector(delta.normalize(), Math.min(d, dt * (3 + (rng - d) * 1.1)));
    if (d < 1.5 && st.mode === 'play') { usePower(p.type); A.scene.remove(p.root); mine.splice(i, 1); } else if (p.age > 45) { A.scene.remove(p.root); mine.splice(i, 1); }
  }
  globalThis.__sdMagnet = now < magnetUntil ? 90 : (xr ? 28 : 14);
  if (st.mode === 'play' && lastMode !== 'play') { supplyAt = now + 600; for (let i = 0; i < 4; i++) supply(A, st, true); A.signal(TH ? 'บินด้วย WASD · R/F ขึ้นลง · Shift บูสต์ เพื่อไปเก็บคริสตัลที่กระจายอยู่' : 'FLY WITH WASD · R/F UP/DOWN · SHIFT BOOST · COLLECT THE SCATTERED CRYSTALS', 4.5); }
  lastMode = st.mode;
  if (st.mode === 'play' && now > supplyAt) { supplyAt = now + 8000; if (mine.length + A.pickups.length < 6) supply(A, st, false); }
  if (st.mode === 'play' && st.level > lastLevel) announce('WEAPON UP', A.game.weapon.name + ' · Lv.' + st.level, TYPE.core.css);
  lastLevel = st.mode === 'play' ? st.level : 1;
  // wingmen
  const want = st.mode === 'play' ? Math.max(0, Math.min(3, Math.ceil(st.drone / 15)) - 1) : 0, q = A.camera.getWorldQuaternion(new THREE.Quaternion());
  while (wing.length < want) { const w = mkWing(wing.length); wing.push(w); A.explode(A.rig.position.clone().add(slots[w.slot].clone().applyQuaternion(q)), 10); }
  while (wing.length > want) { const w = wing.pop(); A.scene.remove(w.root); A.scene.remove(w.line); }
  for (const w of wing) {
    const goal = A.rig.position.clone().add(slots[w.slot].clone().applyQuaternion(q)); goal.y += Math.sin(t * 1.7 + w.slot * 2) * .12; w.root.position.lerp(goal, .08);
    w.root.scale.setScalar(Math.min(1, (now - w.born) / 500)); w.line.visible = t < w.until;
    const e = A.enemies.filter(e => !e.training && !e.projectile && e.root.position.distanceTo(w.root.position) < 26).sort((a, b) => a.root.position.distanceToSquared(w.root.position) - b.root.position.distanceToSquared(w.root.position))[0];
    if (e) { w.root.lookAt(e.root.position); if (t - w.last > 1.6 + w.slot * .3) { w.last = t; w.until = t + .14; const a = w.line.geometry.attributes.position; a.setXYZ(0, ...w.root.position.toArray()); a.setXYZ(1, ...e.root.position.toArray()); a.needsUpdate = true; w.line.geometry.computeBoundingSphere(); w.line.visible = true; A.damageTarget(e, 1); } }
    else { w.root.lookAt(w.root.position.clone().add(V(0, 0, -1).applyQuaternion(q))); }
  }
  // off-screen arrows, coloured by ship class
  const W = cv.width = innerWidth, H = cv.height = innerHeight, g = cv.getContext('2d'); g.clearRect(0, 0, W, H);
  if (xr || st.mode !== 'play') return;
  const v = V(), cx = W / 2, cy = H / 2; itemArrows(A, g, cx, cy, W, H, t); /* top-left METEOR PATH panel removed: drawTracks(A, g, t); */
  for (const e of A.enemies) {
    if (e.training || e.projectile) continue;
    v.copy(e.root.position).project(A.camera); let x = v.x, y = v.y; const behind = v.z > 1; if (behind) { x = -x; y = -y; }
    if (!behind && Math.abs(x) < .92 && Math.abs(y) < .86) continue;
    const m = Math.max(Math.abs(x), Math.abs(y), 1e-4); x /= m; y /= m; const px = cx + x * (cx - 44), py = cy - y * (cy - 44), ang = Math.atan2(-y, x);
    const dist = e.root.position.distanceTo(A.center), near = clamp(1 - (dist - 8) / 40, 0, 1), pulse = .65 + Math.sin(t * (5 + near * 9)) * .35;
    g.save(); g.translate(px, py); g.rotate(ang); g.globalAlpha = .5 + .5 * pulse; const s = (e.boss ? 1.5 : e.sd?.type === 'scout' ? .7 : e.sd?.type === 'heavy' ? 1.35 : 1) * (.8 + near * .5);
    g.fillStyle = e.sd ? e.sd.cssColor : e.hunter ? '#ff9a3c' : '#ff4a55'; g.shadowColor = g.fillStyle; g.shadowBlur = 16; g.beginPath(); g.moveTo(20 * s, 0); g.lineTo(-12 * s, -15 * s); g.lineTo(-5 * s, 0); g.lineTo(-12 * s, 15 * s); g.closePath(); g.fill(); g.restore();
  }
};
function itemArrows(A, g, cx, cy, W, H, t) {
  const v = V(); for (const p of mine) {
    v.copy(p.root.position).project(A.camera); let x = v.x, y = v.y; const behind = v.z > 1; if (behind) { x = -x; y = -y; }
    if (!behind && Math.abs(x) < .9 && Math.abs(y) < .84) continue; const m = Math.max(Math.abs(x), Math.abs(y), 1e-4); x /= m; y /= m;
    const px = cx + x * (cx - 70), py = cy - y * (cy - 70), T = TYPE[p.type], dist = Math.round(p.root.position.distanceTo(A.rig.position));
    g.save(); g.translate(px, py); g.globalAlpha = .6 + Math.sin(t * 5) * .25; g.fillStyle = T.css; g.shadowColor = T.css; g.shadowBlur = 12; g.beginPath(); g.moveTo(0, -11); g.lineTo(10, 0); g.lineTo(0, 11); g.lineTo(-10, 0); g.closePath(); g.fill(); g.shadowBlur = 0; g.fillStyle = '#fff'; g.font = '700 13px system-ui'; g.textAlign = 'center'; g.fillText(dist + 'm', 0, 26); g.restore();
  }
}
function collected(p) {
  const A = S(), t = TYPE[p.type]; if (!t) return;
  if (p.type === 'drone') announce('WINGMAN JOINED', TH ? 'ยานผู้ช่วยเข้าร่วม' : 'Wingman joined the fight', t.css);
  else if (p.type === 'shield') announce('SHIELD +25%', TH ? 'เกราะโลก' : 'Planet shield', t.css);
  else if (A.game.state.level <= lastLevel) announce('POWER CORE', A.game.weapon.name + ' · Lv.' + A.game.state.level, t.css);
  A.explode(p.root.position.clone(), 14);
}
}
