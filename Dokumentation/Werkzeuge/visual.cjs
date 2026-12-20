module.exports=async({run,pg,wait})=>{
 pg.setDefaultTimeout(75000)
 await pg.locator('#new59').tap();await pg.locator('#classes .class').last().tap()
 await pg.waitForFunction(()=>window.qaEval('previewAlt750.has(4)'));await wait(600);await pg.screenshot({path:'select.jpg',quality:81})
 await pg.setViewportSize({width:667,height:320});await wait(400);await pg.screenshot({path:'small.jpg',quality:80})
 await run("introSeen=true;window.qaDraw=true");await pg.locator('#start').tap();
 await pg.waitForFunction(()=>window.qaEval('active&&!loading'),null,{timeout:160000})
 console.log('Saren',await run('[sel,load().sel,p.userData.knight.key]'))
 await run("notify('Weglicht · 2 Schmiedesplitter');save();$('interact').classList.remove('hide')");await pg.screenshot({path:'play.jpg',quality:84})
 console.log('hud',await run('[$("lootNotice"),$("interact"),$("saveNotice60"),$("stick"),$("light")].map(e=>[e.id,e.getBoundingClientRect().toJSON()])'))
}
