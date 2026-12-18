# FACTS — ฐานข้อมูลความรู้ Solar Drift VR

ใช้ร่วมกัน: Claude (เนื้อหา/กลไก) และ Antigravity (การ์ดความรู้, สมุดบันทึกนักสำรวจ)

**รูปแบบแต่ละข้อ:** `id` · คำบนจอ (≤3 คำ) TH/EN · ประโยคพูด 1 ประโยค TH/EN · **Hook** (ผูกกับกลไกเกมอย่างไร) · แหล่งอ้างอิง
ข้อ 1–7 ตรงกับ `FACTS` ใน `WebLive/result-screen.js` (id เดียวกัน) ข้อ 8 เป็นต้นไปเป็นข้อใหม่ที่ยังไม่ถูกใส่ในโค้ด

**แหล่งอ้างอิงหลัก (ตัวย่อ):**
- **NASA-PFS** = NASA Planetary Fact Sheet, https://nssdc.gsfc.nasa.gov/planetary/factsheet/
- **NASA-SSE** = NASA Solar System Exploration, https://science.nasa.gov/solar-system/
- **ESA** = European Space Agency, https://www.esa.int
- **IAU** = International Astronomical Union, https://www.iau.org

> ตัวเลขทั้งหมดปัดให้จำง่าย ควรตรวจซ้ำกับแหล่งก่อนเผยแพร่จริง (บางค่า เช่น จำนวนดวงจันทร์ เปลี่ยนตามการค้นพบใหม่ จึงเขียนเป็น "มากกว่า")
> เกมย่อสเกลระยะทางและขนาด ต้องบอกผู้เล่นเมื่อแสดงภาพที่ไม่ตรงสเกลจริง

---

## A. โลกและระบบป้องกัน (ใช้ในด่านปกป้องโลก)

| # | id | จอ TH / EN | ประโยคพูด TH / EN | Hook เกม | แหล่ง |
|---|---|---|---|---|---|
| 1 | `magnet` | โล่แม่เหล็ก / MAGNETOSPHERE | สนามแม่เหล็กโลกกันลมสุริยะให้เรา / Earth's magnetic field shields us from the solar wind. | โล่พลังงานของโลกในเกม: ศัตรูประเภท "อนุภาคสุริยะ" ถูกเบี่ยงเมื่อโล่เต็ม | NASA-SSE |
| 2 | `debris` | ขยะอวกาศ / SPACE DEBRIS | ขยะอวกาศชิ้นเล็กๆ ก็เร็วและอันตราย / Even tiny space junk travels fast enough to be dangerous. | เศษเล็กความเร็วสูง ต้องยิงให้แตกก่อนชน (ความเร็วโคจรต่ำราว 7–8 กม./วินาที) | NASA Orbital Debris Program Office |
| 3 | `ring` | วงแหวนน้ำแข็ง / SATURN'S RINGS | วงแหวนดาวเสาร์คือก้อนน้ำแข็งมากมาย / Saturn's rings are made of countless chunks of ice. | ด่านเสาร์: ฝ่าวงแหวนที่เป็นก้อนน้ำแข็งลอยตัว หลบ/ยิงได้ | NASA-SSE |
| 4 | `tide` | แรงดึงดูด / GRAVITY | ดวงจันทร์ดึงน้ำทะเลให้ขึ้นลง / The Moon's gravity pulls the oceans into tides. | ด่านดวงจันทร์: แรงดึงทำให้วัตถุ/กระสุนเบี่ยงเข้าหาดวงจันทร์ | NASA-SSE |
| 5 | `meteor` | ดาวตก / SHOOTING STARS | บรรยากาศเผาอุกกาบาตเกือบทั้งหมดทิ้ง / The atmosphere burns up almost every meteor. | อุกกาบาตเล็กสลายเองเมื่อเข้าใกล้โลก แต่ก้อนใหญ่ต้องยิง | NASA-SSE |
| 6 | `flare` | เปลวสุริยะ / SOLAR FLARES | พายุสุริยะทำให้เกิดแสงออโรรา / Solar storms create the aurora. | เหตุการณ์สุ่ม "พายุสุริยะ": ศัตรูเร็วขึ้น แต่ออโรราให้โบนัสคะแนน | NASA-SSE |
| 7 | `station` | สถานีอวกาศ / SPACE STATION | สถานีอวกาศโคจรรอบโลกราวสิบหกรอบต่อวัน / The ISS circles Earth about sixteen times a day. | พันธมิตรที่ต้องปกป้อง วนรอบโลกเป็นวงจรให้จังหวะเล่น | NASA-SSE, ESA |
| 8 | `tilt-earth` | โลกเอียง / EARTH'S TILT | โลกเอียง 23 องศา จึงมีฤดูกาล / Earth's 23-degree tilt gives us seasons. | ด่านเลือกเวลา: ทิศแสงอาทิตย์เปลี่ยนตามฤดู ส่งผลมุมเกิดของศัตรู | NASA-PFS |
| 9 | `ocean` | โลกสีน้ำเงิน / BLUE PLANET | น้ำปกคลุมโลกราวเจ็ดสิบเปอร์เซ็นต์ / Water covers about 70 percent of Earth. | การ์ดสะสมตอนจบด่านแรก (จังหวะชนะ ให้ภาพสวย) | NASA-SSE |
| 10 | `vacuum` | อวกาศเงียบ / SILENT SPACE | ในสุญญากาศไม่มีเสียงเดินทาง / Sound can't travel through a vacuum. | โหมดคัตซีนภาพยนตร์: ปิดเสียงเมื่อออกนอกบรรยากาศ เปิดเฉพาะเสียงภายในยาน (อธิบายว่าเสียงในเกมคือเสียงในห้องนักบิน) | NASA-SSE |

