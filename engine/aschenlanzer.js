// Der Aschenlanzer, zweites Siegel des Gebrochenen (ab V. 0.9.65): Figur mit Hörnern, Dornen, Lanze und Aschenflügeln.
// Kern: engine/held-kern.js, Bewegungen: engine/lanzer-plan.js. Die Flügel werden hier Bild für Bild gerechnet: jedes der 26 Gelenke folgt
// einer Haltung über eine eigene Feder, die Spitzen hängen beim Schlag nach. Keine Lichter.
import {heldKern,heldStoff,grob} from './held-kern.js';
import {plan,tempo,KETTEN} from './lanzer-plan.js';
export const DATEI='assets/figuren/aschenlanzer.glb',GROESSE=1.17;
const G=Math.PI/180,FINGER=['f1','f2','f3','f4'],GLIEDER={f1:4,f2:3,f3:3,f4:3,f5:2};
// Haltungen der Flügel in Grad: heb = anheben, zur = nach hinten schwenken, kipp = nach vorn neigen, arm = Unterarm nach außen,
// weit = Fächer öffnen (negativ = zusammengelegt), krumm = Finger zum Leib gebogen, wulst = Haut zwischen den Fingern gewölbt
export const FLUEGEL={
 ruhe:{heb:0,zur:13,kipp:2,arm:2,weit:-9,krumm:4},gang:{heb:-2,zur:18,kipp:4,arm:-2,weit:-13,krumm:6},lauf:{heb:10,zur:18,kipp:20,arm:8,weit:-6,krumm:-2},
 an:{heb:8,zur:24,kipp:6,arm:6,weit:-6,krumm:-2},stoss:{heb:4,zur:30,kipp:14,arm:6,weit:-14,krumm:-6},offen:{heb:14,zur:-4,kipp:-4,arm:30,weit:26,krumm:-8},
 hoch:{heb:44,zur:12,kipp:-10,arm:20,weit:20,krumm:-6},nieder:{heb:-24,zur:6,kipp:4,arm:12,weit:46,krumm:-2},sturz:{heb:2,zur:36,kipp:10,arm:8,weit:-16,krumm:-10},
 pfeil:{heb:-2,zur:34,kipp:12,arm:-10,weit:-24,krumm:-4},mantel:{heb:-6,zur:-95,kipp:8,arm:-10,weit:10,krumm:14},schreck:{heb:24,zur:8,kipp:-8,arm:14,weit:8,krumm:4},schlaff:{heb:-34,zur:16,kipp:0,arm:6,weit:-8,krumm:16}};
