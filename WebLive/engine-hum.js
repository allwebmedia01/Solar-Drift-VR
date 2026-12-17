// Low sci-fi engine drone, a different pitch/character per ship. Own AudioContext, fades out in menus/pause.
// Ship (by fire style): laser=Sentinel, blaster=Spectre, cannon=Guardian, scatter=Nova, rail=Lancer.
const VOICE = {
  laser:   { f: 55,   det: 1.006, wave: 'sawtooth',  cut: 260, throb: 0.7, sub: 0.5, gain: .34, fifth: 0 },     // balanced, steady
  blaster: { f: 82.4, det: 1.012, wave: 'sawtooth',  cut: 420, throb: 2.4, sub: 0.3, gain: .28, fifth: 0, whine: 330 }, // light, fast, a faint whine
  cannon:  { f: 36.7, det: 1.004, wave: 'sawtooth',  cut: 170, throb: 0.35, sub: 0.9, gain: .46, fifth: 0 },     // heavy, deep rumble
  scatter: { f: 65.4, det: 1.009, wave: 'triangle', cut: 340, throb: 1.1, sub: 0.4, gain: .32, fifth: 1.5 },     // airy, shimmering fifth
  rail:    { f: 43.7, det: 1.003, wave: 'sine',     cut: 200, throb: 0.22, sub: 0.8, gain: .40, fifth: 0 }       // slow charging throb
};
let ctx, out, nodes, style = '', lastPos = null, speed = 0;
function build(v) {
  const c = ctx, g = c.createGain(); g.gain.value = 0;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.Q.value = 3.5; lp.frequency.value = v.cut;
  const mk = (type, f, a) => { const o = c.createOscillator(), og = c.createGain(); o.type = type; o.frequency.value = f; og.gain.value = a; o.connect(og).connect(lp); o.start(); o._f = f; return o; };
  const oscs = [mk(v.wave, v.f, .5), mk(v.wave, v.f * v.det, .4), mk('sine', v.f / 2, v.sub)];
  if (v.fifth) oscs.push(mk('triangle', v.f * v.fifth, .16));
  if (v.whine) oscs.push(mk('sine', v.whine, .03));
  const lfo = c.createOscillator(), lg = c.createGain(); lfo.frequency.value = v.throb; lg.gain.value = .22; lfo.connect(lg).connect(g.gain); lfo.start();
  lp.connect(g).connect(out);
  return { g, lp, oscs, lfo, v, base: v.f };
}
function kill(n) { if (!n) return; const t = ctx.currentTime; n.g.gain.cancelScheduledValues(t); n.g.gain.setTargetAtTime(0, t, .15); setTimeout(() => { for (const o of [...n.oscs, n.lfo]) { try { o.stop(); } catch {} } n.g.disconnect(); }, 900); }
function resume() { if (!ctx) { const AC = globalThis.AudioContext || globalThis.webkitAudioContext; if (!AC) return; ctx = new AC(); out = ctx.createGain(); out.gain.value = .55; out.connect(ctx.destination); } if (ctx.state !== 'running') ctx.resume().catch(() => {}); }
addEventListener('pointerdown', resume, { passive: true }); addEventListener('keydown', resume, { passive: true });
// ---- enemy engines: 5 pooled 3D (HRTF) voices on the nearest enemies; pitch by type (dart high, hunter mid, bomber low, boss deep)
const EV = { dart: 150, bomber: 46, boss: 30, splitter: 95, def: 72 }, POOL = 5, pool = [];
function enemyVoice() {
  const c = ctx, p = c.createPanner(); p.panningModel = 'HRTF'; p.distanceModel = 'inverse'; p.refDistance = 6; p.rolloffFactor = 1.3; p.maxDistance = 120;
  const lp = c.createBiquadFilter(); lp.type = 'lowpass'; lp.frequency.value = 300; lp.Q.value = 2;
  const g = c.createGain(); g.gain.value = 0;
  const o1 = c.createOscillator(), o2 = c.createOscillator(); o1.type = 'sawtooth'; o2.type = 'square'; o1.start(); o2.start();
  const l = c.createGain(); l.gain.value = .5; o1.connect(lp); o2.connect(l).connect(lp); lp.connect(g).connect(p).connect(out);
  return { p, o1, o2, g, lp, f: 0 };
}
function tickEnemies() {
  const A = globalThis.__solarDrift; if (!ctx || ctx.state !== 'running' || !A?.enemies) return;
  if (!pool.length) for (let i = 0; i < POOL; i++) pool.push(enemyVoice());
  const t = ctx.currentTime, ds = document.documentElement.dataset;
  const live = A.game.state.mode === 'play' && ds.paused !== 'true' && ds.shipPage !== 'true';
  const cam = A.camera, cp = cam.getWorldPosition(new cam.position.constructor()), L = ctx.listener;
  const fw = new cam.position.constructor(0, 0, -1).applyQuaternion(cam.getWorldQuaternion(new cam.quaternion.constructor())), up = new cam.position.constructor(0, 1, 0).applyQuaternion(cam.getWorldQuaternion(new cam.quaternion.constructor()));
  if (L.positionX) { L.positionX.value = cp.x; L.positionY.value = cp.y; L.positionZ.value = cp.z; L.forwardX.value = fw.x; L.forwardY.value = fw.y; L.forwardZ.value = fw.z; L.upX.value = up.x; L.upY.value = up.y; L.upZ.value = up.z; }
  else { L.setPosition(cp.x, cp.y, cp.z); L.setOrientation(fw.x, fw.y, fw.z, up.x, up.y, up.z); }
  const near = live ? A.enemies.map(e => [e, e.root.position.distanceToSquared(cp)]).sort((a, b) => a[1] - b[1]).slice(0, POOL) : [];
  pool.forEach((v, i) => {
    const n = near[i]; if (!n) { v.g.gain.setTargetAtTime(0, t, .2); return; }
    const e = n[0], f = EV[e.boss ? 'boss' : e.kind] || EV.def, pos = e.root.position;
    v.p.positionX ? (v.p.positionX.value = pos.x, v.p.positionY.value = pos.y, v.p.positionZ.value = pos.z) : v.p.setPosition(pos.x, pos.y, pos.z);
    v.o1.frequency.setTargetAtTime(f, t, .1); v.o2.frequency.setTargetAtTime(f * 1.5, t, .1);
    v.lp.frequency.setTargetAtTime(f * 3.2, t, .1);
    v.g.gain.setTargetAtTime(e.boss ? .55 : .22, t, .15);
  });
}
function frame() {
  requestAnimationFrame(frame);
  tickEnemies();
  const A = globalThis.__solarDrift; if (!ctx || ctx.state !== 'running' || !A?.game) return;
  const ds = document.documentElement.dataset, menu = ds.paused === 'true' || ds.shipPage === 'true' || ds.difficultyPage === 'true' || ds.audioPage === 'true';
  const live = (A.game.state.mode === 'play' || A.game.state.mode === 'training') && !menu;
  const st = A.ship?.fire || 'laser', t = ctx.currentTime;
  if (st !== style) { kill(nodes); nodes = build(VOICE[st] || VOICE.laser); style = st; }
  const p = A.rig.position; if (lastPos) speed = speed * .9 + p.distanceTo(lastPos) * 60 * .1; lastPos = p.clone();
  const k = Math.min(1, speed / 12);
  const gk = globalThis.__sdGrav || 0;
  nodes.g.gain.setTargetAtTime(live ? nodes.v.gain * (.7 + .5 * k + gk * 1.4) : 0, t, .25);
  nodes.lp.frequency.setTargetAtTime(nodes.v.cut * (1 + k * 1.6), t, .2);
  nodes.oscs.forEach(o => o.frequency.setTargetAtTime(o._f * (1 + k * .08) * (1 - gk * .3 + gk * .15 * Math.sin(t * 40)), t, .1));
}
requestAnimationFrame(frame);
