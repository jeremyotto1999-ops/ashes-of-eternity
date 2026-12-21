const assert=require("node:assert/strict")
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=4;reset(false)');
 await run("p.position.set(fires[0][0],0,fires[0][1]);paused=false;world();press750('interact');renderTravel694(document.createElement('div'));true")
 const result=await run(`(()=>{const root=document.createElement('div');renderTravel694(root);const button=root.querySelectorAll('button')[1];button.click();return [!!preview801,button.textContent]})()`);console.log('first tap',result)
 if(result[0])return
 for (let hero of [0,4])for(let state of [0,1,2]){
 await run("introSeen=true;sel="+hero+";reset(false)")
 const q=await run(`(async()=>{
 paused=true;dev=${state!==0};bossDead=true;buildChapter2();p.position.set(299,0,0);chapter2Tick();await prepare79();if(${state===2})dev=false;abbey79(.02,0);
 const start=ash,e=ilar79;hitIlar79(e,1500);abbey79(1.7,1);hitIlar79(e,1500);hitIlar79(e,1500);abbey79(2.2,2);
 const r=[won79(),ash-start,!!load()?.found700.includes('ilar.79'),!!preview801];await reset(true);paused=true;return r.concat([won79(),sel])
 })()`);console.log('seal',hero,state,q);assert.deepEqual(q,[true,680,true,false,true,hero])
 }
}