const WERTE=['heb','zur','kipp','arm','weit','krumm'];
export async function aschenlanzerBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Aschenlanzer';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[{n:'schurz',glieder:3,ende:.17,halt:.13,reib:.90,schwer:1,beine:.12,weit:.8},{n:'lende',glieder:3,ende:.16,halt:.10,reib:.92,schwer:1,beine:.12,weit:.8},{n:'rock_l',glieder:3,ende:.14,halt:.12,reib:.90,schwer:1,beine:.11,weit:.7},{n:'rock_r',glieder:3,ende:.14,halt:.12,reib:.90,schwer:1,beine:.11,weit:.7},
   {n:'wimpel',glieder:3,ende:.20,halt:.012,reib:.955,schwer:1,mitte:0,weit:2.4,wind:.0006}]});
 netz.name='Aschenlanzer';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;const mat=netz.material=heldStoff(T,netz.material,k.u,{an:true,kante:[1.25,.72,.22],rand:[.30,.22,.14],randKraft:.04,eigen:0,entfaerben:.12,hoehe:2.4,glut:1.2,glanz:.32});mat.envMapIntensity=.45;
 k.u.form.value=1;const grund=grob(T,netz),K=k.knochen,lanze=K('waffe_r'),rig=k.rig;
 // Kniekacheln, Ellenbogen und Beintaschen sitzen halb auf dem einen, halb auf dem anderen Glied
 const halb=['l','r'].flatMap(s=>[[K('knie_'+s),K('calf_'+s),.5],[K('elle_'+s),K('lowerarm_'+s),.5],[K('tasse_'+s),K('thigh_'+s),.42]]).filter(p=>p[0]&&p[1]);
 // ---------- Flügel ----------
 const v=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),X=new T.Vector3(1,0,0),Y=new T.Vector3(0,1,0),Z=new T.Vector3(0,0,1);
 const N=(()=>{const a=rig.l('fl_f1_3_l').clone().sub(rig.l('fl_b_l')),b=rig.l('fl_f4_2_l').clone().sub(rig.l('fl_b_l'));return a.cross(b).normalize();})();
 // Beugeachse der Finger: quer zum Finger, in der Haut
 const quer={};for(const f of Object.keys(GLIEDER)){const e=rig.l(`fl_${f}_${GLIEDER[f]-1}_l`).clone().sub(rig.l(`fl_${f}_0_l`)).normalize();quer[f]=new T.Vector3().crossVectors(N,e).normalize();}
 const kn=(n,s)=>K(`fl_${n}_${s}`),gel=['l','r'].map(s=>({s,m:s==='l'?1:-1,a:kn('a',s),b:kn('b',s),f:Object.fromEntries(Object.keys(GLIEDER).map(f=>[f,[...Array(GLIEDER[f])].map((_,i)=>kn(f+'_'+i,s))]))}));
 const wert={...FLUEGEL.ruhe},gang=Object.fromEntries(WERTE.map(w=>[w,0])),lag=[0,0,0];let art='ruhe',kraft=1,fest=null,druck=0,neig=0,phase=0,giert=0;const brustk=K('spine_03');
 // Drehung für die linke Seite setzen, rechts gespiegelt
 const setz=(b,m,liste)=>{q.identity();for(const [ax,w] of liste)if(w)q.multiply(q2.setFromAxisAngle(ax,w*G));if(m<0){q.y=-q.y;q.z=-q.z;}b.quaternion.copy(q);};
 function wahl(){if(fest)return;const c=k.aktion?.getClip(),l=c?.userData.fl;if(!l)return;const t=k.aktion.time;let e=l[0];for(const x of l)if(x[0]<=t+1e-4)e=x;[,art,kraft]=e;}
 function fluegel(dt,luft){
  wahl();const z=FLUEGEL[art]||FLUEGEL.ruhe,om=4.6*kraft+2.4,ze=.72;phase+=dt;
  for(let r=dt;r>1e-5;r-=1/90){const h=Math.min(r,1/90);for(const w of WERTE){gang[w]+=((z[w]-wert[w])*om*om-2*ze*om*gang[w])*h;wert[w]+=gang[w]*h;}
   // Die Spitzen bleiben beim Schlag zurück, Glied für Glied später
   const s=Math.max(-60,Math.min(60,-(gang.heb*.11+gang.zur*.03)));lag[0]+=(s*.55-lag[0])*(1-Math.exp(-h*26));lag[1]+=(lag[0]*1.15-lag[1])*(1-Math.exp(-h*18));lag[2]+=(lag[1]*1.1-lag[2])*(1-Math.exp(-h*13));}
  const at=Math.sin(phase*1.24),zit=(.5+luft)*.9;
  // Dreht sich der Leib seitlich ein, bleiben die Flügel weitgehend hinter ihm stehen
  q.identity();for(let e=brustk;e&&e!==modell;e=e.parent)q.premultiply(e.quaternion);v.set(0,0,1).applyQuaternion(q);const gier=Math.atan2(v.x,v.z);giert+=(Math.max(-1.1,Math.min(1.1,-gier*.62))*Math.max(0,Math.min(1,(.62-v.y*v.y)*4))-giert)*(1-Math.exp(-dt*14));
  for(const {s,m,a,b,f} of gel){const o=m>0?0:1.3,se=Math.sin(phase*1.7+o),hb=wert.heb+1.6*at+.6*se+neig*m*7,kipp=wert.kipp;
   setz(a,m,[[Y,giert/G*m],[Y,wert.zur+1.2*at],[Z,hb],[X,kipp]]);setz(b,m,[[Z,-wert.arm-.8*at],[N,-wert.weit*.25]]);
   FINGER.forEach((n,i)=>{const an=[1,.66,.34,.06][i],fl=zit*Math.sin(phase*(6.1+i*.9)+i*1.7+o);
    f[n].forEach((g,j)=>{const spitze=j/(f[n].length-1);setz(g,m,[[N,j?(-wert.weit*an*.16):-wert.weit*an],[quer[n],(j?1:.4)*(wert.krumm*.55)+lag[Math.min(2,j)]*(j?.55:.25)+fl*spitze*1.6]]);});});
   f.f5.forEach((g,j)=>setz(g,m,[[quer.f5,wert.krumm*.3+lag[j]*.3+zit*.8*Math.sin(phase*5.2+j+o)]]));}
 }
 let blitz=0,hell=1;const kernNach=k.nach;
 function nach(dt,o={}){const luft=o.luft??.5;fluegel(dt,luft);for(const [a,b,g] of halb)a.quaternion.identity().slerp(b.quaternion,g);blitz*=Math.exp(-dt*5);const f=1+.10*Math.sin(k.uhr*5.1)*Math.sin(k.uhr*2.3);mat.emissiveIntensity=1.15*hell*f+blitz*1.5;k.u.blitz.value=blitz*.30;kernNach(dt,o);}
 // Lanze in Ruhe: Schaft entlang +z durch die Faust, Schneide nach unten und oben. Klinge von 1,155 bis 1,815
 const punkt=(z,o,y=0,x=0)=>o.set(x,y,z).applyMatrix4(lanze.matrixWorld);
 return Object.assign(k,{gruppe,modell,netze:{grund:netz},geistGeo:{grund},lanze,punkt,klinge:(form,z)=>{punkt(1.20,z[0]);punkt(1.80,z[1]);return z;},spitze:o=>punkt(1.78,o),schneide:(z)=>{punkt(1.30,z[0],-.13);punkt(1.80,z[1]);return z;},
  brust:o=>K('spine_03').getWorldPosition(o),kopf:o=>K('Head').getWorldPosition(o),fluegelSpitze:(s,i,o)=>kn(['f1_3','f2_2','f3_2','f4_2'][i],s).getWorldPosition(o),handgelenk:(s,o)=>kn('f1_0',s).getWorldPosition(o),
  tempo:n=>tempo(n)*GROESSE,nach,form:'grund',zeige(){netz.visible=true;},blitzen(x=1){blitz=Math.max(blitz,x);},hell(x){hell=x;},neigen(x){neig+=(x-neig)*.12;},
  /** Flügelhaltung von außen festhalten; null = die Bewegung bestimmt */
  halten(n,s=1){fest=n;if(n){art=n;kraft=s;}},fluegelWerte:wert,sofort(){wahl();Object.assign(wert,FLUEGEL[art]);for(const w of WERTE)gang[w]=0;}});
}
