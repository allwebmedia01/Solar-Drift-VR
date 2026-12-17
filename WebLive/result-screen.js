// Result screen (UI/UX): drawn into the game's own panel canvas so it works on desktop AND in VR.
// Minimal text by design: big Earth, 3 stars, score, best-combo icon, ONE fact icon (<=3 words) + one spoken sentence.
// Registered as globalThis.__sdResult; the game calls drawResult() and falls back to its old screen if this file is missing.
const EARTH = new Image(); EARTH.src = 'assets/planets/earth.jpg';
const FACTS = [
  { id: 'magnet', cap: 'โล่แม่เหล็ก', say: 'สนามแม่เหล็กโลกกันลมสุริยะให้เรา' },
  { id: 'debris', cap: 'ขยะอวกาศ', say: 'ขยะอวกาศชิ้นเล็กๆ ก็เร็วและอันตราย' },
  { id: 'ring', cap: 'วงแหวนน้ำแข็ง', say: 'วงแหวนดาวเสาร์คือก้อนน้ำแข็งมากมาย' },
  { id: 'tide', cap: 'แรงดึงดูด', say: 'ดวงจันทร์ดึงน้ำทะเลให้ขึ้นลง' },
  { id: 'meteor', cap: 'ดาวตก', say: 'บรรยากาศเผาอุกกาบาตเกือบทั้งหมดทิ้ง' },
  { id: 'flare', cap: 'เปลวสุริยะ', say: 'พายุสุริยะทำให้เกิดแสงออโรรา' },
  { id: 'station', cap: 'สถานีอวกาศ', say: 'สถานีอวกาศโคจรรอบโลกราวสิบหกรอบต่อวัน' },
];
const KEY = 'solar-drift-fact-idx';
let endAt = 0, fact = null, spoken = false, voice = null;

