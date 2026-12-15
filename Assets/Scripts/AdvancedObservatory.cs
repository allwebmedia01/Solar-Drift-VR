using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    public sealed class AdvancedObservatory {
        readonly Transform head;
        GameObject root,visual;
        readonly List<Material> materials=new();
        readonly List<TextMesh> choices=new();
        TextMesh heading,info;
        Transform ball,earth,neptune,moon,shadow;
        readonly List<Transform> rings=new();
        int page,hover=-1,gravity=0,rate=0,alignment=0,blackMode=0; CosmicLab cosmic;
        bool latched;float dwell,elapsed;double simulationDays;
        static readonly string[] Names={"โลก","ดวงจันทร์","ดาวอังคาร"};
        static readonly float[] G={9.81f,1.62f,3.71f};
        static readonly float[] Rates={0,30,365};
        public bool IsOpen=>root!=null;
        public AdvancedObservatory(Transform h){head=h;}
        public void Open(){
            if(IsOpen)return;
            root=new GameObject("Advanced Astronomy Observatory");root.transform.SetPositionAndRotation(head.position+head.forward*2.1f,head.rotation);
            Show(0);
        }
        public void Close(){if(cosmic!=null){cosmic.Dispose();cosmic=null;}Clear();if(root!=null){root.SetActive(false);Object.Destroy(root);}root=null;}
        void Clear(){
            if(root!=null)foreach(Transform child in root.transform){child.gameObject.SetActive(false);Object.Destroy(child.gameObject);}
            foreach(var m in materials)Object.Destroy(m);materials.Clear();choices.Clear();rings.Clear();visual=null;ball=earth=neptune=moon=shadow=null;hover=-1;dwell=0;latched=false;
        }
        TextMesh Label(Vector3 p,string value,float size){
            var t=new GameObject("Observatory label").AddComponent<TextMesh>();t.transform.SetParent(root.transform,false);t.transform.localPosition=p;t.text=value;
            t.fontSize=64;t.characterSize=size;t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.color=new Color(.78f,.94f,1);MissionDirector.ApplyFont(t);return t;
        }
        void Option(string text,Vector3 p){choices.Add(Label(p,text,.018f));}
        Transform Shape(PrimitiveType kind,Vector3 p,Vector3 size,Color color,string tex=null){
            var g=GameObject.CreatePrimitive(kind);Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(visual.transform,false);g.transform.localPosition=p;g.transform.localScale=size;
            var m=Visuals.Material(tex==null?null:Resources.Load<Texture2D>("Planets/"+tex),color,true);materials.Add(m);g.GetComponent<Renderer>().material=m;return g.transform;
        }
        Transform Sphere(Vector3 p,float d,Color color,string tex=null)=>Shape(PrimitiveType.Sphere,p,Vector3.one*d,color,tex);
        void Line(Vector3 a,Vector3 b,float width,Color color){
            var t=Shape(PrimitiveType.Cylinder,(a+b)*.5f,new Vector3(width,(b-a).magnitude*.5f,width),color);
            t.localRotation=Quaternion.FromToRotation(Vector3.up,b-a);
        }
        void Ring(float radius,float tilt,Color c,int segments=72){
            var go=new GameObject("Illustrative ring");go.transform.SetParent(visual.transform,false);go.transform.localRotation=Quaternion.Euler(tilt,0,0);
            var l=go.AddComponent<LineRenderer>();l.useWorldSpace=false;l.loop=true;l.positionCount=segments;l.widthMultiplier=.012f;
            var m=Visuals.Material(null,c,true);materials.Add(m);l.sharedMaterial=m;
            for(int i=0;i<segments;i++){float a=i*Mathf.PI*2/segments;l.SetPosition(i,new Vector3(Mathf.Cos(a)*radius,Mathf.Sin(a)*radius,0));}rings.Add(go.transform);
        }
        void Show(int p){
            Clear();page=p;elapsed=0;simulationDays=0;
            heading=Label(new Vector3(0,.67f,0),"ASTRONOMY OBSERVATORY",.025f);
            info=Label(new Vector3(0,-.19f,0),"",.015f);
            PresentationPolish.Panel(root.transform,1.95f,1.5f);
            visual=new GameObject("Science model");visual.transform.SetParent(root.transform,false);visual.transform.localPosition=new Vector3(0,.20f,0);
            if(p==0){
                heading.text="ห้องทดลองดาราศาสตร์ขั้นสูง";
                info.text="เลือกหัวข้อ | แบบจำลองเพื่อการศึกษา";
                Option("แรงโน้มถ่วง",new Vector3(-.38f,.32f,0));Option("ควบคุมเวลา",new Vector3(.38f,.32f,0));
                Option("สุริยุปราคา",new Vector3(-.38f,.06f,0));Option("หลุมดำ",new Vector3(.38f,.06f,0));
                Option("นอกระบบสุริยะ",new Vector3(0,-.31f,0));
                Option("กลับสู่การสำรวจ",new Vector3(0,-.49f,0));return;
            }
            Option("กลับเมนู",new Vector3(0,-.58f,0));
            switch(p){
                case 1:
                    heading.text="GRAVITY LAB | แรงโน้มถ่วง";
                    Option("โลก",new Vector3(-.42f,-.36f,0));Option("ดวงจันทร์",new Vector3(0,-.36f,0));Option("ดาวอังคาร",new Vector3(.42f,-.36f,0));
                    Shape(PrimitiveType.Cube,new Vector3(0,-.27f,0),new Vector3(.70f,.035f,.25f),new Color(.22f,.3f,.4f));
                    ball=Sphere(new Vector3(0,.22f,0),.085f,new Color(.3f,.87f,1));break;
                case 2:
                    heading.text="TIME LAB | คาบโคจร";
                    Option("หยุด",new Vector3(-.42f,-.36f,0));Option("30 วัน/วินาที",new Vector3(0,-.36f,0));Option("365 วัน/วินาที",new Vector3(.42f,-.36f,0));
                    Sphere(Vector3.zero,.13f,Color.white,"sun");Ring(.23f,30,new Color(.18f,.42f,.65f));Ring(.43f,30,new Color(.18f,.42f,.65f));
                    earth=Sphere(Vector3.zero,.075f,Color.white,"earth");neptune=Sphere(Vector3.zero,.10f,Color.white,"neptune");break;
                case 3:
                    heading.text="ECLIPSE LAB | สุริยุปราคา";
                    Option("ไม่ตรงแนว",new Vector3(-.38f,-.36f,0));Option("ตรงแนว",new Vector3(.38f,-.36f,0));
                    Sphere(new Vector3(-.50f,0,0),.26f,Color.white,"sun");earth=Sphere(new Vector3(.47f,0,0),.26f,Color.white,"earth");
                    moon=Sphere(Vector3.zero,.08f,Color.white,"moon");
                    shadow=Sphere(new Vector3(.47f,0,-.125f),.052f,new Color(.035f,.035f,.05f));
                    for(int i=-1;i<=1;i++)Line(new Vector3(-.36f,i*.06f,.02f),new Vector3(.33f,i*.06f,.02f),.006f,new Color(1,.7f,.16f));break;
                case 4:
                    heading.text="BLACK HOLE | ขอบฟ้าเหตุการณ์";
                    Option("ขอบฟ้าเหตุการณ์",new Vector3(-.40f,-.36f,0));Option("จานสะสมมวล",new Vector3(.40f,-.36f,0));
                    Sphere(Vector3.zero,.24f,new Color(.005f,.005f,.008f));
                    for(int i=0;i<10;i++)Ring(.15f+i*.024f,62,Color.Lerp(new Color(1,.78f,.29f),new Color(.75f,.19f,.045f),i/9f));break;
            }
            UpdateModel(0);
        }
        void UpdateModel(float dt){
            elapsed+=dt;
            switch(page){
                case 1:
                    float g=G[gravity],fall=Mathf.Sqrt(4/g),t=elapsed%(fall+.65f);
                    float y=2-.5f*g*Mathf.Min(t,fall)*Mathf.Min(t,fall);
                    ball.localPosition=new Vector3(0,-.21f+y*.215f,0);
                    info.text=Names[gravity]+" | g = "+g.ToString("0.00")+" m/s²\nตกจาก 2 m ในสุญญากาศ: "+fall.ToString("0.00")+" วินาที";break;
                case 2:
                    simulationDays+=dt*Rates[rate];
                    earth.localPosition=Orbit(.23f,simulationDays/365.256);
                    neptune.localPosition=Orbit(.43f,simulationDays/60182);
                    info.text="เวลาจำลอง "+simulationDays.ToString("0")+" วันโลก\nโลก ~365 วัน | เนปจูน ~165 ปีโลก";break;
                case 3:
                    moon.localPosition=new Vector3(0,alignment==0 ? .20f : 0,0);
                    shadow.gameObject.SetActive(alignment==1);
                    info.text=alignment==0?"ดวงจันทร์ไม่อยู่ในแนวที่เงาตกบนโลก":"เงาดวงจันทร์ตกบนโลก | เกิดสุริยุปราคาเฉพาะบริเวณเงา";break;
                case 4:
                    foreach(var r in rings)r.gameObject.SetActive(blackMode==1);
                    info.text=blackMode==0?"ขอบฟ้าเหตุการณ์: เขตที่แสงไม่สามารถหนีออกไปได้":"ก๊าซร้อนรอบหลุมดำสามารถเปล่งแสงได้\nภาพเป็นแผนภาพ ไม่ได้คำนวณเลนส์ความโน้มถ่วง";break;
            }
        }
        Vector3 Orbit(float r,double cycles){float a=(float)(cycles%1*System.Math.PI*2);return Quaternion.Euler(30,0,0)*new Vector3(Mathf.Cos(a)*r,Mathf.Sin(a)*r,0);}
        public void Tick(float dt,bool focus){
            if(!IsOpen||!focus)return;
            if(cosmic!=null){if(cosmic.Tick(dt)){cosmic.Dispose();cosmic=null;Show(0);}return;}
            UpdateModel(dt);
            int hit=-1;float best=5;
            for(int i=0;i<choices.Count;i++){float a=Vector3.Angle(head.forward,choices[i].transform.position-head.position);if(a<best){best=a;hit=i;}}
            if(hit!=hover){hover=hit;dwell=0;latched=false;}
            if(hit>=0&&!latched)dwell+=dt;
            for(int i=0;i<choices.Count;i++)choices[i].color=i==hit?Color.cyan:new Color(.78f,.94f,1);
            if(hit<0||latched||dwell<1.3f)return;
            latched=true;
            if(page==0){if(hit==5)Close();else if(hit==4){Clear();cosmic=new CosmicLab(root.transform,head);}else Show(hit+1);return;}
            if(hit==0){Show(0);return;}
            switch(page){case 1:gravity=hit-1;elapsed=0;break;case 2:rate=hit-1;break;case 3:alignment=hit-1;break;case 4:blackMode=hit-1;break;}
        }
    }
}
