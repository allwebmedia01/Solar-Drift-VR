// Art layer: animated 3D explosions (GLB) on every game explosion + plasma-ball model for boss projectiles.
// Hooks: globalThis.__sdBoom(pos,n) (called from explode()) and the game-loop hook __sdTick. Disable with ?fx=off.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
if (new URLSearchParams(location.search).get('fx') !== 'off') {
  const S = () => globalThis.__solarDrift, loader = new GLTFLoader(), src = {}, live = [], seen = new WeakSet();
  const LOOK = { Flash: [.9, 'add', .5], FireOuter: [.5, 'add', .45], FireInner: [.75, 'add', .5], Smoke: [0, 'mix', 0], Shockwave: [.2, 'add', .3] };   // soften: additive glow instead of opaque blobs
  const soften = g => g.scene.traverse(o => { if (!o.isMesh) return; o.material = [].concat(o.material).map(m => { const L = LOOK[m.name]; if (!L) return m; const c = m.clone(); if (L[0] === 0) c.visible = false; c.transparent = true; c.opacity = L[0]; c.depthWrite = false; c.toneMapped = false; if (L[1] === 'add') c.blending = THREE.AdditiveBlending; if (c.emissiveIntensity != null) c.emissiveIntensity = L[2]; return c; })[0]; o.renderOrder = 5; });
  const load = n => loader.loadAsync('assets/sd/' + n + '.glb').then(g => { if (n !== 'plasma_boss') soften(g); src[n] = g; }).catch(e => console.warn('sd-fx: failed', n, e));
  Promise.all(['explosion_big', 'explosion_hit', 'plasma_boss'].map(load));
  globalThis.__sdBoom = (pos, n) => {
    const A = S(); if (!A?.scene || live.length > 10) return;
    const big = n >= 14, g = src[big ? 'explosion_big' : 'explosion_hit']; if (!g || n < 3) return;
    const root = g.scene.clone(true), s = big ? Math.min(1.1, .45 * n / 15) : (n <= 6 ? .13 : .25);
    root.position.copy(pos); root.scale.setScalar(s); root.rotation.y = Math.random() * 6.28; A.scene.add(root);
    const mixer = new THREE.AnimationMixer(root), clip = g.animations[0], act = mixer.clipAction(clip); act.setLoop(THREE.LoopOnce, 1); act.clampWhenFinished = true; act.play();
    live.push({ root, mixer, end: clip.duration + .1, t: 0 });
  };
  const prev = globalThis.__sdTick;
  globalThis.__sdTick = function (dt) {
    prev?.(dt); const A = S(); if (!A) return; const d = Math.min(.05, dt || .016);
    for (let i = live.length - 1; i >= 0; i--) { const x = live[i]; x.t += d; x.mixer.update(d); if (x.t > x.end) { A.scene.remove(x.root); live.splice(i, 1); } }
    const pg = src.plasma_boss;
    for (const e of A.enemies) {
      if (!e.projectile) continue;
      if (!seen.has(e)) { seen.add(e); if (pg) { e.visual.visible = false; const m = pg.scene.clone(true); m.scale.setScalar(.95 / (new THREE.Box3().setFromObject(pg.scene).getSize(new THREE.Vector3()).length() / 1.732)); e.root.add(m); e.fxModel = m; } }
      if (e.fxModel) { e.fxModel.rotation.y += d * 3; e.fxModel.rotation.z += d * 1.6; }
    }
  };
}
