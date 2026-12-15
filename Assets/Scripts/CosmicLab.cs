using System;
using System.Collections.Generic;
using UnityEngine;

namespace SolarDrift {
    // Optional stationary exhibits, not a live astrophysics solver.
    public sealed class CosmicLab {
        readonly Transform parent,head;
        GameObject root,model;
        readonly List<Material> materials=new();
        readonly List<Mesh> meshes=new();
        readonly List<TextMesh> controls=new();
        TextMesh info;
        Transform star,planet,pulse,marker;
        LineRenderer curve;
        int page,choice,stage,hover=-1;
        float elapsed,dwell;bool latched,done;
        static readonly Color Cyan=new(.25f,.85f,1), Gold=new(1,.67f,.23f), Pale=new(.78f,.94f,1);
        static readonly string[][] Stages={
            new[]{"เนบิวลา","ดาวก่อนเกิด","ดาวฤกษ์คล้ายดวงอาทิตย์","ดาวยักษ์แดง","เนบิวลาดาวเคราะห์","ดาวแคระขาว"},
            new[]{"เนบิวลา","ดาวก่อนเกิด","ดาวฤกษ์มวลมาก","ดาวมหายักษ์","ซูเปอร์โนวา","ดาวนิวตรอนหรือหลุมดำ"}
        };
        static readonly string[][] StageFacts={
            new[]{"เมฆแก๊สและฝุ่นเป็นแหล่งกำเนิดดาว","แรงโน้มถ่วงทำให้แก๊สรวมตัว","ฟิวชันไฮโดรเจนให้พลังงาน","เมื่อไฮโดรเจนในแกนลดลง ดาวขยายตัว","ชั้นแก๊สด้านนอกหลุดออก","แกนที่เหลือร้อนและหนาแน่น ค่อย ๆ เย็นลง"},
            new[]{"แก๊สและฝุ่นรวมตัวด้วยแรงโน้มถ่วง","ดาวก่อนเกิดสะสมมวล","ดาวมวลมากใช้เชื้อเพลิงเร็ว","ดาวขยายตัวและมีฟิวชันธาตุหนักขึ้น","แกนยุบตัว เกิดการระเบิดในเส้นทางนี้","ซากขึ้นกับมวลและวิวัฒนาการของดาว"}
        };
        static readonly string[] DistNames={"โลก–ดวงจันทร์","ดวงอาทิตย์–โลก","ดาวพร็อกซิมาเซนทอรี","ข้ามทางช้างเผือก"};
        static readonly string[] LightTimes={"ประมาณ 1.28 วินาที","ประมาณ 8 นาที 19 วินาที","ประมาณ 4.24 ปี","ประมาณ 100,000 ปี"};
        static readonly double[] Km={384400,149597870.7,4.01e13,9.46e17};
        public CosmicLab(Transform parent,Transform head){this.parent=parent;this.head=head;Show(0);}
        void Clean(){
            if(root!=null){root.SetActive(false);UnityEngine.Object.Destroy(root);}
            foreach(var m in materials)UnityEngine.Object.Destroy(m);materials.Clear();
            foreach(var m in meshes)UnityEngine.Object.Destroy(m);meshes.Clear();
            controls.Clear();star=planet=pulse=marker=null;curve=null;hover=-1;dwell=0;latched=false;
        }
        public void Dispose(){Clean();root=null;}
        TextMesh Text(Vector3 p,string text,float size){
            var t=new GameObject("Cosmic label").AddComponent<TextMesh>();t.transform.SetParent(root.transform,false);t.transform.localPosition=p;t.text=text;
            t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.fontSize=64;t.characterSize=size;t.color=Pale;MissionDirector.ApplyFont(t);return t;
        }
        void Button(string text,float x,float y){controls.Add(Text(new Vector3(x,y,0),text,.017f));}
        Material Mat(Color c,string tex=null){var m=Visuals.Material(tex==null?null:Resources.Load<Texture2D>("Planets/"+tex),c,true);materials.Add(m);return m;}
        Transform Ball(Vector3 p,float diameter,Color c,string tex=null){
            var g=GameObject.CreatePrimitive(PrimitiveType.Sphere);UnityEngine.Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(model.transform,false);g.transform.localPosition=p;g.transform.localScale=Vector3.one*diameter;g.GetComponent<Renderer>().sharedMaterial=Mat(c,tex);return g.transform;
        }
        LineRenderer Line(string name,Vector3[] points,Color c,float width=.006f){
            var g=new GameObject(name);g.transform.SetParent(model.transform,false);var l=g.AddComponent<LineRenderer>();l.useWorldSpace=false;l.positionCount=points.Length;l.SetPositions(points);l.widthMultiplier=width;l.sharedMaterial=Mat(c);return l;
        }
        void Cloud(bool spiral,int count,Color color){
            // One mesh for all visual stars, fixed deterministic seed.
            var rng=new System.Random(spiral?183:42);var v=new List<Vector3>();var indices=new List<int>();
            for(int i=0;i<count;i++){
                float r=.43f*Mathf.Sqrt((float)rng.NextDouble());
                float a=(float)rng.NextDouble()*Mathf.PI*2;
                if(spiral)a=(i%4)*Mathf.PI/2+r*11+((float)rng.NextDouble()-.5f)*.65f;
                Vector3 center=new(Mathf.Cos(a)*r,Mathf.Sin(a)*r,((float)rng.NextDouble()-.5f)*.07f);
                float size=.002f+(float)rng.NextDouble()*.004f;int j=v.Count;
                v.Add(center+new Vector3(-size,-size,0));v.Add(center+new Vector3(size,-size,0));v.Add(center+new Vector3(0,size,0));
                indices.Add(j);indices.Add(j+1);indices.Add(j+2);
            }
            var mesh=new Mesh{name="Illustrative star field"};mesh.SetVertices(v);mesh.SetTriangles(indices,0);mesh.RecalculateNormals();mesh.RecalculateBounds();meshes.Add(mesh);
            var g=new GameObject("Stars");g.transform.SetParent(model.transform,false);g.AddComponent<MeshFilter>().sharedMesh=mesh;g.AddComponent<MeshRenderer>().sharedMaterial=Mat(color);
        }
        void Show(int p){
            Clean();page=p;elapsed=0;
            root=new GameObject("Beyond the Solar System");root.transform.SetParent(parent,false);PresentationPolish.Panel(root.transform,2.05f,1.58f);
            model=new GameObject("Cosmic science model");model.transform.SetParent(root.transform,false);model.transform.localPosition=new Vector3(0,.20f,0);
            string[] headings={"BEYOND THE SOLAR SYSTEM","STELLAR EVOLUTION","EXOPLANET TRANSIT","MILKY WAY","LIGHT TRAVEL TIME"};
            Text(new Vector3(0,.69f,0),headings[p],.024f);
            info=Text(new Vector3(0,-.27f,0),"",.015f);
            Text(new Vector3(0,-.70f,0),"มองตัวเลือกค้าง 1.3 วินาที | แบบจำลองไม่ตามมาตราส่วน",.012f);
            if(p==0){
                info.text="สำรวจดวงดาว กาแล็กซี และดาวเคราะห์นอกระบบ";
                Button("วิวัฒนาการดาวฤกษ์",-.42f,.30f);Button("ค้นหาดาวเคราะห์",.42f,.30f);
                Button("ทางช้างเผือก",-.42f,.08f);Button("เวลาเดินทางของแสง",.42f,.08f);Button("กลับห้องทดลองหลัก",0,-.51f);return;
            }
            Button("กลับเมนู",0,-.56f);
            if(p==1){
                Button("ดาวคล้ายดวงอาทิตย์",-.47f,-.40f);Button("ดาวมวลมาก",.47f,-.40f);
                Button("ก่อนหน้า",-.45f,-.12f);Button("ขั้นถัดไป",.45f,-.12f);
                if(stage==0||stage==4&&choice==0)Cloud(false,320,stage==0?Cyan:new Color(.8f,.4f,.9f));
                if(stage!=0){float[] diameters={.12f,.16f,.23f,.49f,.12f,.065f};float d=diameters[stage];if(choice==1&&stage==4)d=.22f;
                    Color c=stage==3?new Color(1,.26f,.08f):stage==5?new Color(.8f,.91f,1):choice==1?new Color(.55f,.76f,1):Gold;
                    star=Ball(Vector3.zero,d,c,stage==2&&choice==0?"sun":null);
                    if(choice==1&&stage==4)Cloud(false,460,Gold);
                    if(choice==1&&stage==5)star.gameObject.SetActive(false);
                }
                info.text=Stages[choice][stage]+" | "+(stage+1)+"/6\n"+StageFacts[choice][stage];
            }else if(p==2){
                Button("วงโคจรผ่านหน้า",-.43f,-.40f);Button("วงโคจรไม่ผ่านหน้า",.43f,-.40f);
                star=Ball(new Vector3(-.23f,.05f,0),.26f,Gold);planet=Ball(Vector3.zero,.042f,new Color(.03f,.05f,.08f));
                Line("Flux axis",new[]{new Vector3(.02f,-.13f,0),new Vector3(.02f,.18f,0),new Vector3(.53f,.18f,0)},Pale);
                curve=Line("Simulated flux",new Vector3[72],Cyan,.009f);
            }else if(p==3){
                Button("โครงสร้างกาแล็กซี",-.43f,-.40f);Button("ตำแหน่งระบบสุริยะ",.43f,-.40f);
                Cloud(true,1100,new Color(.72f,.79f,1));Ball(Vector3.zero,.065f,Gold);
                marker=Ball(new Vector3(.22f,-.08f,-.025f),.025f,Cyan);
                marker.gameObject.SetActive(choice==1);
                info.text=choice==0?"กาแล็กซีแบบกังหันมีคานกลาง | ภาพเชิงสัญลักษณ์":"ระบบสุริยะอยู่บริเวณแขนย่อยนายพราน\nห่างใจกลางกาแล็กซีประมาณ 26,000 ปีแสง";
            }else{
                Button("ดวงจันทร์",-.57f,-.41f);Button("ดวงอาทิตย์",-.19f,-.41f);Button("ดาวใกล้",.19f,-.41f);Button("กาแล็กซี",.57f,-.41f);
                Ball(new Vector3(-.46f,0,0),.085f,Gold);Ball(new Vector3(.46f,0,0),.09f,Cyan);
                Line("Light path",new[]{new Vector3(-.46f,0,0),new Vector3(.46f,0,0)},new Color(.3f,.45f,.6f));
                pulse=Ball(Vector3.zero,.045f,Color.white);
                info.text=DistNames[choice]+" | "+LightTimes[choice]+"\nระยะประมาณ "+Km[choice].ToString("G3")+" km | ภาพเร่งเวลา";
            }
        }
        void Animate(float dt){
            elapsed+=dt;
            if(page==1&&star!=null){
                star.Rotate(Vector3.up,dt*12,Space.Self);
                if(choice==1&&stage==4){float d=.13f+.12f*Mathf.SmoothStep(0,1,Mathf.PingPong(elapsed*.6f,1));star.localScale=Vector3.one*d;}
            }else if(page==2){
                float phase=elapsed*.7f;
                planet.localPosition=new Vector3(-.23f+Mathf.Sin(phase)*.22f,.05f+(choice==0?0:.18f),Mathf.Cos(phase)*.16f);
                // Uniform stellar disk; flux drop approximates (Rp/Rstar)^2 during full transit.
                for(int i=0;i<curve.positionCount;i++){float u=i/(float)(curve.positionCount-1);float separation=Mathf.Abs(u-.5f);float dip=choice==0?(1-Mathf.SmoothStep(0,1,Mathf.InverseLerp(.10f,.18f,separation)))*.026f:0;curve.SetPosition(i,new Vector3(.04f+u*.49f,.12f-dip*8,0));}
                info.text=choice==0?"ดาวเคราะห์บังแสงดาวฤกษ์บางส่วน\nตัวอย่างความสว่างลดลงประมาณ 2.6%":"ไม่ผ่านหน้าดาวเมื่อมองจากผู้สังเกต\nเส้นความสว่างจึงไม่มีรอยตกจากการผ่านหน้า";
            }else if(page==4&&pulse!=null){pulse.localPosition=new Vector3(Mathf.Lerp(-.46f,.46f,Mathf.Repeat(elapsed*.45f,1)),0,-.02f);}
        }
        public bool Tick(float dt){
            if(done)return true;Animate(dt);
            int hit=-1;float best=4;
            for(int i=0;i<controls.Count;i++){float a=Vector3.Angle(head.forward,controls[i].transform.position-head.position);if(a<best){best=a;hit=i;}}
            if(hit!=hover){hover=hit;dwell=0;latched=false;}
            if(hit>=0&&!latched)dwell+=dt;
            for(int i=0;i<controls.Count;i++)controls[i].color=i==hit?Cyan:Pale;
            if(hit<0||latched||dwell<1.3f)return false;latched=true;
            if(page==0){if(hit==4){done=true;return true;}choice=stage=0;Show(hit+1);return false;}
            if(hit==0){Show(0);return false;}
            if(page==1){if(hit<=2){choice=hit-1;stage=0;}else stage=Mathf.Clamp(stage+(hit==3?-1:1),0,5);}
            else choice=hit-1;
            int previous=hit;Show(page);hover=previous;latched=true;return false;
        }
    }
}
