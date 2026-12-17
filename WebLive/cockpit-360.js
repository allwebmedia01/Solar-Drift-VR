import * as THREE from 'three';
// 360° equirectangular cockpit interiors (assets/cockpit360/cockpit-NN.webp, windows are transparent).
// A sphere around the seat: the cabin frames the view in every direction, windows show the real scene.
// Opaque + alphaTest, so frame/dashboard properly hide the enemies behind them and 3D UI inside the sphere stays in front.
export const RADIUS=4.5;               // > menu ship preview distance (3.65 m)
const BY_SHIP=[6,2,5,4,3];             // Sentinel, Spectre, Guardian, Nova, Lancer -> image number (1 = purple, spare)
// Height of each windshield centre above the horizon (measured from the alpha mask). The menu panel sits at eye level,
// so we tilt the cabin down until the windshield centre is just above eye level and the panel sits inside the window.
const WIN_PITCH={1:12.9,2:22.5,3:23,4:19.8,5:10.8,6:22.5},EYE_PITCH=12;
const YAW=-Math.PI/2;  // SphereGeometry maps image centre (u=.5) to -X after the mirror; turn it to face -Z (forward)
export const GUN={x:2.6,y:-1.0,z:-5.4,cy:-1.3,cz:-5.8};   // outside the 4.5 m shell, ship frame
globalThis.__sdGunMounts=GUN;
export function createCockpit360(scene,rig){
 const geo=new THREE.SphereGeometry(RADIUS,64,48);geo.scale(-1,1,1);
 const mat=new THREE.MeshBasicMaterial({alphaTest:.5,toneMapped:false,fog:false});mat.alphaToCoverage=true;
 const mesh=new THREE.Mesh(geo,mat);mesh.frustumCulled=false;mesh.visible=false;rig.add(mesh);
 // Wing gun barrels (VR only): visible through the windshield, the shots start at their tips.
 const pods=new THREE.Group(),barrelMat=new THREE.MeshStandardMaterial({color:0x4a5663,metalness:.85,roughness:.35}),tipMat=new THREE.MeshBasicMaterial({color:0x7eeaff,toneMapped:false});
 for(const [x,y,z] of [[-GUN.x,GUN.y,GUN.z],[GUN.x,GUN.y,GUN.z],[0,GUN.cy,GUN.cz]]){const g=new THREE.Group(),big=x===0;
  const barrel=new THREE.Mesh(new THREE.CylinderGeometry(big?.1:.06,big?.13:.09,1.6,10),barrelMat);barrel.rotation.x=Math.PI/2;barrel.position.z=.8;
  const tip=new THREE.Mesh(new THREE.TorusGeometry(big?.11:.07,.018,6,14),tipMat);tip.position.z=0;
  const mount=new THREE.Mesh(new THREE.BoxGeometry(big?.34:.22,big?.2:.16,.5),barrelMat);mount.position.z=1.6;
  g.add(barrel,tip,mount);g.position.set(x,y,z);pods.add(g)}
 pods.visible=false;rig.add(pods);
 const cache=new Map(),loader=new THREE.TextureLoader();let wanted=-1,loaded=-1,pending=-1;
 function load(n){if(cache.has(n)){mat.map=cache.get(n);mat.needsUpdate=true;loaded=n;return}if(pending===n)return;pending=n;
  loader.load('assets/cockpit360/cockpit-'+String(n).padStart(2,'0')+'.webp',t=>{t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;cache.set(n,t);pending=-1;if(wanted===n){mat.map=t;mat.needsUpdate=true;loaded=n}},undefined,()=>{pending=-1})}
 // Orientation = headPart * artPart.  artPart: image centre -> forward, tilted so the windshield sits at eye level.
 // headPart: menu = yaw the cabin was aligned to; flight = the pilot's own yaw+pitch (cabin locked in front of the face, like a helmet/gamepad view).
 const artQ=new THREE.Quaternion(),headQ=new THREE.Quaternion(),E=new THREE.Euler(),tq=new THREE.Quaternion(),tv=new THREE.Vector3();let aligned=false,alignYaw=0;
 function setArt(n){artQ.setFromEuler(E.set(0,YAW,(WIN_PITCH[n]-EYE_PITCH)*Math.PI/180,'YXZ'))}
 // lockQ: pilot's head rotation in rig space (or null to keep the menu alignment)
 function update(visible,shipIndex,lockQ,showGuns){const n=BY_SHIP[((shipIndex%5)+5)%5];if(n!==wanted){wanted=n;setArt(n);load(n)}mesh.visible=!!visible&&loaded===wanted&&!!mat.map;pods.visible=!!showGuns&&mesh.visible;
  if(lockQ){E.setFromQuaternion(lockQ,'YXZ');headQ.setFromEuler(E.set(E.x,E.y,0,'YXZ'))}else headQ.setFromEuler(E.set(0,alignYaw,0,'YXZ'));
  mesh.quaternion.copy(headQ).multiply(artQ)}
 // The headset's forward at session start is arbitrary (guardian/recenter), so face the seat toward where the pilot looks.
 function align(headWorldQ){tq.copy(rig.quaternion).invert().multiply(headWorldQ);tv.set(0,0,-1).applyQuaternion(tq);alignYaw=Math.atan2(-tv.x,-tv.z);aligned=true}
 function reset(){aligned=false;alignYaw=0}
 return {update,align,reset,get aligned(){return aligned},mesh,get loaded(){return loaded},get visible(){return mesh.visible}};
}