## B. ดวงอาทิตย์และดาวเคราะห์วงใน

| # | id | จอ TH / EN | ประโยคพูด TH / EN | Hook เกม | แหล่ง |
|---|---|---|---|---|---|
| 11 | `sun-mass` | ราชาระบบสุริยะ / THE SUN | ดวงอาทิตย์มีมวลเกือบทั้งหมดของระบบสุริยะ / The Sun holds almost all the mass of the solar system. | บอสด่านสุดท้าย แรงดึงดูดสูงสุด ดึงกระสุน/ยานเข้าหา | NASA-SSE |
| 12 | `sunlight` | แสงใช้เวลา 8 นาที / 8 MINUTES | แสงจากดวงอาทิตย์ใช้เวลาราวแปดนาทีมาถึงโลก / Sunlight takes about eight minutes to reach Earth. | หน่วงเวลา: คำเตือนพายุสุริยะมาถึงก่อนอนุภาค ให้เวลาตั้งรับ | NASA-SSE |
| 13 | `mercury-temp` | ร้อนสุดเย็นสุด / HOT AND COLD | ดาวพุธกลางวันร้อนจัด กลางคืนเย็นจัด เพราะแทบไม่มีบรรยากาศ / Mercury swings from scorching to freezing because it has almost no atmosphere. | ด่านดาวพุธ: ฝั่งกลางวันทำให้ยานร้อนเกิน ต้องสลับไปฝั่งมืดเพื่อระบายความร้อน | NASA-PFS |
| 14 | `mercury-year` | ปีสั้นที่สุด / SHORTEST YEAR | ดาวพุธโคจรรอบดวงอาทิตย์ครบหนึ่งรอบใน 88 วัน / Mercury orbits the Sun in just 88 days. | ศัตรูดาวพุธเคลื่อนที่เร็วที่สุดในกลุ่มดาวเคราะห์ | NASA-PFS |
| 15 | `venus-hot` | เรือนกระจก / GREENHOUSE | ดาวศุกร์ร้อนกว่าดาวพุธ เพราะบรรยากาศกักความร้อนไว้ / Venus is hotter than Mercury because its thick air traps heat. | ด่านศุกร์: เมฆหนาลดทัศนวิสัย/เรดาร์ ความร้อนสะสมต่อเนื่อง ต้องใช้โล่ระบายความร้อน | NASA-PFS |
| 16 | `venus-spin` | หมุนย้อนทิศ / BACKWARD SPIN | ดาวศุกร์หมุนย้อนทิศ และวันยาวกว่าปี / Venus spins backward, and its day is longer than its year. | ศัตรูดาวศุกร์เคลื่อนวนทวนทิศ ต่างจากดาวดวงอื่น | NASA-PFS |
| 17 | `moon-away` | จันทร์กำลังถอย / DRIFTING MOON | ดวงจันทร์ค่อยๆ ห่างโลกปีละไม่กี่เซนติเมตร / The Moon drifts away from Earth a few centimeters each year. | ข้อความลับในสมุดบันทึก (ปลดล็อกหลังผ่านด่านดวงจันทร์) | NASA-SSE |
| 18 | `eclipse` | สุริยุปราคา / ECLIPSE | ดวงอาทิตย์กว้างกว่าดวงจันทร์ราวสี่ร้อยเท่า แต่ก็ไกลกว่าราวสี่ร้อยเท่า จึงบังพอดี / The Sun is about 400 times wider than the Moon and about 400 times farther away, so they look the same size. | ฉากพิเศษ: เมื่อเรียงแนวสามดวง ดวงจันทร์บังดวงอาทิตย์ ปิดลำแสงบอส ให้โอกาสโจมตีจุดอ่อน | NASA-SSE |

