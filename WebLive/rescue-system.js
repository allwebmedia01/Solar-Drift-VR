import * as THREE from 'three';
// Fictional, exhibition-scaled rescue exercise; not the actual ISS or a real incident.
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
const metal=new THREE.MeshStandardMaterial({color:0xc3d6de,metalness:.6,roughness:.38}),dark=new THREE.MeshStandardMaterial({color:0x223849,metalness:.4,roughness:.6}),gold=new THREE.MeshStandardMaterial({color:0xf3bd60,emissive:0x9a5c12,emissiveIntensity:.35,metalness:.3,roughness:.5}),blue=new THREE.MeshStandardMaterial({color:0x245b94,metalness:.45,roughness:.36}),red=new THREE.MeshBasicMaterial({color:0xff704e}),green=new THREE.MeshBasicMaterial({color:0x70ffcb});
function box(g,w,h,d,x=0,y=0,z=0,mat=metal){const m=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);m.position.set(x,y,z);g.add(m);return m}
export const RESCUE_LEVELS={easy:{time:240,energy:100,range:2.65,hazards:5,damage:12},normal:{time:180,energy:100,range:2.25,hazards:8,damage:17},hard:{time:120,energy:80,range:1.9,hazards:11,damage:22}};
export function createRescue(scene){
 const root=new THREE.Group();scene.add(root);root.visible=false;
 const satellite=new THREE.Group();root.add(satellite);
 box(satellite,.38,.31,.64);box(satellite,.28,.25,.18,0,0,.39,dark);box(satellite,.21,.18,.17,0,0,-.4,gold);
 for(const side of [-1,1]){box(satellite,.20,.05,.05,side*.3,0,0);box(satellite,.65,.035,.37,side*.72,0,0,blue);for(let i=0;i<5;i++)box(satellite,.009,.04,.38,side*.72-.26+i*.13,0,0,dark);box(satellite,.65,.041,.008,side*.72,0,0,dark)}
 const dish=new THREE.Mesh(new THREE.SphereGeometry(.17,20,12,0,Math.PI*2,0,Math.PI*.28),metal);dish.position.set(0,.22,.06);satellite.add(dish);
 const ports=[box(satellite,.12,.10,.08,-.13,.17,.12,red),box(satellite,.12,.10,.08,.13,.17,.12,red)];
 const beacon=new THREE.Mesh(new THREE.SphereGeometry(.055,12,8),red);beacon.position.set(0,.24,-.13);satellite.add(beacon);
 const parts=[];for(let j=0;j<3;j++){const p=new THREE.Group();box(p,.15,.12,.22,0,0,0,gold);box(p,.11,.09,.24,0,.04,0,dark);box(p,.19,.028,.09,0,0,.035,metal);root.add(p);parts.push(p)}
 const debris=[];for(let j=0;j<11;j++){const g=new THREE.Group();const m=new THREE.Mesh(new THREE.DodecahedronGeometry(.11+(j%3)*.035,0),dark);g.add(m);box(g,.22,.035,.08,0,.08,0,metal);const ring=new THREE.Mesh(new THREE.TorusGeometry(.23,.009,5,20),new THREE.MeshBasicMaterial({color:0xff8b57,transparent:true,opacity:.6}));ring.rotation.x=Math.PI/2;g.add(ring);root.add(g);debris.push(g)}
 let session=null;
 function start(level,origin,forward,right){const cfg=RESCUE_LEVELS[level]||RESCUE_LEVELS.easy,side=right.clone().normalize(),ahead=forward.clone().normalize(),up=V().crossVectors(side,ahead).normalize(),point=(f,x,y)=>origin.clone().addScaledVector(ahead,f).addScaledVector(side,x).addScaledVector(up,y);
 const station=point(8.3,0,.15),targets=[point(4.4,0,0),point(5.6,1.05,.35),point(6.7,-.9,-.2),station.clone().addScaledVector(ahead,-.65).addScaledVector(side,-.15),station.clone().addScaledVector(ahead,-.65).addScaledVector(side,.15)];
 session={cfg,targets,station,origin:origin.clone(),ahead,side,up,step:0,energy:cfg.energy,combo:0,bestCombo:0,hits:0,elapsed:0,lastPickup:-Infinity,lastHit:-Infinity,level};root.visible=true;for(let j=0;j<3;j++)parts[j].visible=true;ports.forEach(p=>p.material=red);return session}
 function stop(){session=null;root.visible=false}
 function update(dt,earthOffset,shipOffset){if(!session)return null;const s=session;s.elapsed+=dt;root.position.copy(earthOffset);satellite.position.copy(s.station);satellite.quaternion.setFromRotationMatrix(new THREE.Matrix4().lookAt(V(),s.ahead,V(0,1,0)));beacon.material=s.step>=5?green:red;beacon.scale.setScalar(1+.22*Math.sin(s.elapsed*6));for(let j=0;j<3;j++){parts[j].position.copy(s.targets[j]);parts[j].visible=j>=s.step;parts[j].rotation.set(s.elapsed*.6+j,s.elapsed*.8,j)}
 let hit=false;for(let j=0;j<debris.length;j++){const d=debris[j];d.visible=j<s.cfg.hazards;if(!d.visible)continue;const lane=j%2?1:-1,theta=s.elapsed*(.6+j*.055)+j*2.4;d.position.copy(s.origin).addScaledVector(s.ahead,3.1+(j%5)*.87).addScaledVector(s.side,lane*(1.05+.57*Math.sin(theta))).addScaledVector(s.up,.45*Math.cos(theta*.8));d.rotation.set(theta,theta*.6,theta*.3);if(shipOffset.distanceTo(d.position)<.32&&s.elapsed-s.lastHit>1.5){s.lastHit=s.elapsed;s.hits++;s.energy=Math.max(0,s.energy-s.cfg.damage);s.combo=0;hit=true}}
 return {hit,failed:s.energy<=0}}
 function award(){const s=session;if(!s||s.step>=5)return null;s.combo=s.elapsed-s.lastPickup<18?s.combo+1:1;s.bestCombo=Math.max(s.bestCombo,s.combo);s.lastPickup=s.elapsed;s.energy=Math.min(100,s.energy+6);const points=(s.step<3?100:175)+Math.max(0,s.combo-1)*25;if(s.step>=3)ports[s.step-3].material=green;s.step++;return {points,complete:s.step===5,step:s.step,combo:s.combo}}
 return {start,stop,update,award,get state(){return session},get target(){return session?.targets[session.step]||null}};
}
