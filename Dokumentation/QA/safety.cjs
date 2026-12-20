module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=4;reset(false)');
 console.log("arm",await run(`(()=>{
  active=true;paused=false;dev=false;let k=p.userData.knight;
  const ans=[];for(let move of ['Spell_Simple_Enter','Spell_Simple_Shoot','Spell_Simple_Exit']){
   poseAttack79(move,.65);motion41.walk=false;for(let i=0;i<80;i++){animateKnight(1/60);anim=Math.max(0,anim-1/60);if(i===15)ans.push(k.key)}
   ans.push([k.key,k.action.isRunning()])
  }
  bossDead=true;found700.add('ilar.79');found700.add('wear79.4');save();paused=true;return ans
 })()`));
 await pg.route('**/cultist_tpose.json*',r=>r.abort());
 await run("reset(true)");
 console.log('failure recovery',await run("paused=true;[active,won79(),form79(),p.userData.knight?.key,$('startError5506').textContent]"));
 await pg.unroute('**/cultist_tpose.json*');
 await run('atFire=true;toggle79()');
 console.log('retry',await run("paused=true;[won79(),form79(),p.userData.knight?.kind79]"));
}
