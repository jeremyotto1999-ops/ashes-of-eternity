// Die Blutflut, zweites Siegel von Saren (V. 0.9.66), nach Jeremys Siegel-Bild: dunkelviolette Kapuzenrobe, bleiche Maske, silberner Dreizack.
// Körper: „Vantheryn – The Crimson Veil“, CC BY 4.0, umgebaut; Dreizack: „Stylized Trident“ von Lisnik234, CC BY 4.0. Quellen in CREDITS_v0966.md.
// Kern: engine/held-kern.js, Bewegungen: engine/flut-plan.js, Blut: engine/flut-blut.js. Keine Lichter.
import {heldKern,heldStoff,grob} from './held-kern.js';
import {plan,tempo,KETTEN} from './flut-plan.js';
import {flutBlut} from './flut-blut.js';
import {fliessStand,fliessStoff} from './blut-fliess.js';
export const DATEI='assets/figuren/blutflut.glb',GROESSE=1.16;
const BAHN=[...'abcdefg'].map(c=>'umh_'+c),ROCK=[...Array(8)].map((_,i)=>'rock_'+i);
export async function blutflutBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Blutflut';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map((n,i)=>({n,glieder:4,ende:.24,halt:[.12,.07,.045,.04,.045,.07,.12][i],reib:.95,koerper:.19,schwer:.75,weit:.85,wind:.00022})),
   ...ROCK.map(n=>({n,glieder:3,ende:.22,halt:.10,reib:.91,beine:.12,weit:.70,schwer:.9})),
   ...['aermel_l','aermel_r'].map(n=>({n,glieder:2,ende:.14,halt:.11,reib:.92,weit:.8,schwer:1})),{n:'stola',glieder:3,ende:.20,halt:.12,reib:.90,beine:.17,weit:.6,schwer:1}],bahnen:[BAHN,[...ROCK,ROCK[0]]]});
 netz.name='Blutflut Leib';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;const fl=fliessStand(T);
 netz.material=fliessStoff(heldStoff(T,netz.material,k.u,{an:true,kante:[1.1,.05,.05],rand:[.5,.1,.12],randKraft:.05,eigen:.03,entfaerben:.15,glut:1}),fl);netz.material.envMapIntensity=.55;
 k.u.form.value=1;const g0=grob(T,netz),K=k.knochen,mat=netz.material,blut=flutBlut(T),dreizack=K('waffe_l');gruppe.updateMatrixWorld(true);
 const arme=['l','r'].map(s=>({u:K('lowerarm_'+s),h:K('hand_'+s),achse:k.rig.l('hand_'+s).clone().sub(k.rig.l('lowerarm_'+s)).normalize()})),dq=new T.Quaternion(),dv=new T.Vector3();
 function drehen(){for(const a of arme){const q=a.h.quaternion;dv.set(q.x,q.y,q.z);const p=dv.dot(a.achse),n=Math.hypot(p,q.w)||1,w=2*Math.atan2(p/n,q.w/n),z=Math.atan2(Math.sin(w),Math.cos(w))*.5;dq.setFromAxisAngle(a.achse,z);a.u.quaternion.multiply(dq);a.h.quaternion.premultiply(dq.invert());}}
 let kraft=1,ziel=1,blitz=0,fort=0;const kernNach=k.nach,vor=new T.Vector3(),jetzt=new T.Vector3();let neu=true;
 function nach(dt,o){drehen();kernNach(dt,o);blitz*=Math.exp(-dt*5);kraft+=(ziel-kraft)*(1-Math.exp(-dt*6));const puls=.5+.5*Math.sin(k.uhr*1.9);mat.emissiveIntensity=(.80+.22*puls)*kraft+blitz*1.4;k.u.blitz.value=blitz*.26;
  // Das Blut lebt in der Welt: Ort, Blickrichtung und Tempo kommen von der Figur
  const h=blut.held;gruppe.getWorldPosition(jetzt);if(dt>0&&!neu){const f=1-Math.exp(-dt*9);h.vx+=((jetzt.x-vor.x)/dt-h.vx)*f;h.vz+=((jetzt.z-vor.z)/dt-h.vz)*f;}neu=false;vor.copy(jetzt);h.ort.copy(jetzt);h.ort.y-=o?.hoch||0;h.m=gruppe.getWorldScale(dv).x;dv.set(0,0,1).transformDirection(gruppe.matrixWorld);h.w=Math.atan2(dv.x,dv.z);
  blut.hell((.94+.10*puls)*Math.max(.1,kraft)+blitz*.35);blut.schritt(dt);}
 function fliessen(f,richtung){if(richtung)fl.richtung.value.copy(richtung);fl.fliess.value=f;gruppe.getWorldPosition(fl.ort.value);netz.visible=f<.985;fort=f;}
 const punkt=(z,o,y=0)=>o.set(0,y,z).applyMatrix4(dreizack.matrixWorld);
 return Object.assign(k,{gruppe,modell,netz,netze:{grund:netz},geistGeo:{grund:g0},blut,dreizack,punkt,tempo:n=>tempo(n)*GROESSE,nach,fliessen,form:'grund',zeige(){netz.visible=true;},
  klinge:z=>{punkt(.92,z[0]);punkt(1.22,z[1]);return z;},zinken:z=>{punkt(1.12,z[0],-.24);punkt(1.12,z[1],.24);return z;},spitze:o=>punkt(1.2,o),fuss:o=>punkt(-.9,o),
  brust:o=>K('spine_03').getWorldPosition(o),hand:o=>K('waffe_r').getWorldPosition(o),blitzen(x=1){blitz=Math.max(blitz,x);},glutHell(x){ziel=x;},frischBlut(){neu=true;blut.frisch();}});
}
