// Der Splitterring im Spiel ab V. 0.9.56: Auswahl der Bewegungen, Ausfallschritt, Dornen beim dritten Hieb und alle Wirkungen.
// Figur: engine/splitter-figur.js · Kranz: engine/splitter.js · Werte: engine/balance.js SPLITTER · Wurf, Schild und Zorn regelt index.html („scherben82“).
// W ist die Tür zum Hauptprogramm (tuer82).
import {splitterBauen,GROESSE} from './splitter-figur.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random;
const NAME={Sword_Regular_A:'Hieb1',Sword_Regular_B:'Hieb2',Splitterfaust:'Hieb3',Sword_Attack:'Hieb3'};
export function splitterSpiel(W,{T,V,kranz,S,HOEHE={}}){
 const L={vor:0,sprung:9,nr:0,tod:0,halt:0,lauf:0,treffer:0,funke:0,rauch:0,narbe:0,puls:0},spaeter=[],v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),paar=[new T.Vector3(),new T.Vector3()];
 const figur=()=>W.p.userData.knight?.splitter||null,klang=(n,x)=>W.klang?.spiel(n,x),brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g))));
 async function bauen(laden,klon){
  const [s]=await Promise.all([splitterBauen(T,laden,{klon}),kranz()?.laden(),V.knallLaden()]),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.spiele('Idle_Loop');s.mixer.update(.01);
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,splitter:s,held82:{bild}};
 }
 function leer(){Object.assign(L,{vor:0,sprung:9,narbe:0});spaeter.length=0;V.flaeche(0,null,1,0,{glut:.05,farbe:'glut',schnell:4});}
 const dann=(t,fn)=>spaeter.push({t,fn,nr:W.p.userData.attackSerial});
 const funken=(x,y,z,n,{weit=3.4,hoch=2.6,gross=.034,leben=.5,farbe='glut'}={})=>{for(let j=n;j--;){const a=zf()*6.283,g=weit*(.35+zf());V.hauch(x,y,z,{vx:Math.sin(a)*g,vz:Math.cos(a)*g,vy:hoch*(zf()*1.2-.15),gross:gross*(.7+.7*zf()),leben:leben*(.6+.8*zf()),art:1,farbe,staerke:1,steigt:-2});}};
 const splitt=(x,y,z,n,weit=2.6)=>{for(let j=n;j--;){const a=zf()*6.283,g=weit*(.3+zf());V.hauch(x,y,z,{vx:Math.sin(a)*g,vz:Math.cos(a)*g,vy:1+zf()*2.8,gross:.03+.035*zf(),leben:.45+.4*zf(),art:2,farbe:'stahl',staerke:.9,steigt:5});}};
 // Beginn eines Hiebs (stufe 1 bis 3): Ausfallschritt zum Ziel, die Splitter reihen sich an die Klinge
 function hieb(stufe,dauer){
  const k=figur();if(!k)return false;const z=W.ziel(3.6),a=W.p.position,d=z?Math.hypot(z.g.position.x-a.x,z.g.position.z-a.z)-W.radius(z.g):9;L.vor=z?kl(d-1.25,0,S.schritt[stufe-1]):S.schritt[stufe-1]*.35;
  kranz()?.klinge(dauer*(stufe===3?.60:.66),stufe===3);const t=dauer*k.schlag('Hieb'+stufe).schlag/k.dauer('Hieb'+stufe);
  if(!klang('glutklinge',{tempo:[1.04,1.0,.86][stufe-1],laut:stufe===3?1.15:1,nach:Math.max(0,t-.16)}))W.sound('swing');dann(Math.max(0,t-.05),()=>figur()?.blitzen(stufe===3?.8:.35));return true;
 }
 // Einschlag des dritten Hiebs: Splitter fahren als Dornen aus dem Boden und treffen auch, wer daneben steht
 function dornen(n,schon){
  const k=figur();if(!k||!W.aktiv)return;const a=W.p.position,ry=W.p.rotation.y,D=S.dornen;v.set(a.x+Math.sin(ry)*1.5,0,a.z+Math.cos(ry)*1.5);if(!W.sicht(a.x,a.z,v.x,v.z)){v.x=a.x+Math.sin(ry)*.7;v.z=a.z+Math.cos(ry)*.7;}v.y=W.boden(v.x,v.z);
  kranz()?.dornen(a,ry,{weit:D.weit,winkel:D.winkel});W.shake=Math.max(W.shake,.20);V.ring(v,D.weit*.95,{dauer:.42,farbe:'glut',staerke:.95});V.ring(v,D.weit*.62,{dauer:.32,staerke:.8});V.flaeche(0,v,1.05,.9,{glut:1.35,farbe:'glut',schnell:18});L.narbe=1.1;
  V.wolke(v,7,{hoch:.15,unten:.04,streu:.5,weg:2.4,gross:.48,leben:.85,staerke:.6});funken(v.x,v.y+.15,v.z,16,{weit:4.6,hoch:4.4});splitt(v.x,v.y+.1,v.z,8,3.6);klang('splitter_dornen',{ort:v})||W.sound('heavy');k.blitzen(1);
  let z=0;for(const h of W.feinde(D.weit+1.2)){if(h.g===schon||z>=D.ziele)continue;const x=h.g.position.x-a.x,q=h.g.position.z-a.z,d=Math.hypot(x,q),re=W.radius(h.g);if(d>D.weit+re||Math.abs(h.g.position.y-a.y)>1.5||Math.abs(drall(Math.atan2(x,q),ry))>D.winkel+Math.atan2(re,d)||!W.sicht(a.x,a.z,h.g.position.x,h.g.position.z))continue;W.schlag(h,n*D.schaden);W.taumeln(h.e);funken(h.g.position.x,brust(h),h.g.position.z,6);z++;}
 }
 // Ein Hieb hat getroffen
 function traf(h,stufe){const a=W.p.position,g=h.g.position,re=W.radius(h.g),d=Math.max(.1,Math.hypot(g.x-a.x,g.z-a.z));v.set(g.x-(g.x-a.x)/d*re*.6,brust(h),g.z-(g.z-a.z)/d*re*.6);funken(v.x,v.y,v.z,stufe===3?12:7,{weit:stufe===3?4.6:3.6});V.knall(v.x,v.y,v.z,{gross:stufe===3?.62:.40,dauer:.24,art:1,wuchs:.4,hell:1.35});figur()?.blitzen(.45);klang('glutschnitt',{ort:g,laut:stufe===3?1.15:1});}
 // Wurf schlägt ein, Schild fängt ab, Rückkehr in die Hand, Explosion
 const aufschlag=ort=>{v.copy(ort);v.y=W.boden(ort.x,ort.z);V.ring(v,1.5,{dauer:.34,farbe:'glut',staerke:.9});V.wolke(v,5,{hoch:.1,unten:.04,streu:.3,weg:1.5,gross:.40,leben:.7,staerke:.55});funken(v.x,v.y+.3,v.z,12,{weit:4,hoch:3.6});splitt(v.x,v.y+.2,v.z,6);V.knall(v.x,v.y+.45,v.z,{gross:.72,dauer:.34,art:0});};
 const schild=wk=>{const a=W.p.position;v.set(a.x+Math.sin(wk)*.95,a.y+1.2,a.z+Math.cos(wk)*.95);funken(v.x,v.y,v.z,11,{weit:3.8});splitt(v.x,v.y,v.z,10,3.2);V.knall(v.x,v.y,v.z,{gross:.55,dauer:.22,art:1,hell:1.4});figur()?.blitzen(.7);};
 const zorn=ort=>{const k=figur();v.copy(ort);v.y=W.boden(ort.x,ort.z);V.ring(v,5.2,{dauer:.62,farbe:'glut',staerke:1});V.ring(v,3.4,{dauer:.45,staerke:.9});V.knall(ort.x,v.y+1.2,ort.z,{gross:2.1,dauer:.80,art:0});V.knall(ort.x,v.y+1.2,ort.z,{gross:1.5,dauer:.34,art:1,hell:1.6});for(let j=0;j<10;j++){const a=j*.628+zf()*.3;V.knall(ort.x+Math.sin(a)*.6,v.y+.45,ort.z+Math.cos(a)*.6,{gross:.62+.3*zf(),dauer:.55+.2*zf(),art:0,vx:Math.sin(a)*15,vz:Math.cos(a)*15,vy:.4,wuchs:.4});}
  funken(ort.x,v.y+1.1,ort.z,34,{weit:8,hoch:5,gross:.045,leben:.8});splitt(ort.x,v.y+1,ort.z,18,6);V.flaeche(0,v,2.5,.95,{glut:1.5,farbe:'glut',schnell:16});L.narbe=1.8;k?.blitzen(1.6);};
 function weichen(){L.sprung=0;L.nr++;L.vor=0;const a=W.p.position;V.wolke(a,4,{hoch:.15,unten:.04,streu:.25,weg:.9,gross:.36,leben:.6,staerke:.5});return !!klang('rutschen',{laut:.8,tempo:.9});}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0)L.vor=0;
  for(let i=spaeter.length-1;i>=0;i--){const q=spaeter[i];if(q.nr!==u.attackSerial||u.reaction>0||W.dash>0)spaeter.splice(i,1);else if((q.t-=dt)<=0){spaeter.splice(i,1);q.fn();}}
  if(L.vor>0&&W.anim>0){const s=Math.min(L.vor,dt*3.4),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(W.wand(x+Math.sin(wk)*.3,z+Math.cos(wk)*.3)||!W.begehbar(x,z))L.vor=0;else{a.x=x;a.z=z;}}
  if(L.narbe>0&&(L.narbe-=dt,V.flaechen[0].q=Math.max(.05,L.narbe),L.narbe<=0))V.flaeche(0,null,V.flaechen[0].r,0,{glut:.05,farbe:'glut',schnell:2.4});
 }
 function bild(dt,k){
  const s=k.splitter,g=W.lauf,u=W.p.userData,tot=!W.lebendig;let n='Idle_Loop',x={blende:.20};if(L.sprung<9)L.sprung+=dt;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2.1};}else{L.tod=0;
   if(W.dash>0||L.sprung<.40||L.sprung<.56&&!g.walk&&W.anim<=0){n='Sprung';x={blende:.05,dauer:.58,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.36,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=NAME[u.attackClip]||u.attackClip;x={blende:.07,dauer:u.attackDuration,serie:u.attackSerial};}
   else if(g.walk)n=g.jog?'Jog_Fwd_Loop':'Walk_Loop';
   if(n==='Idle_Loop'&&/^(Hieb|Splitter)/.test(s.name)&&(L.halt+=dt)<.10){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;}
  if(!s.dauer(n))n='Idle_Loop';const vor=s.aktion?.time||0,geht=/Walk|Jog/.test(n);s.spiele(n,x);if(geht){const q=kl(g.speed/s.tempo(n),.45,1.6);L.lauf=L.lauf?L.lauf+(q-L.lauf)*(1-Math.exp(-dt*17)):q;s.aktion.setEffectiveTimeScale(L.lauf);}
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);
  if(W.aktiv&&g.walk&&W.dash<=0&&geht&&dt>0){const d=s.aktion.getClip().duration,a=vor/d,e=s.aktion.time/d;if([.02,.52].some(q=>e>=a?q>a&&q<=e:q>a||q<=e))W.schritt(n==='Jog_Fwd_Loop');}
  s.glut=Math.min(1,(W.schmiede||0)*.07);s.glutHell(tot?Math.max(.06,1-L.tod*.55):.90+.30*Math.min(1,W.mp/100)+(n==='Splitterzorn'&&(s.aktion?.time||0)<.95?1.1*(s.aktion.time):0));
  s.nach(dt,{luft:(W.innen?.25:.6)+Math.min(1,g.speed*.14)+(L.sprung<.4?1.1:0)});
  // Glut steigt aus der Brust, Funken fallen von der Klinge
  if(dt>0&&!tot&&(L.funke-=dt)<=0){L.funke=.075+zf()*.08;s.brust(o);const a=W.p.rotation.y;if(isFinite(o.x)&&o.distanceTo(W.p.position)<4){V.hauch(o.x+(zf()-.5)*.5-Math.sin(a)*.12,o.y+(zf()-.6)*.5,o.z+(zf()-.5)*.5-Math.cos(a)*.12,{vx:(zf()-.5)*.5,vy:.45+zf()*.7,vz:(zf()-.5)*.5,gross:.016+zf()*.014,leben:1+zf()*.7,art:1,farbe:'glut',staerke:.95,steigt:.35});
    if(zf()<.45){s.punkt(o,zf());V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*.3,vy:-.1,vz:(zf()-.5)*.3,gross:.016+zf()*.012,leben:.6,art:1,farbe:'glut',staerke:.9,steigt:-.9});}
    if((L.rauch-=1)<=0){L.rauch=4;s.brust(o);V.hauch(o.x-Math.sin(a)*.2,o.y-.1,o.z-Math.cos(a)*.2,{vy:.4,gross:.26,leben:1.3,steigt:.35,staerke:.20});}}}
  const c=W.anim>0&&/^Hieb/.test(n)?s.schlag(n):null,t=s.aktion?.time||0;V.spur(dt,0,s.klinge(0,'grund',paar),!!c&&t>c.ab&&t<c.bis&&halt===1,'glut');
 }
 return {bauen,leer,hieb,dornen,traf,aufschlag,schild,zorn,weichen,tick,bild,figur,L,GROESSE,funken,getroffen(){L.treffer++;L.vor=0;},probe(an){V.probe(an,W.p.position);},
  // für die Schmiede: die Klinge glüht mit
  glut(){const s=figur();if(!s)return null;const g=s.glutPaar82??={farbe:'warm',von:.1,knochen:[s.schwert],enden(i,z){return s.klinge(0,'grund',z);}};g.netz=s.netze.grund;g.sicht=1;return g;}};
}