## C. ดาวอังคาร แถบดาวเคราะห์น้อย และดาวเคราะห์ยักษ์

| # | id | จอ TH / EN | ประโยคพูด TH / EN | Hook เกม | แหล่ง |
|---|---|---|---|---|---|
| 19 | `mars-red` | สนิมสีแดง / RUSTY RED | ดาวอังคารเป็นสีแดงเพราะเหล็กในพื้นดินเป็นสนิม / Mars is red because iron in its soil has rusted. | สกินยาน "Rust Red" ปลดล็อกจากด่านอังคาร | NASA-SSE |
| 20 | `olympus` | ภูเขาสูงสุด / OLYMPUS MONS | ภูเขาไฟโอลิมปัสบนดาวอังคารสูงราวยี่สิบสองกิโลเมตร สูงกว่าเอเวอเรสต์สองเท่าครึ่ง / Olympus Mons on Mars is about 22 kilometers high, roughly two and a half times Everest. | ฉากบอสภูเขาไฟ: ต้องบินเหนือยอดเพื่อหลบ | NASA-SSE |
| 21 | `mars-water` | ร่องรอยน้ำ / ANCIENT WATER | ดาวอังคารเคยมีน้ำไหลบนผิว เหลือหลักฐานให้ยานสำรวจพบ / Mars once had flowing water, and rovers have found the evidence. | ไอเท็มสแกนเก็บตัวอย่างในด่าน เพิ่มเป็นหลักฐานในสมุดบันทึก | NASA-SSE |
| 22 | `belt` | แถบเบาบาง / SPARSE BELT | แถบดาวเคราะห์น้อยกว้างใหญ่ แต่วัตถุอยู่ห่างกันมาก / The asteroid belt is vast, but its rocks are far apart. | แถบดาวเคราะห์น้อยในภาพยนตร์แน่นกว่าความจริงมาก ในเกมทำให้เบาบางตามจริง | NASA-SSE |
| 23 | `ceres` | ดาวเคราะห์แคระ / DWARF PLANET | ซีรีสคือวัตถุใหญ่สุดในแถบดาวเคราะห์น้อย / Ceres is the largest object in the asteroid belt. | บอสกลางด่านแถบดาวเคราะห์น้อย | NASA-SSE, IAU |
| 24 | `jupiter-big` | ยักษ์ใหญ่ / GIANT | ดาวพฤหัสบดีมีมวลมากกว่าดาวเคราะห์ดวงอื่นรวมกันสองเท่าครึ่ง / Jupiter has about two and a half times the mass of all other planets combined. | แรงดึงดูดสูง: กระสุนและยานเบี่ยงเข้าหา ใช้ "slingshot" เพื่อเร่งความเร็ว | NASA-PFS |
| 25 | `red-spot` | พายุแดงใหญ่ / GREAT RED SPOT | จุดแดงใหญ่คือพายุที่หมุนมานานกว่าสามร้อยปี / The Great Red Spot is a storm that has raged for more than 300 years. | ด่านพฤหัส: พายุหมุนเป็นสิ่งกีดขวางเคลื่อนที่ | NASA-SSE |
| 26 | `io` | ภูเขาไฟมากสุด / VOLCANO MOON | ไอโอคือดวงจันทร์ที่มีภูเขาไฟปะทุมากที่สุดในระบบสุริยะ / Io is the most volcanically active body in the solar system. | ดวงจันทร์โบนัสไอโอ: พ่นลาวาเป็นจังหวะ | NASA-SSE |
| 27 | `europa` | มหาสมุทรใต้น้ำแข็ง / HIDDEN OCEAN | ยูโรปามีมหาสมุทรซ่อนอยู่ใต้เปลือกน้ำแข็ง / Europa hides an ocean beneath its ice shell. | ปลดล็อกด่านลับใต้น้ำแข็ง (รางวัลสำหรับผู้ที่เก็บข้อมูลครบ) | NASA-SSE |
| 28 | `saturn-float` | ลอยน้ำได้ / FLOATS ON WATER | ดาวเสาร์เบากว่าน้ำ ถ้ามีอ่างใหญ่พอก็ลอยได้ / Saturn is less dense than water and would float in a big enough bathtub. | การ์ดสนุกๆ ตอนจบด่านเสาร์ (ใช้เรียกความอยากรู้) | NASA-PFS |
| 29 | `titan` | ดวงจันทร์ฝนมีเทน / TITAN | ไททันมีทะเลสาบมีเทนเหลว และบรรยากาศหนา / Titan has lakes of liquid methane and a thick atmosphere. | ดวงจันทร์โบนัสไททัน: ฉากหมอกส้ม | NASA-SSE |