function pickFact() {
  let i = 0; try { i = (Number(localStorage.getItem(KEY)) || 0) % FACTS.length; localStorage.setItem(KEY, String(i + 1)); } catch { i = Math.floor(Math.random() * FACTS.length); }
  fact = FACTS[i]; spoken = false;
}
export function resultKey(s) {
  if (s.mode !== 'win' && s.mode !== 'lose') { endAt = 0; stopVoice(); return 0; }
  if (!endAt) { endAt = performance.now(); pickFact(); }
  return Math.floor((performance.now() - endAt) / 100);
}
function stopVoice() { try { voice?.pause(); } catch {} voice = null; try { speechSynthesis?.cancel(); } catch {} }
function speakFallback(f) {
  try { if (!('speechSynthesis' in globalThis) || !speechSynthesis.getVoices().some(v => v.lang?.toLowerCase().startsWith('th'))) return;
    const u = new SpeechSynthesisUtterance(f.say); u.lang = 'th-TH'; u.rate = .95; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch {}
}
const TH_ = new URLSearchParams(location.search).get('lang') === 'th';
const EN = {"magnet":["MAGNETOSPHERE","Earth’s magnetic field shields us from the solar wind."],"debris":["SPACE DEBRIS","Even tiny space junk travels fast enough to be dangerous."],"ring":["SATURN’S RINGS","Saturn’s rings are made of countless chunks of ice."],"tide":["GRAVITY","The Moon’s gravity pulls the oceans into tides."],"meteor":["SHOOTING STARS","The atmosphere burns up almost every meteor."],"flare":["SOLAR FLARES","Solar storms create the aurora."],"station":["SPACE STATION","The ISS circles Earth about sixteen times a day."]};
if (!TH_) for (const f of FACTS) { const e = EN[f.id]; if (e) { f.cap = e[0]; f.say = e[1]; } }
function speakEn(f) { try { if (!('speechSynthesis' in globalThis)) return; const u = new SpeechSynthesisUtterance(f.say); u.lang = 'en-US'; u.rate = .98; speechSynthesis.cancel(); speechSynthesis.speak(u); } catch { } }
function say(f, muted) {
  if (muted) return; stopVoice();
  if (!TH_) { speakEn(f); return; }
  const a = new Audio('assets/audio/facts/' + f.id + '.mp3'); voice = a; let fell = false;
  const fall = () => { if (!fell) { fell = true; speakFallback(f); } };
  a.addEventListener('error', fall); a.play().catch(fall);
}

// ---------- icons (vector, no emoji so they render on any headset browser) ----------
const ICON = {
  magnet(c, x, y, r) { c.lineCap = 'butt'; const R = r * .55, cy = y - r * .1, lw = r * .42;
    c.strokeStyle = '#aeb9c6'; c.lineWidth = lw; c.beginPath(); c.arc(x, cy, R, Math.PI, 0); c.stroke();
    c.beginPath(); c.moveTo(x - R, cy); c.lineTo(x - R, cy + r * .4); c.moveTo(x + R, cy); c.lineTo(x + R, cy + r * .4); c.stroke();
    c.strokeStyle = '#ff5a4a'; c.beginPath(); c.moveTo(x - R, cy + r * .4); c.lineTo(x - R, cy + r * .78); c.stroke();
    c.strokeStyle = '#4d8dff'; c.beginPath(); c.moveTo(x + R, cy + r * .4); c.lineTo(x + R, cy + r * .78); c.stroke();
    c.lineWidth = 3; c.strokeStyle = '#9ff5e6'; c.lineCap = 'round'; for (const k of [1.0, 1.28]) { c.beginPath(); c.arc(x, cy + r * .5, R * k + lw * .5, Math.PI * 1.1, Math.PI * 1.9); c.stroke(); } },
  debris(c, x, y, r) { c.fillStyle = '#c9b8a6'; c.beginPath(); [[-.5,-.1],[-.2,-.5],[.3,-.4],[.55,0],[.25,.45],[-.3,.4]].forEach(([a, b], i) => c[i ? 'lineTo' : 'moveTo'](x + a * r, y + b * r)); c.closePath(); c.fill();
    c.strokeStyle = '#ffb86b'; c.lineWidth = 4; c.lineCap = 'round'; for (const o of [-.35, 0, .35]) { c.beginPath(); c.moveTo(x + r * .7, y + o * r); c.lineTo(x + r * 1.15, y + o * r - r * .12); c.stroke(); } },
  ring(c, x, y, r) { c.fillStyle = '#e8cf93'; c.beginPath(); c.arc(x, y, r * .5, 0, 7); c.fill(); c.strokeStyle = '#f6e7bd'; c.lineWidth = r * .14; c.beginPath(); c.ellipse(x, y, r * 1.05, r * .3, -.4, 0, 7); c.stroke(); },
  tide(c, x, y, r) { c.fillStyle = '#e9eef5'; c.beginPath(); c.arc(x, y - r * .25, r * .5, Math.PI * .5, Math.PI * 1.5); c.bezierCurveTo(x - r * .15, y - r * .55, x - r * .15, y + r * .05, x, y + r * .25); c.fill();
    c.strokeStyle = '#6fd0ff'; c.lineWidth = 5; c.lineCap = 'round'; for (const o of [.5, .8]) { c.beginPath(); for (let i = 0; i <= 20; i++) { const t = i / 20; const px = x - r + 2 * r * t, py = y + r * o * .8 + Math.sin(t * 9) * r * .1; c[i ? 'lineTo' : 'moveTo'](px, py); } c.stroke(); } },
  meteor(c, x, y, r) { const g = c.createLinearGradient(x - r, y - r, x + r * .3, y + r * .3); g.addColorStop(0, 'rgba(255,170,80,0)'); g.addColorStop(1, 'rgba(255,200,120,1)'); c.strokeStyle = g; c.lineWidth = r * .3; c.lineCap = 'round'; c.beginPath(); c.moveTo(x - r, y - r); c.lineTo(x + r * .3, y + r * .3); c.stroke();
    c.fillStyle = '#fff3d0'; c.beginPath(); c.arc(x + r * .4, y + r * .4, r * .22, 0, 7); c.fill(); c.strokeStyle = '#59b7ff'; c.lineWidth = 5; c.beginPath(); c.arc(x + r * .2, y + r * 1.4, r * 1.3, Math.PI * 1.15, Math.PI * 1.85); c.stroke(); },
  flare(c, x, y, r) { c.strokeStyle = '#ffc35a'; c.lineWidth = 5; c.lineCap = 'round'; for (let i = 0; i < 12; i++) { const a = i * Math.PI / 6; c.beginPath(); c.moveTo(x + Math.cos(a) * r * .62, y + Math.sin(a) * r * .62); c.lineTo(x + Math.cos(a) * r * (i % 2 ? .85 : 1.05), y + Math.sin(a) * r * (i % 2 ? .85 : 1.05)); c.stroke(); }
    const g = c.createRadialGradient(x, y, 0, x, y, r * .55); g.addColorStop(0, '#fff6c9'); g.addColorStop(1, '#ff9d3c'); c.fillStyle = g; c.beginPath(); c.arc(x, y, r * .55, 0, 7); c.fill(); },
  station(c, x, y, r) { c.fillStyle = '#cfd8e3'; c.fillRect(x - r * .18, y - r * .3, r * .36, r * .6); c.fillStyle = '#4c8dff'; for (const sx of [-1, 1]) { c.fillRect(sx > 0 ? x + r * .28 : x - r * .98, y - r * .38, r * .7, r * .3); c.fillRect(sx > 0 ? x + r * .28 : x - r * .98, y + r * .08, r * .7, r * .3); }
    c.fillStyle = '#e8eef5'; c.fillRect(x - r * .6, y - r * .05, r * 1.2, r * .1); },
};
function star(c, x, y, r, on, scale = 1, alpha = 1) {
  c.save(); c.translate(x, y); c.scale(scale, scale); c.globalAlpha = alpha; c.beginPath();
  for (let i = 0; i < 10; i++) { const a = -Math.PI / 2 + i * Math.PI / 5, rr = i % 2 ? r * .45 : r; c[i ? 'lineTo' : 'moveTo'](Math.cos(a) * rr, Math.sin(a) * rr); }
  c.closePath(); if (on) { const g = c.createLinearGradient(0, -r, 0, r); g.addColorStop(0, '#fff2b0'); g.addColorStop(1, '#ffb43a'); c.fillStyle = g; c.shadowColor = '#ffcf6b'; c.shadowBlur = 24; c.fill(); }
  else { c.fillStyle = '#16293a'; c.fill(); c.lineWidth = 4; c.strokeStyle = '#3c5870'; c.stroke(); } c.restore();
}
function flame(c, x, y, r) { c.fillStyle = '#ff9d3c'; c.beginPath(); c.moveTo(x, y - r); c.bezierCurveTo(x + r * .9, y - r * .2, x + r * .8, y + r * .9, x, y + r); c.bezierCurveTo(x - r * .8, y + r * .9, x - r * .9, y - r * .1, x - r * .2, y - r * .3); c.bezierCurveTo(x - r * .1, y - r * .6, x, y - r * .8, x, y - r); c.fill();
  c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + r * .45, y + r * .2, x + r * .4, y + r * .75, x, y + r * .8); c.bezierCurveTo(x - r * .4, y + r * .75, x - r * .4, y + r * .2, x, y); c.fill(); }

