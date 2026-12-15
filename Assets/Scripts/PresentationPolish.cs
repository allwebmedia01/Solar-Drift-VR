using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    static class PresentationPolish {
        static Mesh mesh;static Material panel,trim;
        public static GameObject Globe(Transform parent,float radius){
            if(mesh==null){
                const int u=96,v=48;var pos=new Vector3[(u+1)*(v+1)];var norm=new Vector3[pos.Length];var uv=new Vector2[pos.Length];var tris=new int[u*v*6];int k=0;
                for(int y=0;y<=v;y++)for(int x=0;x<=u;x++){
                    float theta=y*Mathf.PI/v,phi=x*Mathf.PI*2/u;
                    int i=y*(u+1)+x;Vector3 p=new(Mathf.Sin(theta)*Mathf.Cos(phi),Mathf.Cos(theta),Mathf.Sin(theta)*Mathf.Sin(phi));
                    pos[i]=norm[i]=p;uv[i]=new Vector2(x/(float)u,1-y/(float)v);
                    if(x<u&&y<v){int b=i+u+1;tris[k++]=i;tris[k++]=i+1;tris[k++]=b;tris[k++]=i+1;tris[k++]=b+1;tris[k++]=b;}
                }
                mesh=new Mesh{name="High-resolution planet globe",vertices=pos,normals=norm,uv=uv,triangles=tris};mesh.RecalculateBounds();
            }
            var g=new GameObject("High-resolution surface");g.transform.SetParent(parent,false);g.transform.localScale=Vector3.one*radius;g.AddComponent<MeshFilter>().sharedMesh=mesh;g.AddComponent<MeshRenderer>();return g;
        }
        public static void Panel(Transform parent,float width,float height){
            if(panel==null){panel=Visuals.Material(null,new Color(.025f,.055f,.085f),true);trim=Visuals.Material(null,new Color(.10f,.45f,.63f),true);}
            // Behind the models (some extend +0.4 m), not in front of text.
            Plate(parent,"Instrument backing",new Vector3(0,0,.48f),new Vector3(width,height,1),panel);
            Plate(parent,"Top trim",new Vector3(0,height*.5f,.475f),new Vector3(width,.009f,1),trim);
            Plate(parent,"Bottom trim",new Vector3(0,-height*.5f,.475f),new Vector3(width,.009f,1),trim);
        }
        static void Plate(Transform parent,string name,Vector3 pos,Vector3 scale,Material mat){
            var g=GameObject.CreatePrimitive(PrimitiveType.Quad);g.name=name;Object.Destroy(g.GetComponent<Collider>());g.transform.SetParent(parent,false);g.transform.localPosition=pos;g.transform.localScale=scale;g.GetComponent<Renderer>().sharedMaterial=mat;
        }
    }
}
