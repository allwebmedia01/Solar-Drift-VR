// Arcade game-feel layer (UI/UX). Reads game state only; never mutates it.
// Desktop-only DOM overlay: hidden while a WebXR session is presenting. Screen shake is CSS on the canvas
// (not the camera) so it cannot cause VR motion sickness. Respects prefers-reduced-motion.
const reduce = matchMedia('(prefers-reduced-motion: reduce)').matches;
const STAGES = ['FIRST CONTACT', 'ORBITAL ASSAULT', 'MOTHERSHIP'];
const CALLS = [[5, 'NICE!'], [10, 'GREAT!'], [15, 'AWESOME!'], [20, 'UNSTOPPABLE!'], [30, 'LEGENDARY!']];
const css = `
@font-face{font-family:'SD Sarabun';src:url('assets/Sarabun-Regular.ttf');font-weight:400 700}
#aj{position:fixed;inset:0;pointer-events:none;z-index:6;font-family:'SD Sarabun',system-ui,sans-serif;color:#eaffff;overflow:hidden}
#aj.off{display:none}
#aj .vig{position:absolute;inset:0;opacity:0;transition:opacity .5s;background:radial-gradient(ellipse at center,transparent 45%,rgba(255,40,30,.55) 100%)}
#aj .vig.hit{opacity:1;transition:none}
#aj .low{position:absolute;inset:0;opacity:0;box-shadow:inset 0 0 90px 10px rgba(255,50,40,.55)}
#aj .low.on{animation:ajPulse 1s ease-in-out infinite}
#aj .od{position:absolute;inset:0;opacity:0;transition:opacity .4s;box-shadow:inset 0 0 120px 6px rgba(80,230,255,.45)}
#aj .od.on{opacity:1}
@keyframes ajPulse{0%,100%{opacity:.15}50%{opacity:.9}}
#aj .combo{position:absolute;right:11%;top:21%;text-align:right;opacity:0;transform:translateX(14px);transition:opacity .25s,transform .25s;text-shadow:0 0 14px rgba(255,200,90,.7)}
#aj .combo.on{opacity:0;transform:none}
#aj .combo small{display:block;font:700 12px 'SD Sarabun',system-ui;letter-spacing:.3em;color:#9fe8ff}
#aj .combo b{display:block;font:800 clamp(34px,6vw,64px)/1 'SD Sarabun',system-ui;color:#ffd36e;font-variant-numeric:tabular-nums}
#aj .combo b.pop{animation:ajPop .22s ease-out}
#aj .combo i{display:block;height:5px;width:150px;margin:6px 0 0 auto;background:#ffffff22;border-radius:3px;overflow:hidden}
#aj .combo i u{display:block;height:100%;width:100%;background:linear-gradient(90deg,#ff9d3c,#ffe27a);transform-origin:left;text-decoration:none}
@keyframes ajPop{0%{transform:scale(1.5)}100%{transform:scale(1)}}
#aj .pop{position:absolute;left:50%;top:46%;font:800 28px 'SD Sarabun',system-ui;color:#ffe08a;text-shadow:0 0 10px rgba(255,170,60,.9),0 2px 0 #000a;animation:ajFloat .95s ease-out forwards;white-space:nowrap}
#aj .pop.boss{font-size:46px;color:#ff9b6b}
@keyframes ajFloat{0%{opacity:0;transform:translate(-50%,10px) scale(.6)}15%{opacity:1;transform:translate(-50%,0) scale(1.15)}100%{opacity:0;transform:translate(-50%,-90px) scale(1)}}
#aj .call{position:absolute;left:50%;top:19%;transform:translateX(-50%);font:800 clamp(38px,7vw,84px)/1 'SD Sarabun',system-ui;letter-spacing:.06em;color:#fff;text-shadow:0 0 24px #4be3ff,0 0 6px #4be3ff;opacity:0}
#aj .call.go{animation:none}
@keyframes ajCall{0%{opacity:0;transform:translateX(-50%) scale(2)}18%{opacity:1;transform:translateX(-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(.96)}}
#aj .banner{position:absolute;left:0;right:0;top:23%;text-align:center;opacity:0}
#aj .banner.go{animation:ajBanner 2.4s ease-out}
#aj .banner span{display:block;font:700 15px 'SD Sarabun',system-ui;letter-spacing:.5em;color:#d6f8ff;text-shadow:0 0 6px #000,0 0 14px #000,0 2px 2px #000}
#aj .banner b{display:block;font:700 clamp(20px,3vw,36px)/1.1 'SD Sarabun',system-ui;letter-spacing:.14em;text-shadow:0 0 22px currentColor}
#aj .banner.boss b{color:#ff6b5a}
#aj .banner.boss span{color:#ffb4a8}
#aj .banner:not(.boss) b{color:#9ff5e0}
@keyframes ajBanner{0%{opacity:0;letter-spacing:.6em}15%{opacity:1;letter-spacing:.14em}80%{opacity:1}100%{opacity:0}}
#aj .odtag{position:absolute;left:50%;top:15%;transform:translateX(-50%);font:800 18px 'SD Sarabun',system-ui;letter-spacing:.4em;color:#7ff0ff;text-shadow:0 0 14px #35d9ff;opacity:0;transition:opacity .25s}
#aj .odtag.on{opacity:0;animation:none}
#aj .ret{position:fixed;left:0;top:0;width:68px;height:68px;margin:-34px 0 0 -34px;opacity:0;transition:opacity .15s;will-change:transform}
#aj .ret.on{opacity:.94}
#aj .ret::before{content:"";position:absolute;inset:12px;border:1.5px dashed var(--rc,#5ce1e6);border-radius:50%;box-shadow:0 0 14px var(--rc,#5ce1e6),inset 0 0 10px rgba(92,225,230,.28);animation:ajSpin 7s linear infinite;transition:inset .1s ease-out,border-color .15s,border-style .15s}
#aj .ret::after{content:"";position:absolute;left:50%;top:50%;width:5px;height:5px;margin:-2.5px 0 0 -2.5px;border-radius:50%;background:#fff;box-shadow:0 0 12px #fff,0 0 18px var(--rc,#5ce1e6)}
#aj .ret i{position:absolute;inset:2px;border:1.5px solid transparent;border-left-color:var(--rc,#5ce1e6);border-right-color:var(--rc,#5ce1e6);border-radius:50%;filter:drop-shadow(0 0 6px var(--rc,#5ce1e6));transition:transform .1s ease-out,inset .1s ease-out}
#aj .ret b{position:absolute;inset:0;opacity:0;transform:rotate(45deg) scale(.6);transition:opacity .08s,transform .1s}
#aj .ret b::before,#aj .ret b::after{content:"";position:absolute;background:#ffe07a;box-shadow:0 0 10px #ffb84a}
#aj .ret b::before{left:50%;top:12px;width:2px;height:44px;margin-left:-1px}
#aj .ret b::after{top:50%;left:12px;height:2px;width:44px;margin-top:-1px}
#aj .ret.lock{--rc:#7dffcb}
#aj .ret.lock::before{inset:8px;border-style:solid;border-width:2px}
#aj .ret.lock i{inset:15px;transform:rotate(90deg)}
#aj .ret.fire i{transform:scale(1.25) rotate(35deg)}
#aj .ret.fire::before{inset:6px}
#aj .ret.hit{--rc:#ffd36e}
#aj .ret.hit b{opacity:1;transform:rotate(45deg) scale(1)}
@keyframes ajSpin{to{transform:rotate(360deg)}}
@media (prefers-reduced-motion:reduce){#aj .pop,#aj .call.go,#aj .banner.go,#aj .low.on,#aj .odtag.on{animation-duration:.01s}}
`;
const style = document.createElement('style'); style.textContent = css; document.head.append(style);
const root = document.createElement('div'); root.id = 'aj'; root.setAttribute('aria-hidden', 'true');
root.innerHTML = '<div class="od"></div><div class="low"></div><div class="vig"></div><div class="ret"><i></i><b></b></div><div class="odtag">OVERDRIVE</div><div class="combo"><small>COMBO</small><b>×0</b><i><u></u></i></div><div class="call"></div><div class="banner"><span></span><b></b></div>';
document.body.append(root);
const $ = s => root.querySelector(s), vig = $('.vig'), low = $('.low'), od = $('.od'), odtag = $('.odtag'), ret = $('.ret'), combo = $('.combo'), comboNum = combo.querySelector('b'), comboBar = combo.querySelector('u'), call = $('.call'), banner = $('.banner');
const canvas = document.getElementById('space');
let prev = null, shakeT = 0, shakeA = 0, lastCall = 0, mx = innerWidth / 2, my = innerHeight / 2, hasMouse = false, fireTimer = 0, hitTimer = 0;
addEventListener('pointermove', e => { if (e.pointerType === 'touch') return; mx = e.clientX; my = e.clientY; hasMouse = true; }, { passive: true });
globalThis.__sdRecoil = style => {
  const ship = globalThis.__solarDrift?.ship;
  if (ship?.color) ret.style.setProperty('--rc', '#' + ship.color.toString(16).padStart(6, '0'));
  ret.classList.add('fire'); clearTimeout(fireTimer); fireTimer = setTimeout(() => ret.classList.remove('fire'), 95);
  if (style === 'cannon' || style === 'rail') shake(2.2);
};
let hitCtx = null;
function playHitConfirm(kill) {
  if (document.documentElement.dataset.muted === 'true') return;
  try {
    hitCtx ||= new (globalThis.AudioContext || globalThis.webkitAudioContext)();
    if (hitCtx.state === 'suspended') return;
    const t = hitCtx.currentTime, o = hitCtx.createOscillator(), g = hitCtx.createGain();
    const vol = Number(document.documentElement.dataset.sfxVolume);
    const amp = (Number.isFinite(vol) ? vol : .55) * (kill ? .12 : .06);
    o.type = 'sine'; o.frequency.setValueAtTime(kill ? 1240 : 1950, t);
    o.frequency.exponentialRampToValueAtTime(kill ? 2100 : 1350, t + (kill ? .085 : .035));
    g.gain.setValueAtTime(.0001, t); g.gain.linearRampToValueAtTime(amp, t + .004); g.gain.exponentialRampToValueAtTime(.0001, t + (kill ? .09 : .04));
    o.connect(g).connect(hitCtx.destination); o.start(t); o.stop(t + .1);
  } catch {}
}
const restart = (el, cls) => { el.classList.remove(cls); void el.offsetWidth; el.classList.add(cls); };
function popup(text, boss) { const p = document.createElement('div'); p.className = 'pop' + (boss ? ' boss' : ''); p.textContent = text;
  p.style.marginLeft = (Math.random() * 160 - 80) + 'px'; p.style.marginTop = (Math.random() * 40 - 20) + 'px'; root.append(p); setTimeout(() => p.remove(), 1000); }
