import * as THREE from 'three';

// Alpha PNGs: the game world is rendered behind the window cutouts.
// These wide artwork panoramas are cylindrical approximations, not stitched spherical scans.
export const SKINS=['Vector','Sentinel','Aero','Horizon','Assault','Nova'];
const N=SKINS.length, DEFAULT=2, R=1.45;
const STORAGE='solar-drift-panorama-v38';
const xrEnabled=new URLSearchParams(location.search).get('vrskin')!=='off';
export function createCockpitSkin(scene){
 const mat=new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
 const frame=new THREE.Mesh(new THREE.PlaneGeometry(1,1),mat);
 frame.renderOrder=190;frame.frustumCulled=false;frame.visible=false;scene.add(frame);
 const room=new THREE.Group();room.visible=false;scene.add(room);
 const geom=new THREE.CylinderGeometry(R,R,1,64,1,true);
 // Face inward, put the seam behind the pilot, and preserve image left/right.
 const uv=geom.attributes.uv;for(let i=0;i<uv.count;i++)uv.setX(i,1-uv.getX(i));uv.needsUpdate=true;
 const wrapMat=new THREE.MeshBasicMaterial({side:THREE.BackSide,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
 const wrap=new THREE.Mesh(geom,wrapMat);wrap.renderOrder=190;wrap.frustumCulled=false;room.add(wrap);
 const capMat=new THREE.MeshBasicMaterial({color:0x111a25,side:THREE.DoubleSide,transparent:true,depthTest:false,depthWrite:false,toneMapped:false});
 const caps=[-1,1].map(sign=>{const cap=new THREE.Mesh(new THREE.CircleGeometry(R,64),capMat);cap.rotation.x=Math.PI/2;cap.renderOrder=189;cap.frustumCulled=false;room.add(cap);return {cap,sign}});
 const canvas=document.createElement('canvas');canvas.width=768;canvas.height=112;
 const c=canvas.getContext('2d'),tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));
 display.renderOrder=191;display.frustumCulled=false;display.visible=false;scene.add(display);
 let index=DEFAULT;try{const s=localStorage.getItem(STORAGE),n=Number(s);if(s!==null&&Number.isInteger(n)&&n>=0&&n<N)index=n}catch{}
 const cache=new Map();const loader=new THREE.TextureLoader();const tmp=new THREE.Vector3(),shipQ=new THREE.Quaternion();
 let token=0,loaded=-1,key='',error='',aspect=3;
 async function select(n){
  index=((n%N)+N)%N;try{localStorage.setItem(STORAGE,String(index))}catch{}
  const wanted=index,id=++token;error='';
  try{
   let t=cache.get(wanted);
   if(!t){
    t=await loader.loadAsync('assets/cockpit/panorama-'+String(wanted+1).padStart(2,'0')+'.png?v=38');
    if(id!==token){t.dispose();return}
    t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=2;cache.set(wanted,t);
   }
   if(id!==token)return;
   cache.delete(wanted);cache.set(wanted,t);
   mat.map=wrapMat.map=t;mat.needsUpdate=wrapMat.needsUpdate=true;
   aspect=t.image.width/t.image.height;loaded=wanted;key='';
   // Only keep the three most recent textures in GPU memory on Quest.
   while(cache.size>3){const first=cache.keys().next().value;cache.get(first).dispose();cache.delete(first)}
  }catch(e){if(id===token)error=String(e.message||e)}
 }
 select(index);
 function draw(s){
  const k=[s.speed,s.boost,s.weapon,s.level].join('|');if(k===key)return;key=k;
  c.clearRect(0,0,768,112);c.fillStyle='rgba(5,15,25,.90)';c.beginPath();c.roundRect(0,0,768,112,13);c.fill();
  c.textAlign='center';c.textBaseline='middle';
  const cols=[['THRUST',String(s.speed).padStart(2,'0')],['BOOST',s.boost+'%'],['WEAPON',s.weapon+' L'+s.level]];
  for(let i=0;i<3;i++){
   const x=(i+.5)*256;c.font='600 16px system-ui';c.fillStyle='#9bb7c8';c.fillText(cols[i][0],x,24);
   c.font=i===2?'600 27px system-ui':'700 36px system-ui';c.fillStyle='#e4f8ff';c.fillText(cols[i][1],x,71,238);
   if(i<2){c.fillStyle='#315060';c.fillRect((i+1)*256-1,23,2,66)}
  }tex.needsUpdate=true;
 }
 function update({visible,xr=false,rig,camera,p,q,speed,boost,weapon,level}){
  const on=visible&&loaded>=0&&(!xr||xrEnabled);
  frame.visible=on&&!xr;room.visible=on&&xr;display.visible=on;
  if(!on)return;
  if(xr){
   // Keep the cockpit aligned to the ship, not to head rotation.
   rig.getWorldQuaternion(shipQ);room.position.copy(p);room.quaternion.copy(shipQ);
   const height=Math.max(2.45,Math.min(3.35,2*Math.PI*R/aspect));
   wrap.scale.y=height;wrap.position.y=-.12;
   for(const {cap,sign} of caps)cap.position.y=-.12+sign*height/2;
   display.position.copy(p).add(tmp.set(0,-.66,-R*.93).applyQuaternion(shipQ));
   display.quaternion.copy(shipQ);display.scale.set(.68,.10,1);
  }else{
   const d=.65,height=2*d*Math.tan(THREE.MathUtils.degToRad(camera.fov*.5)),width=height*camera.aspect;
   // Cover the viewport without stretching the cockpit; crop excess panorama edges.
   const w=Math.max(width,height*aspect),h=w/aspect;
   frame.position.copy(p).add(tmp.set(0,0,-d).applyQuaternion(q));frame.quaternion.copy(q);frame.scale.set(w,h,1);
   display.position.copy(p).add(tmp.set(0,-height*.407,-d+.002).applyQuaternion(q));display.quaternion.copy(q);display.scale.set(Math.min(width*.34,height*.65),height*.095,1);
  }
  draw({speed:Math.round(speed*10),boost:Math.round(boost),weapon,level});
 }
 return {update,cycle(){select(index+1)},get index(){return index},get loaded(){return loaded},get visible(){return frame.visible||room.visible},get error(){return error},get supportsXR(){return xrEnabled}};
}
