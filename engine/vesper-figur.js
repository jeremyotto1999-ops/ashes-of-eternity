// Die Rotvesper, erstes Siegel von Saren (V. 0.9.58), nach Jeremys Siegel-Bild: langes Haar, Dornenschultern, zerrissenes Gewand,
// acht Blutklauen und zwei Blutkugeln. Körper: „The Hollow Magus“ von 6 (Atahan3D), CC BY 4.0, umgebaut. Haar: Marc Sawyer, CC BY 4.0.
// Kern: engine/held-kern.js, Bewegungen: engine/vesper-plan.js, Blut: engine/vesper-blut.js. Keine Lichter.
import {heldKern,heldStoff,ss} from './held-kern.js';
import {plan,tempo,KETTEN} from './vesper-plan.js';
import {vesperBlut} from './vesper-blut.js';
import {fliessStand,fliessStoff} from './blut-fliess.js';
export const DATEI='assets/figuren/rotvesper.glb',GROESSE=1.16;
const BAHN=[...'abcdefg'].map(c=>'umh_'+c),ROCK=[...Array(8)].map((_,i)=>'rock_'+i);
export async function vesperBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Rotvesper';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map((n,i)=>({n,glieder:4,ende:.26,halt:[.12,.07,.04,.034,.04,.07,.12][i],reib:.952,koerper:.18,schwer:.70,weit:.85,wind:.00026})),
   ...ROCK.map(n=>({n,glieder:3,ende:.26,halt:.10,reib:.91,beine:.135,weit:.75,schwer:.9})),
   ...['haar_l','haar_r','haar_h'].map(n=>({n,glieder:3,ende:.10,halt:.12,reib:.93,weit:.6,schwer:.8,wind:.00012}))],bahnen:[BAHN,[...ROCK,ROCK[0]]]});
 netz.name='Rotvesper Leib';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;const fl=fliessStand(T);
 netz.material.defines={...netz.material.defines,HL_TEIL:'clamp(dot(diffuseColor.rgb,vec3(.3,.59,.11))*16.+.16,0.,1.)'};netz.material=fliessStoff(heldStoff(T,netz.material,k.u,{an:true,kante:[1.1,.05,.05],rand:[.85,.16,.15],randKraft:.16,eigen:.15,entfaerben:.42,glut:1}),fl);
 k.u.form.value=1;const K=k.knochen,mat=netz.material,blut=vesperBlut(T,{rücken:K('spine_03'),gruppe});gruppe.add(blut.leib,blut.hof);
 // Hand und Unterarm teilen sich die Drehung, sonst schnürt der Ärmel am Handgelenk ein
 const arme=['l','r'].map(s=>({u:K('lowerarm_'+s),h:K('hand_'+s),achse:k.rig.l('hand_'+s).clone().sub(k.rig.l('lowerarm_'+s)).normalize()})),dq=new T.Quaternion(),dv=new T.Vector3();
 function drehen(){for(const a of arme){const q=a.h.quaternion;dv.set(q.x,q.y,q.z);const p=dv.dot(a.achse),n=Math.hypot(p,q.w)||1,w=2*Math.atan2(p/n,q.w/n),z=Math.atan2(Math.sin(w),Math.cos(w))*.52;dq.setFromAxisAngle(a.achse,z);a.u.quaternion.multiply(dq);a.h.quaternion.premultiply(dq.invert());}}
 let kraft=1,ziel=1,blitz=0,fort=0;const kernNach=k.nach,o1=new T.Vector3();
 function nach(dt,o){drehen();kernNach(dt,o);blitz*=Math.exp(-dt*5);kraft+=(ziel-kraft)*(1-Math.exp(-dt*6));const puls=.5+.5*Math.sin(k.uhr*2.1);mat.emissiveIntensity=(.72+.22*puls)*kraft+blitz*1.4;k.u.blitz.value=blitz*.3;
  blut.hell((.86+.10*puls+.05*Math.sin(k.uhr*13))*Math.max(.05,kraft)+blitz*.35);blut.schritt(dt,K('kugel_l'),K('kugel_r'));}
 // Blutschritt: 0 ganz, 1 fort. Klauen und Kugeln ziehen sich mit zurück
 function fliessen(f,richtung){if(richtung)fl.richtung.value.copy(richtung);fl.fliess.value=f;gruppe.getWorldPosition(fl.ort.value);netz.visible=f<.985;if((f>.05)!==(fort>.05)){blut.wachsen(f<=.05,{tempo:f>.05?16:5});for(const i of [0,1])blut.kugel(i,f>.05?0:1);}fort=f;}
 return Object.assign(k,{gruppe,modell,netz,netze:{grund:netz},geistGeo:{grund:netz.geometry},blut,tempo:n=>tempo(n)*GROESSE,nach,fliessen,form:'grund',zeige(){netz.visible=true;},
  brust:o=>K('spine_03').getWorldPosition(o),hand:(i,o)=>K(i?'kugel_r':'kugel_l').getWorldPosition(o),blitzen(x=1){blitz=Math.max(blitz,x);},glutHell(x){ziel=x;},stahl:g=>g});
}
