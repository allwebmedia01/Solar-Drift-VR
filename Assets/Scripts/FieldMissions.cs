using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    // Optional authored EVA objectives, no physical rescue/robotics simulation.
    public sealed class FieldMissions {
        sealed class Site{public string name,lesson;public GameObject root;public TextMesh sign;public Transform[] points;public int step;public float dwell;public bool done;}
        readonly Transform head;readonly ExhibitionSuite exhibit;readonly List<Site> sites=new();readonly Material metal,active,solved;
        public FieldMissions(Transform h,ExhibitionSuite e){head=h;exhibit=e;metal=Visuals.Material(null,new Color(.38f,.46f,.55f),true);active=Visuals.Material(null,new Color(.18f,.9f,1),true);solved=Visuals.Material(null,new Color(.24f,.85f,.4f),true);}
        Transform Part(Transform root,PrimitiveType kind,Vector3 pos,Vector3 scale,Material m){var g=GameObject.CreatePrimitive(kind);Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(root,false);g.transform.localPosition=pos;g.transform.localScale=scale;g.GetComponent<Renderer>().sharedMaterial=m;return g.transform;}
        public void Attach(string id,Transform planet,float radius){
            string name,lesson;
            switch(id){
                case "earth":name="ซ่อมดาวเทียม";lesson="ดาวเทียมใช้แผงสุริยะ พลังงาน และเสาอากาศเพื่อสื่อสาร";break;
                case "mars":name="สำรวจตัวอย่างหิน";lesson="เครื่องมือบนยานสำรวจช่วยวิเคราะห์แร่และร่องรอยน้ำ";break;
                case "jupiter":name="ค้นหาสัญญาณยาน";lesson="จานสายอากาศส่งข้อมูลด้วยคลื่นแม่เหล็กไฟฟ้าได้ในสุญญากาศ";break;
                default:return;
            }
            var root=new GameObject(name);root.transform.SetParent(planet,false);root.transform.localPosition=new Vector3(radius+3.2f,.9f,0);
            var site=new Site{name=name,lesson=lesson,root=root,points=new Transform[3]};
            Part(root.transform,PrimitiveType.Cube,Vector3.zero,new Vector3(.36f,.26f,.35f),metal);
            if(id=="earth"){Part(root.transform,PrimitiveType.Cube,new Vector3(.48f,0,0),new Vector3(.58f,.04f,.28f),metal);Part(root.transform,PrimitiveType.Cube,new Vector3(-.48f,0,0),new Vector3(.58f,.04f,.28f),metal);}
            else if(id=="mars")Part(root.transform,PrimitiveType.Cylinder,new Vector3(0,-.21f,0),new Vector3(.45f,.04f,.45f),metal);
            else Part(root.transform,PrimitiveType.Sphere,new Vector3(0,.29f,0),new Vector3(.46f,.10f,.46f),metal);
            for(int i=0;i<3;i++)site.points[i]=Part(root.transform,PrimitiveType.Sphere,new Vector3((i-1)*.34f,.08f,-.25f),Vector3.one*.12f,i==0?active:metal);
            site.sign=new GameObject("Field mission marker").AddComponent<TextMesh>();site.sign.transform.SetParent(root.transform,false);site.sign.transform.localPosition=new Vector3(0,.65f,0);site.sign.anchor=TextAnchor.MiddleCenter;site.sign.alignment=TextAlignment.Center;site.sign.fontSize=48;site.sign.characterSize=.016f;site.sign.color=new Color(.3f,.95f,1);MissionDirector.ApplyFont(site.sign);site.sign.text=name;
            sites.Add(site);
        }
        public void SetVisible(bool value){foreach(var s in sites)s.root.SetActive(value);}
        public void Reset(){foreach(var s in sites){s.done=false;s.step=0;s.dwell=0;Refresh(s);}}
        void Refresh(Site s){for(int i=0;i<3;i++)s.points[i].GetComponent<Renderer>().sharedMaterial=i<s.step?solved:i==s.step?active:metal;s.sign.text=s.name+(s.done?" | สำเร็จ":"");}
        public bool Tick(float dt,float speed,out string info){
            info=null;Site nearest=null;float range=3.3f;
            foreach(var s in sites){Vector3 v=head.position-s.sign.transform.position;if(v.sqrMagnitude>.0001f)s.sign.transform.rotation=Quaternion.LookRotation(-v,Vector3.up);float d=Vector3.Distance(head.position,s.root.transform.position);if(d<range&&Vector3.Angle(head.forward,s.root.transform.position-head.position)<30){nearest=s;range=d;}}
            foreach(var s in sites)if(s!=nearest)s.dwell=0;
            if(nearest==null)return false;if(nearest.done){info=nearest.name+" | "+nearest.lesson;return true;}
            if(speed>.55f){nearest.dwell=0;info=nearest.name+" | เบรกก่อนสแกน";return true;}
            bool aim=Vector3.Angle(head.forward,nearest.points[nearest.step].position-head.position)<6;
            nearest.dwell=aim?nearest.dwell+dt:0;
            info=nearest.name+" | มองจุดสว่าง "+(nearest.step+1)+"/3 "+Mathf.FloorToInt(Mathf.Clamp01(nearest.dwell/1.5f)*100)+"%";
            if(nearest.dwell>=1.5f){nearest.step++;nearest.dwell=0;nearest.done=nearest.step==3;Refresh(nearest);if(nearest.done){exhibit.AddLab(nearest.name);info=nearest.name+" | "+nearest.lesson;}}
            return true;
        }
    }
}