using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    // Native Unity implementation inspired by the reference's four view modes; no WebXR code copied.
    public sealed class PlanetInspector {
        sealed class Spec {
            public string name,kind,air;public string[] layers,detail;public Spec(string n,string k,string a,string[] l,string[] d){name=n;kind=k;air=a;layers=l;detail=d;}
        }
        static readonly Dictionary<string,Spec> Data=new(){
            {"sun",new("ดวงอาทิตย์","ดาวฤกษ์","โฟโตสเฟียร์ โครโมสเฟียร์ และโคโรนา",new[]{"แก่น","เขตแผ่รังสี","เขตพาความร้อน","โฟโตสเฟียร์"},new[]{"เกิดนิวเคลียร์ฟิวชัน","ถ่ายโอนพลังงานด้วยรังสี","พลาสมาพาพลังงานออกด้านนอก","ชั้นที่เห็นเป็นผิวสว่าง"})},
            {"mercury",new("ดาวพุธ","ดาวเคราะห์หิน","เอกโซสเฟียร์เบาบางมาก",new[]{"แก่นโลหะ","แมนเทิล","เปลือก"},new[]{"มีเหล็กเป็นองค์ประกอบหลัก","หินซิลิเกต","ชั้นหินแข็งด้านนอก"})},
            {"venus",new("ดาวศุกร์","ดาวเคราะห์หิน","คาร์บอนไดออกไซด์และเมฆกรดซัลฟิวริก",new[]{"แก่น","แมนเทิล","เปลือก"},new[]{"คาดว่าเป็นโลหะ","คาดว่าเป็นหินซิลิเกต","ชั้นหินแข็งด้านนอก"})},
            {"earth",new("โลก","ดาวเคราะห์หิน","ไนโตรเจนและออกซิเจนเป็นหลัก",new[]{"แก่นใน","แก่นนอก","แมนเทิล","เปลือก"},new[]{"เหล็กและนิกเกิลส่วนใหญ่เป็นของแข็ง","โลหะเหลวช่วยสร้างสนามแม่เหล็ก","หินร้อนส่วนใหญ่เป็นของแข็ง","ชั้นหินด้านนอก"})},
            {"mars",new("ดาวอังคาร","ดาวเคราะห์หิน","คาร์บอนไดออกไซด์เป็นหลัก",new[]{"แก่น","แมนเทิล","เปลือก"},new[]{"บริเวณแก่นมีเหล็กเป็นองค์ประกอบหลัก","ชั้นหินซิลิเกต","ชั้นหินที่มีออกไซด์ของเหล็ก"})},
            {"jupiter",new("ดาวพฤหัสบดี","ดาวยักษ์แก๊ส","ไฮโดรเจนและฮีเลียม",new[]{"บริเวณแก่น","ไฮโดรเจนโลหะ","ไฮโดรเจนโมเลกุล","ชั้นเมฆ"},new[]{"คาดว่าธาตุหนักกระจายอยู่","ไฮโดรเจนมีสมบัติคล้ายโลหะเมื่อความดันสูง","ไฮโดรเจนในสภาวะของไหล","ไม่มีพื้นผิวแข็งแบบโลก"})},
            {"saturn",new("ดาวเสาร์","ดาวยักษ์แก๊ส","ไฮโดรเจนและฮีเลียม",new[]{"บริเวณแก่น","ไฮโดรเจนโลหะ","ไฮโดรเจนโมเลกุล","ชั้นเมฆ"},new[]{"คาดว่าธาตุหนักผสมกระจายอยู่","ไฮโดรเจนมีสมบัติคล้ายโลหะ","บริเวณไฮโดรเจนและฮีเลียม","ไม่มีพื้นผิวแข็งแบบโลก"})},
            {"uranus",new("ดาวยูเรนัส","ดาวยักษ์น้ำแข็ง","ไฮโดรเจน ฮีเลียม และมีเทน",new[]{"บริเวณแก่น","ชั้นของไหลหนาแน่น","ชั้นบรรยากาศ"},new[]{"คาดว่ามีหินและวัสดุหนัก","น้ำ แอมโมเนีย และมีเทนในสภาวะความดันสูง","ไฮโดรเจน ฮีเลียม มีเทน"})},
            {"neptune",new("ดาวเนปจูน","ดาวยักษ์น้ำแข็ง","ไฮโดรเจน ฮีเลียม และมีเทน",new[]{"บริเวณแก่น","ชั้นของไหลหนาแน่น","ชั้นบรรยากาศ"},new[]{"คาดว่ามีหินและวัสดุหนัก","น้ำ แอมโมเนีย และมีเทนในสภาวะความดันสูง","ไฮโดรเจน ฮีเลียม มีเทน"})},
            {"moon",new("ดวงจันทร์","บริวารของโลก","เอกโซสเฟียร์เบาบาง",new[]{"แก่น","แมนเทิล","เปลือก"},new[]{"แก่นโลหะขนาดเล็ก","ชั้นหินซิลิเกต","ชั้นหินแข็งด้านนอก"})}
        };
        readonly Transform head;readonly AudioSource voice;GameObject root,model;readonly List<Material> mats=new();readonly List<Mesh> meshes=new();readonly List<TextMesh> buttons=new();readonly List<Transform> parts=new();readonly List<TextMesh> labels=new();readonly List<LineRenderer> leaders=new();TextMesh info;Spec spec;string id;int mode,selected=-1,hover=-1;float dwell;bool latched,spread,names=true;Vector3 anchor;Quaternion rotation;
        public bool IsOpen=>root!=null;
        public PlanetInspector(Transform head){this.head=head;voice=head.gameObject.AddComponent<AudioSource>();voice.spatialBlend=0;voice.playOnAwake=false;voice.volume=.82f;}
        public bool IsSpeaking=>voice.isPlaying;
        public void StopVoice(){voice.Stop();}
        public void Replay(){voice.Stop();voice.clip=Resources.Load<AudioClip>("Audio/VO/"+id);if(voice.clip!=null)voice.Play();}
        public void Open(string key){Close();if(!Data.TryGetValue(key,out spec))return;id=key;mode=0;selected=-1;spread=false;names=true;anchor=head.position+head.forward*2.3f;rotation=head.rotation;Show();}
        public void Close(){StopVoice();Clear();root=null;}
        void Clear(){if(root!=null){root.SetActive(false);Object.Destroy(root);}foreach(var m in mats)Object.Destroy(m);foreach(var mesh in meshes)Object.Destroy(mesh);mats.Clear();meshes.Clear();buttons.Clear();parts.Clear();labels.Clear();leaders.Clear();hover=-1;dwell=0;latched=false;}
        TextMesh Label(string value,Vector3 pos,float size,bool button=false){var t=new GameObject("Thai label").AddComponent<TextMesh>();t.transform.SetParent(root.transform,false);t.transform.localPosition=pos;t.text=value;t.fontSize=64;t.characterSize=size;t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.color=new Color(.86f,.95f,1);MissionDirector.ApplyFont(t);if(button)buttons.Add(t);return t;}
        void Button(string value,float x,float y){Label(value,new Vector3(x,y,0),.017f,true);}
        Material Mat(Color c,Texture2D tex=null){var m=Visuals.Material(tex,c,true);mats.Add(m);return m;}
        Transform Sphere(float d,Color c,Texture2D tex){var g=GameObject.CreatePrimitive(PrimitiveType.Sphere);Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(model.transform,false);g.transform.localScale=Vector3.one*d;g.GetComponent<Renderer>().sharedMaterial=Mat(c,tex);return g.transform;}
        // Concentric half-shells, radial thickness deliberately illustrative.
        Mesh HalfShell(float inner,float outer){
            const int N=48,R=20;var v=new List<Vector3>();var tri=new List<int>();
            for(int side=0;side<2;side++){float radius=side==0?outer:inner;int start=v.Count;
                for(int j=0;j<=R;j++){float theta=(Mathf.PI*.5f)*j/R;for(int i=0;i<=N;i++){float a=2*Mathf.PI*i/N;v.Add(new Vector3(radius*Mathf.Sin(theta)*Mathf.Cos(a),radius*Mathf.Sin(theta)*Mathf.Sin(a),radius*Mathf.Cos(theta)));}}
                for(int j=0;j<R;j++)for(int i=0;i<N;i++){int a=start+j*(N+1)+i,b=a+N+1;if(side==0){tri.Add(a);tri.Add(b);tri.Add(a+1);tri.Add(a+1);tri.Add(b);tri.Add(b+1);}else{tri.Add(a);tri.Add(a+1);tri.Add(b);tri.Add(a+1);tri.Add(b+1);tri.Add(b);}}}
            int k=v.Count;for(int i=0;i<=N;i++){float a=2*Mathf.PI*i/N;Vector3 dir=new(Mathf.Cos(a),Mathf.Sin(a),0);v.Add(dir*inner);v.Add(dir*outer);}
            for(int i=0;i<N;i++){int a=k+i*2;tri.Add(a);tri.Add(a+1);tri.Add(a+2);tri.Add(a+1);tri.Add(a+3);tri.Add(a+2);}
            var mesh=new Mesh{name="Schematic half shell"};mesh.SetVertices(v);mesh.SetTriangles(tri,0);mesh.RecalculateNormals();mesh.RecalculateBounds();meshes.Add(mesh);return mesh;
        }
        void Show(){
            Clear();root=new GameObject("Planet Observatory");root.transform.SetPositionAndRotation(anchor,rotation);PresentationPolish.Panel(root.transform,2.55f,1.65f);
            model=new GameObject("Focused planet");model.transform.SetParent(root.transform,false);model.transform.localPosition=new Vector3(0,.16f,0);
            Label(spec.name+" | "+spec.kind,new Vector3(0,.68f,0),.028f);info=Label("",new Vector3(0,-.30f,0),.016f);
            Button("ทั้งดวง",-.88f,-.47f);Button("ระยะใกล้",-.30f,-.47f);Button("โครงสร้างภายใน",.30f,-.47f);Button("บรรยากาศ",.88f,-.47f);
            Button("ดวงจันทร์",-.91f,-.66f);Button("กลับสำรวจ",.91f,-.66f);
            if(mode==2){
                Color[] colors={new Color(1,.83f,.28f),new Color(.94f,.42f,.15f),new Color(.56f,.29f,.21f),new Color(.32f,.62f,.83f)};
                for(int i=0;i<spec.layers.Length;i++){
                    var g=new GameObject(spec.layers[i]);g.transform.SetParent(model.transform,false);g.AddComponent<MeshFilter>().sharedMesh=HalfShell(.39f*i/spec.layers.Length,.39f*(i+1)/spec.layers.Length);g.AddComponent<MeshRenderer>().sharedMaterial=Mat(colors[i]);parts.Add(g.transform);
                    float y=.43f-i*.16f;var t=Label(spec.layers[i],new Vector3(-.92f,y,0),.018f,true);labels.Add(t);
                    var l=new GameObject("Structure leader").AddComponent<LineRenderer>();l.transform.SetParent(root.transform,false);l.useWorldSpace=false;l.positionCount=3;l.widthMultiplier=.005f;l.sharedMaterial=Mat(colors[i]);leaders.Add(l);
                }
                Button(spread?"รวมชั้น":"แยกชั้น",-.30f,-.66f);Button(names?"ซ่อนชื่อ":"แสดงชื่อ",.30f,-.66f);
                info.text="เลือกชื่อชั้น | สีและความหนาเป็นแบบจำลอง";
                RefreshLayers();
            }else{
                string texture=id=="venus"&&Resources.Load<Texture2D>("Planets/venus_atmosphere")!=null?"venus_atmosphere":id;
                Sphere(mode==1 ? .92f : .68f,Color.white,Resources.Load<Texture2D>("Planets/"+texture));
                if(mode==3){var shell=Sphere(.79f,Color.white,null);var mat=new Material(Resources.Load<Shader>("SolarShell"));mats.Add(mat);mat.SetColor("_Tint",id=="venus"?new Color(.95f,.72f,.38f,.75f):id=="sun"?new Color(1,.44f,.12f,.85f):new Color(.24f,.58f,1,.65f));mat.SetFloat("_Solar",1);shell.GetComponent<Renderer>().sharedMaterial=mat;if(id=="mercury"||id=="moon")shell.gameObject.SetActive(false);info.text=spec.air+"\nภาพประกอบ ไม่ใช่ความหนาบรรยากาศจริง";}
                else info.text=mode==1?"มุมมองขยาย | มองปุ่มเพื่อเปลี่ยนระดับ":"เลือกสำรวจพื้นผิว โครงสร้างภายใน หรือบรรยากาศ";
            }
            Button("ฟังความรู้ / หยุด",.89f,.47f);
        }
        void RefreshLayers(){for(int i=0;i<parts.Count;i++){bool shown=selected<0||selected==i;parts[i].gameObject.SetActive(shown);parts[i].localPosition=new Vector3(spread?(.08f+.14f*i):.28f,0,0);labels[i].gameObject.SetActive(names);leaders[i].gameObject.SetActive(names&&shown);float rr=.39f*(i+.5f)/parts.Count;Vector3 p=model.transform.localPosition+parts[i].localPosition+new Vector3(-rr*.7f,rr*.7f,-.01f);Vector3 q=labels[i].transform.localPosition+Vector3.right*.30f;leaders[i].SetPositions(new[]{p,new Vector3(q.x+.13f,q.y,0),q});}}
        public void Tick(float dt,bool active){
            if(!IsOpen||!active)return;if(mode!=2)model.transform.Rotate(Vector3.up,dt*7,Space.Self);
            int hit=-1;float best=4;for(int i=0;i<buttons.Count;i++){if(!buttons[i].gameObject.activeSelf)continue;float a=Vector3.Angle(head.forward,buttons[i].transform.position-head.position);if(a<best){best=a;hit=i;}}
            if(hit!=hover){hover=hit;dwell=0;latched=false;}if(hit>=0&&!latched)dwell+=dt;for(int i=0;i<buttons.Count;i++)buttons[i].color=i==hit?Color.cyan:new Color(.86f,.95f,1);
            if(hit<0||latched||dwell<1.3f)return;latched=true;
            if(hit==buttons.Count-1){if(voice.isPlaying)StopVoice();else Replay();return;}
            if(hit<4){mode=hit;selected=-1;Show();hover=hit;latched=true;return;}
            if(hit==4){StopVoice();id="moon";spec=Data[id];mode=0;selected=-1;Show();if(new OperatorSettings().AutoNarration)Replay();return;}
            if(hit==5){Close();return;}
            if(mode!=2)return;int i=hit-6;
            if(i<parts.Count){selected=selected==i?-1:i;info.text=selected<0?"แสดงทุกชั้น | แบบจำลอง":spec.layers[i]+" | "+spec.detail[i];RefreshLayers();}
            else if(i==parts.Count){spread=!spread;buttons[hit].text=spread?"รวมชั้น":"แยกชั้น";RefreshLayers();}
            else {names=!names;buttons[hit].text=names?"ซ่อนชื่อ":"แสดงชื่อ";RefreshLayers();}
        }
    }
}
