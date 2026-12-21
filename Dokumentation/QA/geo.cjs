module.exports=async({run,pg,wait})=>{
 await run("introSeen=true;sel=4;reset(false)");
 await run("paused=true;bossDead=true;buildChapter2();p.position.set(132,0,0);chapter2Tick();prepare79().then(()=>true)");
 await wait(1200);
 console.log('beams',await run(`(()=>{scene.updateMatrixWorld();let q=[];scene.traverse(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.material.color||o.material.transparent||o.material.map)return;
 const b=new T.Box3().setFromObject(o),v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
 if(Math.max(v.x,v.z)>4&&Math.min(v.x,v.z)<.86&&v.y<1.6&&c.y>.75&&c.y<6)q.push([o.name,c.toArray().map(n=>n.toFixed(1)),v.toArray().map(n=>n.toFixed(1)),o.material.color.getHexString()]);});
 return JSON.stringify([q.length,q.slice(0,35)])})()`))
 console.log('feet',await run("animateKnight(.016);[...stride81.values()]"))
 console.log('audio',await run(`(async()=>{unlockAudio();await audio.resume();await Promise.all([warmSeal81('S1'),warmSeal81('G1')]);return [audio.state,clips61.size,audio79.G1!=null,audio79.S1!=null,voices61.size]})()`))
}
