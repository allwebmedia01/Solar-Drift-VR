using UnityEngine;
namespace SolarDrift {
    // Stationary world-space opening and debrief, no forced rotation or scripted flight.
    public sealed class FlightSequence {
        readonly Transform head;
        GameObject root;
        TextMesh action,other;
        AudioSource voice;
        int phase; // 0 = intro pending, 1 = intro, 2 = explore, 3 = debrief, 4 = explore after debrief
        int selected=-1;float dwell;
        public bool BlocksFlight=>phase==0||phase==1||phase==3;
        public string Status=>phase==3?"ภารกิจสำเร็จ | 900 XP":"SOLAR DRIFT VR | เตรียมออกสำรวจ";
        public FlightSequence(Transform head){this.head=head;}
        public void Reset(){Close();phase=0;}
        public int Tick(float dt,bool focused,bool complete){
            if(!focused)return 0;
            if(phase==0){Open(false);phase=1;}
            else if(phase==2&&complete){Open(true);phase=3;}
            if(phase!=1&&phase!=3)return 0;
            int hit=-1;float best=6;
            float a=Vector3.Angle(head.forward,action.transform.position-head.position);
            if(a<best){hit=0;best=a;}
            if(other!=null&&Vector3.Angle(head.forward,other.transform.position-head.position)<best)hit=1;
            if(hit!=selected){selected=hit;dwell=0;}
            if(hit>=0)dwell+=dt;else dwell=0;
            action.color=hit==0?new Color(.2f,1,.8f):Color.white;
            if(other!=null)other.color=hit==1?new Color(.2f,1,.8f):Color.white;
            string baseText=phase==1?"เริ่มภารกิจ":"เริ่มเกมใหม่";
            action.text=baseText+(hit==0?"  "+Mathf.FloorToInt(Mathf.Clamp01(dwell/1.5f)*100)+"%":"");
            if(other!=null)other.text="สำรวจต่อ"+(hit==1?"  "+Mathf.FloorToInt(Mathf.Clamp01(dwell/1.5f)*100)+"%":"");
            if(dwell<1.5f||hit<0)return 0;
            bool ending=phase==3;Close();phase=ending?4:2;return ending&&hit==0?2:1;
        }
        void Open(bool complete){
            root=new GameObject(complete?"Mission debrief":"EVA observation bay");
            Vector3 forward=Vector3.ProjectOnPlane(head.forward,Vector3.up).normalized;if(forward.sqrMagnitude<.1f)forward=Vector3.forward;
            root.transform.SetPositionAndRotation(head.position+forward*2,Quaternion.LookRotation(forward,Vector3.up));
            Text(new Vector3(0,.52f,0),complete?"SOLAR SYSTEM EXPLORER":"SOLAR DRIFT VR",.035f,new Color(.35f,.85f,1));
            Text(new Vector3(0,.24f,0),complete?"สำรวจครบ 9 จุดหมาย | 900 XP\nผ่านการทดลองและคำถามทั้ง 9 ภารกิจ":"ภารกิจสำรวจระบบสุริยะ\nจีบนิ้วหนึ่งมือหรือกด Grip เพื่อบิน\nจีบสองมือพร้อมกันเพื่อเบรก",.018f,Color.white);
            Text(new Vector3(0,-.56f,0),complete?"มองปุ่มค้าง 1.5 วินาที":"เล่นแบบนั่งหรือยืนนิ่ง | มองปุ่มค้าง 1.5 วินาที",.014f,new Color(.65f,.8f,.9f));
            action=Text(new Vector3(0,-.17f,0),complete?"เริ่มเกมใหม่":"เริ่มภารกิจ",.024f,Color.white);
            if(complete)PresentationPolish.Panel(root.transform,1.88f,1.34f);
            if(complete)other=Text(new Vector3(0,-.36f,0),"สำรวจต่อ",.023f,Color.white);
            // Slim procedural airlock frame around the view, leaving the solar system visible.
            if(!complete){
                for(int i=0;i<12;i++){
                    float a=i*Mathf.PI*2/12,b=(i+1)*Mathf.PI*2/12;
                    Vector3 p=new(Mathf.Cos(a)*1.18f,Mathf.Sin(a)*.86f,0.28f),q=new(Mathf.Cos(b)*1.18f,Mathf.Sin(b)*.86f,.28f);
                    var g=GameObject.CreatePrimitive(PrimitiveType.Cube);Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(root.transform,false);
                    g.transform.localPosition=(p+q)*.5f;g.transform.localRotation=Quaternion.FromToRotation(Vector3.up,q-p);g.transform.localScale=new Vector3(.10f,(q-p).magnitude,.13f);
                    g.GetComponent<Renderer>().material=Visuals.Material(null,new Color(.16f,.24f,.30f),true);
                }
            }
            voice=root.AddComponent<AudioSource>();voice.clip=Resources.Load<AudioClip>("Audio/VO/"+(complete?"complete":"intro"));voice.spatialBlend=0;voice.volume=.8f;voice.playOnAwake=false;if(voice.clip!=null)voice.Play();
        }
        TextMesh Text(Vector3 pos,string value,float size,Color color){
            var t=new GameObject("Briefing").AddComponent<TextMesh>();t.transform.SetParent(root.transform,false);t.transform.localPosition=pos;
            t.text=value;t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.fontSize=64;t.characterSize=size;t.color=color;MissionDirector.ApplyFont(t);return t;
        }
        void Close(){if(root!=null){root.SetActive(false);Object.Destroy(root);}root=null;action=other=null;selected=-1;dwell=0;}
    }
}