function shake(amp) { if (reduce) return; shakeA = Math.max(shakeA, amp); shakeT = .28; }
function showBanner(sub, title, boss) { banner.className = 'banner' + (boss ? ' boss' : ''); banner.querySelector('span').textContent = sub; banner.querySelector('b').textContent = title; void banner.offsetWidth; banner.classList.add('go'); }
let lastTs = performance.now();
function frame(ts) {
  requestAnimationFrame(frame); const dt = Math.min(.1, (ts - lastTs) / 1000); lastTs = ts;
  const g = globalThis.__solarDrift?.game, s = g?.state; if (!s) return;
  const xr = document.documentElement.dataset.xr === '1' || !!navigator.xr && globalThis.__solarDrift?.xr?.(); root.classList.toggle('off', !!xr);
  const ds = document.documentElement.dataset, inMenu = ds.paused === 'true' || ds.shipPage === 'true' || ds.difficultyPage === 'true' || ds.audioPage === 'true';
  const live = (s.mode === 'play' || s.mode === 'training') && !inMenu;
  if (canvas) canvas.style.cursor = 'default'; // reticle is locked to the screen centre; the mouse only clicks UI
  ret.classList.toggle('on', live && !xr);
  if (live && !xr) {
    const A = globalThis.__solarDrift;
    if (A?.ship?.color && !ret.classList.contains('hit') && !ret.classList.contains('lock')) ret.style.setProperty('--rc', '#' + A.ship.color.toString(16).padStart(6, '0'));
    let locked = false;
    if (A?.camera && A?.enemies?.length) {
      for (const e of A.enemies) {
        const p3 = e.root.position.clone().project(A.camera);
        if (p3.z > 0 && p3.z < 1) {
          const sx = (p3.x * .5 + .5) * innerWidth, sy = (-p3.y * .5 + .5) * innerHeight;
          if (Math.hypot(sx - innerWidth / 2, sy - innerHeight / 2) < 56) { locked = true; break; }
        }
      }
    }
    ret.classList.toggle('lock', locked);
    ret.style.transform = `translate3d(${innerWidth / 2}px,${innerHeight / 2}px,0)`;
  }
  if (!live) { combo.classList.remove('on'); low.classList.remove('on'); od.classList.remove('on'); odtag.classList.remove('on'); prev = null; if (canvas) canvas.style.transform = ''; return; }
  if (prev) {
    const dsScore = s.score - prev.score;
    if (dsScore > 0) {
      ret.classList.add('hit'); clearTimeout(hitTimer); hitTimer = setTimeout(() => ret.classList.remove('hit'), 130);
      playHitConfirm(dsScore >= 120);
    }
    if (dsScore >= 600) { popup('+' + dsScore + (s.combo >= 3 ? '  ×' + s.combo : ''), dsScore >= 600); }
    if (s.combo > prev.combo) { comboNum.textContent = '×' + s.combo; restart(comboNum, 'pop');
      for (const [n, t] of CALLS) if (s.combo === n && n > lastCall) { call.textContent = t; restart(call, 'go'); lastCall = n; } }
    if (s.combo < prev.combo && prev.combo >= 5) { call.textContent = 'COMBO LOST'; restart(call, 'go'); }
    if (s.combo === 0) lastCall = 0;
    const dmg = Math.max(0, prev.shield - s.shield) + Math.max(0, prev.hull - s.hull);
    if (dmg > 0) { restart(vig, 'hit'); setTimeout(() => vig.classList.remove('hit'), 60); shake(Math.min(5, 1 + dmg * .15)); }
    if (s.overdrive > 0 && !(prev.overdrive > 0)) { call.textContent = 'OVERDRIVE!'; restart(call, 'go'); }
    if (s.wave !== prev.wave && s.wave > 0) { const w = g.waves[s.wave - 1], boss = w.kind === 'boss';
      showBanner(boss ? 'WARNING' : 'STAGE ' + w.stage + ' · ' + (STAGES[w.stage - 1] || ''), boss ? 'BOSS APPROACHING' : 'WAVE ' + s.wave, boss); }
  } else if (s.wave > 0) { const w = g.waves[s.wave - 1]; showBanner('STAGE ' + w.stage + ' · ' + (STAGES[w.stage - 1] || ''), 'WAVE ' + s.wave, w.kind === 'boss'); }
  combo.classList.toggle('on', s.combo >= 2); comboNum.textContent = '×' + s.combo;
  comboBar.style.transform = 'scaleX(' + Math.max(0, Math.min(1, s.comboClock / 7)) + ')';
  od.classList.toggle('on', s.overdrive > 0); odtag.classList.toggle('on', s.overdrive > 0);
  low.classList.toggle('on', s.shield < 30 || s.hull < 30);
  if (canvas) { if (shakeT > 0) { shakeT -= dt; const k = shakeA * Math.max(0, shakeT / .28); canvas.style.transform = `translate(${(Math.random() - .5) * 2 * k}px,${(Math.random() - .5) * 2 * k}px)`; if (shakeT <= 0) { canvas.style.transform = ''; shakeA = 0; } } }
  prev = { score: s.score, combo: s.combo, shield: s.shield, hull: s.hull, overdrive: s.overdrive, wave: s.wave };
}
requestAnimationFrame(frame);
