module.exports=async({run,pg,wait})=>{
 pg.setDefaultTimeout(130000);
 console.log('title',await pg.title());await pg.locator('#new59').tap();console.log('class',await pg.locator('#start').isVisible());
 await pg.locator('#start').tap();await pg.waitForFunction(()=>localStorage.getItem('aoe780.slot.0')||document.getElementById('startError5506').textContent.length>0,null,{timeout:145000});
 console.log('save',await pg.evaluate(()=>{let s=JSON.parse(localStorage.getItem('aoe780.slot.0'));return [s?.sel,s?.level,s?.stage,document.getElementById('startError5506').textContent]}));
 await pg.locator('#light').tap();await pg.locator('#dodge').tap();await pg.locator('#pause').tap();console.log('pause',await pg.locator('#resume710').isVisible());
 await pg.locator('#resume710').tap();console.log('resume',!(await pg.locator('#resume710').isVisible()));console.log('resources',await pg.evaluate(()=>[performance.getEntriesByType('resource').length,performance.getEntriesByType('resource').filter(a=>a.responseStatus>=400).map(q=>q.name)]));
}
