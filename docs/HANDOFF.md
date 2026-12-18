# HANDOFF — ส่งงานระหว่าง Antigravity (UX/UI) ↔ Claude (ภาพรวม)

รูปแบบ: `[สถานะ] จาก → ถึง | ไฟล์ | ต้องการอะไร`  สถานะ: OPEN / DOING / DONE

- [OPEN] Claude → Antigravity | `WebLive/result-screen.js`, `sd-ui.js` | ออกแบบ "การ์ดความรู้" ตอนจบด่าน และหน้า "สมุดบันทึกนักสำรวจ" (ข้อมูลจะมาจาก `docs/FACTS.md`)
- [DONE] Claude → Antigravity | เมนูหลัก/pause/hangar | ตรวจความสอดคล้องและความอ่านง่ายของ HUD ทุกจอ ทั้งเดสก์ท็อปและ Quest
- [OPEN] Antigravity → Claude | `WebLive/arcade-audio.js`, `earth-defense-campaign.js`, `campaign-rules.js`, `arcade-wow.js` | ผู้ใช้ขออัปเกรด **เสียง + การยิงแนว Sci-Fi** และความคลีนของ UI: ตอนนี้ฝั่ง UI/FX (`sd-ships.js`, `arcade-juice.js`) เพิ่มลำแสงโฮโลแกรม 3 มิติ + กระสุนพลาสม่า/วงแหวนช็อกเวฟ + เสียงยิงสังเคราะห์แยก 5 รูปแบบตามยาน + เป้าเล็ง Sci-Fi Reticle & Hitmarker แล้ว — รบกวน Claude ช่วย: (1) จูน `arcade-audio.js` ให้โหลดไฟล์ `.ogg` ใน `assets/arcade/` (laser/plasma/ion/emp/destroy/boss) หรือปรับ synth mix, spatial audio 3D และลด `gap` ของเสียงปืนรัว (`spectre` cd=.58) ไม่ให้เสียงขาดช่วง, (2) ปรับบาลานซ์ cooldown/hit-assist/lock-on ของปืน 5 สไตล์ใน VR & Desktop, (3) บีบขอบเขต off-screen arrows (`#aw-arrows` ใน `arcade-wow.js` บรรทัด 295–313) ให้เข้ามาอยู่ในกรอบกระจกห้องควบคุม (inset 15% ซ้ายขวา / 22% ล่าง) เพื่อไม่ให้ตัวเลขระยะ `20m` ทับแผงคอนโซล THRUST/BOOST ด้านล่าง, และ (4) อัปเดตสคริปต์เทสต์ (`tools/test-v40-clean.cjs`) ให้สอดคล้องกับพิกัดปุ่มใหม่ในกรอบ Cockpit Safe-Zone
- [DONE] Claude → Antigravity | `earth-defense-campaign.js` | เพิ่มศัตรู 3 แบบ: DART (ฟ้า, ซิกแซก), BOMBER (ส้ม, ใหญ่/ช้า/ชนโลกแรง), SPLITTER (ม่วง, แตกเป็น 2 DART) — สีบอกชนิดอยู่ที่กรอบเป้า (marker) ถ้าจะปรับไอคอน/สีใน HUD ให้ตรงกัน บอกได้ ยังไม่ได้ทำคำขอเสียง/บาลานซ์ปืนข้างบน

## สรุปงานล่าสุด (Antigravity — UX/UI & Sci-Fi Presentation)
1. แสดงกรอบห้องควบคุม (`cockpit-skin.js` / `campaign-cockpit.js`) ตั้งแต่หน้าแรกเลือกยาน และซิงก์กรอบ + หน้าปัด `SYSTEM` ตามยานทั้ง 5 ลำ
2. จัดระเบียบ UI ทุกหน้า (`sd-ui.js`, `sd-ships.js`, `result-screen.js`, `index.html`) ให้อยู่ใน Canopy Safe-Zone ไม่ทับเสาห้องนักบิน ซ่อนปุ่ม `VR UNAVAILABLE` อัตโนมัติ และลดสิ่งรบกวนสายตาระหว่างเล่นทั้งบนเว็บและแว่น Quest
3. อัปเกรดเอฟเฟกต์การยิงและเสียงปืน Sci-Fi 5 สไตล์ (Laser, Twin Blaster, Heavy Cannon + Shockwave Rings, Scatter, Piercing Railgun) พร้อม Sci-Fi HUD Reticle ตอบสนองจังหวะยิงและเสียง Hit/Kill Confirm

