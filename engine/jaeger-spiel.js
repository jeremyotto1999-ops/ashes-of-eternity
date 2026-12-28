// Der Jäger im Spiel ab V. 0.9.52: Pfeilkette, Beil, Pfeilregen, Rutschen und die Auswahl der Bewegungen.
// Figur: engine/jaeger.js · Wirkungen: engine/wirkung.js · Werte: engine/balance.js JAEGER · W ist die Tür zum Hauptprogramm (tuer82).
import {jaegerBauen,GROESSE} from './jaeger.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b));
export function jaegerSpiel(W,{T,V,warnung=null,J,HOEHE={}}){
 const L={art:'',i:0,ziel:null,folgt:0,vor:0,rutsch:9,nr:0,tod:0,halt:0,lauf:0,laeufer:0,beinG:0,regen:null,staub:0,treffer:0},pfeile=[],v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),r=new T.Vector3(),paar=[new T.Vector3(),new T.Vector3()],auf=new T.Vector3(0,1,0),sa=new T.Vector3(),sb=new T.Vector3();
 const figur=()=>W.p.userData.knight?.jaeger||null,klang=(n,x)=>W.klang?.spiel(n,x);
 const brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g)))),lebt=h=>W.lebt(h.g,h.e,h.stage),leben=h=>h.e?h.e.life:W.bhp;
 async function bauen(laden,klon){
  const s=await jaegerBauen(T,laden,{klon}),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.spiele('Idle_Loop');s.mixer.update(.01);
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,jaeger:s,held82:{bild}};
 }
 function leer(){if(L.regen?.mal)warnung.weg(L.regen.mal);Object.assign(L,{art:'',i:0,ziel:null,folgt:0,vor:0,rutsch:9,regen:null});pfeile.length=0;V.ruhe();}
 function clip(n,d){const u=W.p.userData;W.cd=W.anim=d;u.attackClip=n;u.attackDuration=u.attackTotal750=d;u.attackSerial=(u.attackSerial||0)+1;return d/(figur()?.dauer(n)||d);}
 const frei=()=>W.frei()&&!!figur(),flott=()=>1+W.attrs[4]*.025,zuZiel=z=>{const a=W.p.position,b=z.g.position;return Math.atan2(b.x-a.x,b.z-a.z);};
 function angriff(schwer){
  if(!frei())return;if(W.cd>0){if(W.cd<=.30)W.puffer(schwer);return;}
  W.puffer(null);return schwer?hieb():schuss();
 }
 // ---- Bogen: zwei schnelle Schüsse, dann kniet er sich hin und schickt drei Pfeile auf einmal ----
 function schuss(){
  const S=J.schuss,i=L.art==='bogen'&&W.kette>0?L.i%3:0;if(W.st<S.ausdauer[i])return;
  W.st-=S.ausdauer[i];W.stPause=.45;L.art='bogen';L.i=i+1;W.kette=1.3;
  const z=W.ziel(S.weit),n='Schuss'+(i+1),f=clip(n,S.dauer[i]/flott()),zug=figur().schlag(n).zug;L.ziel=z;L.folgt=zug[1]*f;W.schwer=i===2;
  if(z&&Math.abs(drall(zuZiel(z),W.p.rotation.y))>1.2)W.p.rotation.y=zuZiel(z);
  klang(i===2?'pfeil_spannen':'pfeil_griff',{tempo:i===1?1.08:1});
  W.einschlag(zug[1]*f,()=>loslassen(i,L.ziel));W.hud();
 }
 function loslassen(i,z){
  const k=figur();if(!k||!W.aktiv)return;const S=J.schuss,a=W.p.position,wk=W.p.rotation.y;if(z&&!lebt(z))z=null;
  k.pfeilStart(o,r);if(!isFinite(o.x)||o.distanceTo(a)>3)o.set(a.x,a.y+1.35,a.z);if(!W.sicht(a.x,a.z,o.x,o.z)){o.x=a.x;o.z=a.z;}
  klang(i===2?'pfeil_salve':'pfeil_schuss')||W.sound('swing');
  const ziele=[z];if(i===2){const rest=z?W.feinde(S.weit+1.5).filter(h=>h.g!==z.g&&h.g.position.distanceTo(z.g.position)<4&&W.sicht(a.x,a.z,h.g.position.x,h.g.position.z)):[];ziele.push(rest[0]||z,rest[1]||z);}
  ziele.forEach((h,j)=>{const faecher=j?(j===1?.13:-.13):0;if(h)r.set(h.g.position.x-o.x,brust(h)-o.y,h.g.position.z-o.z).normalize();else r.set(Math.sin(wk),0,Math.cos(wk));if(faecher)r.applyAxisAngle(auf,faecher);
   // Wer direkt vor ihm steht, wird sofort getroffen: die Pfeilspitze wäre sonst schon hinter ihm
   if(h&&Math.hypot(h.g.position.x-a.x,h.g.position.z-a.z)<W.radius(h.g)+1.05){const p=V.geschoss(o,r,{farbe:'wind'});p.ort.set(h.g.position.x-r.x*W.radius(h.g)*.5,brust(h),h.g.position.z-r.z*W.radius(h.g)*.5);if(treffen(h,S.schaden[i],{ort:p.ort,richt:r}))V.stecken(p,2.2,h.g);else V.weg(p);return;}
   const p=V.geschoss(o,r,{farbe:W.schmiede>=6?'glut':'wind',schweif:i===2?3.4:2.6,breit:i===2?.115:.085,gross:1.3});pfeile.push({p,h,n:S.schaden[i],v:S.tempo,weit:0,max:S.weit+2.5});});
  // Die Sehne schlägt Luft weg: ein kurzer, blasser Hauch, beim dritten Schuss Staub am knienden Bein
  sa.copy(o);sb.copy(o).addScaledVector(r,i===2?1.9:1.2);V.strahl(sa,sb,{breit:i===2?.17:.10,dauer:.13,farbe:'wind',kraft:.9});V.kranz(o,i===2?6:3,{lang:i===2?.55:.32,innen:.12,breit:.035,dauer:.12,farbe:'wind',richt:r});
  for(let j=i===2?5:2;j--;)V.hauch(o.x,o.y,o.z,{vx:r.x*(2+j)+(Math.random()-.5),vy:(Math.random()-.4)*.8,vz:r.z*(2+j)+(Math.random()-.5),gross:.16+.05*j,leben:.32,steigt:.1,staerke:.30,farbe:'wind'});
  if(i===2){V.wolke(a,5,{hoch:.1,unten:.04,streu:.4,weg:1.5,gross:.36,leben:.7,staerke:.5});W.shake=Math.max(W.shake,.07);}
 }
 function treffen(h,n,{ort=null,richt=null,still=false,beil=false}={}){
  if(!lebt(h))return false;const vor=leben(h),st=h.stage,hs=W.hitstop,sh=W.shake;W.schlag(h,n);const weg=h.e?h.e.life<=0||h.e.dead760:W.stage!==st||W.bhp<=0;if(!weg&&leben(h)>=vor)return false;
  W.mp=Math.min(100,W.mp+(beil?J.koecher.beil:J.koecher.pfeil));if(!beil){W.hitstop=Math.max(hs,still?.012:.030);W.shake=Math.max(sh,.06);if(h.g.position.distanceTo(W.p.position)>W.hetzeAb)W.hetzen(h.e);}
  if(ort){for(let j=beil?6:3;j--;)V.hauch(ort.x,ort.y,ort.z,{vx:-(richt?.x||0)*2+(Math.random()-.5)*3.4,vy:Math.random()*2.2,vz:-(richt?.z||0)*2+(Math.random()-.5)*3.4,gross:beil?.034:.026,leben:.34,art:1,farbe:'stahl',staerke:.9,steigt:-1.5});V.wolke(ort,beil?3:2,{hoch:.2,unten:-.1,streu:.12,weg:.9,gross:beil?.34:.24,leben:.45,staerke:.42});wunde(ort,richt,beil);}
  if(!still&&!beil)klang('pfeil_treffer',{ort:h.g.position});W.hud();return true;
 }
 // Beil: ein langer Schnitt quer durch den Leib und Splitter. Pfeil: ein schmaler Stich, der hinten austritt
 function wunde(ort,richt,beil){const q=richt||r;
  if(beil){const i=(L.i+2)%3,s=i===1?-1:1;sa.set(-q.z*s,i===2?1.15:.62,q.x*s).multiplyScalar(i===2?.95:.80);sb.copy(ort).sub(sa);sa.add(ort);V.strahl(sa,sb,{breit:i===2?.26:.19,dauer:i===2?.24:.18,farbe:W.schmiede>=6?'glut':'stahl',kraft:1.25});V.kranz(ort,i===2?6:4,{lang:i===2?.75:.5,breit:.05,dauer:.16,farbe:'blut',richt:q});
   for(let j=i===2?10:6;j--;)V.hauch(ort.x,ort.y,ort.z,{vx:q.x*2.4+(Math.random()-.5)*3.2,vy:.8+Math.random()*2.6,vz:q.z*2.4+(Math.random()-.5)*3.2,gross:.020+Math.random()*.030,leben:.55,art:2,farbe:'blut',steigt:6,staerke:1});V.wolke(ort,3,{hoch:.25,unten:-.15,streu:.1,weg:1.3,gross:.30,leben:.42,staerke:.75,farbe:'blut'});}
  else{sa.copy(ort).addScaledVector(q,-.25);sb.copy(ort).addScaledVector(q,.95);V.strahl(sa,sb,{breit:.085,dauer:.15,farbe:W.schmiede>=6?'glut':'wind',kraft:1.2});V.kranz(ort,3,{lang:.32,breit:.035,dauer:.12,farbe:'stahl'});for(let j=4;j--;)V.hauch(ort.x,ort.y,ort.z,{vx:q.x*3+(Math.random()-.5)*2,vy:.5+Math.random()*1.6,vz:q.z*3+(Math.random()-.5)*2,gross:.018+Math.random()*.02,leben:.45,art:2,farbe:'blut',steigt:6,staerke:1});}
 }
 function einstich(q,x,y,z,hart){const p=q.p;p.ort.set(x,y,z);V.stecken(p,hart?2.4:1.15+Math.random()*.5);V.wolke(p.ort,hart?3:1,{hoch:.08,unten:0,streu:.08,weg:.8,gross:.22,leben:.5,staerke:.42});if(hart)klang('pfeil_boden',{ort:p.ort});}
 function fliegen(dt){
  for(let i=pfeile.length-1;i>=0;i--){const q=pfeile[i],p=q.p;if(!p.da){pfeile.splice(i,1);continue;}
   if(q.h&&lebt(q.h)){v.set(q.h.g.position.x-p.ort.x,brust(q.h)-p.ort.y,q.h.g.position.z-p.ort.z);if(v.dot(p.richt)>0&&v.lengthSq()>.2)p.richt.lerp(v.normalize(),1-Math.exp(-dt*13)).normalize();else if(v.dot(p.richt)<=0)q.h=null;}
   if(q.weit>q.max)p.richt.y-=dt*3.2,p.richt.normalize();
   let rest=q.v*dt,fertig=false;const nah=q.regen?null:W.feinde(99,p.ort,3.5);
   while(rest>0&&!fertig){const s=Math.min(.32,rest);rest-=s;q.weit+=s;p.ort.addScaledVector(p.richt,s);const x=p.ort.x,y=p.ort.y,z=p.ort.z;
    if(nah)for(const h of nah){const g=h.g.position;if(q.hat===h.g||Math.hypot(g.x-x,g.z-z)>W.radius(h.g)+.12||y<g.y-.1||y>brust(h)*1+1.1||!lebt(h))continue;q.hat=h.g;
      if(treffen(h,q.n,{ort:p.ort,richt:p.richt})&&lebt(h)){p.ort.addScaledVector(p.richt,W.radius(h.g)*.35);V.stecken(p,2.6,h.g);}else V.weg(p);fertig=true;break;}
    if(fertig)break;const by=W.boden(x,z);if(y<by+.02){einstich(q,x,by+.03,z,!q.regen);fertig=true;}else if(!q.regen&&W.wand(x,z)){einstich(q,x,y,z,true);fertig=true;}else if(q.weit>26){V.weg(p);fertig=true;}}
   if(fertig)pfeile.splice(i,1);}
 }
 // ---- Beil: zwei schnelle Hiebe, dann ein Sprung mit Spalthieb ----
 function hieb(){
  const S=J.beil,i=L.art==='beil'&&W.kette>0?L.i%3:0;if(W.st<S.ausdauer[i])return;
  W.st-=S.ausdauer[i];W.stPause=.45;L.art='beil';L.i=i+1;W.kette=1.2;L.folgt=0;const z=W.ziel(4.2),n='Hieb'+(i+1),f=clip(n,S.dauer[i]/flott()),t=figur().schlag(n);
  if(z)W.p.rotation.y=zuZiel(z);const d=z?Math.hypot(z.g.position.x-W.p.position.x,z.g.position.z-W.p.position.z):99;L.vor=z?kl(d-W.radius(z.g)-.90,0,[1,.8,1.9][i]):[.25,.2,.8][i];W.schwer=i===2;
  W.klang?.treffen?.('beil_schwung',t.schlag*f,{tempo:i===2?.86:1,laut:i===2?1.15:1})||W.sound('swing');
  W.einschlag(t.schlag*f,()=>{if(!W.aktiv)return;let k=0;const a=W.p.position,wk=W.p.rotation.y,H=W.nahziele(i===2?S.weit+.25:S.weit,i===2);for(const h of H){if(W.friedlich(h.e)&&k)continue;w.set(h.g.position.x-a.x,0,h.g.position.z-a.z).normalize();v.set(h.g.position.x-w.x*W.radius(h.g)*.6,brust(h),h.g.position.z-w.z*W.radius(h.g)*.6);if(treffen(h,S.schaden[i]*(k?S.weitere:1),{ort:v,richt:w,beil:true,still:k>0})){k++;if(i===2)W.taumeln(h.e);}if(k>=S.ziele[i])break;}
   if(k)klang(i===2?'beil_schwer':'beil_treffer',{ort:a});W.hitstop=Math.max(W.hitstop,k?i===2?.135:.085:0);if(k)W.shake=Math.max(W.shake,i===2?.30:.15);
   if(i===2){const x=a.x+Math.sin(wk)*1.05,zz=a.z+Math.cos(wk)*1.05;v.set(x,W.boden(x,zz),zz);if(Math.abs(v.y-a.y)<.7){V.ring(v,1.7,{dauer:.42,staerke:.9});V.wolke(v,7,{hoch:.1,unten:.05,streu:.35,weg:2.1,gross:.42,leben:.75,staerke:.6});for(let j=8;j--;){const q=Math.random()*6.28;V.hauch(v.x,v.y+.05,v.z,{vx:Math.sin(q)*2.4,vz:Math.cos(q)*2.4,vy:2+Math.random()*2.4,gross:.035+Math.random()*.035,leben:.7,art:2,steigt:5,staerke:1});}W.shake=Math.max(W.shake,k?.24:.12);if(!k)klang('beil_schwer',{laut:.55,tempo:.9});}}
  });W.hud();
 }
 // ---- Pfeilregen: ein Büschel Pfeile nach oben, kurz darauf prasselt es auf die Fläche ----
 function spezial(){
  const S=J.regen;if(!frei()||W.cd>.15||W.pause>0||L.regen)return;if(W.mp<S.koecher)return W.sagen('Der Pfeilregen braucht '+S.koecher+' Pfeile im Köcher');
  W.puffer(null);const z=W.ziel(S.weit),f=clip('Regen',S.dauer/flott()),zug=figur().schlag('Regen').zug;L.art='bogen';L.i=0;L.ziel=z;L.folgt=zug[1]*f;if(z)W.p.rotation.y=zuZiel(z);W.schwer=true;klang('pfeil_spannen',{tempo:.9,laut:1.1});
  W.einschlag(zug[1]*f,()=>{const k=figur();if(!k||!W.aktiv)return;W.mp=Math.max(0,W.mp-S.koecher);W.pause=S.pause;const a=W.p.position,wk=W.p.rotation.y,y=new T.Vector3();if(L.ziel&&lebt(L.ziel))y.copy(L.ziel.g.position);else{let d=5;while(d>1.5&&!W.sicht(a.x,a.z,a.x+Math.sin(wk)*d,a.z+Math.cos(wk)*d))d-=.5;y.set(a.x+Math.sin(wk)*d,a.y,a.z+Math.cos(wk)*d);}y.y=W.boden(y.x,y.z);if(Math.abs(y.y-a.y)>3)y.y=a.y;
   k.pfeilStart(o,r);klang('pfeil_salve',{tempo:1.06});klang('pfeil_himmel',{nach:.10});for(let j=0;j<5;j++){r.set(Math.sin(wk)*.30+(j-2)*.07,1,Math.cos(wk)*.30+(Math.random()-.5)*.12).normalize();const p=V.geschoss(o,r,{farbe:'wind',schweif:3.4,breit:.10});pfeile.push({p,h:null,n:0,v:27,weit:0,max:99,regen:true});}
   for(let j=5;j--;)V.hauch(o.x,o.y+.2,o.z,{vy:2.4+j,vx:(Math.random()-.5),vz:(Math.random()-.5),gross:.24,leben:.45,staerke:.32,farbe:'wind'});
   L.regen={ort:y,t:-S.faellt,takt:0,wurf:0,n:0,laut:0,hat:0,stage:W.stage};if(warnung)L.regen.mal=warnung.neu({x:y.x,z:y.z,y:y.x<14?y.y:undefined,r:S.radius,wie:['jagd','wind'],held:true});else V.flaeche(0,y,S.radius,1,{art:1,glut:.02,farbe:'wind',schnell:9});});W.hud();
 }
 function regnen(dt){
  const R=L.regen;if(!R)return;const S=J.regen,q=R.ort;R.t+=dt;const l=V.flaechen[0];if(R.mal)R.mal.v=Math.min(1,1+R.t/S.faellt);else l.q=R.t<0?1+R.t/S.faellt:1.1;
  // Die ersten Pfeile sind schon unterwegs, bevor der Schaden beginnt
  if(R.t>-.24&&R.t<S.lang-.2){R.wurf-=dt;while(R.wurf<=0){R.wurf+=S.takt/6;const w1=Math.random()*6.283,d=Math.sqrt(Math.random())*S.radius*.96;let x=q.x+Math.sin(w1)*d,z=q.z+Math.cos(w1)*d;r.set(.20,-1,.13).normalize();const by=W.boden(x,z);o.set(x,by,z).addScaledVector(r,-7.2);const p=V.geschoss(o,r,{farbe:'wind',schweif:3.0,breit:.075,gross:1.25});pfeile.push({p,h:null,n:0,v:28,weit:0,max:99,regen:true});}}
  if(R.t>=R.laut&&R.t<S.lang-.3){klang('pfeil_regen',{ort:q,tempo:.94+Math.random()*.14});R.laut+=.82;}
  if(R.t>=0&&R.t<S.lang)while(R.t>=R.takt){R.takt+=S.takt;let k=0;for(const h of W.feinde(99,q,S.radius+1.6)){const g=h.g.position;if(Math.hypot(g.x-q.x,g.z-q.z)>S.radius+W.radius(h.g)*.6||Math.abs(g.y-q.y)>1.8)continue;v.set(g.x,brust(h),g.z);const m=W.mp;if(treffen(h,S.schaden,{ort:v,richt:r.set(0,-1,0),still:k>0}))k++;W.mp=Math.min(100,m+(k?1:0));}if(k)W.shake=Math.max(W.shake,.05);}
  if(R.t>=S.lang){L.regen=null;if(R.mal)warnung.weg(R.mal);else V.flaeche(0,null,S.radius,0,{art:1,glut:1.1,farbe:'wind',schnell:5});}
 }
 // ---- Rutschen ----
 function weichen(richt){L.rutsch=0;L.nr++;L.vor=L.folgt=0;const a=W.p.position;V.wolke(a,4,{hoch:.15,unten:.04,streu:.25,weg:1.2,gross:.36,leben:.6,staerke:.5});return !!klang('rutschen');}
 const laeuft=()=>L.art==='bogen'&&/^Schuss[12]$/.test(W.p.userData.attackClip||'');
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0){L.vor=0;L.folgt=0;}
  if(L.folgt>0){L.folgt-=dt;if(L.ziel&&lebt(L.ziel)){const d=drall(zuZiel(L.ziel),W.p.rotation.y);W.p.rotation.y+=d*(1-Math.exp(-dt*22));}}
  if(L.vor>0){const s=Math.min(L.vor,dt*7),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(!W.wand(x,z)&&W.begehbar(x,z)){a.x=x;a.z=z;}else L.vor=0;}
  fliegen(dt);regnen(dt);
 }
 function bild(dt,k){
  const s=k.jaeger,m=W.lauf,u=W.p.userData,tot=!W.lebendig;let n='Idle_Loop',x={blende:.16};
  if(L.rutsch<9)L.rutsch+=dt;L.bogUhr=(L.bogUhr??9)+dt;let steckt=false;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2};}else{L.tod=0;
   if(W.dash>0||L.rutsch<.34||L.rutsch<.52&&!m.walk&&W.anim<=0){n='Rutschen';x={blende:.05,dauer:.56,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.36,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=u.attackClip;x={blende:/Schuss/.test(n)&&/Schuss/.test(s.name)?.07:.055,dauer:u.attackDuration,serie:u.attackSerial};}
   else if(m.walk)n=m.jog?'Jog_Fwd_Loop':'Walk_Loop';
   if(n==='Idle_Loop'&&/^Hieb/.test(s.name)&&(L.halt+=dt)<.10){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;
   // Nach dem letzten Schuss bleibt der Bogen kurz im Anschlag, dann schwingt er ihn auf den Rücken, auch im Laufen
   if(/^(Schuss|Regen)/.test(n))L.bogUhr=0;else if(/Loop/.test(n)&&L.bogUhr<1.0){if(L.bogUhr<.54&&/^(Schuss|Regen)/.test(s.name)){n=s.name;x={serie:u.attackSerial};steckt=true;}else{if(s.name!=='Wegstecken'){L.bogUhr=.54;L.weg=(L.weg||0)+1;L.gezogen=false;klang('bogen_weg');}n='Wegstecken';x={blende:.10,serie:L.weg};steckt=true;}}else if(!/Loop/.test(n))L.bogUhr=9;}
  if(/^(Schuss|Regen)/.test(n)){s.beilHand(false);s.bogenHand(true);}else if(n==='Wegstecken'){if((s.aktion?.time||0)>.24&&s.name===n){s.bogenHand(false);if(!L.gezogen){L.gezogen=true;klang('beil_ziehen');}}}else{s.bogenHand(false);s.beilHand(true);}
  const vor=s.aktion?.time||0,geht=/Walk|Jog/.test(n);s.spiele(n,x);if(geht){const q=kl(m.speed/s.tempo(n),.45,1.6);L.lauf=L.lauf?L.lauf+(q-L.lauf)*(1-Math.exp(-dt*17)):q;s.aktion.setEffectiveTimeScale(L.lauf);}
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);
  if(W.aktiv&&m.walk&&W.dash<=0&&geht&&dt>0){const d=s.aktion.getClip().duration,a=vor/d,e=s.aktion.time/d;if([.02,.52].some(q=>e>=a?q>a&&q<=e:q>a||q<=e))W.schritt(n==='Jog_Fwd_Loop');}
  // Beim Schießen laufen die Beine weiter, in die Richtung, in die er wirklich geht
  const beine=(/^Schuss[12]$/.test(n)||steckt)&&m.speed>.35&&!tot;L.beinG+=((beine?1:0)-L.beinG)*(1-Math.exp(-dt*(beine?16:12)));
  if(L.beinG>.02){const g=m.speed>1.7?'Jog_Fwd_Loop':'Walk_Loop';let wk=drall(Math.atan2(m.x,m.z),W.p.rotation.y),z=1;if(Math.abs(wk)>1.75){wk=drall(wk,Math.PI);z=-1;}L.dreh=(L.dreh||0)+(kl(wk,-1.05,1.05)-(L.dreh||0))*(1-Math.exp(-dt*14));L.laeufer=(L.laeufer+z*dt*halt*kl(m.speed/s.tempo(g),.5,1.6)/s.dauer(g)+1)%1;s.beine(g,L.laeufer,L.beinG,L.dreh);}
  s.glut=Math.min(1,(W.schmiede||0)*.07);s.nach(dt,{luft:(W.innen?.25:.6)+Math.min(1,m.speed*.14)});
  if(L.rutsch<.30&&(L.staub-=dt)<=0){L.staub=.032;const a=W.p.position;V.wolke(a,1,{hoch:.08,unten:.03,streu:.16,weg:.7,gross:.38,leben:.75,staerke:.55});if(Math.random()<.7)V.hauch(a.x,a.y+.05,a.z,{vx:(Math.random()-.5)*2.4,vz:(Math.random()-.5)*2.4,vy:1+Math.random()*1.6,gross:.026+Math.random()*.02,leben:.5,art:2,steigt:5,staerke:1});}
  const c=W.anim>0&&/^Hieb/.test(n)?s.schlag(n):null,t=s.aktion?.time||0;V.spur(dt,0,s.hiebBahn(paar),!!c&&t>(c.ab||.05)&&t<c.schlag+.08&&halt===1,W.schmiede>=6?'glut':'stahl');
 }
 return {bauen,leer,angriff,spezial,weichen,tick,bild,figur,laeuft,L,pfeile,GROESSE,
  getroffen(){L.treffer++;},probe(an){V.probe(an,W.p.position);},
  // für die Schmiede: Beilklinge und Bogenarme glühen zusammen in einem Zeichenaufruf
  glut(){const s=figur();if(!s)return null;const K=s.knochen,g=s.glutPaar82??={farbe:'warm',von:0,knochen:[s.beil,K('bogen_o'),K('bogen_u')],enden(i,z){return i?s.bogenEnden(z):s.klinge(0,'grund',z);},lauf:s.glutLauf};g.netz=s.netze.grund;g.sicht=1;return g;}};
}
