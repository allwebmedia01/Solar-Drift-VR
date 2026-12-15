Shader "SolarDrift/Surface" {
 Properties { _MainTex("Texture",2D)="white"{} _Tint("Tint",Color)=(1,1,1,1) _Emissive("Emissive",Float)=0 _Cutoff("Cutoff",Float)=0 _NightTex("Night",2D)="black"{} _NightStrength("Night strength",Float)=0 _Ring("Ring",Float)=0 _SolarMotion("Solar motion",Float)=0 }
 SubShader {
 Tags {"RenderType"="Opaque" "Queue"="Geometry"} Cull Off
 Pass {
 CGPROGRAM
 #pragma vertex vert
 #pragma fragment frag
 #pragma multi_compile_instancing
 #include "UnityCG.cginc"
 sampler2D _MainTex,_NightTex; float4 _Tint; float _Emissive,_Cutoff,_NightStrength,_Ring,_SolarMotion;
 struct appdata {float4 vertex:POSITION;float3 normal:NORMAL;float2 uv:TEXCOORD0; UNITY_VERTEX_INPUT_INSTANCE_ID };
 struct v2f {float4 pos:SV_POSITION;float2 uv:TEXCOORD0;float3 wp:TEXCOORD1;float3 normal:TEXCOORD2; UNITY_VERTEX_OUTPUT_STEREO };
 v2f vert(appdata v) {
   v2f o; UNITY_SETUP_INSTANCE_ID(v); UNITY_INITIALIZE_OUTPUT(v2f,o); UNITY_INITIALIZE_VERTEX_OUTPUT_STEREO(o);
   o.pos=UnityObjectToClipPos(v.vertex);o.uv=v.uv;o.wp=mul(unity_ObjectToWorld,v.vertex).xyz;o.normal=UnityObjectToWorldNormal(v.normal);return o;
 }
 fixed4 frag(v2f i):SV_Target {
   UNITY_SETUP_STEREO_EYE_INDEX_POST_VERTEX(i);
   float2 uv=i.uv;uv.x+=_SolarMotion*.0012*sin(uv.y*34+_Time.y*.18);fixed4 c=tex2D(_MainTex,uv)*_Tint; clip(c.a-_Cutoff);
   float ndl=dot(normalize(i.normal),normalize(-i.wp+float3(.0001,.0001,.0001))); float lighting=lerp(.015+.985*saturate(ndl),.06+.94*abs(ndl),_Ring); float night=1-smoothstep(-.12,.08,ndl); float solar=1+_SolarMotion*.08*sin(_Time.y*.6+uv.x*50+uv.y*31);return fixed4(c.rgb*lerp(lighting,1,saturate(_Emissive))*solar+tex2D(_NightTex,i.uv).rgb*_NightStrength*night,1);
 }
 ENDCG
 }
 }
}
