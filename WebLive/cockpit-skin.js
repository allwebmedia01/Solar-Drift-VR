import * as THREE from 'three';
export const SKINS=['Sentinel','Assault','Panoramic','Armored','Aero'];
const layouts=[
 {x:.5,y:.906,w:.252,h:.094},
 {x:.5,y:.817,w:.202,h:.125},
 {x:.5,y:.744,w:.215,h:.109},
 {x:.5,y:.843,w:.212,h:.094},
 {x:.5,y:.863,w:.234,h:.093}
];
export function createCockpitSkin(scene){
 const frame=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));frame.renderOrder=190;frame.frustumCulled=false;frame.visible=false;scene.add(frame);
 const canvas=document.createElement('canvas');canvas.width=1672;canvas.height=941;const c=canvas.getContext('2d'),tex=new THREE.CanvasTexture(canvas);tex.colorSpace=THREE.SRGBColorSpace;
 const display=new THREE.Mesh(new THREE.PlaneGeometry(1,1),new THREE.MeshBasicMaterial({map:tex,transparent:true,depthTest:false,depthWrite:false,toneMapped:false}));display.renderOrder=191;display.frustumCulled=false;display.visible=false;scene.add(display);
 let index=4;try{const n=Number(localStorage.getItem('solar-drift-skin'));if(localStorage.getItem('solar-drift-skin')!==null&&Number.isInteger(n)&&n>=0&&n<5)index=n}catch{}
 const cache=new Map();let token=0,loaded=-1,key='',error='';const tmp=new THREE.Vector3(),loader=new THREE.TextureLoader();
 async function select(n){index=(n+5)%5;try{localStorage.setItem('solar-drift-skin',String(index))}catch{}const wanted=index,id=++token;error='';try{let t=cache.get(wanted);if(!t){const r=await fetch('assets/cockpit/skin-'+String(wanted+1).padStart(2,'0')+'.png.b64');if(!r.ok)throw Error('Skin HTTP '+r.status);const b64=(await r.text()).trim();const bytes=Uint8Array.from(atob(b64),x=>x.charCodeAt(0));const url=URL.createObjectURL(new Blob([bytes],{type:'image/png'}));try{t=await loader.loadAsync(url)}finally{URL.revokeObjectURL(url)}t.colorSpace=THREE.SRGBColorSpace;t.anisotropy=4;cache.set(wanted,t)}if(id!==token)return;frame.material.map=t;frame.material.needsUpdate=true;loaded=wanted;key=''}catch(e){if(id===token)error=String(e.message||e)}}
 select(index);
 function draw(state){const l=layouts[loaded],k=[loaded,state.speed,state.boost,state.weapon,state.level].join('|');if(k===key||!l)return;key=k;c.clearRect(0,0,1672,941);const x=l.x*1672,y=l.y*941,w=l.w*1672,h=l.h*941;
 c.fillStyle='#081720';c.globalAlpha=.97;c.fillRect(x-w/2,y-h/2,w,h);c.globalAlpha=1;c.strokeStyle='#468a9b';c.lineWidth=1;c.strokeRect(x-w/2+2,y-h/2+2,w-4,h-4);
 const cols=[['THRUST',String(state.speed).padStart(2,'0')],['BOOST',state.boost+'%'],['WEAPON',state.weapon+' L'+state.level]];
 c.textAlign='center';for(let i=0;i<3;i++){const xx=x+(i-1)*w/3;c.fillStyle='#92b5c5';c.font='500 13px system-ui';c.fillText(cols[i][0],xx,y-h*.17);c.fillStyle='#e1f4ff';c.font=i===2?'600 19px system-ui':'600 27px system-ui';c.fillText(cols[i][1],xx,y+h*.23);if(i<2){c.strokeStyle='#305261';c.beginPath();c.moveTo(xx+w/6,y-h*.33);c.lineTo(xx+w/6,y+h*.33);c.stroke()}}tex.needsUpdate=true;
 }
 function update({visible,camera,p,q,speed,boost,weapon,level}){const on=visible&&loaded>=0;frame.visible=display.visible=on;if(!on)return;const d=.65,height=2*d*Math.tan(THREE.MathUtils.degToRad(camera.fov*.5)),width=height*camera.aspect;for(const m of [frame,display]){m.position.copy(p).add(tmp.set(0,0,-d).applyQuaternion(q));m.quaternion.copy(q);m.scale.set(width,height,1)}draw({speed:Math.round(speed*10),boost:Math.round(boost),weapon,level})}
 return {update,cycle(){select(index+1)},get index(){return index},get loaded(){return loaded},get visible(){return frame.visible},get error(){return error}};
}
