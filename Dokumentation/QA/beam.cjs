module.exports=async({run,wait})=>{
 await run('introSeen=true;sel=4;reset(false)');
 await run('paused=true;bossDead=true;buildChapter2();true');
 for(let n of [-146,-92,-33,34,88,128,175,205,252,297]){
 await run('p.position.set('+n+',0,0);chapter2Tick();onGround750(p);world();true');await wait(300)
 console.log(n,await run(`(()=>{scene.updateMatrixWorld();let q=[];scene.traverseVisible(o=>{if(!o.isMesh||o.isSkinnedMesh||o.isInstancedMesh||!o.material?.color||o.material.transparent)return;const b=new T.Box3().setFromObject(o),v=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3());
 if(Math.abs(c.x-p.position.x)<28&&Math.max(v.x,v.z)>3.6&&Math.min(v.x,v.z)<.88&&v.y<1.6&&c.y>.75&&c.y<6)q.push([o.name,c.toArray().map(n=>n.toFixed(1)),v.toArray().map(n=>n.toFixed(1)),o.material.color.getHexString(),!!o.material.map])});return JSON.stringify([q.length,q.slice(0,7)])})()`))
 }
}
