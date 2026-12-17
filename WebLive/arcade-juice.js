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
#aj .combo.on{opacity:1;transform:none}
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
#aj .call.go{animation:ajCall 1.1s ease-out}
@keyframes ajCall{0%{opacity:0;transform:translateX(-50%) scale(2)}18%{opacity:1;transform:translateX(-50%) scale(1)}75%{opacity:1}100%{opacity:0;transform:translateX(-50%) scale(.96)}}
#aj .banner{position:absolute;left:0;right:0;top:41%;text-align:center;opacity:0}
#aj .banner.go{animation:ajBanner 2.4s ease-out}
#aj .banner span{display:block;font:700 15px 'SD Sarabun',system-ui;letter-spacing:.5em;color:#d6f8ff;text-shadow:0 0 6px #000,0 0 14px #000,0 2px 2px #000}
#aj .banner b{display:block;font:800 clamp(30px,5vw,60px)/1.1 'SD Sarabun',system-ui;letter-spacing:.14em;text-shadow:0 0 22px currentColor}
#aj .banner.boss b{color:#ff6b5a}
#aj .banner.boss span{color:#ffb4a8}
#aj .banner:not(.boss) b{color:#9ff5e0}
@keyframes ajBanner{0%{opacity:0;letter-spacing:.6em}15%{opacity:1;letter-spacing:.14em}80%{opacity:1}100%{opacity:0}}
#aj .odtag{position:absolute;left:50%;top:15%;transform:translateX(-50%);font:800 18px 'SD Sarabun',system-ui;letter-spacing:.4em;color:#7ff0ff;text-shadow:0 0 14px #35d9ff;opacity:0;transition:opacity .25s}
#aj .odtag.on{opacity:1;animation:ajPulse 1s ease-in-out infinite}
@media (prefers-reduced-motion:reduce){#aj .pop,#aj .call.go,#aj .banner.go,#aj .low.on,#aj .odtag.on{animation-duration:.01s}}
`;
const style = document.createElement('style'); style.textContent = css; document.head.append(style);
const root = document.createElement('div'); root.id = 'aj'; root.setAttribute('aria-hidden', 'true');
root.innerHTML = '<div class="od"></div><div class="low"></div><div class="vig"></div><div class="odtag">OVERDRIVE</div><div class="combo"><small>COMBO</small><b>×0</b><i><u></u></i></div><div class="call"></div><div class="banner"><span></span><b></b></div>';
document.body.append(root);
const $ = s => root.querySelector(s), vig = $('.vig'), low = $('.low'), od = $('.od'), odtag = $('.odtag'), combo = $('.combo'), comboNum = combo.querySelector('b'), comboBar = combo.querySelector('u'), call = $('.call'), banner = $('.banner');
const canvas = document.getElementById('space');
let prev = null, shakeT = 0, shakeA = 0, lastCall = 0;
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
  const live = s.mode === 'play' || s.mode === 'training' && false;
  if (!live) { combo.classList.remove('on'); low.classList.remove('on'); od.classList.remove('on'); odtag.classList.remove('on'); prev = null; if (canvas) canvas.style.transform = ''; return; }
  if (prev) {
    const ds = s.score - prev.score;
    if (ds > 0) { popup('+' + ds + (s.combo >= 3 ? '  ×' + s.combo : ''), ds >= 600); }
    if (s.combo > prev.combo) { comboNum.textContent = '×' + s.combo; restart(comboNum, 'pop');
      for (const [n, t] of CALLS) if (s.combo === n && n > lastCall) { call.textContent = t; restart(call, 'go'); lastCall = n; } }
    if (s.combo < prev.combo && prev.combo >= 5) { call.textContent = 'COMBO LOST'; restart(call, 'go'); }
    if (s.combo === 0) lastCall = 0;
    const dmg = Math.max(0, prev.shield - s.shield) + Math.max(0, prev.hull - s.hull);
    if (dmg > 0) { restart(vig, 'hit'); setTimeout(() => vig.classList.remove('hit'), 60); shake(Math.min(14, 3 + dmg * .45)); }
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
