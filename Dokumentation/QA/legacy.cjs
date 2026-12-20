const assert=require("node:assert/strict"),fs=require('fs');
module.exports=async({run,pg})=>{
 const seed=JSON.parse(fs.readFileSync('trial790.json','utf8'));
 for (const id of [0,4])for(const boss of [false,true]){
 const data={...seed,sel:id,checkpoint:true,checkpointIndex:7,discovered694:[0,7],skipped694:[2,3],bossDead:boss,travelPreview694:true,found700:['jorin-ask'],chapter2Position:{x:291,z:0,layout:6920}};
 await pg.evaluate(d=>localStorage.setItem('aoe780.slot.'+d.sel,JSON.stringify(d)),data);
 await run('introSeen=true;selected780=sel='+id+';reset(true)');
 const q=await run('paused=true;[active,sel,bossDead,checkpointIndex,travelPreview694,!!preview801,won79(),ash,level,has760("ask"),p.position.x,discovered694.has(7)]');
 console.log('load',JSON.stringify(q));assert.deepEqual(q.slice(0,10),[true,id,boss,boss?7:0,false,false,false,812,9,true]);assert.equal(q[10]>14,boss);assert.equal(q[11],boss);
 if(boss)assert.equal(await run('p.position.set(299,0,0);chapter2Tick();prepare79().then(()=>{abbey79(.02,0);return !!ilar79?.live})'),true);
 }
}
