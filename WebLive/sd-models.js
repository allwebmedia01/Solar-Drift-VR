// Sci-fi model swap (art layer). Replaces the game's template models by NAME so no gameplay code changes.
// Our GLBs face -Z; the game points each model's +Z along its heading, so every template is wrapped with a 180deg turn.
// Disable with ?models=classic. If a GLB fails to load, the original model for that name is kept.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { makeMeteorTemplates } from './sd-meteors.js';
if (new URLSearchParams(location.search).get('models') !== 'classic') {
  // game template name -> our GLB (normalised to max dimension 1 like the game's own templates)
  const MAP = { 'meteor-detailed': 'asteroid', 'craft-racer': 'player_ship' };   // only names that are never friendly/decor elsewhere. Enemy ships are swapped per squad class by arcade-wow.js via __sdModels.
  globalThis.__sdModels = {};
  const loader = new GLTFLoader(), ours = {}, orig = {};
  const wrap = gltf => { const src = gltf.scene, box = new THREE.Box3().setFromObject(src), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    src.position.sub(mid); const inner = new THREE.Group(); inner.add(src); inner.rotation.y = Math.PI; const g = new THREE.Group(); g.add(inner); g.scale.setScalar(1 / Math.max(size.x, size.y, size.z)); return g; };
  const SHRINK = { player_ship: .42 }; /* small wingman/drone */
  const files = ['enemy_fighter', 'enemy_saucer', 'boss_dreadnought', 'asteroid', 'player_ship'];
  const ready = Promise.all(files.map(f => loader.loadAsync('assets/sd/' + f + '.glb').then(g => { const w = wrap(g); if (SHRINK[f]) w.scale.multiplyScalar(SHRINK[f]); return [f, w]; }).catch(e => { console.warn('sd-models: failed', f, e); return null; })));
  let reflection = null;
  function install(templates) {
    for (const [name, file] of Object.entries(MAP)) {
      orig[name] = templates[name];
      Object.defineProperty(templates, name, { configurable: true, enumerable: true,
        get() { const o = ours[file]; if (!o) return orig[name]; if (reflection === null) { let env = null; orig[name]?.traverse?.(m => { if (!env && m.isMesh) for (const mt of [].concat(m.material)) if (mt.envMap) env = mt.envMap; }); if (env) { reflection = env; applyEnv(); } } return o; },
        set(v) { orig[name] = v; } });
    }
  }
  function applyEnv() { for (const g of Object.values(ours)) g.traverse(o => { if (o.isMesh) for (const m of [].concat(o.material)) if (m.isMeshStandardMaterial && reflection) { m.envMap = reflection; m.envMapIntensity = .8; m.needsUpdate = true; } }); }
  ready.then(list => { for (const r of list) if (r) { ours[r[0]] = r[1]; globalThis.__sdModels[r[0]] = r[1]; }
    if (new URLSearchParams(location.search).get('enemy') !== 'ships') try { Object.assign(globalThis.__sdModels, makeMeteorTemplates()); } catch (e) { console.warn('sd-meteors failed, keeping ships', e); }   // enemies are meteors (?enemy=ships restores the ships)
    let tries = 0; const t = setInterval(() => { const T = globalThis.__solarDrift?.templates; if (T) { clearInterval(t); install(T); console.info('sd-models: installed', Object.keys(ours).length, 'models'); } else if (++tries > 400) clearInterval(t); }, 50); });
}
