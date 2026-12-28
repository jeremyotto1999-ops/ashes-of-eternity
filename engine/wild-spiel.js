// Der Wildhüter im Spiel ab V. 0.9.60: Beil, zurückkehrendes Knochenwurfholz, Tiergeister als Kräfte und seine Verwandlung.
// Figur: engine/wildhueter.js · Geister: engine/tiergeist.js · Wirkungen: engine/wirkung.js · Werte: engine/balance.js WILD · W ist die Tür zum Hauptprogramm (tuer82).
// Muster für alle Gestalten ab dem zweiten Siegel: bauen, leer, angriff, spezial, weichen, getroffen, tick, bild, glut, probe, hud, nachfluss, gang, eile, treffer.
import {wildhueterBauen,GROESSE} from './wildhueter.js';
import {geisterBauen} from './tiergeist.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random,ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const REIHE=['wolf','baer','hirsch'],NAME={wolf:'Wolf',baer:'Bär',hirsch:'Hirsch'},FUNKE={wolf:'geist',baer:'glut',hirsch:'gold'};
export function wildSpiel(W,{T,V,J,HOEHE={},scene}){
 const L={art:'',i:0,ziel:null,folgt:0,vor:0,satz:9,land:false,nr:0,tod:0,halt:0,lauf:0,treffer:0,faenge:0,faengtBis:0,fang:9,fangNr:0,geist:'',rest:0,naechster:0,schweif:0,atem:0},spaeter=[],
  v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),r=new T.Vector3(),paar=[new T.Vector3(),new T.Vector3()],paar2=[new T.Vector3(),new T.Vector3()];let geister=null,laedt=null,flugNetz=null;
 // Das fliegende Wurfholz: phase hin/her, Bahn als Bogen von a über m nach b
 const H={da:false,phase:'',ort:new T.Vector3(),a:new T.Vector3(),m:new T.Vector3(),b:new T.Vector3(),t:0,lang:1,dreh:0,hat:new Set(),n:0,sprung:0,stufe:0,seite:1,ton:0,blick:0};
 const figur=()=>W.p.userData.knight?.wild||null,klang=(n,x)=>W.klang?.spiel(n,x),lebt=h=>W.lebt(h.g,h.e,h.stage),leben=h=>h.e?h.e.life:W.bhp;
 const brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g))));
 const mod={treffer:'wild'};
 async function bauen(laden,klon){
  const [s]=await Promise.all([wildhueterBauen(T,laden,{klon}),laedt??=geisterBauen(T,laden,{scene,V}).then(g=>geister=g).catch(e=>{laedt=null;throw e;}),V.knallLaden()]),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.spiele('Idle_Loop');s.mixer.update(.01);
  if(flugNetz)flugNetz.removeFromParent();flugNetz=s.flug;flugNetz.visible=false;scene.add(flugNetz);
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,wild:s,gestalt82:mod,held82:{bild}};
 }
 function leer(){Object.assign(L,{art:'',i:0,ziel:null,folgt:0,vor:0,satz:9,land:false,faenge:0,fang:9,geist:'',rest:0});spaeter.length=0;H.da=false;if(flugNetz)flugNetz.visible=false;const s=figur();if(s){s.werfen(false);s.farbe('ruhe');}geister?.leer();V.ruhe();}
 function clip(n,d){const u=W.p.userData;W.cd=W.anim=d;u.attackClip=n;u.attackDuration=u.attackTotal750=d;u.attackSerial=(u.attackSerial||0)+1;return d/(figur()?.dauer(n)||d);}
 const dann=(t,fn)=>spaeter.push({t,fn,nr:W.p.userData.attackSerial});
 const frei=()=>W.frei()&&!!figur(),flott=()=>(1+W.attrs[4]*.025)*(L.geist==='wolf'?J.wolf.flott:1),staerke=()=>L.geist==='baer'?J.baer.schaden:1,zuZiel=z=>{const a=W.p.position,b=z.g.position;return Math.atan2(b.x-a.x,b.z-a.z);};
 const boden=(x,z)=>{const y=W.boden(x,z),a=W.p.position.y;return Math.abs(y-a)<1.6?y:a;};
 function angriff(schwer){
  // Ist das Holz unterwegs, ruft Schwer es sofort heim, auch mitten in einem Hieb
  if(schwer&&H.da&&frei()){if(H.phase==='hin'){heim();klang('holz_ruf');}return;}
  if(!frei())return;if(W.cd>0){if(W.cd<=.34)W.puffer(schwer);return;}
  W.puffer(null);return schwer?wurf():hieb();
 }
 function treffen(h,n,{ort=null,richt=null,kraft=0,wucht=.05,ton='',farbe='gold'}={}){
  if(!lebt(h))return false;const vor=leben(h),st=h.stage,hs=W.hitstop,sh=W.shake;W.schlag(h,n*staerke());const weg=h.e?h.e.life<=0||h.e.dead760:W.stage!==st||W.bhp<=0;if(!weg&&leben(h)>=vor)return false;
  W.mp=Math.min(100,W.mp+kraft);W.hitstop=Math.max(hs,wucht);W.shake=Math.max(sh,.07);if(h.g.position.distanceTo(W.p.position)>W.hetzeAb)W.hetzen(h.e);
  if(ort)for(let j=6;j--;)V.hauch(ort.x,ort.y,ort.z,{vx:(richt?.x||0)*2.4+(zf()-.5)*4,vy:zf()*3,vz:(richt?.z||0)*2.4+(zf()-.5)*4,gross:j%2?.032:.045,leben:.5,art:j%2?1:2,farbe:j%2?L.geist?FUNKE[L.geist]:farbe:'gold',staerke:1,steigt:j%2?-2:6});
  if(ton)klang(ton,{ort:h.g.position});W.hud();return true;
 }
 // ---- Beil: von oben, Rückhand, dann ein Sprung, bei dem beide Waffen treffen und das Tier zubeißt ----
 function hieb(){
  const S=J.beil,i=L.art==='beil'&&W.kette>0?L.i%3:0;if(W.st<S.ausdauer[i])return;
  W.st-=S.ausdauer[i];W.stPause=.45;L.art='beil';L.i=i+1;W.kette=1.25;L.folgt=0;const z=W.ziel(4.6),n='Beil'+(i+1),f=clip(n,S.dauer[i]/flott()),t=figur().schlag(n);
  if(z)W.p.rotation.y=zuZiel(z);const d=z?Math.hypot(z.g.position.x-W.p.position.x,z.g.position.z-W.p.position.z):99;L.vor=z?kl(d-W.radius(z.g)-.95,0,[1.1,1,2.3][i]):[.28,.25,.9][i];W.schwer=i===2;
  W.klang?.treffen?.('wild_schwung',t.schlag*f,{tempo:[1,1.06,.86][i],laut:i===2?1.15:1})||W.sound('swing');if(i===2){klang('wild_satz',{laut:.7});if(!H.da)dann((t.schlag2-.12)*f,()=>klang('holz_wurf',{laut:.6,tempo:1.25}));}
  W.einschlag(t.schlag*f,()=>schlagen(i,z,f*(t.schlag2-t.schlag||0)));W.hud();
 }
 function flaeche(n,weit,ziele,{schwer=false,kraft=J.kraft.beil,ton,wucht}={}){let k=0;const a=W.p.position;for(const h of W.nahziele(weit,schwer)){if(W.friedlich(h.e)&&k)continue;const re=W.radius(h.g);w.set(h.g.position.x-a.x,0,h.g.position.z-a.z).normalize();v.set(h.g.position.x-w.x*re*.6,brust(h),h.g.position.z-w.z*re*.6);if(treffen(h,n*(k?J.beil.weitere:1),{ort:v,richt:w,kraft:k?1:kraft,wucht,ton:k?'':ton})){k++;if(schwer)W.taumeln(h.e);}if(k>=ziele)break;}return k;}
 function schlagen(i,z,zweit){
  if(!W.aktiv||!figur())return;const S=J.beil,a=W.p.position,wk=W.p.rotation.y,k=flaeche(S.schaden[i],i===2?S.weit+.3:S.weit,S.ziele[i],{schwer:i===2,ton:i===2?'wild_schwer':'wild_treffer',wucht:i===2?.12:.08});if(k)W.shake=Math.max(W.shake,i===2?.26:.15);
  if(i<2)return;const x=a.x+Math.sin(wk)*1.15,zz=a.z+Math.cos(wk)*1.15;v.set(x,boden(x,zz),zz);V.ring(v,1.8,{dauer:.42,staerke:.9});V.wolke(v,7,{hoch:.1,unten:.05,streu:.35,weg:2.1,gross:.42,leben:.75,staerke:.6});for(let j=9;j--;){const q=zf()*6.28;V.hauch(v.x,v.y+.05,v.z,{vx:Math.sin(q)*2.4,vz:Math.cos(q)*2.4,vy:2+zf()*2.4,gross:.035+zf()*.035,leben:.7,art:2,steigt:5,staerke:1});}W.shake=Math.max(W.shake,.14);if(!k)klang('wild_schwer',{laut:.5,tempo:.9});
  if(L.geist)beistand(z);
  // Das Knochenholz reißt gleich danach von unten hoch, wenn es in der Hand ist
  dann(zweit,()=>{if(!W.aktiv||H.da)return;const m=flaeche(S.zweit,S.weit+.2,3,{ton:'holz_treffer',wucht:.09});if(m){figur()?.blitzen(.6);W.shake=Math.max(W.shake,.18);}});
 }
 // ---- Knochenwurfholz: im Bogen hin, durch alle hindurch, im anderen Bogen zurück in die Hand ----
 function wurf(){
  const S=J.holz;if(W.st<S.ausdauer)return;W.st-=S.ausdauer;W.stPause=.45;L.art='holz';L.i=0;const z=W.ziel(S.weit),f=clip('Wurf',S.dauer/flott()),t=figur().schlag('Wurf').los*f;L.ziel=z;L.folgt=t;W.schwer=false;
  if(z)W.p.rotation.y=zuZiel(z);W.klang?.treffen?.('holz_wurf',t,{tempo:1+.06*L.faenge})||W.sound('swing');W.einschlag(t,()=>los(L.ziel));W.hud();
 }
 function los(z){
  const s=figur();if(!s||!W.aktiv||!flugNetz)return;const S=J.holz,a=W.p.position;s.hand(H.ort);if(!isFinite(H.ort.x)||H.ort.distanceTo(a)>2.6)H.ort.set(a.x,a.y+1.25,a.z);s.werfen(true);L.faengtBis>0||(L.faenge=0);
  Object.assign(H,{da:true,phase:'hin',stufe:L.faenge,sprung:L.geist==='wolf'?J.wolf.sprung:0,seite:1,ton:0,n:0});H.hat.clear();flugNetz.visible=true;if(z&&!lebt(z))z=null;richten(z);s.blitzen(.5+.25*H.stufe);
  for(let j=7;j--;)V.hauch(H.ort.x,H.ort.y,H.ort.z,{vx:Math.sin(H.blick)*(2+zf()*3)+(zf()-.5)*2,vy:zf()*1.4,vz:Math.cos(H.blick)*(2+zf()*3)+(zf()-.5)*2,gross:.03,leben:.5,art:1,farbe:L.geist?FUNKE[L.geist]:'gold',staerke:1,steigt:-1});
 }
 // Neuer Bogen zum Ziel: ein Stück darüber hinaus, seitlich ausgestellt
 function richten(z){const S=J.holz,a=W.p.position;H.z=z;H.a.copy(H.ort);H.blick=z?Math.atan2(z.g.position.x-H.ort.x,z.g.position.z-H.ort.z):W.p.rotation.y;const d=z?Math.min(S.weit+1,Math.hypot(z.g.position.x-H.ort.x,z.g.position.z-H.ort.z)+1.3):S.weit*.82;
  H.b.set(H.ort.x+Math.sin(H.blick)*d,z?brust(z):a.y+1.15,H.ort.z+Math.cos(H.blick)*d);bogen(d*.20);}
 function bogen(aus){H.m.lerpVectors(H.a,H.b,.5);H.m.x+=Math.cos(H.blick)*aus*H.seite;H.m.z-=Math.sin(H.blick)*aus*H.seite;H.lang=Math.max(.6,H.a.distanceTo(H.b)*1.06);H.t=0;}
 function heim(){H.phase='her';H.a.copy(H.ort);H.hat.clear();H.n=0;const a=W.p.position;H.blick=Math.atan2(a.x-H.ort.x,a.z-H.ort.z);H.b.set(a.x,a.y+1.3,a.z);bogen(H.a.distanceTo(H.b)*.26);}
 function fliegen(dt){
  if(!H.da)return;const S=J.holz,s=figur();if(!s){H.da=false;return;}const her=H.phase==='her';if(her){s.hand(o);if(!isFinite(o.x)||o.distanceTo(W.p.position)>2.6)o.copy(W.p.position).setY(W.p.position.y+1.25);H.b.copy(o);}
  H.t+=(her?S.heim*(1+.25*H.t):S.tempo*(1.12-.34*H.t))*dt/H.lang;const t=Math.min(1,H.t),k=1-t;o.copy(H.ort);H.ort.set(H.a.x*k*k+2*H.m.x*k*t+H.b.x*t*t,H.a.y*k*k+2*H.m.y*k*t+H.b.y*t*t,H.a.z*k*k+2*H.m.z*k*t+H.b.z*t*t);
  const by=W.boden(H.ort.x,H.ort.z)+.45;if(H.ort.y<by)H.ort.y=by;H.dreh+=dt*(her?31:27);
  // Fauchen im Takt der Drehung
  if((H.ton-=dt)<=0){H.ton=.19;klang('holz_flug',{ort:H.ort,tempo:(her?1.12:1)*(.96+zf()*.08)});}
  if(!her&&W.wand(H.ort.x,H.ort.z)){H.ort.copy(o);klang('holz_wand',{ort:H.ort});for(let j=8;j--;)V.hauch(H.ort.x,H.ort.y,H.ort.z,{vx:(zf()-.5)*5,vy:zf()*3,vz:(zf()-.5)*5,gross:.035,leben:.5,art:j%2?1:2,farbe:'gold',staerke:1,steigt:j%2?-2:5});return heim();}
  r.subVectors(H.ort,o).normalize();for(const h of W.feinde(99,H.ort,4)){const g=h.g.position,re=W.radius(h.g);if(H.hat.has(h.g)||Math.hypot(g.x-H.ort.x,g.z-H.ort.z)>re+S.umkreis||H.ort.y<g.y-.2||H.ort.y>brust(h)+1.4)continue;H.hat.add(h.g);
   v.set(g.x-r.x*re*.5,brust(h),g.z-r.z*re*.5);const n=(her?S.her:S.hin)*(1+S.fang*H.stufe)*(H.n?S.weitere:1);
   if(treffen(h,n,{ort:v,richt:r,kraft:J.kraft.holz,wucht:.045,ton:'holz_treffer'})){H.n++;V.strahl(w.set(v.x-r.z*.6,v.y+.25,v.z+r.x*.6),o.set(v.x+r.z*.6,v.y-.25,v.z-r.x*.6),{breit:.09,dauer:.16,farbe:'gold'});
    // Der Wolf lässt es weiterspringen
    if(!her&&H.sprung>0){const x=W.feinde(99,H.ort,J.wolf.weit).find(q=>!H.hat.has(q.g)&&lebt(q)&&W.sicht(H.ort.x,H.ort.z,q.g.position.x,q.g.position.z));if(x){H.sprung--;H.seite*=-1;richten(x);klang('holz_ruf',{laut:.5,tempo:1.3});return;}}}}
  if(t>=1){if(!her)return heim();fangen();}
 }
 function fangen(){
  const s=figur(),S=J.holz;H.da=false;flugNetz.visible=false;s.werfen(false);L.faenge=Math.min(S.stufen,H.stufe+1);L.faengtBis=S.haelt;L.fang=0;L.fangNr++;W.mp=Math.min(100,W.mp+J.kraft.fang);s.blitzen(.5+.35*L.faenge);klang('holz_fang',{tempo:.94+.07*L.faenge});W.hud();
  s.hand(o);if(isFinite(o.x))for(let j=4+3*L.faenge;j--;)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*3,vy:zf()*2,vz:(zf()-.5)*3,gross:.028,leben:.45,art:1,farbe:L.geist?FUNKE[L.geist]:'gold',staerke:1,steigt:.5});
 }
 function flugBild(dt){
  if(!H.da||!flugNetz){V.spur(dt,1,paar2,false,'gold');return;}
  // Flach liegend, leicht in die Kurve geneigt
  flugNetz.position.copy(H.ort);flugNetz.rotation.set(0,0,0);flugNetz.rotateOnWorldAxis(w.set(0,0,1),Math.PI/2);flugNetz.rotateOnWorldAxis(w.set(0,1,0),-H.dreh);flugNetz.rotateOnWorldAxis(w.set(Math.sin(H.blick),0,Math.cos(H.blick)),.30*H.seite*(H.phase==='her'?-1:1));flugNetz.scale.setScalar(GROESSE*1.22);flugNetz.updateMatrixWorld();
  paar2[0].copy(H.ort);paar2[1].set(0,.36,.30).applyMatrix4(flugNetz.matrixWorld);V.spur(dt,1,paar2,true,L.geist?FUNKE[L.geist]:'gold');
  if((L.schweif-=dt)<=0){L.schweif=.024;V.hauch(H.ort.x,H.ort.y,H.ort.z,{vx:(zf()-.5)*.8,vy:.1,vz:(zf()-.5)*.8,gross:.20,leben:.5,steigt:.2,staerke:.36});V.hauch(H.ort.x+(zf()-.5)*.5,H.ort.y,H.ort.z+(zf()-.5)*.5,{vx:(zf()-.5)*1.4,vy:(zf()-.3)*1.2,vz:(zf()-.5)*1.4,gross:.024+.006*H.stufe,leben:.5,art:1,farbe:L.geist?FUNKE[L.geist]:'gold',staerke:1,steigt:-.4});}
 }
 // ---- Tiergeister: sie kommen für einen Augenblick, schlagen zu und fahren in ihn. Kein Begleiter bleibt im Feld ----
 const naechster=()=>REIHE[L.naechster%3],inIhn=z=>{const s=figur();if(s)s.brust(z);else z.copy(W.p.position).setY(W.p.position.y+1.2);return z;};
 function stoss(ort,umkreis,n,{farbe='glut',ton='',taumelt=true,kraft=J.kraft.geist}={}){let k=0;for(const h of W.feinde(99,ort,umkreis+1.4)){const g=h.g.position,re=W.radius(h.g);if(Math.hypot(g.x-ort.x,g.z-ort.z)>umkreis+re*.6||Math.abs(g.y-ort.y)>1.9)continue;w.set(g.x-ort.x,0,g.z-ort.z).normalize();o.set(g.x-w.x*re*.5,brust(h),g.z-w.z*re*.5);if(treffen(h,n,{ort:o,richt:w,kraft,wucht:.07,farbe})){k++;if(taumelt)W.taumeln(h.e);}}if(ton)klang(ton,{ort});return k;}
 const vorn=(z,d,wk=W.p.rotation.y,seite=0)=>{const a=W.p.position;z.set(a.x+Math.sin(wk)*d+Math.cos(wk)*seite,a.y,a.z+Math.cos(wk)*d-Math.sin(wk)*seite);z.y=boden(z.x,z.z);return z;};
 function aufprall(q,gross,farbe){V.ring(q,gross,{dauer:.48,farbe,staerke:1});V.ring(q,gross*.7,{dauer:.36,staerke:.9});V.wolke(q,10,{hoch:.15,unten:.05,streu:.6,weg:2.8,gross:.55,leben:.9,staerke:.65});for(let j=14;j--;){const a=zf()*6.28,d=2+zf()*3;V.hauch(q.x,q.y+.08,q.z,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:2+zf()*3,gross:.04+zf()*.04,leben:.7,art:j%2?1:2,farbe:j%2?farbe:'staub',staerke:1,steigt:j%2?-2:5});}}
 function spezial(){
  const S=J.geist;if(!frei()||W.cd>.15||W.pause>0||!geister)return;if(W.mp<S.kraft)return W.sagen('Die Geister brauchen '+S.kraft+' Wildkraft');
  W.puffer(null);L.art='geist';L.i=0;L.folgt=0;const art=naechster(),f=clip('Ruf',S.ruf/(1+W.attrs[4]*.025)),t=figur().schlag('Ruf'),z=W.ziel(6);if(z)W.p.rotation.y=zuZiel(z);W.schwer=true;W.pause=S.pause;
  dann(t.kommt*f*.5,()=>{W.mp=Math.max(0,W.mp-S.kraft);erscheine(art);figur()?.farbe(art);W.hud();});
  W.einschlag(t.ein*f,()=>{if(!W.aktiv)return;L.geist=art;L.rest=S.dauer;L.naechster=(REIHE.indexOf(art)+1)%3;const s=figur();s?.blitzen(1.5);klang('geist_ein');inIhn(o);for(let j=18;j--;){const q=zf()*6.28;V.hauch(o.x,o.y+(zf()-.5)*.8,o.z,{vx:Math.sin(q)*3,vz:Math.cos(q)*3,vy:(zf()-.2)*3,gross:.03+zf()*.03,leben:.7,art:1,farbe:FUNKE[art],staerke:1,steigt:.6});}v.copy(W.p.position);V.ring(v,2.1,{dauer:.5,farbe:FUNKE[art],staerke:.9});W.shake=Math.max(W.shake,.16);W.hud();});W.hud();
 }
 function erscheine(art){
  const wk=W.p.rotation.y;klang(art+'_ruf');
  if(art==='wolf'){const q=vorn(new T.Vector3(),.05,wk,-1.45);geister.ruf('wolf','heul',{ort:q,blick:wk+.25,dauer:1.25,ab:.35,tempo:1.25,kommt:.22,geht:.46,sog:inIhn,schnell:.3});}
  else if(art==='baer'){const q=vorn(new T.Vector3(),-.55,wk,-1.85);geister.ruf('baer','pranke',{ort:q,blick:wk+.50,dauer:1.22,ab:.22,tempo:1.05,kommt:.20,geht:.40,sog:inIhn,schnell:.4,ereignisse:[[.50,()=>{const p=vorn(new T.Vector3(),1.4,wk,-.45);aufprall(p,3.3,'glut');W.shake=Math.max(W.shake,.36);stoss(p,J.baer.umkreis,J.ankunft.baer,{ton:'baer_schlag'});}]]});}
  else{const a=vorn(new T.Vector3(),-3.4,wk,-1.35),hat=new Set();geister.ruf('hirsch','stoss',{blick:wk,dauer:1.16,tempo:1.15,kommt:.20,geht:.42,schnell:1,ereignisse:[[.72,g=>zurueck(g.ort,'hirsch')]],bahn:(f,t,g)=>{const d=8.2*Math.min(1,t/.80);g.ort.set(a.x+Math.sin(wk)*d,0,a.z+Math.cos(wk)*d);g.ort.y=boden(g.ort.x,g.ort.z);if(t>.1&&t<.84&&W.aktiv)rammen(g.ort,wk,hat,J.ankunft.hirsch);}});}
 }
 // Seine Glut fliegt zu ihm zurück, wenn ein Tier weit draußen verweht
 function zurueck(von,art){inIhn(o);for(let j=26;j--;){const x=von.x+(zf()-.5)*1.6,y=von.y+.5+zf()*1.4,z=von.z+(zf()-.5)*1.6,t=.55+zf()*.35;/* die Bremse der Teilchen ausgleichen */const k=2.6/(1-Math.exp(-2.6*t));V.hauch(x,y,z,{vx:(o.x-x)*k,vy:(o.y-y)*k,vz:(o.z-z)*k,gross:.035+zf()*.03,leben:t*1.08,art:1,farbe:FUNKE[art],staerke:1,steigt:0});}}
 // Geweih voraus: jeder in der Bahn wird einmal getroffen
 function rammen(ort,wk,hat,n){let k=0;o.set(ort.x+Math.sin(wk)*1.1,ort.y,ort.z+Math.cos(wk)*1.1);for(const h of W.feinde(99,o,2.6)){const g=h.g.position;if(hat.has(h.g)||Math.hypot(g.x-o.x,g.z-o.z)>W.radius(h.g)+1.0||Math.abs(g.y-o.y)>1.9)continue;hat.add(h.g);w.set(Math.sin(wk),0,Math.cos(wk));v.set(g.x-w.x*.3,brust(h),g.z-w.z*.3);if(treffen(h,n,{ort:v,richt:w,wucht:.06,farbe:'gold'})){k++;W.taumeln(h.e);klang('hirsch_stoss',{ort:h.g.position});}}return k;}
 // Beim dritten Hieb hilft das Tier, das gerade in ihm steckt
 function beistand(z){
  const art=L.geist,wk=W.p.rotation.y;if(!geister||geister.laeuft(art))return;
  if(art==='wolf'){const a=vorn(new T.Vector3(),-.3,wk,-.95),p=z&&lebt(z)?z.g.position.clone():vorn(new T.Vector3(),2.6,wk),q=Math.atan2(p.x-a.x,p.z-a.z),d=Math.max(.8,Math.hypot(p.x-a.x,p.z-a.z)-.35);klang('wolf_biss');geister.ruf('wolf','satz',{blick:q,dauer:.80,ab:.10,tempo:1.1,kommt:.10,geht:.30,schnell:1,bahn:(f,t,g)=>{const e=ss(0,.46,t)*d;g.ort.set(a.x+Math.sin(q)*e,0,a.z+Math.cos(q)*e);g.ort.y=boden(g.ort.x,g.ort.z)-.12;},ereignisse:[[.36,g=>{stoss(p,.9,J.wolf.schaden,{farbe:'geist',ton:'wolf_treffer'});geister.blitz('wolf',1);}]]});}
  else if(art==='baer'){const a=vorn(new T.Vector3(),-.45,wk,-1.75);geister.ruf('baer','pranke',{ort:a,blick:wk+.50,gross:.92,dauer:.86,ab:.42,tempo:1.35,kommt:.10,geht:.34,schnell:.5,ereignisse:[[.24,()=>{const p=vorn(new T.Vector3(),1.5,wk,-.3);aufprall(p,2.7,'glut');W.shake=Math.max(W.shake,.28);stoss(p,J.baer.umkreis*.85,J.baer.pranke,{ton:'baer_schlag'});}]]});}
  else{const a=vorn(new T.Vector3(),-1.4,wk,-1.15),hat=new Set();klang('hirsch_ruf',{laut:.5,tempo:1.15});let labt=false;geister.ruf('hirsch','stoss',{blick:wk,dauer:.80,ab:.22,tempo:1.3,kommt:.10,geht:.34,schnell:1,gross:.92,bahn:(f,t,g)=>{const d=J.hirsch.lang*ss(0,.55,t);g.ort.set(a.x+Math.sin(wk)*d,0,a.z+Math.cos(wk)*d);g.ort.y=boden(g.ort.x,g.ort.z);if(t<.55&&W.aktiv&&rammen(g.ort,wk,hat,J.hirsch.stoss)&&!labt){labt=true;W.heilen(J.hirsch.labt);W.hud();}}});}
 }
 // ---- Ausweichen: ein flacher Satz wie ein Tier. Kein Geschoss, nur Leder, Fell und Pranken ----
 function weichen(){L.satz=0;L.land=true;L.nr++;L.vor=L.folgt=0;const a=W.p.position;V.wolke(a,5,{hoch:.15,unten:.04,streu:.25,weg:1.4,gross:.38,leben:.6,staerke:.55});return !!klang('wild_satz');}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0)L.vor=L.folgt=0;
  for(let i=spaeter.length-1;i>=0;i--){const q=spaeter[i];if(q.nr!==u.attackSerial||u.reaction>0||W.dash>0)spaeter.splice(i,1);else if((q.t-=dt)<=0){spaeter.splice(i,1);q.fn();}}
  if(L.folgt>0){L.folgt-=dt;if(L.ziel&&lebt(L.ziel)){const d=drall(zuZiel(L.ziel),W.p.rotation.y);W.p.rotation.y+=d*(1-Math.exp(-dt*18));}}
  if(L.vor>0){const s=Math.min(L.vor,dt*8),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(!W.wand(x,z)&&W.begehbar(x,z)){a.x=x;a.z=z;}else L.vor=0;}
  if(L.faengtBis>0&&!H.da&&(L.faengtBis-=dt)<=0)L.faenge=0;
  if(L.geist){L.rest-=dt;if(L.geist==='hirsch'){if(!W.voll)W.heilen(J.hirsch.heilt*dt);W.st=Math.min(100,W.st+J.hirsch.atem*dt);}if(L.rest<=0)verlassen();}
  fliegen(dt);geister?.tick(dt);
 }
 function verlassen(){const s=figur(),art=L.geist;L.geist='';L.rest=0;s?.farbe('ruhe');klang('geist_aus');inIhn(o);for(let j=12;j--;)V.hauch(o.x+(zf()-.5)*.5,o.y+(zf()-.5)*1.1,o.z+(zf()-.5)*.5,{vx:(zf()-.5),vy:.8+zf()*1.4,vz:(zf()-.5),gross:j%3?.026:.30,leben:1.1,art:j%3?1:0,farbe:j%3?FUNKE[art]:'staub',staerke:j%3?1:.4,steigt:.6});}
 function bild(dt,k){
  const s=k.wild,g=W.lauf,u=W.p.userData,tot=!W.lebendig;let n='Idle_Loop',x={blende:.17};if(L.satz<9)L.satz+=dt;L.fang+=dt;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2};}else{L.tod=0;
   if(W.dash>0||L.satz<.40||L.satz<.56&&!g.walk&&W.anim<=0){n='Satz';x={blende:.045,dauer:.58,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.36,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=u.attackClip;x={blende:.06,dauer:u.attackDuration,serie:u.attackSerial};}
   else if(g.walk)n=g.jog?'Jog_Fwd_Loop':'Walk_Loop';
   else if(L.fang<.40){n='Fang';x={blende:.05,dauer:.44,serie:L.fangNr};}
   if(n==='Idle_Loop'&&/^(Beil|Wurf|Ruf)/.test(s.name)&&(L.halt+=dt)<.10){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;}
  if(!s.dauer(n))n='Idle_Loop';const vor=s.aktion?.time||0,geht=/Walk|Jog/.test(n);s.spiele(n,x);if(geht){const q=kl(g.speed/s.tempo(n),.45,1.6);L.lauf=L.lauf?L.lauf+(q-L.lauf)*(1-Math.exp(-dt*17)):q;s.aktion.setEffectiveTimeScale(L.lauf);}
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);
  if(W.aktiv&&g.walk&&W.dash<=0&&geht&&dt>0){const d=s.aktion.getClip().duration,a=vor/d,e=s.aktion.time/d;if([.02,.52].some(q=>e>=a?q>a&&q<=e:q>a||q<=e))W.schritt(n==='Jog_Fwd_Loop');}
  if(L.land&&L.satz>.30){L.land=false;const a=W.p.position;V.wolke(a,5,{hoch:.08,unten:.03,streu:.3,weg:1.7,gross:.36,leben:.6,staerke:.55});}
  s.glut=Math.min(1,(W.schmiede||0)*.07);s.hell(.75+.12*(H.da?0:L.faenge)+(L.geist?.35:0));s.nach(dt,{luft:(W.innen?.25:.6)+Math.min(1,g.speed*.14)+(L.satz<.4?1.3:0)+(n==='Ruf'?.8:0)});
  // Solange ein Geist in ihm steckt, zieht seine Asche um ihn; kurz vor dem Ende flackert sie
  if(L.geist&&dt>0&&!tot&&(L.rest>2.5||Math.sin(L.rest*14)>-.2)&&(L.atem-=dt)<=0){L.atem=.05;const a=W.p.position,q=s.uhr*2.6+zf()*1.2,rr=.42+zf()*.18;V.hauch(a.x+Math.sin(q)*rr,a.y+.25+zf()*1.5,a.z+Math.cos(q)*rr,{vx:Math.cos(q)*1.1-g.x*.4,vz:-Math.sin(q)*1.1-g.z*.4,vy:.5+zf()*.6,gross:zf()<.25?.20:.022+zf()*.016,leben:.8,art:zf()<.25?0:1,farbe:FUNKE[L.geist],staerke:.8,steigt:.4});}
  const c=W.anim>0&&/^Beil/.test(n)?s.schlag(n):null,t=s.aktion?.time||0;V.spur(dt,0,s.klinge(0,'grund',paar),!!c&&t>c.ab&&t<c.schlag+.08&&halt===1,L.geist?FUNKE[L.geist]:W.schmiede>=6?'glut':'stahl');
  if(H.da)flugBild(dt);else V.spur(dt,1,s.klinge(1,'grund',paar2),!!c&&c.ab2&&t>c.ab2&&t<c.schlag2+.08&&halt===1,L.geist?FUNKE[L.geist]:'gold');
 }
 // ---- Verwandlung: drei Tiere kreisen um den Knienden, fahren in ihn, er steht auf und heult mit ihnen ----
 function szene({neu,tempo,q}){
  const kreis=(art,clip,ab,wk0)=>[ab,()=>geister.ruf(art,clip,{rund:true,dauer:(1.50-ab),kommt:.18,geht:.34,schnell:1,gross:art==='baer'?.86:.9,tempo:1.15*tempo,sog:z=>z.copy(q()).setY(q().y+.75),bahn:(f,t,g)=>{const e=ss(0,1,f),r=2.9-1.35*e,w1=wk0+t*3.5;g.ort.copy(q());g.ort.x+=Math.sin(w1)*r;g.ort.z+=Math.cos(w1)*r;g.blick=w1+Math.PI/2+.28*e;g.neig=0;}})];
  const hinter=(art,clip,o1)=>{const p=q(),wk=W.p.rotation.y;return geister.ruf(art,clip,{...o1,sog:null,ort:new T.Vector3(p.x+Math.sin(wk)*o1.d+Math.cos(wk)*o1.s,p.y,p.z+Math.cos(wk)*o1.d-Math.sin(wk)*o1.s),blick:wk+(o1.w||0)});};
  return {dauer:4.0,bruch:1.46,farbe:{licht:0xe0b070,wirkung:'gold'},
   schritte:[kreis('wolf','lauf',.10,0),kreis('hirsch','lauf',.24,2.1),kreis('baer','lauf',.38,4.2),
    [1.46,()=>{const p=q();neu.blitzen(1.6);V.knall(p.x,p.y+.45,p.z,{gross:1.15,dauer:.6,art:0,farbe:'gold',hell:.7});for(let j=24;j--;){const a=zf()*6.28;V.hauch(p.x,p.y+.8+zf(),p.z,{vx:Math.sin(a)*(2+zf()*4),vz:Math.cos(a)*(2+zf()*4),vy:zf()*4,gross:.03+zf()*.03,leben:1.1,art:1,farbe:['gold','geist','glut'][j%3],staerke:1,steigt:-.8});}}],
    [1.66,()=>{hinter('wolf','heul',{d:.65,s:-1.45,w:.3,gross:.9,dauer:2.1,ab:.45,tempo:.9*tempo,kommt:.35,geht:.55,schnell:.3});neu.farbe('wolf');}],
    [1.78,()=>{W.shake=Math.max(W.shake,.14);}],
    [1.80,()=>hinter('hirsch','lauf',{d:-.55,s:1.95,w:-.35,gross:.82,rund:true,dauer:1.95,tempo:.45*tempo,kommt:.4,geht:.6,schnell:.4})],
    [1.94,()=>{hinter('baer','pranke',{d:-.75,s:-2.15,w:.32,gross:.76,dauer:1.9,ab:.26,tempo:.13*tempo,kommt:.45,geht:.6,schnell:.3});neu.farbe('baer');}],
    [2.4,()=>neu.farbe('hirsch')],[2.95,()=>{neu.farbe('ruhe');neu.blitzen(.9);v.copy(q());V.ring(v,2.6,{dauer:.6,farbe:'gold',staerke:.9});}]],
   bild(dt){geister.tick(dt*tempo);}};
 }
 return Object.assign(mod,{bauen,leer,angriff,spezial,weichen,tick,bild,figur,L,H,GROESSE,szene,szeneEnde(){geister?.leer();},geister:()=>geister,klaenge(){W.klang?.wild?.();},
  getroffen(){L.treffer++;return L.geist==='baer'?J.baer.haut:1;},gang:()=>.25,eile:()=>L.geist==='wolf'?J.wolf.eile:1,nachfluss:()=>L.geist?0:J.kraft.nachfluss,
  hud:{klasse:'wild83',get tasten(){return ['Beil',H.da?'Heimruf':'Wurfholz',NAME[naechster()]];},reserve:()=>L.geist?NAME[L.geist]+' · '+Math.ceil(L.rest)+' s':'Wildkraft · '+Math.floor(W.mp),bereit:()=>W.mp>=J.geist.kraft},
  probe(an){V.probe(an,W.p.position);geister?.probe(an,W.p.position);if(flugNetz){flugNetz.visible=an;flugNetz.position.copy(W.p.position);flugNetz.position.y-=25;}},
  // für die Schmiede: der Stahl des Beils glüht von der Schneide her
  glut(){const s=figur();if(!s)return null;const g=s.glutPaar82??={farbe:'warm',von:.1,knochen:[s.beil],enden(i,z){return s.klinge(0,'grund',z);}};g.netz=s.netze.grund;g.sicht=1;return g;}});
}
