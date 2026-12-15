using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    public sealed class SatelliteSystem {
        sealed class Moon {
            public Transform globe, parent;
            public float radius, orbit, period, phase, inclination;
            public string name, fact;
        }
        readonly List<Moon> moons=new();
        public void Attach(string planet,Transform parent){
            switch(planet){
                case "earth": Add(parent,"moon","ดวงจันทร์",.355f,3.8f,27.3217f,35,5.1f,"แรงโน้มถ่วงของดวงจันทร์มีบทบาทสำคัญต่อปรากฏการณ์น้ำขึ้นน้ำลง");break;
                case "jupiter":
                    Add(parent,"io","ไอโอ",.43f,5.6f,1.769f,20,.05f,"แรงไทดัลจากดาวพฤหัสบดีทำให้ไอโอมีภูเขาไฟที่ยังคุกรุ่น");
                    Add(parent,"europa","ยูโรปา",.36f,7.6f,3.551f,165,.47f,"หลักฐานบ่งชี้ว่าใต้เปลือกน้ำแข็งของยูโรปาอาจมีมหาสมุทรน้ำเค็ม");break;
                case "saturn": Add(parent,"titan","ไททัน",.51f,9.2f,15.945f,230,.35f,"ไททันมีบรรยากาศหนาแน่นและมีทะเลสาบมีเทนและอีเทน");break;
            }
        }
        void Add(Transform parent,string id,string name,float radius,float orbit,float period,float phase,float inclination,string fact){
            var tex=Resources.Load<Texture2D>("Planets/"+id);if(tex==null)return;
            var g=GameObject.CreatePrimitive(PrimitiveType.Sphere);g.name=id;
            Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(parent,false);g.transform.localScale=Vector3.one*radius*2;
            g.GetComponent<Renderer>().material=Visuals.Material(tex,Color.white,false);
            moons.Add(new Moon{globe=g.transform,parent=parent,radius=radius,orbit=orbit,period=period,phase=phase,inclination=inclination,name=name,fact=fact});
        }
        public void Tick(double days){
            foreach(var m in moons){
                float angle=(float)((m.phase+days/m.period*360)%360);
                Quaternion plane=Quaternion.AngleAxis(m.inclination,Vector3.right);
                m.globe.localPosition=plane*new Vector3(Mathf.Cos(angle*Mathf.Deg2Rad)*m.orbit,0,Mathf.Sin(angle*Mathf.Deg2Rad)*m.orbit);
                // Synchronous rotation: the local forward direction faces the parent.
                m.globe.localRotation=Quaternion.LookRotation(-m.globe.localPosition,plane*Vector3.up);
            }
        }
        public void SetVisible(bool visible){foreach(var m in moons)m.globe.gameObject.SetActive(visible);}
        public void ResolveCollision(ref Vector3 next,Vector3 offset,ref Vector3 velocity){
            foreach(var m in moons){
                Vector3 d=next+offset-m.globe.position;float limit=m.radius+.55f;
                if(d.sqrMagnitude>=limit*limit)continue;
                Vector3 n=d.sqrMagnitude>.0001f?d.normalized:Vector3.up;
                next=m.globe.position+n*limit-offset;float inward=Vector3.Dot(velocity,n);if(inward<0)velocity-=n*inward;
            }
        }
        public bool TryInspect(Transform head,out string info){
            info=null;float best=4;
            foreach(var m in moons){
                Vector3 delta=m.globe.position-head.position;float distance=Mathf.Max(0,delta.magnitude-m.radius);
                if(distance>=best||Vector3.Angle(head.forward,delta)>18)continue;
                best=distance;info=m.name+" | คาบโคจร "+m.period.ToString("0.00")+" วันโลก\n"+m.fact;
            }
            return info!=null;
        }
    }
}
