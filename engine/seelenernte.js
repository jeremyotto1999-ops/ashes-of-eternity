// Die Seelenernte, zweites Siegel des Assassinen (V. 0.9.67), nach Jeremys Siegel-Bild: leere Kapuze mit zwei violetten Augen, zerrissener Umhang, große Sense aus Wurzelholz.
// Körper: „Soul Harvester // The Twin Blades Reaper“, Umhang und Hüftschurz: „Undead Wizard // The Hollow Magus“, beide von Atahan3D, CC BY 4.0, umgebaut. Quellen in CREDITS_v0967.md.
// Die Sense ist selbst gebaut. Kern: engine/held-kern.js, Bewegungen: engine/ernte-plan.js, Schattenklinge: engine/ernte-schatten.js. Keine Lichter.
import {heldKern,heldStoff,grob} from './held-kern.js';
import {plan,tempo,KETTEN} from './ernte-plan.js';
import {schattenKlinge,DREHPUNKT} from './ernte-schatten.js';
export const DATEI='assets/figuren/seelenernte.glb',GROESSE=1.12;
const BAHN=[...'abcdefg'].map(c=>'umh_'+c),ROCK=[...Array(6)].map((_,i)=>'rock_'+i);
export async function seelenernteBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Seelenernte';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map((n,i)=>({n,glieder:4,ende:.30,halt:[.10,.065,.045,.04,.045,.065,.10][i],reib:.955,koerper:.21,beine:.15,schwer:.72,weit:.95,wind:.00030})),
   ...ROCK.map(n=>({n,glieder:2,ende:.18,halt:.12,reib:.90,beine:.13,weit:.75,schwer:1}))],bahnen:[BAHN,[...ROCK,ROCK[0]]]});
 netz.name='Seelenernte Leib';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;
 const mat=netz.material=heldStoff(T,netz.material,k.u,{an:true,kante:[.42,.14,1.0],rand:[.16,.10,.28],randKraft:.05,eigen:.02,entfaerben:.30,glut:1});mat.envMapIntensity=.6;mat.color.setScalar(1.75);
 k.u.form.value=1;const g0=grob(T,netz),K=k.knochen,sense=K('waffe_r'),schatten=schattenKlinge(T);sense.add(schatten.netz);gruppe.updateMatrixWorld(true);
 // Der Unterarm nimmt die halbe Drehung der Hand mit, sonst knickt der Handschuh
 const arme=['l','r'].map(s=>({u:K('lowerarm_'+s),h:K('hand_'+s),achse:k.rig.l('hand_'+s).clone().sub(k.rig.l('lowerarm_'+s)).normalize()})),dq=new T.Quaternion(),dv=new T.Vector3();
 function drehen(){for(const a of arme){const q=a.h.quaternion;dv.set(q.x,q.y,q.z);const p=dv.dot(a.achse),n=Math.hypot(p,q.w)||1,w=2*Math.atan2(p/n,q.w/n),z=Math.atan2(Math.sin(w),Math.cos(w))*.5;dq.setFromAxisAngle(a.achse,z);a.u.quaternion.multiply(dq);a.h.quaternion.premultiply(dq.invert());}}
 let kraft=1,ziel=1,blitz=0,wuchs=1;const kernNach=k.nach;
 function nach(dt,o){drehen();sense.scale.setScalar(Math.max(.001,wuchs));kernNach(dt,o);blitz*=Math.exp(-dt*5);kraft+=(ziel-kraft)*(1-Math.exp(-dt*5));const f=1+.08*Math.sin(k.uhr*2.3)+.05*Math.sin(k.uhr*7.1)*Math.sin(k.uhr*3.3);mat.emissiveIntensity=kraft*f+blitz*1.5;k.u.blitz.value=blitz*.24;schatten.tick(dt);}
 // Sense in Ruhe: Schaft entlang +z durch die rechte Faust, das Blatt zeigt nach unten (−y)
 const punkt=(z,y,o)=>o.set(0,y,z).applyMatrix4(sense.matrixWorld),wt=()=>Math.max(1,schatten.st.kraft>.05?schatten.st.weit:1);
 return Object.assign(k,{gruppe,modell,netz,netze:{grund:netz},geistGeo:{grund:g0},sense,schatten,punkt,tempo:n=>tempo(n)*GROESSE,nach,form:'grund',zeige(){netz.visible=true;},
  // Bahn für die Klingenspur: vom Rücken des Kopfs bis zur äußeren Kante, so weit die Schattenklinge gerade reicht
  bahn(z){const w=wt();punkt(DREHPUNKT-.10,-.16,z[0]);punkt(DREHPUNKT+.39*w,-.36*w,z[1]);return z;},schneide(z){punkt(1.0,-.30,z[0]);punkt(.42,-1.08,z[1]);return z;},
  kopf:o=>punkt(DREHPUNKT,0,o),spitze:o=>{const w=wt();return punkt(DREHPUNKT-.565*w,-1.105*w,o);},stiel:o=>punkt(-1.1,0,o),
  brust:o=>K('spine_03').getWorldPosition(o),haupt:o=>K('Head').getWorldPosition(o),saum:(i,o)=>K(`umh_${'abcdefg'[i]}_3`).getWorldPosition(o),
  blitzen(x=1){blitz=Math.max(blitz,x);},hell(x){ziel=x;},wachsen(x){wuchs=x;},get wuchs(){return wuchs;}});
}
