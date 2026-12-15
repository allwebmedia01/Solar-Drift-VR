using System;
using System.Collections.Generic;
using System.IO;
using UnityEditor;
using UnityEditor.XR.Management;
using UnityEditor.XR.Management.Metadata;
using UnityEditor.XR.OpenXR.Features;
using UnityEngine;
using UnityEngine.XR.Management;
using UnityEngine.XR.OpenXR;
using UnityEngine.XR.OpenXR.Features;
using UnityEditor.Build.Reporting;
namespace SolarDrift {
 public static class QuestBatch {
  public static void Build(){
   var group=BuildTargetGroup.Android;
   if(!EditorBuildSettings.TryGetConfigObject<XRGeneralSettingsPerBuildTarget>(XRGeneralSettings.k_SettingsKey,out var per)||per==null){
    Directory.CreateDirectory("Assets/XR/Settings");
    per=ScriptableObject.CreateInstance<XRGeneralSettingsPerBuildTarget>();
    AssetDatabase.CreateAsset(per,"Assets/XR/Settings/XRGeneralSettings.asset");
    EditorBuildSettings.AddConfigObject(XRGeneralSettings.k_SettingsKey,per,true);
   }
   if(!per.HasSettingsForBuildTarget(group))per.CreateDefaultSettingsForBuildTarget(group);
   if(!per.HasManagerSettingsForBuildTarget(group))per.CreateDefaultManagerSettingsForBuildTarget(group);
   var general=per.SettingsForBuildTarget(group);general.InitManagerOnStart=true;
   if(!XRPackageMetadataStore.AssignLoader(general.Manager,"UnityEngine.XR.OpenXR.OpenXRLoader",group)&&general.Manager.activeLoaders.Count==0)throw new Exception("OpenXR loader setup failed");
   EditorUtility.SetDirty(general);EditorUtility.SetDirty(per);EditorUtility.SetDirty(general.Manager);
   FeatureHelpers.RefreshFeatures(group);
   var settings=OpenXRSettings.GetSettingsForBuildTargetGroup(group);
   if(settings==null)throw new Exception("OpenXR settings not found");
   var features=new List<OpenXRFeature>();settings.GetFeatures(features);
   bool quest=false,touch=false,hands=false;
   foreach(var feature in features){
    string name=feature.GetType().Name;
    if(name=="MetaQuestFeature"||name=="OculusTouchControllerProfile"||name=="HandTracking"||name=="HandTrackingFeature"||name=="MetaHandTrackingAim"||name=="HandInteractionProfile"||name=="OpenXRCompositionLayersFeature"){
     feature.enabled=true;EditorUtility.SetDirty(feature);Debug.Log("Enabled XR feature: "+name);
     quest|=name=="MetaQuestFeature";touch|=name=="OculusTouchControllerProfile";hands|=name=="HandTracking"||name=="HandTrackingFeature";
    }
   }
   if(!quest||!touch||!hands)throw new Exception("Required Quest features missing. "+quest+" "+touch+" "+hands);
   EditorUtility.SetDirty(settings);
   PlayerSettings.productName="Solar Drift VR";PlayerSettings.companyName="Allwebmedia";
   PlayerSettings.SetApplicationIdentifier(group,"com.allwebmedia.solardrift");
   PlayerSettings.SetScriptingBackend(group,ScriptingImplementation.IL2CPP);
   PlayerSettings.Android.targetArchitectures=AndroidArchitecture.ARM64;PlayerSettings.Android.minSdkVersion=AndroidSdkVersions.AndroidApiLevel29;
   PlayerSettings.SetUseDefaultGraphicsAPIs(BuildTarget.Android,false);PlayerSettings.SetGraphicsAPIs(BuildTarget.Android,new[]{UnityEngine.Rendering.GraphicsDeviceType.Vulkan});
   PlayerSettings.colorSpace=ColorSpace.Linear;PlayerSettings.Android.useCustomKeystore=false;EditorUserBuildSettings.buildAppBundle=false;
   var assets=AssetDatabase.LoadAllAssetsAtPath("ProjectSettings/ProjectSettings.asset");
   if(assets.Length>0){var so=new SerializedObject(assets[0]);var prop=so.FindProperty("activeInputHandler");if(prop!=null){prop.intValue=1;so.ApplyModifiedPropertiesWithoutUndo();}}
   SolarSetup.CreateScene();AssetDatabase.SaveAssets();SolarReadiness.Validate();
   Directory.CreateDirectory("Builds");
   var report=BuildPipeline.BuildPlayer(new[]{"Assets/Scenes/SolarDrift.unity"},"Builds/SolarDrift.apk",BuildTarget.Android,BuildOptions.None);
   Debug.Log("SOLAR_BUILD_RESULT="+report.summary.result+" bytes="+report.summary.totalSize);
   if(report.summary.result!=BuildResult.Succeeded)throw new Exception("Build failed "+report.summary.result);
  }
 }
}
