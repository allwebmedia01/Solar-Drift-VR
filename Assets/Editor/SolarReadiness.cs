using UnityEditor;
using UnityEngine;
using System.IO;
namespace SolarDrift {
    public static class SolarReadiness {
        [MenuItem("Solar Drift/0 - Validate project (no build)")]
        public static void Validate(){
            int errors=0,warnings=0;
            string[] textures={"sun","mercury","venus","earth","mars","jupiter","saturn","uranus","neptune","earth_clouds","earth_night","saturn_ring","milky_way","moon","io","europa","titan"};
            foreach(string id in textures)if(Resources.Load<Texture2D>("Planets/"+id)==null){Debug.LogError("Missing texture: "+id);errors++;}
            foreach(string id in new[]{"SolarSurface","SolarShell","SpaceTrail"}){var shader=Resources.Load<Shader>(id);if(shader==null||!shader.isSupported){Debug.LogError("Missing or unsupported shader: "+id);errors++;}}
            if(Resources.Load<Font>("Fonts/Sarabun-Regular")==null){Debug.LogError("Missing Thai font");errors++;}
            if(Resources.Load<TextAsset>("Audio/NarrationThai")==null){Debug.LogError("Missing narration text");errors++;}
            foreach(string id in new[]{"sun","mercury","venus","earth","mars","jupiter","saturn","uranus","neptune","intro","complete"})if(Resources.Load<AudioClip>("Audio/VO/"+id)==null){Debug.LogWarning("Missing recorded VO: "+id);warnings++;}
            if(!File.Exists("Assets/Scenes/SolarDrift.unity")){Debug.LogWarning("Create the experience scene via Solar Drift menu.");warnings++;}
            Debug.Log("Solar Drift readiness: "+errors+" errors, "+warnings+" warnings. This checks editor resources only; not an APK build or device test.");
        }
    }
}
