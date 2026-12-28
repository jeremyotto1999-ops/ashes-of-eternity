// Der Glutschütze im Spiel ab V. 0.9.53: Aschenbüchse, Kolben und Feuerstoß, Glutkäfer, Rückstoßsprung und die Auswahl der Bewegungen.
// Figur: engine/glutschuetze.js · Wirkungen: engine/wirkung.js · Werte: engine/balance.js GLUT · W ist die Tür zum Hauptprogramm (tuer82).
import {glutschuetzeBauen,schwarmBauen,GROESSE} from './glutschuetze.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random;
export function glutSpiel(W,{T,V,J,HOEHE={},scene}){
 const L={art:'',i:0,ziel:null,folgt:0,vor:0,rueck:0,sprung:9,sprungFeuer:false,nr:0,tod:0,halt:0,lauf:0,treffer:0,brennt:0,takt:0,strahl:0,rauch:0,glimm:0,narbe:0,frei:0,sagte:0},kugeln=[],kaefer=[],spaeter=[],narben=[0,0,0,0],
  v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),r=new T.Vector3(),m=new T.Vector3(),mr=new T.Vector3(),paar=[new T.Vector3(),new T.Vector3()];let schwarm=null,schwarmLaedt=null;
 const figur=()=>W.p.userData.knight?.glutschuetze||null,klang=(n,x)=>W.klang?.spiel(n,x);
 const brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g)))),lebt=h=>W.lebt(h.g,h.e,h.stage),leben=h=>h.e?h.e.life:W.bhp;
 async function bauen(laden,klon){
  const [s]=await Promise.all([glutschuetzeBauen(T,laden,{klon}),schwarmLaden(laden),V.knallLaden()]),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.spiele('Idle_Loop');s.mixer.update(.01);
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,glutschuetze:s,held82:{bild}};
 }
 const schwarmLaden=laden=>schwarmLaedt??=schwarmBauen(T,laden,{scene,zahl:J.kaefer.hoechstens+2}).then(x=>schwarm=x).catch(e=>{schwarmLaedt=null;throw e;});
 function leer(){Object.assign(L,{art:'',i:0,ziel:null,folgt:0,vor:0,rueck:0,sprung:9,sprungFeuer:false,brennt:0});kugeln.length=kaefer.length=spaeter.length=0;narben.fill(0);schwarm?.setze([]);V.ruhe();}
 function clip(n,d){const u=W.p.userData;W.cd=W.anim=d;u.attackClip=n;u.attackDuration=u.attackTotal750=d;u.attackSerial=(u.attackSerial||0)+1;return d/(figur()?.dauer(n)||d);}
 // Nebenereignisse einer Bewegung: verfallen, sobald eine andere beginnt
 const dann=(t,fn)=>spaeter.push({t,fn,nr:W.p.userData.attackSerial});
 const frei=()=>W.frei()&&!!figur(),flott=()=>1+W.attrs[4]*.025,zuZiel=z=>{const a=W.p.position,b=z.g.position;return Math.atan2(b.x-a.x,b.z-a.z);};
 const muendung=()=>{const k=figur(),a=W.p.position;k.muendung(m,mr);if(!isFinite(m.x)||m.distanceTo(a)>3.2){m.set(a.x,a.y+1.2,a.z);mr.set(Math.sin(W.p.rotation.y),0,Math.cos(W.p.rotation.y));}if(!W.sicht(a.x,a.z,m.x,m.z)){m.x=a.x;m.z=a.z;}return m;};
 function angriff(schwer){
  if(!frei())return;if(W.cd>0){if(W.cd<=.34)W.puffer(schwer);return;}
  W.puffer(null);return schwer?stoss():schuss();
 }
 // ---- Aschenbüchse: zwei schwere Kugeln, dann Aschenschrot als Kegel. Jeder Schuss schiebt ihn zurück ----
 function schuss(){
  const i=L.art==='buechse'&&W.kette>0?L.i%3:0,S=i<2?J.schuss:J.schrot,kost=i<2?S.ausdauer[i]:S.ausdauer;if(W.st<kost)return;
  W.st-=kost;W.stPause=.5;L.art='buechse';L.i=i+1;W.kette=1.7;const z=W.ziel(J.schuss.weit),n='Schuss'+(i+1),f=clip(n,(i<2?S.dauer[i]:S.dauer)/flott()),t=figur().schlag(n).schuss*f;L.ziel=z;L.folgt=t;W.schwer=true;
  if(z&&Math.abs(drall(zuZiel(z),W.p.rotation.y))>1.2)W.p.rotation.y=zuZiel(z);
  if(i===2){klang('glut_ansaugen',{tempo:.55/Math.max(.3,t-.04)});dann(t*.3,()=>figur()?.laden(1));}
  W.einschlag(t,()=>i<2?feuer(i,L.ziel):schrot(L.ziel));dann((i<2?.62:.98)*f,()=>klang('glut_laden',{tempo:i===1?1.07:.97}));W.hud();
 }
 function muendungsfeuer(gross,rauch=5){
  figur()?.blitzen(gross>.6?1.3:.9);V.knall(m.x+mr.x*.15,m.y+mr.y*.15,m.z+mr.z*.15,{gross,dauer:.28,art:1,vx:mr.x*1.6,vy:mr.y*1.6,vz:mr.z*1.6,wuchs:.45,hell:1.5});
  for(let j=rauch;j--;)V.hauch(m.x,m.y,m.z,{vx:mr.x*(1.6+j*.9)+(zf()-.5)*1.2,vy:mr.y*2+.3+zf()*.7,vz:mr.z*(1.6+j*.9)+(zf()-.5)*1.2,gross:.24+.07*j,leben:.85+zf()*.5,steigt:.35,staerke:.55});
  for(let j=rauch+3;j--;)V.hauch(m.x,m.y,m.z,{vx:mr.x*(4+zf()*7)+(zf()-.5)*3,vy:mr.y*4+(zf()-.3)*3,vz:mr.z*(4+zf()*7)+(zf()-.5)*3,gross:.03+zf()*.03,leben:.32+zf()*.35,art:1,farbe:'glut',staerke:1,steigt:-1.5});
 }
 function feuer(i,z){
  if(!figur()||!W.aktiv)return;const S=J.schuss,a=W.p.position,wk=W.p.rotation.y;if(z&&!lebt(z))z=null;muendung();
  if(z)r.set(z.g.position.x-m.x,brust(z)-m.y,z.g.position.z-m.z).normalize();else r.set(Math.sin(wk),-.02,Math.cos(wk));mr.copy(r);
  klang('glut_schuss'+(i+1))||W.sound('heavy');muendungsfeuer(.55);L.rueck=S.rueck[i];W.shake=Math.max(W.shake,.13);
  const q={p:V.geschoss(m,r,{farbe:'glut',schweif:2.8,breit:.20,gross:.001}),h:z,n:S.schaden[i],weit:0,rauch:0};
  // Wer schon an der Mündung steht, wird sofort getroffen
  if(z&&Math.hypot(z.g.position.x-a.x,z.g.position.z-a.z)<W.radius(z.g)+1.5){q.p.ort.set(z.g.position.x-r.x*W.radius(z.g)*.5,brust(z),z.g.position.z-r.z*W.radius(z.g)*.5);aufschlag(q,z);}else kugeln.push(q);
 }
 function schrot(z){
  if(!figur()||!W.aktiv)return;const S=J.schrot,a=W.p.position,wk=W.p.rotation.y;muendung();mr.set(Math.sin(wk),.02,Math.cos(wk));klang('glut_schrot')||W.sound('heavy');muendungsfeuer(.95,9);L.rueck=S.rueck;W.shake=Math.max(W.shake,.30);
  // Der Kegel: Feuerballen, die nach außen auslaufen, und ein Fächer aus glühendem Schrot
  for(let j=0;j<7;j++){const q=wk+(j-3)*.135,d=6+zf()*3+(j===3?3:0);V.knall(m.x,m.y-.05,m.z,{gross:.62+zf()*.3,dauer:.42+zf()*.2,art:j%2,vx:Math.sin(q)*d*2.1,vy:(zf()-.4)*1.5,vz:Math.cos(q)*d*2.1,wuchs:.25,hell:1.3});}
  for(let j=0;j<20;j++){const q=wk+(zf()-.5)*S.winkel*2,d=13+zf()*15;V.hauch(m.x,m.y,m.z,{vx:Math.sin(q)*d,vy:(zf()-.55)*3,vz:Math.cos(q)*d,gross:.05+zf()*.04,leben:.40+zf()*.25,art:1,farbe:'glut',staerke:1,steigt:-1});}
  v.set(a.x,W.boden(a.x,a.z),a.z);V.ring(v,1.9,{dauer:.40,staerke:.9});V.wolke(a,6,{hoch:.1,unten:.04,streu:.4,weg:2,gross:.44,leben:.8,staerke:.55});
  let k=0;for(const h of W.feinde(S.weit+1)){const x=h.g.position.x-a.x,zz=h.g.position.z-a.z,d=Math.hypot(x,zz),re=W.radius(h.g);if(d>S.weit+re||Math.abs(h.g.position.y-a.y)>1.8||d>re+.7&&Math.abs(drall(Math.atan2(x,zz),wk))>S.winkel+Math.atan2(re,d)||!W.sicht(a.x,a.z,h.g.position.x,h.g.position.z))continue;
   const n=S.schaden*(1-(1-S.fern)*kl((d-1.8)/(S.weit-1.8),0,1));w.set(x/d,0,zz/d);v.set(h.g.position.x-w.x*re*.6,brust(h),h.g.position.z-w.z*re*.6);if(treffen(h,n,{ort:v,richt:w,laut:!k,glut:k?1:J.kessel.schuss,wucht:.05})){k++;W.taumeln(h.e);}}
  if(k)W.hitstop=Math.max(W.hitstop,.07);
 }
 function treffen(h,n,{ort=null,richt=null,laut=false,glut=1,wucht=.03}={}){
  if(!lebt(h))return false;const vor=leben(h),st=h.stage,hs=W.hitstop,sh=W.shake;W.schlag(h,n);const weg=h.e?h.e.life<=0||h.e.dead760:W.stage!==st||W.bhp<=0;if(!weg&&leben(h)>=vor)return false;
  W.mp=Math.min(100,W.mp+glut);W.hitstop=Math.max(hs,wucht);W.shake=Math.max(sh,.06);if(h.g.position.distanceTo(W.p.position)>W.hetzeAb)W.hetzen(h.e);
  if(ort){for(let j=5;j--;)V.hauch(ort.x,ort.y,ort.z,{vx:(richt?.x||0)*2+(zf()-.5)*4,vy:zf()*3,vz:(richt?.z||0)*2+(zf()-.5)*4,gross:.034,leben:.45,art:1,farbe:'glut',staerke:1,steigt:-2});}
  if(laut)klang('glut_treffer',{ort:h.g.position});W.hud();return true;
 }
 /** Eine Explosion: Bild, Klang, Brandfleck und Flächenschaden. direkt: bekommt vollen Schaden, alle anderen den Anteil rand */
 function sprengen(ort,n,{umkreis,rand,direkt=null,gross=1.25,ton='glut_knall',glut=1,glutRand=1,regen=0}){
  const by=W.boden(ort.x,ort.z);V.knall(ort.x,ort.y,ort.z,{gross,dauer:.80,art:0});V.knall(ort.x,ort.y+.05,ort.z,{gross:gross*.72,dauer:.30,art:1,hell:1.5,wuchs:.55});klang(ton,{ort,tempo:.94+zf()*.14,weit:24});
  for(let j=9;j--;){const q=zf()*6.28,d=2+zf()*4;V.hauch(ort.x,ort.y,ort.z,{vx:Math.sin(q)*d,vz:Math.cos(q)*d,vy:1.5+zf()*4,gross:.035+zf()*.04,leben:.5+zf()*.5,art:j%3?1:2,farbe:j%3?'glut':'staub',staerke:1,steigt:j%3?-2:5});}
  // Glutregen: Brocken steigen hoch auf und fallen als Funken zurück
  for(let j=regen;j--;){const q=zf()*6.28,d=.5+zf()*2.6;V.hauch(ort.x,ort.y+.1,ort.z,{vx:Math.sin(q)*d,vz:Math.cos(q)*d,vy:4.2+zf()*3.4,gross:.028+zf()*.034,leben:.85+zf()*.55,art:1,farbe:'glut',staerke:1,steigt:-9.5});}
  if(ort.y-by<1.6){v.set(ort.x,by,ort.z);V.ring(v,umkreis*1.15,{dauer:.38,farbe:'glut',staerke:.75});const i=L.narbe++%4;V.flaeche(i,v,umkreis*.62,.95,{glut:1.5,farbe:'glut',schnell:16});narben[i]=1.5;}
  let k=0;const l=W.feinde(99,ort,umkreis+1.4);if(direkt&&!l.some(h=>h.g===direkt.g)&&lebt(direkt))l.unshift(direkt);
  for(const h of l){const g=h.g.position,ich=direkt&&h.g===direkt.g;if(!ich&&(Math.hypot(g.x-ort.x,g.z-ort.z)>umkreis+W.radius(h.g)*.6||Math.abs(g.y-by)>1.9||!W.sicht(ort.x,ort.z,g.x,g.z)))continue;w.set(g.x-ort.x,0,g.z-ort.z).normalize();o.set(g.x,brust(h),g.z);if(treffen(h,ich?n:n*rand,{ort:o,richt:w,glut:ich?glut:glutRand}))k++;}
  const d=ort.distanceTo(W.p.position);W.shake=Math.max(W.shake,.16*Math.max(0,1-d/11));return k;
 }
 function aufschlag(q,h){const S=J.schuss,k=J.kessel;v.copy(q.p.ort);V.weg(q.p);sprengen(v.clone(),q.n,{umkreis:S.umkreis,rand:S.rand,direkt:h,gross:1.15,ton:h?'glut_treffer':'glut_knall',glut:k.schuss,glutRand:k.rand});}
 function fliegen(dt){
  for(let i=kugeln.length-1;i>=0;i--){const q=kugeln[i],p=q.p;if(!p.da){kugeln.splice(i,1);continue;}
   if(q.h&&lebt(q.h)){v.set(q.h.g.position.x-p.ort.x,brust(q.h)-p.ort.y,q.h.g.position.z-p.ort.z);if(v.dot(p.richt)>0&&v.lengthSq()>.2)p.richt.lerp(v.normalize(),1-Math.exp(-dt*9)).normalize();else if(v.dot(p.richt)<=0)q.h=null;}
   if(q.weit>J.schuss.weit)p.richt.y-=dt*2.6,p.richt.normalize();
   let rest=J.schuss.tempo*dt,fertig=false;const nah=W.feinde(99,p.ort,3.2);
   while(rest>0&&!fertig){const s=Math.min(.3,rest);rest-=s;q.weit+=s;p.ort.addScaledVector(p.richt,s);const {x,y,z}=p.ort;
    for(const h of nah){const g=h.g.position;if(Math.hypot(g.x-x,g.z-z)>W.radius(h.g)+.22||y<g.y-.1||y>brust(h)+1.1||!lebt(h))continue;aufschlag(q,h);fertig=true;break;}
    if(fertig)break;const by=W.boden(x,z);if(y<by+.08||W.wand(x,z)||q.weit>17){p.ort.addScaledVector(p.richt,-.2);aufschlag(q,null);fertig=true;}}
   if(fertig){kugeln.splice(i,1);continue;}
   // Glühender Kern und eine Ascheschleppe
   V.hauch(p.ort.x,p.ort.y,p.ort.z,{gross:.21,leben:.07,art:1,farbe:'glut',staerke:1,steigt:0});if((q.rauch-=dt)<=0){q.rauch=.022;V.hauch(p.ort.x-p.richt.x*.4,p.ort.y-p.richt.y*.4,p.ort.z-p.richt.z*.4,{vx:(zf()-.5)*.6,vy:.2,vz:(zf()-.5)*.6,gross:.17,leben:.55,steigt:.3,staerke:.42});if(zf()<.5)V.hauch(p.ort.x,p.ort.y,p.ort.z,{vx:(zf()-.5)*2,vy:(zf()-.5)*2,vz:(zf()-.5)*2,gross:.028,leben:.4,art:1,farbe:'glut',staerke:1,steigt:-1.5});}}
 }
 // ---- Nah: der Kolben ins Gesicht, dann Mündung auf die Brust und ein Kegel aus Feuer ----
 function stoss(){
  const i=L.art==='kolben'&&W.kette>0?L.i%2:0,S=i?J.flamme:J.kolben;if(W.st<S.ausdauer)return;W.st-=S.ausdauer;W.stPause=.45;L.art='kolben';L.i=i+1;W.kette=1.2;L.folgt=0;
  const z=W.ziel(4.4),n=i?'Feuerstoss':'Kolben',f=clip(n,S.dauer/flott()),t=figur().schlag(n);if(z)W.p.rotation.y=zuZiel(z);const d=z?Math.hypot(z.g.position.x-W.p.position.x,z.g.position.z-W.p.position.z):99;L.vor=z?kl(d-W.radius(z.g)-(i?1.5:.85),0,i?.7:1.3):i?.15:.3;W.schwer=!!i;
  if(i){L.ziel=z;W.einschlag(t.schuss*f,()=>{if(!W.aktiv||!figur())return;muendung();klang('glut_flamme')||W.sound('heavy');muendungsfeuer(.6,3);L.brennt=(t.brennt-t.schuss)*f;L.brenntVoll=L.brennt;L.takt=0;L.stoesse=0;W.shake=Math.max(W.shake,.14);});}
  else{klang('beil_schwung',{tempo:.8,laut:.85})||W.sound('swing');W.einschlag(t.schlag*f,()=>{if(!W.aktiv)return;let k=0;const a=W.p.position;for(const h of W.nahziele(S.weit,false)){if(W.friedlich(h.e)&&k)continue;const re=W.radius(h.g);w.set(h.g.position.x-a.x,0,h.g.position.z-a.z).normalize();v.set(h.g.position.x-w.x*re*.6,brust(h)+.2,h.g.position.z-w.z*re*.6);if(treffen(h,S.schaden*(k?S.weitere:1),{ort:v,richt:w,glut:k?1:J.kessel.kolben,wucht:.06})){k++;W.taumeln(h.e);V.wolke(v,3,{hoch:.2,unten:-.1,streu:.12,weg:1.2,gross:.30,leben:.45,staerke:.5});}if(k>=2)break;}if(k){klang('glut_kolben',{ort:a});W.shake=Math.max(W.shake,.12);}});}
  W.hud();
 }
 function brennen(dt){
  if(L.brennt<=0)return;const S=J.flamme,u=W.p.userData;if(u.reaction>0||W.dash>0||!figur()){L.brennt=0;return;}
  const a=W.p.position;if(L.ziel&&lebt(L.ziel))W.p.rotation.y+=drall(zuZiel(L.ziel),W.p.rotation.y)*(1-Math.exp(-dt*7));const wk=W.p.rotation.y;L.brennt-=dt;muendung();mr.set(Math.sin(wk),-.05,Math.cos(wk));L.strahl-=dt;
  while(L.strahl<=0){L.strahl+=.030;const q=wk+(zf()-.5)*.62,d=9+zf()*5;V.knall(m.x,m.y,m.z,{gross:.52+zf()*.26,dauer:.34+zf()*.14,art:1,vx:Math.sin(q)*d,vy:(zf()-.45)*2,vz:Math.cos(q)*d,wuchs:.20,hell:1.35});V.hauch(m.x,m.y,m.z,{vx:Math.sin(q)*(6+zf()*8),vy:(zf()-.3)*2.5,vz:Math.cos(q)*(6+zf()*8),gross:.035+zf()*.03,leben:.4+zf()*.3,art:1,farbe:'glut',staerke:1,steigt:.8});}
  figur().blitzen(.35);const takt=L.brenntVoll/S.stoesse;while(L.stoesse<S.stoesse&&(L.brenntVoll-Math.max(0,L.brennt))>=takt*(L.stoesse+.35)){L.stoesse++;let k=0;
   for(const h of W.feinde(S.weit+1)){const x=h.g.position.x-a.x,z=h.g.position.z-a.z,d=Math.hypot(x,z),re=W.radius(h.g);if(d>S.weit+re||Math.abs(h.g.position.y-a.y)>1.8||d>re+.6&&Math.abs(drall(Math.atan2(x,z),wk))>S.winkel+Math.atan2(re,d)*.8||!W.sicht(a.x,a.z,h.g.position.x,h.g.position.z))continue;w.set(x/d,0,z/d);v.set(h.g.position.x-w.x*re*.5,brust(h),h.g.position.z-w.z*re*.5);if(treffen(h,S.schaden,{ort:v,richt:w,glut:k?0:J.kessel.flamme,wucht:.018})){k++;if(L.stoesse===1)W.taumeln(h.e);}}}
 }
 // ---- Glutkäfer: springen aus dem Kessel, suchen sich ein Ziel und zünden ----
 function spezial(){
  const S=J.kaefer;if(!frei()||W.cd>.15||W.pause>0||!schwarm)return;if(W.mp<S.glut)return W.sagen('Die Käfer brauchen '+S.glut+' Glut im Kessel');
  W.puffer(null);L.art='kaefer';L.i=0;L.folgt=0;const f=clip('Kaefer',S.dauer/flott()),t=figur().schlag('Kaefer').auf*f;klang('glut_deckel',{nach:Math.max(0,t-.04)});
  W.einschlag(t,()=>{const k=figur();if(!k||!W.aktiv)return;W.mp=Math.max(0,W.mp-S.glut);W.pause=S.pause;freilassen(S.zahl);klang('glut_kaefer',{nach:.10});W.hud();});W.hud();
 }
 function freilassen(zahl){
  const S=J.kaefer,k=figur();if(!k||!schwarm)return;k.deckel(1.9,9);L.frei=.55;k.schacht(o);const a=W.p.position;if(!isFinite(o.x)||o.distanceTo(a)>3)o.set(a.x,a.y+1.5,a.z);
  V.knall(o.x,o.y+.1,o.z,{gross:.5,dauer:.4,art:0,vy:2,hell:1.3});V.wolke(o,5,{hoch:.1,unten:0,streu:.1,weg:.8,auf:1.6,gross:.28,leben:.9,staerke:.55});for(let j=10;j--;)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*3,vy:2+zf()*3,vz:(zf()-.5)*3,gross:.03+zf()*.03,leben:.8,art:1,farbe:'glut',staerke:1,steigt:-1});
  for(let zuviel=kaefer.filter(q=>!q.weg).length+zahl-S.hoechstens;zuviel>0;zuviel--)zuenden(kaefer.find(q=>!q.weg&&q.lage!=='flug')||kaefer.find(q=>!q.weg));
  const feinde=W.feinde(S.sicht+2);for(let i=0;i<zahl;i++){const h=feinde.length?feinde[i%feinde.length]:null,wk=(h?zuZiel(h):W.p.rotation.y)+(i-(zahl-1)/2)*.62,s=1.5+zf()*1.0;let x=a.x+Math.sin(wk)*s*1.15,z=a.z+Math.cos(wk)*s*1.15;if(!gangbar(x,z,a.x,a.z)){x=a.x+Math.sin(wk)*.5;z=a.z+Math.cos(wk)*.5;if(!gangbar(x,z,a.x,a.z)){x=a.x;z=a.z;}}
   kaefer.push({ort:o.clone(),von:o.clone(),nach:new T.Vector3(x,W.boden(x,z),z),t:-i*.035,lage:'flug',blick:wk,neig:0,roll:0,gross:.585+zf()*.105,phase:zf()*6,tempo:1,glut:1,zittern:0,alter:0,ziel:h,seite:zf()<.5?-1:1,eil:.88+zf()*.26,platz:i,such:zf()*.2,rauch:0});}
 }
 const gangbar=(x,z,x0,z0)=>!W.wand(x,z)&&W.begehbar(x,z)&&W.sicht(x0,z0,x,z)&&Math.abs(W.boden(x,z)-W.boden(x0,z0))<.8;
 function zuenden(q){if(!q||q.weg)return;q.weg=true;const S=J.kaefer;v.copy(q.ort);v.y+=.28;sprengen(v.clone(),S.schaden,{umkreis:S.umkreis,rand:S.rand,direkt:q.nahe||null,gross:1.05,glut:0,glutRand:0,regen:16});}
 function krabbeln(dt){
  if(!kaefer.length){if(schwarm?.netz.visible)schwarm.setze([]);return;}const S=J.kaefer,a=W.p.position;let feinde=null;
  for(const q of kaefer){q.alter+=dt;
   if(q.lage==='flug'){q.t+=dt;const f=kl(q.t/.46,0,1);q.ort.lerpVectors(q.von,q.nach,f);q.ort.y+=Math.sin(f*Math.PI)*.95;q.neig=-1.2+f*1.4;q.roll=Math.sin(f*9+q.phase)*.7;q.phase+=dt*26;q.glut=1.5;if(q.t<0){q.ort.copy(figur()?.schacht(w)||q.von);q.klein=.01;}else q.klein=Math.min(1,.45+f);if(f>=1){q.lage='lauf';q.neig=q.roll=0;q.klein=1;q.huepf=.12;V.wolke(q.ort,1,{hoch:.05,unten:.02,streu:.05,weg:.6,gross:.2,leben:.45,staerke:.45});}continue;}
   if(q.lage==='zuender'){q.t-=dt;const k=1-Math.max(0,q.t)/.30;q.glut=1.4+k*2.2;q.zittern=.4+k;q.tempo=.2;q.gross0??=q.gross;q.gross=q.gross0*(1+.35*k*k);if(q.t<=0)zuenden(q);continue;}
   if(q.ziel&&!lebt(q.ziel))q.ziel=null;
   if((q.such-=dt)<=0){q.such=.25+zf()*.1;feinde??=W.feinde(S.sicht+4,q.ort,99);if(!q.ziel){let best=null,bw=99;for(const h of feinde){const d=Math.hypot(h.g.position.x-q.ort.x,h.g.position.z-q.ort.z);if(d>S.sicht||Math.abs(h.g.position.y-q.ort.y)>2.2)continue;const n=kaefer.filter(k=>k!==q&&k.ziel?.g===h.g).length,g=d+n*2.2+(W.sicht(q.ort.x,q.ort.z,h.g.position.x,h.g.position.z)?0:6);if(g<bw){bw=g;best=h;}}if(best&&bw<S.sicht+4)q.ziel=best;}}
   // Ohne Gegner trippeln sie hinter ihm her und verglühen nach einer Weile
   let zx,zz,halt=0;if(q.ziel){zx=q.ziel.g.position.x;zz=q.ziel.g.position.z;}else{const n=q.platz*1.26+q.alter*.12,rr=1.1+.35*(q.platz%2);zx=a.x+Math.sin(n+3.14)*rr;zz=a.z+Math.cos(n+3.14)*rr;halt=.25;if(q.alter>S.lebt){q.weg=true;V.wolke(q.ort,3,{hoch:.1,unten:.05,streu:.08,weg:.4,gross:.26,leben:.9,staerke:.6});continue;}if(q.ort.distanceTo(a)>14){q.weg=true;continue;}}
   const dx=zx-q.ort.x,dz=zz-q.ort.z,d=Math.hypot(dx,dz),will=Math.atan2(dx,dz)+(q.ziel?Math.sin(q.alter*4.2+q.phase*.01+q.platz)*.34*kl(d-1,0,1):0);
   if(q.ziel&&d<W.radius(q.ziel.g)+.62){q.lage='zuender';q.t=.30;q.nahe=q.ziel;if(zf()<.5)klang('zischen',{ort:q.ort,laut:.35,tempo:1.5,dauer:.35});continue;}
   if(d>halt){const eil=(q.ziel?S.tempo:Math.min(S.tempo,1.2+d*2.2))*q.eil;let gut=false;q.blick+=drall(will,q.blick)*(1-Math.exp(-dt*11));
    for(const neb of [0,.6,-.6,1.2,-1.2,1.9,-1.9]){const wk=(neb?will:q.blick)+neb*q.seite,s=Math.min(d,eil*dt),x=q.ort.x+Math.sin(wk)*s,z=q.ort.z+Math.cos(wk)*s;if(W.wand(x+Math.sin(wk)*.16,z+Math.cos(wk)*.16)||!W.begehbar(x,z)||Math.abs(W.boden(x,z)-q.ort.y)>.7)continue;q.ort.x=x;q.ort.z=z;if(neb){q.blick+=drall(wk,q.blick)*(1-Math.exp(-dt*14));if(Math.abs(neb)>1.5&&zf()<dt)q.seite*=-1;}gut=true;break;}
    q.klemmt=gut?0:(q.klemmt||0)+dt;if(q.klemmt>.8){if(q.ziel)zuenden(q);else q.weg=true;continue;}q.tempo+=((gut?1:0)-q.tempo)*(1-Math.exp(-dt*14));q.phase+=dt*eil*9.5;}
   else{q.tempo*=Math.exp(-dt*10);q.phase+=dt*2;}
   for(const k of kaefer)if(k!==q&&k.lage==='lauf'){const x=q.ort.x-k.ort.x,z=q.ort.z-k.ort.z,e=Math.hypot(x,z);if(e<.62&&e>.001){const s=(.62-e)*Math.min(1,dt*7);const nx=q.ort.x+x/e*s,nz=q.ort.z+z/e*s;if(!W.wand(nx,nz)&&W.begehbar(nx,nz)){q.ort.x=nx;q.ort.z=nz;}}}
   q.ort.y=W.boden(q.ort.x,q.ort.z)+.012;q.glut=1.05+.30*Math.sin(q.alter*7+q.platz);q.zittern=0;if(q.tempo>.4&&(q.spur=(q.spur||0)-dt)<=0){q.spur=.075+zf()*.05;const s=(zf()-.5)*.16;V.hauch(q.ort.x-Math.sin(q.blick)*.16+Math.cos(q.blick)*s,q.ort.y+.035,q.ort.z-Math.cos(q.blick)*.16-Math.sin(q.blick)*s,{vx:0,vy:.02,vz:0,gross:.026+zf()*.022,leben:.75+zf()*.5,art:1,farbe:'glut',staerke:.75,steigt:0});}if((q.rauch-=dt)<=0){q.rauch=.10+zf()*.1;V.hauch(q.ort.x,q.ort.y+.16,q.ort.z,{vx:(zf()-.5)*.6,vy:.5+zf()*.8,vz:(zf()-.5)*.6,gross:.020+zf()*.014,leben:.5,art:1,farbe:'glut',staerke:.9,steigt:.3});}
  }
  for(let i=kaefer.length-1;i>=0;i--)if(kaefer[i].weg)kaefer.splice(i,1);
  schwarm?.setze(kaefer.map(q=>({...q,gross:q.gross*(q.klein??1)})));
 }
 // ---- Ausweichen: ein Schuss in den Boden, der Rückstoß trägt ihn ----
 function weichen(richt){L.sprung=0;L.sprungFeuer=true;L.nr++;L.vor=L.folgt=L.rueck=0;L.brennt=0;return !!klang('rutschen',{laut:.95,tempo:.92});}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0){L.vor=L.folgt=L.rueck=0;}
  for(let i=spaeter.length-1;i>=0;i--){const q=spaeter[i];if(q.nr!==u.attackSerial||u.reaction>0||W.dash>0)spaeter.splice(i,1);else if((q.t-=dt)<=0){spaeter.splice(i,1);q.fn();}}
  if(L.folgt>0){L.folgt-=dt;if(L.ziel&&lebt(L.ziel)){const d=drall(zuZiel(L.ziel),W.p.rotation.y);W.p.rotation.y+=d*(1-Math.exp(-dt*(L.folgt<.1?6:16)));}}
  const schieben=(s,wk)=>{const x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;if(W.wand(x,z)||!W.begehbar(x,z))return false;a.x=x;a.z=z;return true;};
  if(L.vor>0){const s=Math.min(L.vor,dt*7);L.vor-=s;if(!schieben(s,W.p.rotation.y))L.vor=0;}
  if(L.rueck>.004){const s=L.rueck*(1-Math.exp(-dt*11));L.rueck-=s;if(!schieben(s,W.p.rotation.y+Math.PI))L.rueck=0;else if(L.rueck>.2&&zf()<.5)V.wolke(a,1,{hoch:.05,unten:.03,streu:.2,weg:.6,gross:.3,leben:.6,staerke:.5});}
  narben.forEach((t,i)=>{if(t>0){narben[i]=t-dt;V.flaechen[i].q=Math.max(.05,t);if(t-dt<=0)V.flaeche(i,null,V.flaechen[i].r,0,{glut:.05,farbe:'glut',schnell:2.2});}});
  fliegen(dt);brennen(dt);krabbeln(dt);
 }
 function bild(dt,k){
  const s=k.glutschuetze,g=W.lauf,u=W.p.userData,tot=!W.lebendig;let n='Idle_Loop',x={blende:.18};if(L.sprung<9)L.sprung+=dt;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2};}else{L.tod=0;
   if(W.dash>0||L.sprung<.42||L.sprung<.58&&!g.walk&&W.anim<=0){n='Sprung';x={blende:.04,dauer:.60,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.36,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=u.attackClip;x={blende:.07,dauer:u.attackDuration,serie:u.attackSerial};}
   else if(g.walk)n=g.jog?'Jog_Fwd_Loop':'Walk_Loop';
   if(n==='Idle_Loop'&&/^(Schuss|Kolben|Feuer|Kaefer)/.test(s.name)&&(L.halt+=dt)<.10){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;}
  if(!s.dauer(n))n='Idle_Loop';const vor=s.aktion?.time||0,geht=/Walk|Jog/.test(n);s.spiele(n,x);if(geht){const q=kl(g.speed/s.tempo(n),.45,1.6);L.lauf=L.lauf?L.lauf+(q-L.lauf)*(1-Math.exp(-dt*17)):q;s.aktion.setEffectiveTimeScale(L.lauf);}
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);
  if(W.aktiv&&g.walk&&W.dash<=0&&geht&&dt>0){const d=s.aktion.getClip().duration,a=vor/d,e=s.aktion.time/d;if([.02,.52].some(q=>e>=a?q>a&&q<=e:q>a||q<=e)){W.schritt(n==='Jog_Fwd_Loop');s.deckel(0,1.1);}}
  if(L.frei>0&&(L.frei-=dt)<=0)s.deckel(0);
  s.glut=Math.min(1,(W.schmiede||0)*.07);s.glutHell(.45+.55*Math.min(1,W.mp/J.kaefer.glut));s.nach(dt,{luft:(W.innen?.25:.6)+Math.min(1,g.speed*.14)+(L.sprung<.4?1.2:0)});
  if(L.sprungFeuer&&L.sprung>.03){L.sprungFeuer=false;const a=W.p.position,by=W.boden(a.x,a.z);v.set(a.x,by,a.z);V.wolke(v,5,{hoch:.18,unten:0,streu:.30,weg:1.1,gross:.42,leben:.6,staerke:.45});for(let j=9;j--;){const q=zf()*6.28,d=.8+zf()*1.8;V.hauch(a.x,by+.08,a.z,{vx:Math.sin(q)*d,vz:Math.cos(q)*d,vy:1+zf()*2,gross:.026+zf()*.02,leben:.4+zf()*.35,art:1,farbe:'glut',staerke:.9,steigt:-4});}}
  // Der Schornstein raucht, die Glut im Rost glimmt
  if((L.rauch-=dt)<=0&&dt>0&&!tot){L.rauch=.17+zf()*.16;s.rauch(o);if(isFinite(o.x)&&o.distanceTo(W.p.position)<4){V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*.25,vy:.55,vz:(zf()-.5)*.25,gross:.13,leben:1.25,steigt:.42,staerke:.34});if(zf()<.55)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*.6,vy:.8+zf()*.6,vz:(zf()-.5)*.6,gross:.018+zf()*.012,leben:1.1,art:1,farbe:'glut',staerke:.9,steigt:.3});}}
  const c=W.anim>0&&n==='Kolben'?s.schlag(n):null,t=s.aktion?.time||0;V.spur(dt,0,s.kolben(paar),!!c&&t>c.ab&&t<c.schlag+.09&&halt===1,W.schmiede>=6?'glut':'stahl');
 }
 return {bauen,leer,angriff,spezial,weichen,tick,bild,figur,laeuft:()=>false,L,kaefer,kugeln,GROESSE,freilassen,krabbeln,muendungsfeuer,muendung,sprengen,
  getroffen(){L.treffer++;L.brennt=0;},probe(an){V.probe(an,W.p.position);schwarm?.probe(an,W.p.position);},
  // für die Schmiede: der Lauf glüht vom zweiten Messingring bis zur Krone
  glut(){const s=figur();if(!s)return null;const g=s.glutPaar82??={farbe:'warm',von:0,knochen:[s.buechse],enden(i,z){return s.klinge(0,'grund',z);},lauf:(j,p)=>kl((-p.y-.02)/.62,-.4,1)};g.netz=s.netze.grund;g.sicht=1;return g;}};
}
