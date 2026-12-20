const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(126,0,4);chapter2Tick();tickPlaces760(0,0)');
 console.log('resources',await run('Promise.all([...Object.keys(actorSpec760).map(enemyAsset760),loadVhal572(),loadExp750(),loadJ760]).then(()=>[!!scene760,[...undeadAssets.keys()]])'));
 console.log('RESULTS',JSON.stringify(await run(fs.readFileSync('tests.js','utf8'))));
 await run("paused=false;save();reset(true)");
 console.log('restored',await run('[step760(),bossDead,orenQuest66,sideEnemies.filter(e=>e.role760&&sideCleared[e.i]).length,bag.filter(q=>q.id.startsWith("760")).length,active]'));
 console.log('extended',JSON.stringify(await run(fs.readFileSync('extended.js','utf8'))));
 for(let index of [1,2,3,0]){
 await run("sel="+index+";reset(false)");
 console.log('class',await run('(()=>{dev=false;paused=false;const k=p.userData.knight;cd=0;st=100;attack(false);animateKnight(.01);let q=k.key,s=st;dodge();animateKnight(.01);return [sel,active,k.clips.length,q,k.key,s,st,inv>0]})()'));
 console.log('rig',JSON.stringify(await run(fs.readFileSync('rig.js','utf8'))));
 }
 console.log('errors',await run('sentinel.events.filter(e=>/error|unavailable|failed|760 Jorin/i.test(e.kind)).slice(-8)'));
}
