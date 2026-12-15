using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    public sealed class MissionDirector {
        sealed class Lesson {
            public string fact,question;public string[] answers;public int correct;
            public Lesson(string f,string q,int c,params string[] a){fact=f;question=q;correct=c;answers=a;}
        }
        static readonly Dictionary<string,Lesson> lessons=new(){
            {"sun",new("ดวงอาทิตย์สร้างพลังงานจากฟิวชันในแกนกลาง","พลังงานของดวงอาทิตย์เกิดจากอะไร?",1,"การเผาไหม้","นิวเคลียร์ฟิวชัน","การสะท้อนแสง")},
            {"mercury",new("ดาวพุธโคจรรอบดวงอาทิตย์ประมาณ 88 วันโลก","ดาวพุธใช้เวลาโคจรหนึ่งรอบเท่าไร?",0,"88 วัน","365 วัน","687 วัน")},
            {"venus",new("บรรยากาศหนาทำให้ดาวศุกร์ร้อนที่สุด","เหตุใดดาวศุกร์จึงร้อนมาก?",2,"ไม่มีแรงโน้มถ่วง","มีวงแหวน","ภาวะเรือนกระจก")},
            {"earth",new("แกนโลกเอียงประมาณ 23.4 องศา ทำให้เกิดฤดูกาล","ฤดูกาลของโลกเกิดจากอะไรเป็นหลัก?",1,"ดวงจันทร์","แกนโลกเอียง","ดวงอาทิตย์หมุน")},
            {"mars",new("เหล็กออกไซด์ทำให้พื้นผิวดาวอังคารมีสีแดง","อะไรทำให้ดาวอังคารมีสีแดง?",0,"เหล็กออกไซด์","น้ำแข็ง","เมฆมีเทน")},
            {"jupiter",new("จุดแดงใหญ่คือพายุขนาดมหึมาบนดาวพฤหัสบดี","จุดแดงใหญ่คืออะไร?",2,"ภูเขาไฟ","มหาสมุทร","พายุ")},
            {"saturn",new("วงแหวนดาวเสาร์มีอนุภาคน้ำแข็งและหิน","วงแหวนดาวเสาร์ประกอบด้วยอะไร?",1,"แสง","น้ำแข็งและหิน","โลหะทั้งแผ่น")},
            {"uranus",new("แกนหมุนดาวยูเรนัสเอียงประมาณ 98 องศา","แกนหมุนของดาวยูเรนัสเอียงประมาณเท่าไร?",0,"98 องศา","23 องศา","0 องศา")},
            {"neptune",new("ดาวเนปจูนใช้เวลาประมาณ 165 ปีโลกในการโคจร","หนึ่งปีบนดาวเนปจูนยาวเท่าไร?",2,"12 ปีโลก","29 ปีโลก","165 ปีโลก")}
        };
        readonly Transform head; readonly HashSet<string> solved=new();
        GameObject panel; AstronomyLab lab; TextMesh[] options; TextMesh prompt,feedback; Lesson quiz; string id,scanId;
        float scan,dwell,away,finish;int selected=-1; bool completed; int score;
        public bool InQuiz=>panel!=null;
        public string Progress=>solved.Count+"/9  |  "+score+" XP";
        public MissionDirector(Transform h){head=h;}
        public static void ApplyFont(TextMesh text){
            var font=Resources.Load<Font>("Fonts/Sarabun-Regular");
            if(font!=null){text.font=font;text.GetComponent<MeshRenderer>().sharedMaterial=font.material;}
        }
        public string Tick(PlanetData p,Vector3 target,float dist,float speed,float dt,bool desktop,bool focused){
            string status=solved.Count+"/9  |  "+score+" XP";
            if(!focused)return "หยุดชั่วคราว";
            if(InQuiz){if(lab!=null){int result=lab.Tick(dt);if(result==1){lab.Dispose();lab=null;BuildQuiz();}else if(result==-1)Close();}else UpdateQuiz(dt);return "ภารกิจสำรวจ  |  "+status;}
            if(solved.Count==9)return "สำรวจครบแล้ว!  |  "+status+"\nSolar System Explorer";
            if(scanId!=p.Id){scanId=p.Id;scan=0;}
            bool aimed=Vector3.Angle(head.forward,target-head.position)<22;
            if(dist<4.5f&&aimed&&speed<.7f&&!solved.Contains(p.Id)){
                scan+=dt;
                if(scan>=3){Open(p);scan=0;return "สแกนสำเร็จ  |  "+status;}
                return p.Thai+"  |  "+status+"\nสแกน "+Mathf.FloorToInt(scan/3*100)+"%";
            }
            scan=Mathf.Max(0,scan-dt*2);
            if(dist<9)return p.Thai+"  |  "+p.Au.ToString("0.###")+" AU\n"+lessons[p.Id].fact+"\n"+(solved.Contains(p.Id)?"สำรวจสำเร็จแล้ว":"หยุดและมองดาว 3 วินาทีเพื่อสแกน")+"  |  "+status;
            return "SOLAR DRIFT  |  "+status+"\n"+(desktop?"WASD / Q E | SPACE brake":"จีบนิ้วเพื่อบิน | จีบสองมือเพื่อเบรก");
        }
        TextMesh MakeText(string name,Vector3 pos,string value,float size){
            var t=new GameObject(name).AddComponent<TextMesh>();t.transform.SetParent(panel.transform,false);t.transform.localPosition=pos;t.text=value;
            t.anchor=TextAnchor.MiddleCenter;t.alignment=TextAlignment.Center;t.fontSize=64;t.characterSize=size;t.color=new Color(.8f,.95f,1);ApplyFont(t);return t;
        }
        void Open(PlanetData p){
            id=p.Id;quiz=lessons[id];selected=-1;dwell=away=finish=0;completed=false;
            panel=new GameObject("World anchored science challenge");panel.transform.position=head.position+head.forward*1.85f;panel.transform.rotation=head.rotation;
            lab=new AstronomyLab(panel.transform,head,id); 
        }
        void BuildQuiz(){
            selected=-1;dwell=away=finish=0;completed=false;
            prompt=MakeText("Question",new Vector3(0,.27f,0),quiz.fact+"\n"+quiz.question,.018f);
            feedback=MakeText("Feedback",new Vector3(0,-.43f,0),"มองคำตอบค้าง 2 วินาที | มองออกด้านข้างเพื่อปิด",.014f);
            options=new TextMesh[3];
            for(int i=0;i<3;i++)options[i]=MakeText("Answer "+i,new Vector3(0,.06f-i*.15f,0),(i+1)+". "+quiz.answers[i],.021f);
        }
        void UpdateQuiz(float dt){
            if(completed){finish+=dt;if(finish>2.8f)Close();return;}
            int hit=-1;float best=3.5f;
            for(int i=0;i<3;i++){float a=Vector3.Angle(head.forward,options[i].transform.position-head.position);if(a<best){best=a;hit=i;}}
            if(hit!=selected){selected=hit;dwell=0;}
            if(hit>=0){away=0;dwell+=dt;}else{dwell=0;away=Vector3.Angle(head.forward,panel.transform.position-head.position)>35?away+dt:0;if(away>3){Close();return;}}
            for(int i=0;i<3;i++)options[i].color=i==hit?new Color(.25f,1,.85f):new Color(.8f,.95f,1);
            if(hit<0)return;
            if(dwell<0){feedback.text="ลองอีกครั้ง";return;}
            feedback.text="เลือกคำตอบ "+Mathf.FloorToInt(dwell/2*100)+"%";
            if(dwell<2)return;
            if(hit==quiz.correct){solved.Add(id);score+=100;completed=true;feedback.text="ถูกต้อง!  +100 XP";options[hit].color=Color.green;}
            else{feedback.text="ลองอีกครั้ง";dwell=-1.1f;}
        }
        void Close(){if(lab!=null){lab.Dispose();lab=null;}Object.Destroy(panel);panel=null;scan=0;}
    }
}
