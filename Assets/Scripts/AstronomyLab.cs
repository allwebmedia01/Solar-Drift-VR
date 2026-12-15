using System;
using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    // World-space experiment. Two observations must be made before unlocking the quiz.
    public sealed class AstronomyLab {
        sealed class Experiment {
            public string title,a,b,resultA,resultB;
            public Experiment(string title,string a,string b,string ra,string rb){this.title=title;this.a=a;this.b=b;resultA=ra;resultB=rb;}
        }
        static readonly Dictionary<string,Experiment> experiments=new(){
            {"sun",new("ห้องทดลอง | พลังงานดวงอาทิตย์","สำรวจแกนกลาง","สำรวจชั้นบรรยากาศ","ฟิวชันที่แกนกลางเปลี่ยนไฮโดรเจนเป็นฮีเลียม","พลาสมาเคลื่อนตามสนามแม่เหล็ก เกิดโครงสร้างโคโรนา")},
            {"mercury",new("ห้องทดลอง | อุณหภูมิดาวพุธ","ด้านกลางวัน","ด้านกลางคืน","ด้านรับแสงอาจร้อนถึงประมาณ 430 °C","ด้านกลางคืนอาจเย็นถึงประมาณ -180 °C")},
            {"venus",new("ห้องทดลอง | ปรากฏการณ์เรือนกระจก","สมมติไม่มีบรรยากาศ","บรรยากาศหนาแน่น","แบบจำลองเปรียบเทียบ: ความร้อนแผ่ออกสู่อวกาศ","คาร์บอนไดออกไซด์ดูดกลืนรังสีอินฟราเรด พื้นผิวร้อนราว 465 °C")},
            {"earth",new("ห้องทดลอง | สุริยุปราคา","ดวงจันทร์ไม่ตรงแนว","ดวงจันทร์บังดวงอาทิตย์","เงาดวงจันทร์ไม่ตกบนโลก","สุริยุปราคาเกิดเมื่อเงาดวงจันทร์ตกบนโลก")},
            {"mars",new("ห้องทดลอง | ร่องรอยน้ำบนดาวอังคาร","สำรวจภูมิประเทศแห้ง","แสดงร่องน้ำจำลอง","ดาวอังคารปัจจุบันหนาวและแห้งเป็นส่วนใหญ่","ร่องน้ำและตะกอนเป็นหลักฐานของน้ำไหลในอดีต")},
            {"jupiter",new("ห้องทดลอง | พายุจุดแดงใหญ่","มองชั้นเมฆ","ติดตามการหมุนของพายุ","แถบเมฆสะท้อนรูปแบบการไหลของบรรยากาศ","จุดแดงใหญ่เป็นพายุหมุน ไม่ใช่พื้นผิวแข็ง")},
            {"saturn",new("ห้องทดลอง | วงแหวนดาวเสาร์","มองวงแหวนจากไกล","ขยายอนุภาคในวงแหวน","เมื่อมองไกล อนุภาคมากมายดูเหมือนแผ่นเดียว","วงแหวนประกอบด้วยอนุภาคน้ำแข็งและหินที่โคจร")},
            {"uranus",new("ห้องทดลอง | แกนหมุนดาวยูเรนัส","เปรียบเทียบแกน 0 องศา","แกนจริงประมาณ 98 องศา","แกนสมมติแนวตั้ง: ไม่มีฤดูกาลจากการเอียงแกน","แกนเอียงมากทำให้การรับแสงตามฤดูกาลต่างจากโลก")},
            {"neptune",new("ห้องทดลอง | ลมบนดาวเนปจูน","ลมอ้างอิง 100 km/h","ลมรุนแรงราว 2,000 km/h","เส้นเคลื่อนที่แสดงความเร็วอ้างอิง ไม่ใช่ลมจริงบนดาว","ลมในบรรยากาศดาวเนปจูนอาจเร็วกว่า 2,000 km/h")}
        };
        readonly Transform head,root,model;
        readonly string id;
        readonly Experiment experiment;
        readonly TextMesh title,result,help;
        readonly TextMesh[] controls=new TextMesh[3];
        readonly List<Material> materials=new();
        readonly List<Transform> movers=new();
        Transform globe,secondary,axis;
        int state=-1,seen=0,selected=-1;
        float dwell,away,time;
        public AstronomyLab(Transform parent,Transform head,string id){
            this.head=head;this.id=id;experiment=experiments[id];
            root=new GameObject("Interactive Astronomy Lab").transform;root.SetParent(parent,false);
            model=new GameObject("Experiment visualization").transform;model.SetParent(root,false);model.localPosition=new Vector3(0,.17f,0);
            title=Label(new Vector3(0,.61f,0),experiment.title,.021f);
            result=Label(new Vector3(0,-.17f,0),"เลือกการทดลองทั้งสองแบบ",.016f);
            help=Label(new Vector3(0,-.64f,0),"มองปุ่มค้าง 1.3 วินาที | มองออกด้านข้างเพื่อปิด",.014f);
            controls[0]=Label(new Vector3(-.46f,-.32f,0),experiment.a,.017f);
            controls[1]=Label(new Vector3(.46f,-.32f,0),experiment.b,.017f);
            controls[2]=Label(new Vector3(0,-.49f,0),"สังเกตให้ครบ 0/2",.017f);
            Rebuild(0);state=-1;
        }
        TextMesh Label(Vector3 pos,string text,float size){
            var t=new GameObject("Lab label").AddComponent<TextMesh>();t.transform.SetParent(root,false);t.transform.localPosition=pos;
            t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.fontSize=64;t.characterSize=size;t.text=text;t.color=new Color(.83f,.94f,1);
            MissionDirector.ApplyFont(t);return t;
        }
        GameObject Shape(PrimitiveType type,Vector3 position,Vector3 scale,Color color,string tex=null){
            var g=GameObject.CreatePrimitive(type);UnityEngine.Object.Destroy(g.GetComponent<Collider>());
            g.transform.SetParent(model,false);g.transform.localPosition=position;g.transform.localScale=scale;
            var t=tex==null?null:Resources.Load<Texture2D>("Planets/"+tex);
            var mat=Visuals.Material(t,color,true);materials.Add(mat);g.GetComponent<Renderer>().material=mat;return g;
        }
        Transform Ball(Vector3 p,float diameter,Color c,string tex=null)=>Shape(PrimitiveType.Sphere,p,Vector3.one*diameter,c,tex).transform;
        Transform Bar(Vector3 a,Vector3 b,float width,Color color){
            var t=Shape(PrimitiveType.Cylinder,(a+b)*.5f,new Vector3(width,(b-a).magnitude*.5f,width),color).transform;
            t.localRotation=Quaternion.FromToRotation(Vector3.up,b-a);return t;
        }
        void Clear(){
            foreach(Transform child in model){child.gameObject.SetActive(false);UnityEngine.Object.Destroy(child.gameObject);}
            foreach(var mat in materials)UnityEngine.Object.Destroy(mat);materials.Clear();movers.Clear();globe=secondary=axis=null;
        }
        void Rebuild(int mode){
            Clear();time=0;
            Color cyan=new(.24f,.82f,1),orange=new(1,.48f,.12f),ice=new(.83f,.93f,1);
            switch(id){
                case "sun":
                    globe=Ball(Vector3.zero,.42f,Color.white,"sun");
                    if(mode==0){globe.gameObject.SetActive(false);Ball(Vector3.zero,.32f,new Color(1,.56f,.12f));Ball(new Vector3(0,0,-.15f),.19f,new Color(1,.88f,.34f));for(int i=0;i<10;i++)movers.Add(Ball(Vector3.zero,.025f,Color.white));}
                    else for(int i=0;i<36;i++)movers.Add(Ball(Vector3.zero,.016f,orange));
                    break;
                case "mercury":
                    globe=Ball(Vector3.zero,.42f,mode==0?Color.white:new Color(.10f,.12f,.18f),"mercury");
                    for(int i=0;i<7;i++)Shape(PrimitiveType.Cube,new Vector3(.35f,-.18f+i*.052f,0),new Vector3(.075f,.037f,.025f),i<(mode==0 ? 7:1)?orange:new Color(.12f,.22f,.35f));
                    break;
                case "venus":
                    globe=Ball(Vector3.zero,.34f,Color.white,"venus");
                    if(mode==1)for(int i=0;i<24;i++){float a=i*Mathf.PI*2/24;Ball(new Vector3(Mathf.Cos(a)*.23f,Mathf.Sin(a)*.23f,-.015f),.03f,orange);}
                    for(int i=0;i<8;i++)movers.Add(Ball(Vector3.zero,.025f,orange));
                    break;
                case "earth":
                    Ball(new Vector3(-.42f,0,0),.27f,Color.white,"sun");
                    globe=Ball(new Vector3(.42f,0,0),.26f,Color.white,"earth");
                    secondary=Ball(new Vector3(0,mode==0 ? .17f:0,0),.10f,Color.white,"moon");
                    for(int i=-1;i<=1;i++)Bar(new Vector3(-.26f,i*.045f,.02f),new Vector3(.28f,i*.045f,.02f),.006f,orange);
                    if(mode==1)Ball(new Vector3(.40f,0,-.12f),.065f,new Color(.04f,.04f,.06f));
                    break;
                case "mars":
                    Shape(PrimitiveType.Cube,new Vector3(0,-.05f,0),new Vector3(.84f,.13f,.30f),Color.white,"mars");
                    for(int i=0;i<10;i++){float x=-.38f+i*.078f;float y=.028f+.025f*Mathf.Sin(i*1.4f);Ball(new Vector3(x,y,-.12f),.10f,new Color(.43f,.18f,.07f));}
                    if(mode==1)for(int i=0;i<9;i++){float x=-.36f+i*.09f;Ball(new Vector3(x,.04f,-.18f+.03f*Mathf.Sin(i)),.075f,cyan);}
                    break;
                case "jupiter":
                    globe=Ball(Vector3.zero,.45f,Color.white,"jupiter");
                    if(mode==1)for(int i=0;i<24;i++)movers.Add(Ball(Vector3.zero,.015f,orange));
                    break;
                case "saturn":
                    if(mode==0){globe=Ball(Vector3.zero,.32f,Color.white,"saturn");for(int i=0;i<96;i++){float a=i*Mathf.PI*2/96;Ball(new Vector3(Mathf.Cos(a)*.34f,Mathf.Sin(a)*.10f,Mathf.Sin(a)*.14f),.024f,ice);}}
                    else for(int i=0;i<18;i++){float a=i*2.39996f;var t=Ball(new Vector3(Mathf.Cos(a)*(.08f+i*.018f),Mathf.Sin(a)*(.08f+i*.012f),-.04f),.035f+(i%4)*.012f,i%3==0?new Color(.59f,.46f,.34f):ice);movers.Add(t);}
                    break;
                case "uranus":
                    globe=Ball(Vector3.zero,.40f,Color.white,"uranus");
                    axis=Bar(new Vector3(0,-.29f,0),new Vector3(0,.29f,0),.014f,cyan);axis.localRotation=Quaternion.Euler(0,0,mode==0 ? 0:97.77f);
                    break;
                case "neptune":
                    globe=Ball(Vector3.zero,.38f,Color.white,"neptune");
                    for(int i=0;i<16;i++)movers.Add(Ball(Vector3.zero,.018f,cyan));
                    break;
            }
        }
        void Animate(float dt){
            time+=dt;int mode=Mathf.Max(0,state);
            if(globe!=null && id!="earth" && id!="uranus")globe.Rotate(Vector3.up,dt*7,Space.Self);
            for(int i=0;i<movers.Count;i++){
                float phase=i*Mathf.PI*2/Mathf.Max(1,movers.Count);
                switch(id){
                    case "sun":
                        float a=phase+time*(mode==0 ? 2f:.4f);float r=mode==0 ? .065f:.23f+.065f*Mathf.Sin(phase*3+time);
                        movers[i].localPosition=new Vector3(Mathf.Cos(a)*r,Mathf.Sin(a)*r,-.20f);break;
                    case "venus":
                        float x=Mathf.Repeat(time*.17f+i*.10f,mode==0 ? .65f:.24f);
                        movers[i].localPosition=new Vector3(Mathf.Cos(phase)*x,Mathf.Sin(phase)*x,-.18f);break;
                    case "jupiter":
                        float j=phase+time*1.5f;movers[i].localPosition=new Vector3(.07f+Mathf.Cos(j)*.085f,-.04f+Mathf.Sin(j)*.045f,-.23f);break;
                    case "saturn":movers[i].RotateAround(model.position,model.forward,dt*(12+i%5));break;
                    case "neptune":
                        float a2=phase+time*(mode==0 ? .2f:4f);
                        movers[i].localPosition=new Vector3(Mathf.Cos(a2)*.23f,Mathf.Sin(phase*2)*.12f,Mathf.Sin(a2)*.10f-.19f);break;
                }
            }
        }
        public int Tick(float dt){
            Animate(dt);
            int hit=-1;float nearest=7;
            for(int i=0;i<controls.Length;i++){
                if(i==2 && seen!=3)continue;
                float angle=Vector3.Angle(head.forward,controls[i].transform.position-head.position);
                if(angle<nearest){nearest=angle;hit=i;}
            }
            if(hit!=selected){selected=hit;dwell=0;}
            if(hit<0){dwell=0;away=Vector3.Angle(head.forward,root.position-head.position)>40?away+dt:0;if(away>3)return -1;}
            else{away=0;dwell+=dt;}
            for(int i=0;i<controls.Length;i++)controls[i].color=i==hit?new Color(.25f,1,.85f):new Color(.83f,.94f,1);
            help.text=hit>=0?"เลือก "+Mathf.Clamp(Mathf.FloorToInt(dwell/1.3f*100),0,100)+"%":"มองปุ่มค้างเพื่อทดลอง | แบบจำลองไม่ตามมาตราส่วน";
            if(dwell<1.3f||hit<0)return 0;
            dwell=-2;
            if(hit==2)return 1;
            state=hit;seen|=1<<hit;Rebuild(hit);result.text=hit==0?experiment.resultA:experiment.resultB;
            controls[2].text=seen==3?"เริ่มคำถามความรู้":"สังเกตให้ครบ 1/2";
            return 0;
        }
        public void Dispose(){Clear();UnityEngine.Object.Destroy(root.gameObject);}
    }
}
