// Clean "global commercial" UI layer: one design system for the in-game panel (home, pause, hangar, result chrome),
// English-first copy with an optional Thai mode (?lang=th), and translation of the game's remaining Thai messages.
// The game still owns hit-testing: every button is registered through the game's own button(), then we repaint it in our style.
const P = new URLSearchParams(location.search), LANG = P.get('lang') === 'th' ? 'th' : 'en';
const FONT = LANG === 'th' ? "'Sarabun','Segoe UI',system-ui,sans-serif" : "'Segoe UI','Inter',system-ui,'Sarabun',sans-serif";
const C = { text: '#F2F7FB', dim: '#8FA6B8', faint: '#5F7486', accent: '#5CE1E6', accent2: '#35B9E0', warm: '#FFB454', danger: '#FF6B6B', glass: 'rgba(8,16,28,', line: 'rgba(255,255,255,.12)' };
const TH = { PLAY: 'เริ่มเกม', 'SELECT SHIP': 'เลือกยาน', LOADING: 'กำลังโหลด…', BEST: 'สถิติ', PAUSED: 'หยุดพัก', RESUME: 'เล่นต่อ', 'MAIN MENU': 'หน้าแรก', 'SOUND ON': 'เสียง เปิด', 'SOUND OFF': 'เสียง ปิด', COCKPIT: 'ห้องนักบิน', 'LAUNCH': 'ขึ้นยาน · เริ่มเกม', BACK: 'กลับ', 'YOUR SHIP': 'ยานของคุณ', HANGAR: 'โรงเก็บยาน' };
export const T = s => (LANG === 'th' && TH[s]) || s;

function txt(c, s, x, y, size, color, weight = 600, align = 'left', ls = 0) {
  c.font = weight + ' ' + size + 'px ' + FONT; c.fillStyle = color; c.textAlign = align;
  try { c.letterSpacing = ls + 'px'; } catch { }
  c.fillText(s, x, y); try { c.letterSpacing = '0px'; } catch { }
}
function panel(c, alpha = .86) {
  const g = c.createLinearGradient(0, 40, 0, 860); g.addColorStop(0, C.glass + alpha + ')'); g.addColorStop(1, 'rgba(4,9,16,' + Math.min(.96, alpha + .08) + ')');
  c.fillStyle = g; c.beginPath(); c.roundRect(40, 40, 1360, 820, 28); c.fill();
  c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  const a = c.createLinearGradient(40, 0, 1400, 0); a.addColorStop(0, 'rgba(92,225,230,0)'); a.addColorStop(.5, 'rgba(92,225,230,.9)'); a.addColorStop(1, 'rgba(92,225,230,0)');
  c.fillStyle = a; c.fillRect(120, 40, 1200, 2);
  txt(c, 'SOLAR DRIFT', 84, 96, 22, C.dim, 700, 'left', 7);
}
function draw(c, b, hot) {
  const r = 16; c.save();
  if (b.kind === 'primary') {
    const g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.h); g.addColorStop(0, hot ? '#A6FFFA' : C.accent); g.addColorStop(1, hot ? '#58D6EE' : C.accent2);
    c.shadowColor = 'rgba(92,225,230,' + (hot ? .7 : .35) + ')'; c.shadowBlur = hot ? 30 : 18; c.fillStyle = g; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, r); c.fill(); c.shadowBlur = 0;
    txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + b.h * .13, Math.min(46, b.h * .42), '#04202A', 800, 'center', 4);
  } else if (b.kind === 'card') {
    c.fillStyle = b.on ? 'rgba(92,225,230,.16)' : hot ? 'rgba(255,255,255,.10)' : 'rgba(255,255,255,.05)'; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, r); c.fill();
    c.strokeStyle = b.on ? b.color || C.accent : hot ? 'rgba(255,255,255,.3)' : C.line; c.lineWidth = b.on ? 3 : 1.5; c.stroke();
  } else {
    c.fillStyle = hot ? 'rgba(255,255,255,.16)' : b.kind === 'ghost' ? 'rgba(255,255,255,.03)' : 'rgba(255,255,255,.07)'; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, r); c.fill();
    c.strokeStyle = hot ? 'rgba(255,255,255,.4)' : C.line; c.lineWidth = 1.5; c.stroke();
    txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + b.h * .12, Math.min(30, b.h * .4), hot ? '#fff' : C.text, 700, 'center', 3);
  }
  c.restore();
}
// Register every button with the game's hit-testing, wipe whatever the game drew, then paint our own screen.
export function screen(c, h, specs, paint, alpha, after) {
  for (const b of specs) h.button(b.id, b.x, b.y, b.w, b.h, '', b.fn, false);
  c.clearRect(0, 0, 1440, 900); panel(c, alpha); paint();
  for (const b of specs) draw(c, b, h.hover === b.id);
  after?.();
  return true;
}
export const ui = { txt, panel, draw, C, FONT, LANG, T, screen };
globalThis.__sdUI = Object.assign(globalThis.__sdUI || {}, ui, {
  home(c, h) {
    const ready = h.loaded, best = String(h.highScore).padStart(6, '0');
    const specs = [
      { id: 'start', kind: 'primary', x: 470, y: 506, w: 500, h: 104, label: T(ready ? 'PLAY' : 'LOADING'), fn: h.start },
      { id: 'ship', kind: 'secondary', x: 470, y: 630, w: 500, h: 74, label: T('SELECT SHIP'), fn: h.openShip },
      { id: 'skin', kind: 'ghost', x: 84, y: 772, w: 300, h: 62, label: T('COCKPIT') + '  ' + (h.skinIndex + 1) + '/' + h.skinCount, fn: h.skinCycle },
      { id: 'audio', kind: 'ghost', x: 1056, y: 772, w: 300, h: 62, label: T(h.muted ? 'SOUND OFF' : 'SOUND ON'), fn: h.toggleAudio },
    ];
    return screen(c, h, specs, () => {
      c.save(); c.shadowColor = 'rgba(70,200,255,.45)'; c.shadowBlur = 40; txt(c, 'EARTH DEFENSE', 720, 330, 118, C.text, 800, 'center', 6); c.restore();
      txt(c, 'PROTECT THE PLANET', 720, 396, 26, C.dim, 600, 'center', 12);
      txt(c, T('BEST') + '  ' + best, 1316, 96, 22, C.warm, 700, 'right', 3);
      txt(c, T('YOUR SHIP') + '  ·  ' + h.shipName, 720, 470, 23, C.accent, 700, 'center', 4);
      txt(c, 'WASD FLY   ·   MOUSE AIM   ·   CLICK FIRE   ·   Q WEAPON   ·   SHIFT BOOST', 720, 748, 17, C.faint, 600, 'center', 2);
    }, .82);
  },
  pause(c, h) {
    const specs = [
      { id: 'resume', kind: 'primary', x: 470, y: 370, w: 500, h: 104, label: T('RESUME'), fn: h.resume },
      { id: 'home', kind: 'secondary', x: 470, y: 494, w: 500, h: 74, label: T('MAIN MENU'), fn: h.home },
      { id: 'cockpit', kind: 'ghost', x: 150, y: 680, w: 340, h: 62, label: T('COCKPIT') + '  ' + (h.cockpitOn ? 'ON' : 'OFF'), fn: h.toggleCockpit },
      { id: 'skin', kind: 'ghost', x: 550, y: 680, w: 340, h: 62, label: T('COCKPIT') + ' STYLE ' + (h.skinIndex + 1) + '/' + h.skinCount, fn: h.skinCycle },
      { id: 'audio', kind: 'ghost', x: 950, y: 680, w: 340, h: 62, label: T(h.muted ? 'SOUND OFF' : 'SOUND ON'), fn: h.toggleAudio },
    ];
    return screen(c, h, specs, () => { txt(c, T('PAUSED'), 720, 300, 96, C.text, 800, 'center', 10); }, .88);
  },
});

