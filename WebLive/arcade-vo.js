// Local voice-over playback for the offline Quest build.
const files={welcome:'1.mp3',intro:'2.mp3',vrMove:'3.mp3',desktop:'4.mp3',launch:'5.mp3',asteroidSpotted:'6.mp3',asteroidFast:'7.mp3',bigMeteor:'8.mp3',goodHit:'9.mp3',combo:'10.mp3',pickup:'11.mp3',shield:'12.mp3',bossWarning:'13.mp3',victory:'14.mp3',gravityPull:'15.mp3',atmosphereBurn:'16.mp3',impactImminent:'17.mp3',bossCharge:'18.mp3',repairNeeded:'19.mp3',lockGuide:'20.mp3',multiLock:'21.mp3',lockReady:'22.mp3'};
export function createVoiceOver(){
 let muted=false,active=null,pumping=false;const queue=[],seen=new Map();
 function play(id,{key=id,priority=0,interrupt=true}={}){
  if(muted||!files[id])return false;
  const now=performance.now();if((seen.get(key)||0)>now)return false;
  if(active?.audio.dataset.vo===id)return false;
  seen.set(key,now+8000);
  if(interrupt){queue.length=0;active?.cancel()}
  if(queue.some(item=>item.id===id))return false;
  if(queue.length>=3){if(priority<2)return false;queue.pop()}
  queue.push({id,priority});queue.sort((a,b)=>b.priority-a.priority);pump();return true
 }
 async function pump(){
  if(pumping||active||muted||!queue.length)return;
  pumping=true;const {id}=queue.shift(),audio=new Audio(`assets/audio/vo/${files[id]}`);audio.dataset.vo=id;audio.preload='none';audio.volume=.88;
  await new Promise(resolve=>{
   let finished=false;const done=()=>{if(finished)return;finished=true;audio.removeEventListener('ended',done);audio.removeEventListener('error',done);if(active?.audio===audio)active=null;resolve()};
   active={audio,cancel:()=>{audio.pause();audio.currentTime=0;done()}};
   audio.addEventListener('ended',done,{once:true});audio.addEventListener('error',done,{once:true});
   try{audio.play().catch(done)}catch{done()}
  });
  pumping=false;if(queue.length&&!muted)pump()
 }
 function stop(id){
  if(!id)queue.length=0;else for(let i=queue.length-1;i>=0;i--)if(queue[i].id===id)queue.splice(i,1);
  if(active&&(!id||active.audio.dataset.vo===id))active.cancel()
 }
 function setMuted(value){muted=!!value;if(muted)stop();else pump()}
 return {play,stop,setMuted,get busy(){return !!active||queue.length>0}};
}
