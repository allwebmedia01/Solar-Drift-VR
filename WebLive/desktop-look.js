// Desktop turning that never gets stuck at the screen edge.
// The game turns with mouse movement only while the pointer is locked. If the lock is off (just launched, after Esc/pause, browser refused it),
// the cursor hits the screen edge and the ship can no longer turn. This adds, only while the pointer is NOT locked:
//  - edge steering: put the cursor in the outer ring of the screen and the ship keeps turning that way (faster the closer to the edge)
//  - arrow keys always turn the ship (also with pointer lock on)
// The inner area stays free for aiming with the cursor. Disable with ?look=off.
import * as THREE from 'three';
if (new URLSearchParams(location.search).get('look') !== 'off') {
const clamp = THREE.MathUtils.clamp, DEAD = .5, MAXR = 1.9;   // dead zone (fraction of half-screen), max turn rate rad/s
const keys = new Set(); let mouse = null, last = performance.now() / 1000, hinted = false, glow;
addEventListener('pointermove', e => { mouse = [e.clientX, e.clientY]; }, { passive: true });
addEventListener('keydown', e => { if (e.code.startsWith('Arrow')) { keys.add(e.code); e.preventDefault(); } });
addEventListener('keyup', e => keys.delete(e.code));
addEventListener('blur', () => keys.clear());
const css = document.createElement('style');
css.textContent = '#dl-edge{position:fixed;inset:0;pointer-events:none;z-index:6;opacity:0;transition:opacity .15s}';
document.head.append(css); glow = document.createElement('div'); glow.id = 'dl-edge'; document.body.append(glow);
const prev = globalThis.__sdTick;
globalThis.__sdTick = function (dt) {
  prev?.(dt); const A = globalThis.__solarDrift; if (!A?.game) return; const now = performance.now() / 1000, d = clamp(now - last, 0, .1); last = now;
  const ds = document.documentElement.dataset, playing = ['play', 'training'].includes(A.game.state.mode) && ds.paused !== 'true' && ds.shipPage !== 'true' && ds.difficultyPage !== 'true' && ds.audioPage !== 'true';
  if (A.xr() || !playing) { glow.style.opacity = 0; return; }
  const cam = A.camera; cam.rotation.order = 'YXZ'; let ty = 0, tx = 0;
  const key = (keys.has('ArrowLeft') ? 1 : 0) - (keys.has('ArrowRight') ? 1 : 0), keyV = (keys.has('ArrowUp') ? 1 : 0) - (keys.has('ArrowDown') ? 1 : 0);
  ty += key * 1.5; tx += keyV * 1.1;
  let edgeX = 0, edgeY = 0;
  if (!document.pointerLockElement && mouse) {
    const nx = mouse[0] / innerWidth * 2 - 1, ny = mouse[1] / innerHeight * 2 - 1, curve = v => { const a = Math.abs(v); return a <= DEAD ? 0 : Math.sign(v) * Math.pow(clamp((a - DEAD) / (1 - DEAD), 0, 1), 1.4); };
    edgeX = curve(nx); edgeY = curve(ny); ty += -edgeX * MAXR; tx += -edgeY * MAXR * .75;
    if (!hinted && A.game.state.mode === 'play') { hinted = true; A.signal('Click the game to lock the mouse · or push the cursor to a screen edge / use arrow keys to turn', 4); }
  }
  if (ty || tx) { cam.rotation.y += ty * d; cam.rotation.x = clamp(cam.rotation.x + tx * d, -1.4, 1.4); }
  const e = Math.max(Math.abs(edgeX), Math.abs(edgeY)); glow.style.opacity = e ? Math.min(.9, e) : 0;
  if (e) { const gx = edgeX, gy = edgeY, side = Math.abs(gx) >= Math.abs(gy) ? (gx < 0 ? 'left' : 'right') : (gy < 0 ? 'top' : 'bottom'); glow.style.background = 'linear-gradient(to ' + side + ', rgba(110,230,255,0) 82%, rgba(110,230,255,.38) 100%)'; }
};
}
