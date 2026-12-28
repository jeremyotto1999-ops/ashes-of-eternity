// Der Wildhüter im Spiel ab V. 0.9.60: Beil, zurückkehrendes Knochenwurfholz, Tiergeister als Kräfte und seine Verwandlung.
// Figur: engine/wildhueter.js · Geister: engine/tiergeist.js · Wirkungen: engine/wirkung.js · Werte: engine/balance.js WILD · W ist die Tür zum Hauptprogramm (tuer82).
// Muster für alle Gestalten ab dem zweiten Siegel: bauen, leer, angriff, spezial, weichen, getroffen, tick, bild, glut, probe, hud, nachfluss, gang, eile, treffer.
import {wildhueterBauen,GROESSE} from './wildhueter.js';
import {geisterBauen} from './tiergeist.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random,ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const REIHE=['wolf','baer','hirsch'],FUNKE={wolf:'geist',baer:'glut',hirsch:'gold'};
export function wildSpiel(W,{T,V,J,HOEHE={},scene}){
 const L={art:'',i:0,ziel:null,folgt:0,vor:0,satz:9,land:false,nr:0,tod:0,halt:0,lauf:0,treffer:0,faenge:0,faengtBis:0,fang:9,fangNr:0,rest:0,hilfe:0,dran:0,schweif:0,atem:0,ruft:0,zoom:0},spaeter=[],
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
 function leer(rast=false){zoomEnde();Object.assign(L,{art:'',i:0,ziel:null,folgt:0,vor:0,satz:9,land:false,faenge:0,fang:9,ruft:0},rast?{}:{rest:0,hilfe:0});spaeter.length=0;H.da=false;if(flugNetz)flugNetz.visible=false;const s=figur();if(s){s.werfen(false);if(!L.rest)s.farbe('ruhe');}geister?.leer();V.ruhe();anzeigen();}
 function clip(n,d){const u=W.p.userData;W.cd=W.anim=d;u.attackClip=n;u.attackDuration=u.attackTotal750=d;u.attackSerial=(u.attackSerial||0)+1;return d/(figur()?.dauer(n)||d);}
 const dann=(t,fn)=>spaeter.push({t,fn,nr:W.p.userData.attackSerial});
 const frei=()=>W.frei()&&!!figur(),flott=()=>(1+W.attrs[4]*.025)*(L.rest>0?J.wolf.flott:1),staerke=()=>L.rest>0?J.baer.schaden:1,funke=(j=0)=>L.rest>0?FUNKE[REIHE[(j+L.dran)%3]]:'gold',zuZiel=z=>{const a=W.p.position,b=z.g.position;return Math.atan2(b.x-a.x,b.z-a.z);};
 const boden=(x,z)=>{const y=W.boden(x,z),a=W.p.position.y;return Math.abs(y-a)<1.6?y:a;};
 function angriff(schwer){
  // Ist das Holz unterwegs, ruft Schwer es sofort heim, auch mitten in einem Hieb
  if(schwer&&H.da&&frei()){if(H.phase==='hin'){heim();klang('holz_ruf');}return;}
  if(!frei())return;if(W.cd>0){if(W.cd<=.34)W.puffer(schwer);return;}
  W.puffer(null);return schwer?wurf():hieb();
 }
 function treffen(h,n,{ort=null,richt=null,kraft=0,wucht=.05,ton='',farbe='',geist=false}={}){
  if(!lebt(h))return false;const vor=leben(h),st=h.stage,hs=W.hitstop,sh=W.shake;W.schlag(h,n*staerke());const weg=h.e?h.e.life<=0||h.e.dead760:W.stage!==st||W.bhp<=0;if(!weg&&leben(h)>=vor)return false;
  W.mp=Math.min(100,W.mp+kraft);W.hitstop=Math.max(hs,wucht);W.shake=Math.max(sh,.07);if(h.g.position.distanceTo(W.p.position)>W.hetzeAb)W.hetzen(h.e);
  if(ort)for(let j=6;j--;)V.hauch(ort.x,ort.y,ort.z,{vx:(richt?.x||0)*2.4+(zf()-.5)*4,vy:zf()*3,vz:(richt?.z||0)*2.4+(zf()-.5)*4,gross:j%2?.032:.045,leben:.5,art:j%2?1:2,farbe:j%2?farbe||funke(j>>1):'gold',staerke:1,steigt:j%2?-2:6});
  if(ton)klang(ton,{ort:h.g.position});if(!geist&&L.rest>0&&L.hilfe<=0&&!L.ruft)beistand(h);W.hud();return true;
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
  if(L.rest>0&&L.hilfe<J.hilfe.pause*.55)beistand(z);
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
  Object.assign(H,{da:true,phase:'hin',stufe:L.faenge,sprung:L.rest>0?J.wolf.sprung:0,seite:1,ton:0,n:0});H.hat.clear();flugNetz.visible=true;if(z&&!lebt(z))z=null;richten(z);s.blitzen(.5+.25*H.stufe);
  for(let j=7;j--;)V.hauch(H.ort.x,H.ort.y,H.ort.z,{vx:Math.sin(H.blick)*(2+zf()*3)+(zf()-.5)*2,vy:zf()*1.4,vz:Math.cos(H.blick)*(2+zf()*3)+(zf()-.5)*2,gross:.03,leben:.5,art:1,farbe:funke(j),staerke:1,steigt:-1});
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
  s.hand(o);if(isFinite(o.x))for(let j=4+3*L.faenge;j--;)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*3,vy:zf()*2,vz:(zf()-.5)*3,gross:.028,leben:.45,art:1,farbe:funke(j),staerke:1,steigt:.5});
 }
 function flugBild(dt){
  if(!H.da||!flugNetz){V.spur(dt,1,paar2,false,'gold');return;}
  // Flach liegend, leicht in die Kurve geneigt
  flugNetz.position.copy(H.ort);flugNetz.rotation.set(0,0,0);flugNetz.rotateOnWorldAxis(w.set(0,0,1),Math.PI/2);flugNetz.rotateOnWorldAxis(w.set(0,1,0),-H.dreh);flugNetz.rotateOnWorldAxis(w.set(Math.sin(H.blick),0,Math.cos(H.blick)),.30*H.seite*(H.phase==='her'?-1:1));flugNetz.scale.setScalar(GROESSE*1.22);flugNetz.updateMatrixWorld();
  paar2[0].copy(H.ort);paar2[1].set(0,.36,.30).applyMatrix4(flugNetz.matrixWorld);V.spur(dt,1,paar2,true,'gold');
  if((L.schweif-=dt)<=0){L.schweif=.024;V.hauch(H.ort.x,H.ort.y,H.ort.z,{vx:(zf()-.5)*.8,vy:.1,vz:(zf()-.5)*.8,gross:.20,leben:.5,steigt:.2,staerke:.36});V.hauch(H.ort.x+(zf()-.5)*.5,H.ort.y,H.ort.z+(zf()-.5)*.5,{vx:(zf()-.5)*1.4,vy:(zf()-.3)*1.2,vz:(zf()-.5)*1.4,gross:.024+.006*H.stufe,leben:.5,art:1,farbe:funke(zf()*3|0),staerke:1,steigt:-.4});}
 }
 // ---- Tiergeister: sie kommen für einen Augenblick, schlagen zu und fahren in ihn. Kein Begleiter bleibt im Feld ----
 const inIhn=z=>{const s=figur();if(s)s.brust(z);else z.copy(W.p.position).setY(W.p.position.y+1.2);return z;};
 function stoss(ort,umkreis,n,{farbe='glut',ton='',taumelt=true,kraft=0}={}){let k=0;for(const h of W.feinde(99,ort,umkreis+1.4)){const g=h.g.position,re=W.radius(h.g);if(Math.hypot(g.x-ort.x,g.z-ort.z)>umkreis+re*.6||Math.abs(g.y-ort.y)>1.9)continue;w.set(g.x-ort.x,0,g.z-ort.z).normalize();o.set(g.x-w.x*re*.5,brust(h),g.z-w.z*re*.5);if(treffen(h,n,{ort:o,richt:w,kraft,wucht:.07,farbe,geist:true})){k++;if(taumelt)W.taumeln(h.e);}}if(ton)klang(ton,{ort});return k;}
 const vorn=(z,d,wk=W.p.rotation.y,seite=0)=>{const a=W.p.position;z.set(a.x+Math.sin(wk)*d+Math.cos(wk)*seite,a.y,a.z+Math.cos(wk)*d-Math.sin(wk)*seite);z.y=boden(z.x,z.z);return z;};
 // Die Seite, die weiter von der Kamera weg liegt: dort steht der Bär hinter dem Kampf statt davor
 const fern=(d,wk,breit)=>{const c=W.kamera?.position;if(!c)return -1;const a=vorn(new T.Vector3(),d,wk,-breit),b=vorn(new T.Vector3(),d,wk,breit),q=x=>Math.hypot(x.x-c.x,x.z-c.z);return q(b)>q(a)+.05?1:-1;};
 // Vier tiefe Furchen im Boden, dazu Erde und Glut, die beim Reißen hochfliegen
 function furchen(x,z,wk,lang,breit,farbe='glut'){const s=W.warnung?.neu({x:x-Math.sin(wk)*lang*.45,z:z-Math.cos(wk)*lang*.45,y:x<14?W.p.position.y:undefined,w:wk,r:lang,bahn:true,breite:breit,wie:['kralle',farbe],held:true,dauer:.08,ausklang:3.2});if(!s)return;const y=boden(x,z);
  for(let j=16;j--;){const l=(zf()-.35)*lang,q=(zf()-.5)*breit,px=x+Math.sin(wk)*l+Math.cos(wk)*q,pz=z+Math.cos(wk)*l-Math.sin(wk)*q;V.hauch(px,y+.05,pz,{vx:Math.sin(wk)*(1.5+zf()*3)+(zf()-.5)*1.6,vz:Math.cos(wk)*(1.5+zf()*3)+(zf()-.5)*1.6,vy:1.6+zf()*3,gross:.03+zf()*.05,leben:.75,art:j%4?2:1,farbe:j%4?'staub':FUNKE.baer,staerke:1,steigt:j%4?7:-1});}}
 // Held und nächste Gegner bleiben hinter den Geistern sichtbar
 const nahe=[];function freihalten(){if(!geister?.laeuft())return;if(L.ruft)return geister.freihalten([[W.p.position.x,W.p.position.y+1.05,W.p.position.z,.95]]);const a=W.p.position;nahe.length=0;nahe.push([a.x,a.y+1.05,a.z,1.15]);for(const h of W.feinde(99,a,7)){if(nahe.length>=6)break;const g=h.g.position;nahe.push([g.x,(g.y+brust(h))/2+.15,g.z,.75+W.radius(h.g)*.55]);}geister.freihalten(nahe);}
 function aufprall(q,gross,farbe){V.wolke(q,13,{hoch:.15,unten:.05,streu:.6,weg:gross*1.15,gross:.55,leben:.95,staerke:.65});brocken(q,.6,12,3.4);for(let j=14;j--;){const a=zf()*6.28,d=2+zf()*3;V.hauch(q.x,q.y+.08,q.z,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:2+zf()*3,gross:.04+zf()*.04,leben:.7,art:j%2?1:2,farbe:j%2?farbe:'staub',staerke:1,steigt:j%2?-2:5});}}
 // ---- Der Geisterruf: Er rammt beide Waffen in den Boden, die Erde bricht an drei Stellen auf, Wolf, Bär und Hirsch steigen heraus,
 // heulen mit ihm und fahren alle zugleich in ihn hinein. Danach wirken ihre Kräfte zusammen ----
 const R={wk:0,z0:1,t:0,f:1,k:null,wol:0,orte:[0,1,2].map(()=>new T.Vector3())};
 function zoomEnde(){const c=W.kamera;if(L.zoom&&c){c.zoom=R.z0;c.updateProjectionMatrix();}L.zoom=0;}
 function spezial(){
  const S=J.ruf;if(!frei()||W.cd>.15||W.pause>0||!geister||L.ruft)return;if(L.rest>S.neu)return W.sagen('Die Geister sind noch bei dir. Neu rufen kannst du sie in '+Math.ceil(L.rest-S.neu)+' Sekunden');if(W.mp<S.kraft)return W.sagen('Die Geister brauchen volle Wildkraft');
  W.puffer(null);L.art='geist';L.i=0;L.folgt=0;const f=clip('Ruf',S.lang),t=figur().schlag('Ruf'),z=W.ziel(6);if(z)W.p.rotation.y=zuZiel(z);W.schwer=true;W.pause=S.pause;W.schutz=S.schutz;
  R.wk=W.p.rotation.y;R.t=0;R.f=f;R.k=t;R.wol=0;L.ruft=1;if(!L.zoom&&W.kamera){R.z0=W.kamera.zoom;L.zoom=1;}
  // Wolf vorn links, Hirsch vorn rechts, der Bär steht hinter ihm auf: von jeder Seite bleibt er selbst frei
  const se=fern(-1.0,R.wk,1.5);vorn(R.orte[0],.35,R.wk,-1.95*se);vorn(R.orte[1],-1.75,R.wk,.55*se);vorn(R.orte[2],-.10,R.wk,2.05*se);R.se=se;
  klang('geist_grollen');W.einschlag(t.boden*f,()=>{if(!W.aktiv)return;boxen();});W.hud();
 }
 // Beide Waffen im Boden: Drei Brüche laufen von ihm weg
 function boxen(){
  W.mp=Math.max(0,W.mp-J.ruf.kraft);W.shake=Math.max(W.shake,.34);klang('geist_bruch');figur()?.blitzen(1.4);const a=W.p.position;V.wolke(a,12,{hoch:.12,unten:.04,streu:.5,weg:3.1,gross:.55,leben:1.0,staerke:.6});brocken(a,.5,18,3.2);
  R.orte.forEach((q,i)=>{const art=REIHE[i];for(let j=9;j--;){const u=(j+.5)/9,x=a.x+(q.x-a.x)*u,z=a.z+(q.z-a.z)*u;v.set(x+(zf()-.5)*.2,boden(x,z),z+(zf()-.5)*.2);V.hauch(v.x,v.y+.05,v.z,{vx:(zf()-.5)*.8,vy:1.0+zf()*2.2,vz:(zf()-.5)*.8,gross:.03+zf()*.04,leben:.7,art:j%2?1:2,farbe:j%2?FUNKE[art]:'staub',staerke:1,steigt:j%2?-.6:6});}
   W.warnung?.neu({x:a.x,z:a.z,y:a.x<14?a.y:undefined,w:Math.atan2(q.x-a.x,q.z-a.z),r:Math.hypot(q.x-a.x,q.z-a.z)+.5,bahn:true,breite:[.72,1.05,.72][i],wie:['kralle',i===0?'kalt':'glut'],held:true,dauer:.16,ausklang:3.4});
   dann((R.k.kommt[i]-R.k.boden)*R.f,()=>steigt(i));});W.hud();
 }
 function brocken(q,streu,n,hoch){for(let j=n;j--;){const a=zf()*6.28,d=zf()*streu;V.hauch(q.x+Math.sin(a)*d,q.y+.06,q.z+Math.cos(a)*d,{vx:Math.sin(a)*(1+zf()*2),vz:Math.cos(a)*(1+zf()*2),vy:hoch*(.4+zf()*.7),gross:.035+zf()*.055,leben:.95,art:2,farbe:'staub',staerke:1,steigt:7});}}
 // Ein Geist bricht aus der Erde: Rauchsäule aus Ballen, Brocken, Glut, dann der Leib
 function steigt(i){
  if(!W.aktiv)return;const art=REIHE[i],q=R.orte[i],bis=R.k.ein*R.f+.06,rest=Math.max(.6,bis-R.t),nach=[-1.05,0,.62][i]*R.se;
  klang(art+'_ruf',{ort:q});W.shake=Math.max(W.shake,i===1?.36:.22);brocken(q,.5,i===1?20:12,i===1?4.6:3.6);
  for(let j=i===1?12:8;j--;){const u=j/8;V.hauch(q.x+(zf()-.5)*.7,q.y+.1+u*.5,q.z+(zf()-.5)*.7,{vx:(zf()-.5)*1.5,vy:1.3+zf()*2.2,vz:(zf()-.5)*1.5,gross:.34+zf()*.26,leben:.9+zf()*.4,steigt:.5,staerke:.55});}
  for(let j=14;j--;){const a=zf()*6.28;V.hauch(q.x+Math.sin(a)*.3,q.y+.15,q.z+Math.cos(a)*.3,{vx:Math.sin(a)*1.6,vz:Math.cos(a)*1.6,vy:2+zf()*3.4,gross:.026+zf()*.03,leben:1.1,art:1,farbe:FUNKE[art],staerke:1,steigt:-1.2});}
  const ziel=(z,o)=>inIhn(z),auf={blick:R.wk-nach,dauer:rest,kommt:.22,geht:.50,sog:ziel,schnell:.25,bahn:(f,t,g)=>{const h=1-ss(0,.34,t);g.ort.set(q.x,q.y-[1.0,1.5,1.3][i]*h,q.z);}};
  if(art==='wolf')geister.ruf('wolf','heul',{...auf,ab:.30,tempo:1.0});
  else if(art==='baer')geister.ruf('baer','pranke',{...auf,gross:1.16,ab:.10,tempo:.34});
  else geister.ruf('hirsch','lauf',{...auf,gross:1.04,rund:true,tempo:.42});
 }
 // Kamera, Runen, Sog und der Augenblick, in dem alle drei in ihn fahren
 function rufBild(dt){
  const s=figur(),t=(R.t+=dt)/R.f,K=R.k;if(!s||W.p.userData.attackClip!=='Ruf'){ende();return;}
  if(L.zoom){const c=W.kamera;c.zoom=R.z0*(1+.20*ss(.05,K.kommt[2]+.25,t)*(1-ss(K.ein,K.ende,t)));c.updateProjectionMatrix();}
  if(t<K.boden&&(L.atem-=dt)<=0){L.atem=.03;const a=W.p.position,q=zf()*6.28,d=1.2+zf()*1.4;V.hauch(a.x+Math.sin(q)*d,a.y+.08,a.z+Math.cos(q)*d,{vx:-Math.sin(q)*2.2,vz:-Math.cos(q)*2.2,vy:.3+zf()*.5,...(zf()<.35?{gross:.20,art:0,staerke:.30}:{gross:.012+zf()*.008,art:1,farbe:FUNKE[REIHE[zf()*3|0]],staerke:.8}),leben:.6,steigt:.4});}
  if(t>K.kommt[2]&&t<K.ein){s.farbe(REIHE[Math.floor(t*9)%3]);s.blitzen(.35);}
  if(t>K.ein-.30&&t<K.ein&&(L.atem-=dt)<=0){L.atem=.012;const i=zf()*3|0,q=R.orte[i],l=.34;inIhn(o);const k=2.6/(1-Math.exp(-2.6*l)),x=q.x+(zf()-.5)*.9,y=q.y+.4+zf()*1.1,z=q.z+(zf()-.5)*.9;V.hauch(x,y,z,{vx:(o.x-x)*k,vy:(o.y-y)*k,vz:(o.z-z)*k,gross:.03+zf()*.03,leben:l*1.1,art:1,farbe:FUNKE[REIHE[i]],staerke:1,steigt:0});}
  if(t>=K.ein&&L.ruft===1){L.ruft=2;faehrtEin();}
  if(t>=K.ende)ende();
 }
 const ende=()=>{L.ruft=0;zoomEnde();if(L.rest<=0)figur()?.farbe('ruhe');};
 function faehrtEin(){
  if(!W.aktiv)return;const S=J.ruf,s=figur(),a=W.p.position;L.rest=S.dauer;L.hilfe=2.2;L.dran=0;s?.blitzen(2.0);klang('geist_ein');W.hitstop=Math.max(W.hitstop,.09);W.shake=Math.max(W.shake,.55);if(W.licht)W.licht.intensity+=16;
  // Eine Walze aus Asche und Erde läuft über den Boden nach außen, darin glimmt es
  V.wolke(a,20,{hoch:.20,unten:.05,streu:.5,weg:5.2,gross:.70,leben:1.2,staerke:.72});brocken(a,.7,26,5);
  for(let j=30;j--;){const q=(j+zf())/30*6.283,c=5.5+zf()*3.5,rr=.5+zf()*.5;V.hauch(a.x+Math.sin(q)*rr,a.y+.12+zf()*.35,a.z+Math.cos(q)*rr,{vx:Math.sin(q)*c,vz:Math.cos(q)*c,vy:.25+zf()*.9,gross:.50+zf()*.42,leben:1.0+zf()*.6,steigt:.25,staerke:.95});}
  for(let j=36;j--;){const q=zf()*6.283,c=5+zf()*6;V.hauch(a.x+Math.sin(q)*.6,a.y+.10,a.z+Math.cos(q)*.6,{vx:Math.sin(q)*c,vz:Math.cos(q)*c,vy:.8+zf()*1.6,gross:.018+zf()*.022,leben:.7+zf()*.5,art:1,farbe:'glut',staerke:1,steigt:-3});}
  for(let j=48;j--;){const q=zf()*6.28,h=zf();V.hauch(a.x+Math.sin(q)*.35,a.y+.4+h*1.3,a.z+Math.cos(q)*.35,{vx:Math.sin(q)*(3+zf()*5),vz:Math.cos(q)*(3+zf()*5),vy:.6+zf()*4,gross:.024+zf()*.034,leben:.9+zf()*.6,art:1,farbe:FUNKE[REIHE[j%3]],staerke:1,steigt:-1.4});}
  stoss(a,S.umkreis,S.schaden);W.hud();
 }
 // Geweih voraus: jeder in der Bahn wird einmal getroffen
 function rammen(ort,wk,hat,n){let k=0;o.set(ort.x+Math.sin(wk)*1.1,ort.y,ort.z+Math.cos(wk)*1.1);for(const h of W.feinde(99,o,2.6)){const g=h.g.position;if(hat.has(h.g)||Math.hypot(g.x-o.x,g.z-o.z)>W.radius(h.g)+1.0||Math.abs(g.y-o.y)>1.9)continue;hat.add(h.g);w.set(Math.sin(wk),0,Math.cos(wk));v.set(g.x-w.x*.3,brust(h),g.z-w.z*.3);if(treffen(h,n,{ort:v,richt:w,wucht:.06,farbe:'gold',geist:true})){k++;W.taumeln(h.e);klang('hirsch_stoss',{ort:h.g.position});}}return k;}
 // Im Kampf springt reihum ein Geist kurz mit ein: der Wolf beißt, der Bär schlägt, der Hirsch rammt. Beim Wurf aus der Ferne dort, wo das Holz trifft
 function beistand(h){
  const art=REIHE[L.dran],H9=J.hilfe,a=W.p.position;if(!geister||geister.laeuft()||L.ruft)return;const g9=h&&lebt(h)?h.g.position:null,wk=g9?Math.atan2(g9.x-a.x,g9.z-a.z):W.p.rotation.y,d9=g9?Math.hypot(g9.x-a.x,g9.z-a.z):1.6;
  L.dran=(L.dran+1)%3;L.hilfe=H9.pause;
  // ab: so weit steht der Ansatzpunkt vor ihm, damit das Tier auch ferne Gegner erreicht
  const ab=Math.max(0,d9-2.4);
  if(art==='wolf'){const q0=vorn(new T.Vector3(),ab-.3,wk,-.95),p=g9?g9.clone():vorn(new T.Vector3(),2.6,wk),q=Math.atan2(p.x-q0.x,p.z-q0.z),d=Math.max(.8,Math.hypot(p.x-q0.x,p.z-q0.z)-.35);klang('wolf_biss',{ort:p});geister.ruf('wolf','satz',{blick:q,dauer:.80,ab:.10,tempo:1.1,kommt:.10,geht:.30,schnell:1,bahn:(f,t,g)=>{const e=ss(0,.46,t)*d;g.ort.set(q0.x+Math.sin(q)*e,0,q0.z+Math.cos(q)*e);g.ort.y=boden(g.ort.x,g.ort.z)-.12;},ereignisse:[[.36,()=>{stoss(p,.9,H9.wolf,{farbe:'geist',ton:'wolf_treffer'});geister.blitz('wolf',1);furchen(p.x,p.z,q,1.7,1.0,'kalt');}]]});}
  else if(art==='baer'){const se=fern(ab-.45,wk,1.85),q0=vorn(new T.Vector3(),ab-.65,wk,1.85*se);geister.ruf('baer','pranke',{ort:q0,blick:wk-.50*se,gross:.92,dauer:.86,ab:.42,tempo:1.35,kommt:.10,geht:.34,schnell:.5,ereignisse:[[.24,()=>{const p=vorn(new T.Vector3(),ab+1.5,wk,.3*se);aufprall(p,2.4,'glut');furchen(p.x,p.z,wk-.32*se,2.6,1.6);W.shake=Math.max(W.shake,.24);stoss(p,H9.umkreis,H9.baer,{ton:'baer_schlag'});}]]});}
  else{const q0=vorn(new T.Vector3(),ab-1.4,wk,-1.15),hat=new Set();klang('hirsch_ruf',{laut:.5,tempo:1.15,ort:q0});geister.ruf('hirsch','stoss',{blick:wk,dauer:.80,ab:.22,tempo:1.3,kommt:.10,geht:.34,schnell:1,gross:.92,bahn:(f,t,g)=>{const d=H9.lang*ss(0,.55,t);g.ort.set(q0.x+Math.sin(wk)*d,0,q0.z+Math.cos(wk)*d);g.ort.y=boden(g.ort.x,g.ort.z);if(t<.55&&W.aktiv)rammen(g.ort,wk,hat,H9.hirsch);}});}
 }
 // ---- Anzeige unter den Leisten: Wolf, Bär und Hirsch mit gemeinsamer Restzeit ----
 let tafel=null,tafelText='';
 function anzeigen(){
  if(!tafel){const s=typeof document!=='undefined'&&document.getElementById('stats');if(!s)return;tafel=document.createElement('div');tafel.id='geister83';tafel.hidden=true;tafel.innerHTML=REIHE.map(a=>`<i class="${a}"></i>`).join('')+'<b></b><u><s></s></u>';tafel.setAttribute('aria-label','Wolf, Bär und Hirsch');s.append(tafel);}
  const an=L.rest>0,r=Math.ceil(L.rest),t=an?Math.floor(r/60)+':'+String(r%60).padStart(2,'0'):'';if(t===tafelText)return;tafelText=t;tafel.hidden=!an;if(!an)return;tafel.children[3].textContent=t;tafel.lastChild.firstChild.style.width=Math.min(100,L.rest/J.ruf.dauer*100)+'%';tafel.classList.toggle('bald',L.rest<=J.ruf.neu);
 }
 // ---- Ausweichen: ein flacher Satz wie ein Tier. Kein Geschoss, nur Leder, Fell und Pranken ----
 function weichen(){L.satz=0;L.land=true;L.nr++;L.vor=L.folgt=0;const a=W.p.position;V.wolke(a,5,{hoch:.15,unten:.04,streu:.25,weg:1.4,gross:.38,leben:.6,staerke:.55});return !!klang('wild_satz');}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0)L.vor=L.folgt=0;
  for(let i=spaeter.length-1;i>=0;i--){const q=spaeter[i];if(q.nr!==u.attackSerial||u.reaction>0||W.dash>0)spaeter.splice(i,1);else if((q.t-=dt)<=0){spaeter.splice(i,1);q.fn();}}
  if(L.folgt>0){L.folgt-=dt;if(L.ziel&&lebt(L.ziel)){const d=drall(zuZiel(L.ziel),W.p.rotation.y);W.p.rotation.y+=d*(1-Math.exp(-dt*18));}}
  if(L.vor>0){const s=Math.min(L.vor,dt*8),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(!W.wand(x,z)&&W.begehbar(x,z)){a.x=x;a.z=z;}else L.vor=0;}
  if(L.faengtBis>0&&!H.da&&(L.faengtBis-=dt)<=0)L.faenge=0;
  L.hilfe-=dt;if(L.ruft)rufBild(dt);
  if(L.rest>0){L.rest-=dt;if(!W.voll)W.heilen(J.hirsch.heilt*dt);W.st=Math.min(100,W.st+J.hirsch.atem*dt);if(L.rest<=0)verlassen();}anzeigen();
  fliegen(dt);freihalten();geister?.tick(dt);
 }
 function verlassen(){const s=figur();L.rest=0;s?.farbe('ruhe');klang('geist_aus');W.sagen('Wolf, Bär und Hirsch sind gegangen');inIhn(o);for(let j=21;j--;)V.hauch(o.x+(zf()-.5)*.5,o.y+(zf()-.5)*1.1,o.z+(zf()-.5)*.5,{vx:(zf()-.5)*1.4,vy:.8+zf()*1.6,vz:(zf()-.5)*1.4,gross:j%3?.026:.30,leben:1.2,art:j%3?1:0,farbe:j%3?FUNKE[REIHE[j%7%3]]:'staub',staerke:j%3?1:.4,steigt:.6});}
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
  s.glut=Math.min(1,(W.schmiede||0)*.07);s.hell(.75+.12*(H.da?0:L.faenge)+(L.rest>0?.28:0));s.nach(dt,{luft:(W.innen?.25:.6)+Math.min(1,g.speed*.14)+(L.satz<.4?1.3:0)+(n==='Ruf'?.8:0)});
  // Solange die Geister in ihm stecken, wandert ihre Farbe durch seine Runen und ein wenig Glut löst sich; kurz vor dem Ende flackert sie
  if(L.rest>0&&dt>0&&!tot&&!L.ruft){s.farbe(REIHE[Math.floor(s.uhr/2.2)%3]);if((L.rest>12||Math.sin(L.rest*9)>-.2)&&(L.atem-=dt)<=0){L.atem=.17;const a=W.p.position,q=zf()*6.28,rr=.30+zf()*.2;V.hauch(a.x+Math.sin(q)*rr,a.y+.3+zf()*1.3,a.z+Math.cos(q)*rr,{vx:Math.cos(q)*.7-g.x*.4,vz:-Math.sin(q)*.7-g.z*.4,vy:.5+zf()*.6,gross:.018+zf()*.014,leben:.9,art:1,farbe:FUNKE[REIHE[zf()*3|0]],staerke:.8,steigt:.5});}}
  const c=W.anim>0&&/^Beil/.test(n)?s.schlag(n):null,t=s.aktion?.time||0;V.spur(dt,0,s.klinge(0,'grund',paar),!!c&&t>c.ab&&t<c.schlag+.08&&halt===1,W.schmiede>=6?'glut':'stahl');
  if(H.da)flugBild(dt);else V.spur(dt,1,s.klinge(1,'grund',paar2),!!c&&c.ab2&&t>c.ab2&&t<c.schlag2+.08&&halt===1,'gold');
 }
 // ---- Verwandlung: drei Tiere kreisen um den Knienden, fahren in ihn, er steht auf und heult mit ihnen ----
 function szene({neu,tempo,q}){
  const kreis=(art,clip,ab,wk0)=>[ab,()=>geister.ruf(art,clip,{rund:true,dauer:(1.50-ab),kommt:.18,geht:.34,schnell:1,gross:art==='baer'?.86:.9,tempo:1.15*tempo,sog:z=>z.copy(q()).setY(q().y+.75),bahn:(f,t,g)=>{const e=ss(0,1,f),r=2.9-1.35*e,w1=wk0+t*3.5;g.ort.copy(q());g.ort.x+=Math.sin(w1)*r;g.ort.z+=Math.cos(w1)*r;g.blick=w1+Math.PI/2+.28*e;g.neig=0;}})];
  const hinter=(art,clip,o1)=>{const p=q(),wk=W.p.rotation.y;return geister.ruf(art,clip,{...o1,sog:null,ort:new T.Vector3(p.x+Math.sin(wk)*o1.d+Math.cos(wk)*o1.s,p.y,p.z+Math.cos(wk)*o1.d-Math.sin(wk)*o1.s),blick:wk+(o1.w||0)});};
  return {dauer:4.0,bruch:1.46,farbe:{licht:0xe0b070,wirkung:'gold'},
   schritte:[kreis('wolf','lauf',.10,0),kreis('hirsch','lauf',.24,2.1),kreis('baer','lauf',.38,4.2),
    [1.46,()=>{const p=q();neu.blitzen(1.6);V.wolke(p,16,{hoch:.5,unten:.05,streu:.45,weg:3.4,gross:.62,leben:1.1,staerke:.7});brocken(p,.6,18,4.4);for(let j=24;j--;){const a=zf()*6.28;V.hauch(p.x,p.y+.8+zf(),p.z,{vx:Math.sin(a)*(2+zf()*4),vz:Math.cos(a)*(2+zf()*4),vy:zf()*4,gross:.03+zf()*.03,leben:1.1,art:1,farbe:['gold','geist','glut'][j%3],staerke:1,steigt:-.8});}}],
    [1.66,()=>{hinter('wolf','heul',{d:.65,s:-1.45,w:.3,gross:.9,dauer:2.1,ab:.45,tempo:.9*tempo,kommt:.35,geht:.55,schnell:.3});neu.farbe('wolf');}],
    [1.78,()=>{W.shake=Math.max(W.shake,.14);}],
    [1.80,()=>hinter('hirsch','lauf',{d:-.55,s:1.95,w:-.35,gross:.82,rund:true,dauer:1.95,tempo:.45*tempo,kommt:.4,geht:.6,schnell:.4})],
    [1.94,()=>{hinter('baer','pranke',{d:-.75,s:-2.15,w:.32,gross:.76,dauer:1.9,ab:.26,tempo:.13*tempo,kommt:.45,geht:.6,schnell:.3});neu.farbe('baer');}],
    [2.4,()=>neu.farbe('hirsch')],[2.95,()=>{neu.farbe('ruhe');neu.blitzen(.9);v.copy(q());V.wolke(v,10,{hoch:.12,unten:.04,streu:.4,weg:3,gross:.5,leben:.9,staerke:.55});}]],
   bild(dt){freihalten();geister.tick(dt*tempo);}};
 }
 return Object.assign(mod,{bauen,leer,angriff,spezial,weichen,tick,bild,figur,L,H,GROESSE,szene,szeneEnde(){geister?.leer();},geister:()=>geister,klaenge(){W.klang?.wild?.();},
  getroffen(){L.treffer++;return L.rest>0?J.baer.haut:1;},gang:()=>L.ruft?0:.25,eile:()=>L.rest>0?J.wolf.eile:1,nachfluss:()=>J.kraft.nachfluss,
  hud:{klasse:'wild83',get tasten(){return ['Beil',H.da?'Heimruf':'Wurfholz','Geisterruf'];},reserve:()=>'Wildkraft · '+Math.floor(W.mp),bereit:()=>W.mp>=J.ruf.kraft&&L.rest<=J.ruf.neu},
  probe(an){V.probe(an,W.p.position);geister?.probe(an,W.p.position);if(flugNetz){flugNetz.visible=an;flugNetz.position.copy(W.p.position);flugNetz.position.y-=25;}},
  // für die Schmiede: der Stahl des Beils glüht von der Schneide her
  glut(){const s=figur();if(!s)return null;const g=s.glutPaar82??={farbe:'warm',von:.1,knochen:[s.beil],enden(i,z){return s.klinge(0,'grund',z);}};g.netz=s.netze.grund;g.sicht=1;return g;}});
}