function earth(c, cx, cy, r, win, f, shield) {
  const gl = c.createRadialGradient(cx, cy, r * .92, cx, cy, r * 1.5); gl.addColorStop(0, win ? 'rgba(110,255,220,.5)' : 'rgba(255,90,70,.42)'); gl.addColorStop(1, 'rgba(0,0,0,0)');
  c.fillStyle = gl; c.beginPath(); c.arc(cx, cy, r * 1.5, 0, 7); c.fill();
  c.save(); c.beginPath(); c.arc(cx, cy, r, 0, 7); c.clip();
  if (EARTH.complete && EARTH.naturalWidth) { const W = EARTH.naturalWidth, H = EARTH.naturalHeight, rot = (performance.now() / 55) % W;
    for (let dx = -r; dx < r; dx += 2) { const lon = Math.asin(dx / r), sx = (rot + (lon / Math.PI + .5) * (W / 2)) % W, hh = 2 * Math.sqrt(r * r - dx * dx);
      c.drawImage(EARTH, sx, 0, 3, H, cx + dx, cy - hh / 2, 2.4, hh); } }
  else { c.fillStyle = '#1d5fa8'; c.fillRect(cx - r, cy - r, r * 2, r * 2); }
  const sg = c.createLinearGradient(cx - r * .6, cy - r * .5, cx + r, cy + r * .6); sg.addColorStop(0, 'rgba(0,0,0,0)'); sg.addColorStop(.55, 'rgba(0,8,26,.18)'); sg.addColorStop(1, 'rgba(0,4,18,.8)'); c.fillStyle = sg; c.fillRect(cx - r, cy - r, r * 2, r * 2);
  if (!win) { c.fillStyle = 'rgba(120,10,0,.38)'; c.fillRect(cx - r, cy - r, r * 2, r * 2); c.strokeStyle = 'rgba(255,170,90,.9)'; c.lineWidth = 4; c.lineCap = 'round';
    for (const [a, b, d, e] of [[-.3, -.6, .05, -.1], [.1, -.1, .5, .3], [-.5, .2, -.1, .55], [.2, .5, .6, .8]]) { c.beginPath(); c.moveTo(cx + a * r, cy + b * r); c.lineTo(cx + (a + d) * r * .6, cy + (b + e) * r * .8); c.lineTo(cx + d * r, cy + e * r); c.stroke(); } }
  c.restore();
  c.lineWidth = 6; c.strokeStyle = win ? '#8ff5e6' : '#ff7d68'; c.globalAlpha = .9; c.beginPath(); c.arc(cx, cy, r, 0, 7); c.stroke(); c.globalAlpha = 1;
  if (win) { // aurora crown = the planet's magnetic shield held
    for (const [k, col] of [[1.08, '#7dffd8'], [1.15, '#6fd0ff'], [1.22, '#b79bff']]) { c.strokeStyle = col; c.globalAlpha = .55 + .3 * Math.sin(f / 4 + k * 9); c.lineWidth = 9; c.lineCap = 'round'; c.beginPath(); c.arc(cx, cy, r * k, -2.5, -.64); c.stroke(); } c.globalAlpha = 1; }
}

