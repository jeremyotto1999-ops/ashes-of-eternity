const fs=require('fs')
module.exports=async({run,pg,wait})=>{
 pg.setDefaultTimeout(45000);
 await pg.locator('#new59').tap();await pg.locator('#classes .class').last().tap();
 console.log('selected',await run('[sel,C[sel][0],$("classes").children.length]'));
 await run('introSeen=true;reset(false)');
 console.log('boot',await run('[active,sel,p.userData.knight?.clips.length,$("startError5506").textContent]'));
 console.log('combat',JSON.stringify(await run(fs.readFileSync('cast-test.js','utf8'))))
 await run('paused=true;ash=432;save();sel=0;reset(false)');await run('ash=210;save()');console.log('slots',await run('[slot780(4)?.ash,slot780(0)?.ash,load()?.sel]'))
 await run('selected780=4;reset(true)');console.log('reload',await run('[active,sel,ash,load()?.sel]'))
 console.log('legacy',await run('(()=>{const q=slot780(0);q.sel=2;q.ash=839;localStorage.setItem("aoe09",JSON.stringify(q));showSlots780();return [available780().length,slot780(2).ash,document.querySelectorAll("#save59 button").length]})()'))
}
