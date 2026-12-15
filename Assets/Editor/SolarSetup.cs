using UnityEditor;
using UnityEditor.SceneManagement;
using UnityEngine;
using UnityEngine.SceneManagement;
using UnityEditor.Build.Reporting;
using System.IO;
namespace SolarDrift {
    public static class SolarSetup {
        const string ScenePath="Assets/Scenes/SolarDrift.unity";
        [MenuItem("Solar Drift/1 - Create or open experience")]
        public static void CreateScene() {
            Directory.CreateDirectory("Assets/Scenes");
            if(!File.Exists(ScenePath)) {
                var scene=EditorSceneManager.NewScene(NewSceneSetup.EmptyScene,NewSceneMode.Single);
                new GameObject("Solar Drift - runtime bootstrap");
                EditorSceneManager.SaveScene(scene,ScenePath);
            } else EditorSceneManager.OpenScene(ScenePath);
            EditorBuildSettings.scenes=new[]{new EditorBuildSettingsScene(ScenePath,true)};
        }
        [MenuItem("Solar Drift/2 - Set Android player settings")]
        public static void Configure() {
            EditorUserBuildSettings.SwitchActiveBuildTarget(BuildTargetGroup.Android,BuildTarget.Android);
            PlayerSettings.productName="Solar Drift VR";
            PlayerSettings.companyName="Allwebmedia";
            PlayerSettings.SetApplicationIdentifier(BuildTargetGroup.Android,"com.allwebmedia.solardrift");
            PlayerSettings.SetScriptingBackend(BuildTargetGroup.Android,ScriptingImplementation.IL2CPP);
            PlayerSettings.Android.targetArchitectures=AndroidArchitecture.ARM64;
            PlayerSettings.Android.minSdkVersion=AndroidSdkVersions.AndroidApiLevel29;
            PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android,false);
            PlayerSettings.SetGraphicsAPIs(BuildTarget.Android,new[]{UnityEngine.Rendering.GraphicsDeviceType.Vulkan});
            Debug.Log("Enable Android OpenXR, Meta Quest Support, Oculus Touch Controller Profile and Hand Tracking in XR Plug-in Management; select Input System and resolve Project Validation before building.");
        }
        [MenuItem("Solar Drift/3 - Build Quest APK")]
        public static void Build() {
            if(!File.Exists(ScenePath)) CreateScene();
            if(EditorUserBuildSettings.activeBuildTarget!=BuildTarget.Android) { Debug.LogError("Configure Android and OpenXR first.");return; }
            var settings=UnityEditor.XR.Management.XRGeneralSettingsPerBuildTarget.XRGeneralSettingsForBuildTarget(BuildTargetGroup.Android);
            if(settings==null||settings.Manager==null||settings.Manager.activeLoaders.Count==0) { Debug.LogError("No Android XR loader enabled.");return; }
            Directory.CreateDirectory("Builds");
            var report=BuildPipeline.BuildPlayer(new[]{ScenePath},"Builds/SolarDrift.apk",BuildTarget.Android,BuildOptions.None);
            if(report.summary.result!=BuildResult.Succeeded) Debug.LogError("Build failed: "+report.summary.result);
        }
    }
}