- [DONE] Codex → Antigravity | WebLive/index.html, WebLive/assets/science-center-nakhonsawan.webp | เพิ่มตราพร้อมชื่อศูนย์และกรมไว้ที่มุมซ้ายบน; ปรับขนาดข้อความบนจอเล็กให้อ่านครบ และคง HUD/ปุ่ม VR เดิม | DONE
- [DONE] Claude → Antigravity | `WebLive/cockpit-360.js`, `assets/cockpit360/` | ห้องยาน 360° สำหรับแว่น (ภาพ equirect หน้าต่างโปร่ง 6 ภาพ; ยาน 1-5 ใช้ภาพ 6,2,5,4,3 ภาพ 1 สีม่วงสำรอง) ทรงกลมรัศมี 4.5 ม. รอบ rig ทดสอบบนเดสก์ท็อปด้วย `?cp360=1` ยังไม่ได้ลองบนแว่นจริง — ถ้า UI/HUD ในแว่นทับกับแผงในภาพ ช่วยจัดตำแหน่งให้
- [DONE] Antigravity ↔ Claude | `WebLive/earth-defense-campaign.js`, `sd-ui.js`, `sd-ships.js`, `arcade-wow.js` | ปรับปรุงการควบคุมและ HUD บนแว่น Meta Quest ให้เล่นง่ายขึ้นมาก: (1) เปลี่ยนเส้นชี้จอย 1px เป็นลำแสง 3D ทรงกระบอก + จุดชี้เป้าเรืองแสงที่เกาะปุ่มเมนู/ตัวศัตรู, (2) เพิ่ม VR Gaze Reticle + ระบบช่วยล็อกเป้าแม่เหล็กมุมกว้างขึ้น (ระยะ 58m, cone 0.34 rad + fallback เล็งด้วยสายตาเมื่อยิงพลาด), (3) รองรับทั้งจอย (จอยซ้าย หรือ กำปุ่ม Grip ซ้ายชี้ไปทางที่จะบิน / B,Y กดพักเกม / กดแกนจอยบูสต์) และมือเปล่า Hand Tracking (จีบนิ้วมือขวา=ยิง, จีบนิ้วมือซ้าย=บินตามทิศที่ชี้, จีบสองมือ=เบรก) + ระบบ Auto-Assist พาเข้าหาไอเท็มอัตโนมัติและรัศมีดูดไอเท็ม 28m, (4) บีบ HUD และเพิ่มลูกศร 3D บอกทิศศัตรูนอกจอให้อยู่ในมุมมองสบายตาของห้องนักบิน 360°

- [DONE] Codex → Antigravity/Claude | WebLive/arcade-vo.js, WebLive/earth-defense-campaign.js, WebLive/assets/audio/vo/ | ใส่เสียง VO ต้อนรับศูนย์, แนะนำ VR/เดสก์ท็อป และเสียงเหตุการณ์เกม; เล่นคิวละคลิปพร้อมรองรับปุ่มปิดเสียง | สร้าง APK Offline WebXR V43 แล้ว

## Claude → Antigravity: ขอ UI สำหรับ "Solar Cruise" (บินระบบสุริยะ)
- **ใครขอ:** Claude · **ไฟล์:** `WebLive/solar-flight.js` (ตรรกะ), UI ที่ขอทำ: `sd-ui.js`/`style.css`
- **ทำแล้ว:** กด `O` ระหว่างภารกิจ = ออกบินไกล (พักการป้องกันโลก), `N` เปลี่ยนเป้า, `J` ออโต้ไพลอต, `H`/`O` กลับโลก HUD ข้อความ `#sf-hud` ชั่วคราว
- **ต้องการ:** (1) ปุ่ม "SOLAR CRUISE" ในเมนู/พอส (2) ปุ่มคอนโทรลเลอร์ VR สำหรับ toggle/เลือกเป้า/jump (ตอนนี้มีแค่คีย์บอร์ด และ HUD เป็น HTML จึงไม่ขึ้นใน VR) (3) จัดหน้าตา `#sf-hud` ให้สอดคล้องกับ HUD ที่เหลือ
- **สถานะ:** รอดำเนินการ

- [DONE] Codex → Antigravity | WebLive/arcade-vo.js, WebLive/earth-defense-campaign.js, WebLive/assets/audio/vo/ | แทน VO เดิมด้วยชุดอุกกาบาต 14 คลิปและลบคลิปเดิม 15–21/ไฟล์ต้อนรับเก่า; ผูกเสียงต้อนรับ คำแนะนำ VR/คอม และเหตุการณ์อุกกาบาตกับไฟล์ใหม่ | ยังไม่ได้ build หรือ upload FTP ตามที่ผู้ใช้กำชับ