// ---------- translate the game's leftover Thai messages ----------
const EXACT = {
  'เตือนภัย · ยานแม่เข้ามาแล้ว': 'WARNING · MOTHERSHIP INBOUND', 'เตือนภัย · ยานแม่กำลังมา': 'WARNING · MOTHERSHIP INBOUND', 'ยานแม่กำลังมา': 'MOTHERSHIP INBOUND',
  'เกราะโลก +25%': 'EARTH SHIELD +25%', 'โดรนผู้ช่วยออนไลน์': 'WINGMAN ONLINE', 'GO! · ยิงยานศัตรู': 'GO! · SHOOT THE ENEMY', 'ดีมาก! บินเก็บพลังงาน': 'NICE! FLY TO THE ENERGY',
  'เกราะโลกลดลง': 'EARTH SHIELD HIT', 'สกัดกระสุนบอส': 'SHOOT DOWN THE BOSS SHOT', 'ซ่อมยาน +35% · เกราะโลก +15%': 'REPAIRED +35% · EARTH SHIELD +15%',
  'ชี้แล้วกด Trigger': 'AIM + TRIGGER TO FIRE', 'คลิกเป้าสีแดง': 'CLICK THE RED TARGET', 'บินเก็บพลังงาน · จอยซ้าย': 'FLY TO THE ENERGY · LEFT STICK', 'บินเก็บพลังงาน · W': 'FLY TO THE ENERGY · W',
  'บินเก็บไอเท็ม': 'FLY TO COLLECT ITEMS', 'คลิกศัตรูเพื่อยิง': 'CLICK ENEMIES TO FIRE', 'หยุดบินเพื่อซ่อมยาน': 'HOLD STILL TO REPAIR', 'บินไปสถานีสีเขียว': 'FLY TO THE GREEN REPAIR STATION',
  'เข้า VR': 'ENTER VR', 'VR ไม่พร้อม': 'VR UNAVAILABLE', 'เปิด VR ไม่สำเร็จ': 'COULD NOT START VR', 'ออก VR': 'EXIT VR', 'เต็มจอ': 'FULLSCREEN',
};
const tr = m => {
  if (LANG === 'th' || typeof m !== 'string') return m;
  if (EXACT[m]) return EXACT[m];
  let r;
  if ((r = m.match(/^อัปเกรด (.+) Lv\.(\d+)$/))) return 'UPGRADE · ' + r[1] + ' LV.' + r[2];
  if ((r = m.match(/^\+(\d+) คะแนน(?: · (\d+)×)?$/))) return '+' + r[1] + ' PTS' + (r[2] ? ' · ' + r[2] + '×' : '');
  if ((r = m.match(/^ยานถูกโจมตี · (\d+)%$/))) return 'SHIP HIT · ' + r[1] + '%';
  if (m.startsWith('← ') || m.startsWith('→ ')) return m[0] + ' ' + tr(m.slice(2));
  return m;
};
globalThis.__sdT = tr;
if (LANG !== 'th') {
  const fix = () => document.querySelectorAll('button').forEach(b => { const t = b.textContent.trim(); if (EXACT[t]) b.textContent = EXACT[t]; });
  new MutationObserver(fix).observe(document.documentElement, { childList: true, subtree: true, characterData: true }); addEventListener('DOMContentLoaded', fix); fix();
}
