const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(126,0,4);chapter2Tick();tickPlaces760(0,0)');
 console.log('resources',await run('Promise.all([...Object.keys(actorSpec760).map(enemyAsset760),loadVhal572(),loadExp750(),loadJ760]).then(()=>[!!scene760,[...undeadAssets.keys()]])'));
 await run('Promise.all(grove770.map(w=>wildlife770(w)))')
 console.log('wildlife',JSON.stringify(await run(`(()=>{
 const out=[];dev=false;active=true;paused=false;
 for(const w of grove770){
  quiet770();p.position.set(w.x-1,0,w.z);onGround750(p);let states=new Set(),blockedCount=0,max=0;
  for(let i=0;i<620;i++){tickGrove770(1/60,i/60);const a=w.g.position;max=Math.max(max,a.distanceTo(p.position));if(!safe770(a.x,a.z))blockedCount++;states.add(w.key);if(i===230)p.position.x+=17;}
  out.push([w.kind,[...states],max,blockedCount,w.acts.Idle.getClip().duration])
 }
 resetSide();inv=100;p.position.set(47,0,-12);onGround750(p);let simultaneous=0,attackers=new Set(),blockedCount=0;
 for(let i=0;i<900;i++){
  tickChapterEnemies750(1/60,i/60);tickUndead(1/60);let hits=0;
  for(const e of sideEnemies.filter(e=>e.g.visible&&e.role760==='hound')){if(!safe770(e.g.position.x,e.g.position.z))blockedCount++;if(e.wind){hits++;attackers.add(e.id750)}}
  simultaneous=Math.max(hits,simultaneous)
 }
 out.push(['pack',simultaneous,[...attackers],blockedCount]);
 resetSide();const h=sideEnemies.find(e=>e.role760==='hart');p.position.set(h.x,0,h.z+1.6);onGround750(p);
 for(let i=0;i<240;i++)tickChapterEnemies750(1/60,i/60);
 out.push(['neutral',h.round760||0,h.wind]);sideHit(h,1);
 for(let i=0;i<330;i++)tickChapterEnemies750(1/60,i/60);
 out.push(['defence',h.round760||0,h.life]);return out;
})()`)))
}
