// Die Rotvesper im Spiel (V. 0.9.58): Auswahl der Bewegungen, Klauenangriff im Nahbereich, Geschosse, Lanze und Blutfaden aus dem lebenden Blut, alle Wirkungen.
// Figur: engine/vesper-figur.js · Blut: engine/vesper-blut.js · Werte: engine/balance.js VESPER. Schaden von Puls, Lanze und Rückruf regelt weiter index.html.
// W ist die Tür zum Hauptprogramm (tuer82). Q gibt Einblick in Geschosse: darts(), anker(), flug(), faden(), zeichen(h).
import {vesperBauen,GROESSE} from './vesper-figur.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random,ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
const NAME={Release80:'Lanze',Spell_Simple_Enter:'Lanze',Spell_Simple_Exit:'Ruf'};
export function vesperSpiel(W,{T,V,S,Q,HOEHE={}}){
 const L={stufe:0,kette:0,vor:0,sprung:9,nr:0,tod:0,halt:0,lauf:0,treffer:0,funke:0,tropf:0,narbe:0,taste:'',nah:false,takt:0,seite:0,lang:0,ankerAlt:null,puffer:0},v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),d=new T.Vector3(),HOCH=new T.Vector3(0,1,0);
 const figur=()=>W.p.userData.knight?.vesper||null,klang=(n,x)=>W.klang?.spiel(n,x),brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g))));
 async function bauen(laden,klon){
  const [s]=await Promise.all([vesperBauen(T,laden,{klon}),V.knallLaden()]),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.spiele('Idle_Loop');s.mixer.update(.01);s.blut.wachsen(true,{sofort:true});
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,vesper:s,held82:{bild}};
 }
 const still=s=>{if(!s)return;for(let i=0;i<6;i++)s.blut.tropfen(i,null);s.blut.faden(null);for(const q of s.blut.kl)q.stoss=null;};
 function leer(){Object.assign(L,{stufe:0,kette:0,vor:0,sprung:9,narbe:0,taste:'',nah:false,puffer:0,ankerAlt:null});still(figur());V.flaeche(0,null,1,0,{glut:.05,farbe:'blut',schnell:4});}
 // Spritzer: Tropfen fallen, Funken steigen
 const spritz=(x,y,z,n,{weit=3,hoch=2.4,gross=.05,leben=.55,rx=0,rz=0}={})=>{for(let j=n;j--;){const a=zf()*6.283,g=weit*(.3+zf());V.hauch(x,y,z,{vx:Math.sin(a)*g+rx,vz:Math.cos(a)*g+rz,vy:hoch*(zf()*1.3-.1),gross:gross*(.6+.8*zf()),leben:leben*(.6+.8*zf()),art:j%3?2:1,farbe:'blut',staerke:1,steigt:j%3?6:-1.5});}};
 // Einschlag: zähe Stränge aus lebendem Blut statt Rauch oder Feuer
 const platzen=(q,richt,x)=>figur()?.blut.spritzer(q,richt,x);
 // ---- Klauen ----
 // Steht jemand nah genug? Wird alle paar Bilder geprüft, davon hängt auch die Taste ab
 const nah=()=>!!figur()&&W.aktiv&&W.feinde(S.weit-.35).some(h=>h.d<S.weit-.35+W.radius(h.g)*.5&&Math.abs(h.g.position.y-W.p.position.y)<1.5&&W.sicht(W.p.position.x,W.p.position.z,h.g.position.x,h.g.position.z));
 const zielOrt=(h,x,y,t=.15)=>{const r=W.radius(h.g),q=v.clone();return z=>{const g=h.g.position,a=W.p.position;q.set(g.x-a.x,0,g.z-a.z).normalize();return z.set(g.x-q.x*r*(.55-t)+q.z*x*r,brust(h)+y,g.z-q.z*r*(.55-t)-q.x*x*r);};};
 function klauen(){
  const k=figur();if(!k||!W.frei())return false;const n=(L.kette>0?L.stufe%3:0),st=S.ausdauer[n];
  if(W.cd>0){if(W.cd<=.34)L.puffer=.36;return true;}if(W.st<st)return true;
  const a=W.p.position,u=W.p.userData,ziele=W.feinde(S.weit+1.2).filter(h=>Math.abs(h.g.position.y-a.y)<1.5&&W.sicht(a.x,a.z,h.g.position.x,h.g.position.z)),z=ziele[0];if(!z)return false;
  L.puffer=0;L.stufe=n+1;W.st-=st;W.stPause=.5;const dauer=S.dauer[n]/(1+Math.min(.4,W.attrs[4]*.025)),t=dauer*k.schlag('Klaue'+(n+1)).schlag/k.dauer('Klaue'+(n+1));L.kette=dauer+.75;
  W.cd=W.anim=dauer;W.schwer=n===2;u.attackClip='Klaue'+(n+1);u.attackDuration=u.attackTotal750=dauer;u.attackSerial=(u.attackSerial||0)+1;u.castAim81=null;
  W.p.rotation.y=Math.atan2(z.g.position.x-a.x,z.g.position.z-a.z);L.vor=kl(z.d-W.radius(z.g)-1.15,0,S.schritt[n]);
  klang('klauen_hieb',{nach:Math.max(0,t-.13),laut:n===2?1.15:.95,tempo:[1.05,1,.86][n]})||W.sound('swing');
  // Erster Hieb: die linken Klauen, zweiter: die rechten, dritter: alle acht rundum
  const im=winkel=>ziele.filter(h=>Math.abs(drall(Math.atan2(h.g.position.x-a.x,h.g.position.z-a.z),W.p.rotation.y))<winkel),liste=(n===2?ziele:im(S.winkel)).slice(0,1+S.weitere[n]),welche=n===0?[7,6,5,4]:n===1?[0,1,2,3]:[3,4,2,5,1,6,0,7];
  welche.forEach((i,j)=>{const ab=[0,.026,.05,.075][n===2?j>>1:j]*(dauer/.78)-.03;let ort,boden=false;
   if(j<Math.max(liste.length,n===2?5:3)||n<2){const h=liste[j%liste.length]||z;ort=zielOrt(h,(k.blut.kl[i].m)*(.15+.14*(j>>1)),[.22,-.06,.38,.06][j%4]);}
   else{boden=true;const q=W.p.rotation.y+k.blut.kl[i].m*(j<7?.62:1.15),r=1.55+.35*zf();ort=c=>{c.set(a.x+Math.sin(q)*r,0,a.z+Math.cos(q)*r);c.y=W.boden(c.x,c.z)+.04;return c;};}
   k.blut.stoss(i,ort,{schlag:Math.max(.12,t),ab:Math.max(-.02,ab),halt:n===2?.17:.10,tief:boden?.05:.16,dann:(_,q)=>{
    if(boden){spritz(q.x,q.y+.05,q.z,4,{weit:1.6,hoch:2.6});V.wolke(q,2,{hoch:.05,unten:.02,streu:.1,weg:.8,gross:.24,leben:.5,staerke:.45});}else{spritz(q.x,q.y,q.z,n===2?6:4,{weit:2.6,hoch:2.4,gross:.045,rx:Math.sin(W.p.rotation.y)*1.2,rz:Math.cos(W.p.rotation.y)*1.2});}}});});
  W.einschlag(t,()=>{if(!figur()||!W.aktiv)return;let traf=0;
   for(const [i,h] of liste.entries()){const g=h.g.position,x=Math.hypot(g.x-a.x,g.z-a.z);if(!W.lebt(h.g,h.e,h.stage)||x>S.weit+W.radius(h.g)||!W.sicht(a.x,a.z,g.x,g.z))continue;
    v.set(g.x,brust(h),g.z);const da=h.e?h.e.life:W.bhp;W.schlag(h,S.schaden[n]*(i?S.neben:1));if((h.e?h.e.life:W.bhp)>=da)continue;traf++;if(n===2)W.taumeln(h.e);if(W.lebt(h.g,h.e,h.stage))Q.zeichen(h);
    d.set(a.x-g.x,0,a.z-g.z).normalize();o.copy(v).addScaledVector(d,W.radius(h.g)*.5);if(i<3)platzen(o,d.multiplyScalar(-1),{n:i?2:4,weit:n===2?5:4,gross:n===2?.75:.6,streu:1.3});if(i<2)klang('klauen_treffer',{ort:g,laut:(n===2?1.1:.9)*(i?.6:1)});}
   if(traf){W.mp=Math.min(100,W.mp+S.reserve+(traf-1)*2);k.blitzen(.55);W.shake=Math.max(W.shake,n===2?.20:.12);W.hitstop=Math.max(W.hitstop,n===2?.075:.045);W.hud();}
   if(n===2){v.set(a.x+Math.sin(W.p.rotation.y)*.5,W.boden(a.x,a.z),a.z+Math.cos(W.p.rotation.y)*.5);V.ring(v,S.weit,{dauer:.42,farbe:'blut',staerke:1});V.flaeche(0,v,1.7,.9,{glut:.85,farbe:'blut',schnell:14});L.narbe=1.1;V.wolke(v,6,{hoch:.12,unten:.04,streu:.6,weg:2.2,gross:.44,leben:.75,staerke:.5});klang('klauen_boden',{laut:.9});}
  });W.hud();return true;
 }
 // ---- Geschosse aus lebendem Blut ----
 // Startpunkt in der Welt: Puls aus der Hand, die gerade wirft, Lanze aus der rechten
 function abschuss(type){const k=figur();if(!k)return null;const i=type===1?1:L.seite?0:1;k.hand(i,w);k.blut.kugel(i,0);k.blitzen(type===1?1:.45);if(isFinite(w.x)){platzen(w,d.set(Math.sin(W.p.rotation.y),0,Math.cos(W.p.rotation.y)),{n:type===1?5:2,weit:type===1?5:3,hoch:1.6,streu:.8,gross:type===1?.6:.4,dauer:.30});spritz(w.x,w.y,w.z,type===1?12:5,{weit:type===1?3:1.8,hoch:1.6,gross:.04,rx:Math.sin(W.p.rotation.y)*3,rz:Math.cos(W.p.rotation.y)*3});if(type===1){v.copy(W.p.position);V.ring(v,1.7,{dauer:.34,farbe:'blut',staerke:.9});}}return w;}
 // Puls, Lanze oder Rückruf hat getroffen
 function traf(type,g,e){if(!figur())return;const a=W.p.position,h={g,e};v.set(g.position.x,brust(h),g.position.z);d.set(v.x-a.x,0,v.z-a.z).normalize();o.copy(v).addScaledVector(d,-W.radius(g)*.45);platzen(o,type===2?w.copy(d).multiplyScalar(-1):d,{n:[3,7,6][type],weit:[3.4,5.5,5][type],hoch:type?3.4:2.4,streu:type?1.5:1.1,gross:[.55,.95,.8][type],dauer:type?.55:.42});spritz(o.x,o.y,o.z,[8,20,16][type],{weit:type?4.2:2.8,hoch:type?3.4:2.4,rx:d.x*(type===2?-3:2),rz:d.z*(type===2?-3:2)});if(type)V.ring(w.set(g.position.x,W.boden(g.position.x,g.position.z),g.position.z),1.6,{dauer:.36,farbe:'blut',staerke:.9});if(type)W.shake=Math.max(W.shake,.14);}
 const frei=[0,1];
 function geschosse(s,dt){
  const B=s.blut,alle=Q.darts();let puls=0,lanze=false;L.tropf-=dt;const tropft=L.tropf<=0;if(tropft)L.tropf=.022;
  for(const r of alle){r.g.visible=false;const pl=r.g.userData.plume;o.copy(pl?pl.position:v.set(0,0,0));r.g.localToWorld(o);d.set(r.x,r.slope*.9,r.z).normalize();
   if(r.alt83){v.subVectors(o,r.alt83);if(v.lengthSq()>1e-5)d.lerp(v.normalize(),.75).normalize();}(r.alt83??=new T.Vector3()).copy(o);
   if(r.type===1){if(lanze)continue;lanze=true;const l=kl(.9+r.path*1.4,.9,2.0);for(let i=0;i<3;i++)B.tropfen(3+i,o,d,1.12,1+i+l/4);if(tropft)V.hauch(o.x-d.x*l*zf(),o.y-d.y*l*zf()+.02,o.z-d.z*l*zf(),{vx:(zf()-.5)*1.2,vy:zf()*.8,vz:(zf()-.5)*1.2,gross:.05,leben:.45,art:2,farbe:'blut',staerke:1,steigt:4});}
   else if(puls<2){B.tropfen(frei[puls++],o,d,1.22,.80);if(tropft)V.hauch(o.x-d.x*.3,o.y,o.z-d.z*.3,{vx:(zf()-.5)*.6,vy:zf()*.4,vz:(zf()-.5)*.6,gross:.034,leben:.4,art:zf()<.5?1:2,farbe:'blut',staerke:1,steigt:3});}}
  for(;puls<2;puls++)B.tropfen(frei[puls],null);
  // Die Lanze wächst schon beim Ausholen in der Hand
  if(!lanze){const t=s.aktion?.time||0,D=s.name==='Lanze'?s.schlag('Lanze'):null;if(D&&W.anim>0&&t>D.eins&&t<D.schlag){const f=ss(D.eins,D.lang+.10,t);s.hand(1,o);const y=W.p.rotation.y,x=ss(D.lang,D.schlag-.05,t);d.set(Math.sin(y),.62*(1-x)+.06,Math.cos(y)).normalize();const l=.25+1.65*f;o.addScaledVector(d,l*.42);for(let i=0;i<3;i++)B.tropfen(3+i,o,d,.35+.77*f,1+i+l/4);
    if(tropft){const a=zf()*6.283;V.hauch(o.x+Math.sin(a)*.7,o.y+(zf()-.5)*.9,o.z+Math.cos(a)*.7,{vx:-Math.sin(a)*3,vy:0,vz:-Math.cos(a)*3,gross:.035,leben:.22,art:1,farbe:'blut',staerke:1});}}
   else for(let i=3;i<6;i++)B.tropfen(i,null);}
  // Anker und Faden: das gesetzte Blutzeichen pocht, ein Strang verbindet es mit der Hand
  const A=Q.anker(),F=Q.flug();
  if(F){F.g.visible=false;const A2=performance.now()*.014;s.hand(0,w);o.copy(F.g.position);d.subVectors(w,o).normalize();for(let i=0;i<3;i++){const y=A2+i*2.094;v.set(o.x+Math.cos(y)*d.z*.16,o.y+Math.sin(y)*.16,o.z-Math.cos(y)*d.x*.16);B.tropfen(i,v,d,1.45,.95);}B.faden(o,w,.22,1.5);B.kugel(0,0);if(tropft)for(let i=2;i--;)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*2,vy:zf()*1.6,vz:(zf()-.5)*2,gross:.055,leben:.5,art:i?2:1,farbe:'blut',staerke:1,steigt:4});}
  else if(A){A.g.visible=false;const x=Q.faden();if(x)x.visible=false;const f=1-ss(1.75,2,A.left),da=x?.material.color.getHex()!==0x968985;if(L.ankerAlt!==A){L.ankerAlt=A;v.copy(A.at);v.y+=1.1;platzen(v,d.set(0,0,1),{n:6,weit:2.6,hoch:4,streu:3.1,gross:.6});V.flaeche(0,A.at,.95,.9,{glut:.9,farbe:'blut',schnell:12});L.narbe=2;}
   o.copy(A.at);o.y+=.95+.05*Math.sin(A.left*9);B.tropfen(2,o,HOCH,(1.7+.25*Math.sin(A.left*12))*Math.max(.05,f),.8);s.hand(0,w);v.copy(o);v.y+=.12;B.faden(v,w,.36,da?1:.35,Math.max(.02,f));}
  else{L.ankerAlt=null;B.tropfen(2,null);B.faden(null);}
 }
 function weichen(){L.sprung=0;L.nr++;L.vor=0;L.kette=0;const s=figur();if(s)for(const q of s.blut.kl)q.stoss=null;}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(L.kette>0)L.kette-=dt;if(u.reaction>0||W.dash>0){L.vor=0;L.puffer=0;}
  if((L.takt-=dt)<=0){L.takt=.10;L.nah=nah();}
  if(L.puffer>0&&(L.puffer-=dt,W.cd<=0)){L.puffer=0;if(nah())klauen();}
  if(L.vor>0&&W.anim>0){const s=Math.min(L.vor,dt*3.6),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(W.wand(x+Math.sin(wk)*.3,z+Math.cos(wk)*.3)||!W.begehbar(x,z))L.vor=0;else{a.x=x;a.z=z;}}
  if(L.narbe>0&&(L.narbe-=dt,V.flaechen[0].q=Math.max(.05,Math.min(1,L.narbe)),L.narbe<=0))V.flaeche(0,null,V.flaechen[0].r,0,{glut:.05,farbe:'blut',schnell:2.4});
 }
 function bild(dt,k){
  const s=k.vesper,g=W.lauf,u=W.p.userData,tot=!W.lebendig,B=s.blut;let n='Idle_Loop',x={blende:.22};if(L.sprung<9)L.sprung+=dt;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2.2};}else{L.tod=0;
   if(W.dash>0||L.sprung<.42){n='Blutschritt';x={blende:.05,dauer:.52,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.36,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=u.attackClip==='Spell_Simple_Shoot'?(L.seite?'PulsL':'PulsR'):NAME[u.attackClip]||u.attackClip;x={blende:.07,dauer:u.attackDuration,serie:u.attackSerial};}
   else if(g.walk)n=g.jog?'Jog_Fwd_Loop':'Walk_Loop';
   if(n==='Idle_Loop'&&/^Klaue/.test(s.name)&&(L.halt+=dt)<.10){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;}
  if(!s.dauer(n))n='Idle_Loop';const vor=s.aktion?.time||0,geht=/Walk|Jog/.test(n),schwebt=n==='Jog_Fwd_Loop';s.spiele(n,x);if(geht){const q=schwebt?kl(.8+.25*g.speed/3.7,.8,1.3):kl(g.speed/s.tempo(n),.45,1.6);L.lauf=L.lauf?L.lauf+(q-L.lauf)*(1-Math.exp(-dt*17)):q;s.aktion.setEffectiveTimeScale(L.lauf);}
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);
  if(W.aktiv&&n==='Walk_Loop'&&W.dash<=0&&dt>0){const D=s.aktion.getClip().duration,a=vor/D,e=s.aktion.time/D;if([.02,.52].some(q=>e>=a?q>a&&q<=e:q>a||q<=e))W.schritt(false);}
  // Haltung der Klauen: im Flug nach hinten gelegt, beim Zaubern gespreizt, im Tod sinken sie und versiegen
  const h=B.h,zu=(q,z,r)=>{h[q]+=(z-h[q])*(1-Math.exp(-dt*r));};zu('eile',schwebt?Math.min(1,g.speed/3.4):n==='Blutschritt'?1.2:n==='Walk_Loop'?.15:0,schwebt?5:8);zu('spann',n==='Lanze'?1:/^Klaue/.test(n)?.55:/^Puls|Ruf/.test(n)?.4:0,10);zu('senk',tot?1:n==='Heilen'?.35:n==='Treffer'?.5:0,tot?3:9);
  if(tot&&L.tod>.5&&B.kl[0].ziel)B.wachsen(false,{tempo:1.1});
  const wirft=/^Puls|^Lanze/.test(n)&&s.aktion.time>=(s.schlag(n)?.schlag??9)-.01,eins=n==='Lanze'&&s.aktion.time>s.schlag(n).eins-.10;if(L.sprung>.40)for(const i of [0,1])B.kugel(i,tot?0:Q.flug()&&!i?0:n==='Lanze'?(i?(eins?0:1.5):eins?0:.8):wirft&&i===(L.seite?0:1)?0:/^Klaue/.test(n)?.75:1);
  s.glutHell(tot?Math.max(.05,1-L.tod*.5):.80+.25*Math.min(1,W.mp/100)+Math.min(.12,(W.schmiede||0)*.02));
  if(dt>0)geschosse(s,dt);s.nach(dt,{luft:(W.innen?.25:.6)+Math.min(1.2,g.speed*.17)+(L.sprung<.4?1.2:0)});
  // Blut tropft von den Klauen und steigt als feine Funken auf
  if(dt>0&&!tot&&(L.funke-=dt)<=0&&L.sprung>.45){L.funke=.075+zf()*.09;const i=zf()*8|0;if(B.kl[i].wuchs>.9){B.spitze(i,o);if(isFinite(o.x)&&o.distanceTo(W.p.position)<5)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*.3,vy:-.1,vz:(zf()-.5)*.3,gross:.034+zf()*.02,leben:.75,art:2,farbe:'blut',staerke:.95,steigt:5});}
   if(zf()<.6){s.brust(o);const a=zf()*6.283,r=.3+.5*zf();if(isFinite(o.x))V.hauch(o.x+Math.sin(a)*r,o.y+(zf()-.75)*1.1,o.z+Math.cos(a)*r,{vx:(zf()-.5)*.4,vy:.35+zf()*.6,vz:(zf()-.5)*.4,gross:.016+zf()*.014,leben:1.1+zf()*.7,art:1,farbe:'blut',staerke:1,steigt:.35});}}
 }
 // Im Ladebildschirm: alles einmal zeigen, damit im Kampf kein Shader mehr entsteht
 function probe(an){V.probe(an,W.p.position);}
 return {bauen,leer,traf,zurueck(ort,n,hoch=1.15){const s=figur();if(!s)return false;v.copy(ort);v.y+=hoch;let i=0;s.blut.heim(v,z=>s.hand((i++)%2,z),{n:2+n,gross:.75,dauer:.60});return true;},klauen,nah,weichen,tick,bild,figur,abschuss,probe,L,GROESSE,spritz,platzen,wurf(){L.seite=1-L.seite;},getroffen(){L.treffer++;L.vor=0;L.puffer=0;const s=figur();if(s)for(const q of s.blut.kl)q.stoss=null;}};
}
