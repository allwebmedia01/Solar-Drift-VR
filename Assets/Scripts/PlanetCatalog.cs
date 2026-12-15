using UnityEngine;

namespace SolarDrift {
    public sealed class PlanetData {
        public readonly string Id, Name, Thai;
        public readonly float Au, OrbitDays, SpinDays, Tilt, Ecc, Inclination, Radius, Phase;
        public readonly Color Dark, Light;
        public PlanetData(string id,string name,string thai,float au,float orbit,float spin,float tilt,float ecc,float incl,float radius,float phase,Color dark,Color light) {
            Id=id; Name=name; Thai=thai; Au=au; OrbitDays=orbit; SpinDays=spin; Tilt=tilt; Ecc=ecc; Inclination=incl; Radius=radius; Phase=phase; Dark=dark; Light=light;
        }
    }
    public static class PlanetCatalog {
        static Color C(float r,float g,float b) => new Color(r,g,b);
        // Astronomical periods in Earth days; display radii in scene metres, deliberately compressed.
        public static readonly PlanetData[] All = {
            new("sun","Sun","ดวงอาทิตย์",0,0,25.38f,7.25f,0,0,6,0,C(.75f,.13f,.015f),C(1,.84f,.25f)),
            new("mercury","Mercury","ดาวพุธ",.387f,87.97f,58.65f,.034f,.2056f,7f,.7f,35,C(.15f,.13f,.12f),C(.64f,.59f,.52f)),
            new("venus","Venus","ดาวศุกร์",.723f,224.7f,-243f,2.64f,.0068f,3.39f,1.25f,85,C(.45f,.23f,.08f),C(.95f,.79f,.46f)),
            new("earth","Earth","โลก",1,365.256f,.99727f,23.44f,.0167f,0,1.3f,132,C(.025f,.12f,.32f),C(.15f,.47f,.26f)),
            new("mars","Mars","ดาวอังคาร",1.524f,686.98f,1.026f,25.19f,.0934f,1.85f,.95f,160,C(.35f,.075f,.025f),C(.86f,.38f,.14f)),
            new("jupiter","Jupiter","ดาวพฤหัสบดี",5.203f,4332.59f,.414f,3.13f,.0489f,1.3f,3.5f,20,C(.39f,.21f,.14f),C(.89f,.76f,.57f)),
            new("saturn","Saturn","ดาวเสาร์",9.537f,10759f,.444f,26.73f,.0565f,2.49f,3.1f,67,C(.46f,.31f,.17f),C(.91f,.83f,.61f)),
            new("uranus","Uranus","ดาวยูเรนัส",19.19f,30688f,-.718f,82.23f,.0472f,.77f,2.15f,112,C(.13f,.43f,.48f),C(.63f,.87f,.88f)),
            new("neptune","Neptune","ดาวเนปจูน",30.07f,60182f,.671f,28.32f,.0086f,1.77f,2.1f,155,C(.13f,.26f,.51f),C(.39f,.61f,.83f))
        };
        public static float DisplayOrbit(float au) => au <= 0 ? 0 : 12 + 12 * Mathf.Log(1 + au * 3);
        public static Vector3 Position(PlanetData p, double days) {
            if(p.OrbitDays == 0) return Vector3.zero;
            double mean=(p.Phase*Mathf.Deg2Rad+days/p.OrbitDays*2*System.Math.PI)%(2*System.Math.PI);
            double e=mean;
            for(int i=0;i<6;i++) e-=(e-p.Ecc*System.Math.Sin(e)-mean)/(1-p.Ecc*System.Math.Cos(e));
            float a=DisplayOrbit(p.Au);
            return Quaternion.AngleAxis(p.Inclination,Vector3.right)*new Vector3(a*((float)System.Math.Cos(e)-p.Ecc),0,a*Mathf.Sqrt(1-p.Ecc*p.Ecc)*(float)System.Math.Sin(e));
        }
    }
}
