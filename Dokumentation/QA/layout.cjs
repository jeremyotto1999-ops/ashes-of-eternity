const fs=require("fs");
module.exports=async({run,pg,wait})=>{
 await run("introSeen=true;sel=4;reset(false)");
 await run("paused=true;ash=12345678;bossDead=true;found700.add('ilar.79');found700.add('wear79.4');lastLabel780=-1;hud();$('bar79').hidden=false;notify('Alter Schlüssel · 3 Schmiedematerialien','gear');true");
 for (let [w,h] of [[896,414],[667,320],[568,320]]){
 await pg.setViewportSize({width:w,height:h});await wait(250);
 const q=await pg.evaluate(()=>{let a=['stats','stick','name','hpText','lootNotice','special','light','heavy','dodge','heal','bar79','saveNotice60','pause','interact','area','prompt79','hint','goal'];return a.map(id=>{let e=document.getElementById(id);if(!e)return;let r=e.getBoundingClientRect();return [id,...[r.x,r.y,r.width,r.height].map(Math.round),e.scrollWidth-e.clientWidth]})});
 console.log('rects',w,JSON.stringify(q));if(w===667)await pg.screenshot({path:'visual/layout.png'})
 }
}
