using UnityEngine;
namespace SolarDrift {
    // Stylized procedural EVA glove, not a scan or a tracked finger mesh.
    static class EvaGlove {
        public static void Create(Transform root,bool left){
            var fabric=Visuals.Material(null,new Color(.78f,.79f,.77f),true);
            var dark=Visuals.Material(null,new Color(.11f,.14f,.17f),true);
            var metal=Visuals.Material(null,new Color(.37f,.43f,.46f),true);
            var marker=Visuals.Material(null,new Color(.12f,.74f,.85f),true);
            Part(root,PrimitiveType.Sphere,"Palm",new Vector3(0,0,0),new Vector3(.083f,.046f,.12f),fabric);
            Part(root,PrimitiveType.Cylinder,"Wrist seal",new Vector3(0,0,-.09f),new Vector3(.085f,.038f,.085f),dark,Quaternion.Euler(90,0,0));
            Part(root,PrimitiveType.Cube,"Thruster housing",new Vector3(0,.028f,-.035f),new Vector3(.073f,.023f,.065f),metal);
            Part(root,PrimitiveType.Cube,"Status light",new Vector3(0,.041f,-.035f),new Vector3(.034f,.003f,.012f),marker);
            for(int i=0;i<4;i++){
                float x=(i-1.5f)*.019f;float length=(i==0||i==3) ? .045f : .055f;
                Part(root,PrimitiveType.Capsule,"Finger "+i,new Vector3(x,-.009f,.068f),new Vector3(.018f,length*.55f,.018f),fabric,Quaternion.Euler(73,0,0));
                Part(root,PrimitiveType.Sphere,"Knuckle",new Vector3(x,.015f,.039f),new Vector3(.019f,.017f,.022f),dark);
            }
            float sign=left?-1:1;
            Part(root,PrimitiveType.Capsule,"Thumb",new Vector3(sign*.044f,-.012f,.024f),new Vector3(.023f,.033f,.023f),fabric,Quaternion.Euler(65,0,-sign*45));
        }
        static void Part(Transform root,PrimitiveType shape,string name,Vector3 pos,Vector3 scale,Material mat,Quaternion rot=default){
            var g=GameObject.CreatePrimitive(shape);g.name=name;Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(root,false);g.transform.localPosition=pos;g.transform.localScale=scale;g.transform.localRotation=rot==default?Quaternion.identity:rot;g.GetComponent<Renderer>().sharedMaterial=mat;
        }
    }
}
