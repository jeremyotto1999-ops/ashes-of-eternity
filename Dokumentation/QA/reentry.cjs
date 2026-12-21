module.exports=async({run})=>{
for (let hero of [4])for(let style of [1]){
 await run("introSeen=true;sel="+hero+";reset(false)");
 const report=await run(`(async()=>{
 paused=true;dev=false;level=9;attrs[0]=4;attrs[sel===4?2:1]=4;hp=maxHP();bossDead=true;gate.position.y=8;buildChapter2();p.position.set(sel===4?296:300.6,0,0);chapter2Tick();onGround750(p);await prepare79();abbey79(.016,0);const e=ilar79;
 const start=hp,first=ash;let dodgeCount=0,steps=0,casts=0,wind=0,locked=0;
 paused=false;stickID=3;
 for(let i=0;i<60*96&&active&&!paused&&e.life>0;i++){
  const r=e.g.position.clone().sub(p.position),d=r.length();dx=dz=0;
  if(e.mode==='wind')wind++;
  if(e.away){if(!locked)console.log('outside',p.position.toArray(),d,e.life);locked++}
  if(e.away){dx=300-p.position.x;dz=-p.position.z;const len=Math.hypot(dx,dz)||1;dx/=len;dz/=len}
  else if(${style}&&e.mode==='wind'&&e.clock<.13&&st>=22&&dash<=0&&inv<=0){dx=d>3?1:-1;dz=p.position.z>0?-1:1;dodge();dodgeCount++}
  else if(hp<maxHP()*.65&&heals&&cd<=0&&e.mode!=='wind'){heal()}
  else if(d>(sel===4?5.8:1.75)&&dash<=0){dx=r.x/d;dz=r.z/d}
  else if(dash<=0&&cd<=0&&st>=15&&e.mode!=='shift'&&!(${style}&&e.mode==='wind'&&e.clock<.36)){
   p.rotation.y=Math.atan2(r.x,r.z);const marks=marks780.get(e.g)?.n||0;
   attack(sel===4?mp>=24&&marks>=2&&st>=28:st>56);casts++
  }
  update(1/60,i/60);steps++;
 }
 paused=true;stickID=null;return {sel,style:${style},start,hp,heals,enemy:e.life,phase:e.phase,seal:won79(),ash:ash-first,dodgeCount,casts,locked,seconds:steps/60}
 })()`);console.log('fight',JSON.stringify(report))
}}
