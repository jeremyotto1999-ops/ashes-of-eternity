module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=4;reset(false)');
 await run("p.position.set(...[fires[0][0],0,fires[0][1]]);paused=false;world();press750('interact')");
 console.log('checkpoint',await run('[checkpointIndex,atFire,!!load(),[...discovered694]]'));
 const initial=await run('localStorage.getItem(slotKey780(sel))');
 for(let i of [1,2,3,4,5,6,7]){
 console.log('to',i,await run('travel694('+i+');travelBusy694'));
 await pg.waitForFunction(()=>window.qaEval('!travelBusy694'),null,{timeout:80000});
 console.log('visit',await run("paused=true;[nearestFire(),travelPreview694,bossDead,won79()]"));
 if(i===7){
 console.log("Ilar",await run(`(async()=>{await prepare79();p.position.set(299,0,0);abbey79(.01,0);const e=ilar79;if(!e)return 'missing';const before=ash;hitIlar79(e,999);abbey79(1.7,1.7);hitIlar79(e,999);abbey79(2.1,4);if(!pane760.hidden)choice760(0);save();p.position.set(290,0,2.5);return [e.life,won79(),ash===before,!!ilar79,!!preview801]})()`))
 }
 if(await run("localStorage.getItem(slotKey780(sel))")!==initial)throw Error('preview committed');
 await run("paused=false;world();press750('interact')")
 }
 await run('travel694(0)');await pg.waitForFunction(()=>window.qaEval('!travelBusy694&&!loading'),null,{timeout:60000});
 const result=await run("paused=true;[active,nearestFire(),travelPreview694,!!preview801,bossDead,won79(),load().checkpointIndex]");console.log("return",result);require("node:assert/strict").deepEqual(result,[true,0,false,false,false,false,0])
}
