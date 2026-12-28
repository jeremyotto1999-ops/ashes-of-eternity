// Der Aschenlanzer im Spiel ab V. 0.9.65: Lanze mit scharfer Spitze und stumpfem Schaft, Sturzflüge von Gegner zu Gegner, Himmelsturz und seine Verwandlung.
// Figur: engine/aschenlanzer.js · Wirkungen: engine/wirkung.js · Werte: engine/balance.js LANZER · W ist die Tür zum Hauptprogramm (tuer82). Aufbau wie engine/wild-spiel.js.
import {aschenlanzerBauen,GROESSE} from './aschenlanzer.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random,ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
export function lanzerSpiel(W,{T,V,J,HOEHE={}}){
 const L={art:'',i:0,vor:0,ziel:null,folgt:0,satz:9,land:false,nr:0,tod:0,halt:0,lauf:0,treffer:0,gleit:false,flug:null,y:0,vy:0,rund:false,asche:0,schlagNr:0,sinkt:0},spaeter=[],
  v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),r=new T.Vector3(),paar=[new T.Vector3(),new T.Vector3()],paar2=[new T.Vector3(),new T.Vector3()];
 const figur=()=>W.p.userData.knight?.lanzer||null,klang=(n,x)=>W.klang?.spiel(n,x),lebt=h=>!!h&&W.lebt(h.g,h.e,h.stage),leben=h=>h.e?h.e.life:W.bhp;
 const brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g))));
 const mod={treffer:'lanze'};
 async function bauen(laden,klon){
  const [s]=await Promise.all([aschenlanzerBauen(T,laden,{klon}),V.knallLaden()]),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.spiele('Idle_Loop');s.mixer.update(.01);s.sofort();
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,lanzer:s,gestalt82:mod,held82:{bild}};
 }
 function leer(){Object.assign(L,{art:'',i:0,vor:0,ziel:null,folgt:0,satz:9,land:false,gleit:false,flug:null,y:0,vy:0,rund:false,sinkt:0});spaeter.length=0;const s=figur();if(s)s.gruppe.position.y=0;V.ruhe();}
 function clip(n,d,rund=false){const u=W.p.userData;W.cd=W.anim=d;u.attackClip=n;u.attackDuration=u.attackTotal750=d;u.attackSerial=(u.attackSerial||0)+1;L.rund=rund;return d/(figur()?.dauer(n)||d);}
 const dann=(t,fn)=>spaeter.push({t,fn,nr:W.p.userData.attackSerial});
 const frei=()=>W.frei()&&!!figur(),flott=()=>1+W.attrs[4]*.025,zuZiel=z=>{const a=W.p.position,b=z.g.position;return Math.atan2(b.x-a.x,b.z-a.z);},rand=h=>Math.hypot(h.g.position.x-W.p.position.x,h.g.position.z-W.p.position.z)-W.radius(h.g);
 const boden=(x,z)=>{const y=W.boden(x,z),a=W.p.position.y;return Math.abs(y-a)<1.6?y:a;},vorn=(z,d,wk=W.p.rotation.y,seite=0)=>{const a=W.p.position;z.set(a.x+Math.sin(wk)*d+Math.cos(wk)*seite,a.y,a.z+Math.cos(wk)*d-Math.sin(wk)*seite);z.y=boden(z.x,z.z);return z;};
 function angriff(schwer){
  const F=L.flug;
  if(F){ // In der Luft löst jeder Knopf den Sturz aus, im Sturzflug merkt er sich den nächsten
   if(F.art==='himmel'){if(F.ph==='halt'||F.ph==='an')F.los=true;}else if(schwer&&F.stufe<J.sturz.kette)F.nochmal=true;return;}
  if(schwer&&L.art==='sturz'&&L.i<J.sturz.kette&&W.kette>0&&W.aktiv&&W.dash<=0&&!(W.p.userData.reaction>0)&&figur())return sturz(L.i+1);
  if(!schwer&&figur()&&(W.dash>0||L.satz<J.gleit.fenster)&&W.aktiv&&!(W.p.userData.reaction>0)){if(W.dash>0){L.gleit=true;return;}return gleitstich();}
  if(!frei())return;if(W.cd>0){if(W.cd<=.34)W.puffer(schwer);return;}
  W.puffer(null);return schwer?sturz(1):hieb();
 }
 function treffen(h,n,{ort=null,richt=null,kraft=0,wucht=.05,ton='',spitze=false}={}){
  if(!lebt(h))return false;const vor=leben(h),st=h.stage,hs=W.hitstop,sh=W.shake;W.schlag(h,n);const weg=h.e?h.e.life<=0||h.e.dead760:W.stage!==st||W.bhp<=0;if(!weg&&leben(h)>=vor)return false;
  W.mp=Math.min(100,W.mp+kraft);W.hitstop=Math.max(hs,wucht);W.shake=Math.max(sh,.07);if(h.g.position.distanceTo(W.p.position)>W.hetzeAb)W.hetzen(h.e);
  if(ort)for(let j=spitze?9:5;j--;)V.hauch(ort.x,ort.y,ort.z,{vx:(richt?.x||0)*3+(zf()-.5)*4,vy:zf()*3,vz:(richt?.z||0)*3+(zf()-.5)*4,gross:j%2?.032:.045,leben:.5,art:j%2?1:2,farbe:j%2?'gold':'staub',staerke:1,steigt:j%2?-2:6});
  // Die Spitze sitzt: ein heller Stich durch den Gegner hindurch
  if(ort&&spitze&&richt)V.strahl(w.set(ort.x-richt.x*.7,ort.y,ort.z-richt.z*.7),o.set(ort.x+richt.x*1.1,ort.y+.05,ort.z+richt.z*1.1),{breit:.11,dauer:.17,farbe:'gold'});
  if(ton)klang(ton,{ort:h.g.position});W.hud();return true;
 }
 // Treffpunkt am Rand des Gegners, Richtung vom Helden weg; stumpf = der Gegner steht innerhalb des Schafts
 const punkt=h=>{const a=W.p.position,g=h.g.position,re=W.radius(h.g);r.set(g.x-a.x,0,g.z-a.z).normalize();v.set(g.x-r.x*re*.6,brust(h),g.z-r.z*re*.6);return rand(h)>=J.spitze.ab;};
 function treffRunde(liste,n,ziele,{weitere=.65,wucht,schwer=false,laut=1}={}){
  let k=0,scharf=0;for(const h of liste){if(k>=ziele)break;if(W.friedlich(h.e)&&k)continue;const s=punkt(h);if(treffen(h,n*(s?J.spitze.schaden:J.spitze.schaft)*(k?weitere:1),{ort:v,richt:r,kraft:s?J.kraft.spitze:J.kraft.schaft,wucht:s?wucht:wucht*.6,ton:k?'':s?'lanze_spitze':'lanze_schaft',spitze:s})){k++;if(s)scharf++;if(schwer)W.taumeln(h.e);}}
  if(k)W.shake=Math.max(W.shake,(scharf?.17:.10)*laut);if(scharf)figur()?.blitzen(.7);return k;
 }
 // Wer in der schmalen Bahn der Lanze steht
 const bahn=(lang,breit)=>{const a=W.p.position,wk=W.p.rotation.y,sx=Math.sin(wk),sz=Math.cos(wk);return W.feinde(lang+3,a,lang+3).filter(h=>{const g=h.g.position,x=g.x-a.x,z=g.z-a.z,re=W.radius(h.g),l=x*sx+z*sz,q=Math.abs(x*sz-z*sx);return Math.abs(g.y-a.y)<1.3&&l>-.1&&l-re<lang&&q<breit+re*.8&&W.sicht(a.x,a.z,g.x,g.z);});};
 const bogen=(weit,halb)=>{const a=W.p.position,wk=W.p.rotation.y;return W.feinde(weit+3,a,weit+3).filter(h=>{const g=h.g.position,x=g.x-a.x,z=g.z-a.z,d=Math.hypot(x,z),re=W.radius(h.g);return Math.abs(g.y-a.y)<1.3&&d-re<weit&&(d<re+.3||Math.abs(drall(Math.atan2(x,z),wk))<halb+Math.asin(Math.min(.95,re/d)))&&W.sicht(a.x,a.z,g.x,g.z);});};
 // Kisten, Fässer und andere Ziele ohne eigenes Leben laufen über die alte Reichweite
 const dazu=(liste,weit,schwer)=>{for(const h of W.nahziele(weit,schwer))if(!liste.some(q=>q.g===h.g))liste.push(h);return liste;};
 // ---- Lanze: Stich, Feger, Sprungstich. Die Klinge trifft hart, der Schaft kaum: Abstand ist alles ----
 function hieb(){
  const S=J.lanze,i=L.art==='lanze'&&W.kette>0?L.i%3:0;if(W.st<S.ausdauer[i])return;
  W.st-=S.ausdauer[i];W.stPause=.45;L.art='lanze';L.i=i+1;W.kette=1.25;L.folgt=0;const z=W.ziel(5.4),n=['Stich','Feger','Sprungstich'][i],f=clip(n,S.dauer[i]/flott()),t=figur().schlag(n);
  if(z)W.p.rotation.y=zuZiel(z);const d=z?rand(z):99,wunsch=[2.05,1.75,1.75][i];L.vor=z?kl(d-wunsch,i===1?-.45:0,[1.3,.8,2.6][i]):[.35,.2,1.1][i];W.schwer=i===2;
  W.klang?.treffen?.(i===2?'lanze_satz':'lanze_schwung',t.schlag*f,{tempo:[1.10,.90,1][i]})||W.sound('swing');if(i===2)klang('lanze_fluegel',{laut:.8,tempo:1.15});
  W.einschlag(t.schlag*f,()=>schlagen(i));W.hud();
 }
 function schlagen(i){
  if(!W.aktiv||!figur())return;const S=J.lanze,a=W.p.position,wk=W.p.rotation.y,liste=i===1?dazu(bogen(S.weit[1],S.bogen),1.9,true):dazu(bahn(S.weit[i],i===2?.75:.5),1.9,false);const k=treffRunde(liste,S.schaden[i],S.ziele[i],{wucht:i===2?.11:.075,schwer:i===2,laut:i===2?1.4:1});
  if(i<2)return;vorn(v,2.0,wk);aufprall(v,1.5,.7);if(!k)klang('lanze_boden',{laut:.55});
 }
 function gleitstich(){
  const S=J.gleit;if(W.st<S.ausdauer)return;W.puffer(null);W.st-=S.ausdauer;W.stPause=.45;L.satz=9;L.land=false;L.gleit=false;L.art='lanze';L.i=1;W.kette=1.25;const z=W.ziel(6.5),f=clip('Gleitstich',S.dauer/flott()),t=figur().schlag('Gleitstich');if(z)W.p.rotation.y=zuZiel(z);L.vor=z?kl(rand(z)-1.7,0,S.lang):S.lang*.6;W.schwer=false;
  W.klang?.treffen?.('lanze_schwung',t.schlag*f,{tempo:1.2,laut:1.1});W.einschlag(t.schlag*f,()=>{if(W.aktiv&&figur())treffRunde(dazu(bahn(S.weit,.6),1.9,false),S.schaden,3,{weitere:.8,wucht:.09});});W.hud();
 }
 const aufprall=(q,gross,k=1)=>{V.ring(q,gross*1.4,{dauer:.40,staerke:.8*k});V.wolke(q,Math.round(12*k),{hoch:.16,unten:.05,streu:.4*gross*.5,weg:3.0,gross:.56,leben:.95,staerke:.74});
  for(let j=Math.round(16*k);j--;){const a=zf()*6.28,d=1.6+zf()*3*gross*.5;V.hauch(q.x,q.y+.06,q.z,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:1.8+zf()*3.4,gross:.035+zf()*.04,leben:.75,art:j%4?2:1,farbe:j%4?'staub':'glut',staerke:1,steigt:j%4?5.5:-1.6});}};
 // Die Lanze reißt den Boden in einer geraden Furche auf
 const furche=(x,z,wk,lang,breit)=>W.warnung?.neu({x:x-Math.sin(wk)*lang*.5,z:z-Math.cos(wk)*lang*.5,y:x<14?W.p.position.y:undefined,w:wk,r:lang,bahn:true,breite:breit,wie:['kralle','glut'],held:true,dauer:.06,ausklang:2.6});
 // Flügelschlag nah am Boden: Staub weicht nach außen
 function windstoss(k=1){const a=W.p.position,s=figur();if(!s)return;V.ring(a,1.9*k,{dauer:.42,staerke:.55*k});for(let j=Math.round(9*k);j--;){const q=zf()*6.28,d=2.2+zf()*2.4;V.hauch(a.x+Math.sin(q)*.5,a.y+.08,a.z+Math.cos(q)*.5,{vx:Math.sin(q)*d,vz:Math.cos(q)*d,vy:.2+zf()*.4,gross:.36+zf()*.2,leben:.75,steigt:.15,staerke:.45*k});}
  for(const sd of ['l','r'])for(let j=0;j<4;j++){s.fluegelSpitze(sd,j,o);V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*1.4,vy:-1-zf()*1.6,vz:(zf()-.5)*1.4,gross:j%2?.018:.022,leben:.9,art:j%2?1:2,farbe:j%2?'glut':'staub',staerke:.9,steigt:-.5});}}
 // ---- Schwer: Sturzflug auf ein Ziel, bis zu dreimal hintereinander ----
 function sturz(stufe){
  const S=J.sturz,z=W.ziel(S.weit)||null,kosten=stufe>1?S.folge:S.ausdauer;if(W.st<kosten)return;W.puffer(null);W.st-=kosten;W.stPause=.6;L.art='sturz';L.i=stufe;L.vor=L.folgt=0;L.ziel=z;W.schwer=true;W.p.userData.impact=null;
  if(z)W.p.rotation.y=zuZiel(z);const n=stufe>1?'Abstoss':'Sturz_an',d=(stufe>1?S.abstoss:S.absprung)/flott();clip(n,d);L.flug={art:'sturz',ph:'an',t:0,d,stufe,z,nochmal:false,vy:0};klang('lanze_fluegel',{tempo:1+.06*stufe});if(stufe>1)L.vor=-1.5;windstoss(.8);W.hud();
 }
 function sturzTick(F,dt){
  const S=J.sturz,a=W.p.position;F.t+=dt;
  if(F.ph==='an'){L.y+=((F.stufe>1?.75:.60)*ss(.25,1,F.t/F.d)-L.y)*(1-Math.exp(-dt*20));if(F.t>F.d*.5)W.schutz=.1;if(F.z&&lebt(F.z))W.p.rotation.y+=drall(zuZiel(F.z),W.p.rotation.y)*(1-Math.exp(-dt*16));
   if(F.t>=F.d){if(!lebt(F.z))F.z=W.ziel(S.weit)||null;if(F.z)W.p.rotation.y=zuZiel(F.z);F.weg=F.z?kl(rand(F.z)-S.vor,0,S.weit):S.leer;F.lang=Math.max(.10,F.weg/S.tempo);F.ab=L.y;F.ph='flug';F.t=0;F.ging=0;clip('Sturz_flug',F.lang+.05,true);klang('lanze_sturz',{tempo:1+.07*(F.stufe-1)});}}
  else if(F.ph==='flug'){W.schutz=.12;const u=Math.min(1,F.t/F.lang),soll=F.weg*(u*.65+u*u*.35),wk=W.p.rotation.y;let rest=soll-F.ging,zu=false;while(rest>1e-4){const s=Math.min(.2,rest),x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;if(W.wand(x,z)||!W.begehbar(x,z)){zu=true;break;}a.x=x;a.z=z;F.ging+=s;rest-=s;}
   L.y=F.ab*(1-u*u)+.32*Math.sin(Math.PI*u)*Math.min(1,F.weg/4);fahne(dt,3);if(u>=1||zu){L.y=0;einschlag(F);}}
  else if(F.ph==='halt'){L.y=0;if(F.nochmal&&F.t>S.warte){L.flug=null;const st=F.stufe+1;if(W.st>=S.folge)return sturz(st);}if(F.t>S.warte+.22)L.flug=null;}
 }
 function einschlag(F){
  const S=J.sturz,wk=W.p.rotation.y,m=1+S.mehr*(F.stufe-1),ende=F.stufe>=S.kette;F.ph='halt';F.t=0;clip('Sturz_halt',S.halt/flott());W.kette=S.fenster;vorn(v,1.75,wk);const ort=v.clone();
  let k=0;const z=F.z&&lebt(F.z)&&rand(F.z)<S.vor+1.1?F.z:null;if(z){punkt(z);if(treffen(z,S.schaden*m,{ort:v,richt:r,kraft:J.kraft.sturz,wucht:.12,ton:'lanze_spitze',spitze:true})){k++;W.taumeln(z.e);ort.set(z.g.position.x-r.x*W.radius(z.g)*.7,boden(z.g.position.x,z.g.position.z),z.g.position.z-r.z*W.radius(z.g)*.7);}}
  for(const h of W.feinde(99,ort,(ende?S.umkreis*1.3:S.umkreis)+2)){if(z&&h.g===z.g||Math.hypot(h.g.position.x-ort.x,h.g.position.z-ort.z)-W.radius(h.g)*.6>(ende?S.umkreis*1.3:S.umkreis)||Math.abs(h.g.position.y-ort.y)>1.5)continue;punkt(h);if(treffen(h,S.neben*m,{ort:v,richt:r,kraft:1,wucht:.07}))k++;}
  aufprall(ort,ende?2.5:1.8,ende?1.3:1);furche(ort.x,ort.z,wk,2.6,.8);klang('lanze_boden',{ort,tempo:1.06-.06*F.stufe,laut:ende?1.2:1});W.shake=Math.max(W.shake,ende?.36:.24);figur()?.blitzen(.45+.1*F.stufe);if(ende)V.knall(ort.x,ort.y+.5,ort.z,{gross:1.1,dauer:.6,art:0,farbe:'staub',hell:.25});W.hud();
 }
 // Glut und Asche, die hinter ihm in der Luft hängen bleiben
 function fahne(dt,n){const s=figur();if(!s||(L.asche-=dt)>0)return;L.asche=.034;s.brust(o);for(let j=n;j--;)V.hauch(o.x+(zf()-.5)*.9,o.y+(zf()-.3)*.7,o.z+(zf()-.5)*.9,{vx:(zf()-.5),vy:(zf()-.2),vz:(zf()-.5),gross:j>1?.018+zf()*.014:.30,leben:.65,art:j>1?1:0,farbe:j>1?'glut':'staub',staerke:j>1?.9:.5,steigt:j?-.4:.3});}
 // ---- Fähigkeit: Himmelsturz. Oben lenkst du den Schatten, dann fällt er ----
 function spezial(){
  const F=L.flug,S=J.himmel;if(F?.art==='himmel'){F.los=true;return;}if(!frei()||W.cd>.15||W.pause>0)return;if(W.mp<S.kraft)return W.sagen('Der Himmelsturz braucht '+S.kraft+' Auftrieb');
  W.puffer(null);W.mp-=S.kraft;W.pause=S.pause;W.schwer=true;L.art='himmel';L.i=0;L.vor=L.folgt=0;const d=S.steigen/flott();clip('Himmel_an',d);L.flug={art:'himmel',ph:'an',t:0,d,los:false,schlag:0};klang('lanze_himmel');dann(d*.32,()=>{windstoss(1.5);klang('lanze_fluegel',{laut:1.2,tempo:.85});W.shake=Math.max(W.shake,.16);});W.hud();
 }
 function himmelTick(F,dt){
  const S=J.himmel,a=W.p.position;F.t+=dt;const zeigen=(k,fuell)=>{V.flaeche(0,a,S.aussen,k,{art:3,glut:fuell,farbe:'glut',schnell:12});};
  if(F.ph==='an'){const u=F.t/F.d;if(u>.3)W.schutz=.12;L.y=S.hoch*ss(.32,1.25,u);if(u>.4){zeigen(.7,0);fahne(dt,2);}if(u>=1){F.ph='halt';F.t=0;clip('Himmel_halt',S.schweben+.2,true);W.hud();}}
  else if(F.ph==='halt'){W.schutz=.12;L.y+=((S.hoch+.10*Math.sin(F.t*7.3))-L.y)*(1-Math.exp(-dt*9));const g=W.lauf;if(g.speed>.4)W.p.rotation.y+=drall(Math.atan2(g.x,g.z),W.p.rotation.y)*(1-Math.exp(-dt*7));zeigen(1,Math.min(.98,F.t/S.schweben));
   if((F.schlag-=dt)<=0){F.schlag=.86;dann(.40,()=>{klang('lanze_fluegel',{laut:.8,tempo:.95+zf()*.1});const s=figur();if(s)for(const sd of ['l','r'])for(let j=0;j<4;j++){s.fluegelSpitze(sd,j,o);V.hauch(o.x,o.y,o.z,{vy:-1.5-zf(),vx:(zf()-.5)*1.2,vz:(zf()-.5)*1.2,gross:.02,leben:1,art:j%2?1:2,farbe:j%2?'glut':'staub',staerke:1,steigt:-.6});}});}
   if((F.los&&F.t>.12)||F.t>=S.schweben){F.ph='sturz';F.t=0;F.ab=L.y;clip('Himmel_sturz',S.fall+.05,true);klang('lanze_sturz',{tempo:.82,laut:1.25});zeigen(1,1);}}
  else if(F.ph==='sturz'){W.schutz=.25;const u=Math.min(1,F.t/S.fall);L.y=F.ab*(1-u*u);fahne(dt,4);if(u>=1){L.y=0;L.flug=null;himmelEin();}}
 }
 function himmelEin(){
  const S=J.himmel,a=W.p.position,ort=a.clone();clip('Himmel_land',S.landen/flott());W.kette=0;V.flaeche(0,null,S.aussen,0,{art:3,glut:1,farbe:'glut',schnell:18});let k=0;
  for(const h of W.feinde(99,ort,S.aussen+2)){const g=h.g.position,d=Math.hypot(g.x-ort.x,g.z-ort.z)-W.radius(h.g)*.6;if(d>S.aussen||Math.abs(g.y-ort.y)>1.9)continue;punkt(h);if(treffen(h,d<S.innen?S.schaden:S.rand,{ort:v,richt:r,kraft:0,wucht:.14,spitze:d<S.innen})){k++;W.taumeln(h.e);}}
  V.knall(ort.x,ort.y+.8,ort.z,{gross:2.1,dauer:1.0,art:0,farbe:'staub',hell:.16});
  for(let j=26;j--;){const a=zf()*6.28,e=zf()*.55,h=2.2+zf()*4.6;V.hauch(ort.x+Math.sin(a)*e,ort.y+.15,ort.z+Math.cos(a)*e,{vx:Math.sin(a)*(.4+zf()*1.1),vz:Math.cos(a)*(.4+zf()*1.1),vy:h,gross:.42+zf()*.44,leben:.95+zf()*.55,steigt:-1.6,staerke:.86});}
  for(let j=30;j--;){const a=(j+zf())/30*6.283,c=5.2+zf()*3.2;V.hauch(ort.x+Math.sin(a)*.7,ort.y+.12+zf()*.3,ort.z+Math.cos(a)*.7,{vx:Math.sin(a)*c,vz:Math.cos(a)*c,vy:.25+zf()*.8,gross:.48+zf()*.40,leben:1.0+zf()*.5,steigt:.25,staerke:.92});}
  for(let j=46;j--;){const a=zf()*6.28,d=3+zf()*6;V.hauch(ort.x+Math.sin(a)*.4,ort.y+.1,ort.z+Math.cos(a)*.4,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:1+zf()*5.5,gross:j%3?.03+zf()*.03:.06+zf()*.05,leben:.9+zf()*.5,art:j%2?1:2,farbe:j%2?'glut':'staub',staerke:1,steigt:j%2?-1.6:7});}aufprall(ort,2.6,1.7);for(let j=5;j--;)furche(ort.x+Math.sin(j*1.257)*1.5,ort.z+Math.cos(j*1.257)*1.5,j*1.257,2.4,.7);
  figur()?.blitzen(.7);klang('lanze_himmel_ein');W.shake=Math.max(W.shake,.55);W.hitstop=Math.max(W.hitstop,k?.12:.05);W.hud();
 }
 // ---- Ausweichen: ein langer Flügelschlag flach über den Boden, danach steht der Gleitstich bereit ----
 function weichen(){abbruch();L.satz=0;L.land=true;L.gleit=false;L.nr++;L.vor=L.folgt=0;windstoss(.7);return !!klang('lanze_fluegel',{tempo:1.2,laut:1});}
 function abbruch(){if(L.flug){V.flaeche(0,null,V.flaechen[0].r,0,{art:3,glut:0,farbe:'glut',schnell:18});L.flug=null;}}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0){L.vor=L.folgt=0;if(L.flug)abbruch();}
  for(let i=spaeter.length-1;i>=0;i--){const q=spaeter[i];if(q.nr!==u.attackSerial||u.reaction>0||W.dash>0)spaeter.splice(i,1);else if((q.t-=dt)<=0){spaeter.splice(i,1);q.fn();}}
  if(L.gleit&&W.dash<=0){L.gleit=false;if(figur()&&W.aktiv&&!(u.reaction>0))gleitstich();}
  if(L.vor){const s=Math.sign(L.vor)*Math.min(Math.abs(L.vor),dt*9),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(Math.abs(L.vor)<1e-4)L.vor=0;if(!W.wand(x,z)&&W.begehbar(x,z)){a.x=x;a.z=z;}else L.vor=0;}
  if(L.flug)(L.flug.art==='himmel'?himmelTick:sturzTick)(L.flug,dt);
  else if(L.y>0){L.sinkt+=dt*30;L.y=Math.max(0,L.y-L.sinkt*dt);}if(L.flug)L.sinkt=0;
 }
 function bild(dt,k){
  const s=k.lanzer,g=W.lauf,u=W.p.userData,tot=!W.lebendig;let n='Idle_Loop',x={blende:.18};if(L.satz<9)L.satz+=dt;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2};if(L.flug)abbruch();if(L.y>0)L.y=Math.max(0,L.y-dt*7);}else{L.tod=0;
   if(W.dash>0||L.satz<.40&&W.anim<=0||L.satz<.56&&!g.walk&&W.anim<=0){n='Satz';x={blende:.045,dauer:.58,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.36,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=u.attackClip;x={blende:/^(Sturz|Himmel|Abstoss)/.test(n)?.045:.06,dauer:L.rund?0:u.attackDuration,serie:u.attackSerial};}
   else if(g.walk)n=g.jog?'Jog_Fwd_Loop':'Walk_Loop';
   if(n==='Idle_Loop'&&/^(Stich|Feger|Sprung|Gleit|Sturz_halt|Himmel_land)/.test(s.name)&&(L.halt+=dt)<.10){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;}
  if(!s.dauer(n))n='Idle_Loop';const vor=s.aktion?.time||0,geht=/Walk|Jog/.test(n);s.spiele(n,x);if(geht){const q=kl(g.speed/s.tempo(n),.45,1.6);L.lauf=L.lauf?L.lauf+(q-L.lauf)*(1-Math.exp(-dt*17)):q;s.aktion.setEffectiveTimeScale(L.lauf);}
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);s.gruppe.position.y=L.y/GROESSE;
  if(W.aktiv&&g.walk&&W.dash<=0&&geht&&dt>0){const d=s.aktion.getClip().duration,a=vor/d,e=s.aktion.time/d;if([.02,.52].some(q=>e>=a?q>a&&q<=e:q>a||q<=e))W.schritt(n==='Jog_Fwd_Loop');}
  if(L.land&&L.satz>.34){L.land=false;const a=W.p.position;V.wolke(a,5,{hoch:.08,unten:.03,streu:.3,weg:1.7,gross:.36,leben:.6,staerke:.55});}
  const voll=W.mp>=J.himmel.kraft;s.glut=Math.min(1,(W.schmiede||0)*.07);s.hell(.8+(voll?.35+.12*Math.sin(s.uhr*4):0));s.nach(dt*halt,{luft:(W.innen?.25:.55)+Math.min(1,g.speed*.13)+(L.satz<.4?1.2:0)+(L.flug?1:0)});
  // Von den zerrissenen Rändern der Flügel löst sich Glut, mehr, wenn der Auftrieb für den Himmelsturz reicht
  if(dt>0&&!tot&&(L.asche-=dt)<=0&&!L.flug){L.asche=(voll?.30:.85)/(1+Math.min(1,g.speed*.2));s.fluegelSpitze(zf()<.5?'l':'r',Math.floor(zf()*4),o);V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*.4-g.x*.15,vy:.1+zf()*.3,vz:(zf()-.5)*.4-g.z*.15,gross:.013+zf()*.011,leben:1.3,art:1,farbe:'glut',staerke:.85,steigt:.25});}
  const c=W.anim>0?s.schlag(n):null,t=s.aktion?.time||0,zieht=!!c&&c.ab!==undefined&&c.schlag!==undefined&&t>c.ab&&t<c.schlag+.10||/^(Sturz_flug|Himmel_sturz)$/.test(n);
  V.spur(dt,0,n==='Feger'?s.klinge('',paar):s.schneide(paar),zieht&&halt===1,W.schmiede>=6?'glut':'gold');V.spur(dt,1,paar2,false,'gold');
 }
 // ---- Verwandlung: Er kniet in den eigenen Flügeln, sie reißen auf, er steigt auf, kreist die Lanze und landet ----
 function szene({neu,q}){
  const staub=(n,k)=>{const p=q();for(let j=n;j--;){const a=zf()*6.28,d=2+zf()*4*k;V.hauch(p.x+Math.sin(a)*.5,p.y+.1+zf()*.4,p.z+Math.cos(a)*.5,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:.3+zf()*1.2,gross:.45+zf()*.35,leben:1.1,steigt:.2,staerke:.55});}};
  const spitzen=()=>{for(const s of ['l','r'])for(let j=0;j<4;j++){neu.fluegelSpitze(s,j,o);for(let i=3;i--;)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*2,vy:-1+zf()*1.6,vz:(zf()-.5)*2,gross:.022+zf()*.022,leben:1.3,art:1,farbe:'gold',staerke:1,steigt:-.5});}};
  return {dauer:4.2,bruch:1.44,zoom:.58,farbe:{licht:0xffc070,wirkung:'gold'},
   schritte:[[1.44,()=>{const p=q();neu.blitzen(.9);V.knall(p.x,p.y+.9,p.z,{gross:1.5,dauer:.8,art:0,farbe:'staub',hell:.25});staub(16,1);spitzen();for(let j=30;j--;){const a=zf()*6.28,d=3+zf()*5;V.hauch(p.x,p.y+.7+zf(),p.z,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:zf()*4,gross:.03+zf()*.03,leben:1.2,art:j%3?1:2,farbe:j%3?'gold':'staub',staerke:1,steigt:j%3?-.8:5});}}],
    [1.94,()=>{staub(12,.9);spitzen();const p=q();V.ring(p,2.8,{dauer:.6,staerke:.9});W.shake=Math.max(W.shake,.16);}],[2.46,()=>{staub(8,.7);spitzen();}],
    [3.14,()=>{const p=q(),wk=W.p.rotation.y;v.set(p.x+Math.sin(wk)*1.9,p.y,p.z+Math.cos(wk)*1.9);aufprall(v,2.2,1.2);furche(v.x,v.z,wk,2.6,.8);neu.blitzen(.6);W.shake=Math.max(W.shake,.3);}]],
   bild(dt,t){const an=t>2.02&&t<2.74;V.spur(dt,0,neu.klinge('',paar),an,'gold');}};
 }
 return Object.assign(mod,{bauen,leer,angriff,spezial,weichen,tick,bild,figur,L,GROESSE,szene,szeneEnde(){V.spur(.1,0,paar,false,'gold');},klaenge(){W.klang?.lanze?.();},
  getroffen(){L.treffer++;return J.haut;},gang:()=>L.flug?.art==='himmel'?J.himmel.lenken:L.flug?0:.25,eile:()=>J.eile,nachfluss:()=>J.kraft.nachfluss,
  hud:{klasse:'lanze83',tasten:['Lanze','Sturzflug','Himmelsturz'],reserve:()=>'Auftrieb · '+Math.floor(W.mp),bereit:()=>W.mp>=J.himmel.kraft||L.flug?.art==='himmel'},
  probe(an){V.probe(an,W.p.position);},
  // für die Schmiede: die Lanzenklinge glüht
  glut(){const s=figur();if(!s)return null;const g=s.glutPaar82??={farbe:'warm',von:.1,knochen:[s.lanze],enden(i,z){return s.klinge('',z);}};g.netz=s.netze.grund;g.sicht=1;return g;}});
}
