const assert=require('node:assert/strict')
module.exports=async({run,pg,wait})=>{
 pg.setDefaultTimeout(15000)
 await run('introSeen=true;sel=0;reset(false)');
 const tap=async(sel)=>pg.locator(sel).tap();
 await run("ash=500;showRpg(true,'level')")
 for(const [width,height] of [[896,414],[667,320],[390,824]]){
 await pg.setViewportSize({width,height});await wait(250);
 console.log('layout',width,await run('[$("rpgContent5422").clientHeight,$("rpgContent5422").scrollHeight,[...$("rpgRows").querySelectorAll("button")].filter(b=>b.scrollWidth>b.clientWidth+1||b.scrollHeight>b.clientHeight+1).map(b=>b.innerText)]'));
 if(width!==390)await pg.screenshot({path:'menu'+width+'.jpg',quality:76})
 }
 await pg.setViewportSize({width:667,height:320});await wait(200);
 const status=()=>run('[ash,level,attrs.slice(),load().level]')
 const prev=await status();await tap('[data-stat="3"]');assert.deepEqual(await status(),prev);await tap('#apply770');console.log('manual',await status())
 assert.equal(await run('attrs[3]'),prev[2][3]+1);assert.equal(await run('ash'),400)
 await tap('#auto770');assert.equal(await run('ash'),400);await tap('#apply770');console.log('auto',await status());assert.equal(await run('ash'),126);assert.equal(await run('load().level'),4);
 for(const id of ['questRpg','invRpg','pack665','forgeRpg','shopRpg','travel694','levelRpg']){await tap('#'+id);console.log(id,await run("$('rpg').dataset.tab"))}
 await tap('#closeRpg');await run("showRpg(false,'level')");assert.equal(await run("!!$('apply770')"),false);await tap('#closeRpg')
 console.log('menu PASS')
 await run("p.position.copy(watcher.position);world();speakWatcher()");await tap('#npcNext581');await tap('#npcClose581')
 await run("p.position.set(-120,0,-18);world();readInscription662()");await tap('#npcClose581')
 console.log('NPC',await run("[$('npcBubble').classList.contains('hide'),paused,inscriptionRead662]"))
}
