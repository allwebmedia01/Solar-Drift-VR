using System;
using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    public sealed class ScienceWorkbench {
        readonly Transform head;readonly ExhibitionSuite exhibit;
        GameObject root,model;TextMesh info;readonly List<TextMesh> buttons=new();readonly List<Material> mats=new();readonly List<Transform> bodies=new();readonly List<LineRenderer> lines=new();
        Vector3 anchorPosition;Quaternion anchorRotation;int topic=-1,setting=1,menuPage,hover=-1,seen;Vector2 orbitP,orbitV;float orbitAccumulator;float time,dwell;bool locked;
        static readonly string[] Topics={"แรงโน้มถ่วง","สร้างดาวเคราะห์","วงโคจร","เขตเอื้อต่อชีวิต","ปรับสภาพดาว","ข้างขึ้นข้างแรม","แรงไทดัล","สนามแม่เหล็ก","ออโรรา","ลมสุริยะ","สเปกตรัม","ดอปเพลอร์","กาแล็กซีชนกัน","จักรวาลขยายตัว","มาตราส่วนจักรวาล"};
        static readonly string[][] Choices={
            new[]{"0.5 มวลโลก","1 มวลโลก","2 มวลโลก"},new[]{"ดาวหิน","ดาวแก๊ส","ดาวน้ำแข็ง"},new[]{"0.7 v","1.0 v","1.42 v"},new[]{"0.6 AU","1 AU","1.8 AU"},new[]{"หนาว / เบาบาง","เพิ่มความดัน","เพิ่มความร้อน"},new[]{"จันทร์ดับ","ครึ่งดวง","เต็มดวง"},new[]{"ระยะ 2 เท่า","ระยะเดิม","ระยะครึ่งหนึ่ง"},new[]{"ไม่มีสนาม","สนามอ่อน","สนามแรง"},new[]{"อนุภาคน้อย","ปานกลาง","อนุภาคมาก"},new[]{"300 km/s","500 km/s","800 km/s"},new[]{"ไฮโดรเจน","โซเดียม","ต่อเนื่อง"},new[]{"เข้าหา","หยุดนิ่ง","ถอยห่าง"},new[]{"ก่อนเข้าใกล้","ผ่านใกล้กัน","รวมตัว"},new[]{"เริ่มต้น","ขยาย 1.5 เท่า","ขยาย 2 เท่า"},new[]{"โลก / ดวงอาทิตย์","ระบบสุริยะ","ทางช้างเผือก"}
        };
        public bool IsOpen=>root!=null;
        public ScienceWorkbench(Transform h,ExhibitionSuite e){head=h;exhibit=e;}
        public void Open(){anchorPosition=head.position+head.forward*2.05f;anchorRotation=head.rotation;topic=-1;menuPage=0;Show();}
        public void Close(){Clear();root=null;}
        void Clear(){if(root!=null){root.SetActive(false);UnityEngine.Object.Destroy(root);}foreach(var m in mats)UnityEngine.Object.Destroy(m);mats.Clear();buttons.Clear();bodies.Clear();lines.Clear();hover=-1;dwell=0;locked=false;}
        TextMesh Label(string s,float x,float y,float size){var t=new GameObject("Instrument label").AddComponent<TextMesh>();t.transform.SetParent(root.transform,false);t.transform.localPosition=new Vector3(x,y,0);t.text=s;t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.fontSize=64;t.characterSize=size;t.color=new Color(.78f,.94f,1);MissionDirector.ApplyFont(t);return t;}
        void Button(string s,float x,float y){buttons.Add(Label(s,x,y,.016f));}
        Material Mat(Color c,string texture=null){var m=Visuals.Material(texture==null?null:Resources.Load<Texture2D>("Planets/"+texture),c,true);mats.Add(m);return m;}
        Transform Sphere(Vector3 p,float d,Color c,string tex=null){var g=GameObject.CreatePrimitive(PrimitiveType.Sphere);UnityEngine.Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(model.transform,false);g.transform.localPosition=p;g.transform.localScale=Vector3.one*d;g.GetComponent<Renderer>().sharedMaterial=Mat(c,tex);bodies.Add(g.transform);return g.transform;}
        LineRenderer Line(Color c,int count=2){var g=new GameObject("Graph / field");g.transform.SetParent(model.transform,false);var l=g.AddComponent<LineRenderer>();l.useWorldSpace=false;l.positionCount=count;l.widthMultiplier=.008f;l.sharedMaterial=Mat(c);lines.Add(l);return l;}
        void Orbit(float r,Color c){var l=Line(c,65);for(int i=0;i<65;i++){float a=i*Mathf.PI*2/64;l.SetPosition(i,new Vector3(r*Mathf.Cos(a),r*Mathf.Sin(a),.04f));}}
        static readonly Color Cyan=new(.2f,.85f,1), Gold=new(1,.65f,.2f), White=new(.9f,.95f,1), Red=new(1,.27f,.2f), Gray=new(.23f,.32f,.4f);
        void Show(){
            Clear();root=new GameObject("Science Workbench");root.transform.SetPositionAndRotation(anchorPosition,anchorRotation);PresentationPolish.Panel(root.transform,2.1f,1.6f);
            model=new GameObject("Science model");model.transform.SetParent(root.transform,false);model.transform.localPosition=new Vector3(0,.19f,0);
            Label(topic==-2?"OPERATOR SETTINGS":topic<0?"SOLAR DRIFT | SCIENCE CENTER":Topics[topic],0,.68f,.024f);info=Label("",0,-.17f,.014f);time=0;
            if(topic==-2){Button("เสียง ASTRA",-.48f,.39f);Button("รีเซ็ตอัตโนมัติ",.48f,.39f);Button("Comfort / Standard",-.48f,.16f);Button("ระยะเวลารอบถัดไป",.48f,.16f);Button("บรรยายอัตโนมัติ",-.48f,-.02f);Button("ระดับเสียงดนตรี",.48f,-.02f);Button("กลับเมนู",0,-.61f);info.text=exhibit.Settings.Description;return;}
            if(topic<0){
                int start=menuPage*6,count=Mathf.Min(6,Topics.Length-start);
                for(int i=0;i<count;i++)Button(Topics[start+i],i%2==0?-.48f:.48f,.43f-(i/2)*.17f);
                Button("หน้าก่อน",-.52f,-.32f);Button("หน้าถัดไป",.52f,-.32f);
                Button("Comfort",-.59f,-.47f);Button("Standard",0,-.47f);Button("ถ่ายภาพ*",.59f,-.47f);
                Button("ตั้งค่าเจ้าหน้าที่",-.48f,-.65f);Button("กลับสู่การบิน",.48f,-.65f);info.text="หน้า "+(menuPage+1)+"/3 | "+exhibit.Stats;return;
            }
            for(int i=0;i<3;i++)Button(Choices[topic][i],(i-1)*.62f,-.42f);
            Button("กลับเมนู | ทดลองอย่างน้อย 2 แบบ",0,-.62f);
            BuildModel();
        }
        void BuildModel(){
            foreach(Transform c in model.transform){c.gameObject.SetActive(false);UnityEngine.Object.Destroy(c.gameObject);}foreach(var m in mats)UnityEngine.Object.Destroy(m);mats.Clear();bodies.Clear();lines.Clear();time=0;
            switch(topic){
                case 0: Sphere(Vector3.zero,.40f,White,"earth");Sphere(new Vector3(.36f,.12f,0),.07f,Cyan);break;
                case 1: Sphere(Vector3.zero,.40f,White,new[]{"earth","jupiter","neptune"}[setting]);break;
                case 4: Sphere(Vector3.zero,.40f,Color.Lerp(Cyan,Gold,setting/2f),"mars");break;
                case 2:case 3:Sphere(Vector3.zero,.13f,White,"sun");Orbit(.30f,Gray);Sphere(Vector3.zero,.065f,Cyan,"earth");orbitP=Vector2.right;orbitV=Vector2.up*new[]{.7f,1f,1.42f}[setting];orbitAccumulator=0;break;
                case 5:Sphere(new Vector3(-.49f,0,0),.18f,White,"sun");Sphere(Vector3.zero,.24f,White,"earth");var moon=Sphere(Vector3.zero,.10f,White,"moon");var mm=moon.GetComponent<Renderer>().sharedMaterial;mm.SetFloat("_Emissive",0);mm.SetFloat("_UseLocalLight",1);break;
                case 6:Sphere(Vector3.zero,.25f,White,"earth");Sphere(Vector3.zero,.10f,White,"moon");Orbit(.17f,Cyan);break;
                case 7:case 8:case 9:Sphere(Vector3.zero,.26f,White,"earth");for(int i=0;i<8;i++)Line(i%2==0?Cyan:Gold,40);break;
                case 10:case 11:for(int i=0;i<24;i++){float h=(1-i/23f)*.8f;var l=Line(Color.HSVToRGB(h,.85f,.95f));l.widthMultiplier=.023f;l.SetPosition(0,new Vector3(-.48f+i*.042f,-.10f,0));l.SetPosition(1,new Vector3(-.48f+i*.042f,.13f,0));}for(int i=0;i<4;i++)Line(Color.black);break;
                case 12:case 13:for(int i=0;i<64;i++)Sphere(Vector3.zero,.016f,i%2==0?Cyan:Gold);break;
                case 14:Sphere(new Vector3(-.38f,0,0),.12f,Cyan,"earth");Sphere(new Vector3(.27f,0,0),.45f,Gold,"sun");break;
            }
            Animate(0);
        }
        static Vector2 OrbitAcceleration(Vector2 p){float r=Mathf.Max(.08f,p.magnitude);return -p/(r*r*r);}
        void Animate(float dt){
            if(topic<0)return;time+=dt;float a=time*.6f;
            switch(topic){
                case 0:{float mass=new[]{.5f,1f,2f}[setting];float g=9.81f*mass;float t=time%Mathf.Sqrt(4/g);bodies[1].localPosition=new Vector3(.36f,.20f-.20f*(.5f*g*t*t),0);info.text="รัศมีเท่าโลก | g = "+g.ToString("0.00")+" m/s²\nความเร่งเพิ่มตามมวลเมื่อรัศมีคงที่";break;}
                case 1:bodies[0].Rotate(Vector3.up,dt*10);info.text=new[]{"ดาวหิน: พื้นผิวแข็ง","ดาวแก๊สยักษ์: ไฮโดรเจนและฮีเลียมเป็นหลัก","ดาวน้ำแข็งยักษ์: สารระเหยหนักกว่าในส่วนภายใน"}[setting]+"\nตัวอย่างองค์ประกอบ ไม่ใช่การสร้างดาวด้วยฟิสิกส์";break;
                case 2:{orbitAccumulator+=dt*.65f;const float h=.005f;while(orbitAccumulator>=h){orbitAccumulator-=h;Vector2 acc=OrbitAcceleration(orbitP);orbitV+=acc*(h*.5f);orbitP+=orbitV*h;orbitV+=OrbitAcceleration(orbitP)*(h*.5f);if(orbitP.magnitude>1.75f||orbitP.magnitude<.12f){orbitP=Vector2.right;orbitV=Vector2.up*new[]{.7f,1f,1.42f}[setting];break;}}bodies[1].localPosition=new Vector3(.30f*orbitP.x,.30f*orbitP.y,0);info.text=new[]{"ช้ากว่าความเร็ววงกลม: วงโคจรรี","ความเร็ววงกลม v = √(GM/r)","ประมาณ √2 v: ถึงความเร็วหลุดพ้นในอุดมคติ"}[setting]+"\nแบบจำลองแรงโน้มถ่วงสองวัตถุในหน่วยสัมพัทธ์";break;}
                case 3:{float au=new[]{.6f,1f,1.8f}[setting];bodies[1].localPosition=new Vector3(.24f*au*Mathf.Cos(a),.24f*au*Mathf.Sin(a),0);info.text="ระยะ "+au.ToString("0.0")+" AU | พลังงานแสง "+(1/(au*au)).ToString("0.00")+" เท่าของโลก\nน้ำผิวดาวขึ้นกับบรรยากาศด้วย ไม่รับประกันสิ่งมีชีวิต";break;}
                case 4:info.text=new[]{"ดาวอังคารจริงมีอากาศเบาบางและหนาว","สมมติเพิ่มความดัน: ต้องมีแหล่งแก๊ส","สมมติเพิ่มความร้อน: ไม่ได้แปลว่าอยู่ได้"}[setting]+"\nการปรับสภาพดาวยังเป็นแนวคิด ไม่ใช่เทคโนโลยีพร้อมใช้";break;
                case 5:{float phase=setting*Mathf.PI*.5f;bodies[2].localPosition=new Vector3(-.33f*Mathf.Cos(phase),.33f*Mathf.Sin(phase),0);Vector3 light=(bodies[0].position-bodies[2].position).normalized;bodies[2].GetComponent<Renderer>().sharedMaterial.SetVector("_LocalLightDirection",new Vector4(light.x,light.y,light.z,0));info.text=new[]{"จันทร์ดับ: ด้านสว่างหันออกจากโลก","ครึ่งดวง: เห็นด้านสว่างครึ่งหนึ่ง","เต็มดวง: เห็นด้านสว่างเกือบทั้งหมด"}[setting]+"\nข้างขึ้นข้างแรมไม่ใช่เงาโลกตามปกติ";break;}
                case 6:{float d=new[]{2f,1f,.5f}[setting];bodies[1].localPosition=new Vector3(.22f*d,0,0);lines[0].transform.localScale=new Vector3(1+.05f/(d*d*d),1,1);info.text="ระยะสัมพัทธ์ "+d.ToString("0.0")+" | แรงไทดัล ~ "+(1/(d*d*d)).ToString("0.0")+" เท่า\nความต่างของแรงโน้มถ่วงทำให้เกิดการยืด";break;}
                case 7:case 8:case 9:for(int j=0;j<lines.Count;j++){var l=lines[j];l.gameObject.SetActive(topic!=7||setting>0);for(int i=0;i<40;i++){float u=i/39f,ang=u*Mathf.PI*2,z=(j-3.5f)*.025f;Vector3 p=topic==7?new Vector3((.13f+j*.034f)*Mathf.Sin(ang),.29f*Mathf.Cos(ang),z):topic==8?new Vector3(.13f*Mathf.Cos(ang),.12f+.035f*Mathf.Sin(ang*3+time*(setting+1)),.13f*Mathf.Sin(ang)):new Vector3(Mathf.Repeat(u+time*.15f*(setting+1),1)-.5f,(j-3.5f)*.055f,0);l.SetPosition(i,p);}}
                    info.text=topic==7?"สนามแม่เหล็กเปลี่ยนวิถีอนุภาคมีประจุ\nเส้นสนามเป็นสัญลักษณ์":topic==8?"ออโรรา: อนุภาคกระตุ้นแก๊สในบรรยากาศ\nสีขึ้นกับชนิดแก๊สและพลังงาน":"ลมสุริยะ "+new[]{300,500,800}[setting]+" km/s (ตัวอย่าง)\nเป็นอนุภาคมีประจุ ไม่ใช่ลมอากาศ";break;
                case 10:case 11:for(int i=24;i<28;i++){var l=lines[i];l.gameObject.SetActive(topic==11||setting!=2);float x=topic==11?-.25f+(i-24)*.15f+(setting-1)*.08f:setting==0?new[]{-.34f,-.09f,.08f,.35f}[i-24]:.20f+(i-24)*.015f;l.SetPosition(0,new Vector3(x,-.10f,-.014f));l.SetPosition(1,new Vector3(x,.13f,-.014f));}info.text=topic==10?"เส้นสเปกตรัมใช้ระบุองค์ประกอบของวัตถุ\nตำแหน่งเส้นในภาพเป็นสัญลักษณ์":new[]{"เข้าหา: ความยาวคลื่นสั้นลง","หยุดนิ่ง: ตำแหน่งเส้นเดิม","ถอยห่าง: ความยาวคลื่นยาวขึ้น"}[setting]+"\nแผนภาพ Doppler shift";break;
                case 12:case 13:for(int i=0;i<bodies.Count;i++){float ang=i*2.39996f,rr=.17f*Mathf.Sqrt((i%32)/31f),cx=topic==12?(i<32?-1:1)*(.30f-setting*.12f):0,scale=topic==13?1+setting*.5f:1;bodies[i].localPosition=new Vector3((cx+rr*Mathf.Cos(ang+a*.1f))*scale,rr*Mathf.Sin(ang+a*.1f)*scale,0);}info.text=topic==12?"การรวมกาแล็กซีเปลี่ยนโครงสร้างด้วยแรงโน้มถ่วง\nดาวแต่ละดวงมีโอกาสชนตรง ๆ ต่ำ":"ระยะระหว่างกาแล็กซีที่ไม่ถูกยึดเหนี่ยวเพิ่มขึ้น\nแบบจำลอง 2 มิติ ไม่มีจุดศูนย์กลางการขยายจริง";break;
                case 14:bodies[0].localScale=Vector3.one*(setting==0 ? .45f/109:.045f);info.text=new[]{"ดวงอาทิตย์มีเส้นผ่านศูนย์กลางประมาณ 109 เท่าของโลก","ระยะดาวเนปจูนประมาณ 30 AU จากดวงอาทิตย์","ทางช้างเผือกกว้างประมาณ 100,000 ปีแสง"}[setting]+"\nภาพย่อมาตราส่วนตามหัวข้อ ไม่เท่ากันทุกภาพ";break;
            }
        }
        public void Tick(float dt,bool focus){
            if(!IsOpen||!focus)return;Animate(dt);int hit=-1;float best=4.2f;for(int i=0;i<buttons.Count;i++){float a=Vector3.Angle(head.forward,buttons[i].transform.position-head.position);if(a<best){best=a;hit=i;}}
            if(hit!=hover){hover=hit;dwell=0;locked=false;}if(hit>=0&&!locked)dwell+=dt;
            for(int i=0;i<buttons.Count;i++)buttons[i].color=i==hit?Cyan:White;
            if(hit<0||locked||dwell<1.3f)return;locked=true;
            if(topic==-2){if(hit==0)exhibit.Settings.ToggleVoice();else if(hit==1)exhibit.Settings.CycleReset();else if(hit==2)exhibit.SetComfort(!exhibit.Settings.Comfort);else if(hit==3)exhibit.Settings.CycleSession();else if(hit==4)exhibit.Settings.ToggleNarration();else if(hit==5)exhibit.Settings.CycleMusic();else{topic=-1;Show();return;}info.text=exhibit.Settings.Description;return;}
            if(topic>=0){if(hit==3){if((seen&(seen-1))!=0)exhibit.AddLab(Topics[topic]);topic=-1;Show();}else{setting=hit;seen|=1<<hit;BuildModel();}return;}
            int count=Mathf.Min(6,Topics.Length-menuPage*6);
            if(hit<count){topic=menuPage*6+hit;setting=1;seen=0;Show();return;}
            int command=hit-count;
            if(command==0||command==1){menuPage=Mathf.Clamp(menuPage+(command==0?-1:1),0,2);Show();hover=hit;locked=true;}
            else if(command==2||command==3){exhibit.SetComfort(command==2);info.text=command==2?"Comfort speed enabled":"Standard speed enabled";}
            else if(command==4){Close();exhibit.Capture();}
            else if(command==5){topic=-2;Show();}
            else Close();
        }
    }
}