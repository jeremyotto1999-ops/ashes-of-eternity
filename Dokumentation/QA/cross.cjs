const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=4;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(299,0,0);chapter2Tick();onGround750(p);prepare79().then(()=>true)');
 const version=await pg.title();console.log(version);
 if(version.includes('0.80.0')){
 const result=await run("found700.add('ilar.79');found700.add('wear79.4');mark760('light');ash=812;level=9;save();localStorage.getItem('aoe780.slot.4')");
 if(!result)throw Error('save');fs.writeFileSync('trial790.json',result);console.log('saved',result.length);return
 }
 const save=fs.readFileSync('trial790.json','utf8');
 await pg.evaluate(v=>localStorage.setItem('aoe780.slot.4',v),save);
 await run("reset(true)");
 console.log('legacy',await run("paused=true;[sel,won79(),form79(),has760('light'),ash,level,p.userData.knight?.kind79]"));
 console.log('room',await run(`(async()=>{
  bossDead=true;buildChapter2();chapter2Tick();await chapel80();
  const o={glass:blocked(299,-9.6),open:!blocked(309,0),bell:blocked(302,-7.95),stair:!blocked(305,-9.6),side:true};
  const seen=new Set(),q=[[302,0]];
  for(let i=0;i<q.length;i++){
   let [x,z]=q[i];for(let [a,b] of [[x+.25,z],[x-.25,z],[x,z+.25],[x,z-.25]]){
    const id=a+','+b;if(a<282||a>312||b< -19||b>16||seen.has(id)||blocked(a,b)||!walkable701(a,b))continue;
    q.push([a,b]);seen.add(id);
   }
  }
  o.reachable=q.length;o.paths=[[303,-18],[305,-10],[310,0],[299,-8],[294,0],[308,5],[303,14]].map(([x,z])=>[x,z,seen.has(x+','+z)]);return JSON.stringify(o)
 })()`))
 await run("atFire=true;toggle79()");await run("atFire=true;toggle79()");
 console.log('reveal',await run("paused=true;[camera.zoom,form79(),found700.has('reveal80.4'),swapping79,document.body.classList.contains('rite80')]"));
 console.log('bus',await run(`(async()=>{unlockAudio();await audio.resume();paused=false;active=true;for(const x of [1,28,92,155,205,248,298]){p.position.x=x;musicNext=0;musicTick();console.log(line80)}paused=true;return [line80,audio.state,$('score80').checked]})()`))
}
