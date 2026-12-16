using UnityEngine;
namespace SolarDrift {
    static class Realism {
        public static Transform Sky(){
            var tex=Resources.Load<Texture2D>("Planets/nasa_deep_star_map");if(tex==null)tex=Resources.Load<Texture2D>("Planets/milky_way"); if(tex==null)return null;
            var g=GameObject.CreatePrimitive(PrimitiveType.Sphere);g.name="Milky Way 360"; Object.Destroy(g.GetComponent<Collider>());
            g.transform.localScale=Vector3.one*1000;
            g.GetComponent<Renderer>().material=Visuals.Material(tex,new Color(.65f,.65f,.65f),true);return g.transform;
        }
        public static void Decorate(PlanetData data,Transform axis,Material surface){
            if(data.Id=="sun")surface.SetFloat("_SolarMotion",1);
            if(data.Id=="jupiter"||data.Id=="saturn"||data.Id=="uranus"||data.Id=="neptune")surface.SetFloat("_GasMotion",1);
            if(data.Id=="earth"){
                surface.SetFloat("_OceanSpecular",1);
                var night=Resources.Load<Texture2D>("Planets/earth_night");if(night!=null){surface.SetTexture("_NightTex",night);surface.SetFloat("_NightStrength",.85f);}
                var cloud=Resources.Load<Texture2D>("Planets/earth_clouds");
                if(cloud!=null){var g=Shell(axis,data.Radius*1.015f,"Independent cloud layer",Color.white,false);var m=g.GetComponent<Renderer>().material;m.SetTexture("_MainTex",cloud);m.SetFloat("_Cloud",1);g.AddComponent<CloudDrift>();}
            }
            Color c;float scale;
            switch(data.Id){
                case "sun":c=new Color(1,.38f,.06f,.5f);scale=1.10f;break;
                case "earth":c=new Color(.16f,.48f,1,.55f);scale=1.045f;break;
                case "venus":c=new Color(1,.72f,.33f,.32f);scale=1.04f;break;
                case "mars":c=new Color(.8f,.3f,.12f,.15f);scale=1.02f;break;
                case "jupiter":case "saturn":c=new Color(.9f,.7f,.43f,.16f);scale=1.015f;break;
                case "uranus":case "neptune":c=new Color(.15f,.6f,1,.25f);scale=1.025f;break;
                default:return;
            }
            Shell(axis,data.Radius*scale,"Atmosphere / corona",c,data.Id=="sun");
        }
        static GameObject Shell(Transform axis,float radius,string name,Color tint,bool solar){
            var g=GameObject.CreatePrimitive(PrimitiveType.Sphere);g.name=name;Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(axis,false);g.transform.localScale=Vector3.one*radius*2;
            var m=new Material(Resources.Load<Shader>("SolarShell"));m.SetColor("_Tint",tint);m.SetFloat("_Solar",solar?1:0);g.GetComponent<Renderer>().material=m;return g;
        }
    }
    public class CloudDrift:MonoBehaviour{void Update(){transform.Rotate(Vector3.up,Time.deltaTime*2,Space.Self);}}
}
