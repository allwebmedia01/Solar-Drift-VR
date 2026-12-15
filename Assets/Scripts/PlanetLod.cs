using UnityEngine;
namespace SolarDrift {
    public sealed class PlanetLod:MonoBehaviour{
        MeshFilter filter;Mesh high,medium,low;float radius,check;Camera cameraRef;int level=-1;
        public void Configure(MeshFilter f,float r,Mesh a,Mesh b,Mesh c){filter=f;radius=r;high=a;medium=b;low=c;}
        void LateUpdate(){
            check+=Time.unscaledDeltaTime;if(check<.25f||filter==null)return;check=0;
            if(cameraRef==null)cameraRef=Camera.main;if(cameraRef==null)return;
            float relative=Vector3.Distance(cameraRef.transform.position,transform.position)/Mathf.Max(radius,.01f);
            int next=relative<7?0:relative<20?1:2;
            if(level==next)return;level=next;filter.sharedMesh=next==0?high:next==1?medium:low;
        }
    }
}