// Fictional arcade campaign. Stages and items are deterministic for reproducible tests.
export const WAVES=[
 {stage:1,count:5,hp:1,interval:2.4,speed:.55,kind:'meteor'},
 {stage:1,count:1,hp:8,interval:1,speed:.25,kind:'boss'},
 {stage:2,count:8,hp:2,interval:.95,speed:.65,kind:'fleet'},
 {stage:2,count:1,hp:13,interval:1,speed:.27,kind:'boss'},
 {stage:3,count:10,hp:3,interval:.82,speed:.72,kind:'fleet'},
 {stage:3,count:1,hp:20,interval:1,speed:.29,kind:'boss'}
];
export const ARCADE_WAVES=[
 {stage:1,count:5,hp:1,interval:.56,speed:1.5,kind:'fleet'},
 {stage:1,count:1,hp:7,interval:.25,speed:.35,kind:'boss'},
 {stage:2,count:7,hp:2,interval:.52,speed:1.8,kind:'fleet'},
 {stage:2,count:1,hp:11,interval:.25,speed:.42,kind:'boss'},
 {stage:3,count:9,hp:3,interval:.48,speed:2.1,kind:'fleet'},
 {stage:3,count:1,hp:17,interval:.25,speed:.48,kind:'boss'}
];
export const STAGES=['FIRST CONTACT','ORBITAL ASSAULT','MOTHERSHIP'];
export const WEAPONS=[
 {name:'LASER',damage:1,cooldown:.19,color:0x7eeaff},
 {name:'PLASMA',damage:2,cooldown:.25,color:0xbd92ff},
 {name:'ION',damage:3,cooldown:.42,color:0xffc46d},
 {name:'EMP',damage:1,cooldown:.72,color:0x76ffd0}
];
export function makeDefense({arcade=false}={}){
 const base=arcade?ARCADE_WAVES:WAVES;const waves=base.map(w=>({...w}));let difficulty=1,s;
 function setDifficulty(n){difficulty=Math.max(0,Math.min(2,Math.round(n)));waves.splice(0,waves.length,...base.map(w=>({...w,hp:Math.max(1,w.hp+difficulty-1),speed:w.speed*(.7+difficulty*.3)})));return difficulty;}
 function reset(){s={mode:'home',wave:0,stage:1,shield:100,hull:100,repairs:0,repairCooldown:0,score:0,combo:0,best:0,spawned:0,cleared:0,clock:0,delay:0,training:false,cores:0,level:1,weapon:0,unlocked:1,drone:0,boost:100,pickups:0,bosses:0,overdrive:0,comboClock:0,kills:0};return s}reset();
 function start(){reset();s.mode='training';s.training=true;if(arcade){trained();s.delay=0}return s}
 function trained(){if(s.mode!=='training')return;s.training=false;s.mode='play';s.wave=1;s.delay=2;s.clock=0;s.spawned=s.cleared=0}
 function tick(dt,active){if(s.mode!=='play')return false;s.clock+=dt;if(arcade){s.overdrive=Math.max(0,s.overdrive-dt);s.comboClock=Math.max(0,s.comboClock-dt);if(!s.comboClock)s.combo=0}s.repairCooldown=Math.max(0,s.repairCooldown-dt);s.drone=Math.max(0,s.drone-dt);const w=waves[s.wave-1];if(s.spawned<w.count){s.delay-=dt;if(s.delay<=0){s.delay=w.interval;s.spawned++;return true}}else if(active===0){if(s.wave===waves.length){if(s.bosses!==3){s.mode='lose';return false}s.mode='win';s.score+=s.shield*10}else{s.wave++;s.stage=waves[s.wave-1].stage;s.spawned=s.cleared=0;s.delay=arcade?.8:3.5}}return false}
 function hit(boss=false){if(s.mode==='training'){trained();return}if(s.mode!=='play')return;s.combo++;s.kills++;if(arcade){s.comboClock=7;if(s.kills%5===0)s.overdrive=7}s.best=Math.max(s.best,s.combo);s.cleared++;s.score+=(boss?700:120)+Math.min(10,s.combo-1)*20;if(arcade&&s.overdrive>0)s.score+=50;if(boss){s.bosses++;s.shield=Math.min(100,s.shield+(arcade?22:12));if(arcade)s.hull=Math.min(100,s.hull+20)}}
 function impact(boss=false){if(s.mode!=='play')return;s.cleared++;s.combo=0;s.shield=Math.max(0,s.shield-(boss?40:arcade?8:12));if(!s.shield||boss)s.mode='lose'}
 function pickup(type){if(s.mode!=='play')return false;s.pickups++;if(type==='shield'){s.shield=Math.min(100,s.shield+25);return true}if(type==='drone'){s.drone=Math.min(45,s.drone+25);return true}if(type==='core'){s.cores++;s.level=Math.min(5,1+Math.floor(s.cores/2));const old=s.unlocked;s.unlocked=Math.min(4,1+Math.floor(s.cores/2));if(s.unlocked>old)s.weapon=s.unlocked-1;return true}return false}
 function playerHit(amount=8){if(s.mode!=='play')return false;s.hull=Math.max(0,s.hull-Math.max(0,amount));if(!s.hull)s.mode='lose';return true}
 function repair(){if(s.mode!=='play'||s.repairCooldown>0||(s.hull===100&&s.shield===100))return false;s.hull=Math.min(100,s.hull+35);s.shield=Math.min(100,s.shield+15);s.repairs++;s.repairCooldown=25;return true}
 function cycle(){s.weapon=(s.weapon+1)%s.unlocked;return WEAPONS[s.weapon]}
 function boost(dt,wanted){const active=wanted&&s.boost>1;s.boost=Math.max(0,Math.min(100,s.boost+dt*(active?-24:13)));return active}
 return {arcade,waves,setDifficulty,get difficulty(){return difficulty},reset,start,tick,hit,impact,pickup,playerHit,repair,cycle,boost,get state(){return s},get weapon(){return WEAPONS[s.weapon]}};
}
