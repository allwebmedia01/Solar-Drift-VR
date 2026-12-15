using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    // Recorded clips are optional. Missing clips use authored, timed text.
    public sealed class AstraVoice {
        struct Prompt {public string id;public int priority;public float ttl;}
        readonly AudioSource source;readonly OperatorSettings settings;
        readonly List<Prompt> pending=new();readonly Dictionary<string,float> last=new();
        readonly Dictionary<string,string> text=new(){
            {"launch","เริ่มสำรวจได้เลย เลือกดาวจากแผนที่และใช้มือขับเคลื่อน"},
            {"brake","ใกล้พื้นผิวแล้ว ลดความเร็วและเบรกก่อนสแกน"},
            {"energy","พักเครื่องขับเคลื่อนเพื่อฟื้นพลังงาน"},
            {"one_minute","เหลือเวลาไม่ถึงหนึ่งนาที เตรียมสรุปภารกิจ"},
            {"correct","ถูกต้อง บันทึกความรู้เรียบร้อย"},
            {"retry","ลองสังเกตคำอธิบายแล้วเลือกอีกครั้ง"},
            {"chapter_1","สำรวจต่อเพื่อเปรียบเทียบดาวเคราะห์ชั้นในและชั้นนอก"},
            {"chapter_2","ลองสำรวจดาวยักษ์และบริวารของดาว"},
            {"chapter_3","สำรวจครบแล้ว ลองเปิดห้องทดลองจักรวาล"}
        };
        float clock,captionTime;string caption="",playing="";
        public string Caption=>caption;
        public bool IsSpeaking=>source.isPlaying;
        public bool HasCaption=>captionTime>0;
        public AstraVoice(Transform head,OperatorSettings settings){this.settings=settings;source=head.gameObject.AddComponent<AudioSource>();source.spatialBlend=0;source.playOnAwake=false;source.volume=.78f;}
        public void Queue(string id,int priority){
            if(!text.ContainsKey(id)||playing==id||pending.Exists(p=>p.id==id))return;
            if(last.TryGetValue(id,out float t)&&clock-t<12)return;
            if(pending.Count>=6){int lowest=0;for(int i=1;i<pending.Count;i++)if(pending[i].priority<pending[lowest].priority)lowest=i;if(pending[lowest].priority>=priority)return;pending.RemoveAt(lowest);}
            pending.Add(new Prompt{id=id,priority=priority,ttl=12});
        }
        public void Tick(float dt,bool allowed,bool competing){
            clock+=dt;captionTime=Mathf.Max(0,captionTime-dt);
            for(int i=pending.Count-1;i>=0;i--){var p=pending[i];p.ttl-=dt;if(p.ttl<=0)pending.RemoveAt(i);else pending[i]=p;}
            if(!allowed||competing||!settings.Voice){if(source.isPlaying)source.Stop();playing="";captionTime=0;return;}
            if(source.isPlaying||captionTime>0)return;playing="";if(pending.Count==0)return;
            int best=0;for(int i=1;i<pending.Count;i++)if(pending[i].priority>pending[best].priority)best=i;
            var next=pending[best];pending.RemoveAt(best);playing=next.id;last[next.id]=clock;caption=text[next.id];
            source.clip=Resources.Load<AudioClip>("Audio/VO/astra_"+next.id);captionTime=source.clip==null?4:Mathf.Max(2,source.clip.length);
            if(source.clip!=null)source.Play();
        }
        public void Stop(){source.Stop();playing="";captionTime=0;}
        public void Reset(){Stop();pending.Clear();last.Clear();clock=0;}
    }
}
