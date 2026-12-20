// Saren. Reserves and marks last for the current life only. No kill/loot hooks outside existing damage().
const marks780=new Map(),darts780=[],pool780=[],icons780=[];
let lastBar780='',lastLabel780=-1;
function bloodHud780(){
 if(lastLabel780!==sel){
  lastLabel780=sel;document.body.classList.toggle('vein780',sel===4);
  $('light').textContent=sel===4?'Puls':'Schwach';$('heavy').textContent=sel===4?'Lanze':'Schwer';
 }
 const txt=sel===4?'Blutreserve · '+Math.floor(mp):'Seelenenergie';
 if(lastBar780!==txt){$('resource780').textContent=txt;lastBar780=txt;}
}
function drop780(g){const v=marks780.get(g);if(!v)return;v.icon.visible=false;icons780.push(v.icon);marks780.delete(g);}
function clear780(){for(const g of marks780.keys())drop780(g);while(darts780.length){const a=darts780.pop();a.g.visible=false;pool780.push(a.g);}}
function living780(g,e,owner){return e?sideEnemies[e.i]===e&&e.g===g&&g.visible&&e.life>0&&!e.dead760&&!sideCleared[e.i]:
 g===b&&owner===stage&&enemyOn&&b.visible&&bhp>0&&!['dead','dormant','awakening','phase'].includes(state);}
