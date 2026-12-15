using System;
using System.Collections.Generic;
using System.IO;
using UnityEngine;
namespace SolarDrift {
    // Offline authored guidance; no cloud AI or microphone.
    public sealed class ExhibitionSuite {
        readonly MissionDirector missions;readonly NavigationConsole nav;readonly TextMesh hud;
        readonly HashSet<string> bonuses=new();
        readonly string[][] routes={new[]{"earth","saturn"},new[]{"earth","mars","saturn","jupiter"},new[]{"sun","mercury","venus","earth","mars","jupiter","saturn","uranus","neptune"}};
        int minutes,previousCount=-1;float remaining,elapsed,energy=100,noticeTime,guideTime;string notice="",hint="";
        bool ended,recorded,visible=true;public bool Started{get;private set;}
        public float SpeedFactor{get;private set;}=1;
        public bool Timed=>Started&&!ended&&minutes>0;
        public bool LowEnergy=>minutes>0&&!ended&&energy<8;
        public string Rank=>missions.DiscoveredCount==9?"Solar System Explorer":missions.DiscoveredCount>=6?"Senior Explorer":missions.DiscoveredCount>=3?"Astronomy Scout":"Space Cadet";
        public string Summary=>Rank+" | "+missions.Score+" XP\nค้นพบ "+missions.DiscoveredCount+"/9 | ภารกิจเสริม "+bonuses.Count+"\n"+Mathf.FloorToInt(elapsed/60)+" นาที "+Mathf.FloorToInt(elapsed%60)+" วินาที";
        public string Stats=>"รอบที่บันทึก "+PlayerPrefs.GetInt("sd.sessions",0)+" | XP สะสม "+PlayerPrefs.GetInt("sd.totalxp",0)+" | ดีที่สุด "+PlayerPrefs.GetInt("sd.best",0);
        public ExhibitionSuite(Transform head,MissionDirector missions,NavigationConsole nav){
            this.missions=missions;this.nav=nav;
            hud=new GameObject("ASTRA suit instrument").AddComponent<TextMesh>();hud.transform.SetParent(head,false);hud.transform.localPosition=new Vector3(0,.36f,1.5f);hud.anchor=TextAnchor.MiddleCenter;hud.alignment=TextAlignment.Center;hud.fontSize=56;hud.characterSize=.012f;hud.color=new Color(.56f,.9f,1);MissionDirector.ApplyFont(hud);hud.gameObject.SetActive(false);
        }
        public void Begin(int duration){minutes=duration;remaining=duration*60;elapsed=0;Started=true;ended=recorded=false;previousCount=-1;Notify("ASTRA | เริ่มภารกิจสำรวจ");}
        public void Reset(){Started=false;ended=recorded=false;minutes=0;elapsed=remaining=0;energy=100;bonuses.Clear();previousCount=-1;notice=hint="";SpeedFactor=1;SetVisible(false);}
        public void SetVisible(bool value){visible=value;hud.gameObject.SetActive(value&&Started&&!ended);}
        public void SetComfort(bool comfort){SpeedFactor=comfort ? .55f : 1;Notify(comfort?"โหมดสบาย: ลดความเร็ว":"โหมดมาตรฐาน");}
        public void Notify(string text){notice=text;noticeTime=4;}
        public bool Tick(float dt,bool active){
            if(!Started||ended||!active)return false;
            elapsed+=dt;noticeTime=Mathf.Max(0,noticeTime-dt);
            if(minutes>0)remaining=Mathf.Max(0,remaining-dt);
            if(missions.DiscoveredCount!=previousCount){previousCount=missions.DiscoveredCount;string[] route=routes[minutes<=5?0:minutes==10?1:2];
                if(minutes>0)foreach(string id in route)if(!missions.HasDiscovered(id)){nav.SetTarget(id);break;}
                if(previousCount>0){Notify("ASTRA | "+Rank+" | ค้นพบ "+previousCount+"/9");
                    if(previousCount>=3)PlayerPrefs.SetInt("sd.badge.scout",1);if(previousCount>=6)PlayerPrefs.SetInt("sd.badge.senior",1);if(previousCount==9)PlayerPrefs.SetInt("sd.badge.explorer",1);}
            }
            if(minutes>0&&remaining<=0){ended=true;return true;}return false;
        }
        public void UpdateSuit(float dt,bool thrust,bool boost,float clearance){
            if(!Started||ended)return;
            if(minutes>0)energy=Mathf.Clamp(energy+(thrust?-(boost?2.4f:.8f):2f)*dt,0,100);
            if(clearance<1.1f&&thrust)Notify("ASTRA | ใกล้พื้นผิว ลดความเร็ว");
        }
        public void Guide(PlanetData p,float distance,float speed,float dt,bool busy){
            if(!Started||ended)return;guideTime+=dt;
            if(guideTime>=.4f){guideTime=0;hint=distance<4.5f?(speed>.7f?"เบรกเพื่อสแกน "+p.Thai:"มอง "+p.Thai+" ค้าง 3 วินาที"):distance<9?"กำลังเข้าใกล้ "+p.Thai:"เปิดแผนที่เพื่อเลือกดาวเป้าหมาย";
                string clock=minutes==0?"สำรวจอิสระ":Mathf.CeilToInt(remaining/60)+" นาที | O2 จำลอง "+(remaining/(minutes*60)*100).ToString("0")+"% | พลังงาน "+energy.ToString("0")+"%";
                hud.text="ASTRA | "+clock+"\n"+(noticeTime>0?notice:hint);
            }hud.gameObject.SetActive(visible&&!busy);
        }
        public void Observe(string info){if(!Started||ended)return;string id=info.Split('|')[0].Trim();if(bonuses.Add(id))Notify("บันทึกการค้นพบเสริม: "+id);}
        public void AddLab(string id){if(Started&&!ended&&bonuses.Add(id)){Notify("บันทึกการทดลอง: "+id);if(bonuses.Count>=5)PlayerPrefs.SetInt("sd.badge.researcher",1);}}
        public void Capture(){try{string dir=Path.Combine(Application.persistentDataPath,"Photos");Directory.CreateDirectory(dir);ScreenCapture.CaptureScreenshot(Path.Combine(dir,DateTime.Now.ToString("yyyyMMdd-HHmmss-fff")+".png"));Notify("ส่งคำสั่งบันทึกภาพแล้ว");}catch(Exception ex){Debug.LogWarning(ex.Message);}}
        public void Finish(){if(!Started||recorded)return;ended=recorded=true;PlayerPrefs.SetInt("sd.sessions",PlayerPrefs.GetInt("sd.sessions",0)+1);PlayerPrefs.SetInt("sd.totalxp",PlayerPrefs.GetInt("sd.totalxp",0)+missions.Score);PlayerPrefs.SetInt("sd.best",Mathf.Max(PlayerPrefs.GetInt("sd.best",0),missions.Score));PlayerPrefs.Save();SetVisible(false);}
    }
}