## D. ดาวเคราะห์วงนอกและขอบระบบ

| # | id | จอ TH / EN | ประโยคพูด TH / EN | Hook เกม | แหล่ง |
|---|---|---|---|---|---|
| 30 | `uranus-tilt` | ดาวนอนตะแคง / SIDEWAYS PLANET | ดาวยูเรนัสหมุนตะแคง เอียงเกือบเก้าสิบองศา / Uranus spins on its side, tilted nearly 90 degrees. | ด่านยูเรนัส: ทิศ "ขึ้น-ลง" กลับด้านสำหรับศัตรูที่มาจากขั้ว | NASA-PFS |
| 31 | `uranus-cold` | หนาวสุดขั้ว / COLDEST ATMOSPHERE | ยูเรนัสมีบรรยากาศเย็นที่สุดในบรรดาดาวเคราะห์ / Uranus has the coldest atmosphere of any planet. | ศัตรูยูเรนัสเป็นน้ำแข็ง ยิงช้าแต่เกราะหนา | NASA-PFS |
| 32 | `neptune-wind` | ลมเร็วเหนือเสียง / SUPERSONIC WINDS | ลมบนดาวเนปจูนแรงเกินความเร็วเสียง / Winds on Neptune blow faster than the speed of sound. | ด่านเนปจูน: กระแสลมเลี้ยวกระสุนและยาน ต้องเล็งชดเชย | NASA-PFS |
| 33 | `neptune-math` | พบด้วยคณิตศาสตร์ / FOUND BY MATH | เนปจูนถูกทำนายด้วยการคำนวณก่อนจะมองเห็นผ่านกล้อง / Neptune was predicted by math before anyone saw it. | การ์ดสะสม "นักคำนวณ" ปลดล็อกโหมดเล็งช่วยเมื่อถึงสามดาว | NASA-SSE |
| 34 | `pluto` | พลูโต / PLUTO | พลูโตถูกจัดเป็นดาวเคราะห์แคระในปี 2006 / Pluto was reclassified as a dwarf planet in 2006. | ด่านลับสุดท้าย "ขอบระบบ" | NASA-SSE, IAU |
| 35 | `voyager` | ยานที่ไกลที่สุด / VOYAGER 1 | ยานวอยเอเจอร์หนึ่งออกนอกเขตลมสุริยะแล้วตั้งแต่ปี 2012 / Voyager 1 entered interstellar space in 2012. | เมื่อเก็บความรู้ครบ ยาน Voyager ปรากฏเป็นเอฟเฟกต์ข้ามฉาก | NASA-SSE |
| 36 | `comet-tail` | หางชี้หนีดวงอาทิตย์ / TAIL AWAY | หางดาวหางชี้ออกจากดวงอาทิตย์เสมอ / A comet's tail always points away from the Sun. | ศัตรูหางดาวหาง: เล็งไปด้านหน้าหาง (ทิศตรงข้ามดวงอาทิตย์) จะได้จุดอ่อน | NASA-SSE |

