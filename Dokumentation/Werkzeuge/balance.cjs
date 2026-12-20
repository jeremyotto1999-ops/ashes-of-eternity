module.exports=async({run,pg,wait})=>{
for(let trial=0;trial<3;trial++) for(let hero of [4,0]){
 await run("introSeen=true;sel="+hero+";reset(false)");
 await run("paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(300,0,0);chapter2Tick();onGround750(p);prepare79().then(()=>true)");
 console.log('battle',await run(`(()=>{
 const trial=${trial};level=9;attrs=sel?[5,0,3,0,0,0,0]:[3,5,0,0,0,0,0];active=true;paused=false;dev=false;travelPreview694=false;enemyOn=false;hp=maxHP();inv=0;st=mp=100;let frames=0;let hits=0,miss=0,vals=[],dmg=0;let cast=0;
 for(let i=0;i<60*90&&active&&!paused;i++){
 frames++;let e=ilar79;
 if(e&&!won79()){
 const at=e.g.position;let x=at.x-p.position.x,z=at.z-p.position.z,d=Math.hypot(x,z);
 p.rotation.y=Math.atan2(x,z);if((d>2.12&&sel===0||sel===4&&(d>4.6||p.position.x<295.5))&&dash<=0){p.position.x+=x/d*.046;p.position.z+=z/d*.046}
 if(e.mode==='wind'&&e.clock<[0,.18,.21][trial]&&(trial!==1||miss+dmg!==1)&&e.clock>0&&(e.kind===0?d<3.16:p.position.distanceTo(e.at)<e.radius)&&dash<=0&&st>=22){dodge();miss++}
 else if(e.mode!=='shift'&&cd<=0&&st>=36&&(sel===4||d<2.32)&&e.clock>.31){attack(!!sel&&cast%3===2);cast++}
 if(i%300===0)vals.push([i,e.life.toFixed(1),Math.round(hp),e.mode,p.position.x.toFixed(1)])
 }
 let last=hp,prior=e?.life;update(1/60,i/60);if(hp<last)dmg++;if(e&&e.life<prior)hits++;
 }
 let result=JSON.stringify({sel,trial,max:maxHP(),power:power(),win:won79(),frames,hp,hits,rolls:miss,taken:dmg,left:ilar79?.life});paused=true;return result
 })()`))
}}