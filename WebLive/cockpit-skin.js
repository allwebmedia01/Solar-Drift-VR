import * as THREE from 'three';
export const SKINS=['Sentinel','Assault','Panoramic','Armored','Aero'];
const layouts=[
 {x:.5,y:.906,w:.252,h:.094},
 {x:.5,y:.817,w:.202,h:.125},
 {x:.5,y:.744,w:.215,h:.109},
 {x:.5,y:.843,w:.212,h:.094},
 {x:.5,y:.863,w:.234,h:.093}
];
// Uniform canopy rim: every skin gets the same dark edge on all four sides so the cockpit always reads as full-screen,
// even for artwork whose top/sides are open (e.g. Armored).
function rim(c){const W=1672,H=941,edge=(x0,y0,x1,y1,rx,ry,rw,rh)=>{const g=c.createLinearGradient(x0,y0,x1,y1);g.addColorStop(0,'rgba(3,8,14,.94)');g.addColorStop(.55,'rgba(3,8,14,.55)');g.addColorStop(1,'rgba(3,8,14,0)');c.fillStyle=g;c.fillRect(rx,ry,rw,rh)};
 edge(0,0,0,H*.075,0,0,W,H*.075);edge(0,0,W*.05,0,0,0,W*.05,H);edge(W,0,W*.95,0,W*.95,0,W*.05,H);edge(0,H,0,H*.93,0,H*.93,W,H*.07);
 c.strokeStyle='rgba(92,225,230,.35)';c.lineWidth=2;c.beginPath();c.roundRect(W*.05,H*.075,W*.9,H*.855,18);c.stroke()}
export function createCockpitSkin(scene){
 const frame=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));frame.renderOrder=190;frame.frustumCulled=false;frame.visible=false;scene.add(frame);
 const canvas=document.createElement('canvas');canvas.width=1672;canvas.height=941;const c=canvas.getContext('2d'),tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));display.renderOrder=191;display.frustumCulled=false;display.visible=false;scene.add(display);
 let index=0;
 const cache=new Map();let token=0,loaded=-1,key='',error='';const tmp=new THREE.Vector3(),loader=new THREE.TextureLoader();
 async function select(n){index=(n+5)%5;try{localStorage.setItem('solar-drift-skin',String(index))}catch{}const wanted=index,id=++token;error='';try{let t=cache.get(wanted);if(!t){const r=await fetch('assets/cockpit/skin-'+String(wanted+1).padStart(2,'0')+'.png.b64');if(!r.ok)throw Error('Skin HTTP '+r.status);const b64=(await r.text()).trim();const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));try{t=await loader.loadAsync(url)}finally{URL.revokeObjectURL(url)}t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;cache.set(wanted,t)}if(id!==token)return;frame.material.map=t;frame.material.needsUpdate=true;loaded=wanted;key=''}catch(e){if(id===token)error=String(e.message||e)}}
 select(index);
 function draw(state){const l=layouts[loaded],k=[loaded,state.speed,state.boost,state.weapon,state.level].join('|');if(k===key||!l)return;key=k;c.clearRect(0,0,1672,941);rim(c);const x=l.x*1672,y=l.y*941,w=l.w*1672,h=l.h*941;
 const g=c.createLinearGradient(0,y-h/2,0,y+h/2);g.addColorStop(0,'rgba(6,22,34,.92)');g.addColorStop(1,'rgba(3,11,19,.96)');
 c.fillStyle=g;c.beginPath();c.roundRect(x-w/2,y-h/2,w,h,8);c.fill();
 c.strokeStyle='rgba(92,225,230,.55)';c.lineWidth=1.5;c.stroke();
 c.fillStyle='rgba(92,225,230,.22)';c.fillRect(x-w*.38,y-h/2+1,w*.76,2);
 const cols=[['THRUST',String(state.speed).padStart(2,'0'),'#dff8ff'],['BOOST',state.boost+'%',state.boost>30?'#6ff3e8':'#ff9d7a'],['SYSTEM',state.weapon+' · L'+state.level,'#ffd584']];
 c.textAlign='center';for(let i=0;i<3;i++){const xx=x+(i-1)*w/3;c.fillStyle='#7ca8bc';c.font='700 11px system-ui';c.fillText(cols[i][0],xx,y-h*.19);c.fillStyle=cols[i][2];c.font=i===2?'700 17px system-ui':'800 25px system-ui';c.fillText(cols[i][1],xx,y+h*.22);if(i<2){c.strokeStyle='rgba(92,200,220,.24)';c.beginPath();c.moveTo(xx+w/6,y-h*.30);c.lineTo(xx+w/6,y+h*.30);c.stroke()}}
 c.fillStyle='rgba(92,225,230,.14)';c.fillRect(x-w*.42,y+h*.34,w*.84,3);
 c.fillStyle=state.boost>30?'#5ce1e6':'#ff8a6b';c.fillRect(x-w*.42,y+h*.34,w*.84*Math.max(0,Math.min(1,state.boost/100)),3);
 tex.needsUpdate=true;
 }
 function update({visible,camera,p,q,speed,boost,weapon,level}){const on=visible&&loaded>=0;frame.visible=display.visible=on;if(!on)return;const d=.65,height=2*d*Math.tan(THREE.MathUtils.degToRad(camera.fov*.5)),width=height*camera.aspect;for(const m of [frame,display]){m.position.copy(p).add(tmp.set(0,0,-d).applyQuaternion(q));m.quaternion.copy(q);m.scale.set(width,height,1)}draw({speed:Math.round(speed*10),boost:Math.round(boost),weapon,level})}
 return {update,select,cycle(){select(index+1)},get index(){return index},get loaded(){return loaded},get visible(){return frame.visible},get error(){return error}};
}
