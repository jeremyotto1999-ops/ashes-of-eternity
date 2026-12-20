const fs=require('fs')
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=4;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(195,0,16);chapter2Tick();tickPlaces760(0,0);loadJ760');
 console.log('audit',await run(`(()=>{
  const e=sideEnemies.find(x=>x.role760==='vow');active=true;paused=false;dev=false;hp=100;mp=63;inv=0;e.g.visible=true;
  const a=e.g.position;p.position.set(a.x+.14,a.y,a.z);
  begin760(e,'vow');resolve760(e);let check=[mp===46,hp<100,found700.has('hunger780')];
  inv=0;begin760(e,'vow');sideHit(e,1);check.push(!e.wind&&e.strike760===null);
  sideHit(e,500);check.push(mp===63);const coin=ash;sideHit(e,500);check.push(mp===63&&ash===coin);
  let o=chapter2Occluders.find(x=>x.isMesh&&x.material.visible);const first=o.material;
  veil780(o);const v=fading780.get(o);v.last-=72;reveal780();check.push(o.material!==first&&o.material.opacity<first.opacity);
  for(let i=0;i<6;i++){v.seen-=200;v.last-=80;reveal780();}check.push(o.material===first);
  paused=true;save();check.push(load().found700.includes('hunger780'));
  return {check,sites:caches700.length,cut:cuts780.size,indices:geoIndex780.size,material:chapter2Occluders.filter(o=>o.userData.model730==='Wall_Broken').slice(0,1).map(o=>[o.material.map?.wrapS,o.material.map?.repeat.x]),zone:wqZones730.map(z=>{let n=()=>Object.values(z.batches).flat().length,b=n();accents780(z);return [z.id,n()-b]})}
 })()`))
 console.log('rig',await run(fs.readFileSync('rig.js','utf8')))
}
