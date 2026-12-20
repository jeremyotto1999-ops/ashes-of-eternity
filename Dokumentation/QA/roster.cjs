const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 console.log('models',await run("paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(110,0,0);chapter2Tick();tickPlaces760(0,0);Promise.all([loadJ760,loadUndead(),loadVhal572(),loadExp750(),...Object.keys(actorSpec760).map(enemyAsset760)]).then(()=>[!!scene760,...undeadAssets.keys()])"));
 const data=await run(`(()=>{
  const rows=[];let i=0;
  for(let e of sideEnemies){
   const g=e.g,k=sideKey5611(e,e.i);p.position.set(e.x-.58,0,e.z);onGround750(p);
   repairEnemyModels5314(.55);tickChapterEnemies750(0,i++);repairEnemyModels5314(.5);
   const u=undeadLive.get(g);if(!u){rows.push([e.i,k,e.x,e.z,'missing']);continue}
   syncUndead(g,u);u.wrap.updateMatrixWorld(true);
   const box=new T.Box3().setFromObject(u.wrap,true),sz=box.getSize(new T.Vector3());
   let meshes=0,mapped=0;
   u.wrap.traverseVisible(o=>{if(o.isMesh){meshes++;if([].concat(o.material).some(m=>m.map?.image?.width>1))mapped++}});
   const clips=['Idle','Walk','Attack','Death'].every(key=>u.clips.get(key)?.duration>0);
   rows.push([e.i,k,e.x,e.z,u.key,g.visible,u.wrap.visible,meshes,mapped,clips,+sz.y.toFixed(2),+(box.min.y-g.position.y).toFixed(2),!blocked(g.position.x,g.position.z)])
  }
  return rows
 })()`);
 console.log('roster',JSON.stringify(data));
 console.log('fires',await run(`fires.map(([x,z],i)=>{p.position.set(x,0,z);return [i,nearestFire(),blocked(x,z),i<2||walkable701(x,z)]})`));
}
