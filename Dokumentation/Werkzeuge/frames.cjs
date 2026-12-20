module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(126,0,4);chapter2Tick();tickPlaces760(0,0);loadJ760');
 for(let [x,z] of [[-144,6],[-104,1],[48,-14],[102,0],[129,4],[185,-10],[245,14],[283,-14]]){
  await run('p.position.set('+x+',0,'+z+');onGround750(p);camera.position.set(p.position.x,p.position.y+6.8,p.position.z+10.1);camera.lookAt(p.position);camera.updateMatrixWorld();world();chapter2Tick();tickPlaces760(0,0);tickChapterEnemies750(.01,1);')
  await wait(400)
  console.log('DRAW',x,await run(`(()=>{chapter2Tick();renderer.render(scene,camera);const r=renderer.info;return [r.render.calls,r.render.triangles,r.memory.geometries,r.memory.textures]})()`))
 }
}
