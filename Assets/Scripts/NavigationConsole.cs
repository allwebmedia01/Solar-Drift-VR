using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    public sealed class NavigationConsole {
        sealed class Entry { public PlanetData data; public Transform body,marker; public TextMesh row; }
        readonly List<Entry> entries=new();
        readonly Transform head,wrist,guide;
        readonly TextMesh guideLabel;
        readonly MissionDirector missions;
        GameObject panel;TextMesh detail,close,clear,advanced,workbench,inspect; bool advancedRequested,workbenchRequested; string inspectRequest;Entry target;
        int hover=-1;float dwell;bool latched;
        public bool IsOpen=>panel!=null;
        public bool HasTarget=>target!=null;
        public bool ConsumeInspectorRequest(out string id){id=inspectRequest;inspectRequest=null;return id!=null;}
        public bool ConsumeWorkbenchRequest(){bool r=workbenchRequested;workbenchRequested=false;return r;}
        public void SetTarget(string id){target=entries.Find(x=>x.data.Id==id);}
        public bool ConsumeAdvancedRequest(){bool result=advancedRequested;advancedRequested=false;return result;}
        public string Guidance=>target==null?"": "เป้าหมาย: "+target.data.Thai+" | "+Mathf.Max(0,Vector3.Distance(head.position,target.body.position)-target.data.Radius).ToString("0.0")+" m (จำลอง)";
        public NavigationConsole(Transform head,Transform wrist,MissionDirector missions){
            this.head=head;this.wrist=wrist;this.missions=missions;
            guide=new GameObject("Wrist navigation indicator").transform;guide.SetParent(wrist,false);guide.localPosition=new Vector3(0,.09f,-.02f);guide.localRotation=Quaternion.Euler(65,0,0);
            guideLabel=Label(guide,Vector3.zero,"NAV",.0028f);
            guide.gameObject.SetActive(false);
        }
        public void Register(PlanetData data,Transform body){entries.Add(new Entry{data=data,body=body});}
        public void Toggle(){if(IsOpen)Close();else Open();}
        public void Reset(){Close();target=null;advancedRequested=false;workbenchRequested=false;inspectRequest=null;}
        public void SetVisible(bool visible){guide.gameObject.SetActive(visible);}
        public void Close(){if(panel!=null){panel.SetActive(false);Object.Destroy(panel);}panel=null;hover=-1;dwell=0;latched=false;foreach(var e in entries){e.row=null;e.marker=null;}}
        TextMesh Label(Transform parent,Vector3 pos,string value,float size){
            var t=new GameObject("NAV label").AddComponent<TextMesh>();t.transform.SetParent(parent,false);t.transform.localPosition=pos;
            t.text=value;t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.fontSize=64;t.characterSize=size;t.color=new Color(.72f,.92f,1);
            MissionDirector.ApplyFont(t);return t;
        }
        void Open(){
            panel=new GameObject("Holographic navigation console");
            panel.transform.SetPositionAndRotation(head.position+head.forward*1.9f,head.rotation);
            var p=panel.transform;PresentationPolish.Panel(p,2.05f,1.49f);
            Label(p,new Vector3(0,.64f,0),"NAVIGATION | สมุดบันทึกดาราศาสตร์",.021f);
            Label(p,new Vector3(-.40f,.50f,0),"แผนที่วงโคจรย่อส่วน",.014f);
            for(int i=0;i<entries.Count;i++){
                var e=entries[i];int col=i/5,row=i%5;
                e.row=Label(p,new Vector3(.16f+col*.45f,.39f-row*.115f,0),"",.015f);
                var marker=GameObject.CreatePrimitive(PrimitiveType.Sphere);Object.Destroy(marker.GetComponent<Collider>());marker.transform.SetParent(p,false);marker.transform.localScale=Vector3.one*(i==0 ? .065f : .028f);marker.GetComponent<Renderer>().material=Visuals.Material(null,e.data.Light,true);e.marker=marker.transform;
            }
            detail=Label(p,new Vector3(0,-.25f,0),"มองชื่อดาวค้างเพื่อกำหนดเป้าหมาย",.015f);
            close=Label(p,new Vector3(.30f,-.49f,0),"กลับสู่การบิน",.019f);
            clear=Label(p,new Vector3(-.30f,-.49f,0),"ล้างเป้าหมาย",.019f);
            advanced=Label(p,new Vector3(-.49f,-.63f,0),"จักรวาล",.018f);
            workbench=Label(p,new Vector3(.49f,-.63f,0),"ศูนย์ทดลอง / ตั้งค่า",.017f);
            inspect=Label(p,new Vector3(0,-.39f,0),"สำรวจโครงสร้างดาวที่เลือก",.017f);
            Refresh();
        }
        void Refresh(){
            foreach(var e in entries){
                e.row.text=(missions.HasDiscovered(e.data.Id)?"✓ ":"○ ")+e.data.Thai+(e==target?" ◀":"");
                Vector3 v=e.body.position;float scale=.0045f;
                e.marker.localPosition=new Vector3(-.43f+v.x*scale,.12f+v.z*scale,0);
            }
            if(target!=null){var d=target.data;detail.text=d.Thai+" | "+d.Au.ToString("0.###")+" AU\n"+(missions.HasDiscovered(d.Id)?missions.Fact(d.Id):"สำรวจและตอบคำถามเพื่อปลดล็อกบันทึก");}
            else detail.text="มองชื่อดาวค้าง 1.3 วินาทีเพื่อกำหนดเป้าหมาย";
        }
        public void Tick(float dt,bool focused){
            if(!focused||!IsOpen)return;
            int hit=-1;float best=3.2f;
            for(int i=0;i<entries.Count+5;i++){
                Transform t=i<entries.Count?entries[i].row.transform:i==entries.Count?close.transform:i==entries.Count+1?clear.transform:i==entries.Count+2?advanced.transform:i==entries.Count+3?workbench.transform:inspect.transform;
                float angle=Vector3.Angle(head.forward,t.position-head.position);if(angle<best){best=angle;hit=i;}
            }
            if(hit!=hover){hover=hit;dwell=0;latched=false;}
            if(hit>=0&&!latched)dwell+=dt;
            foreach(var e in entries)e.row.color=new Color(.72f,.92f,1);
            if(hit>=0&&hit<entries.Count)entries[hit].row.color=Color.cyan;
            close.color=hit==entries.Count?Color.cyan:Color.white;clear.color=hit==entries.Count+1?Color.cyan:Color.white;advanced.color=hit==entries.Count+2?Color.cyan:Color.white;workbench.color=hit==entries.Count+3?Color.cyan:Color.white;inspect.color=target==null?Color.gray:hit==entries.Count+4?Color.cyan:Color.white;
            if(hit<0||latched||dwell<1.3f)return;
            latched=true;
            if(hit==entries.Count){Close();return;}
            if(hit==entries.Count+2){advancedRequested=true;Close();return;}
            if(hit==entries.Count+3){workbenchRequested=true;Close();return;}
            if(hit==entries.Count+4){if(target!=null){inspectRequest=target.data.Id;Close();}return;}
            if(hit==entries.Count+1)target=null;else target=entries[hit];
            Refresh();
        }
        public void UpdateGuide(float dt){
            if(target==null){guideLabel.text="NAV | มองแผนที่";return;}
            Vector3 local=head.InverseTransformDirection(target.body.position-head.position);
            float angle=Mathf.Atan2(local.x,local.z)*Mathf.Rad2Deg;
            string direction=Mathf.Abs(angle)<12?"ตรงหน้า":angle<0?"ซ้าย":"ขวา";
            guideLabel.text=target.data.Thai+"\n"+direction+" "+Mathf.Abs(angle).ToString("0")+"°";
        }
    }
}
