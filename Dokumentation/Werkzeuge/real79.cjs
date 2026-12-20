const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(299,0,0);chapter2Tick();onGround750(p);p.rotation.y=Math.PI/2;tickPlaces760(0,0);loadJ760');
 await run(`(async()=>{const z=wqZones730.find(z=>z.id==='heiligtum');wqQueue730(z);while(z.jobs.length)await wqWork730(z);if(typeof chapel80==='function'&&!await chapel80())throw Error('Chor80');await prepare79();abbey79(.02,0);wind79(ilar79,0);abbey79(.6,0);return true})()`);
 for(let [i,key] of [[0,'Ilar'],[0,'G1'],[4,'S1'],[4,'Saren']]){
  if(key!=='Ilar') await run('sel='+i+';dress79(p,++knightGeneration,'+(key!=='Saren')+')');
  const [url,...rest]=await run(`(()=>{const k=p.userData.knight;p.visible=true;renderer.setPixelRatio(1);renderer.setSize(1280,592,false);animateKnight(.016);camera.aspect=1280/592;camera.updateProjectionMatrix();camera.position.set(299,6.8,10.1);camera.lookAt(299,0,0);camera.updateMatrixWorld();world();chapter2Tick();localLighting();playerFill.position.set(299,2.7,2);renderer.render(scene,camera);return [renderer.domElement.toDataURL(),renderer.info.render.calls,renderer.info.render.triangles,k.kind79,k.key,ilar79.g.visible]})()`);console.log(key,rest);fs.writeFileSync('docs/'+key+'.png',Buffer.from(url.split(',')[1],'base64'))
 }
}
