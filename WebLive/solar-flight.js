// Solar system + deep-space cruise.
//  - A real-layout solar system (Kepler orbits from orbit-model.js, same elements as the Space-Mission-VR project) sits around the game's Earth:
//    Sun, 8 planets (textured, sun-lit), orbit lines, Saturn's rings, asteroid belt. The whole system is rotated about Earth so the Sun always sits
//    where the game's sunlight comes from.  Distances: 1 AU = 2500 units (scaled); body sizes are exaggerated so they can be seen.
//  - Press O in a mission: SOLAR CRUISE. Earth defense pauses, the leash is removed and ship speed scales with distance to the nearest body
//    (slow near planets, very fast between them). N = next target, J = autopilot jump, H / O = fly home.
// Disable with ?solar=off.
import * as THREE from 'three';
import { DAYS, point } from './orbit-model.js';
import { rumble } from './sd-meteors.js';
if (new URLSearchParams(location.search).get('solar') !== 'off') {
const V = (x = 0, y = 0, z = 0) => new THREE.Vector3(x, y, z), clamp = THREE.MathUtils.clamp;
const UNIT_AU = 2500, K = UNIT_AU / 25;               // orbit-model 'scientific' radius = 25 * AU
const EY = 240;                                       // seconds per simulated Earth year
const ER = 7;                                         // Earth radius in game units
const BODY = [   // idx = orbit-model index
  { name: 'MERCURY', th: 'ดาวพุธ', idx: 1, tex: 'mercury.jpg', r: .383, ex: 2.6, col: 0xb8aea4, spin: .2, fact: 'Ø 0.38× Earth · year 88 days' },
  { name: 'VENUS', th: 'ดาวศุกร์', idx: 2, tex: 'venus_atmosphere.jpg', r: .949, ex: 2.4, col: 0xe8c98a, spin: -.05, fact: 'Ø 0.95× Earth · hottest planet' },
  { name: 'EARTH', th: 'โลก', idx: 3, game: true, col: 0x5cc8ff, fact: 'Home · 1 AU from the Sun' },
  { name: 'MARS', th: 'ดาวอังคาร', idx: 5, tex: 'mars.jpg', r: .532, ex: 2.4, col: 0xff8a5c, spin: .4, fact: 'Ø 0.53× Earth · year 687 days' },
  { name: 'JUPITER', th: 'ดาวพฤหัสบดี', idx: 6, tex: 'jupiter.jpg', r: 11.2, ex: 2.1, col: 0xffc890, spin: .9, fact: 'Ø 11× Earth · year 11.9 Earth years' },
  { name: 'SATURN', th: 'ดาวเสาร์', idx: 7, tex: 'saturn.jpg', r: 9.45, ex: 2.1, col: 0xf0dca0, spin: .8, ring: true, tilt: .47, fact: 'Ø 9.4× Earth · year 29.5 Earth years' },
  { name: 'URANUS', th: 'ดาวยูเรนัส', idx: 8, tex: 'uranus.jpg', r: 4.01, ex: 2.2, col: 0x9fe8ee, spin: -.5, tilt: 1.7, fact: 'Ø 4.0× Earth · year 84 Earth years' },
  { name: 'NEPTUNE', th: 'ดาวเนปจูน', idx: 9, tex: 'neptune.jpg', r: 3.88, ex: 2.2, col: 0x6a8cff, spin: .5, fact: 'Ø 3.9× Earth · year 165 Earth years' },
];
const SUN_R = 240;
const CRUISE_LEASH = 1e12, CRUISE_SPEED_CAP = 12000, DEEP_FIELD_RADIUS = 2.4e6;
const S = () => globalThis.__solarDrift;
let A = null, sys, sunMesh, sunWorld = V(), qSys = new THREE.Quaternion(), E0 = V(), lightDir = V(-10, 7, 7).normalize(), built = false;
const bodies = [];   // {name, th, R, pos (world), mesh?, col, fact, label}
const M0 = { 1: 1.2, 2: 2.6, 3: 0, 5: 4.1, 6: 5.3, 7: 0.7, 8: 3.3, 9: 2.0 };
const loader = new THREE.TextureLoader();
const tex = f => { const t = loader.load('assets/planets/' + f); t.colorSpace = THREE.SRGBColorSpace; t.anisotropy = 4; return t; };

const helio = (i, t) => { const M = (M0[i] + Math.PI * 2 * t / (EY * DAYS[i] / DAYS[3])) % (Math.PI * 2); return V(...point(i, M, 'scientific')).multiplyScalar(K); };

const planetMat = (map, rim) => new THREE.ShaderMaterial({
  uniforms: { map: { value: map }, uSun: { value: V(1, 0, 0) }, uRim: { value: new THREE.Color(rim) } },
  vertexShader: 'varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vUv=uv; vN=normalize(mat3(modelMatrix)*normal); vec4 wp=modelMatrix*vec4(position,1.); vV=normalize(cameraPosition-wp.xyz); gl_Position=projectionMatrix*viewMatrix*wp; }',
  fragmentShader: 'uniform sampler2D map; uniform vec3 uSun; uniform vec3 uRim; varying vec2 vUv; varying vec3 vN; varying vec3 vV; void main(){ vec3 n=normalize(vN); float d=dot(n,normalize(uSun)); float lit=smoothstep(-.1,.4,d); vec3 c=texture2D(map,vUv).rgb; float rim=pow(1.-max(dot(n,normalize(vV)),0.),3.); vec3 col=c*(.03+1.0*lit)+uRim*rim*(.1+.9*lit)*.55; gl_FragColor=vec4(col,1.);\n#include <tonemapping_fragment>\n#include <colorspace_fragment>\n }',
});
function glowTex(hex) { const c = document.createElement('canvas'); c.width = c.height = 128; const g = c.getContext('2d'), col = '#' + new THREE.Color(hex).getHexString(), r = g.createRadialGradient(64, 64, 0, 64, 64, 64); r.addColorStop(0, '#fff'); r.addColorStop(.16, col); r.addColorStop(.5, col + '40'); r.addColorStop(1, col + '00'); g.fillStyle = r; g.fillRect(0, 0, 128, 128); const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace; return t; }
function labelSprite(text, sub, hex) {
  const c = document.createElement('canvas'); c.width = 320; c.height = 96; const g = c.getContext('2d'), css = '#' + new THREE.Color(hex).getHexString();
  g.textAlign = 'center'; g.font = '800 34px system-ui, Sarabun, sans-serif'; g.lineWidth = 6; g.strokeStyle = '#000a'; g.strokeText(text, 160, 40); g.fillStyle = css; g.shadowColor = css; g.shadowBlur = 10; g.fillText(text, 160, 40);
  g.shadowBlur = 0; g.font = '600 22px system-ui, sans-serif'; g.fillStyle = '#cfe8f4'; g.fillText(sub, 160, 72);
  const t = new THREE.CanvasTexture(c); t.colorSpace = THREE.SRGBColorSpace;
  const s = new THREE.Sprite(new THREE.SpriteMaterial({ map: t, transparent: true, depthTest: false, depthWrite: false, toneMapped: false, sizeAttenuation: false, opacity: .9 })); s.scale.set(.17, .05, 1); s.center.set(.5, -.3); s.renderOrder = 20; s.visible = false; return s;
}

function build() {
  A = S(); if (!A?.scene || built) return; built = true;
  const sunLight = A.scene.children.find(o => o.isDirectionalLight && o.intensity > 2); if (sunLight) lightDir.copy(sunLight.position).normalize();
  A.camera.near = .05; A.camera.far = DEEP_FIELD_RADIUS * 1.5; A.camera.updateProjectionMatrix();
  sys = new THREE.Group(); sys.frustumCulled = false; A.scene.add(sys);
  // Sun
  const sunTex = tex('sun.jpg'); sunMesh = new THREE.Mesh(new THREE.SphereGeometry(SUN_R, 48, 32), new THREE.MeshBasicMaterial({ map: sunTex, color: new THREE.Color(1.5, 1.3, 1.1), toneMapped: false })); sys.add(sunMesh);
  for (const [k, o, hex] of [[3.2, .85, 0xffcf7a], [7, .5, 0xff9a3c], [16, .22, 0xff7a20]]) { const g = new THREE.Sprite(new THREE.SpriteMaterial({ map: glowTex(hex), transparent: true, opacity: o, depthWrite: false, toneMapped: false, blending: THREE.AdditiveBlending })); g.scale.setScalar(SUN_R * k); sunMesh.add(g); }
  bodies.push({ name: 'SUN', th: 'ดวงอาทิตย์', R: SUN_R, pos: sunWorld, col: 0xffcf7a, fact: 'Ø 109× Earth · a star', label: labelSprite('SUN', 'ดวงอาทิตย์', 0xffcf7a), sun: true }); A.scene.add(bodies[0].label);
  // planets + orbits
  for (const b of BODY) {
    const orb = []; for (let j = 0; j < 361; j++) orb.push(...point(b.idx, j / 360 * Math.PI * 2, 'scientific').map(v => v * K));
    const og = new THREE.BufferGeometry(); og.setAttribute('position', new THREE.Float32BufferAttribute(orb, 3));
    const line = new THREE.Line(og, new THREE.LineBasicMaterial({ color: b.col, transparent: true, opacity: .5, depthWrite: false, toneMapped: false })); line.frustumCulled = false; line.visible = false;   // orbit lines removed (kept in code, hidden)
    sys.add(line);
    const body = { name: b.name, th: b.th, idx: b.idx, col: b.col, fact: b.fact, pos: V(), label: labelSprite(b.name, b.th, b.col) }; A.scene.add(body.label);
    if (b.game) { body.R = A.radius; body.pos = A.center.clone(); body.game = true; }
    else {
      body.R = ER * b.r * b.ex; const grp = new THREE.Group(); const mesh = new THREE.Mesh(new THREE.SphereGeometry(1, 64, 40), planetMat(tex(b.tex), b.col)); mesh.scale.setScalar(body.R); grp.add(mesh); if (b.tilt) grp.rotation.z = b.tilt;
      if (b.ring) { const ri = body.R * 1.25, ro = body.R * 2.3, rg = new THREE.RingGeometry(ri, ro, 128, 1), p = rg.attributes.position, uv = rg.attributes.uv, v = V(); for (let i = 0; i < p.count; i++) { v.fromBufferAttribute(p, i); uv.setXY(i, (v.length() - ri) / (ro - ri), .5); }
        const ring = new THREE.Mesh(rg, new THREE.MeshBasicMaterial({ map: tex('saturn_ring.png'), color: 0xe8dcc8, side: THREE.DoubleSide, transparent: true, depthWrite: false, toneMapped: false })); ring.rotation.x = -Math.PI / 2; grp.add(ring); }
      sys.add(grp); body.grp = grp; body.mesh = mesh; body.spin = b.spin;
    }
    bodies.push(body);
  }
  // asteroid belt (between Mars and Jupiter, 2.1-3.3 AU)
  const N = 7000, pos = new Float32Array(N * 3); for (let i = 0; i < N; i++) { const r = UNIT_AU * (2.1 + Math.random() * 1.2), a = Math.random() * 6.2832, y = (Math.random() - .5) * 260 * (1 + Math.random()); pos.set([Math.cos(a) * r, y, Math.sin(a) * r], i * 3); }
  const bg = new THREE.BufferGeometry(); bg.setAttribute('position', new THREE.BufferAttribute(pos, 3));
  const belt = new THREE.Points(bg, new THREE.PointsMaterial({ color: 0xb8a998, size: 11, sizeAttenuation: true, transparent: true, opacity: .85, depthWrite: false })); belt.frustumCulled = false; sys.add(belt); sys.userData.belt = belt;
  // A lightweight distant star field gives explorers visual landmarks beyond Neptune.
  const starCount = 1800, starPos = new Float32Array(starCount * 3), starColors = new Float32Array(starCount * 3);
  for (let i = 0; i < starCount; i++) { const y = Math.random() * 2 - 1, a = Math.random() * Math.PI * 2, r = DEEP_FIELD_RADIUS * (.22 + Math.random() * .78), h = Math.sqrt(1 - y * y); starPos.set([Math.cos(a) * h * r, y * r, Math.sin(a) * h * r], i * 3); const tint = Math.random(); starColors.set([.65 + tint * .35, .72 + (1 - tint) * .22, .85 + tint * .15], i * 3); }
  const sg = new THREE.BufferGeometry(); sg.setAttribute('position', new THREE.BufferAttribute(starPos, 3)); sg.setAttribute('color', new THREE.BufferAttribute(starColors, 3));
  const deepField = new THREE.Points(sg, new THREE.PointsMaterial({ size: 2.4, sizeAttenuation: false, vertexColors: true, transparent: true, opacity: .82, depthWrite: false, toneMapped: false })); deepField.frustumCulled = false; sys.add(deepField);
  buildHud();
}

// ---------- HUD ----------
let hud, hudLine1, hudLine2, hudLine3;
function buildHud() {
  const st = document.createElement('style'); st.textContent = '#sf-hud{position:fixed;left:50%;top:112px;transform:translateX(-50%);z-index:9;pointer-events:none;text-align:center;font:600 13px/1.5 system-ui,Sarabun,sans-serif;color:#d7f2ff;text-shadow:0 1px 3px #000,0 0 8px #000;display:none;min-width:320px;padding:8px 16px;border:1px solid rgba(120,210,240,.35);border-radius:10px;background:rgba(3,14,26,.55);backdrop-filter:blur(6px)}#sf-hud b{color:#7fe9ff;letter-spacing:.12em;font-size:12px}#sf-hud .t{font-size:17px;font-weight:800;letter-spacing:.06em}#sf-hud small{display:block;color:#9fc3d4;font-weight:500;font-size:11.5px}html[data-paused="true"] #sf-hud{display:none!important}';
  document.head.append(st); hud = document.createElement('div'); hud.id = 'sf-hud'; hud.innerHTML = '<b>SOLAR CRUISE</b><div class="t"></div><div class="n"></div><small></small>'; document.body.append(hud);
  [hudLine1, hudLine2, hudLine3] = [hud.querySelector('.t'), hud.querySelector('.n'), hud.querySelector('small')];
}

// ---------- state ----------
let exploring = false, target = 0, jump = null, simT = 0, last = performance.now() / 1000, mul = 1, enemyMemo = [], origTick = null, lastHud = 0, warned = 0;
const facing = dir => ({ yaw: Math.atan2(-dir.x, -dir.z), pitch: Math.asin(clamp(dir.y, -1, 1)) });
function setView(yaw, pitch) { if (A.xr()) { A.rig.rotation.order = 'YXZ'; A.rig.rotation.y = yaw; A.rig.rotation.x = pitch; } else { A.camera.rotation.order = 'YXZ'; A.camera.rotation.y = yaw; A.camera.rotation.x = pitch; } }
const getView = () => A.xr() ? { yaw: A.rig.rotation.y, pitch: A.rig.rotation.x } : { yaw: A.camera.rotation.y, pitch: A.camera.rotation.x };
const angLerp = (a, b, k) => a + (((b - a + Math.PI * 3) % (Math.PI * 2)) - Math.PI) * k;

function enter() {
  if (!built || exploring || A.game.state.mode !== 'play' || document.documentElement.dataset.paused === 'true') return;
  exploring = true; globalThis.__sdExplore = true; globalThis.__sdLeash = CRUISE_LEASH; origTick = A.game.tick; A.game.tick = () => false;
  enemyMemo = A.enemies.map(e => [e, e.root.visible, e.stunned]); for (const e of A.enemies) { e.root.visible = false; e.stunned = 1e9; }
  hud.style.display = 'block'; for (const b of bodies) b.label.visible = true; target = bodies.findIndex(b => b.name === 'MARS');
  A.signal('SOLAR CRUISE · Earth defense on hold', 2.4); rumble({ mass: 3, dur: 4, gain: .6, pan: 0 });
}
function leave() {   // fly home, then resume the mission
  if (!exploring || jump?.home) return; startJump(null, true); A.signal('Returning to Earth…', 2);
}
function finishLeave() {
  exploring = false; globalThis.__sdExplore = false; globalThis.__sdLeash = null; globalThis.__sdSpeedMul = 1; if (origTick) A.game.tick = origTick; origTick = null;
  for (const [e, vis, st] of enemyMemo) { if (A.enemies.includes(e)) { e.root.visible = vis; e.stunned = st > 1e8 ? 0 : st; } } enemyMemo = [];
  hud.style.display = 'none'; for (const b of bodies) b.label.visible = false; if (!A.xr()) { A.camera.fov = 62; A.camera.updateProjectionMatrix(); }
  A.rig.position.set(0, 0, 0); setView(0, 0); A.signal('Back at Earth · defend the planet!', 2);
}
function startJump(idx, home = false) {
  const from = A.rig.position.clone(), v = getView(); let to, dist;
  if (home) to = V(0, 0, 0); else { const b = bodies[idx], toward = b.sun ? from.clone().sub(b.pos).normalize() : sunWorld.clone().sub(b.pos).normalize(); to = b.pos.clone().addScaledVector(toward, b.R * 3.4 + 12); }
  dist = from.distanceTo(to); jump = { t0: performance.now() / 1000, dur: clamp(Math.log10(Math.max(dist, 10)) * 1.7, 1.8, 8.5), from, idx, home, v0: v, dist }; if (dist > 400) rumble({ mass: 3, dur: jump.dur + 1, gain: .7, pan: 0 });
}
addEventListener('keydown', e => {
  if (e.repeat) return; const k = e.code;
  if (!built) { if (k !== 'KeyO' || S()?.xr?.() || S()?.game?.state?.mode !== 'play') return; build(); }
  if (k === 'KeyO') { exploring ? leave() : enter(); }
  else if (!exploring) return;
  else if (k === 'KeyN') target = (target + 1) % bodies.length;
  else if (k === 'KeyJ' && !jump) startJump(target);
  else if (k === 'KeyH') leave();
});

// ---------- per-frame ----------
const prevTick = globalThis.__sdTick;
globalThis.__sdTick = function (dt) {
  prevTick?.(dt); if (!built) return;   // the solar system is built lazily on the first O press (saves GPU memory / frame time in normal play and in VR)
  const now = performance.now() / 1000, d = clamp(now - last, 0, .1); last = now; simT += d;
  // geometry of the system: Earth fixed at the game's Earth, Sun along the sunlight direction
  E0.copy(helio(3, simT)); qSys.setFromUnitVectors(E0.clone().negate().normalize(), lightDir); sys.quaternion.copy(qSys); sys.position.copy(A.center).sub(E0.clone().applyQuaternion(qSys));
  sunWorld.copy(E0).negate().applyQuaternion(qSys).add(A.center); sunMesh.rotation.y += d * .02;
  for (const b of bodies) {
    if (b.sun || b.game) { if (b.game) b.pos.copy(A.center); }
    else { const p = helio(b.idx, simT), np = p.clone().sub(E0).applyQuaternion(qSys).add(A.center); b.grp.position.copy(p); b.delta = b.seen ? np.clone().sub(b.pos) : V(); b.seen = true; b.pos.copy(np); b.mesh.rotation.y += d * b.spin; b.mesh.material.uniforms.uSun.value.copy(sunWorld).sub(b.pos).normalize(); }
    b.label.position.copy(b.pos);
  }
  sys.userData.belt.rotation.y += d * .0006;
  if (!exploring) return;
  // speed scales with distance to the nearest body: crawl near planets, race between them
  let dMin = Infinity, near = null; for (const b of bodies) { const dd = A.rig.position.distanceTo(b.pos) - b.R; if (dd < dMin) { dMin = dd; near = b; } }
  if (near && near.delta && !near.sun && !near.game && dMin < near.R * 10 + 80) A.rig.position.add(near.delta);   // ride along with the planet we are orbiting close to
  const wantMul = jump ? 0 : clamp(dMin / 14, 1, CRUISE_SPEED_CAP); mul += (wantMul - mul) * Math.min(1, d * 3.5); globalThis.__sdSpeedMul = Math.max(mul, jump ? 0 : 1);
  if (!A.xr()) { const f = 62 + clamp(Math.log2(mul + 1) * 1.7, 0, 20); if (Math.abs(A.camera.fov - f) > .1) { A.camera.fov += (f - A.camera.fov) * Math.min(1, d * 4); A.camera.updateProjectionMatrix(); } }
  // body collisions: never fly into a planet or the Sun's surface (Earth keeps the game's own gravity-well rules)
  if (!jump) for (const b of bodies) { if (b.game) continue; const off = A.rig.position.clone().sub(b.pos), dd = off.length(), lim = b.R * (b.sun ? 1.35 : 1.06); if (dd < lim) { A.rig.position.copy(b.pos).addScaledVector(off.normalize(), lim); if (b.sun && now - warned > 3) { warned = now; A.signal('SOLAR HEAT LIMIT · turn back', 1.6); } } }
  if (jump) {
    const u = clamp((now - jump.t0) / jump.dur, 0, 1), e = u < .5 ? 4 * u * u * u : 1 - Math.pow(-2 * u + 2, 3) / 2;
    let to; if (jump.home) to = V(0, 0, 0); else { const b = bodies[jump.idx], toward = b.sun ? jump.from.clone().sub(b.pos).normalize() : sunWorld.clone().sub(b.pos).normalize(); to = b.pos.clone().addScaledVector(toward, b.R * 3.4 + 12); }
    A.rig.position.lerpVectors(jump.from, to, e);
    const aim = jump.home ? A.center.clone().sub(A.rig.position).normalize() : bodies[jump.idx].pos.clone().sub(A.rig.position).normalize(), f = facing(aim), k = clamp(u * 3, 0, 1);
    setView(angLerp(jump.v0.yaw, f.yaw, k * k * (3 - 2 * k)), jump.v0.pitch + (f.pitch - jump.v0.pitch) * k * k * (3 - 2 * k));
    if (u >= 1) { const home = jump.home; jump = null; if (home) finishLeave(); }
  }
  if (now - lastHud > .12 && !jump?.home) {
    lastHud = now; const tb = bodies[target], dt2 = A.rig.position.distanceTo(tb.pos) - tb.R, TH = new URLSearchParams(location.search).get('lang') === 'th';
    hudLine1.textContent = 'TARGET  ' + tb.name + (TH ? ' · ' + tb.th : '') + '  ·  ' + (dt2 / UNIT_AU).toFixed(dt2 / UNIT_AU < .1 ? 3 : 2) + ' AU (scaled)';
    hudLine2.textContent = 'NEAREST  ' + near.name + '  ·  speed ' + Math.round((globalThis.__sdSpeedMul || 1) * 6) + ' u/s';
    hudLine3.textContent = tb.fact + '   |   [N] next  [J] jump  [H] home  [O] exit';
  }
  for (const b of bodies) { const l = b.label, isT = b === bodies[target]; l.material.opacity = isT ? 1 : .6; l.scale.set(isT ? .21 : .15, isT ? .062 : .044, 1); }
};
}
