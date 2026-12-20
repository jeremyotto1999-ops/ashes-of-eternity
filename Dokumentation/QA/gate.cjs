module.exports=async({run,pg,wait})=>{
for (let hero of [0,4]){
 await run("introSeen=true;sel="+hero+";reset(false)");
 console.log('setup',await run("paused=true;Promise.all([loadUndead(),loadVhal572()]).then(()=>[active,dev,bossDead,won79(),...undeadAssets.keys()])"));
 console.log('combat',await run(`(()=>{
 const result={sel,stages:[],first:bossDead};paused=false;let n=0;
 for(const j of [0,1,2,3]){
  if(!active||paused)break;
  const e=encounters[j];p.position.set(e.x-(sel?3.5:1.55),0,e.z);selectEncounter();repairEnemyModels5314(.3);
  const rec=[stage,undeadLive.get(b)?.key,bhp];let swings=0,frames=0;
  for(let i=0;i<60*90&&active&&!paused&&stage===j&&enemyOn;i++){
   const d=dist(),dir=b.position.clone().sub(p.position);frames++;
   p.rotation.y=Math.atan2(dir.x,dir.z);stickID=3;dx=dz=0;
   if(d>(sel?4.7:1.88)&&dash<=0){dx=dir.x/d;dz=dir.z/d}
   if(hp<maxHP()*.51&&heals>0&&cd<=0&&state==='recover')heal();
   else if(state==='windup'&&timer<=.14&&timer>0&&cd<=0&&st>23&&d<4){dx=dz=0;dodge()}
   else if(cd<=0&&st>=27&&d<(sel?6.6:2.55)&&!['awakening','phase','dormant'].includes(state)&&!(state==='windup'&&timer<.55)){attack(sel===4?mp>=24&&swings%3===2:st>=51);swings++}
   update(1/60,n++/60);
  }
  rec.push(active,Math.round(hp),swings,frames,bossDead,stage,Math.round(bhp),state);result.stages.push(rec)
 }
 if(active&&bossDead){
  let x=p.position.x;
  for(let i=0;i<60*26&&active;i++){
   stickID=3;dx=gate.position.y>=7.8?1:0;dz=Math.abs(p.position.z)>.1?-Math.sign(p.position.z):0;
   update(1/60,n++/60);if(p.position.x>22)break;
  }
  result.gate=[x,p.position.x,gate.position.y,!!chapter2Root,load()?.bossDead,dev,travelPreview694]
 }
 paused=true;stickID=null;return JSON.stringify(result)})()`))
 if(await run('bossDead&&p.position.x>14')){
  console.log('arrival',await run("p.position.set(299,0,0);chapter2Tick();prepare79().then(()=>{abbey79(.02,0);return [ilar79?.live,won79(),bossDead]})"))
 }
}
}
