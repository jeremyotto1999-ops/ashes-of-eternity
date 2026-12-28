// Der Wildhüter, zweites Siegel des Jägers (ab V. 0.9.60): Figur mit Wolfsschädel, Beil und Knochenwurfholz, dazu das fliegende Wurfholz.
// Kern: engine/held-kern.js, Bewegungen: engine/wild-plan.js, Aschengeister: engine/tiergeist.js. Keine Lichter.
import {heldKern,heldStoff,grob} from './held-kern.js';
import {plan,tempo,KETTEN} from './wild-plan.js';
export const DATEI='assets/figuren/wildhueter.glb',GROESSE=1.17;
// Farbe der Runen und des Lichtbalkens: ohne Geist Gold, sonst die des Geistes, der in ihm steckt
export const FARBEN={ruhe:[1,.60,.20],wolf:[.58,.72,.92],baer:[1,.36,.10],hirsch:[.96,.86,.52]};
const BAHN=[...'abcdefg'].map(c=>'umh_'+c);
export async function wildhueterBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Wildhueter';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map(n=>({n,glieder:4,ende:.24,halt:.055,reib:.94,koerper:.18})),{n:'schurz',glieder:3,ende:.05,halt:.12,reib:.90,schwer:1,beine:.12,weit:.8},{n:'rock',glieder:3,ende:.05,halt:.14,reib:.90,schwer:1,beine:.12,weit:.6},
   {n:'tros',glieder:2,ende:.10,halt:.16,reib:.90,schwer:1.2,beine:.10,weit:.6}],bahnen:[BAHN]});
 netz.name='Wildhueter';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;const mat=netz.material=heldStoff(T,netz.material,k.u,{an:true,kante:[1.2,.62,.20],rand:[.86,.66,.42],randKraft:.17,eigen:.17,entfaerben:.42,umhang:[1.42,.55],glut:1.2});mat.color.setRGB(.70,.585,.45);
 k.u.form.value=1;const grund=grob(T,netz),K=k.knochen,beil=K('waffe_r'),holz=K('waffe_l');
 // ---------- Das Wurfholz als eigenes Netz für den Flug: dieselben Dreiecke, in der Lage der Hand ----------
 const flug=(()=>{const g=netz.geometry,ix=netz.skeleton.bones.indexOf(holz),si=g.attributes.skinIndex,sw=g.attributes.skinWeight,voll=netz.userData.voll||g.index.count,M=netz.skeleton.boneInverses[ix].clone().multiply(netz.bindMatrix),N=new T.Matrix3().getNormalMatrix(M),mein=i=>{for(const q of ['getX','getY','getZ','getW'])if(si[q](i)===ix&&sw[q](i)>.6)return true;return false;};
  const neu=new Map(),p=[],n=[],u=[],f=[],v=new T.Vector3(),hol=i=>{if(neu.has(i))return neu.get(i);const a=neu.size;neu.set(i,a);v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(M);p.push(v.x,v.y,v.z);v.fromBufferAttribute(g.attributes.normal,i).applyMatrix3(N).normalize();n.push(v.x,v.y,v.z);u.push(g.attributes.uv.getX(i),g.attributes.uv.getY(i));return a;};
  for(let i=0;i<voll;i+=3){const a=g.index.getX(i);if(!mein(a))continue;f.push(hol(a),hol(g.index.getX(i+1)),hol(g.index.getX(i+2)));}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(f);q.computeBoundingBox();const c=q.boundingBox.getCenter(new T.Vector3());q.translate(-c.x,-c.y,-c.z);
  const m=new T.MeshStandardMaterial({name:'Knochenwurfholz',map:mat.map,normalMap:mat.normalMap,roughnessMap:mat.roughnessMap,metalnessMap:mat.metalnessMap,emissiveMap:mat.emissiveMap,emissive:mat.emissive,emissiveIntensity:1.8,side:T.DoubleSide});m.envMapIntensity=.6;m.userData.eigen82=m.userData.fremd=true;
  const w=new T.Mesh(q,m);w.name='Knochenwurfholz';w.castShadow=true;w.frustumCulled=false;w.visible=false;w.userData.mitte=c;return w;})();
 // ---------- Runenfarbe ----------
 const farbe=new T.Color(...FARBEN.ruhe),will=farbe.clone();mat.emissive=farbe;flug.material.emissive=farbe;flug.material.color.setRGB(.60,.47,.31);let blitz=0,hell=1,fort=false,heulen=0;
 const lauf=[[0,-.02,.38],[0,-.24,.50]],a0=new T.Vector3();
 const kernNach=k.nach;
 function nach(dt,o){farbe.lerp(will,1-Math.exp(-dt*6));blitz*=Math.exp(-dt*5);const f=1+.10*Math.sin(k.uhr*5.1)*Math.sin(k.uhr*2.3);mat.emissiveIntensity=(1.15*hell)*f+blitz*1.6;flug.material.emissiveIntensity=1.7*f+blitz;k.u.blitz.value=blitz*.35;holz.scale.setScalar(fort?.0001:1);kernNach(dt,o);}
 // Enden der Schneide des Beils und des Wurfholzes für die Spuren. In Ruhe: Stiel entlang +z, Schneide nach unten
 const klinge=(i,form,z)=>{if(i===0){z[0].set(0,.02,.06);z[1].set(0,-.27,.52);return z.map(p=>p.applyMatrix4(beil.matrixWorld));}z[0].set(0,.02,.12);z[1].set(0,.50,.66);return z.map(p=>p.applyMatrix4(holz.matrixWorld));};
 return Object.assign(k,{gruppe,modell,netze:{grund:netz},geistGeo:{grund},beil,holz,flug,klinge,hand:o=>holz.getWorldPosition(o),brust:o=>K('spine_03').getWorldPosition(o),kopf:o=>K('Head').getWorldPosition(o),
  tempo:n=>tempo(n)*GROESSE,nach,form:'grund',glut:0,zeige(){netz.visible=true;},
  farbe(n){will.setRGB(...(FARBEN[n]||FARBEN.ruhe));},farbeJetzt:()=>farbe,blitzen(x=1){blitz=Math.max(blitz,x);},hell(x){hell=x;},werfen(x){fort=x;},ist:()=>fort});
}
