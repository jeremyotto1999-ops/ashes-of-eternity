(()=>{
 const out={birds:[],stages:[],links:[],walk:[],death:[]};dev=false;paused=false;hp=maxHP();inv=0;
 for(const q of gates710){out.links.push([q.id,found700.has(q.id),q.ob.disabled]);}
 const mov=[...routes750.map(v=>v[1]),...wqBranches730.slice(0,8),...links710.map(l=>[[l.a,Math.sign(l.z)*(exploreEdge700(l.a)-.1)],[l.a,l.z],[l.b,l.z],[l.b,Math.sign(l.z)*(exploreEdge700(l.b)-.1)]])];
 for(let i=0;i<mov.length;i++){
  const path=mov[i];let misses=0,n=0;const old=new T.Vector3();p.position.set(path[0][0],0,path[0][1]);
  for(let j=1;j<path.length;j++){
  const [x,z]=path[j-1],[x1,z1]=path[j],steps=Math.ceil(Math.hypot(x1-x,z1-z)/.12);
  for(let k=1;k<=steps;k++){
  const a=x+(x1-x)*k/steps,b=z+(z1-z)*k/steps;
  old.copy(p.position);p.position.set(a,0,b);moveChapter701(old);collide(old);onGround750(p);
  if(p.position.x!==a||p.position.z!==b||!Number.isFinite(p.position.y))misses++;n++;
  }}out.walk.push([i+1,n,misses]);
 }
 sideCleared=[];resetSide();let baseXP=ash;bossDead=false;killed=[false,false,false];rareFlags=[false,false,false];
 for(let i=0;i<=3;i++){stage=i;const en=encounters[i];p.position.set(en.x+1,0,en.z);spawn();const u=undeadLive.get(b);out.birds.push([i,stage,enemyOn,b.visible,bhp,typeof u,[...undeadAssets.keys()]]);state='windup';damage(9999,i);const amount=ash;damage(9999,i);stage=i;spawn();out.stages.push([i,i===3?bossDead:killed[i],!!u?.terminal760,ash===amount,!enemyOn]);}
 for(const e of sideEnemies){
  const g=e.g;g.position.set(e.x,0,e.z);p.position.set(e.x+1,0,e.z);g.visible=true;attachUndead(g,sideKey5611(e,e.i));let u=undeadLive.get(g);e.wind=true;sideHit(e,9999);const xp=ash,mt=materials;sideHit(e,9999);undeadPlay(u,'Run');undeadPlay(u,'Idle');
  out.death.push([e.i,u.key,u?.name==='Death'&&u.terminal760&&sideCleared[e.i]&&!e.wind&&!undeadLive.has(g)&&ash===xp&&mt===materials&&!g.visible]);
 }
 for(let i=0;i<101;i++)tickUndead(.05);out.pending=undeadDead.length;
 rest();resetSide();out.rest=sideEnemies.every(e=>sideCleared[e.i]&&!e.g.visible);
 out.seals=bag.filter(q=>/siegel/i.test(q.name)).length;
 paused=true;return out;
})()
