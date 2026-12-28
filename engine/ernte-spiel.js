// Die Seelenernte im Spiel ab V. 0.9.67: weite, schwere Sensenschwünge. Jeder Treffer löst eine Seele, jede Seele macht die Schattenklinge länger, und alle zusammen werden zur Vernichtung.
// Figur: engine/seelenernte.js · Schattenklinge: engine/ernte-schatten.js · Werte: engine/balance.js ERNTE · W ist die Tür zum Hauptprogramm (tuer82). Aufbau wie engine/lanzer-spiel.js.
import {seelenernteBauen,GROESSE} from './seelenernte.js';
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),drall=(a,b)=>Math.atan2(Math.sin(a-b),Math.cos(a-b)),zf=Math.random,ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
export function ernteSpiel(W,{T,V,J,HOEHE={}}){
 const L={art:'',i:0,vor:0,satz:9,land:false,nr:0,tod:0,halt:0,lauf:0,treffer:0,rauch:0,funke:0,kreis:false,stufe:0,waechst:0,szene:false},spaeter=[],risse=new Map(),seelen=[],
  v=new T.Vector3(),w=new T.Vector3(),o=new T.Vector3(),r=new T.Vector3(),paar=[new T.Vector3(),new T.Vector3()],paar2=[new T.Vector3(),new T.Vector3()];
 const figur=()=>W.p.userData.knight?.ernte||null,klang=(n,x)=>W.klang?.spiel(n,x),lebt=h=>!!h&&W.lebt(h.g,h.e,h.stage),leben=h=>h.e?h.e.life:W.bhp;
 const brust=h=>h.g.position.y+(HOEHE[h.e?.art82]||1.1*(h.e?.elite?1.3:1)*(h.e?1:Math.min(1.5,W.wuchs(h.g))));
 const stufe=()=>Math.min(4,Math.floor(W.mp/25+1e-6)),mod={treffer:'ernte'};
 async function bauen(laden,klon){
  const [s]=await Promise.all([seelenernteBauen(T,laden,{klon}),V.knallLaden()]),wrap=new T.Group();wrap.add(s.gruppe);wrap.scale.setScalar(GROESSE);s.spiele('Idle_Loop');s.mixer.update(.01);
  return {wrap,model:s.modell,mixer:s.mixer,clips:s.clips,key:'Idle_Loop',action:s.aktion,serial:-1,ernte:s,gestalt82:mod,held82:{bild}};
 }
 function leer(){Object.assign(L,{art:'',i:0,vor:0,satz:9,land:false,kreis:false,waechst:0,szene:false,stufe:stufe()});spaeter.length=seelen.length=0;risse.clear();const s=figur();if(s){s.gruppe.position.y=0;s.wachsen(1);klinge(s);s.schatten.sofort();}V.ruhe();}
 function clip(n,d){const u=W.p.userData;W.cd=W.anim=d;u.attackClip=n;u.attackDuration=u.attackTotal750=d;u.attackSerial=(u.attackSerial||0)+1;return d/(figur()?.dauer(n)||d);}
 const dann=(t,fn)=>spaeter.push({t,fn,nr:W.p.userData.attackSerial});
 const frei=()=>W.frei()&&!!figur(),flott=()=>1+W.attrs[4]*.022,zuZiel=z=>{const a=W.p.position,b=z.g.position;return Math.atan2(b.x-a.x,b.z-a.z);},rand=h=>Math.hypot(h.g.position.x-W.p.position.x,h.g.position.z-W.p.position.z)-W.radius(h.g);
 // Ausbruch aus Schatten: Rauch, taumelnde Fetzen, Splitter und wenige Funken. Keine Leuchtwolke
 const bruch=(x,y,z,g=1,{fx=0,fz=0,auf=1.4}={})=>{for(let j=3;j--;)V.hauch(x+(zf()-.5)*.3*g,y+(zf()-.5)*.2*g,z+(zf()-.5)*.3*g,{vx:fx*.5+(zf()-.5)*1.2,vy:auf*.4*zf(),vz:fz*.5+(zf()-.5)*1.2,gross:(.42+.22*zf())*g,leben:.75,farbe:'schatten',staerke:.95,steigt:.25});
  for(let j=Math.round(4*g);j--;){const a=zf()*6.283,d=1.2+zf()*2.2;V.hauch(x,y,z,{vx:fx+Math.sin(a)*d,vy:auf*(.3+zf()),vz:fz+Math.cos(a)*d,gross:(.10+.13*zf())*Math.sqrt(g),leben:.55+zf()*.4,art:3,farbe:'schatten',staerke:1,steigt:.2});}
  for(let j=Math.round(4*g);j--;){const a=zf()*6.283,d=2+zf()*3.4;V.hauch(x,y,z,{vx:fx+Math.sin(a)*d,vy:auf*(.4+1.4*zf()),vz:fz+Math.cos(a)*d,gross:j%2?.030:.045,leben:.35+zf()*.3,art:j%2?1:2,farbe:j%2?'violett':'schatten',staerke:1,steigt:j%2?-1.4:6});}};
 const boden=(x,z)=>{const y=W.boden(x,z),a=W.p.position.y;return Math.abs(y-a)<1.6?y:a;},vorn=(z,d,wk=W.p.rotation.y,seite=0)=>{const a=W.p.position;z.set(a.x+Math.sin(wk)*d+Math.cos(wk)*seite,a.y,a.z+Math.cos(wk)*d-Math.sin(wk)*seite);z.y=boden(z.x,z.z);return z;};
 function angriff(schwer){
  if(!schwer&&figur()&&(W.dash>0||L.satz<J.kreis.fenster)&&W.aktiv&&!(W.p.userData.reaction>0)){if(W.dash>0){L.kreis=true;return;}return kreis();}
  if(!frei())return;if(W.cd>0){if(W.cd<=.40)W.puffer(schwer);return;}W.puffer(null);return schwer?riss():mahd();
 }
 // ---- Seelen: lösen sich aus dem Gegner und fliegen in den Sensenkopf ----
 function seele(ort,n=1){for(let i=n;i--;){if(seelen.length>14)seelen.shift();const a=zf()*6.283;seelen.push({t:-.04*i,d:.55+zf()*.2,von:ort.clone(),x:Math.sin(a)*(.6+zf()),y:.7+zf()*.9,z:Math.cos(a)*(.6+zf()),rest:0});}}
 function seelenTick(dt){const s=figur();if(!s||!seelen.length)return;s.kopf(o);for(let i=seelen.length-1;i>=0;i--){const q=seelen[i];if((q.t+=dt)<0)continue;const u=q.t/q.d;if(u>=1){seelen.splice(i,1);s.blitzen(.35);for(let j=3;j--;)V.hauch(o.x,o.y,o.z,{vx:(zf()-.5)*1.8,vy:(zf()-.4)*1.6,vz:(zf()-.5)*1.8,gross:j?.12:.022,leben:.4,art:j?3:1,farbe:j?'schatten':'violett',staerke:1,steigt:0});continue;}
   const e=u*u*(3-2*u),b=Math.sin(Math.PI*u);v.copy(q.von).lerp(o,e);v.x+=q.x*b;v.y+=q.y*b;v.z+=q.z*b;const zx=(v.x-(q.vx??v.x))/Math.max(.004,dt),zy=(v.y-(q.vy??v.y))/Math.max(.004,dt),zz=(v.z-(q.vz??v.z))/Math.max(.004,dt);q.vx=v.x;q.vy=v.y;q.vz=v.z;q.rest+=dt;while(q.rest>.026){q.rest-=.026;q.n=(q.n||0)+1;const kern=q.n%3===0;V.hauch(v.x+(zf()-.5)*.06,v.y+(zf()-.5)*.06,v.z+(zf()-.5)*.06,{vx:zx*.35,vy:zy*.35,vz:zz*.35,gross:kern?.034:q.n%3===1?.17:.22,leben:kern?.22:.38,art:kern?1:q.n%3===1?3:0,farbe:kern?'geist':'schatten',staerke:1,steigt:.1});}}}
 function laden(n){const vor=stufe();W.mp=Math.min(100,W.mp+n);const jetzt=stufe();if(jetzt>vor){const s=figur();s?.blitzen(jetzt===4?1.8:.8);klang(jetzt===4?'ernte_voll':'ernte_stufe',{tempo:.92+.08*jetzt});if(jetzt===4){const a=W.p.position;V.wolke(a,6,{hoch:.2,unten:.05,streu:.5,weg:1.4,gross:.5,leben:.8,farbe:'schatten',staerke:.95});V.wolke(a,12,{hoch:.5,unten:.05,streu:.6,weg:.9,auf:1.6,art:3,gross:.17,leben:1.0,farbe:'schatten',staerke:1});}}}
 function treffen(h,n,{ort=null,richt=null,kraft=0,wucht=.06,ton='',laedt=true}={}){
  if(!lebt(h))return false;const vor=leben(h),st=h.stage,hs=W.hitstop,sh=W.shake,z=risse.get(h.g);W.schlag(h,n*(z?1+J.riss.mehr:1));const tot=h.e?h.e.life<=0||h.e.dead760:W.stage!==st||W.bhp<=0;if(!tot&&leben(h)>=vor)return false;
  W.hitstop=Math.max(hs,wucht);W.shake=Math.max(sh,.08);if(h.g.position.distanceTo(W.p.position)>W.hetzeAb)W.hetzen(h.e);
  const q=ort||o.set(h.g.position.x,brust(h),h.g.position.z);for(let j=7;j--;)V.hauch(q.x,q.y,q.z,{vx:(richt?.x||0)*3.4+(zf()-.5)*3.4,vy:zf()*2.6,vz:(richt?.z||0)*3.4+(zf()-.5)*3.4,gross:[.28,.15,.036][j%3],leben:.55,art:[0,3,1][j%3],farbe:j%3===2?'violett':'schatten',staerke:1,steigt:j%3===2?-1:.3});
  if(laedt){seele(q,z?2:1);laden(kraft+(z?J.kraft.riss:0));}if(ton)klang(ton,{ort:h.g.position});W.hud();return tot?2:1;
 }
 // Treffpunkt am Rand des Gegners; die Sense schlägt quer, deshalb fliegt es zur Seite weg
 const punkt=(h,seite=0)=>{const a=W.p.position,g=h.g.position,re=W.radius(h.g);r.set(g.x-a.x,0,g.z-a.z).normalize();v.set(g.x-r.x*re*.6,brust(h),g.z-r.z*re*.6);if(seite){const x=r.x;r.x=r.x*.35+r.z*seite;r.z=r.z*.35-x*seite;r.normalize();}return v;};
 const bogen=(weit,halb)=>{const a=W.p.position,wk=W.p.rotation.y;return W.feinde(weit+3,a,weit+3).filter(h=>{const g=h.g.position,x=g.x-a.x,z=g.z-a.z,d=Math.hypot(x,z),re=W.radius(h.g);return Math.abs(g.y-a.y)<1.4&&d-re<weit&&(d<re+.3||Math.abs(drall(Math.atan2(x,z),wk))<halb+Math.asin(Math.min(.95,re/d)))&&W.sicht(a.x,a.z,g.x,g.z);});};
 const bahn=(lang,breit)=>{const a=W.p.position,wk=W.p.rotation.y,sx=Math.sin(wk),sz=Math.cos(wk);return W.feinde(lang+3,a,lang+3).filter(h=>{const g=h.g.position,x=g.x-a.x,z=g.z-a.z,re=W.radius(h.g),l=x*sx+z*sz,q=Math.abs(x*sz-z*sx);return Math.abs(g.y-a.y)<1.4&&l>-.1&&l-re<lang&&q<breit+re*.8&&W.sicht(a.x,a.z,g.x,g.z);});};
 const dazu=(liste,weit,schwer)=>{for(const h of W.nahziele(weit,schwer))if(!liste.some(q=>q.g===h.g))liste.push(h);return liste;};
 function ernten(liste,n,{ziele=6,weitere=.8,wucht=.07,seite=0,schwer=false,laut=1}={}){
  let k=0;const m=1+J.kraft.mehr*stufe();for(const h of liste){if(k>=ziele)break;if(W.friedlich(h.e)&&k)continue;punkt(h,seite);if(treffen(h,n*m*(k?weitere:1),{ort:v,richt:r,kraft:k?J.kraft.weitere:J.kraft.erster,wucht,ton:k>1?'':'ernte_treffer'})){k++;if(schwer)W.taumeln(h.e);}}
  if(k){W.shake=Math.max(W.shake,.13*laut+.02*k);figur()?.blitzen(.45);}return k;
 }
 const reich=()=>J.kraft.weit*stufe();
 // ---- Schwach: Mahd von rechts, Mahd von links, Schnitt von oben ----
 function mahd(){
  const S=J.mahd,i=L.art==='mahd'&&W.kette>0?L.i%3:0;if(W.st<S.ausdauer[i])return;
  W.st-=S.ausdauer[i];W.stPause=.5;L.art='mahd';L.i=i+1;W.kette=1.45;const z=W.ziel(5.6),n=['Mahd1','Mahd2','Schnitt'][i],f=clip(n,S.dauer[i]/flott()),t=figur().schlag(n);
  if(z)W.p.rotation.y=zuZiel(z);const d=z?rand(z):99;L.vor=z?kl(d-[1.9,1.9,1.8][i],0,[1.2,1.2,1.7][i]):[.45,.45,.7][i];W.schwer=i===2;
  W.klang?.treffen?.(i===2?'ernte_schnitt':'ernte_schwung',t.schlag*f,{tempo:[1,1.06,1][i]})||W.sound('swing');
  W.einschlag(t.schlag*f,()=>{if(!W.aktiv||!figur())return;const k=ernten(dazu(bogen(S.weit[i]+reich(),S.bogen[i]),2,i===2),S.schaden[i],{ziele:S.ziele[i],weitere:S.weitere,wucht:[.07,.07,.12][i],seite:i===0?1:i===1?-1:0,schwer:i===2,laut:i===2?1.6:1});if(i===2){vorn(v,2.1);einschlag(v,1.5);if(!k)klang('ernte_boden',{laut:.8});}});W.hud();
 }
 const einschlag=(q,gross,k=1)=>{V.wolke(q,Math.round(7*k),{hoch:.12,unten:.05,streu:.35*gross,weg:2.1,gross:.46,leben:.85,staerke:.6});
  for(let j=Math.round(14*k);j--;){const a=zf()*6.283,d=1.4+zf()*2.6*gross*.6;V.hauch(q.x,q.y+.06,q.z,{vx:Math.sin(a)*d,vz:Math.cos(a)*d,vy:1.6+zf()*3,gross:.035+zf()*.035,leben:.75,art:j%3?2:1,farbe:j%3?'staub':'violett',staerke:1,steigt:j%3?5.5:-1.4});}W.shake=Math.max(W.shake,.16*k);};
 const furche=(x,z,wk,lang,breit,bleibt=2.4)=>W.warnung?.neu({x:x-Math.sin(wk)*lang*.5,z:z-Math.cos(wk)*lang*.5,y:x<14?W.p.position.y:undefined,w:wk,r:lang,bahn:true,breite:breit,wie:['kralle','violett'],held:true,dauer:.06,ausklang:bleibt});
 // Schatten bricht der Reihe nach aus der Bahn: Rauch, Erdbrocken und Funken, kein Strahl
 const dornen=(wk,lang)=>{for(let i=0;i<7;i++){const d=1.7+i*(lang-1.7)/6.5,seite=(i%2?1:-1)*(.08+zf()*.16);dann(.018*i,()=>{vorn(v,d,wk,seite);const g=.62+.05*i;bruch(v.x,v.y+.25,v.z,g*1.25,{auf:2.6});
  for(let j=5;j--;)V.hauch(v.x+(zf()-.5)*.4,v.y+.08,v.z+(zf()-.5)*.4,{vx:(zf()-.5)*1.8,vy:2+zf()*3.2,vz:(zf()-.5)*1.8,gross:.04+zf()*.04,leben:.7,art:j%2?2:1,farbe:j%2?'staub':'violett',staerke:1,steigt:j%2?6:-1.2});});}};
 // ---- Aus dem Ausweichen: ein voller Kreis ----
 function kreis(){
  const S=J.kreis;if(W.st<S.ausdauer)return;W.puffer(null);W.st-=S.ausdauer;W.stPause=.5;L.satz=9;L.land=L.kreis=false;L.art='mahd';L.i=2;W.kette=1.45;const f=clip('Kreis',S.dauer/flott()),t=figur().schlag('Kreis'),z=W.ziel(5);if(z)W.p.rotation.y=zuZiel(z);L.vor=z?kl(rand(z)-1.4,0,1.2):.3;W.schwer=false;
  W.klang?.treffen?.('ernte_schwung',t.schlag*f,{tempo:.88,laut:1.1});W.einschlag(t.schlag*f,()=>{if(!W.aktiv||!figur())return;ernten(dazu(W.feinde(S.weit+reich()+2).filter(h=>rand(h)<S.weit+reich()&&Math.abs(h.g.position.y-W.p.position.y)<1.4),1.9,false),S.schaden,{ziele:8,weitere:.9,wucht:.08,seite:1});const a=W.p.position,R=(S.weit+reich())*.8;for(let i=14;i--;){const q=i/14*6.283,x=a.x+Math.sin(q)*R,z=a.z+Math.cos(q)*R;V.hauch(x,boden(x,z)+.12,z,{vx:Math.cos(q)*2.4,vy:.3,vz:-Math.sin(q)*2.4,gross:i%2?.42:.20,leben:.6,art:i%2?0:3,farbe:i%3?'staub':'schatten',staerke:.7,steigt:.2});}});W.hud();
 }
 // ---- Schwer: Seelenriss. Das Blatt fährt ein, dann reißt er ihnen die Seele heraus. Wer entseelt ist, nimmt mehr Schaden und gibt mehr Seelen ----
 function riss(){
  const S=J.riss;if(W.st<S.ausdauer)return;W.st-=S.ausdauer;W.stPause=.6;L.art='riss';L.i=0;const z=W.ziel(S.weit+1.5),f=clip('Zug',S.dauer/flott()),t=figur().schlag('Zug');if(z)W.p.rotation.y=zuZiel(z);L.vor=z?kl(rand(z)-2.4,0,1.6):.5;W.schwer=true;W.p.userData.impact=null;let liste=[];
  W.klang?.treffen?.('ernte_schnitt',t.schlag*f,{tempo:1.1});
  dann(t.schlag*f,()=>{if(!figur())return;const wk=W.p.rotation.y;liste=dazu(bahn(S.weit+reich(),S.breit),2,true).slice(0,S.ziele);vorn(v,2.0);einschlag(v,1.2,.9);vorn(o,S.weit+reich());furche(o.x,o.z,wk,S.weit+reich()-1.2,1.0);dornen(wk,S.weit+reich());klang('ernte_boden',{ort:v});
   for(const h of liste){punkt(h);treffen(h,S.schaden,{ort:v,richt:r,kraft:J.kraft.erster*.6,wucht:.09,ton:'ernte_treffer'});}});
  dann(t.zug*f,()=>{const s=figur();if(!s)return;klang('ernte_riss');W.shake=Math.max(W.shake,.18);const a=W.p.position;let k=0;for(const h of liste){if(!lebt(h))continue;punkt(h);const q=v.clone();r.multiplyScalar(-1);if(!treffen(h,S.riss,{ort:q,richt:r,kraft:J.kraft.weitere,wucht:.10}))continue;k++;W.taumeln(h.e);if(rand(h)>1.6)W.schieben(h,-(h.g.position.x-a.x)/Math.max(.1,h.d),-(h.g.position.z-a.z)/Math.max(.1,h.d),S.zug);if(lebt(h))risse.set(h.g,{h,t:S.haelt,uhr:0});seele(q,3);
    bruch(q.x,q.y+.1,q.z,1.1);s.kopf(o);for(let j=8;j--;){v.copy(q).lerp(o,zf()*.6);w.copy(o).sub(q).multiplyScalar(1.4+zf());V.hauch(v.x,v.y,v.z,{vx:w.x,vy:w.y+.4,vz:w.z,gross:j%2?.20:.03,leben:.42,art:j%2?3:1,farbe:j%2?'schatten':'violett',staerke:1,steigt:.1});}}if(k)s.blitzen(.7);});W.hud();
 }
 function risseTick(dt){for(const [g,z] of risse){if((z.t-=dt)<=0||!lebt(z.h)){risse.delete(g);continue;}if((z.uhr-=dt)>0)continue;z.uhr=.07;const h=brust(z.h),a=zf()*6.283,re=W.radius(g)*.8+.1;V.hauch(g.position.x+Math.sin(a)*re,h-.5+zf()*.9,g.position.z+Math.cos(a)*re,{vx:Math.sin(a)*.3,vy:.7+zf()*.6,vz:Math.cos(a)*.3,gross:.14+.10*zf(),leben:.8,art:zf()<.5?0:3,farbe:'schatten',staerke:1,steigt:.4});}}
 // ---- Fähigkeit: Vernichtung. Alle Seelen fahren in die Klinge, sie wächst über ihn hinaus, dann fällt alles vor ihm ----
 function spezial(){
  if(!frei()||W.cd>.15||W.pause>0)return;const S=J.vernichtung;if(W.mp<100-1e-6)return W.sagen('Die Vernichtung braucht 100 Seelen. Jeder Treffer löst eine.');
  W.puffer(null);W.mp=0;W.pause=S.pause;W.schwer=true;L.art='vernichtung';L.i=0;L.vor=0;L.waechst=1;W.p.userData.impact=null;const z=W.ziel(S.weit+1),d=S.dauer/(1+W.attrs[4]*.012),f=clip('Vernichtung',d),t=figur().schlag('Vernichtung');if(z)W.p.rotation.y=zuZiel(z);klang('ernte_hebt');
  const s=figur();s.blitzen(1.4);for(let i=0;i<9;i++)dann((.16+i*.055)*f,()=>{const a=W.p.position,q=zf()*6.283,R=1.6+zf()*1.6;seele(o.set(a.x+Math.sin(q)*R,a.y+.1,a.z+Math.cos(q)*R).clone(),1);});
  dann(t.schlag*f*.70,()=>{L.waechst=2;const q=W.ziel(S.weit+1);if(q)W.p.rotation.y+=kl(drall(zuZiel(q),W.p.rotation.y),-.9,.9);L.vor=.6;klang('ernte_vernichtung');});
  dann(t.schlag*f,()=>vernichten(t.schlag*f));dann((t.schlag+.42)*f,()=>{L.waechst=0;});W.hud();
 }
 function vernichten(){
  const S=J.vernichtung,s=figur(),a=W.p.position,wk=W.p.rotation.y;if(!s)return;let k=0,tot=0;
  for(const h of bogen(S.weit,S.bogen)){if(W.friedlich(h.e))continue;punkt(h,1);const q=v.clone(),e=treffen(h,W.gross(h)==='boss'?S.boss:S.schaden,{ort:q,richt:r,wucht:.16,laedt:false,ton:k<2?'ernte_treffer':''});if(!e)continue;k++;if(e===2){tot++;seele(q,3);}else W.taumeln(h.e);bruch(q.x,q.y,q.z,1.5,{fx:r.x*2.5,fz:r.z*2.5,auf:2});for(let j=9;j--;)V.hauch(q.x+(zf()-.5)*.5,q.y-.5+zf(),q.z+(zf()-.5)*.5,{vx:(zf()-.5)*.7,vy:1.6+zf()*2.6,vz:(zf()-.5)*.7,gross:[.32,.20,.034][j%3],leben:.9,art:[0,3,1][j%3],farbe:j%3===2?'violett':'schatten',staerke:1,steigt:.5});}
  // Die Klinge pflügt einen Halbkreis in den Boden: Bild für Bild von rechts nach links
  for(let i=0;i<9;i++){const q=wk-1.75+i*.4375,R=S.weit*.82;dann(.012*i,()=>{const x=a.x+Math.sin(q)*R,z=a.z+Math.cos(q)*R,y=boden(x,z);o.set(x,y,z);V.wolke(o,2,{hoch:.3,unten:.05,streu:.4,weg:2,gross:.62,leben:1.1,staerke:.6});bruch(x,y+.25,z,1.35,{fx:Math.sin(q)*2,fz:Math.cos(q)*2,auf:2.4});for(let j=6;j--;)V.hauch(x,y+.1,z,{vx:Math.sin(q)*(2+zf()*4)+(zf()-.5)*2,vy:1+zf()*4,vz:Math.cos(q)*(2+zf()*4)+(zf()-.5)*2,gross:j%2?.05:.06,leben:.9,art:j%2?1:2,farbe:j%2?'violett':'staub',staerke:1,steigt:j%2?-1.2:6});});}
  s.blitzen(2.2);W.shake=Math.max(W.shake,.55);W.hitstop=Math.max(W.hitstop,k?.14:.04);if(tot)laden(Math.min(48,tot*S.zurueck));W.hud();
 }
 function weichen(){L.satz=0;L.land=true;L.kreis=false;L.waechst=0;L.nr++;L.vor=0;const a=W.p.position;V.wolke(a,5,{hoch:.5,unten:.05,streu:.35,weg:.9,gross:.42,leben:.7,staerke:.55});V.wolke(a,8,{hoch:1.3,unten:.2,streu:.4,weg:.9,art:3,gross:.20,leben:.7,staerke:1,farbe:'schatten'});return !!klang('ernte_schatten');}
 function tick(dt){
  const a=W.p.position,u=W.p.userData;if(u.reaction>0||W.dash>0){L.vor=0;L.waechst=0;}
  for(let i=spaeter.length-1;i>=0;i--){const q=spaeter[i];if(q.nr!==u.attackSerial||u.reaction>0||W.dash>0)spaeter.splice(i,1);else if((q.t-=dt)<=0){spaeter.splice(i,1);q.fn();}}
  if(L.kreis&&W.dash<=0){L.kreis=false;if(figur()&&W.aktiv&&!(u.reaction>0))kreis();}
  if(L.vor){const s=Math.sign(L.vor)*Math.min(Math.abs(L.vor),dt*5.5),wk=W.p.rotation.y,x=a.x+Math.sin(wk)*s,z=a.z+Math.cos(wk)*s;L.vor-=s;if(Math.abs(L.vor)<1e-4)L.vor=0;if(!W.wand(x,z)&&W.begehbar(x,z)){a.x=x;a.z=z;}else L.vor=0;}
  if(L.waechst===2)W.schutz=.12;risseTick(dt);seelenTick(dt);
 }
 // Wie weit die Schattenklinge reicht: jede Stufe ein Stück, zur Vernichtung weit über ihn hinaus
 function klinge(s,schlaegt=false){const n=stufe(),z=s.schatten.ziel;if(L.waechst){z.weit=L.waechst===2?2.15:1.6;z.kraft=1;z.wild=1;z.schnell=L.waechst===2?9:4.5;}else{z.weit=.98+.055*n;z.kraft=schlaegt?.62+.09*n:n===4?.22:0;z.wild=n===4?.35:.08*n;z.schnell=schlaegt?30:20;}}
 function bild(dt,k){
  const s=k.ernte,g=W.lauf,u=W.p.userData,tot=!W.lebendig;let n='Idle_Loop',x={blende:.26};if(L.satz<9)L.satz+=dt;
  if(tot){L.tod+=dt;n='Tod';x={blende:.10,dauer:2.2};L.waechst=0;}else{L.tod=0;
   if(W.dash>0||L.satz<.42&&W.anim<=0||L.satz<.56&&!g.walk&&W.anim<=0){n='Schatten';x={blende:.05,dauer:.58,serie:L.nr};}
   else if(u.reaction>0){n='Treffer';x={blende:.05,dauer:.38,serie:L.treffer};}
   else if(u.healing>0){n='Heilen';x={blende:.12,dauer:.9,serie:W.heilungen};}
   else if(W.anim>0){n=u.attackClip;x={blende:/Mahd2|Schnitt/.test(n)&&/Mahd/.test(s.name)?.03:.08,dauer:u.attackDuration,serie:u.attackSerial};}
   else if(g.walk){n=g.jog?'Jog_Fwd_Loop':'Walk_Loop';x={blende:.22};}
   if(n==='Idle_Loop'&&/^(Mahd|Schnitt|Zug|Kreis|Vernichtung)/.test(s.name)&&(L.halt+=dt)<.16){n=s.name;x={serie:u.attackSerial};}else if(n!==s.name)L.halt=0;}
  if(!s.dauer(n))n='Idle_Loop';const vor=s.aktion?.time||0,geht=/Walk|Jog/.test(n);s.spiele(n,x);if(geht){const q=kl(g.speed/s.tempo(n),.45,1.6);L.lauf=L.lauf?L.lauf+(q-L.lauf)*(1-Math.exp(-dt*17)):q;s.aktion.setEffectiveTimeScale(L.lauf);}
  k.key=n;k.action=s.aktion;const halt=W.hitstop>0?.06:1;s.mixer.update(dt*halt);u.body.position.y=0;u.body.rotation.set(0,0,0);
  if(W.aktiv&&g.walk&&W.dash<=0&&geht&&dt>0){const d=s.aktion.getClip().duration,a=vor/d,e=s.aktion.time/d;if([.02,.52].some(q=>e>=a?q>a&&q<=e:q>a||q<=e))W.schritt(n==='Jog_Fwd_Loop');}
  if(L.land&&L.satz>.36){L.land=false;const a=W.p.position;V.wolke(a,5,{hoch:.3,unten:.03,streu:.35,weg:1.3,gross:.42,leben:.7,staerke:.9,farbe:'schatten'});}
  const c=W.anim>0?s.schlag(n):null,t=s.aktion?.time||0,zieht=!!c&&c.ab!==undefined&&t>c.ab&&t<c.bis,stf=stufe(),voll=stf===4;klinge(s,zieht);if(tot)Object.assign(s.schatten.ziel,{kraft:0,schnell:2.5});
  s.hell(tot?Math.max(.04,1-L.tod*.6):.70+.09*stf+(voll?.14*Math.sin(s.uhr*4.2):0)+(L.waechst?.8:0)+Math.min(.15,(W.schmiede||0)*.02));
  s.nach(dt*halt,{luft:(W.innen?.22:.5)+Math.min(1.1,g.speed*.14)+(L.satz<.42?1.2:0)+(L.waechst?.9:0)});
  // Rauch um die Füße und an den Fetzen des Umhangs, Funken aus dem Sensenkopf: mehr, je voller die Sense
  if(dt>0&&!tot&&(L.rauch-=dt)<=0){L.rauch=(voll?.09:.17)/(1+Math.min(1,g.speed*.2));s.saum(Math.floor(zf()*7),o);V.hauch(o.x,o.y-.15,o.z,{vx:(zf()-.5)*.3-g.x*.1,vy:.05+zf()*.12,vz:(zf()-.5)*.3-g.z*.1,gross:.28+zf()*.20,leben:1.1,farbe:'schatten',staerke:.80,steigt:.12});}
  if(dt>0&&!tot&&(L.funke-=dt)<=0){L.funke=[.42,.26,.17,.11,.055][stf]*(L.waechst?.25:1);if(zf()<.6)s.kopf(o);else s.spitze(o);V.hauch(o.x+(zf()-.5)*.2,o.y+(zf()-.5)*.2,o.z+(zf()-.5)*.2,{vx:(zf()-.5)*.5,vy:.2+zf()*.4,vz:(zf()-.5)*.5,gross:.07+zf()*.07,leben:.9,art:3,farbe:'schatten',staerke:1,steigt:.25});}
  if(L.satz<.40&&dt>0){const a=W.p.position;if((L.zug=(L.zug||0)+dt)>.022){L.zug=0;const art=zf();V.hauch(a.x+(zf()-.5)*.6,a.y+.1+zf()*1.1,a.z+(zf()-.5)*.6,art<.45?{vx:(zf()-.5)*.5,vy:.1,vz:(zf()-.5)*.5,gross:.26+zf()*.18,leben:.55,farbe:'schatten',staerke:.85,steigt:.2}:art<.75?{vx:(zf()-.5)*.6,vy:.1,vz:(zf()-.5)*.6,gross:.34,leben:.6,farbe:'staub',staerke:.4,steigt:.1}:{vx:(zf()-.5)*1.2,vy:.3+zf()*.6,vz:(zf()-.5)*1.2,gross:.14,leben:.6,art:3,farbe:'schatten',staerke:1,steigt:.1});}}
  V.spur(dt,0,s.bahn(paar),zieht&&t>c.schlag-.09&&halt===1,W.schmiede>=6?'glut':'schatten');V.spur(dt,1,paar2,false,'violett');
 }
 // ---- Verwandlung: sein Schatten breitet sich aus, verschlingt ihn und gibt etwas anderes wieder her. Die Sense wächst ihm aus der Faust ----
 function szene({neu,q}){
  neu.wachsen(.001);Object.assign(neu.schatten.ziel,{weit:1,kraft:0,wild:0,schnell:9});neu.schatten.sofort();neu.hell(.2);let gibt=0;const p0=()=>q();
  const fetzen=(n,k)=>{const p=p0();for(let j=n;j--;){const a=zf()*6.283,R=.3+zf()*1.5*k;V.hauch(p.x+Math.sin(a)*R,p.y+.1,p.z+Math.cos(a)*R,{vx:-Math.sin(a)*.6,vy:.7+zf()*1.6*k,vz:-Math.cos(a)*.6,gross:j%2?.35+zf()*.35:.16+zf()*.16,leben:1.1,art:j%2?0:3,farbe:'schatten',staerke:1,steigt:.4});}};
  return {dauer:4.6,bruch:1.30,zoom:.62,form:[.70,1.22],farbe:{licht:0x9a5cff,wirkung:'violett'},klang:'wandel_e',schrift:'#c9a2ff',
   schritte:[[.05,()=>{V.flaeche(0,p0(),2.5,1,{art:0,glut:.55,farbe:'violett',schnell:2.2});}],[.45,()=>fetzen(12,1)],[.80,()=>{fetzen(16,1.2);W.shake=Math.max(W.shake,.10);}],[1.10,()=>fetzen(18,1.2)],
    [1.36,()=>{const p=p0();for(let i=5;i--;)bruch(p.x+Math.sin(i*1.257)*.4,p.y+.5,p.z+Math.cos(i*1.257)*.4,1.4,{auf:2.6});fetzen(20,1.4);neu.hell(.9);W.shake=Math.max(W.shake,.22);}],[1.70,()=>fetzen(12,1)],[2.0,()=>{neu.blitzen(1);}],
    [2.10,()=>{gibt=1;neu.hell(1.5);}],[2.62,()=>{neu.schatten.ziel.kraft=.9;neu.schatten.ziel.weit=1.2;neu.schatten.ziel.wild=.7;neu.blitzen(1.2);}],
    [2.98,()=>{const p=p0(),wk=W.p.rotation.y;for(let i=0;i<7;i++){const a=wk-1.5+i*.5;V.wolke(v.set(p.x+Math.sin(a)*2.2,p.y,p.z+Math.cos(a)*2.2),2,{hoch:.2,unten:.03,streu:.3,weg:1.6,gross:.5,leben:.9,staerke:.55});}W.shake=Math.max(W.shake,.16);}],
    [3.62,()=>{const p=p0();einschlag(p,2,1.6);for(let i=12;i--;){const a=i/12*6.283;V.hauch(p.x+Math.sin(a)*.6,p.y+.12,p.z+Math.cos(a)*.6,{vx:Math.sin(a)*4.4,vy:.25,vz:Math.cos(a)*4.4,gross:.5,leben:.8,farbe:i%3?'staub':'schatten',staerke:.8,steigt:.2});}V.flaeche(0,null,2.5,0,{art:0,glut:0,farbe:'violett',schnell:3});neu.blitzen(1.7);neu.hell(1);neu.schatten.ziel.kraft=.0;neu.schatten.ziel.weit=1.05;neu.schatten.ziel.schnell=2.5;W.shake=Math.max(W.shake,.32);}]],
   bild(dt,t){if(t<2.10){neu.wachsen(.001);neu.schatten.ziel.kraft=0;}if(gibt){const w1=ss(2.10,2.66,t);neu.wachsen(Math.max(.001,w1));gibt+=dt;if(w1<1&&gibt>1.014){gibt=1;neu.kopf(o);neu.stiel(w);for(let i=3;i--;){v.copy(o).lerp(w,zf());V.hauch(v.x,v.y,v.z,{vx:(zf()-.5)*.8,vy:(zf()-.3)*.8,vz:(zf()-.5)*.8,gross:i?.18:.03,leben:.6,art:i?3:1,farbe:i?'schatten':'violett',staerke:1,steigt:.2});}}}V.spur(dt,0,neu.bahn(paar),t>2.78&&t<3.26,'schatten');}};
 }
 return Object.assign(mod,{bauen,leer,angriff,spezial,weichen,tick,bild,figur,L,GROESSE,szene,risse,anfang:0,szeneEnde(){V.spur(.1,0,paar,false,'violett');V.flaeche(0,null,1,0,{art:0,glut:0,farbe:'violett',schnell:9});figur()?.wachsen(1);},klaenge(){W.klang?.ernte?.();},
  getroffen(){L.treffer++;return J.haut;},gang:()=>L.waechst?.12:.28,eile:()=>J.eile,nachfluss:()=>0,
  hud:{klasse:'ernte83',tasten:['Mahd','Seelenriss','Vernichtung'],reserve:()=>W.mp>=100?'Vernichtung · bereit':'Seelen · '+Math.floor(W.mp),bereit:()=>W.mp>=100||L.waechst>0},
  probe(an){V.probe(an,W.p.position);const s=figur();if(s){s.schatten.ziel.kraft=an?.5:0;s.schatten.sofort();}},
  glut(){const s=figur();if(!s)return null;const g=s.glutPaar82??={farbe:'warm',von:.1,knochen:[s.sense],enden(i,z){return s.schneide(z);}};g.netz=s.netze.grund;g.sicht=1;return g;}});
}
