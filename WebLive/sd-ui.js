// Clean "global commercial" UI layer: one design system for the in-game panel (home, pause, hangar, difficulty, audio, result chrome),
// English-first copy with an optional Thai mode (?lang=th), and translation of the game's remaining Thai messages.
// The game still owns hit-testing: every button is registered through the game's own button(), then we repaint it in our style.
// Framed inside the central canopy safe-zone (x: 170..1270, y: 110..690) so desktop cockpit skins & VR headsets read cleanly.
const P = new URLSearchParams(location.search), LANG = P.get('lang') === 'th' ? 'th' : 'en';
const FONT = LANG === 'th' ? "'Sarabun','Segoe UI',system-ui,sans-serif" : "'Segoe UI','Inter',system-ui,'Sarabun',sans-serif";
const C = { text: '#F2F7FB', dim: '#94AEC2', faint: '#5F7486', accent: '#5CE1E6', accent2: '#35B9E0', warm: '#FFB454', danger: '#FF6B6B', glass: 'rgba(6,15,26,', line: 'rgba(165,220,245,.18)' };
const TH = {
  PLAY: 'เริ่มเกม', 'SELECT SHIP': 'เลือกยาน', LOADING: 'กำลังโหลด…', BEST: 'สถิติสูงสุด',
  PAUSED: 'หยุดพัก', RESUME: 'เล่นต่อ', 'MAIN MENU': 'เลือกยานใหม่',
  'SOUND ON': 'เสียง: เปิด', 'SOUND OFF': 'เสียง: ปิด', COCKPIT: 'ห้องควบคุม',
  'COCKPIT ON': 'กรอบยาน: เปิด', 'COCKPIT OFF': 'กรอบยาน: ปิด',
  LAUNCH: 'ออกปฏิบัติการ', BACK: 'กลับ', 'YOUR SHIP': 'ยานปัจจุบัน', HANGAR: 'โรงเก็บยาน',
  'PLAY AGAIN': 'เล่นอีกครั้ง', MENU: 'เปลี่ยนยาน', 'NEW BEST': 'สถิติใหม่', AUDIO: 'ตั้งค่าเสียง'
};
export const T = s => (LANG === 'th' && TH[s]) || s;

