// Deterministic defense rules. All distances are fictional arcade units.
export const WAVES=[{count:5,hp:1,interval:1.9,speed:.65},{count:8,hp:1,interval:1.45,speed:.90},{count:10,hp:2,interval:1.15,speed:1.15},{count:1,hp:10,interval:1,speed:.50}];
export function makeDefense(){
 let s;function reset(){s={mode:'home',wave:0,shield:100,score:0,combo:0,best:0,spawned:0,cleared:0,clock:0,delay:0,training:false};return s}reset();
 function start(){reset();s.mode='training';s.training=true;return s}
 function trained(){if(s.mode!=='training')return;s.training=false;s.mode='play';s.wave=1;s.delay=.7;s.clock=0;s.spawned=s.cleared=0}
 function tick(dt,active){if(s.mode!=='play')return false;s.clock+=dt;const w=WAVES[s.wave-1];if(s.spawned<w.count){s.delay-=dt;if(s.delay<=0){s.delay=w.interval;s.spawned++;return true}}else if(active===0){if(s.wave===WAVES.length){s.mode='win';s.score+=s.shield*10}else{s.wave++;s.spawned=s.cleared=0;s.delay=2.1}}return false}
 function hit(boss=false){if(s.mode==='training'){trained();return}if(s.mode!=='play')return;s.combo++;s.best=Math.max(s.best,s.combo);s.cleared++;s.score+=(boss?500:100)+Math.min(10,s.combo-1)*20}
 function impact(boss=false){if(s.mode!=='play')return;s.cleared++;s.combo=0;s.shield=Math.max(0,s.shield-(boss?40:15));if(!s.shield)s.mode='lose'}
 return {reset,start,tick,hit,impact,get state(){return s}};
}
