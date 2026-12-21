const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=4;reset(false)');
 console.log('ready',await run("paused=true;Promise.all([loadUndead(),loadVhal572()]).then(()=>[active,...undeadAssets.keys()])"));
 for(const [name,x,z] of [['Kapelle',-120,-16],['Koloss',-22,0],['Garran',1,0],['Saren',-144,5],['S1',-129,0],['Back',-129,0],['Front',-129,0],['G',-129,0],['G1',-129,0]]){
 if(['G','S1','G1'].includes(name)){
 await run("paused=true;sel="+(name=='S1'?4:0)+";found700.add('ilar.79');found700["+(name=='G'?"'delete'":"'add'")+"]('wear79.'+sel);dress79(p,++knightGeneration,form79())")
 }
 if(name==='Garran'){await run('p.position.set(1,0,0);selectEncounter();repairEnemyModels5314(.3);true');await wait(550)}
 const [url,...report]=await run(`(()=>{
  p.position.set(${x},0,${z});p.rotation.y=${name=='Back'?3.14:name=='Front'?0:1.04};selectEncounter();repairEnemyModels5314(.3);world();updateChapel(.1);p.visible=true;
  renderer.setPixelRatio(1);renderer.setSize(800,384,false);animateKnight(.016);camera.aspect=800/384;camera.updateProjectionMatrix();camera.position.set(${x}+1,6.8,${z}+10.1);camera.lookAt(${x}+1,0,${z});camera.updateMatrixWorld();tickUndead(.016);enemyRender531();localLighting();playerFill.position.set(${x},2.7,${z}+2);
  chapelCamera513();roofSight533();visibility40();for(let i=0;i<5;i++){for(const a of fading780.values()){a.last-=55;a.seen=performance.now()}beforeRender5313(performance.now())}
  const start81=performance.now();renderer.render(scene,camera);const u=undeadLive.get(b);
  return [renderer.domElement.toDataURL(),renderer.info.render.calls,renderer.info.render.triangles,u?.key,u?.wrap.visible,!!u?.blade575,chapelCutMode661,renderer.info.memory.geometries,renderer.info.memory.textures,performance.now()-start81]})()`);console.log(name,report);fs.writeFileSync('visual/'+name+'.png',Buffer.from(url.split(',')[1],'base64'))
 }
}