function clearRay780(a,z){
 const dx=z.x-a.x,dz=z.z-a.z,n=Math.ceil(Math.hypot(dx,dz)/.095);
 for(let i=1;i<=n;i++){const x=a.x+i*dx/n,y=a.z+i*dz/n;if(blocked(x,y)||x>=14&&!walkable701(x,y))return false;}
 return true;
}
function target780(type){
 const a=p.position,range=type===1?7.4:6.65;let best=null,score=Infinity;
 function consider(g,e){
  if(!living780(g,e,stage))return;
  const z=g.position,dx=z.x-a.x,dz=z.z-a.z,d=Math.hypot(dx,dz),v=marks780.get(g);
  if(d>range||Math.abs(a.y-z.y)>1.5||type===2&&(!v||v.n<2))return;
  const face=(dx*Math.sin(p.rotation.y)+dz*Math.cos(p.rotation.y))/Math.max(.001,d);
  if(neutral770(e)&&face<.65)return;
  const value=d-.78*face-(type&&v?1.5:0)+(neutral770(e)?12:0);
  if(value<score&&clearRay780(a,z)){score=value;best={g,e,owner:stage};}
 }
 if(enemyOn)consider(b,null);for(const e of sideEnemies)if(e.g.visible)consider(e.g,e);
 return best;
}
function mark780(g,e,owner){
 let v=marks780.get(g);
 if(!v){let icon=icons780.pop();if(!icon){
   const tex=document.createElement('canvas');tex.width=96;tex.height=36;
   icon=new T.Sprite(new T.SpriteMaterial({map:new T.CanvasTexture(tex),transparent:true,depthWrite:false,toneMapped:false}));
   icon.scale.set(.98,.37,1);scene.add(icon);}
 v={icon,e,owner,n:0};marks780.set(g,v);}
 v.t=5;v.n=Math.min(v.n+1,3);
 const tex=v.icon.material.map,c=tex.image.getContext('2d');c.clearRect(0,0,96,36);
 for(let i=0;i<3;i++){const x=18+30*i;c.beginPath();c.moveTo(x,2);c.quadraticCurveTo(x+21,31,x,33);c.quadraticCurveTo(x-21,31,x,2);c.fillStyle=i<v.n?'#ed2548':'#28101b';c.fill();c.strokeStyle=i<v.n?'#ffe9b8':'#bc7680';c.lineWidth=2;c.stroke();}
 tex.needsUpdate=true;v.icon.position.copy(g.position);v.icon.position.y+=e?.elite?3.5:2.55;v.icon.visible=true;
}
function dart780(type,t){
 const a=p.position,z=t.g.position;if(!living780(t.g,t.e,t.owner)||!clearRay780(a,z)||Math.abs(z.y-a.y)>1.5)return;
 const len=Math.hypot(z.x-a.x,z.z-a.z);if(len>(type===1?7.4:6.65))return;
 let g=pool780.pop();
 if(!g){
  g=new T.Group();
  const mat=new T.MeshBasicMaterial({color:0xffe6bc,toneMapped:false});
  const body=new T.Mesh(new T.SphereGeometry(.055,8,6),mat);body.scale.z=4;g.add(body);
  for(let i=0;i<4;i++){const m=new T.Sprite(new T.SpriteMaterial({map:glow760(),color:i?0xd90035:0xff3559,blending:T.AdditiveBlending,transparent:true,opacity:.95-i*.18,depthWrite:false}));m.scale.setScalar(.68-i*.07);m.position.z=-i*.16;g.add(m);}scene.add(g);
 }
 g.position.copy(a);g.position.y+=1.1;g.rotation.y=Math.atan2(z.x-a.x,z.z-a.z);
 g.visible=true;g.scale.setScalar(type===1?1.65:type===2?1.28:1);
 darts780.push({g,type,x:Math.sin(g.rotation.y),z:Math.cos(g.rotation.y),left:type===1?7.4:6.65,slope:(z.y-a.y)/Math.max(len,.35),owner:t.owner});
}
function impact780(r,g,e){
 const type=r.type,v=marks780.get(g),n=v?.n||0;
 if(type===2&&n<2)return;
 const power=type===0?16:type===1?31+n*9:23+n*8,prior=e?e.life:bhp;
 if(e)sideHit(e,power);else damage(power,r.owner);
 if((e?e.life:bhp)>=prior)return;
 if(type===0){
  mp=Math.min(100,mp+8);if(living780(g,e,r.owner))mark780(g,e,r.owner);
 }else{
  drop780(g);if(n)wave(g.position,0xb72041,.62+n*.26);
  if(type===2){hp=Math.min(maxHP(),hp+10);tone(.28,.055,180,405,'sine');}
 }
 burst(r.g.position,type===2?0xff9063:0xdc163a,type===0?4:9);hud();
}
function tick780(dt){
 if(sel!==4)return;
 for(const [g,v] of marks780){
  if(!living780(g,v.e,v.owner)||(v.t-=dt)<=0){drop780(g);continue;}
  v.icon.position.copy(g.position);v.icon.position.y+=v.e?.elite?3.52:v.e?.role760==='hound'?1.45:g===b&&stage===3?3.12:2.52;v.icon.material.opacity=Math.min(1,v.t*2);
 }
 for(let i=darts780.length-1;i>=0;i--){
  const r=darts780[i],a=r.g.position;let remain=Math.min(dt*(r.type===1?17:13),r.left),stop=false;
  while(remain>1e-6&&!stop){
   const ds=Math.min(.075,remain);a.x+=ds*r.x;a.z+=ds*r.z;a.y+=ds*r.slope;r.left-=ds;remain-=ds;
   if(blocked(a.x,a.z)||a.x>=14&&!walkable701(a.x,a.z)){stop=true;break;}
   const test=(g,e)=>{if(!living780(g,e,r.owner))return false;
    const pos=g.position,rad=e?.elite?.75:g===b?.68:.48;
    if(Math.abs(pos.y+1.1-a.y)>1.35||(pos.x-a.x)**2+(pos.z-a.z)**2>rad*rad||!clearRay780(a,pos))return false;
    impact780(r,g,e);return true;};
   if(enemyOn&&test(b,null))stop=true;
   else for(const e of sideEnemies)if(e.g.visible&&test(e.g,e)){stop=true;break;}
  }
  if(stop||r.left<1e-5){r.g.visible=false;pool780.push(r.g);darts780.splice(i,1);}
 }
}
function cast780(type){
 if(loading||!active||paused||cd>0||dash>0||p.userData.reaction>0||p.userData.healing>0||type===2&&specialCD>0)return;
 const cost=[12,28,18][type];if(st<cost)return;
 if(type===2&&mp<40)return notify('Rückfluss braucht 40 Blutreserve.');
 const pay=type===1&&mp<24;
 if(pay&&hp<=6)return notify('Mit Puls Blutreserve aufbauen.');
 const t=target780(type);if(!t)return notify(type===2?'Zwei Zeichen auf einem Ziel nötig.':'Kein freies Ziel in Reichweite.');
 if(pay)hp-=6;else if(type===1)mp-=24;
 if(type===2){mp-=40;specialCD=14;}
 st-=cost;stDelay750=.57;cd=anim=[.61,1.14,1.02][type]/(1+Math.min(.4,attrs[4]*.025));heavyAnim=type===1;
 const u=p.userData;u.attackClip=['Spell_Simple_Shoot','Spell_Simple_Enter','Spell_Simple_Exit'][type];u.attackDuration=u.attackTotal750=cd;u.attackSerial=(u.attackSerial||0)+1;
 const z=t.g.position;p.rotation.y=Math.atan2(z.x-p.position.x,z.z-p.position.z);
 tone(.17,.067,type===1?108:159,type===2?256:54,'triangle');noise(.13,.027,760,230,'bandpass');
 sample61([type===1?'scrape':type===0?'cloth1':'bell'],.13,type===2?.76:1.26,p.position);
 queueImpact(cd*(type===1?.59:.38),()=>{if(sel===4&&active)dart780(type,t)});hud();
}
