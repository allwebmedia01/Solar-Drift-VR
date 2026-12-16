using UnityEngine;
namespace SolarDrift {
    public sealed class OperatorSettings {
        public bool Comfort=>PlayerPrefs.GetInt("sd.comfort",0)==1;
        public bool Voice=>PlayerPrefs.GetInt("sd.astraVoice",1)==1;
        public int AutoResetSeconds=>PlayerPrefs.GetInt("sd.autoReset",30);
        public float Dwell=>1.3f;
        public bool AutoNarration=>PlayerPrefs.GetInt("sd.autoNarration",1)==1;
        public float MusicVolume=>PlayerPrefs.GetFloat("sd.musicVolume",.32f);
        public void ToggleNarration(){PlayerPrefs.SetInt("sd.autoNarration",AutoNarration?0:1);PlayerPrefs.Save();}
        public void CycleMusic(){float v=MusicVolume;PlayerPrefs.SetFloat("sd.musicVolume",v<.01f ? .16f : v<.2f ? .32f : v<.4f ? .5f : 0);PlayerPrefs.Save();}
        public int SessionMinutes=>PlayerPrefs.GetInt("sd.sessionMinutes",0);
        public void CycleSession(){int next=SessionMinutes==0?5:SessionMinutes==5?10:SessionMinutes==10?15:0;PlayerPrefs.SetInt("sd.sessionMinutes",next);PlayerPrefs.Save();}
        public string Description=>"ASTRA "+(Voice?"ON":"OFF")+" | "+(Comfort?"Comfort":"Standard")+"\nรีเซ็ตเมื่อถอดแว่น "+(AutoResetSeconds==0?"ปิด":AutoResetSeconds+" วินาที")+"\nรอบถัดไป: "+(SessionMinutes==0?"อิสระ":SessionMinutes+" นาที")+"\nบรรยายอัตโนมัติ "+(AutoNarration?"เปิด":"ปิด")+" | ดนตรี "+Mathf.RoundToInt(MusicVolume*100)+"%";
        public void SetComfort(bool value){PlayerPrefs.SetInt("sd.comfort",value?1:0);PlayerPrefs.Save();}
        public void ToggleVoice(){PlayerPrefs.SetInt("sd.astraVoice",Voice?0:1);PlayerPrefs.Save();}
        public void CycleReset(){int next=AutoResetSeconds==0?30:AutoResetSeconds==30?60:0;PlayerPrefs.SetInt("sd.autoReset",next);PlayerPrefs.Save();}
    }
}
