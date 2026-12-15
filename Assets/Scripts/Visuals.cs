using UnityEngine;
namespace SolarDrift {
    static class Visuals {
        public static Material Material(Texture2D tex,Color tint,bool emissive) {
            var shader=Resources.Load<Shader>("SolarSurface");
            var m=new Material(shader); m.SetTexture("_MainTex",tex!=null?tex:Texture2D.whiteTexture);
            m.SetColor("_Tint",tint); m.SetFloat("_Emissive",emissive?1:0); return m;
        }
        public static Texture2D PlanetTexture(PlanetData p) {
            const int w=512,h=256;
            var t=new Texture2D(w,h,TextureFormat.RGBA32,true); var pixels=new Color32[w*h];
            bool gas=p.Id=="jupiter"||p.Id=="saturn"||p.Id=="uranus"||p.Id=="neptune";
            for(int y=0;y<h;y++) for(int x=0;x<w;x++) {
                float u=x/(float)(w-1), v=y/(float)(h-1), a=u*Mathf.PI*2;
                float sx=Mathf.Cos(a)*3, sy=Mathf.Sin(a)*3;
                float n=Mathf.PerlinNoise(sx+12+v*4,sy+17+v*7);
                float fine=Mathf.PerlinNoise(sx*5+30+v*17,sy*5+30+v*11);
                float k=gas? .5f+.34f*Mathf.Sin(v*82+n*3)+.13f*fine : Mathf.Clamp01(n*.8f+fine*.35f);
                Color c=Color.Lerp(p.Dark,p.Light,k);
                if(p.Id=="earth") {
                    c=n>.52f?Color.Lerp(new Color(.12f,.27f,.09f),new Color(.54f,.44f,.22f),fine):Color.Lerp(p.Dark,new Color(.08f,.27f,.46f),fine);
                    float cloud=Mathf.PerlinNoise(sx*2+v*9+11,sy*2+v*6+23);
                    c=Color.Lerp(c,Color.white,Mathf.Clamp01((cloud-.61f)*2.8f));
                    c=Color.Lerp(c,Color.white,Mathf.SmoothStep(0,1,Mathf.Clamp01((Mathf.Abs(v-.5f)-.40f)*10)));
                }
                if(p.Id=="jupiter") {
                    float du=Mathf.Min(Mathf.Abs(u-.7f),1-Mathf.Abs(u-.7f));
                    float oval=du*du/.009f+(v-.35f)*(v-.35f)/.0012f;
                    c=Color.Lerp(c,new Color(.68f,.27f,.14f),Mathf.Clamp01((1-oval)*2));
                }
                pixels[y*w+x]=c;
            }
            t.SetPixels32(pixels); t.Apply(true,true); t.wrapModeU=TextureWrapMode.Repeat; t.wrapModeV=TextureWrapMode.Clamp; return t;
        }
        public static void Rings(Transform parent,float r) {
            const int n=160; var vertices=new Vector3[(n+1)*2]; var uv=new Vector2[vertices.Length]; var tris=new int[n*6];
            for(int i=0;i<=n;i++) {
                float a=i*Mathf.PI*2/n; var dir=new Vector3(Mathf.Cos(a),0,Mathf.Sin(a));
                vertices[i*2]=dir*r*1.24f; vertices[i*2+1]=dir*r*2.25f; uv[i*2]=new Vector2(0,i/(float)n);uv[i*2+1]=new Vector2(1,i/(float)n);
                if(i==n) continue;
                int j=i*2,k=i*6; tris[k]=j;tris[k+1]=j+2;tris[k+2]=j+1;tris[k+3]=j+1;tris[k+4]=j+2;tris[k+5]=j+3;
            }
            var mesh=new Mesh {vertices=vertices,uv=uv,triangles=tris}; mesh.RecalculateNormals();mesh.RecalculateBounds();
            var g=new GameObject("Saturn rings");g.transform.SetParent(parent,false);g.AddComponent<MeshFilter>().sharedMesh=mesh;
            var tex=new Texture2D(256,1,TextureFormat.RGBA32,false);
            for(int i=0;i<256;i++) {
                float u=i/255f; float k=.35f+.26f*Mathf.Sin(u*170)+.2f*Mathf.Sin(u*310);
                float alpha=(u>.56f&&u<.62f)?0:Mathf.Clamp01(k+.18f);
                tex.SetPixel(i,0,new Color(.84f,.72f,.53f,alpha));
            }
            tex.Apply();tex.wrapMode=TextureWrapMode.Clamp;
            var ring=Resources.Load<Texture2D>("Planets/saturn_ring"); var m=Material(ring!=null?ring:tex,Color.white,false);m.SetFloat("_Cutoff",.18f);m.SetFloat("_Ring",1);
            g.AddComponent<MeshRenderer>().material=m;
        }
        // Artistic suit/electronic ambience, not sound recorded in vacuum.
        public static AudioClip Ambience(int seconds,int seed) {
            const int rate=22050; int length=seconds*rate; float[] samples=new float[length];
            int f=36+seed*3; int g=53+seed*5;
            for(int i=0;i<length;i++) {
                float t=i/(float)rate;
                samples[i]=.13f*Mathf.Sin(2*Mathf.PI*f*t)*(.6f+.4f*Mathf.Cos(2*Mathf.PI*t/seconds))
                    +.07f*Mathf.Sin(2*Mathf.PI*g*t)+.025f*Mathf.Sin(2*Mathf.PI*(g*2+1)*t);
            }
            var clip=AudioClip.Create("Synthetic ambience "+seed,length,1,rate,false);clip.SetData(samples,0);return clip;
        }
    }
}
