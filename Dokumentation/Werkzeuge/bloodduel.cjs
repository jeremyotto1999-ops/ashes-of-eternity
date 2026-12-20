module.exports=async({run,pg,wait})=>{
for (let hero of [4]){
 await run("introSeen=true;sel="+hero+";reset(false)");
 await run("paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(300,0,0);chapter2Tick();onGround750(p);prepare79().then(()=>true)");
 console.log('battle',await run(`(()=>{
 active=true;paused=false;dev=false;travelPreview694=false;enemyOn=false;hp=maxHP();inv=0;st=mp=100;let hits=0,miss=0,vals=[],dmg=0;let cast=0;
 for(let i=0;i<60*165&&active&&!paused;i++){
 let e=ilar79;
 if(e&&!won79()){
 const at=e.g.position;let x=at.x-p.position.x,z=at.z-p.position.z,d=Math.hypot(x,z);
 p.rotation.y=Math.atan2(x,z);if((d>2.12&&sel===0||sel===4&&(d>4.6||p.position.x<295.5))&&dash<=0){p.position.x+=x/d*.046;p.position.z+=z/d*.046}
 if(hp<maxHP()*.64&&heals>0&&cd<=0&&e.mode==="recover")heal();else if(e.mode==='wind'&&e.clock<.14&&e.clock>0&&(e.kind===0?d<3.16:p.position.distanceTo(e.at)<e.radius)&&dash<=0&&st>=22){dodge();miss++}
 else if(e.mode!=='shift'&&cd<=0&&st>=42&&(sel===4||d<2.32)&&e.clock>.31){attack(!!sel&&cast%3===2&&mp>=24);cast++}
 if(i%300===0)vals.push([i,e.life.toFixed(1),Math.round(hp),e.mode,p.position.x.toFixed(1)])
 }
 let last=hp,prior=e?.life;update(1/60,i/60);if(hp<last)dmg++;if(e&&e.life<prior)hits++;
 }
 let result=[sel,won79(),active,paused,hits,miss,dmg,vals];paused=true;return result
 })()`))
 if(await run("won79()")){
 await run("choice760(0);showRpg(true,'level')");await pg.locator('#seal79').tap({timeout:120000});console.log('dialog',await run("options760.map(x=>x[0])"));await pg.locator("#jorin760 footer button").first().tap({timeout:120000});await pg.waitForFunction(()=>window.qaEval("!swapping79&&form79()"),null,{timeout:55000});
 console.log('touch',await run("paused=true;[sel,form79(),p.userData.knight.kind79]"));
 }
}
}
