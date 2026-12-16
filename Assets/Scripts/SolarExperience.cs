using System;
using System.Collections.Generic;
using UnityEngine;
using UnityEngine.XR;
using UnityEngine.InputSystem;

namespace SolarDrift {
    public sealed class SolarExperience : MonoBehaviour {
        class Body {
            public PlanetData data; public Transform root, spin; public AudioSource voice, ambience;
            public bool visited; public float distance;
        }
        readonly List<Body> bodies=new();
        readonly DriftInput input=new();
        readonly DriftInput.Hand[] hands=new DriftInput.Hand[2];
        readonly Transform[] thrusters=new Transform[2];
        readonly Renderer[] thrustRenderers=new Renderer[2];
        Transform rig, head, stars; TextMesh hud; ScaleGallery gallery; bool toggleHeld; MissionDirector missions; SatelliteSystem satellites; SpaceScenery scenery; FlightSequence sequence; PlanetInspector inspector; float openingHint; NavigationConsole navigation; SpaceMusic music; AdvancedObservatory observatory; ExhibitionSuite exhibit; ScienceWorkbench workbench; FieldMissions field; Camera viewCamera; bool menuHeld; float menuDwell; readonly ThrusterFx[] fx=new ThrusterFx[2]; readonly EvaGlove[] gloves=new EvaGlove[2]; float absentTime; NarrationCaptions captions; bool pendingReset; bool presenceKnown,wearing=true;
        AudioSource suit,welcome; Body current; Vector3 velocity; double days;
        bool desktop, paused, narrationStarted, hadFocus=true;
        float yaw,pitch;
        const float MaxSpeed=2.8f, Accel=1.5f;
        const float VoiceIn=4f, VoiceOut=9f, AmbienceRange=13f;
        [RuntimeInitializeOnLoadMethod(RuntimeInitializeLoadType.AfterSceneLoad)]
        static void Boot() {
            if(UnityEngine.Object.FindFirstObjectByType<SolarExperience>()==null)
                new GameObject("Solar Drift Runtime").AddComponent<SolarExperience>();
        }
        void Start() {
            Application.targetFrameRate=72;
            QualitySettings.vSyncCount=0;
            QualitySettings.antiAliasing=4;
            foreach(var old in FindObjectsByType<Camera>(FindObjectsSortMode.None)) old.gameObject.SetActive(false);
            rig=new GameObject("Zero G Rig").transform; rig.position=new Vector3(0,4,-25);
            head=new GameObject("XR Head").transform; head.SetParent(rig,false);
            var cam=head.gameObject.AddComponent<Camera>();viewCamera=cam; cam.nearClipPlane=.05f; cam.farClipPlane=650;
            cam.clearFlags=CameraClearFlags.SolidColor; cam.backgroundColor=Color.black; cam.allowHDR=false;
            head.gameObject.AddComponent<AudioListener>();
            welcome=head.gameObject.AddComponent<AudioSource>();welcome.clip=Resources.Load<AudioClip>("Audio/VO/welcome");welcome.playOnAwake=false;welcome.spatialBlend=0;welcome.volume=.8f;
            head.tag="MainCamera";
            stars=Realism.Sky(); if(stars==null) stars=MakeStars();
            for(int i=0;i<2;i++) {
                var handRig=new GameObject(i==0?"Left EVA glove":"Right EVA glove");handRig.transform.SetParent(rig,false);
                gloves[i]=EvaGlove.Create(handRig.transform,i==0);
                var g=GameObject.CreatePrimitive(PrimitiveType.Capsule);g.name="Thruster nozzle";
                Destroy(g.GetComponent<Collider>());g.transform.SetParent(handRig.transform,false);g.transform.localPosition=new Vector3(0,.035f,-.075f);g.transform.localRotation=Quaternion.Euler(90,0,0);g.transform.localScale=new Vector3(.038f,.065f,.038f);
                thrustRenderers[i]=g.GetComponent<Renderer>();thrustRenderers[i].material=Visuals.Material(null,new Color(.1f,.7f,1),true);
                thrusters[i]=handRig.transform;fx[i]=g.AddComponent<ThrusterFx>();handRig.SetActive(false);
            }
            foreach(var data in PlanetCatalog.All) CreateBody(data);
            gallery=new ScaleGallery(); satellites=new SatelliteSystem();
            foreach(var b in bodies) satellites.Attach(b.data.Id,b.root); satellites.Tick(0);
            suit=head.gameObject.AddComponent<AudioSource>(); suit.clip=Visuals.Ambience(12,0); suit.loop=true; suit.volume=.075f; suit.spatialBlend=0; suit.Play();
            hud=new GameObject("Wrist guidance / status").AddComponent<TextMesh>();
            hud.transform.SetParent(head,false); hud.transform.localPosition=new Vector3(0,-.33f,1.15f);
            hud.anchor=TextAnchor.MiddleCenter; hud.alignment=TextAlignment.Center; hud.characterSize=.025f; hud.fontSize=48; hud.color=new Color(.68f,.9f,1);
            MissionDirector.ApplyFont(hud); missions=new MissionDirector(head); scenery=new SpaceScenery(); sequence=new FlightSequence(head,new OperatorSettings()); navigation=new NavigationConsole(head,thrusters[0],missions); music=new SpaceMusic(head);observatory=new AdvancedObservatory(head);captions=new NarrationCaptions(head);exhibit=new ExhibitionSuite(head,missions,navigation);workbench=new ScienceWorkbench(head,exhibit);missions.OnAnswer=exhibit.QuizFeedback;field=new FieldMissions(head,exhibit);foreach(var b in bodies)field.Attach(b.data.Id,b.root,b.data.Radius);
            foreach(var b in bodies)navigation.Register(b.data,b.root);inspector=new PlanetInspector(head);
            Application.onBeforeRender+=UpdateHead;
        }
        void OnDestroy() { Application.onBeforeRender-=UpdateHead; }
        void OnApplicationFocus(bool focus) { hadFocus=focus; velocity=Vector3.zero;if(!focus&&welcome!=null)welcome.Stop(); }
        void OnApplicationPause(bool pause) { paused=pause; velocity=Vector3.zero;if(pause&&welcome!=null)welcome.Stop(); }
        void UpdateHead() {
            if(head==null) return;
            if(DriftInput.Head(out Vector3 p,out Quaternion r)) { head.localPosition=p; head.localRotation=r; desktop=false; }
        }
        void CreateBody(PlanetData data) {
            var body=new Body {data=data,root=new GameObject(data.Name).transform};
            body.root.position=PlanetCatalog.Position(data,0);
            body.spin=new GameObject("Axis").transform; body.spin.SetParent(body.root,false);
            var sphere=PresentationPolish.Globe(body.spin,data.Radius);
            var texture=Resources.Load<Texture2D>("Planets/"+(data.Id=="venus"?"venus_atmosphere":data.Id));
            if(texture==null)texture=Resources.Load<Texture2D>("Planets/"+data.Id);
            if(texture==null) texture=Visuals.PlanetTexture(data);
            var material=Visuals.Material(texture,Color.white,data.Id=="sun"); sphere.GetComponent<Renderer>().material=material;
            Realism.Decorate(data,body.spin,material);
            if(data.Id=="saturn") Visuals.Rings(body.spin,data.Radius);
            body.voice=MakeAudio(body.root,"VO",Resources.Load<AudioClip>("Audio/VO/"+data.Id),false);
            var ambience=Resources.Load<AudioClip>("Audio/Ambience/"+data.Id);
            body.ambience=MakeAudio(body.root,"Ambience",ambience!=null?ambience:Visuals.Ambience(8,bodies.Count+1),true);
            body.ambience.volume=0; body.ambience.Play();
            bodies.Add(body);
        }
        AudioSource MakeAudio(Transform root,string name,AudioClip clip,bool loop) {
            var go=new GameObject(name); go.transform.SetParent(root,false);
            var a=go.AddComponent<AudioSource>(); a.clip=clip; a.loop=loop; a.playOnAwake=false;
            a.spatialBlend=.85f; a.dopplerLevel=0; a.minDistance=1; a.maxDistance=200;
            // Manual surface-distance gain is the single attenuation curve.
            a.rolloffMode=AudioRolloffMode.Custom; a.SetCustomCurve(AudioSourceCurveType.CustomRolloff,AnimationCurve.Linear(0,1,1,1));
            return a;
        }
        void Update() {
            if(rig==null) return;
            float dt=Mathf.Min(Time.unscaledDeltaTime,.05f);
            UpdateHead();
            desktop=!XRSettings.isDeviceActive;
            presenceKnown=!desktop&&InputDevices.GetDeviceAtXRNode(XRNode.Head).TryGetFeatureValue(UnityEngine.XR.CommonUsages.userPresence,out wearing);
            if(presenceKnown&&!wearing){absentTime+=dt;if(exhibit.Settings.AutoResetSeconds>0&&absentTime>=exhibit.Settings.AutoResetSeconds)pendingReset=true;}else absentTime=0;
            if(pendingReset&&presenceKnown&&wearing&&hadFocus&&!paused){pendingReset=false;ResetSession();}
            if(Keyboard.current!=null&&Keyboard.current.f9Key.wasPressedThisFrame)ResetSession();
            if(presenceKnown&&!wearing){welcome.Stop();inspector.StopVoice();exhibit.StopVoice();exhibit.SetVisible(false);captions.Hide();velocity=Vector3.zero;foreach(var t in thrusters)t.gameObject.SetActive(false);foreach(var b in bodies){b.voice.Stop();b.ambience.volume=0;}current=null;narrationStarted=false;return;}
            bool toggle=desktop ? (Keyboard.current!=null && Keyboard.current.tabKey.isPressed) : ScaleGallery.TogglePressed();
            if(toggle&&!toggleHeld && !missions.InQuiz && !sequence.BlocksFlight && !observatory.IsOpen && !workbench.IsOpen && !inspector.IsOpen && !exhibit.Timed){gallery.Toggle(rig,head);velocity=Vector3.zero;foreach(var b in bodies){b.root.gameObject.SetActive(!gallery.Active);if(gallery.Active)b.voice.Stop();}current=null;narrationStarted=false;satellites.SetVisible(!gallery.Active);scenery.SetVisible(!gallery.Active);foreach(var b in bodies){if(!gallery.Active){b.ambience.volume=0;b.ambience.Play();}}}
            toggleHeld=toggle;
            if(gallery.Active){welcome.Stop();exhibit.StopVoice();field.SetVisible(false);exhibit.SetVisible(false);captions.Hide();navigation.Close();navigation.SetVisible(false);music.Tick(dt,false,0,false);stars.position=head.position;hud.text="TRUE RELATIVE DIAMETERS\nTab / B to return";foreach(var t in thrusters)t.gameObject.SetActive(false);return;}
            Vector3 force=Vector3.zero; bool brake=false, boost=false, menu=false;
            if(desktop) {
                var k=Keyboard.current; var m=Mouse.current;
                if(m!=null && m.rightButton.isPressed) {
                    var delta=m.delta.ReadValue(); yaw+=delta.x*.12f; pitch=Mathf.Clamp(pitch-delta.y*.12f,-85,85);
                    head.localRotation=Quaternion.Euler(pitch,yaw,0);
                }
                if(k!=null) {
                    force=head.forward*((k.wKey.isPressed?1:0)-(k.sKey.isPressed?1:0))+
                          head.right*((k.dKey.isPressed?1:0)-(k.aKey.isPressed?1:0))+
                          Vector3.up*((k.eKey.isPressed?1:0)-(k.qKey.isPressed?1:0));
                    brake=k.spaceKey.isPressed;boost=k.leftShiftKey.isPressed;menu=k.mKey.isPressed;
                }
                foreach(var t in thrusters) t.gameObject.SetActive(false);
            } else {
                for(int i=0;i<2;i++)hands[i]=input.Read(i==0?XRNode.LeftHand:XRNode.RightHand,hands[i].active);
                for(int i=0;i<2;i++) {
                    var h=hands[i]; thrusters[i].gameObject.SetActive(h.valid);
                    if(!h.valid) continue;
                    thrusters[i].localPosition=h.pos; thrusters[i].localRotation=h.rotation;gloves[i].UpdatePose(h,rig);
                    thrustRenderers[i].material.SetColor("_Tint",h.active?new Color(.2f,1,1):new Color(.14f,.3f,.45f));
                    if(h.active&&!h.menu) force+=rig.TransformDirection(h.direction);
                    brake|=h.brake;
                    fx[i].SetActive(h.active);
                    boost|=h.boost&&!h.menu&&(h.active||!hands[1-i].active);if(h.boost&&!h.active&&!h.menu)force+=rig.TransformDirection(h.direction);if(h.boost&&!h.menu)fx[i].SetActive(true);
                    if(i==0)menu=h.menu;
                    if(h.menu)fx[i].SetActive(false);
                }
                // Pinching both hands simultaneously is the universal emergency brake.
                if(hands[0].active && hands[1].active) brake=true;
                if(!hands[0].valid && !hands[1].valid) brake=true;
            }
            if(menu && !desktop)menuDwell+=dt;else if(!menu)menuDwell=0;
            bool menuReady=menu&&(desktop||menuDwell>=.65f);
            if(menuReady&&!menuHeld&&!missions.InQuiz&&!sequence.BlocksFlight&&hadFocus&&!paused){if(inspector.IsOpen)inspector.Close();else if(workbench.IsOpen)workbench.Close();else if(observatory.IsOpen)observatory.Close();else navigation.Toggle();velocity=Vector3.zero;}
            menuHeld=menuReady;
            if(missions.InQuiz||sequence.BlocksFlight)navigation.Close();
            if(navigation.IsOpen){navigation.Tick(dt,hadFocus&&!paused);brake=true;force=Vector3.zero;velocity=Vector3.zero;}
            if(navigation.ConsumeAdvancedRequest()&&!sequence.BlocksFlight&&!missions.InQuiz)observatory.Open();
            if(observatory.IsOpen){observatory.Tick(dt,hadFocus&&!paused);brake=true;force=Vector3.zero;velocity=Vector3.zero;}
            if(navigation.ConsumeInspectorRequest(out string inspectId)&&!sequence.BlocksFlight&&!missions.InQuiz){welcome.Stop();if(current!=null)current.voice.Stop();exhibit.StopVoice();inspector.Open(inspectId);if(exhibit.Settings.AutoNarration)inspector.Replay();}
            if(inspector.IsOpen){if(!hadFocus||paused)inspector.StopVoice();inspector.Tick(dt,hadFocus&&!paused);brake=true;force=Vector3.zero;velocity=Vector3.zero;}
            if(navigation.ConsumeWorkbenchRequest()&&!sequence.BlocksFlight&&!missions.InQuiz)workbench.Open();
            if(workbench.IsOpen){workbench.Tick(dt,hadFocus&&!paused);brake=true;force=Vector3.zero;velocity=Vector3.zero;}
            bool ended=exhibit.Tick(Mathf.Min(Time.unscaledDeltaTime,1f),hadFocus&&!paused&&!sequence.BlocksFlight);
            if(ended){missions.Dismiss();navigation.Close();observatory.Close();workbench.Close();inspector.Close();}
            bool complete=ended||(missions.IsComplete&&!missions.InQuiz);
            if(complete){exhibit.Finish();sequence.DebriefText=exhibit.Summary;sequence.DebriefCompleted=missions.IsComplete;}
            bool wasBlocked=sequence.BlocksFlight;
            int sequenceAction=sequence.Tick(dt,hadFocus&&!paused,complete);
            if(sequenceAction==1&&wasBlocked&&!complete&&!exhibit.Started){exhibit.Begin(sequence.SelectedMinutes);openingHint=8;if(exhibit.Settings.AutoNarration&&welcome.clip!=null)welcome.Play();}
            if(sequenceAction==2)ResetSession();
            if(sequence.BlocksFlight || sequenceAction!=0){brake=true;force=Vector3.zero;velocity=Vector3.zero;}
            if(missions.InQuiz){brake=true;force=Vector3.zero;velocity=Vector3.zero;}
            if(brake || missions.InQuiz || !hadFocus || paused){foreach(var effect in fx)effect.SetActive(false);}
            if(!hadFocus||paused) { brake=true; force=Vector3.zero; }
            float clearance=999;foreach(var b in bodies)clearance=Mathf.Min(clearance,Vector3.Distance(head.position,b.root.position)-b.data.Radius);
            float speedLimit=(boost?Mathf.Lerp(MaxSpeed,5.5f,Mathf.InverseLerp(8,22,clearance)):MaxSpeed)*exhibit.SpeedFactor;
            if(hadFocus&&!paused&&!sequence.BlocksFlight)exhibit.UpdateSuit(dt,force.sqrMagnitude>.01f&&!brake,boost,clearance);
            if(exhibit.LowEnergy) speedLimit=Mathf.Min(speedLimit,1.4f);
            if(brake) velocity=Vector3.MoveTowards(velocity,Vector3.zero,8*dt);
            else if(force.sqrMagnitude>.01f){float previousSpeed=velocity.magnitude;velocity+=force.normalized*Accel*dt;velocity=Vector3.ClampMagnitude(velocity,Mathf.Max(speedLimit,previousSpeed-5*dt));}
            else velocity=Vector3.MoveTowards(velocity,Vector3.zero,.45f*dt);
            // Slow orbital motion with actual relative periods. A model, not a live ephemeris.
            if(!missions.InQuiz && !navigation.IsOpen && !observatory.IsOpen && !workbench.IsOpen && !inspector.IsOpen && !sequence.BlocksFlight && hadFocus && !paused)days+=dt*.06;
            scenery.Tick(days,dt,head,hadFocus&&!paused&&!sequence.BlocksFlight&&!missions.InQuiz);
            foreach(var b in bodies) {
                b.root.position=PlanetCatalog.Position(b.data,days);
                float spin=b.data.SpinDays==0?0:(float)((days/b.data.SpinDays*360)%360);
                b.spin.localRotation=Quaternion.Euler(0,0,b.data.Tilt)*Quaternion.Euler(0,spin,0);
            }
            satellites.Tick(days);
            Vector3 next=rig.position+velocity*dt; Vector3 offset=head.position-rig.position;
            foreach(var b in bodies) {
                Vector3 delta=next+offset-b.root.position; float limit=b.data.Radius+.65f;
                if(delta.sqrMagnitude<limit*limit) {
                    Vector3 n=delta.sqrMagnitude>.0001f?delta.normalized:Vector3.up;
                    next=b.root.position+n*limit-offset;
                    float inward=Vector3.Dot(velocity,n); if(inward<0) velocity-=n*inward;
                }
            }
            satellites.ResolveCollision(ref next,offset,ref velocity);
            if(next.magnitude>110) { next=next.normalized*110; velocity=Vector3.zero; }
            rig.position=next;
            stars.position=head.position;
            navigation.SetVisible(!sequence.BlocksFlight&&!missions.InQuiz&&!observatory.IsOpen&&!workbench.IsOpen&&!inspector.IsOpen);
            exhibit.SetVisible(!sequence.BlocksFlight&&!missions.InQuiz&&!observatory.IsOpen&&!navigation.IsOpen&&!workbench.IsOpen&&!inspector.IsOpen);
            field.SetVisible(!sequence.BlocksFlight);
            if(sequence.BlocksFlight){welcome.Stop();exhibit.StopVoice();captions.Hide();music.Tick(dt,false,0,true);hud.text=sequence.Status;foreach(var b in bodies){b.ambience.volume=Mathf.MoveTowards(b.ambience.volume,0,dt);b.voice.volume=Mathf.MoveTowards(b.voice.volume,0,dt);if(b.voice.volume<=.001f)b.voice.Stop();}current=null;narrationStarted=false;return;}
            UpdateAudio(dt);
            if(inspector.IsOpen){hud.text="สำรวจโครงสร้างดาว | แบบจำลอง";return;}
            if(workbench.IsOpen){hud.text="ศูนย์ทดลองวิทยาศาสตร์";return;}
            if(observatory.IsOpen){hud.text="ห้องทดลองดาราศาสตร์ขั้นสูง";return;}
            if(navigation.IsOpen){hud.text="แผนที่และสมุดบันทึก | "+missions.Progress;return;}
            if(!missions.InQuiz&&hadFocus&&!paused&&field.Tick(dt,velocity.magnitude,out string fieldInfo)){hud.text=fieldInfo+"\n"+missions.Progress;return;}
            if(!missions.InQuiz&&scenery.TryInspect(head,out string eventInfo)){hud.text=eventInfo+"\n"+missions.Progress;exhibit.Observe(eventInfo);}
            openingHint=Mathf.Max(0,openingHint-dt);
            if(welcome.isPlaying&&!missions.InQuiz){hud.text="ศูนย์วิทยาศาสตร์เพื่อการศึกษานครสวรรค์\nกรมส่งเสริมการเรียนรู้ · กระทรวงศึกษาธิการ";}
            else if(openingHint>0&&!missions.InQuiz){hud.text="สำรวจระบบสุริยะอย่างอิสระ\nจีบนิ้วเพื่อบิน | จีบสองมือเพื่อเบรก | M / นิ้วก้อยซ้าย: เมนู";}
            else if(!missions.InQuiz&&clearance>13&&!navigation.HasTarget){hud.text="";}
        }
        void ResetSession(){
            if(gallery.Active){gallery.Toggle(rig,head);foreach(var b in bodies){b.root.gameObject.SetActive(true);b.ambience.Play();}satellites.SetVisible(true);scenery.SetVisible(true);}
            welcome.Stop();exhibit.Finish();exhibit.Reset();field.Reset();inspector.Close();workbench.Close();captions.Reset();missions.Reset();navigation.Reset();observatory.Close();sequence.Reset();days=0;velocity=Vector3.zero;rig.position=new Vector3(0,4,-25);menuDwell=0;menuHeld=false;
            foreach(var b in bodies){b.voice.Stop();b.ambience.volume=0;b.visited=false;b.root.position=PlanetCatalog.Position(b.data,0);}current=null;narrationStarted=false;satellites.Tick(0);
        }
        void UpdateAudio(float dt) {
            Body nearest=null; float best=float.MaxValue;
            foreach(var b in bodies) {
                b.distance=Mathf.Max(0,Vector3.Distance(head.position,b.root.position)-b.data.Radius);
                if(b.distance<best) {best=b.distance; nearest=b;}
                float gain=.13f*Mathf.Pow(1-Mathf.Clamp01(b.distance/AmbienceRange),2);
                b.ambience.volume=Mathf.MoveTowards(b.ambience.volume,gain,dt*.2f);
            }
            bool panelOpen=inspector.IsOpen||navigation.IsOpen||observatory.IsOpen||workbench.IsOpen;
            bool voiceAllowed=hadFocus&&!paused&&!panelOpen&&exhibit.Settings.AutoNarration;
            if(!voiceAllowed){welcome.Stop();if(current!=null)current.voice.Stop();current=null;narrationStarted=false;}
            if(current!=null && (current.distance>VoiceOut || (nearest!=current && best<VoiceIn && best+2<current.distance))) {
                current.voice.volume=Mathf.MoveTowards(current.voice.volume,0,dt*.8f);
                if(current.voice.volume<=.001f) {current.voice.Stop(); current=null; narrationStarted=false;}
            } else if(current!=null) {
                float gain=1-Mathf.Clamp01((current.distance-1)/(VoiceOut-1));
                current.voice.volume=Mathf.MoveTowards(current.voice.volume,gain,dt*.8f);
                if(narrationStarted && !current.voice.isPlaying) current.voice.volume=0;
            }
            if(voiceAllowed && current==null && nearest!=null && best<=VoiceIn) {
                current=nearest; current.visited=true; current.voice.volume=0;
                if(current.voice.clip!=null) {welcome.Stop();exhibit.StopVoice();current.voice.Play(); narrationStarted=true;}
            }
            bool speaking=current!=null && current.voice.isPlaying;
            bool anyVoice=speaking||welcome.isPlaying||inspector.IsSpeaking;
            exhibit.VoiceTick(dt,hadFocus&&!paused&&!navigation.IsOpen&&!observatory.IsOpen&&!workbench.IsOpen&&!inspector.IsOpen,anyVoice);
            captions.Tick(current==null?null:current.data.Id,speaking,current==null?false:current.voice.clip!=null,dt,hadFocus&&!paused&&!missions.InQuiz&&!navigation.IsOpen&&!observatory.IsOpen&&!workbench.IsOpen&&!inspector.IsOpen);
            music.Tick(dt,best<9,nearest==null?0:nearest.data.Au,anyVoice||exhibit.AstraSpeaking||missions.InQuiz||navigation.IsOpen||observatory.IsOpen||workbench.IsOpen||inspector.IsOpen);
            navigation.UpdateGuide(dt);
            suit.volume=Mathf.MoveTowards(suit.volume,(anyVoice||exhibit.AstraSpeaking) ? .025f : .075f,dt*.1f);
            int visited=0; foreach(var b in bodies) if(b.visited) visited++;
            if(nearest!=null) {
                exhibit.Guide(nearest.data,best,velocity.magnitude,dt,speaking||missions.InQuiz||navigation.IsOpen||observatory.IsOpen||workbench.IsOpen||inspector.IsOpen);
                if(!navigation.IsOpen&&!observatory.IsOpen&&!workbench.IsOpen&&!inspector.IsOpen)hud.text=missions.Tick(nearest.data,nearest.root.position,best,velocity.magnitude,dt,desktop,hadFocus&&!paused);
                if(!missions.InQuiz&&!navigation.IsOpen && best>=9 && navigation.HasTarget)hud.text=navigation.Guidance+"\n"+missions.Progress;
                if(!missions.InQuiz&&hadFocus&&!paused&&satellites.TryInspect(head,out string moonInfo))hud.text=moonInfo+"\n"+missions.Progress;
            }
        }
        Transform MakeStars() {
            var g=new GameObject("Deep space stars"); var mesh=new Mesh();
            var verts=new List<Vector3>(); var tris=new List<int>(); var rng=new System.Random(89);
            for(int i=0;i<2300;i++) {
                float y=(float)rng.NextDouble()*2-1, a=(float)rng.NextDouble()*Mathf.PI*2;
                Vector3 n=new Vector3(Mathf.Sqrt(1-y*y)*Mathf.Cos(a),y,Mathf.Sqrt(1-y*y)*Mathf.Sin(a));
                Vector3 right=Vector3.Cross(n,Mathf.Abs(y)>.95f?Vector3.right:Vector3.up).normalized;
                Vector3 up=Vector3.Cross(n,right); float size=.13f+(float)Math.Pow(rng.NextDouble(),5)*.65f;
                Vector3 p=n*400; int j=verts.Count;
                verts.Add(p-right*size-up*size);verts.Add(p+right*size-up*size);verts.Add(p+right*size+up*size);verts.Add(p-right*size+up*size);
                tris.Add(j);tris.Add(j+1);tris.Add(j+2);tris.Add(j);tris.Add(j+2);tris.Add(j+3);
            }
            mesh.SetVertices(verts); mesh.SetTriangles(tris,0); mesh.RecalculateBounds();
            g.AddComponent<MeshFilter>().sharedMesh=mesh;
            g.AddComponent<MeshRenderer>().material=Visuals.Material(null,new Color(.72f,.78f,.9f),true);
            return g.transform;
        }
    }
}