---

## ข้อมูลคงที่ที่ใช้อ้างอิงเวลาออกแบบ (NASA-PFS)

| วัตถุ | ปีโคจร (วันโลก) | ความเอียงแกน | หมายเหตุ |
|---|---|---|---|
| ดาวพุธ | 88 | ~0° | แทบไม่มีบรรยากาศ |
| ดาวศุกร์ | 225 | 177° (ย้อนทิศ) | ผิวร้อนราว 465 °C |
| โลก | 365 | 23.4° | |
| ดาวอังคาร | 687 | 25° | แรงโน้มถ่วง ~38% ของโลก |
| ดาวพฤหัสบดี | ~11.9 ปี | 3° | |
| ดาวเสาร์ | ~29.5 ปี | 27° | |
| ดาวยูเรนัส | ~84 ปี | 98° | |
| ดาวเนปจูน | ~165 ปี | 28° | |

## ขั้นต่อไป

1. ตรวจตัวเลขซ้ำกับแหล่งอ้างอิงก่อนเผยแพร่จริง
2. ผูกข้อเท็จจริงเข้ากับด่าน/ศัตรู (คอลัมน์ Hook) แล้วเสนอเป็นแผนใน `docs/HANDOFF.md`
3. Antigravity ออกแบบการ์ดความรู้ตามฟิลด์ id / cap / say

## ภาคผนวก — อุกกาบาตในเกม (ตรวจสอบกับแหล่งอ้างอิงก่อนเผยแพร่)

| ในเกม | อิงความจริง | หมายเหตุสเกล/ศิลป์ |
|---|---|---|
| CHONDRITE (หินสีดำ รอยแตกส้ม) | อุกกาบาตหินชนิด chondrite เป็นส่วนใหญ่ของที่ตกลงสู่พื้น (ประมาณ 86%) | รอยแตกเรืองแสงเป็นศิลป์ |
| IRON-NICKEL (เทา-เขียวฟ้า) | อุกกาบาตเหล็กพบน้อย (ประมาณ 5%) เนื้อโลหะเหล็ก-นิกเกิล | |
| ASTEROID (บอส) | เศษชิ้นส่วนดาวเคราะห์น้อยขนาดใหญ่ | ขนาดย่อสเกล |
| หางไฟ จางไกลโลก สว่างเมื่อใกล้โลก | อุกกาบาตเข้าชั้นบรรยากาศความเร็วราว 11–72 กม./วินาที จึงร้อนจัดและเรืองแสงที่ความสูงราว 80–120 กม. ในอวกาศที่ไร้อากาศไม่มีเปลวไฟ | หางตอนไกลโลกคือฝุ่น/ไอสาร จึงทำให้จางและสว่างขึ้นเมื่อเข้าใกล้ |
| เวลาถึงโลก (วินาที) | — | ระยะทาง/ความเร็วในเกมเป็นหน่วยสมมติ ไม่ใช่กิโลเมตรจริง |
| ขนาดใหญ่ขึ้นตามด่าน | ก้อนใหญ่ที่ชนพื้นพบน้อยกว่าก้อนเล็กมาก | ในเกมสลับให้ใหญ่ขึ้นเพื่อความท้าทาย |
