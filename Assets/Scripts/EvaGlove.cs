using UnityEngine;
using UnityEngine.XR.Hands;
namespace SolarDrift {
    public sealed class EvaGlove:MonoBehaviour {
        readonly Transform[] fixedFingers=new Transform[9];
        readonly Transform[] segments=new Transform[14];
        static readonly XRHandJointID[][] Chains={
            new[]{XRHandJointID.ThumbProximal,XRHandJointID.ThumbDistal,XRHandJointID.ThumbTip},
            new[]{XRHandJointID.IndexProximal,XRHandJointID.IndexIntermediate,XRHandJointID.IndexDistal,XRHandJointID.IndexTip},
            new[]{XRHandJointID.MiddleProximal,XRHandJointID.MiddleIntermediate,XRHandJointID.MiddleDistal,XRHandJointID.MiddleTip},
            new[]{XRHandJointID.RingProximal,XRHandJointID.RingIntermediate,XRHandJointID.RingDistal,XRHandJointID.RingTip},
            new[]{XRHandJointID.LittleProximal,XRHandJointID.LittleIntermediate,XRHandJointID.LittleDistal,XRHandJointID.LittleTip}
        };
        public static EvaGlove Create(Transform root,bool left){
            var component=root.gameObject.AddComponent<EvaGlove>();
            var fabric=Visuals.Material(null,new Color(.83f,.84f,.80f),true);
            var dark=Visuals.Material(null,new Color(.11f,.14f,.17f),true);
            var metal=Visuals.Material(null,new Color(.37f,.43f,.46f),true);
            var marker=Visuals.Material(null,new Color(.12f,.74f,.85f),true);
            Part(root,PrimitiveType.Sphere,"Palm",new Vector3(0,0,0),new Vector3(.083f,.046f,.12f),fabric);
            Part(root,PrimitiveType.Cylinder,"Wrist seal",new Vector3(0,0,-.09f),new Vector3(.085f,.038f,.085f),dark,Quaternion.Euler(90,0,0));
            Part(root,PrimitiveType.Cube,"Thruster housing",new Vector3(0,.028f,-.035f),new Vector3(.073f,.023f,.065f),metal);
            Part(root,PrimitiveType.Cube,"Status light",new Vector3(0,.041f,-.035f),new Vector3(.034f,.003f,.012f),marker);
            for(int i=0;i<4;i++){
                float x=(i-1.5f)*.019f;float length=(i==0||i==3) ? .045f : .055f;
                component.fixedFingers[i*2]=Part(root,PrimitiveType.Capsule,"Controller finger",new Vector3(x,-.009f,.068f),new Vector3(.018f,length*.55f,.018f),fabric,Quaternion.Euler(73,0,0));
                component.fixedFingers[i*2+1]=Part(root,PrimitiveType.Sphere,"Knuckle",new Vector3(x,.015f,.039f),new Vector3(.019f,.017f,.022f),dark);
            }
            float sign=left?-1:1;
            component.fixedFingers[8]=Part(root,PrimitiveType.Capsule,"Thumb",new Vector3(sign*.044f,-.012f,.024f),new Vector3(.023f,.033f,.023f),fabric,Quaternion.Euler(65,0,-sign*45));
            for(int i=0;i<component.segments.Length;i++){component.segments[i]=Part(root,PrimitiveType.Capsule,"Tracked finger segment",Vector3.zero,Vector3.one*.015f,fabric);component.segments[i].gameObject.SetActive(false);}
            return component;
        }
        public void UpdatePose(DriftInput.Hand h,Transform origin){
            foreach(var f in fixedFingers)f.gameObject.SetActive(!h.articulated);
            int i=0;
            foreach(var chain in Chains)for(int j=0;j<chain.Length-1;j++){
                var t=segments[i++];
                if(!h.articulated||!h.trackedHand.GetJoint(chain[j]).TryGetPose(out Pose a)||!h.trackedHand.GetJoint(chain[j+1]).TryGetPose(out Pose b)){t.gameObject.SetActive(false);continue;}
                Vector3 p=origin.TransformPoint(a.position),q=origin.TransformPoint(b.position),delta=q-p;
                t.gameObject.SetActive(delta.sqrMagnitude>.000001f);
                if(delta.sqrMagnitude<=.000001f)continue;
                t.position=(p+q)*.5f;t.rotation=Quaternion.FromToRotation(Vector3.up,delta);
                t.localScale=new Vector3(.017f,Mathf.Max(.009f,delta.magnitude*.5f),.017f);
            }
        }
        static Transform Part(Transform root,PrimitiveType shape,string name,Vector3 pos,Vector3 scale,Material mat,Quaternion rot=default){
            var g=GameObject.CreatePrimitive(shape);g.name=name;Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(root,false);g.transform.localPosition=pos;g.transform.localScale=scale;g.transform.localRotation=rot==default?Quaternion.identity:rot;g.GetComponent<Renderer>().sharedMaterial=mat;return g.transform;
        }
    }
}
