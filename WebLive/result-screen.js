// Result screen (UI/UX): drawn into the game's own panel canvas so it works on desktop AND in VR.
// Mission summary: Earth, score, 6 stat cards (time, kills, combo, motherships, items, shield), ONE fact icon (<=3 words).
// Registered as globalThis.__sdResult; the game calls drawResult() and falls back to its old screen if this file is missing.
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
const TH_ = new URLSearchParams(location.search).get('lang') !== 'en';
const EN = {"magnet":["MAGNETOSPHERE","Earth’s magnetic field shields us from the solar wind."],"debris":["SPACE DEBRIS","Even tiny space junk travels fast enough to be dangerous."],"ring":["SATURN’S RINGS","Saturn’s rings are made of countless chunks of ice."],"tide":["GRAVITY","The Moon’s gravity pulls the oceans into tides."],"meteor":["SHOOTING STARS","The atmosphere burns up almost every meteor."],"flare":["SOLAR FLARES","Solar storms create the aurora."],"station":["SPACE STATION","The ISS circles Earth about sixteen times a day."]};
if (!TH_) for (const f of FACTS) { const e = EN[f.id]; if (e) { f.cap = e[0]; f.say = e[1]; } }
function say(f, muted) {
  return;   // end-of-game fact voice removed: only the project's own generated VO clips (arcade-vo.js) are played
  if (muted) return; stopVoice();
  if (!TH_) return;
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
function flame(c, x, y, r) { c.fillStyle = '#ff9d3c'; c.beginPath(); c.moveTo(x, y - r); c.bezierCurveTo(x + r * .9, y - r * .2, x + r * .8, y + r * .9, x, y + r); c.bezierCurveTo(x - r * .8, y + r * .9, x - r * .9, y - r * .1, x - r * .2, y - r * .3); c.bezierCurveTo(x - r * .1, y - r * .6, x, y - r * .8, x, y - r); c.fill();
  c.fillStyle = '#ffe27a'; c.beginPath(); c.moveTo(x, y); c.bezierCurveTo(x + r * .45, y + r * .2, x + r * .4, y + r * .75, x, y + r * .8); c.bezierCurveTo(x - r * .4, y + r * .75, x - r * .4, y + r * .2, x, y); c.fill(); }

export function drawResult(c, s, h) {
  if (s.mode !== 'win' && s.mode !== 'lose') return false;
  const U = globalThis.__sdUI, f = resultKey(s), win = s.mode === 'win', t = Math.min(1, f / 14), ease = 1 - Math.pow(1 - t, 3);
  const specs = [
    { id: 'retry', kind: 'primary', x: 432, y: 612, w: 390, h: 72, label: TH_ ? 'เล่นอีกครั้ง' : 'PLAY AGAIN', fn: h.begin },
    { id: 'home', kind: 'secondary', x: 842, y: 612, w: 210, h: 72, label: TH_ ? 'เลือกยาน' : 'SHIPS', fn: h.home },
  ];
  for (const b of specs) h.button(b.id, b.x, b.y, b.w, b.h, '', b.fn, false);
  c.clearRect(0, 0, 1440, 900);
  c.save();
  if (U?.panel) U.panel(c, .92, { x: 170, y: 108, w: 1100, h: 610 });
  else { c.fillStyle = 'rgba(4,12,22,.92)'; c.beginPath(); c.roundRect(170, 108, 1100, 610, 24); c.fill(); }

  c.textAlign = 'center';
  h.text(c, TH_ ? 'สรุปภารกิจ' : 'MISSION SUMMARY', 720, 158, 20, '#8fb4c6', 800);
  c.shadowColor = win ? '#2dd4b0' : '#ff5a45'; c.shadowBlur = 18;
  h.text(c, win ? (TH_ ? 'ปกป้องโลกสำเร็จ' : 'MISSION COMPLETE') : (TH_ ? 'ภารกิจไม่สำเร็จ' : 'MISSION FAILED'), 720, 210, 52, win ? '#a1ffdd' : '#ff8c79', 900);
  c.shadowBlur = 0;

  const shown = Math.round(s.score * ease);
  h.text(c, String(shown), 720, 280, 68, '#ffde8c', 900);
  h.text(c, TH_ ? 'คะแนนรวม' : 'TOTAL SCORE', 720, 306, 16, '#c9a96a', 800);
  if (s.score > 0 && s.score >= h.highScore && f > 14) {
    c.fillStyle = '#ffcf6b'; c.beginPath(); c.roundRect(1040, 232, 186, 46, 23); c.fill();
    h.text(c, TH_ ? 'สถิติใหม่' : 'NEW BEST', 1133, 262, 21, '#3a2305', 900);
  }

  const secs = Math.max(0, Math.round(s.clock || 0)), mm = Math.floor(secs / 60), ss = String(secs % 60).padStart(2, '0');
  const stats = [
    [TH_ ? 'เวลา' : 'TIME', mm + ':' + ss, '#d9f6ff'],
    [TH_ ? 'ทำลายศัตรู' : 'DESTROYED', String(Math.round((s.kills || 0) * ease)), '#d9f6ff'],
    [TH_ ? 'คอมโบสูงสุด' : 'BEST COMBO', '×' + Math.round((s.best || 0) * ease), '#ffca79'],
    [TH_ ? 'ยานแม่' : 'MOTHERSHIPS', (s.bosses || 0) + ' / 3', '#c7b2ff'],
    [TH_ ? 'ไอเทมที่เก็บ' : 'ITEMS', String(Math.round((s.pickups || 0) * ease)), '#9ff5e6'],
    [TH_ ? 'โล่โลก' : 'EARTH SHIELD', Math.round((win ? s.shield : 0) * ease) + '%', win && s.shield >= 50 ? '#8ff5e6' : '#ff9a85'],
  ];
  stats.forEach(([label, value, col], i) => {
    const x = 262 + (i % 3) * 308, y = 324 + Math.floor(i / 3) * 90, a = Math.min(1, Math.max(0, (f - 3 - i * 1.5) / 5));
    c.globalAlpha = a;
    c.fillStyle = 'rgba(10,34,54,.86)'; c.beginPath(); c.roundRect(x, y, 288, 76, 16); c.fill();
    c.strokeStyle = 'rgba(92,225,230,.28)'; c.lineWidth = 1.5; c.stroke();
    c.textAlign = 'left'; h.text(c, label, x + 16, y + 27, 18, '#8fb4c6', 800);
    h.text(c, value, x + 16, y + 61, 34, col, 900);
    c.globalAlpha = 1;
  });

  if (fact && f >= 16) {
    const a = Math.min(1, (f - 16) / 6); c.globalAlpha = a;
    c.fillStyle = 'rgba(10,34,54,.88)'; c.beginPath(); c.roundRect(262, 510, 904, 70, 18); c.fill();
    c.strokeStyle = 'rgba(92,225,230,.38)'; c.lineWidth = 1.5; c.stroke();
    c.fillStyle = '#10324b'; c.beginPath(); c.arc(302, 545, 25, 0, 7); c.fill(); ICON[fact.id](c, 302, 545, 20);
    c.textAlign = 'left'; h.text(c, fact.cap, 342, 556, 27, '#eaffff', 800); c.globalAlpha = 1;
    if (!spoken && f >= 24) { spoken = true; say(fact, h.muted); }
  }

  c.textAlign = 'left';
  for (const b of specs) if (U?.draw) U.draw(c, b, h.hover === b.id);
  c.restore(); return true;
}
globalThis.__sdResult = { drawResult, resultKey };
