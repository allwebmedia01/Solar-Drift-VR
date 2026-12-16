using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
namespace SolarDrift {
    // Offline authored guidance; no cloud AI or microphone.
    public sealed class ExhibitionSuite {
        readonly MissionDirector missions;readonly NavigationConsole nav;readonly TextMesh hud;readonly AstraVoice astra; readonly OperatorSettings settings;
        readonly HashSet<string> bonuses=new();
        readonly string[][] routes={new[]{"earth","saturn"},new[]{"earth","mars","saturn","jupiter"},new[]{"sun","mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"}};
        int minutes,previousCount=-1;float remaining,elapsed,energy=100,noticeTime,guideTime;string notice="",hint="";
        bool ended,recorded,visible=true;int currentChapter=-1;float warningCooldown;bool lowWarned,timeWarned;public bool Started{get;private set;}
        public float SpeedFactor=>settings.Comfort ? .55f : 1f;
        public bool AstraSpeaking=>astra.IsSpeaking;
        public float DwellSeconds=>settings.Dwell;
        public OperatorSettings Settings=>settings;
        public string ChapterName=>currentChapter<0?"":new[]{"เตรียมตัว","ดาวเคราะห์ชั้นใน","ดาวเคราะห์ชั้นนอก","สำรวจจักรวาล"}[currentChapter];
        public bool Timed=>Started&&!ended&&minutes>0;
        public bool LowEnergy=>minutes>0&&!ended&&energy<8;
        public string Rank=>missions.DiscoveredCount==9?"Solar System Explorer":missions.DiscoveredCount>=6?"Senior Explorer":missions.DiscoveredCount>=3?"Astronomy Scout":"Space Cadet";
        public string Summary=>Rank+" | "+missions.Score+" XP\nค้นพบ "+missions.DiscoveredCount+"/9 | ภารกิจเสริม "+bonuses.Count+"\n"+Mathf.FloorToInt(elapsed/60)+" นาที "+Mathf.FloorToInt(elapsed%60)+" วินาที";
        public string Stats=>"รอบที่บันทึก "+PlayerPrefs.GetInt("sd.sessions",0)+" | XP สะสม "+PlayerPrefs.GetInt("sd.totalxp",0)+" | ดีที่สุด "+PlayerPrefs.GetInt("sd.best",0);
        public ExhibitionSuite(Transform head,MissionDirector missions,NavigationConsole nav){
            this.missions=missions;this.nav=nav;settings=new OperatorSettings();astra=new AstraVoice(head,settings);
            hud=new GameObject("ASTRA suit instrument").AddComponent<TextMesh>();hud.transform.SetParent(head,false);hud.transform.localPosition=new Vector3(0,.36f,1.5f);hud.anchor=TextAnchor.MiddleCenter;hud.alignment=TextAlignment.Center;hud.fontSize=56;hud.characterSize=.012f;hud.color=new Color(.56f,.9f,1);MissionDirector.ApplyFont(hud);hud.gameObject.SetActive(false);
        }
        public void Begin(int duration){minutes=duration;remaining=duration*60;elapsed=0;Started=true;ended=recorded=false;previousCount=-1;currentChapter=0;warningCooldown=0;lowWarned=timeWarned=false;astra.Reset();Notify("ASTRA | เริ่มภารกิจสำรวจ");astra.Queue("launch",3);}
        public void Reset(){Started=false;ended=recorded=false;minutes=0;elapsed=remaining=0;energy=100;bonuses.Clear();previousCount=-1;notice=hint="";currentChapter=-1;warningCooldown=0;lowWarned=timeWarned=false;astra.Reset();SetVisible(false);}
        public void SetVisible(bool value){visible=value;hud.gameObject.SetActive(value&&Started&&!ended);}
        public void SetComfort(bool comfort){settings.SetComfort(comfort);Notify(comfort?"โหมดสบาย: ลดความเร็ว":"โหมดมาตรฐาน");}
        public void Notify(string text){notice=text;noticeTime=4;}
        public void VoiceTick(float dt,bool allowed,bool competing){astra.Tick(dt,allowed,competing);}
        public void QuizFeedback(bool correct){astra.Queue(correct?"correct":"retry",correct?2:1);}
        public void StopVoice(){astra.Stop();}
        public bool Tick(float dt,bool active){
            if(!Started||ended||!active)return false;
            elapsed+=dt;noticeTime=Mathf.Max(0,noticeTime-dt);warningCooldown=Mathf.Max(0,warningCooldown-dt);
            if(minutes>0){remaining=Mathf.Max(0,remaining-dt);if(remaining<=60&&!timeWarned){timeWarned=true;astra.Queue("one_minute",3);Notify("ASTRA | เหลือเวลาไม่ถึงหนึ่งนาที");}}
            if(missions.DiscoveredCount!=previousCount){previousCount=missions.DiscoveredCount;string[] route=routes[minutes<=5?0:minutes==10?1:2];
                if(minutes>0)foreach(string id in route)if(!missions.HasDiscovered(id)){nav.SetTarget(id);break;}
                int next=previousCount<1?0:previousCount<5?1:previousCount<9?2:3;
                if(next!=currentChapter){currentChapter=next;astra.Queue("chapter_"+next,2);}
                if(previousCount>0){Notify("ASTRA | "+Rank+" | ค้นพบ "+previousCount+"/9");
                    if(previousCount>=3)PlayerPrefs.SetInt("sd.badge.scout",1);if(previousCount>=6)PlayerPrefs.SetInt("sd.badge.senior",1);if(previousCount==9)PlayerPrefs.SetInt("sd.badge.explorer",1);}
            }
            if(minutes>0&&remaining<=0){ended=true;return true;}return false;
        }
        public void UpdateSuit(float dt,bool thrust,bool boost,float clearance){
            if(!Started||ended)return;
            if(minutes>0)energy=Mathf.Clamp(energy+(thrust?-(boost?2.4f:.8f):2f)*dt,0,100);
            if(clearance<1.1f&&thrust&&warningCooldown<=0){Notify("ASTRA | ใกล้พื้นผิว ลดความเร็ว");astra.Queue("brake",4);warningCooldown=12;}
            if(minutes>0&&energy<8&&!lowWarned){lowWarned=true;astra.Queue("energy",3);Notify("ASTRA | พักเครื่องขับเคลื่อนเพื่อฟื้นพลังงาน");}if(energy>25)lowWarned=false;
        }
        public void Guide(PlanetData p,float distance,float speed,float dt,bool busy){
            if(!Started||ended)return;guideTime+=dt;
            if(guideTime>=.4f){guideTime=0;hint=distance<4.5f?(speed>.7f?"เบรกเพื่อสแกน "+p.Thai:"มอง "+p.Thai+" ค้าง 3 วินาที"):distance<9?"กำลังเข้าใกล้ "+p.Thai:"เปิดแผนที่เพื่อเลือกดาวเป้าหมาย";
                string clock=minutes==0?"สำรวจอิสระ":Mathf.CeilToInt(remaining/60)+" นาที | O2 จำลอง "+(remaining/(minutes*60)*100).ToString("0")+"% | พลังงาน "+energy.ToString("0")+"%";
                hud.text="ASTRA | "+clock+"\n"+(noticeTime>0?notice:hint);if(astra.HasCaption)hud.text="ASTRA | "+clock+"\n"+astra.Caption;
            }hud.gameObject.SetActive(visible&&!busy&&(noticeTime>0||astra.HasCaption||distance<9||Timed));
        }
        public void Observe(string info){if(!Started||ended)return;string id=info.Split('|')[0].Trim();if(bonuses.Add(id))Notify("บันทึกการค้นพบเสริม: "+id);}
        public void AddLab(string id){if(Started&&!ended&&bonuses.Add(id)){Notify("บันทึกการทดลอง: "+id);if(bonuses.Count>=5)PlayerPrefs.SetInt("sd.badge.researcher",1);}}
        public void Capture(){try{string dir=Path.Combine(Application.persistentDataPath,"Photos");Directory.CreateDirectory(dir);ScreenCapture.CaptureScreenshot(Path.Combine(dir,DateTime.Now.ToString("yyyyMMdd-HHmmss-fff")+".png"));Notify("ส่งคำสั่งบันทึกภาพแล้ว");}catch(Exception ex){Debug.LogWarning(ex.Message);}}
        public void Finish(){if(!Started||recorded)return;ended=recorded=true;astra.Stop();PlayerPrefs.SetInt("sd.sessions",PlayerPrefs.GetInt("sd.sessions",0)+1);PlayerPrefs.SetInt("sd.totalxp",PlayerPrefs.GetInt("sd.totalxp",0)+missions.Score);PlayerPrefs.SetInt("sd.best",Mathf.Max(PlayerPrefs.GetInt("sd.best",0),missions.Score));PlayerPrefs.Save();SetVisible(false);}
    }
}