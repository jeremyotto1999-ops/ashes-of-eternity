// Die Blutflut im Spiel ab V. 0.9.66: Wellen drängen Gegner zurück, wo sie gehen, bleibt Blut stehen. In den Lachen kommt niemand voran außer ihm.
// Figur: engine/blutflut.js · Blut: engine/flut-blut.js · Werte: engine/balance.js FLUT · W ist die Tür zum Hauptprogramm (tuer82). Aufbau wie engine/lanzer-spiel.js.
import {blutflutBauen,GROESSE} from './blutflut.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random,ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
export function flutSpiel(W,{T,V,J,HOEHE={}}){
 const L={art:'',i:0,vor:0,tauch:9,nr:0,tod:0,halt:0,lauf:0,treffer:0,funke:0,griff:null,drin:false,tropf:0,szene:false},spaeter=[],wellen=[],lachen=[],zaeh=new Map(),
  v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),r=new T.Vector3(),paar=[new T.Vector3(),new T.Vector3()],paar2=[new T.Vector3(),new T.Vector3()],RAB=new T.Vector3(0,-1,0);
 const figur=()=>W.p.userData.knight?.flut||null,blut=()=>figur()?.blut,klang=(n,x)=>W.klang?.spiel(n,x),lebt=h=>!!h&&W.lebt(h.g,h.e,h.stage),leben=h=>h.e?h.e.life:W.bhp;
 const brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g))));
 const mod={treffer:'blut'};
 async function bauen(laden,klon){
  const [s]=await Promise.all([blutflutBauen(T,laden,{klon}),V.knallLaden()]),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.gruppe.add(s.blut.leib,s.blut.hof,s.blut.lachen);s.blut.boden(boden);s.spiele('Idle_Loop');s.mixer.update(.01);
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,flut:s,gestalt82:mod,held82:{bild}};
 }
 function leer(){Object.assign(L,{art:'',i:0,vor:0,tauch:9,griff:null,drin:false,szene:false});spaeter.length=wellen.length=lachen.length=0;zaeh.clear();const s=figur();if(s){s.blut.leer();s.fliessen(0);s.gruppe.position.y=0;s.frischBlut();}V.ruhe();}
 function clip(n,d){const u=W.p.userData;W.cd=W.anim=d;u.attackClip=n;u.attackDuration=u.attackTotal750=d;u.attackSerial=(u.attackSerial||0)+1;return d/(figur()?.dauer(n)||d);}
 const dann=(t,fn,immer=false)=>spaeter.push({t,fn,nr:W.p.userData.attackSerial,immer});
 const frei=()=>W.frei()&&!!figur(),flott=()=>1+W.attrs[4]*.025,zuZiel=z=>{const a=W.p.position,b=z.g.position;return Math.atan2(b.x-a.x,b.z-a.z);},rand=h=>Math.hypot(h.g.position.x-W.p.position.x,h.g.position.z-W.p.position.z)-W.radius(h.g);
 const boden=(x,z)=>{const y=W.boden(x,z),a=W.p.position.y;return Math.abs(y-a)<1.6?y:a;},vorn=(z,d,wk=W.p.rotation.y,seite=0)=>{const a=W.p.position;z.set(a.x+Math.sin(wk)*d+Math.cos(wk)*seite,a.y,a.z+Math.cos(wk)*d-Math.sin(wk)*seite);z.y=boden(z.x,z.z);return z;};
 const spritzer=(q,n,{weit=2.4,hoch=3.2,gross=.05,streu=.2,dir=null}={})=>{blut()?.schwall(q,Math.ceil(n*.62),{weit,hoch,streu,gross:gross*1.15,dir});for(let j=n>>1;j--;){const a=zf()*6.283,d=weit*(.35+zf());V.hauch(q.x+Math.sin(a)*streu,q.y+.05,q.z+Math.cos(a)*streu,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:hoch*(.4+zf()),gross:gross*(.6+.8*zf()),leben:.8+zf()*.4,art:j%4?2:1,farbe:'blut',staerke:1,steigt:j%4?6:-1.4});}};
 function angriff(schwer){if(!frei())return;if(W.cd>0){if(W.cd<=.34)W.puffer(schwer);return;}W.puffer(null);return schwer?griff():welle();}
 function treffen(h,n,{ort=null,richt=null,kraft=0,wucht=.045,ton='',spritzt=6}={}){
  if(!lebt(h))return false;const vor=leben(h),st=h.stage,hs=W.hitstop,sh=W.shake;W.schlag(h,n);const weg=h.e?h.e.life<=0||h.e.dead760:W.stage!==st||W.bhp<=0;if(!weg&&leben(h)>=vor)return false;
  W.mp=Math.min(100,W.mp+kraft);W.hitstop=Math.max(hs,wucht);W.shake=Math.max(sh,.06);if(h.g.position.distanceTo(W.p.position)>W.hetzeAb)W.hetzen(h.e);
  const q=ort||o.set(h.g.position.x,brust(h),h.g.position.z);for(let j=spritzt;j--;)V.hauch(q.x,q.y,q.z,{vx:(richt?.x||0)*3+(zf()-.5)*3.4,vy:zf()*3.2,vz:(richt?.z||0)*3+(zf()-.5)*3.4,gross:.035+zf()*.03,leben:.6,art:j%3?2:1,farbe:'blut',staerke:1,steigt:j%3?6:-1.5});
  if(ton)klang(ton,{ort:h.g.position});W.hud();return true;
 }
 // ---- Lachen: bremsen und zehren, tragen ihn selbst schneller ----
 function lache(ort,r,dauer){const B=blut();if(!B)return null;for(const l of lachen)if(l.t<l.d-.6&&Math.hypot(l.ort.x-ort.x,l.ort.z-ort.z)<(l.r+r)*.42){l.d=Math.max(l.d,l.t+dauer);l.bild.d=Math.max(l.bild.d,l.bild.t+dauer);l.bild.er=Math.max(l.bild.er,.8);return l;}
  if(lachen.length>=J.lache.zahl)lachen.shift();const l={ort:ort.clone(),r,t:0,d:dauer,uhr:.35,bild:B.lache(ort,r*1.42,dauer,boden)};lachen.push(l);return l;}
 const drin=(p,l,mehr=0)=>Math.hypot(p.x-l.ort.x,p.z-l.ort.z)<l.r+mehr&&Math.abs(p.y-l.ort.y)<1.2;
 function lachenTick(dt){
  const S=J.lache,a=W.p.position,jetzt=new Set();let selbst=false;
  for(let i=lachen.length-1;i>=0;i--){const l=lachen[i];if((l.t+=dt)>=l.d){lachen.splice(i,1);continue;}if(drin(a,l,.2))selbst=true;l.zehrt=(l.uhr-=dt)<=0;if(l.zehrt){l.uhr+=S.takt;l.bild.er=Math.max(l.bild.er,.35);}}
  L.drin=selbst;if(!lachen.length){zaeh.clear();return;}
  for(const h of W.feinde(22,a,22)){const g=h.g.position,l=lachen.find(l=>drin(g,l,W.radius(h.g)*.4));if(!l){zaeh.delete(h.g);continue;}jetzt.add(h.g);
   // Zäh: ein Teil des Wegs, den der Gegner seit dem letzten Bild gegangen ist, geht verloren
   const alt=zaeh.get(h.g);if(alt){const dx=g.x-alt.x,dz=g.z-alt.z,weg=Math.hypot(dx,dz);if(weg<.6&&!(alt.los>0)){const b=W.gross(h)==='boss'?S.boss:W.gross(h)==='schwer'?S.schwer:S.zaeh,x=g.x-dx*b,z=g.z-dz*b;if(!W.wand(x,z)){g.x=x;g.z=z;}}alt.los=Math.max(0,(alt.los||0)-dt);alt.x=g.x;alt.z=g.z;}else zaeh.set(h.g,{x:g.x,z:g.z,los:0});
   if(l.zehrt){W.still(h,S.schaden);W.mp=Math.min(100,W.mp+S.kraft);for(let j=3;j--;)V.hauch(g.x+(zf()-.5)*.6,g.y+.08,g.z+(zf()-.5)*.6,{vy:1+zf()*1.4,gross:.030+zf()*.02,leben:.6,art:2,farbe:'blut',staerke:1,steigt:5});}}
  for(const g of zaeh.keys())if(!jetzt.has(g))zaeh.delete(g);
 }
 // Ein Stoß soll nicht im eigenen Blut stecken bleiben
 const stossen=(h,x,z,v1)=>{const q=zaeh.get(h.g);if(q)q.los=.45;else zaeh.set(h.g,{x:h.g.position.x,z:h.g.position.z,los:.45});W.schieben(h,x,z,v1);};
 // ---- Wellen: laufen als Bogen vom Helden weg, treffen jeden einmal und nehmen ihn mit ----
 function loslassen({ort,dir,zurueck=0,ab,weit,halb,H,tempo,schaden,stoss,kraft,dick=.62,lacheR=0,lacheD=0,ton='',mehr=null}){
  const B=blut();if(!B)return;const q=B.welle();q.O.set(ort.x-Math.sin(dir)*zurueck,ort.y,ort.z-Math.cos(dir)*zurueck);q.dir=dir;q.R=ab+zurueck;q.halb=halb;q.H=.05;q.L=dick;q.saat=zf()*20;q.kamm=1;
  wellen.push({q,t:0,ab:ab+zurueck,ende:weit+zurueck,H,tempo,schaden,stoss,kraft,hat:new Set(),lacheR,lacheD,ton,ring:halb>=3.1,gelegt:false,mehr,schaum:0,von:ort.clone()});
 }
 const B0=()=>blut();
 function wellenTick(dt){
  for(let i=wellen.length-1;i>=0;i--){const X=wellen[i],q=X.q;X.t+=dt;const u=(q.R-X.ab)/(X.ende-X.ab);q.R+=X.tempo*(1-.45*kl(u,0,1))*dt;const wx=q.O.x+Math.sin(q.dir)*q.R,wz=q.O.z+Math.cos(q.dir)*q.R;
   if(!X.ring){if(W.wand(wx,wz)||!W.begehbar(wx,wz))X.ende=Math.min(X.ende,q.R);else q.O.y+=(boden(wx,wz)-q.O.y)*(1-Math.exp(-dt*12));}
   const rest=X.ende-q.R;q.H=X.H*ss(0,.16,X.t)*(rest>0?1:Math.max(0,1+rest/.55));if(rest<=0){q.R+=X.tempo*.12*dt;if(!X.gelegt){X.gelegt=true;if(X.lacheR)lache(v.set(wx-Math.sin(q.dir)*.5,q.O.y,wz-Math.cos(q.dir)*.5),X.lacheR,X.lacheD);}q.H=X.H*Math.max(0,1-(X.nach=(X.nach||0)+dt)/.26);if(X.nach>.26){q.H=0;wellen.splice(i,1);continue;}}
   if((X.gischt=(X.gischt||0)-dt)<=0&&B0()){X.gischt=X.ring?.022:.04;const a=q.dir+(zf()*2-1)*q.halb*.85,R=q.R+.2;B0().tropfen(q.O.x+Math.sin(a)*R,q.O.y+q.H*(.6+.5*zf()),q.O.z+Math.cos(a)*R,Math.sin(a)*X.tempo*(.5+.5*zf()),.8+zf()*2.4,Math.cos(a)*X.tempo*(.5+.5*zf()),.022+zf()*zf()*.055);}
   if((X.schaum-=dt)<=0){X.schaum=.05;for(let j=X.ring?4:2;j--;){const a=q.dir+(zf()*2-1)*q.halb*.9,R=q.R+.15;V.hauch(q.O.x+Math.sin(a)*R,q.O.y+q.H*(.7+.4*zf()),q.O.z+Math.cos(a)*R,{vx:Math.sin(a)*X.tempo*.55,vz:Math.cos(a)*X.tempo*.55,vy:.6+zf()*2,gross:.03+zf()*.035,leben:.55,art:zf()<.7?2:1,farbe:'blut',staerke:1,steigt:6});}}
   if(rest<=-.1)continue;
   for(const h of W.feinde(X.ende+3,W.p.position,X.ende+3)){if(X.hat.has(h.g))continue;const g=h.g.position,dx=g.x-q.O.x,dz=g.z-q.O.z,d=Math.hypot(dx,dz),re=W.radius(h.g);if(d-re*.7>q.R+.25||d+re<X.ab-.4||!X.ring&&Math.abs(drall(Math.atan2(dx,dz),q.dir))>q.halb+Math.asin(Math.min(.95,re/Math.max(re,d)))||Math.abs(g.y-q.O.y)>1.5||!W.sicht(X.von.x,X.von.z,g.x,g.z))continue;
    X.hat.add(h.g);r.set(dx/Math.max(.1,d),0,dz/Math.max(.1,d));const n=X.hat.size>J.ziele?0:X.schaden*(X.hat.size>1?J.weitere:1);if(n&&treffen(h,n,{ort:v.set(g.x-r.x*re*.6,brust(h)-.2,g.z-r.z*re*.6),richt:r,kraft:X.kraft,wucht:X.hat.size>1?.02:.05,ton:X.hat.size>2?'':'flut_treffer'})){X.mehr?.(h);if(X.stoss)stossen(h,r.x,r.z,X.stoss);}}
  }
 }
 // Kisten, Fässer und andere Ziele ohne eigenes Leben laufen über die alte Reichweite
 function nahes(n,weit,schwer){for(const h of W.nahziele(weit,schwer))if(!W.feinde(weit+3).some(q=>q.g===h.g))treffen(h,n,{kraft:0});}
 function welle(){
  const S=J.welle,i=L.art==='welle'&&W.kette>0?L.i%3:0;if(W.st<S.ausdauer[i])return;W.st-=S.ausdauer[i];W.stPause=.45;L.art='welle';L.i=i+1;W.kette=1.3;const z=W.ziel(8),n=['Welle1','Welle2','Stoss'][i],f=clip(n,S.dauer[i]/flott()),t=figur().schlag(n);
  if(z)W.p.rotation.y=zuZiel(z);const d=z?rand(z):9;L.vor=i===2?.55:z&&d<1.6?-.5:.18;W.schwer=i===2;W.klang?.treffen?.(i===2?'flut_stoss':'flut_welle',t.schlag*f,{tempo:[1.04,.94,1][i]})||W.sound('swing');const B=blut();if(i===2)B?.arm(null,'hoch',{steif:1.4});
  W.einschlag(t.schlag*f,()=>{if(!W.aktiv||!figur())return;const a=W.p.position,wk=W.p.rotation.y;nahes(S.schaden[i],1.9,i===2);
   if(i<2)loslassen({ort:a,dir:wk+(i?-.12:.12),ab:.75,weit:S.weit[i],halb:S.halb,H:S.hoch[i],tempo:S.tempo,schaden:S.schaden[i],stoss:S.stoss[i],kraft:J.kraft.welle,lacheR:S.lache[i],lacheD:S.bleibt});
   else{loslassen({ort:a,dir:wk,zurueck:5.5,ab:.9,weit:S.weit[2],halb:.135,H:S.hoch[2],tempo:S.tempo*1.35,schaden:S.schaden[2],stoss:S.stoss[2],kraft:J.kraft.welle+2,dick:.95,lacheR:S.lache[2],lacheD:S.bleibt});W.shake=Math.max(W.shake,.14);figur().blitzen(.6);B?.arm(null,'vor',{steif:2});dann(.34*f,()=>blut()?.arm(null,'ruhe',{steif:1}));}
   vorn(v,.9,wk);spritzer(v,i===2?14:8,{weit:3,hoch:2.4});});W.hud();
 }
 // ---- Schwer: die Blutarme brechen am Ziel aus dem Boden, schlagen zusammen und raffen alles auf einen Haufen ----
 function griff(){
  const S=J.griff;if(W.st<S.ausdauer)return;W.st-=S.ausdauer;W.stPause=.6;L.art='griff';L.i=0;W.kette=0;const z=W.ziel(S.weit)||null;if(z)W.p.rotation.y=zuZiel(z);const n='Griff',f=clip(n,S.dauer/flott()),t=figur().schlag(n),wk=W.p.rotation.y;W.schwer=true;L.vor=0;
  const ort=new T.Vector3();if(z)ort.copy(z.g.position);else vorn(ort,S.leer,wk);const feld={ort,w:wk};L.griff={t:0,z,feld,phase:0,nr:W.p.userData.attackSerial};const B=blut();B.wachsen(false,9);klang('flut_arme');
  W.warnung?.neu({x:ort.x,z:ort.z,y:ort.x<14?ort.y:undefined,w:wk,r:S.radius,wie:['bruch','blut'],held:true,dauer:t.schlag*f,ausklang:.2});
  dann(t.hebt*f+.04,()=>{B.versetzen(feld,1.12);B.arm(null,'weit',{steif:1.5});B.wachsen(true,5.2);for(const m of [-1,1]){v.set(ort.x+Math.cos(wk)*m*1.7,ort.y,ort.z-Math.sin(wk)*m*1.7);spritzer(v,12,{weit:2,hoch:4.6});}W.shake=Math.max(W.shake,.12);});
  dann(t.schlag*f-.13,()=>B.arm(null,'zu',{steif:3.4}));W.einschlag(t.schlag*f,()=>zugriff(ort,wk));W.hud();
 }
 function zugriff(ort,wk){
  if(!W.aktiv||!figur())return;const S=J.griff;let k=0;for(const h of W.feinde(99,ort,S.radius+2)){const g=h.g.position,dx=ort.x-g.x,dz=ort.z-g.z,d=Math.hypot(dx,dz);if(d-W.radius(h.g)>S.radius||Math.abs(g.y-ort.y)>1.6)continue;r.set(-dx/Math.max(.1,d),0,-dz/Math.max(.1,d));
   if(treffen(h,S.schaden*(k>=J.ziele?.35:k?J.weitere:1),{kraft:J.kraft.griff,wucht:k?.03:.12,ton:k?'':'flut_treffer',spritzt:9})){k++;W.taumeln(h.e);if(d>.7)stossen(h,dx/d,dz/d,Math.min(9,(d-.45)*7*S.zug));}}
  lache(ort,S.lache,S.bleibt);spritzer(ort,26,{weit:4,hoch:5,gross:.06,streu:.5});blut().saeule(ort,{h:1.5,r:.55,dauer:.55});klang('flut_schlag',{ort});W.shake=Math.max(W.shake,k?.30:.20);figur().blitzen(.9);
  dann(.42,()=>{const B=blut();B?.wachsen(false,4.4);},true);dann(.72,()=>heimholen(),true);W.hud();
 }
 function heimholen(){const B=blut();L.griff=null;if(!B||!W.lebendig)return;B.versetzen(null,1);B.arm(null,'ruhe',{steif:1});for(const a of B.arme)a.wuchs=0;B.wachsen(true,2.8);}
 // ---- Fähigkeit: Springflut. Jede Lache schießt auf, dazu rollt ein Ring aus Blut nach außen ----
 function spezial(){
  const S=J.flut;if(!frei()||W.cd>.15||W.pause>0)return;if(W.mp<S.kraft)return W.sagen('Die Springflut braucht '+S.kraft+' Flut');
  W.puffer(null);W.mp-=S.kraft;W.pause=S.pause;W.schwer=true;L.art='flut';L.i=0;L.vor=0;const f=clip('Flut',S.dauer/flott()),t=figur().schlag('Flut'),B=blut();klang('flut_spring');B.arm(null,'hoch',{steif:1.2});B.fuss(1.5);for(const l of lachen){l.d=Math.max(l.d,l.t+2.4);l.bild.d=Math.max(l.bild.d,l.bild.t+2.4);dann(.12+zf()*.2,()=>{l.bild.er=1.6;});}
  W.einschlag(t.schlag*f,springflut);W.schutz=.35;W.hud();
 }
 function springflut(){
  const S=J.flut,a=W.p.position,B=blut();if(!W.aktiv||!B)return;W.schutz=.3;B.arm(null,'ruhe',{steif:2.2});dann(.5,()=>{const q=blut();q?.arm(null,'ruhe',{steif:1});q?.fuss(1);},true);
  loslassen({ort:a.clone(),dir:0,ab:.6,weit:S.weit,halb:3.1416,H:S.hoch,tempo:S.tempo,schaden:S.schaden,stoss:S.stoss,kraft:0,dick:.80});lache(a,1.7,J.welle.bleibt);spritzer(a,30,{weit:5,hoch:5,gross:.06,streu:.5});W.shake=Math.max(W.shake,.42);W.hitstop=Math.max(W.hitstop,.06);figur().blitzen(1.6);klang('flut_schlag',{tempo:.8,laut:1.2});
  const hat=new Set();lachen.filter(l=>l.d-l.t>.2).forEach((l,i)=>{const d=Math.hypot(l.ort.x-a.x,l.ort.z-a.z);dann(.05+d*.055,()=>{const C=blut();if(!C)return;C.saeule(l.ort,{h:S.saeule*(.85+.3*zf()),r:.40*l.r,dauer:.85});l.bild.er=1.5;spritzer(l.ort,14,{weit:2.6,hoch:6.5,gross:.055,streu:l.r*.5});klang('flut_saeule',{ort:l.ort,tempo:.92+zf()*.18});W.shake=Math.max(W.shake,.18);
   for(const h of W.feinde(99,l.ort,l.r+2)){if(hat.has(h.g)||!drin(h.g.position,l,W.radius(h.g)*.7))continue;hat.add(h.g);if(treffen(h,S.eruption,{kraft:0,wucht:.09,spritzt:12})){W.taumeln(h.e);W.heilen(S.heilt);W.hud();}}},true);});W.hud();
 }
 // ---- Ausweichen: er stürzt in sein Blut, gleitet unter allem hindurch und steigt wieder auf ----
 function weichen(){const s=figur();spaeter.splice(0,spaeter.length,...spaeter.filter(q=>q.immer));if(L.griff){L.griff=null;dann(.3,heimholen,true);}L.tauch=0;L.auf=false;L.nr++;L.vor=0;W.schutz=.42;const a=W.p.position;if(s){lache(a,J.tauch.lache,J.tauch.bleibt);spritzer(a,14,{weit:1.8,hoch:3});s.blut.fuss(1.9);}return !!klang('flut_tauch');}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0)L.vor=0;
  for(let i=spaeter.length-1;i>=0;i--){const q=spaeter[i];if(!q.immer&&(q.nr!==u.attackSerial||u.reaction>0||W.dash>0))spaeter.splice(i,1);else if((q.t-=dt)<=0){spaeter.splice(i,1);q.fn();}}
  // Wird der Griff unterbrochen, kehren die Arme zu ihm zurück
  if(L.griff&&(u.reaction>0||W.dash>0)&&W.anim<=0){L.griff=null;dann(.05,heimholen,true);}if(!L.griff&&blut()?.arme[0].feld&&!spaeter.some(q=>q.fn===heimholen||q.immer))heimholen();
  if(L.vor&&W.anim>0){const s=Math.sign(L.vor)*Math.min(Math.abs(L.vor),dt*4.5),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(Math.abs(L.vor)<1e-4)L.vor=0;if(!W.wand(x,z)&&W.begehbar(x,z)){a.x=x;a.z=z;}else L.vor=0;}
  if(L.griff?.z&&lebt(L.griff.z)&&L.griff.t<.30){L.griff.t+=dt;const g=L.griff.z.g.position;L.griff.feld.ort.lerp(g,1-Math.exp(-dt*9));}
  lachenTick(dt);wellenTick(dt);
 }
 function bild(dt,k){
  const s=k.flut,g=W.lauf,u=W.p.userData,tot=!W.lebendig,B=s.blut;let n='Idle_Loop',x={blende:.24};if(L.tauch<9)L.tauch+=dt;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2.2};if(L.tod>.5&&B.arme[0].ziel){B.wachsen(false,.9);B.fuss(0);}}else{L.tod=0;
   if(W.dash>0||L.tauch<.46&&W.anim<=0||L.tauch<.54&&!g.walk&&W.anim<=0){n='Tauchen';x={blende:.04,dauer:.56,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.36,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=u.attackClip;x={blende:.07,dauer:u.attackDuration,serie:u.attackSerial};}
   else if(g.walk)n=g.jog?'Jog_Fwd_Loop':'Walk_Loop';
   if(n==='Idle_Loop'&&/^(Welle|Stoss|Griff|Flut)/.test(s.name)&&(L.halt+=dt)<.12){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;}
  if(!s.dauer(n))n='Idle_Loop';const eilt=n==='Jog_Fwd_Loop';s.spiele(n,x);if(eilt||n==='Walk_Loop')s.aktion.setEffectiveTimeScale(kl(.8+.25*g.speed/s.tempo(n),.8,1.35));
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);
  if(L.tauch<.60){const f=ss(.02,.12,L.tauch)*(1-ss(.30,.50,L.tauch));s.fliessen(Math.min(.97,f),RAB);if(!L.auf&&L.tauch>.31){L.auf=true;const a=W.p.position;spritzer(a,12,{weit:1.6,hoch:3.4});B.fuss(1);}
   if(L.tauch<.34&&dt>0)for(let i=2;i--;){const a=W.p.position;V.hauch(a.x+(zf()-.5)*.7,a.y+.12,a.z+(zf()-.5)*.7,{vx:(zf()-.5)*2,vy:1+zf()*1.8,vz:(zf()-.5)*2,gross:.04+zf()*.03,leben:.55,art:2,farbe:'blut',staerke:1,steigt:6});}}
  else if(L.tauch<8){L.tauch=9;s.fliessen(0);}
  // Die Arme folgen seiner Haltung, solange sie nicht anderswo zuschlagen
  if(!L.griff&&!B.arme[0].feld&&!tot&&dt>0){const zauber=/^(Stoss|Flut)$/.test(n)&&W.anim>0;if(!zauber)for(const a of B.arme){const w1=n==='Welle1'&&a.i===0||n==='Welle2'&&a.i===1;a.art=w1?'vor':n==='Heilen'?'huelle':eilt||n==='Tauchen'?'lauf':'ruhe';a.steif=w1?1.8:1;}
   const unten=L.tauch<.34;for(const a of B.arme){a.ziel=unten?0:1;a.tempo=unten?8:3.2;}}
  const voll=W.mp>=J.flut.kraft;s.glutHell(tot?Math.max(.05,1-L.tod*.5):.85+.25*(voll?1:W.mp/160)+Math.min(.12,(W.schmiede||0)*.02));
  s.nach(dt*halt,{luft:(W.innen?.25:.55)+Math.min(1.2,g.speed*.15)+(L.tauch<.5?1.2:0)});
  if(dt>0&&!tot&&(L.funke-=dt)<=0&&L.tauch>.5){L.funke=voll?.055:.11;const i=zf()<.5?0:1,A=B.arme[i];if(A.wuchs>.9){B.spitze(i,o);if(isFinite(o.x))V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*.3,vy:-.1,vz:(zf()-.5)*.3,gross:.034+zf()*.022,leben:.8,art:2,farbe:'blut',staerke:1,steigt:5});}
   const a=W.p.position,w1=zf()*6.283,R=.5+zf()*.9;V.hauch(a.x+Math.sin(w1)*R,a.y+.2+zf()*.6,a.z+Math.cos(w1)*R,{vx:(zf()-.5)*.4,vy:.5+zf()*.9,vz:(zf()-.5)*.4,gross:.016+zf()*.016,leben:1.2+zf()*.6,art:1,farbe:'blut',staerke:1,steigt:.35});}
  const c=W.anim>0?s.schlag(n):null,t=s.aktion?.time||0,zieht=!!c&&c.ab!==undefined&&t>c.ab&&t<c.schlag+.14;V.spur(dt,0,n==='Stoss'?s.klinge(paar):s.zinken(paar),zieht&&halt===1,W.schmiede>=6?'glut':'blut');V.spur(dt,1,paar2,false,'blut');
 }
 // ---- Verwandlung: das Blut steigt, zwei Arme schließen sich über ihm und reißen auf. Dann zieht er den Dreizack aus der Lache ----
 function szene({neu,q}){
  const B=neu.blut;B.leer();neu.frischBlut();B.wachsen(false,9,true);B.arm(null,'huelle',{steif:.8});B.fuss(0);let hoch=false;
  return {dauer:4.4,bruch:1.50,zoom:.62,farbe:{licht:0xff5a50,wirkung:'blut'},klang:'wandel_f',schrift:'#ff8f86',
   schritte:[[.10,()=>{const p=q();B.lache(p,2.6,9,boden);B.wachsen(true,1.05);hoch=true;}],[.45,()=>B.fuss(2.1)],
    [1.50,()=>{const p=q(),l=B.lache(p,3.1,5.2,boden);l.t=1.2;l.er=1.6;B.arm(null,'hoch',{steif:3.2});B.fuss(1.3);neu.blitzen(1.8);spritzer(p,46,{weit:4.6,hoch:5.4,gross:.07,streu:.5});V.knall(p.x,p.y+1,p.z,{gross:1.5,dauer:.7,art:0,farbe:'blut',hell:.45});for(let i=0;i<5;i++)B.saeule(v.set(p.x+Math.sin(i*1.257)*1.35,p.y,p.z+Math.cos(i*1.257)*1.35),{h:1.9+zf()*.7,r:.24,dauer:.8});W.shake=Math.max(W.shake,.28);}],
    [2.12,()=>{const p=q();spritzer(p,14,{weit:1.6,hoch:4});neu.blitzen(.7);}],[2.42,()=>B.arm(null,'ruhe',{steif:.7})],[2.90,()=>B.arm(null,'hoch',{steif:1})],
    [3.26,()=>{const p=q();B.arm(null,'ruhe',{steif:2.4});neu.blitzen(1.4);spritzer(p,34,{weit:5,hoch:4.6,gross:.06,streu:.5});for(let i=0;i<6;i++)B.saeule(v.set(p.x+Math.sin(i*1.047+.5)*2.1,p.y,p.z+Math.cos(i*1.047+.5)*2.1),{h:2.5+zf()*.6,r:.30,dauer:.95});W.shake=Math.max(W.shake,.34);}],[3.7,()=>{B.arm(null,'ruhe',{steif:1});B.fuss(1);}]],
   bild(dt,t){V.spur(dt,0,neu.zinken(paar),t>2.9&&t<3.3,'blut');}};
 }
 return Object.assign(mod,{bauen,leer,angriff,spezial,weichen,tick,bild,figur,L,GROESSE,szene,lachen,wellen,szeneEnde(){V.spur(.1,0,paar,false,'blut');const B=blut();if(B){B.fuss(1);B.wachsen(true,2.4);B.arm(null,'ruhe',{steif:1});}},klaenge(){W.klang?.flut?.();},
  getroffen(){L.treffer++;return J.haut;},gang:()=>.35,eile:()=>L.drin?J.eile*J.lache.eile:J.eile,nachfluss:()=>J.kraft.nachfluss,
  hud:{klasse:'flut83',tasten:['Welle','Blutarme','Springflut'],weich:'Untertauchen',reserve:()=>'Flut · '+Math.floor(W.mp),bereit:()=>W.mp>=J.flut.kraft},
  probe(an){V.probe(an,W.p.position);const B=blut();if(B&&an){const a=W.p.position;B.lache(a,1,.4,boden);B.saeule(a,{h:.4,r:.1,dauer:.4});}},
  glut(){const s=figur();if(!s)return null;const g=s.glutPaar82??={farbe:'warm',von:.1,knochen:[s.dreizack],enden(i,z){return s.klinge(z);}};g.netz=s.netze.grund;g.sicht=1;return g;}});
}
