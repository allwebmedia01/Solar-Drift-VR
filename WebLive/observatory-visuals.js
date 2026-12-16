import * as THREE from 'three';
// Adapted from Solar System Observatory (living-universe.js v36, solar-atmosphere.js v39,
// interior-model.js v39). Display layers and activity are schematic, not live measurements.
export const SIZE=[2.15,.34,.55,.58,.16,.44,1.45,1.19,.88,.85];
export const TILT=[7.25,.034,177.36,23.44,6.68,25.19,3.13,26.73,97.77,28.32];
const SPIN=[25.4,58.646,-243.025,.99727,27.322,1.02596,.41354,.444,.718,.671];
export function rotationRate(i){return 2*Math.PI/(24*Math.pow(Math.abs(SPIN[i]),.55))}
const vn='varying vec2 vUv; varying vec3 n; void main(){vUv=uv;n=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.0);}';
function shell(geo,r,mat){const m=new THREE.Mesh(geo,mat);m.scale.setScalar(r);m.raycast=()=>{};return m}
export function decorate(i,r,axis,geo,tex,detail=false){
 const fx={};if(i===3){fx.cloud=shell(geo,r*1.012,new THREE.MeshStandardMaterial({color:0xffffff,alphaMap:tex('earth_clouds.jpg'),transparent:true,opacity:.7,depthWrite:false}));axis.add(fx.cloud);
 fx.night=shell(geo,r*1.006,new THREE.ShaderMaterial({uniforms:{night:{value:tex('earth_night.jpg')},sunDir:{value:new THREE.Vector3(1,0,0)}},vertexShader:vn,fragmentShader:'uniform sampler2D night;uniform vec3 sunDir;varying vec2 vUv;varying vec3 n;void main(){vec3 c=texture2D(night,vUv).rgb;float dark=1.0-smoothstep(-0.13,0.06,dot(normalize(n),sunDir));gl_FragColor=vec4(c*1.6,dark*0.95);}',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false}));axis.add(fx.night);
 const rim=new THREE.ShaderMaterial({uniforms:{tint:{value:new THREE.Color(0x5caef2)}},vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'varying vec3 n,v;uniform vec3 tint;void main(){float a=pow(1.-abs(dot(normalize(n),normalize(v))),3.);gl_FragColor=vec4(tint,a*.42);}',transparent:true,blending:THREE.AdditiveBlending,depthWrite:false});axis.add(shell(geo,r*1.035,rim))}
 if(detail&&[2,6,7,8,9].includes(i)){fx.storm=shell(geo,r*1.005,new THREE.ShaderMaterial({uniforms:{map:{value:tex(['sun.jpg','mercury.jpg','venus_atmosphere.jpg','earth.jpg','moon.jpg','mars.jpg','jupiter.jpg','saturn.jpg','uranus.jpg','neptune.jpg'][i])},clock:{value:0},sunDir:{value:new THREE.Vector3(1,0,0)}},vertexShader:vn,fragmentShader:'uniform sampler2D map;uniform float clock;uniform vec3 sunDir;varying vec2 vUv;varying vec3 n;void main(){vec2 uv=vUv;uv.x+=0.10*sin(uv.y*38.0)*sin(clock*0.08);vec3 c=texture2D(map,vec2(fract(uv.x),uv.y)).rgb;float light=0.12+0.88*max(0.0,dot(normalize(n),sunDir));gl_FragColor=vec4(c*light,0.78);}',transparent:true,depthWrite:false}));axis.add(fx.storm)}
 if(i===0){const mat=new THREE.ShaderMaterial({uniforms:{clock:{value:0}},vertexShader:'varying vec3 n,v;void main(){n=normalize(normalMatrix*normal);vec4 p=modelViewMatrix*vec4(position,1.);v=normalize(-p.xyz);gl_Position=projectionMatrix*p;}',fragmentShader:'uniform float clock;varying vec3 n,v;void main(){float mu=abs(dot(normalize(n),normalize(v)));float a=atan(n.y,n.x);float streak=.52+.23*sin(a*19.+sin(a*7.)*2.)+.16*sin(a*43.-clock*.025);float glow=smoothstep(0.,.48,mu)*exp(-abs(mu-.52)*5.)*(.09+.25*streak);gl_FragColor=vec4(vec3(1.,.45,.12),glow);}',side:THREE.BackSide,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false});fx.solar=shell(geo,r*1.18,mat);axis.add(fx.solar);
 const pos=[],colors=[];for(let j=0;j<9;j++){const phi=j*2.39996,lat=Math.sin(j*1.7)*.75,u=new THREE.Vector3(Math.cos(phi)*Math.cos(lat),Math.sin(lat),Math.sin(phi)*Math.cos(lat)),v=new THREE.Vector3(-Math.sin(phi),0,Math.cos(phi));for(let strand=0;strand<(detail?4:2);strand++){const height=r*(.045+.014*strand+.028*(j%3)),width=r*(.07+.01*strand);for(let k=0;k<28;k++)for(const t of [k*Math.PI/28,(k+1)*Math.PI/28]){const p=u.clone().multiplyScalar(r*.999+height*Math.sin(t)).addScaledVector(v,width*Math.cos(t));pos.push(p.x,p.y,p.z);colors.push(1,.21+.36*Math.sin(t),.045+.09*strand)}}}
 const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(pos,3));g.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));fx.loops=new THREE.LineSegments(g,new THREE.LineBasicMaterial({vertexColors:true,transparent:true,opacity:.42,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false}));fx.loops.raycast=()=>{};axis.add(fx.loops)}
 return fx;
}
export function updateVisual(fx,spin,t,dir){if(!fx)return;if(fx.cloud)fx.cloud.rotation.y=spin+t*.008+.035;if(fx.night){fx.night.rotation.y=spin;fx.night.material.uniforms.sunDir.value.copy(dir)}if(fx.storm){fx.storm.rotation.y=spin;fx.storm.material.uniforms.clock.value=t;fx.storm.material.uniforms.sunDir.value.copy(dir)}if(fx.solar)fx.solar.material.uniforms.clock.value=t;if(fx.loops)fx.loops.material.opacity=.43+.035*Math.sin(t*.13)}
// Fractions copied from Observatory teaching profiles; the thinnest shells are enlarged for readability.
const profiles=[
[[.2,.713,.9994,1],['แกนกลาง','เขตแผ่รังสี','เขตพาความร้อน','โฟโตสเฟียร์']],
[[.85,.985,1],['แกนโลหะ','เนื้อดาว','เปลือกดาว']],
[[.53,.993,1],['แกนกลาง','เนื้อดาว','เปลือกดาว']],
[[.1916497,.5462251,.9952912,1],['แกนใน','แกนนอก','เนื้อโลก','เปลือกโลก']],
[[.1381295,.1899281,.9769784,1],['แกนใน','แกนนอก','เนื้อดาว','เปลือกดาว']],
[[.4897478,.9853961,1],['แกนกลาง','เนื้อดาว','เปลือกดาว']],
[[.48,.8,.985,1],['บริเวณแกนกระจาย','ไฮโดรเจนโลหะ','ไฮโดรเจนโมเลกุล','ชั้นเมฆ']],
[[.6,.72,.985,1],['บริเวณแกนกระจาย','ไฮโดรเจนโลหะ','ไฮโดรเจนโมเลกุล','ชั้นเมฆ']],
[[.22,.79,1],['บริเวณแกน','ของไหลหนาแน่น','บรรยากาศ']],
[[.25,.82,1],['บริเวณแกน','ของไหลหนาแน่น','บรรยากาศ']]];
const colors=[0xffd172,0xf29548,0xb75e39,0x7c9eaa];
export function interior(i,r,texture){const [raw,names]=profiles[i],radii=raw.map((v,j)=>j===raw.length-2?Math.min(v,.95):v);const group=new THREE.Group();for(let j=0;j<radii.length;j++){const outer=r*radii[j],inner=j?r*radii[j-1]:0,mat=new THREE.MeshStandardMaterial({color:colors[Math.round(j*3/(radii.length-1))],roughness:.9,side:THREE.DoubleSide});const disk=new THREE.Mesh(j?new THREE.RingGeometry(inner,outer,64):new THREE.CircleGeometry(outer,64),mat);disk.position.z=.0008;group.add(disk)}
 const shellMat=new THREE.MeshStandardMaterial({map:texture,roughness:1,side:THREE.DoubleSide});const rear=new THREE.Mesh(new THREE.SphereGeometry(r,48,32,0,Math.PI),shellMat);rear.rotation.y=Math.PI;group.add(rear);group.userData.names=names;return group}
export function interiorNames(i){return profiles[i][1].join(' · ')}
