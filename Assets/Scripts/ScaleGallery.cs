using UnityEngine;
using UnityEngine.XR;
namespace SolarDrift {
    public sealed class ScaleGallery {
        GameObject root; Vector3 saved;
        // Mean diameters in kilometres. Distance layout is deliberately not to scale.
        static readonly float[] Km={1392700,4879,12104,12742,6779,139820,116460,50724,49244};
        public bool Active=>root!=null&&root.activeSelf;
        public static bool TogglePressed(){
            var d=InputDevices.GetDeviceAtXRNode(XRNode.RightHand);
            return d.TryGetFeatureValue(CommonUsages.secondaryButton,out bool value)&&value;
        }
        public void Toggle(Transform rig,Transform head){
            if(Active){root.SetActive(false);rig.position=saved;return;}
            saved=rig.position;
            if(root==null)Create();
            root.SetActive(true);
            rig.position=new Vector3(0,0,-24)-head.localPosition;
        }
        void Create(){
            root=new GameObject("Relative diameter gallery");
            var data=PlanetCatalog.All;
            float x=-9;
            for(int i=0;i<data.Length;i++){
                float diameter=Km[i]/Km[3]*.12f;
                float r=diameter*.5f;
                x+=r;
                var g=GameObject.CreatePrimitive(PrimitiveType.Sphere);g.name=data[i].Name;
                Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(root.transform,false);
                g.transform.localPosition=new Vector3(x,r,0);g.transform.localScale=Vector3.one*diameter;
                var tex=Resources.Load<Texture2D>("Planets/"+data[i].Id);
                g.GetComponent<Renderer>().material=Visuals.Material(tex,Color.white,true);
                var label=new GameObject(data[i].Name+" label").AddComponent<TextMesh>();label.transform.SetParent(root.transform,false);
                label.transform.localPosition=new Vector3(x,-.45f,0);label.anchor=TextAnchor.UpperCenter;label.alignment=TextAlignment.Center;label.fontSize=64;label.characterSize=.04f;
                label.text=data[i].Name+"\n"+Km[i].ToString("N0")+" km";
                x+=r+1.7f;
            }
        }
    }
}
