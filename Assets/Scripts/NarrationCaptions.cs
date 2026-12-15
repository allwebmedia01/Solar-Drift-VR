using System;
using System.Collections.Generic;
using UnityEngine;
namespace SolarDrift {
    public sealed class NarrationCaptions {
        [Serializable] sealed class Entry{public string id,text;}
        [Serializable] sealed class Data{public Entry[] entries;}
        readonly Dictionary<string,string> scripts=new();
        readonly TextMesh subtitle;string activeId;float elapsed;
        public NarrationCaptions(Transform head){
            var file=Resources.Load<TextAsset>("Audio/NarrationThai");
            if(file!=null){var d=JsonUtility.FromJson<Data>(file.text);if(d!=null&&d.entries!=null)foreach(var entry in d.entries)scripts[entry.id]=entry.text;}
            subtitle=new GameObject("Narration subtitles").AddComponent<TextMesh>();subtitle.transform.SetParent(head,false);
            subtitle.transform.localPosition=new Vector3(0,-.54f,1.5f);subtitle.anchor=TextAnchor.MiddleCenter;subtitle.alignment=TextAlignment.Center;subtitle.fontSize=56;subtitle.characterSize=.014f;subtitle.color=new Color(.95f,.97f,1);
            MissionDirector.ApplyFont(subtitle);Hide();
        }
        public void Hide(){subtitle.gameObject.SetActive(false);}
        public void Reset(){activeId=null;elapsed=0;Hide();}
        public void Tick(string id,bool speaking,bool hasClip,float dt,bool visible){
            if(id==null){Reset();return;}
            if(activeId!=id){activeId=id;elapsed=0;}
            if(!visible){Hide();return;}
            if(!scripts.TryGetValue(id,out string script)){Hide();return;}
            // For a missing clip, show timed readable chunks. With audio, captions are not word-synchronized.
            if(hasClip&&!speaking){Hide();return;}
            string[] chunks=script.Split(new[]{' ','\n'},StringSplitOptions.RemoveEmptyEntries);
            var pages=new List<string>();string line="";
            foreach(string chunk in chunks){
                if(line.Length>0&&line.Length+chunk.Length>66){pages.Add(line);line="";}
                line+=(line.Length==0?"":" ")+chunk;
            }
            if(line.Length>0)pages.Add(line);
            if(pages.Count==0){Hide();return;}
            int page=Mathf.FloorToInt(elapsed/5.5f);elapsed+=dt;
            if(!hasClip&&page>=pages.Count){Hide();return;}
            page=Mathf.Clamp(page,0,pages.Count-1);subtitle.text=pages[page];subtitle.gameObject.SetActive(true);
        }
    }
}