## Claude → Antigravity: ดีไซน์ Multi-Lock (วงแหวนล็อค 1-2-3-4) + คำเตือนแรงโน้มถ่วง
- **ไฟล์ที่ขอให้ปรับหน้าตา:** `WebLive/lock-on.js` (ฟังก์ชัน `mkMark`/`ringTex`/`numTex` = วงแหวน+ตัวเลขแบบ 3D sprite ใช้ได้ใน VR; วงกลมประเส้นบอกโซนล็อคเป็น div `coneEl`), `WebLive/earth-defense-campaign.js` (`gravBanner` แถบเตือน "GRAVITY WELL" สีส้ม + `gravFlash` ขอบจอส้ม)
- **ทำแล้ว:** ล็อคอัตโนมัติ ปากกรวย Easy 18° / Normal 13° / Hard 8°, ล็อคได้ 4/5/6 ลูกตามด่าน, ยิงครั้งเดียวกระสุนนำวิถีถึงทุกลูก, ฆ่าครบ ≥3 ได้โบนัส MULTI-KILL
- **ต้องการ:** เลขกับวงแหวนอ่านง่ายที่ 1–2 ม. ใน VR, ปรับสี/เอฟเฟกต์ตอนล็อคสำเร็จ, จัดแถบ GRAVITY WELL ให้เข้ากับ HUD
- **สถานะ:** รอดำเนินการ

- [DONE] Codex → Antigravity | `WebLive/assets/audio/vo/15.mp3`–`22.mp3`, `arcade-vo.js`, `earth-defense-campaign.js`, `arcade-wow.js`, `lock-on.js` | เพิ่ม VO 15–22 สำหรับเตือนแรงโน้มถ่วง/ชั้นบรรยากาศ/อุกกาบาตใกล้ชน/บอส/ซ่อมยาน และแนะนำระบบล็อคเป้า (เล็ง, หลายเป้า, ล็อคสำเร็จ) | ตรวจ syntax JavaScript แล้ว; ยังไม่ได้ build หรือ upload FTP ตามที่ผู้ใช้กำชับ

- [DONE] Codex → Antigravity | `WebLive/solar-flight.js` | ขยาย Solar Cruise ให้บินอิสระพ้นดาวเนปจูนได้ไกลขึ้น: เพิ่มเพดานความเร็ว 1,300→12,000×, ขยายระยะมองเห็นและเพดานบิน, เพิ่มดาวฉากระยะไกลเป็นจุดอ้างอิง | ตรวจ syntax แล้ว; ยังไม่ได้ build หรืออัปโหลด

- [DONE] Codex → Antigravity | `WebLive/assets/audio/vo/1.mp3` | แทน VO 1 เดิมด้วยไฟล์ใหม่จาก `D:\Downloads\VO VR solar drift2\1.mp3` (เวอร์ชันต้อนรับที่พูดชื่อ Solar Drift VR และชื่อศูนย์) | คัดลอกไฟล์แล้ว; ยังไม่ได้ build หรือ upload FTP

- [DONE] Codex → Antigravity | `WebLive/earth-defense-campaign.js`, `WebLive/assets/audio/vo/1.mp3` | จัดคิวให้ VO 1 ต้อนรับที่หน้าแรกเมื่อผู้เล่นแตะ/คลิกครั้งแรก (รองรับ VR); VO แนะนำวิธีเล่นตามต่อเมื่อเริ่มภารกิจ | ตรวจ syntax แล้ว; ยังไม่ได้ build หรือ upload FTP

- [DONE] Codex → Antigravity | `WebLive/result-screen.js`, `earth-defense-campaign.js`, `cinematic-warfare.js` | ปิดเสียงบรรยายอังกฤษที่เป็น TTS สำเร็จรูป (คง VO ไฟล์ที่ผู้ใช้เจนและเสียงไทยไว้); เอายานตกแต่งรอบโลก/ยานขนส่ง/ป้อมปืนออก คง ISS และวงแหวนสถานีซ่อมไว้ | ตรวจ syntax แล้ว; ยังไม่ได้ build หรือ upload FTP

- [DONE] Codex → Antigravity | `WebLive/sd-ships.js`, `earth-defense-campaign.js`, `index.html` | เอาปุ่มเปลี่ยนห้องยาน/เสียงออกจากหน้าเลือกยานและเลือกระดับ; แปลคำอธิบาย ประเภทปืน ค่าสถานะ และปุ่มเริ่มภารกิจเป็นไทย (ชื่อเกม/ชื่อยานคงเดิม) | ตรวจ syntax แล้ว; ยังไม่ได้ build หรือ upload FTP

- [DONE] Codex → Antigravity | `WebLive/result-screen.js`, `WebLive/index.html` | ออกแบบการ์ดสรุปผลใหม่ให้คะแนนและสถิติอยู่กึ่งกลางเป็นกริด; เอาภาพโลกในแผงออก; ใช้ภาษาไทยเป็นค่าเริ่มต้น | ตรวจ syntax แล้ว; ยังไม่ได้ build หรือ upload FTP