function txt(c, s, x, y, size, color, weight = 600, align = 'left', ls = 0) {
  c.font = weight + ' ' + size + 'px ' + FONT; c.fillStyle = color; c.textAlign = align;
  try { c.letterSpacing = ls + 'px'; } catch { }
  c.fillText(s, x, y); try { c.letterSpacing = '0px'; } catch { }
}
function panel(c, alpha = .82, box = { x: 170, y: 108, w: 1100, h: 584 }) {
  const a0 = Math.min(.92, alpha * .76), a1 = Math.min(.95, a0 + .1);
  const g = c.createLinearGradient(0, box.y, 0, box.y + box.h);
  g.addColorStop(0, C.glass + a0 + ')'); g.addColorStop(1, 'rgba(3,9,17,' + a1 + ')');
  c.fillStyle = g; c.beginPath(); c.roundRect(box.x, box.y, box.w, box.h, 24); c.fill();
  c.strokeStyle = C.line; c.lineWidth = 1.5; c.stroke();
  const a = c.createLinearGradient(box.x + 80, 0, box.x + box.w - 80, 0);
  a.addColorStop(0, 'rgba(92,225,230,0)'); a.addColorStop(.5, 'rgba(92,225,230,.85)'); a.addColorStop(1, 'rgba(92,225,230,0)');
  c.fillStyle = a; c.fillRect(box.x + 80, box.y, box.w - 160, 2);
}
function draw(c, b, hot) {
  const r = b.r || 16; c.save();
  if (b.kind === 'primary') {
    const g = c.createLinearGradient(b.x, b.y, b.x, b.y + b.h); g.addColorStop(0, hot ? '#AEFFFC' : C.accent); g.addColorStop(1, hot ? '#5CD9F0' : C.accent2);
    c.shadowColor = 'rgba(92,225,230,' + (hot ? .65 : .3) + ')'; c.shadowBlur = hot ? 26 : 14; c.fillStyle = g; c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, r); c.fill(); c.shadowBlur = 0;
    if (b.label) txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + b.h * .14, Math.min(38, Math.round(b.h * .44)), '#04202A', 800, 'center', 3);
  } else if (b.kind === 'card') {
    c.fillStyle = b.on ? 'rgba(92,225,230,.18)' : hot ? 'rgba(255,255,255,.11)' : 'rgba(8,20,34,.58)';
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, r); c.fill();
    c.strokeStyle = b.on ? (b.color || C.accent) : hot ? 'rgba(255,255,255,.35)' : C.line; c.lineWidth = b.on ? 2.5 : 1.5; c.stroke();
  } else {
    c.fillStyle = hot ? 'rgba(255,255,255,.15)' : b.kind === 'ghost' ? 'rgba(8,20,34,.48)' : 'rgba(255,255,255,.08)';
    c.beginPath(); c.roundRect(b.x, b.y, b.w, b.h, r); c.fill();
    c.strokeStyle = hot ? 'rgba(140,235,245,.55)' : C.line; c.lineWidth = 1.5; c.stroke();
    if (b.label) txt(c, b.label, b.x + b.w / 2, b.y + b.h / 2 + b.h * .14, Math.min(26, Math.round(b.h * .4)), hot ? '#FFFFFF' : C.text, 700, 'center', 2);
  }
  c.restore();
}
// Register every button with the game's hit-testing, wipe whatever the game drew, then paint our own screen.
export function screen(c, h, specs, paint, alpha, after, box) {
  for (const b of specs) h.button(b.id, b.x, b.y, b.w, b.h, '', b.fn, false);
  c.clearRect(0, 0, 1440, 900); panel(c, alpha, box); paint();
  for (const b of specs) draw(c, b, h.hover === b.id);
  after?.();
  return true;
}
export const ui = { txt, panel, draw, C, FONT, LANG, T, screen };
globalThis.__sdUI = Object.assign(globalThis.__sdUI || {}, ui, {
  home(c, h) {
    const ready = h.loaded, best = String(h.highScore).padStart(6, '0');
    const specs = [
      { id: 'start', kind: 'primary', x: 500, y: 420, w: 440, h: 82, label: T(ready ? 'PLAY' : 'LOADING'), fn: h.start },
      { id: 'ship', kind: 'secondary', x: 500, y: 520, w: 440, h: 66, label: T('SELECT SHIP') + ' · ' + h.shipName, fn: h.openShip },
      { id: 'skin', kind: 'ghost', x: 220, y: 608, w: 260, h: 54, label: T('COCKPIT') + ' ' + (h.skinIndex + 1) + '/5', fn: h.skinCycle },
      { id: 'audio', kind: 'ghost', x: 960, y: 608, w: 260, h: 54, label: T(h.muted ? 'SOUND OFF' : 'SOUND ON'), fn: h.toggleAudio },
    ];
    return screen(c, h, specs, () => {
      txt(c, 'SOLAR DRIFT', 216, 158, 20, C.dim, 700, 'left', 4);
      if (h.highScore > 0) txt(c, T('BEST') + '  ' + best, 1224, 158, 20, C.warm, 700, 'right', 2);
      c.save(); c.shadowColor = 'rgba(70,200,255,.4)'; c.shadowBlur = 32; txt(c, 'EARTH DEFENSE', 720, 292, 82, C.text, 800, 'center', 5); c.restore();
      txt(c, 'PROTECT THE PLANET', 720, 348, 23, C.accent, 600, 'center', 8);
    }, .82);
  },
  pause(c, h) {
    const specs = [
      { id: 'resume', kind: 'primary', x: 490, y: 262, w: 460, h: 86, label: T('RESUME'), fn: h.resume },
      { id: 'home', kind: 'secondary', x: 490, y: 364, w: 460, h: 68, label: T('MAIN MENU'), fn: h.home },
      { id: 'cockpit', kind: 'ghost', x: 355, y: 454, w: 350, h: 58, label: T(h.cockpitOn ? 'COCKPIT ON' : 'COCKPIT OFF'), fn: h.toggleCockpit },
      { id: 'skin', kind: 'ghost', x: 735, y: 454, w: 350, h: 58, label: T('COCKPIT') + '  ' + (h.skinIndex + 1) + '/5', fn: h.skinCycle },
    ];
    return screen(c, h, specs, () => {
      txt(c, T('PAUSED'), 720, 206, 66, C.text, 800, 'center', 8);
      txt(c, LANG === 'th' ? 'VR: ชี้ + Trigger ยิง  ·  จอยซ้าย/กำมือซ้าย บิน  ·  A สลับปืน  ·  B/Y พักเกม' : 'VR: TRIGGER FIRE  ·  LEFT STICK / LEFT GRIP FLY  ·  A WEAPON  ·  B/Y PAUSE', 720, 560, 17, C.dim, 600, 'center', 2);
    }, .88, null, { x: 300, y: 118, w: 840, h: 476 });
  },
  difficulty(c, h) {
    const names = LANG === 'th' ? ['ง่าย · ชมวิว', 'ปกติ · สมดุล', 'ยาก · ท้าทาย'] : ['EASY', 'NORMAL', 'HARD'];
    const subs = LANG === 'th' ? ['ศัตรูช้าลง · เหมาะเริ่มเล่น', 'ความเร็วมาตรฐานอาร์เคด', 'ฝูงศัตรูไวและเกราะหนา'] : ['RELAXED PACE', 'BALANCED ARCADE', 'INTENSE ASSAULT'];
    const cols = ['#7DF0B8', '#5CE1E6', '#FF9A5C'];
    const specs = [0, 1, 2].map(j => ({
      id: 'difficulty-' + j, kind: 'card', on: j === (h.difficulty ?? 1), color: cols[j],
      x: 245 + j * 325, y: 292, w: 300, h: 164, fn: () => h.pick(j), idx: j
    }));
    specs.push({ id: 'back', kind: 'ghost', x: 560, y: 514, w: 320, h: 60, label: T('BACK'), fn: h.back });
    return screen(c, h, specs, () => {
      txt(c, LANG === 'th' ? 'เลือกระดับความท้าทาย' : 'SELECT MISSION INTENSITY', 720, 224, 42, C.text, 800, 'center', 4);
    }, .86, () => {
      for (const b of specs) if (b.idx != null) {
        txt(c, names[b.idx], b.x + b.w / 2, b.y + 82, 32, b.on ? '#FFFFFF' : cols[b.idx], 800, 'center', 3);
        txt(c, subs[b.idx], b.x + b.w / 2, b.y + 122, 16, C.dim, 600, 'center', 2);
      }
    }, { x: 190, y: 140, w: 1060, h: 472 });
  },
  audio(c, h) {
    const bgmPct = Math.round(h.bgmVolume * 100) + '%', sfxPct = Math.round(h.sfxVolume * 100) + '%';
    const list = h.tracks.slice(h.page * 4, h.page * 4 + 4);
    const specs = [
      { id: 'auto', kind: h.choice === 'auto' ? 'card' : 'ghost', on: h.choice === 'auto', x: 240, y: 210, w: 460, h: 52, r: 12, label: '', fn: () => h.select('auto') },
      { id: 'mute', kind: h.muted ? 'card' : 'ghost', on: h.muted, color: C.danger, x: 740, y: 210, w: 460, h: 52, r: 12, label: '', fn: h.toggleMute },
      ...list.map((t, i) => ({
        id: 'music-' + t.id, kind: h.choice === t.id ? 'card' : 'ghost', on: h.choice === t.id,
        x: 240 + (i % 2) * 500, y: 280 + Math.floor(i / 2) * 64, w: 460, h: 52, r: 12,
        track: t, fn: () => { if (t.available) h.select(t.id); }
      })),
      { id: 'prev', kind: 'ghost', x: 240, y: 414, w: 150, h: 44, r: 10, label: '‹ PREV', fn: () => h.setPage(Math.max(0, h.page - 1)) },
      { id: 'next', kind: 'ghost', x: 1050, y: 414, w: 150, h: 44, r: 10, label: 'NEXT ›', fn: () => h.setPage(Math.min(Math.max(0, Math.ceil(h.tracks.length / 4) - 1), h.page + 1)) },
      { id: 'bgm-minus', kind: 'ghost', x: 240, y: 482, w: 68, h: 52, r: 12, label: '−', fn: () => h.adjust('bgm', -.1) },
      { id: 'bgm-plus', kind: 'ghost', x: 632, y: 482, w: 68, h: 52, r: 12, label: '+', fn: () => h.adjust('bgm', .1) },
      { id: 'sfx-minus', kind: 'ghost', x: 740, y: 482, w: 68, h: 52, r: 12, label: '−', fn: () => h.adjust('sfx', -.1) },
      { id: 'sfx-plus', kind: 'ghost', x: 1132, y: 482, w: 68, h: 52, r: 12, label: '+', fn: () => h.adjust('sfx', .1) },
      { id: 'audio-back', kind: 'primary', x: 540, y: 564, w: 360, h: 64, label: T('BACK'), fn: h.back },
    ];
    return screen(c, h, specs, () => {
      txt(c, T('AUDIO'), 720, 178, 36, C.text, 800, 'center', 5);
      txt(c, 'PAGE ' + (h.page + 1) + '/' + Math.max(1, Math.ceil(h.tracks.length / 4)), 720, 443, 17, C.dim, 600, 'center', 2);
      txt(c, 'MUSIC  ' + bgmPct, 470, 516, 22, C.text, 700, 'center', 2);
      txt(c, 'SFX  ' + sfxPct, 970, 516, 22, C.text, 700, 'center', 2);
    }, .90, () => {
      txt(c, 'AUTO SOUNDTRACK', 470, 243, 20, h.choice === 'auto' ? C.accent : C.text, 700, 'center', 2);
      txt(c, T(h.muted ? 'SOUND OFF' : 'SOUND ON'), 970, 243, 20, h.muted ? C.danger : C.text, 700, 'center', 2);
      for (const b of specs) if (b.track) {
        const title = b.track.title.length > 26 ? b.track.title.slice(0, 25) + '…' : b.track.title;
        txt(c, title, b.x + b.w / 2, b.y + 33, 19, b.on ? '#FFFFFF' : (b.track.available ? C.dim : C.faint), 700, 'center', 1);
      }
    }, { x: 190, y: 120, w: 1060, h: 534 });
  },
});

