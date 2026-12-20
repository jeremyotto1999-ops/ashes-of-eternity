module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(126,0,4);chapter2Tick();tickPlaces760(0,0);loadJ760');
 const state=()=>run('[step760(),paused,pane760.hidden,options760.map(x=>x[0]),$("interact").textContent,materials]');
 async function open(x=126,z=4){await run('paused=false;dev=true;p.position.set('+x+',0,'+z+');world();');await pg.locator('#interact').tap({timeout:110000}); console.log('open',await state());}
 async function tap(i=0){await pg.locator('#jorin760 footer button').nth(i).tap({timeout:110000});await wait(80);console.log('tap',await state())}
 const assert=require('node:assert/strict')
 for(let route=0;route<2;route++){
 if(route){await pg.setViewportSize({width:667,height:320});await run('reset(false)');await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(126,0,4);chapter2Tick();tickPlaces760(0,0);loadJ760');}
 await open();await pg.locator('.close770').tap();assert.equal(await run('!paused&&pane760.hidden'),true)
 await open();await tap(1);await open();await tap();await tap(1)
 await open();await tap();await tap();assert.equal(await run('step760()'),1)
 await open();await tap();await open(144,-5);await tap();assert.equal(await run('step760()'),2)
 await open(106,23);await tap(2);await open(106,23);await tap(route);await tap();assert.equal(await run('step760()'),3)
 await open();await pg.keyboard.press('Escape');assert.equal(await run('step760()'),3)
 await open();await tap();await tap();await open();await tap()
 const saved=()=>run('[step760(),materials,bag.filter(q=>q.id==="760-jorin").length,has760("light"),!paused&&pane760.hidden]')
 assert.deepEqual(await saved(),[4,2,1,!route,true]);await run('save();reset(true)');console.log('reload',await saved());assert.deepEqual(await saved(),[4,2,1,!route,true])
 }
 console.log('TOUCH PASS')
}
