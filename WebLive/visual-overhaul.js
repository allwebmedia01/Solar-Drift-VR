import * as THREE from 'three';
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export function createQualityController(){
 let tier=2,avg=16.7,elapsed=0,bad=0,good=0,wasXR=false;
 function tick(ms,xr){if(xr!==wasXR){wasXR=xr;tier=xr?1:2;avg=xr?13.9:16.7;elapsed=bad=good=0}if(!Number.isFinite(ms)||ms<=0||ms>250)return tier;avg=avg*.94+ms*.06;elapsed+=ms;if(elapsed>=2000){elapsed=0;const limit=xr?17.2:24;if(avg>limit){bad++;good=0}else if(avg<(xr?14:18)){good++;bad=0}else{bad=good=0}if(bad>=2){tier=Math.max(0,tier-1);bad=0}if(good>=4){tier=Math.min(xr?1:2,tier+1);good=0}}return tier}
 return {tick,get tier(){return tier},get frameMs(){return avg}};
}
export function createVisualOverhaul(scene,renderer,earth,radius){
 const adaptive=createQualityController();let tier=2,applied=-1,xrState=false,sky='fallback',lastRatio=renderer.getPixelRatio(),effects=[],serial=0;
 const glowCanvas=document.createElement('canvas');glowCanvas.width=glowCanvas.height=128;const g=glowCanvas.getContext('2d'),grad=g.createRadialGradient(64,64,0,64,64,64);grad.addColorStop(0,'rgba(255,255,255,1)');grad.addColorStop(.14,'rgba(255,255,255,.85)');grad.addColorStop(.42,'rgba(255,255,255,.16)');grad.addColorStop(1,'rgba(255,255,255,0)');g.fillStyle=grad;g.fillRect(0,0,128,128);const glowTex=new THREE.CanvasTexture(glowCanvas);
 const sprite=(color,size,opacity)=>{const m=new THREE.Sprite(new THREE.SpriteMaterial({map:glowTex,color,opacity,transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));m.scale.setScalar(size);return m};
 // Restore original sky without procedural haze or an alternate texture.
 scene.backgroundBlurriness=0;
 scene.backgroundIntensity=1;
 sky='loading';
 const sunDir=V(-10,7,7).normalize();
 // Thin sunlit atmospheric scattering layer: stronger on the lit limb, subdued at night.
 const atm=new THREE.Mesh(new THREE.SphereGeometry(radius*1.052,64,40),new THREE.ShaderMaterial({uniforms:{sun:{value:sunDir},strength:{value:.52}},vertexShader:'varying vec3 worldN,worldP;void main(){vec4 p=modelMatrix*vec4(position,1.);worldP=p.xyz;worldN=normalize(mat3(modelMatrix)*normal);gl_Position=projectionMatrix*viewMatrix*p;}',fragmentShader:'uniform vec3 sun;uniform float strength;varying vec3 worldN,worldP;void main(){vec3 n=normalize(worldN),v=normalize(cameraPosition-worldP);float limb=pow(1.0-clamp(dot(n,v),0.0,1.0),3.4);float day=smoothstep(-.28,.45,dot(n,sun));vec3 col=mix(vec3(.08,.22,.52),vec3(.25,.68,1.),day);gl_FragColor=vec4(col,limb*(.12+.88*day)*strength);}',transparent:true,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));earth.add(atm);
 // Speed cues stay peripheral and are disabled at the lowest tier; no screen shake.
 const N=40,positions=new Float32Array(N*6),streakGeo=new THREE.BufferGeometry();streakGeo.setAttribute('position',new THREE.BufferAttribute(positions,3));const streak=new THREE.LineSegments(streakGeo,new THREE.LineBasicMaterial({color:0x8fd8ff,transparent:true,opacity:0,depthWrite:false,toneMapped:false,blending:THREE.AdditiveBlending}));streak.frustumCulled=false;scene.add(streak);streak.visible=false;
 const shockGeo=new THREE.TorusGeometry(1,.018,6,48);
 function blast(pos,big){const root=new THREE.Group();root.position.copy(pos);scene.add(root);const flash=sprite(0xffe4ad,big?7:2.4,.85),outer=sprite(0xff7740,big?12:3.5,.45);root.add(flash,outer);let ring=null;if(big){ring=new THREE.Mesh(shockGeo,new THREE.MeshBasicMaterial({color:0xffd49b,transparent:true,opacity:.65,depthWrite:false,blending:THREE.AdditiveBlending,toneMapped:false}));root.add(ring)}effects.push({root,flash,outer,ring,age:0,duration:big?1.25:.42,big});serial++;while(effects.length>10)remove(effects.shift())}
 function remove(e){scene.remove(e.root);e.flash.material.dispose();e.outer.material.dispose();e.ring?.material.dispose()}
 function reset(){while(effects.length)remove(effects.pop());streak.visible=false;serial=0}
 function tick({dt,rawMs,time,head,fast,speed,active,xr}){tier=adaptive.tick(rawMs,xr);if(tier!==applied||xr!==xrState){xrState=xr;applied=tier;atm.material.uniforms.strength.value=[.32,.45,.52][tier];if(xr){renderer.xr.setFoveation?.([.95,.7,.55][tier])}else{const ratio=Math.min(globalThis.devicePixelRatio||1,[.85,1.15,1.5][tier]);if(Math.abs(ratio-lastRatio)>.01){renderer.setPixelRatio(ratio);lastRatio=ratio}}}
 const p=head.getWorldPosition(V()),q=head.getWorldQuaternion(new THREE.Quaternion());if(scene.background?.image?.width>0)sky='original';
 streak.visible=active&&fast&&speed>3&&tier>0;streak.material.opacity=xr?.12:.24;if(streak.visible){const count=xr?12:tier===2?40:20;streakGeo.setDrawRange(0,count*2);for(let i=0;i<count;i++){const a=i*2.39996,r=2.1+(i%7)*.15,z=-2.5-((time*speed*.9+i*.83)%8),x=Math.cos(a)*r*(-z*.34),y=Math.sin(a)*r*(-z*.34);const start=V(x,y,z).applyQuaternion(q).add(p),end=V(x*1.15,y*1.15,z+.35+speed*.035).applyQuaternion(q).add(p);positions.set(start.toArray(),i*6);positions.set(end.toArray(),i*6+3)}streakGeo.attributes.position.needsUpdate=true}
 for(let i=effects.length-1;i>=0;i--){const e=effects[i];e.age+=dt;const t=Math.min(1,e.age/e.duration);e.flash.material.opacity=(1-t)**3*.85;e.outer.material.opacity=(1-t)*.46;e.flash.scale.setScalar((e.big?5:1.5)*(1+t*2));e.outer.scale.setScalar((e.big?8:2.5)*(1+t*1.8));if(e.ring){e.ring.quaternion.copy(q);e.ring.scale.setScalar(.4+t*8);e.ring.material.opacity=(1-t)*.6}if(t>=1){remove(e);effects.splice(i,1)}}}
 return {tick,blast,reset,get stats(){return {tier,sky,streak:streak.visible,blasts:serial,activeBlasts:effects.length,frameMs:adaptive.frameMs}}};
}
