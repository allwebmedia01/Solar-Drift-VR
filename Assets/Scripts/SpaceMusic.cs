using UnityEngine;
namespace SolarDrift {
    // Original generated soundscape: two quiet, seamless synthesized layers.
    public sealed class SpaceMusic {
        readonly AudioSource low,high,recorded;readonly OperatorSettings settings=new OperatorSettings();
        public SpaceMusic(Transform head){
            var clip=Resources.Load<AudioClip>("Audio/Music/cosmic-drift");if(clip!=null){recorded=head.gameObject.AddComponent<AudioSource>();recorded.clip=clip;recorded.loop=true;recorded.spatialBlend=0;recorded.playOnAwake=false;recorded.volume=0;recorded.Play();return;}
            low=Layer(head,"Deep space pad",new float[]{55,82.5f,110},16);
            high=Layer(head,"Outer system pad",new float[]{73.5f,110,147},16);
        }
        AudioSource Layer(Transform head,string name,float[] notes,int seconds){
            const int rate=22050;int count=rate*seconds;var samples=new float[count];
            for(int i=0;i<count;i++){
                float t=i/(float)rate;float v=0;
                for(int n=0;n<notes.Length;n++){
                    float f=Mathf.Round(notes[n]*seconds)/seconds;
                    float envelope=.65f+.35f*Mathf.Cos(2*Mathf.PI*t/seconds+n*2);
                    v+=Mathf.Sin(2*Mathf.PI*f*t)*envelope/(notes.Length*4);
                }
                samples[i]=v*.5f;
            }
            var clip=AudioClip.Create(name,count,1,rate,false);clip.SetData(samples,0);
            var a=head.gameObject.AddComponent<AudioSource>();a.clip=clip;a.loop=true;a.spatialBlend=0;a.volume=0;a.Play();return a;
        }
        public void Tick(float dt,bool near,float au,bool duck){
            if(recorded!=null){float target=settings.MusicVolume*(duck ? .22f : 1f);recorded.volume=Mathf.MoveTowards(recorded.volume,target,dt*.6f);return;}
            float blend=Mathf.Clamp01(au/15);
            float gain=(near ? .12f : .07f)*(duck ? .22f : 1)*(settings.MusicVolume/.32f);
            low.volume=Mathf.MoveTowards(low.volume,gain*(1-blend),dt*.06f);
            high.volume=Mathf.MoveTowards(high.volume,gain*blend,dt*.06f);
        }
    }
}
