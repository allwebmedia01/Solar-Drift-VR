using UnityEngine;
namespace SolarDrift {
    public sealed class OperatorSettings {
        public bool Comfort=>PlayerPrefs.GetInt("sd.comfort",0)==1;
        public bool Voice=>PlayerPrefs.GetInt("sd.astraVoice",1)==1;
        public int AutoResetSeconds=>PlayerPrefs.GetInt("sd.autoReset",30);
        public float Dwell=>1.3f;
        public int SessionMinutes=>PlayerPrefs.GetInt("sd.sessionMinutes",0);
        public void CycleSession(){int next=SessionMinutes==0?5:SessionMinutes==5?10:SessionMinutes==10?15:0;PlayerPrefs.SetInt("sd.sessionMinutes",next);PlayerPrefs.Save();}
        public string Description=>"ASTRA "+(Voice?"ON":"OFF")+" | "+(Comfort?"Comfort":"Standard")+"\nรีเซ็ตเมื่อถอดแว่น "+(AutoResetSeconds==0?"ปิด":AutoResetSeconds+" วินาที")+"\nรอบถัดไป: "+(SessionMinutes==0?"อิสระ":SessionMinutes+" นาที")+" | ตั้งค่าเก็บในเครื่อง";
        public void SetComfort(bool value){PlayerPrefs.SetInt("sd.comfort",value?1:0);PlayerPrefs.Save();}
        public void ToggleVoice(){PlayerPrefs.SetInt("sd.astraVoice",Voice?0:1);PlayerPrefs.Save();}
        public void CycleReset(){int next=AutoResetSeconds==0?30:AutoResetSeconds==30?60:0;PlayerPrefs.SetInt("sd.autoReset",next);PlayerPrefs.Save();}
    }
}
