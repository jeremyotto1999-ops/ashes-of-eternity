(()=>{
 const results=[],test=(q,c)=>results.push([q,!!c]);const tt=(a)=>{if(!a)throw Error('missing')};
 const at=(x,z)=>{p.position.set(x,floor750(x,z),z);};
 dev=false;paused=false;enemyOn=false;bossDead=true;gate.position.y=8;
 at(-169,0);speakWatcher();inscriptionRead662=true;at(-149.4,-6);interactQuest664();at(-65,-9.6);interactQuest664();at(-65,-13.65);interactQuest664();speakWatcher();speakWatcher();
 test('Oren',orenQuest66===3&&bag.filter(q=>q.id==='oren-lysa-66').length===1);
 const interact=(x,z,choices=[])=>{at(x,z);world();$('interact').dispatchEvent(new Event('pointerdown'));for(let i of choices){const btn=pane760.querySelectorAll('button')[i];if(btn&&!pane760.hidden)btn.click();}};
 interact(106,23,[0]);test('order lock',step760()===0);
 interact(126,4,[0,0]);test('ask',step760()===1&&load().found700.includes('jorin-ask'));
 interact(144,-5,[0]);test('read',step760()===2);
 interact(106,23,[2]);test('postpone',step760()===2);
 interact(106,23,[1,0]);test('dark',has760('dark')&&!has760('light'));
 found700.delete('jorin-dark');
 interact(106,23,[0,0]);test('light',has760('light')&&!has760('dark'));
 interact(126,4,[0,0]);interact(126,4,[0]);test('one gift',step760()===4&&bag.filter(q=>q.id==='760-jorin').length===1);
 const old=ash;interact(184,-32,[0]);interact(184,-32,[0]);test('cache',ash-old===115);
 const sizes={};
 for(const [k,asset] of undeadAssets){
 const m=undeadClone(asset.scene),mix=new T.AnimationMixer(m),idle=asset.animations.find(c=>c.name==='Idle'),death=asset.animations.find(c=>c.name==='Death');
 const height=()=>{m.updateMatrixWorld(true);const bb=new T.Box3().setFromObject(m,true);return +(bb.max.y-bb.min.y).toFixed(3)};
 const base=height();const a=mix.clipAction(death);a.clampWhenFinished=true;a.setLoop(T.LoopOnce,1);a.play();mix.update(death.duration+1);let end=height();mix.update(2);sizes[k]=[base,end,height()];test(k+' hold',a.paused&&height()===end&&end<.72*base);
 }
 for(const e of sideEnemies.filter(e=>e.role760)){
  const g=e.g;at(e.x,e.z+1.6);g.position.set(e.x,0,e.z);g.visible=true;attachUndead(g,e.role760);g.rotation.y=0;e.clock=0;
  if(e.role760==='hart'){tickRole760(e,.016,0,false,true,1.6,0);test('neutral',!e.wind);sideHit(e,1);test('provoked',e.provoked770);g.position.set(e.x,0,e.z);g.rotation.y=0;e.clock=0;}
  let ok=!!undeadLive.get(g)&&!blocked(e.x,e.z);
  tickRole760(e,.016,0,false,true,1.6,0);
  if(e.brace760){test('shield',defend760(e,10)<4);e.clock=0;tickRole760(e,.016,0,false,true,1.6,0);}
  ok=ok&&e.wind&&!!e.tell760;tickUndead(.05);let u=undeadLive.get(g);ok=ok&&u.name==='Attack';
  let prev=hp;inv=1;e.clock=0;tickRole760(e,.016,1,true,true,1.6,0);ok=ok&&!e.wind&&hp===prev;
  hp=maxHP();inv=0;g.position.set(e.x,0,e.z);at(e.x,e.z+1.6);begin760(e,e.role760);const before=hp;e.clock=0;tickRole760(e,.016,1,true,true,1.6,0);ok=ok&&hp<before;
  if(e.role760==='hart'||e.role760==='reeve'){const type=e.role760==='hart'?'kick':'sweep';at(e.x,e.z+(type==='kick'?-1.5:1.5));inv=0;begin760(e,type);const h=hp;resolve760(e);test(type,hp<h);}
  if(e.role760==='vow'){begin760(e,'vow');sideHit(e,1);test('interrupt',e.recover541&&!e.tell760&&!e.wind);}
  begin760(e,e.role760);sideHit(e,10000);const xp=ash;sideHit(e,10000);undeadPlay(u,'Idle');test(e.id750,ok&&xp===ash&&sideCleared[e.i]&&!e.wind&&!e.tell760&&u.name==='Death'&&u.terminal760&&!undeadLive.has(g));hp=maxHP();
 }
 const stale=sideEnemies.at(-1),last=ash;resetSide();sideHit(stale,500);rest();test('rest+stale',ash===last&&sideEnemies.filter(e=>e.role760).every(e=>sideCleared[e.i]&&!e.g.visible));
 for(const q of gates710){const z=q.axis720==='z'?Math.sign(q.z):0,x=z?0:1;at(q.x+x,q.z+z);if(nearLink710()===q)openLink710(q);test(q.id,q.ob.disabled&&found700.has(q.id));}
 test('no seal',bag.every(o=>!/siegel/i.test(o.name)));at(126,4);checkpointIndex=4;world();save();paused=true;
 return {results,sizes};
})()