// ---------- translate the game's leftover Thai messages ----------
const EXACT = {
  'เตือนภัย · ยานแม่เข้ามาแล้ว': 'WARNING · MOTHERSHIP INBOUND', 'เตือนภัย · ยานแม่กำลังมา': 'WARNING · MOTHERSHIP INBOUND', 'ยานแม่กำลังมา': 'MOTHERSHIP INBOUND',
  'เกราะโลก +25%': 'EARTH SHIELD +25%', 'โดรนผู้ช่วยออนไลน์': 'WINGMAN ONLINE', 'GO! · ยิงยานศัตรู': 'GO! · SHOOT THE ENEMY', 'ดีมาก! บินเก็บพลังงาน': 'NICE! FLY TO THE ENERGY',
  'เกราะโลกลดลง': 'EARTH SHIELD HIT', 'สกัดกระสุนบอส': 'SHOOT DOWN THE BOSS SHOT', 'ซ่อมยาน +35% · เกราะโลก +15%': 'REPAIRED +35% · EARTH SHIELD +15%',
  'ชี้แล้วกด Trigger': 'AIM + TRIGGER TO FIRE', 'คลิกเป้าสีแดง': 'CLICK THE RED TARGET', 'บินเก็บพลังงาน · จอยซ้าย': 'FLY TO THE ENERGY · LEFT STICK', 'บินเก็บพลังงาน · W': 'FLY TO THE ENERGY · W',
  'บินเก็บไอเท็ม': 'FLY TO COLLECT ITEMS', 'คลิกศัตรูเพื่อยิง': 'CLICK ENEMIES TO FIRE', 'หยุดบินเพื่อซ่อมยาน': 'HOLD STILL TO REPAIR', 'บินไปสถานีสีเขียว': 'FLY TO THE GREEN REPAIR STATION',
  'เข้า VR': 'ENTER VR', 'VR ไม่พร้อม': 'VR MODE', 'เปิด VR ไม่สำเร็จ': 'COULD NOT START VR', 'ออก VR': 'EXIT VR', 'เต็มจอ': 'FULLSCREEN',
  'เปิดลิงก์นี้บนเบราว์เซอร์ในแว่น Meta Quest เพื่อเข้าโหมด VR': 'Open this page in Meta Quest Browser to enter VR mode.',
  'ยังไม่พบแว่น VR · เปิดเว็บนี้บน Meta Quest Browser แล้วกดปุ่ม VR อีกครั้ง': 'No VR headset detected · Open in Meta Quest Browser and tap VR MODE.',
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
