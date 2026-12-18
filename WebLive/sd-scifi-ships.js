// Sci-fi player ships (Quaternius "Ultimate Space Kit", CC0). Replaces the 5 hangar ships' models.
// Each ship gets its own GLB (assets/ships/sf1..sf4.glb); the 5th reuses sf2 with a different paint colour.
// Disable with ?scifi=off.
import * as THREE from 'three';
import { GLTFLoader } from './vendor/loaders/GLTFLoader.js';
import { SHIPS } from './campaign-cockpit.js?v=41-cockpit';
if (new URLSearchParams(location.search).get('scifi') !== 'off') {
  const FLIP = new URLSearchParams(location.search).get('flip') === '1';
  const LIST = [['sentinel', 'sf1', null], ['spectre', 'sf2', null], ['guardian', 'sf3', null], ['nova', 'sf4', null], ['lancer', 'sf2', 0xb58cff]];
  const loader = new GLTFLoader(), cache = {};
  const build = (file, tint) => { const src = cache[file].clone(true), box = new THREE.Box3().setFromObject(src), size = box.getSize(new THREE.Vector3()), mid = box.getCenter(new THREE.Vector3());
    src.position.sub(mid); const inner = new THREE.Group(); inner.add(src); inner.rotation.y = FLIP ? 0 : Math.PI; const g = new THREE.Group(); g.add(inner); g.scale.setScalar(1 / Math.max(size.x, size.y, size.z));
    if (tint) src.traverse(o => { if (o.isMesh) { o.material = [].concat(o.material).map(m => { const c = m.clone(); if (c.color) c.color.lerp(new THREE.Color(tint), .6); return c; }); if (o.material.length === 1) o.material = o.material[0]; } });
    return g; };
  Promise.all([...new Set(LIST.map(l => l[1]))].map(f => loader.loadAsync('assets/ships/' + f + '.glb').then(g => { cache[f] = g.scene; }))).then(() => {
    let tries = 0; const t = setInterval(() => { const T = globalThis.__solarDrift?.templates; if (T) { clearInterval(t);
      for (const [id, file, tint] of LIST) { const s = SHIPS.find(x => x.id === id); if (!s) continue; const name = 'scifi-' + id; T[name] = build(file, tint); s.model = name; }
      console.info('sd-scifi-ships: installed'); } else if (++tries > 400) clearInterval(t); }, 50);
  }).catch(e => console.warn('sd-scifi-ships failed, keeping old ships', e));
}
