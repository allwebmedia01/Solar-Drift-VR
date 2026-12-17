import * as THREE from 'three';
// Both desktop and XR see the same open-canopy cockpit. Keep the center window clear.
export const SHIPS=[
 {id:'sentinel',name:'SENTINEL',role:'สมดุล · เหมาะสำหรับทุกคน',model:'interceptor',speed:1,boost:1,damage:0,color:0x74d9ff},
 {id:'spectre',name:'SPECTRE',role:'คล่องตัว · บินเร็วขึ้น',model:'shuttle',speed:1.28,boost:1.18,damage:0,color:0x8affcb},
 {id:'guardian',name:'GUARDIAN',role:'โจมตีหนัก · เคลื่อนที่ช้าลง',model:'mothership',speed:.83,boost:.90,damage:1,color:0xffbc79}
];
const V=(x=0,y=0,z=0)=>new THREE.Vector3(x,y,z);
export function createCockpit({scene,rig}){
 const root=new THREE.Group();rig.add(root);root.visible=false;
 const shell=new THREE.MeshStandardMaterial({color:0x25313e,metalness:.8,roughness:.38}),edge=new THREE.MeshStandardMaterial({color:0x657482,metalness:.9,roughness:.24}),black=new THREE.MeshStandardMaterial({color:0x101b27,metalness:.52,roughness:.63}),rubber=new THREE.MeshStandardMaterial({color:0x0d141d,roughness:.92}),glow=new THREE.MeshBasicMaterial({color:SHIPS[0].color,toneMapped:false}),amber=new THREE.MeshBasicMaterial({color:0xffc56b,toneMapped:false});
 const box=(parent,mat,w,h,d,x,y,z,rz=0,rx=0)=>{const mesh=new THREE.Mesh(new THREE.BoxGeometry(w,h,d),mat);mesh.position.set(x,y,z);mesh.rotation.z=rz;mesh.rotation.x=rx;parent.add(mesh);return mesh};
 function strut(a,b,r,mat){const d=b.clone().sub(a),m=new THREE.Mesh(new THREE.CylinderGeometry(r*.82,r,d.length(),6),mat);m.position.copy(a).add(b).multiplyScalar(.5);m.quaternion.setFromUnitVectors(V(0,1,0),d.normalize());root.add(m);return m}
 // Restrained dark instrument housing, no oversized canopy pillars or bright blocks.
 box(root,black,1.40,.14,.58,0,-.88,-1.25,0,-.16);
 box(root,shell,1.22,.10,.42,0,-.82,-1.30,0,-.16);
 for(const sign of [-1,1]){
  box(root,black,.16,.13,.84,sign*.91,-.77,-.83,sign*.12,-.14);
  box(root,shell,.11,.035,.64,sign*.91,-.69,-.84,sign*.12,-.14);
  strut(V(sign*.91,-.77,-.7),V(sign*1.49,-.32,-1.26),.035,black);
  box(root,glow,.013,.009,.22,sign*.92,-.665,-.78);
 }
 // Screen embedded in dashboard, not another floating HUD.
 const c=document.createElement('canvas');c.width=1536;c.height=384;const ctx=c.getContext('2d');ctx.scale(1.5,1.5);const tex=new THREE.CanvasTexture(c);tex.colorSpace=THREE.SRGBColorSpace;
 const dash=new THREE.Mesh(new THREE.PlaneGeometry(.67,.167),new THREE.MeshBasicMaterial({map:tex,toneMapped:false,side:THREE.DoubleSide}));dash.position.set(0,-.775,-1.28);dash.rotation.x=-.18;root.add(dash);box(root,edge,.72,.20,.026,0,-.778,-1.304,0,-.18);
 const props=new THREE.Group();root.add(props);let attached=false,key='';
 function addProps(){attached=true} // Suppress stylized kit props in the flight view.
 const preview=new THREE.Group();scene.add(preview);preview.visible=false;let previewModel=null,previewId='';
 function showPreview(ship,model,p,q,time,visible){preview.visible=visible;if(!visible)return;if(previewId!==ship.id){previewId=ship.id;preview.clear();previewModel=model(ship.model,1.8);preview.add(previewModel)}preview.position.copy(p).add(V(.48,.08,-3.55).applyQuaternion(q));preview.quaternion.copy(q);if(previewModel)previewModel.rotation.set(.10,time*.42,.07)}
 const thrust=new THREE.Group();root.add(thrust);const thrustMat=new THREE.MeshBasicMaterial({color:0x8edfff,transparent:true,opacity:.0,blending:THREE.AdditiveBlending,depthWrite:false,toneMapped:false});for(const sign of [-1,1]){for(let i=0;i<3;i++){const m=new THREE.Mesh(new THREE.ConeGeometry(.07-i*.012,.42+i*.17,8,1,true),thrustMat);m.rotation.x=Math.PI/2;m.position.set(sign*.83,-.70,.24+i*.19);thrust.add(m)}}
 function update({ship,speed,boost,fast,weapon,level,visible,xr,camera,now}){root.visible=visible;if(!visible)return;root.quaternion.copy(xr?(globalThis.__sdShipQ?.()||new THREE.Quaternion()):camera.quaternion);glow.color.setHex(ship.color);thrustMat.color.setHex(ship.color);thrustMat.opacity=0;thrust.scale.z=.5+speed*.06;
 const speedText=Math.round(speed*10),energy=Math.round(boost),k=[ship.id,speedText,energy,weapon,level,fast].join('|');if(k===key)return;key=k;ctx.fillStyle='#071522';ctx.fillRect(0,0,1024,256);ctx.strokeStyle='#426b80';ctx.lineWidth=4;ctx.strokeRect(5,5,1014,246);ctx.fillStyle='#88a9b9';ctx.font='600 30px system-ui';ctx.fillText('THRUST',32,53);ctx.fillText('BOOST',395,53);ctx.fillText('WEAPON',744,53);ctx.fillStyle='#e3f8ff';ctx.font='800 70px system-ui';ctx.fillText(String(speedText).padStart(2,'0'),32,142);ctx.fillText(energy+'%',395,142);ctx.font='800 39px system-ui';ctx.fillText(weapon,744,123);ctx.font='600 27px system-ui';ctx.fillText('LV. '+level,744,166);ctx.fillStyle='#173649';ctx.fillRect(32,195,690,19);ctx.fillStyle=fast?'#ffd07b':'#76ddeb';ctx.fillRect(32,195,690*energy/100,19);ctx.font='600 24px system-ui';ctx.fillText(ship.name,32,241);tex.needsUpdate=true}
 return {root,preview,addProps,showPreview,update};
}
