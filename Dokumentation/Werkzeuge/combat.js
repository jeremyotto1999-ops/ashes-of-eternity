// Append-only save IDs. Only one attacker commits in a local group.
for(const [role,x,z,hp,name,id] of [
 ['hound',48,-15,66,'Grabhund','west'],['hound',60,11,68,'Grabhund','stone'],
 ['pike',90,-3,122,'Wasserwacht · Hellebardier','sluice'],['pike',181,-13,144,'Hellebardier der Abtei','north'],
 ['vow',195,16,104,'Klagender Bruder','cloister'],['hound',201,12,80,'Grabhund','aisle'],
 ['vow',232,-16,116,'Klagender Bruder','vault'],['pike',284,-15,155,'Wacht des Heiligtums','steps'],
 ['hart',58,17,354,'Dornkrone · Hirsch des Pilgerhains','hart'],
 ['reeve',245,15,438,'Rauk · Vogt der Gewölbe','reeve']
]){
 const elite=role==='hart'||role==='reeve';
 sideSites.push({x,z,name,hp,elite,chapter750:true,key750:role,role760:role,id750:'watch760-'+id,scale750:1,phase750:x*.14,patrol750:elite?.5:1.55,
 speed750:({hound:2.86,hart:2.02,pike:1.58,vow:1.12,reeve:1.56})[role]});
}
const acts760={
 hound:['Attack',.68,1.08,1.57,.82,13,1.65,'Sprung · zur Seite!'],
 pike:['Attack',1.04,1.14,3.55,.46,18,0,'Stoß · unter die Stange!'],
 vow:['Attack',1.57,1.65,1.58,Math.PI,19,0,'Klage · Kreis verlassen!'],
 hart:['Attack',1.27,1.56,2.1,.77,24,3.8,'Geweih · seitlich ausweichen!'],
 kick:['Kick',.87,1.19,2.43,1.29,18,0,'Huftritt · Flanke suchen!'],
 reeve:['Attack',1.38,1.72,3.12,.68,29,0,'Beilschlag · zur Seite!'],
 sweep:['Sweep',1.05,1.49,2.67,1.96,21,0,'Rundhieb · Abstand!']
};
const audio760={hound:['hound760','bones','hound760'],hart:['hart760','branch','hart760'],vow:['choir','bell','vow760'],pike:['scrape','impactPlate_light_001','bones'],reeve:['armor','impactPlate_heavy_001','metalLatch']};
function sound760(e,ev){const n=ev==='windup'?0:ev==='attack'?1:2;return sample61([audio760[e.role760][n]],e.elite?.31:.23,(ev==='death'?.66:ev==='hit'?1.26:1)*(e.elite?.83:1),e.g.position);}
function hideTell760(e){
 if(!e.tell760)return;
 const m=e.tell760;m.removeFromParent();m.geometry.dispose();m.material.dispose();e.tell760=null;
}
function cancel760(e){hideTell760(e);e.wind=false;e.brace760=false;e.strike760=null;e.move760=null;e.rush760=0;e.guard760=0;}
function begin760(e,type){
 const g=e.g,spell=type==='vow',[clip,wait,recovery,radius,half,dmg,run,hint]=acts760[type];
 const angle=g.rotation.y+(type==='kick'?Math.PI:0);
 e.move760=clip;e.wind=true;e.clock=wait;e.attackDuration750=wait;e.brace760=false;e.round760=(e.round760||0)+1;
 const origin=spell?p.position:g.position;
 const hit=e.strike760={type,x:origin.x,z:origin.z,angle,radius,half,dmg,run,hint,recovery,wait,travel:0};
 if(run){let safe=0;for(let i=.1;i<=run+.001;i+=.1){if(!canStep760(e,hit.x+Math.sin(angle)*i,hit.z+Math.cos(angle)*i))break;safe=i;}hit.run=safe;}
 const rad=hit.run+radius;
 const geo=new T.RingGeometry(type==='pike'?1.04:.03,rad,40,1,-Math.PI/2-half,2*half);
 geo.rotateX(-Math.PI/2);
 const m=new T.Mesh(geo,new T.MeshBasicMaterial({color:spell?0x87d9fe:e.elite?0xff773f:0xf9b75a,transparent:true,opacity:.18,depthWrite:false,side:T.DoubleSide}));
 m.rotation.y=angle;m.position.set(hit.x,floor750(hit.x,hit.z)+.098,hit.z);m.renderOrder=2;
 scene.add(m);e.tell760=m;enemy61(e,'windup');
}
function canStep760(e,x,z){return walkable701(x,z)&&!blocked(x,z)&&!sideEnemies.some(q=>q!==e&&q.chapter750&&q.life>0&&q.g.visible&&Math.hypot(q.g.position.x-x,q.g.position.z-z)<.83);}
function resolve760(e){
 const h=e.strike760,spell=h.type==='vow',a=e.g.position,b=p.position;
 const dx=b.x-(spell?h.x:a.x),dz=b.z-(spell?h.z:a.z),d=Math.hypot(dx,dz);
 const front=d<.28||(dx*Math.sin(h.angle)+dz*Math.cos(h.angle))/d>=Math.cos(h.half);
 if(active&&e.life>0&&inv<=0&&nearestFire()<0&&Math.abs(a.y-b.y)<1.5&&d<=h.radius&&front&&(h.type!=='pike'||d>=1.04)&&lineClear750(a.x,a.z,b.x,b.z))hurt(h.dmg);
 if(spell)burst(new T.Vector3(h.x,floor750(h.x,h.z)+.1,h.z),0x8bc4e4,12);
 else if(e.elite)burst(a,0xc6975b,9);
 sound760(e,'attack');e.clock=h.recovery;e.recover541=true;cancel760(e);
}
function tickRole760(e,dt,t,busy,aggro,d,atHome){
 const g=e.g,a=g.position,q=p.position,role=e.role760;
 const dx=q.x-a.x,dz=q.z-a.z,front=(dx*Math.sin(g.rotation.y)+dz*Math.cos(g.rotation.y))/Math.max(.01,d);
 if(e.wind&&e.strike760){
  const h=e.strike760;
  e.tell760.material.opacity=.13+.26*(1-Math.max(0,e.clock)/h.wait);
  if(e.clock<.33&&h.run){
   const wanted=h.run*Math.min(1,1-e.clock/.33);
   while(h.travel<wanted-.001&&Math.hypot(a.x-q.x,a.z-q.z)>.9){
    const step=Math.min(.13,wanted-h.travel),x=a.x+Math.sin(h.angle)*step,z=a.z+Math.cos(h.angle)*step;
    if(!canStep760(e,x,z))break;a.x=x;a.z=z;h.travel+=step;
   }onGround750(g);
  }
  if(e.clock<=0)resolve760(e);return true;
 }
 if(e.tell760)cancel760(e);
 if(e.recover541&&e.clock>0)return busy;
 e.recover541=false;
 const chase=aggro&&atHome<9.5;
 if(e.brace760&&(!chase||d>4.1)){e.brace760=false;e.guard760=0;}
 let tx=e.x,tz=e.z,speed=e.speed750;
 if(chase){
  let kind=role;
  if(role==='hart'&&front<-.4&&d<2.35)kind='kick';
  if(role==='reeve'&&(e.round760||0)%2===1)kind='sweep';
  if(kind!=='kick')face43(g,q.x,q.z,dt);
  const reach=role==='vow'?6.6:acts760[kind][3]+acts760[kind][6]-.19;
  if(d<reach&&e.clock<=0&&!busy&&(front>.82||kind==='kick')){
   if(role==='reeve'&&kind==='reeve'&&!e.guard760){e.brace760=true;e.guard760=1;e.clock=.82;return busy;}
   begin760(e,kind);return true;
  }
  if(e.brace760)return busy;
  if(role==='pike'&&d<1.6||role==='vow'&&d<3.6){
    tx=a.x-dx;tz=a.z-dz;speed*=.72;
  }else if(d<Math.min(reach,role==='vow'?5.4:2.1))return busy;
  else {tx=q.x;tz=q.z;}
 }else{
  if(atHome<2.1){const ph=t*.24+e.phase750;tx+=Math.cos(ph)*e.patrol750;tz+=Math.sin(ph)*e.patrol750*.68;}speed*=.45;
 }
 const len=Math.hypot(tx-a.x,tz-a.z);
 if(len>.1){
 if(!chase)face43(g,tx,tz,dt);
 const r=Math.min(len,dt*speed)/len,xx=a.x+(tx-a.x)*r,zz=a.z+(tz-a.z)*r;
 if(canStep760(e,xx,zz)){a.x=xx;a.z=zz;}else if(canStep760(e,xx,a.z))a.x=xx;else if(canStep760(e,a.x,zz))a.z=zz;
 onGround750(g);
 }
 return busy;
}
function defend760(e,n){
 if(e.brace760){const a=e.g.position,delta=Math.atan2(p.position.x-a.x,p.position.z-a.z)-e.g.rotation.y;
 if(Math.cos(delta)>.3&&!heavyAnim){sound760(e,'hit');return n*.28;}
 cancel760(e);e.recover541=true;e.clock=1.28;}
 if(e.role760==='vow'&&e.wind||e.role760==='hound'&&heavyAnim||!e.elite&&heavyAnim){cancel760(e);e.recover541=true;e.clock=e.role760==='vow'?1.35:.85;}
 if(e.elite&&e.recover541&&e.clock>.35)return n*1.14;
 return n;
}
function gift760(id,name,slot,power,def,health){
 const key='760-'+id;if(found700.has(key))return false;
 found700.add(key);if(!bag.some(o=>o.id===key))bag.push({id:key,name,slot,tier:2,power,def,hp:health,up:0});
 if(autoEquip)optimize();hp=Math.min(maxHP(),hp);pickup612('rare');notify(name+' · '+slot);return true;
}
function reward760(e){
 if(e.role760==='hart'){ash+=310;materials+=3;gift760('hart','Abgeworfene Geweihspitze','Talisman',.043,0,6);}
 else if(e.role760==='reeve'){ash+=390;materials+=4;gift760('reeve','Stulpen des Vogts','Handschuhe',0,.038,9);}
 else{ash+=e.role760==='hound'?54:85;loot(false,false);}
}
