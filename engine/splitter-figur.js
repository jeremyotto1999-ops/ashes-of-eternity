// Der Splitterring, erstes Siegel des Gebrochenen (V. 0.9.56): Figur mit zersprungener Rüstung und gebrochenem Glutschwert.
// Körper: „ORDEVAL // The Gilded Lionheart“ von 6 (Atahan3D), CC BY 4.0, umgebaut. Kern: engine/held-kern.js, Bewegungen: engine/splitter-plan.js. Keine Lichter.
import {heldKern,heldStoff} from './held-kern.js';
import {plan,tempo,KETTEN} from './splitter-plan.js';
export const DATEI='assets/figuren/splitterring.glb',GROESSE=1.17;
const BAHN=[...'abcdefg'].map(c=>'umh_'+c);
export async function splitterBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Splitterring';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map(n=>({n,glieder:4,ende:.30,halt:.050,reib:.945,koerper:.17})),{n:'lende',glieder:3,ende:.16,halt:.13,reib:.90,schwer:1,beine:.115,weit:.8},{n:'schurz',glieder:3,ende:.16,halt:.12,reib:.90,schwer:1,beine:.115,weit:.8}],bahnen:[BAHN]});
 netz.name='Splitterring';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;netz.material=heldStoff(T,netz.material,k.u,{an:true,kante:[1.4,.46,.09],rand:[1.0,.46,.18],randKraft:.16,eigen:.17,entfaerben:.45,glut:1.2});
 k.u.form.value=1;
 const K=k.knochen,schwert=K('waffe_r'),mat=netz.material,ruhe=n=>k.rig.l(n).clone(),spitze=ruhe('klinge').sub(ruhe('waffe_r')),lang=spitze.length(),richt=spitze.clone().normalize();
 // Halb mitdrehende Platten: Ellenbogen, Knie, Hüfttaschen
 const halb=[];for(const s of 'lr')halb.push([K('elle_'+s),K('lowerarm_'+s),.5],[K('knie_'+s),K('calf_'+s),.5],[K('tasse_'+s),K('thigh_'+s),.46]);
 let glut=1,blitz=0,kraft=1;const kernNach=k.nach;
 function nach(dt,o){for(const [p,a,f] of halb)p.quaternion.identity().slerp(a.quaternion,f);kernNach(dt,o);blitz*=Math.exp(-dt*5.5);glut+=(kraft-glut)*(1-Math.exp(-dt*6));
  const f=1+.10*Math.sin(k.uhr*2.3)+.05*Math.sin(k.uhr*7.1)*Math.sin(k.uhr*3.3)+.03*Math.sin(k.uhr*19);mat.emissiveIntensity=1.2*glut*f+blitz*1.8;k.u.blitz.value=blitz*.35;}
 // Klinge für Spur und Schmiedeglut: von der Parierstange bis zur Spitze
 const punkt=(o,x)=>o.copy(richt).multiplyScalar(.075+x*(lang-.075)).applyMatrix4(schwert.matrixWorld),klinge=(i,form,z)=>{punkt(z[0],.02);punkt(z[1],1);return z;};
 const o1=new T.Vector3();
 return Object.assign(k,{gruppe,modell,netze:{grund:netz},geistGeo:{grund:netz.geometry},schwert,klinge,punkt,tempo:n=>tempo(n)*GROESSE,nach,form:'grund',glut:0,zeige(){netz.visible=true;},
  brust:o=>K('spine_03').getWorldPosition(o),faust:o=>K('hand_l').getWorldPosition(o),blitzen(x=1){blitz=Math.max(blitz,x);},glutHell(x){kraft=x;},stahl:g=>g});
}
