Shader "SolarDrift/Shell" {
 Properties { _MainTex("Clouds",2D)="black"{} _Tint("Tint",Color)=(1,1,1,.5) _Cloud("Cloud",Float)=0 _Solar("Solar corona",Float)=0 }
 SubShader { Tags {"Queue"="Transparent" "RenderType"="Transparent"} Cull Back ZWrite Off Blend SrcAlpha OneMinusSrcAlpha
 Pass {
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #pragma multi_compile_instancing
 #include "UnityCG.cginc"
 sampler2D _MainTex;float4 _Tint;float _Cloud,_Solar;
 struct appdata {float4 vertex:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0; UNITY_VERTEX_INPUT_INSTANCE_ID};
 struct v2f {float4 pos:SV_POSITION;float3 wp:TEXCOORD0;float3 n:TEXCOORD1;float2 uv:TEXCOORD2;UNITY_VERTEX_OUTPUT_STEREO};
 v2f vert(appdata v){v2f o;UNITY_SETUP_INSTANCE_ID(v);UNITY_INITIALIZE_OUTPUT(v2f,o);UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);o.pos=UnityObjectToClipPos(v.vertex);o.wp=mul(unity_ObjectToWorld,v.vertex).xyz;o.n=UnityObjectToWorldNormal(v.normal);o.uv=v.uv;return o;}
 fixed4 frag(v2f i):SV_Target{
 UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(i);
 float3 n=normalize(i.n),v=normalize(_WorldSpaceCameraPos-i.wp),l=normalize(-i.wp+float3(.0001,.0001,.0001));
 float day=smoothstep(-.25,.35,dot(n,l));float rim=pow(1-saturate(dot(n,v)),3);
 float alpha=rim*_Tint.a*lerp(.03+.97*day,1,_Solar);float cloud=tex2D(_MainTex,i.uv).r;
 alpha=lerp(alpha,saturate((cloud-.08)*1.1)*(.04+.76*day),_Cloud);
 return fixed4(_Tint.rgb*lerp(.18+.82*day,1,_Solar),alpha);
 }
 ENDCG
 }
 }
}
