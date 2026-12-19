// These wildlife actors are deliberately outside the hostile target and save lists.
const grove770=[['Deer',34,10,1.58],['Deer',36,12,1.37],['Fox',135,-15,.64]].map(([kind,x,z,size],i)=>({kind,x,z,size,i,phase:i*2.7,fear:0,sound:0,lag:0}));
function safe770(x,z){return walkable750(x,z)&&!blocked(x,z)}
async function wildlife770(w){
 const src=await file760(w.kind),model=undeadClone(src.scene),g=new T.Group();
 const mix=new T.AnimationMixer(model),acts={};
 for(const n of ['Idle','Eating','Walk','Gallop','Idle_2']){
  const clip=src.animations.find(c=>c.name===n);if(!clip)throw Error(w.kind+' '+n);acts[n]=mix.clipAction(clip);
 }
 acts.Idle.play();mix.update(0);model.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(model,true),scale=w.size/(b.max.y-b.min.y),mid=b.getCenter(new T.Vector3());
 const mount=new T.Group();mount.add(model);mount.scale.setScalar(scale);mount.position.set(-mid.x*scale,-b.min.y*scale,-mid.z*scale);g.add(mount);
 model.traverse(o=>{if(o.isMesh){o.castShadow=false;o.frustumCulled=false;}});
 g.position.set(w.x,0,w.z);onGround750(g);g.visible=false;scene.add(g);
 Object.assign(w,{g,acts,mix,key:'Idle'});
}
function quiet770(){for(const w of grove770){w.fear=w.sound=w.lag=0;if(w.g){w.g.visible=false;w.g.position.set(w.x,0,w.z);onGround750(w.g);}}}
function roam770(w,dt,t){
 const g=w.g,a=g.position,fox=w.kind==='Fox',q=p.position;
 let src=q,dist=a.distanceToSquared(q);
 for(const e of sideEnemies)if(e.chapter750&&e.g.visible&&e.life>0&&(e.wind||e.role760==='hound')){
  const d=e.g.position.distanceToSquared(a);if(d<dist){dist=d;src=e.g.position}
 }
 const threat=dist<(fox?25:42)+(anim>0?32:0)&&lineClear750(a.x,a.z,src.x,src.z);
 if(threat){
   if(w.fear<=0&&w.sound<=0){sample61([fox?'cloth2':'branch'],fox?.14:.24,fox?1.42:.91,a);w.sound=5;}
   w.fear=fox?1.1:1.75;w.fx=src.x;w.fz=src.z;
   if(!fox)for(const m of grove770)if(m!==w&&m.kind===w.kind&&m.g?.visible&&m.fear<.15&&a.distanceToSquared(m.g.position)<49){m.fear=1.2;m.fx=src.x;m.fz=src.z;}
 }
 w.sound-=dt;w.fear-=dt;
 const flee=w.fear>0,ph=t*(fox?.63:.29)+w.phase,home=Math.hypot(w.x-a.x,w.z-a.z);
 let vx=flee?a.x-w.fx:w.x+1.6*Math.cos(ph)-a.x,vz=flee?a.z-w.fz:w.z+1.18*Math.sin(ph)-a.z;
 if(flee&&fox){vx+=Math.sin(ph*4)*1.25;vz+=Math.cos(ph*4)*1.25;}
 let moved=false;
 if(flee||home>2.65||Math.sin(ph*1.72)>.14&&Math.hypot(vx,vz)>.32){
  const ang=Math.atan2(vx,vz),step=dt*(flee?(fox?4.8:4.15):fox?1.08:.83);
  for(const off of [0,.55,-.55,1.1,-1.1,1.65,-1.65,2.4,-2.4,Math.PI]){
   const x=a.x+Math.sin(ang+off)*step,z=a.z+Math.cos(ang+off)*step;
   if(Math.hypot(x-w.x,z-w.z)>10||!safe770(x,z)||Math.abs(floor750(x,z)-a.y)>.26||
    grove770.some(m=>m!==w&&m.g?.visible&&Math.hypot(m.g.position.x-x,m.g.position.z-z)<1.17)||
    Math.hypot(x-q.x,z-q.z)<Math.min(.95,Math.hypot(a.x-q.x,a.z-q.z)))continue;
   face43(g,x,z,dt*1.6);a.set(x,floor750(x,z),z);moved=true;break;
  }
 }
 const key=moved?(flee?'Gallop':'Walk'):flee?'Idle_2':Math.cos(ph)>.08?'Eating':'Idle';
 if(key!==w.key){const old=w.acts[w.key],next=w.acts[key];next.reset().setEffectiveWeight(1).play();next.crossFadeFrom(old,flee?.11:.26,false);w.key=key;}
 w.mix.update(dt);
}
function tickGrove770(dt,t){
 const q=p.position;
 for(const w of grove770){
  if(!bossDead||q.x<14||Math.hypot(q.x-w.x,q.z-w.z)>31){if(w.g)w.g.visible=false;continue;}
  if(!w.g){if(!w.wait&&t>=(w.retry||0))w.wait=wildlife770(w).catch(err=>{w.wait=null;w.retry=t+12;sentinelEvent('Wild',String(err))});continue;}
  const d=w.g.position.distanceToSquared(q);w.g.visible=d<529;if(!w.g.visible)continue;
  w.lag+=dt;if(d>144&&w.lag<1/15)continue;
  roam770(w,Math.min(w.lag,.085),t);w.lag=0;
 }
}
function neutral770(e){return e?.role760==='hart'&&!e.provoked770;}
function pack770(e,d,aggro,dt){
 e.call770=Math.max(0,(e.call770||0)-dt);
 if(aggro&&!e.tracking770){
  for(const other of sideEnemies)if(other!==e&&other.role760==='hound'&&other.g.visible&&other.life>0&&other.g.position.distanceToSquared(e.g.position)<64)other.call770=3;
  sample61(['hound760'],.19,1.08,e.g.position);
 }
 e.tracking770=aggro;
 return aggro||e.call770>0&&d<11&&nearestFire()<0&&Math.abs(e.g.position.y-p.position.y)<1.6&&lineClear750(e.g.position.x,e.g.position.z,p.position.x,p.position.z);
}
