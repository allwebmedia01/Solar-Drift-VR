using UnityEditor;
using UnityEngine;
namespace SolarDrift {
    public sealed class PlanetTextureImport : AssetPostprocessor {
        void OnPreprocessTexture(){
            if(!assetPath.StartsWith("Assets/Resources/Planets/"))return;
            var t=(TextureImporter)assetImporter;t.textureType=TextureImporterType.Default;
            t.mipmapEnabled=true;t.sRGBTexture=true;t.isReadable=false;t.filterMode=FilterMode.Trilinear;t.anisoLevel=4;
            bool ring=assetPath.Contains("saturn_ring");t.wrapModeU=ring?TextureWrapMode.Clamp:TextureWrapMode.Repeat;t.wrapModeV=TextureWrapMode.Clamp;
            t.alphaSource=ring?TextureImporterAlphaSource.FromInput:TextureImporterAlphaSource.None;t.maxTextureSize=2048;
            var android=t.GetPlatformTextureSettings("Android");android.overridden=true;android.maxTextureSize=2048;android.format=TextureImporterFormat.ASTC_6x6;android.textureCompression=TextureImporterCompression.CompressedHQ;t.SetPlatformTextureSettings(android);
        }
    }
}
