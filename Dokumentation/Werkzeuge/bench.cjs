const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(126,0,4);chapter2Tick();tickPlaces760(0,0);loadJ760');
 console.log('bench',await run(`(()=>{
const old=(x,z)=>obstacles.some(o=>!o.disabled&&Math.abs(x-o.x)<o.w/2+(o.margin??.25)&&Math.abs(z-o.z)<o.d/2+(o.margin??.25))
const points=Array.from({length:30000},(_,i)=>[-182+i%500+(i%13)*.053,-34+Math.floor(i/500)*1.13])
const measure=f=>{const t=performance.now();let hit=0;for(let i=0;i<points.length;i++)if(f(...points[i]))hit++;return [hit,performance.now()-t]}
const diff=points.filter(([x,z])=>old(x,z)!==blocked(x,z)).length
const open=[[46,-13],[48,-15],[34,10],[36,12],[135,-15],[157,12],[73,-12],[42,-12]].map(([x,z])=>[x,z,walkable701(x,z),blocked(x,z),sideEnemies.filter(e=>Math.hypot(e.x-x,e.z-z)<6).map(e=>e.name)])
return {n:obstacles.length,diff,old:measure(old),now:measure(blocked),open}
})()`))
}
