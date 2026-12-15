using System;
using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    public sealed class SpaceScenery {
        readonly GameObject root,belt,comet,flare;
        readonly LineRenderer dust,ion,arc;
        readonly Material dustMat,ionMat,flareMat;
        public SpaceScenery(){
            root=new GameObject("Astronomy phenomena");
            belt=new GameObject("Main asteroid belt");belt.transform.SetParent(root.transform,false);
            // A single combined mesh: visual population, not actual asteroid positions.
            var rng=new System.Random(71);var vertices=new List<Vector3>();var indices=new List<int>();
            Vector3[] unit={Vector3.up,Vector3.down,Vector3.left,Vector3.right,Vector3.forward,Vector3.back};
            int[] faces={0,4,3,0,3,5,0,5,2,0,2,4,1,3,4,1,5,3,1,2,5,1,4,2};
            for(int i=0;i<440;i++){
                float a=(float)rng.NextDouble()*Mathf.PI*2,r=35+(float)rng.NextDouble()*5;
                Vector3 center=new(Mathf.Cos(a)*r,((float)rng.NextDouble()-.5f)*1.9f,Mathf.Sin(a)*r);
                float size=.045f+(float)rng.NextDouble()*.11f;int start=vertices.Count;
                foreach(var v in unit)vertices.Add(center+v*size*(.65f+(float)rng.NextDouble()*.7f));
                foreach(int f in faces)indices.Add(start+f);
            }
            var mesh=new Mesh{name="Sparse illustrative belt"};mesh.SetVertices(vertices);mesh.SetTriangles(indices,0);mesh.RecalculateNormals();mesh.RecalculateBounds();
            belt.AddComponent<MeshFilter>().sharedMesh=mesh;belt.AddComponent<MeshRenderer>().material=Visuals.Material(null,new Color(.48f,.43f,.36f),false);
            comet=GameObject.CreatePrimitive(PrimitiveType.Sphere);UnityEngine.Object.Destroy(comet.GetComponent<Collider>());comet.name="Illustrative comet";comet.transform.SetParent(root.transform,false);comet.transform.localScale=Vector3.one*.23f;comet.GetComponent<Renderer>().material=Visuals.Material(null,new Color(.65f,.72f,.8f),false);
            dustMat=new Material(Resources.Load<Shader>("SpaceTrail"));dustMat.SetColor("_Tint",new Color(.68f,.62f,.48f,.48f));ionMat=new Material(dustMat);ionMat.SetColor("_Tint",new Color(.28f,.65f,1,.42f));flareMat=new Material(dustMat);flareMat.SetColor("_Tint",new Color(1,.36f,.08f,.7f));
            dust=Trail("Dust tail",dustMat,.28f,28);ion=Trail("Ion tail",ionMat,.17f,28);
            flare=new GameObject("Solar magnetic loop illustration");flare.transform.SetParent(root.transform,false);arc=Trail("Solar prominence",flareMat,.16f,48);arc.transform.SetParent(flare.transform,false);
            Tick(0,0,null,false);
        }
        LineRenderer Trail(string name,Material m,float width,int count){
            var g=new GameObject(name);g.transform.SetParent(root.transform,false);var l=g.AddComponent<LineRenderer>();l.useWorldSpace=true;l.positionCount=count;l.sharedMaterial=m;l.widthMultiplier=width;l.widthCurve=AnimationCurve.Linear(0,1,1,0.04f);l.numCapVertices=3;return l;
        }
        public void SetVisible(bool visible){root.SetActive(visible);}
        public void Tick(double days,float dt,Transform head,bool animate){
            belt.transform.localRotation=Quaternion.Euler(0,(float)(days*.14%360),0);
            float a=(float)(days*.9%360)*Mathf.Deg2Rad+.8f;
            Vector3 p=new(48*Mathf.Cos(a)-9,7*Mathf.Sin(a),26*Mathf.Sin(a));comet.transform.position=p;
            Vector3 away=p.normalized,tangent=new(-Mathf.Sin(a),0,Mathf.Cos(a));
            for(int i=0;i<dust.positionCount;i++){float t=i/(float)(dust.positionCount-1);dust.SetPosition(i,p+away*(t*7)-tangent*(t*t*2.2f));ion.SetPosition(i,p+away*(t*10));}
            float phase=(float)(days*.8);for(int i=0;i<arc.positionCount;i++){float t=i/(float)(arc.positionCount-1)*Mathf.PI;arc.SetPosition(i,new Vector3(3.5f*Mathf.Cos(t),5.0f+Mathf.Sin(t)*(2.5f+.35f*Mathf.Sin(phase)),2.4f));}
        }
        public bool TryInspect(Transform head,out string info){
            info=null;Vector3 toComet=comet.transform.position-head.position;
            if(toComet.magnitude<7&&Vector3.Angle(head.forward,toComet)<20){info="ดาวหาง | หางไอออนชี้ออกจากดวงอาทิตย์\nหางฝุ่นโค้งตามการเคลื่อนที่โดยประมาณ";return true;}
            float r=new Vector2(head.position.x,head.position.z).magnitude;
            if(r>35&&r<40&&Mathf.Abs(head.position.y)<2){info="แถบดาวเคราะห์น้อย | อยู่ระหว่างดาวอังคารและดาวพฤหัสบดี\nวัตถุหินจำนวนมาก แต่มีระยะห่างกันมาก";return true;}
            if(head.position.magnitude<12&&Vector3.Angle(head.forward,-head.position)<20){info="โครงสร้างพลาสมาดวงอาทิตย์ | สนามแม่เหล็กกำหนดรูปทรง\nภาพแสดงห่วงพลาสมาแบบจำลอง";return true;}
            return false;
        }
    }
}