export function drawResult(c, s, h) {
  if (s.mode !== 'win' && s.mode !== 'lose') return false;
  const f = resultKey(s), win = s.mode === 'win', t = Math.min(1, f / 14), ease = 1 - Math.pow(1 - t, 3);
  const stars = win ? (s.shield >= 70 ? 3 : s.shield >= 35 ? 2 : 1) : 0;
  c.save(); c.fillStyle = 'rgba(3,10,20,.9)'; c.beginPath(); c.roundRect(10, 10, 1420, 880, 32); c.fill(); c.textAlign = 'center'; h.text(c, 'S O L A R   D R I F T   /   V R', 720, 115, 35, '#a2eee1', 700);
  earth(c, 380, 420, 190, win, f, s.shield);
  // title (<=3 words)
  c.textAlign = 'left'; c.shadowColor = win ? '#2dd4b0' : '#ff5a45'; c.shadowBlur = 22; h.text(c, win ? 'EARTH SAVED' : 'EARTH LOST', 650, 280, 86, win ? '#a1ffdd' : '#ff8c79', 900); c.shadowBlur = 0;
  // stars (pop in one by one)
  for (let i = 0; i < 3; i++) { const appear = 7 + i * 5, k = Math.max(0, Math.min(1, (f - appear) / 4)), pop = k < 1 ? 1 + .6 * Math.sin(k * Math.PI) : 1; star(c, 720 + i * 150, 395, 62, i < stars && f >= appear, pop * (f >= appear ? 1 : .9), 1); }
  // score count-up + combo
  const shown = Math.round(s.score * ease); h.text(c, String(shown), 650, 520, 76, '#ffde8c', 900); c.font = '900 76px system-ui,sans-serif'; const sw = c.measureText(String(Math.max(shown, s.score))).width;
  h.text(c, 'PTS', 650 + sw + 16, 520, 30, '#c9a96a', 800);
  if (s.score > 0 && s.score >= h.highScore && f > 14) { c.fillStyle = '#ffcf6b'; c.beginPath(); c.roundRect(1130, 470, 230, 56, 28); c.fill(); c.textAlign = 'center'; h.text(c, 'NEW BEST', 1245, 508, 30, '#3a2305', 900); c.textAlign = 'left'; }
  flame(c, 678, 585, 26); h.text(c, '×' + s.best, 722, 602, 52, '#ffca79', 900);
  // fact strip: one icon + <=3 words + speaker
  if (fact && f >= 20) { const a = Math.min(1, (f - 20) / 6); c.globalAlpha = a;
    c.fillStyle = '#0a2236e8'; c.beginPath(); c.roundRect(640, 630, 740, 100, 24); c.fill(); c.strokeStyle = '#3f7a96'; c.lineWidth = 2; c.stroke();
    c.fillStyle = '#10324b'; c.beginPath(); c.arc(710, 680, 42, 0, 7); c.fill(); ICON[fact.id](c, 710, 680, 33);
    c.textAlign = 'left'; h.text(c, fact.cap, 770, 696, 44, '#eaffff', 800); c.globalAlpha = 1;
    h.button('fact-say', 1274, 637, 96, 86, '', () => { say(fact, h.muted); }, false);
    c.fillStyle = '#d9f6ff'; c.beginPath(); c.moveTo(1306, 668); c.lineTo(1320, 668); c.lineTo(1336, 654); c.lineTo(1336, 706); c.lineTo(1320, 692); c.lineTo(1306, 692); c.closePath(); c.fill();
    c.strokeStyle = '#d9f6ff'; c.lineWidth = 4; c.lineCap = 'round'; for (const k of [1, 2]) { c.beginPath(); c.arc(1338, 680, 9 * k + 4, -.8, .8); c.stroke(); }
    if (!spoken && f >= 26) { spoken = true; say(fact, h.muted); } }
  // actions
  h.button('retry', 640, 756, 480, 100, TH_ ? 'เล่นอีกครั้ง' : 'PLAY AGAIN', h.begin, true); h.button('home', 1140, 756, 240, 100, TH_ ? 'หน้าแรก' : 'MENU', h.home);
  c.restore(); return true;
}
globalThis.__sdResult = { drawResult, resultKey };
