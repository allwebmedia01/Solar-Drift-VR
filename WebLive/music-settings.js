export const tracks=[];
const defaults={menu:'interstellar',difficulty:'infinite',combat:'scifi',boss:'aphelion',win:'titan',lose:'climb'};
const fallback={menu:'climb',difficulty:'climb',combat:'space-battle',boss:'aphelion',win:'titan',lose:'climb'};
export function createMusic(){
 let config={track:'auto',bgm:.25,sfx:.55},version=0,ctx=null,bus=null,active=null,chosen='',phase='menu',muted=false,retryAfter=0;
 try{let v=JSON.parse(localStorage.getItem('sd-music-v1'));if(v){if(v.track==='auto'||typeof v.track==='string')config.track=v.track;for(const k of ['bgm','sfx'])if(Number.isFinite(v[k]))config[k]=Math.max(0,Math.min(1,v[k]));}}catch{}
 fetch(new URL("./assets/music/catalog.json",import.meta.url),{cache:"no-cache"}).then(r=>{if(!r.ok)throw Error("catalog");return r.json()}).then(items=>{tracks.splice(0,tracks.length,...items);if(config.track!=='auto'&&!tracks.some(t=>t.id===config.track&&t.available))config.track='auto';version++}).catch(()=>{});
 const save=()=>{version++;try{localStorage.setItem('sd-music-v1',JSON.stringify(config))}catch{}};
 function unlock(c){if(ctx||!c)return;ctx=c;bus=c.createGain();bus.gain.value=0;bus.connect(c.destination);}
 function select(id){if(id==='auto'||tracks.some(t=>t.id===id&&t.available)){config.track=id;save();}}
 function adjust(k,delta){config[k]=Math.max(0,Math.min(1,Math.round((config[k]+delta)*100)/100));save();}
 function tick(p,m){phase=p;muted=m;if(!ctx||ctx.state!=='running')return false;const id=config.track==='auto'?defaults[p]:config.track;const t=tracks.find(x=>x.id===id&&x.available)||tracks.find(x=>x.id===fallback[p]&&x.available);bus.gain.setTargetAtTime(m?0:config.bgm*.65,ctx.currentTime,.16);
 if(t&&t.id!==chosen&&Date.now()>retryAfter){const previous=active;const audio=new Audio(t.file);audio.loop=true;audio.preload='auto';const source=ctx.createMediaElementSource(audio),gain=ctx.createGain();gain.gain.value=0;source.connect(gain).connect(bus);const next={audio,source,gain};active=next;chosen=t.id;audio.play().then(()=>{if(active!==next){audio.pause();source.disconnect();gain.disconnect();return;}gain.gain.setTargetAtTime(1,ctx.currentTime,.45);if(previous){previous.gain.gain.setTargetAtTime(0,ctx.currentTime,.45);setTimeout(()=>{previous.audio.pause();previous.source.disconnect();previous.gain.disconnect()},2400);}}).catch(()=>{if(active===next){active=previous;chosen='';retryAfter=Date.now()+3000;}audio.pause();source.disconnect();gain.disconnect();});}
 return !!active;}
 return {unlock,tick,select,adjust,tracks,get config(){return config},get version(){return version},get current(){return chosen}};
}
