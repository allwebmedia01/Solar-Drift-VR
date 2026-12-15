using UnityEngine;
namespace SolarDrift {
    public sealed class ThrusterFx:MonoBehaviour {
        Transform exhaust; AudioSource sound; bool firing; float level;
        void Awake(){
            // Parent is a capsule with local +Y aligned with the negative hand-forward direction.
            var g=GameObject.CreatePrimitive(PrimitiveType.Cylinder);g.name="Ion exhaust visualization";Destroy(g.GetComponent<Collider>());
            g.transform.SetParent(transform,false);g.transform.localPosition=new Vector3(0,1.65f,0);g.transform.localScale=new Vector3(.28f,1.1f,.28f);
            g.GetComponent<Renderer>().material=Visuals.Material(null,new Color(.2f,.75f,1),true);exhaust=g.transform;g.SetActive(false);
            sound=gameObject.AddComponent<AudioSource>();sound.clip=Visuals.Ambience(2,9);sound.loop=true;sound.spatialBlend=.8f;sound.volume=0;sound.playOnAwake=false;sound.minDistance=.2f;sound.maxDistance=3;
        }
        public void SetActive(bool active){firing=active;}
        void Update(){level=Mathf.MoveTowards(level,firing?1:0,Time.deltaTime*5);exhaust.gameObject.SetActive(level>.02f);exhaust.localScale=new Vector3(.28f,1.1f*level,.28f);sound.volume=.07f*level;if(level>.02f&&!sound.isPlaying)sound.Play();if(level<=.02f&&sound.isPlaying)sound.Stop();}
        void OnDisable(){firing=false;level=0;if(sound!=null)sound.Stop();if(exhaust!=null)exhaust.gameObject.SetActive(false);}
    }
}
