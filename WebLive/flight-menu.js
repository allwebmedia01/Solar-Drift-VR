const thai = new URLSearchParams(location.search).get('lang') !== 'en';
const t = (th, en) => thai ? th : en;
export const levels = [t('ง่าย','Easy'), t('ปกติ','Normal'), t('ยาก','Hard')];

export function drawFlightMenu(c, {text, rr, button, ships, index, skin, pick, next,
  difficulty, setDifficulty, back, ready, launch, muted, audio}) {
  const ship = ships[index];
  c.clearRect(0,0,1440,900);
  c.textAlign = 'center';
  if (skin.image) c.drawImage(skin.image,0,0,1440,900);
  rr(c,345,56,750,104,'#041321ed',32);
  text(c,difficulty ? t('เลือกระดับความยาก','Select difficulty') : t('เลือกยาน','Select ship'),720,127,52,'#cefff8',800);
  button('audio',1130,64,240,86,muted?t('เปิดเสียง','Sound on'):t('ปิดเสียง','Sound off'),audio);
  rr(c,240,242,960,210,'#03121de6',32);
  text(c,ship.name,720,330,72,'#fff',900);
  const info = difficulty
    ? [t('ศัตรูช้าลง มีเวลาเล็งมากขึ้น','Slower enemies, more time to aim'),t('ความเร็วและจังหวะมาตรฐาน','Standard speed and timing'),t('ศัตรูเร็วขึ้น บุกถี่ขึ้น','Faster enemies, shorter intervals')][difficulty-1]
    : (thai ? ship.descTh : ship.desc) || ship.role;
  text(c,info,720,402,34,'#a5f4ef');
  if (!difficulty) {
    ships.forEach((s,i)=>button('ship-'+i,720-ships.length*136+i*272,515,256,102,s.name,()=>pick(i),i===index));
    button('confirm',420,678,600,110,t('เลือกยานนี้','Confirm ship'),next,true);
  } else {
    levels.forEach((label,i)=>button('level-'+i,180+i*365,515,350,102,label,()=>setDifficulty(i+1),difficulty===i+1));
    button('back',270,678,340,110,t('เปลี่ยนยาน','Back'),back);
    button('start',640,678,530,110,ready?t('เริ่มเล่น','Start'):t('กำลังโหลด…','Loading…'),()=>ready&&launch(),ready);
  }
  if (!skin.image) {
    rr(c,390,810,660,66,'#041321ed');
    text(c,skin.error?t('โหลดภาพไม่ได้','Preview unavailable'):t('กำลังโหลดภาพ…','Loading preview…'),720,854,30);
  }
}
