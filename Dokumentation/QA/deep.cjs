const fs=require('fs');
module.exports=async({run,pg,wait})=>{
for (let hero of [0,4]){
 await run("introSeen=true;sel="+hero+";reset(false)");
 console.log('base',await run("paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(300,0,0);chapter2Tick();onGround750(p);prepare79().then(()=>true)"));
 console.log('leash',await run(`(()=>{dev=false;travelPreview694=false;abbey79(.02,0);const e=ilar79;sideHit(e,40);let val=e.life;p.position.x=290;abbey79(.2,0);sideHit(e,44);let stop=e.life===val;p.position.x=297;abbey79(.02,0);let keep=e.life===val;p.position.x=290;abbey79(3.2,0);return [stop,keep,ilar79===e,!!e.away,!won79()]})()`));
 console.log('rig',JSON.stringify(await run(fs.readFileSync('rig.js','utf8'))));
 await run("paused=true;found700.add('ilar.79');found700.add('wear79.'+sel);dress79(p,++knightGeneration,true)");
 console.log('rig transformed',JSON.stringify(await run(fs.readFileSync('rig.js','utf8'))));
 console.log('guard & thread',await run(`(()=>{
 paused=false;dev=false;dash=inv=cd=anim=0;hp=50;mp=st=100;specialCD=0;p.position.set(300,0,0);p.rotation.y=1.57;p.userData.reaction=p.userData.healing=0;
 const mobs=[303,301.7,300.55].map(x=>{let g=new T.Group();g.position.set(x,0,0);const e={g,i:sideEnemies.length,chapter750:true,life:500,hp:500,elite:true};sideEnemies.push(e);return e});
 const results={};
 if(sel===4){
 let g=new T.Group();scene.add(g);anchor79={at:new T.Vector3(303,0,0),left:2,g};special();for(let i=0;i<60;i++)thread79(1/60);
 results.limits=[mobs.filter(e=>e.life<500).length,mp,hp,specialCD];
 cd=specialCD=0;mp=100;results.oldPlinthFree=clearRay780(p.position,new T.Vector3(310,0,0));anchor79={at:new T.Vector3(299,0,-10.16),left:2,g};special();results.wall=!flight79&&mp===100;
 thread79(2.1);results.expired=!anchor79;
 }else{
 attack(true);tick79(.28,0);hurt(20,mobs[1].g.position);results.late=hp<50&&echo79===0;
 p.userData.reaction=cd=inv=0;attack(true);hurt(20);results.ground=echo79===0&&guard79===0
 }
 sideEnemies.splice(-3);p.userData.impact=null;paused=true;return results})()`));
 console.log('death',await run("(()=>{hp=0;end(false);return [!active,load().found700.includes('ilar.79'),load().found700.includes('wear79.'+sel),!anchor79,!echo79]})()"));
}
}
