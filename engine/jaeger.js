// Der Jäger (vierter Held, Entwurf) ab V. 0.9.52: Figur, Bogen mit gespannter Sehne, Beil in Hand oder Gürtel.
// Kern: engine/held-kern.js, Bewegungen: engine/jaeger-plan.js, Wirkungen: engine/wirkung.js. Keine Lichter.
import {heldKern,heldStoff} from './held-kern.js';
import {plan,tempo,KETTEN} from './jaeger-plan.js';
export const DATEI='assets/figuren/jaeger.glb',GROESSE=1.17;
const BAHN=[...'abcdefg'].map(c=>'umh_'+c);
export async function jaegerBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Jaeger';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map(n=>({n,glieder:4,ende:.27,halt:.055,reib:.945,koerper:.17,ruecken:.375})),{n:'lende',glieder:3,ende:.18,halt:.13,reib:.90,schwer:1,beine:.12,weit:.8}],bahnen:[BAHN]});
 netz.name='Jaeger grund';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;netz.material=heldStoff(T,netz.material,k.u,{kante:[1,.45,.12],rand:[.46,.52,.44],randKraft:.10});
 const netze={grund:netz},K=k.knochen,v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),q1=new T.Quaternion(),m=new T.Matrix4(),m2=new T.Matrix4(),eins=new T.Vector3(1,1,1);
 // ---- Beil: in der linken Hand oder am Gürtel ----
 const beil=K('waffe_l'),beilOrt=beil.position.clone(),becken=K('pelvis'),GURT=new T.Matrix4().compose(new T.Vector3(.205,-.02,-.035),new T.Quaternion().setFromEuler(new T.Euler(1.86,.10,-.16)),eins);let inHand=1,beilZiel=1;
 // ---- Bogen: in der rechten Hand oder schräg auf dem Rücken, die Sehne zur Mitte ----
 const wirbel=K('spine_03'),RUECKEN=new T.Matrix4().makeBasis(new T.Vector3(.819,.574,0),new T.Vector3(),new T.Vector3());{const x=new T.Vector3(0,.0,1),y=new T.Vector3(.82,.57,0),z=new T.Vector3(-.57,.82,0),n=new T.Quaternion().setFromEuler(new T.Euler(.05,0,0));RUECKEN.makeBasis(x,y,z);RUECKEN.premultiply(new T.Matrix4().makeRotationFromQuaternion(n)).setPosition(-.085,-.055,-.388);}let bogenDa=0,bogenZiel=0;
 // ---- Bogen: Wurfarme biegen sich, die Sehne liegt in den Fingern, ein loser Pfeil zittert nach ----
 const bogen=K('waffe_r'),bogenOrt=bogen.position.clone(),oben=K('bogen_o'),unten=K('bogen_u'),sehne=K('sehne'),pfeil=K('pfeil'),sR=sehne.position.clone(),pR=pfeil.position.clone(),finger=K('finger_l'),GRIFF=new T.Vector3(.0,-.028,.016);let zug=0,schwing=0,schwungUhr=9,hielt=false;
 function waffen(dt){
  inHand+=(beilZiel-inHand)*(1-Math.exp(-dt*26));if(inHand>.995)inHand=1;
  if(inHand<1){m.copy(beil.parent.matrixWorld).invert().multiply(m2.multiplyMatrices(becken.matrixWorld,GURT));m.decompose(v,q,w);beil.position.copy(v).lerp(beilOrt,inHand);beil.quaternion.copy(q).slerp(q1.identity(),inHand);}else{beil.position.copy(beilOrt);beil.quaternion.identity();}
  bogenDa+=(bogenZiel-bogenDa)*(1-Math.exp(-dt*(bogenZiel?30:22)));if(bogenDa>.995)bogenDa=1;if(bogenDa<.005)bogenDa=0;
  if(bogenDa<1){m.copy(bogen.parent.matrixWorld).invert().multiply(m2.multiplyMatrices(wirbel.matrixWorld,RUECKEN));m.decompose(v,q,w);bogen.position.copy(v).lerp(bogenOrt,bogenDa);bogen.quaternion.copy(q).slerp(q1.identity(),bogenDa);if(bogenDa>0){v.set(-.26*Math.sin(Math.PI*bogenDa),0,0).transformDirection(modell.matrixWorld).multiplyScalar(.26*Math.sin(Math.PI*bogenDa));bogen.parent.getWorldQuaternion(q);bogen.position.add(v.applyQuaternion(q.invert()));}}else{bogen.position.copy(bogenOrt);bogen.quaternion.identity();}
  bogen.updateWorldMatrix(false,true);
  const c=k.schlag(k.name).zug,t=k.aktion?.time||0,haelt=!!c&&t>=c[0]&&t<c[1];
  if(haelt){v.copy(GRIFF).applyMatrix4(finger.matrixWorld);w.copy(v);bogen.worldToLocal(v);v.sub(sR);const voll=Math.min(1,(t-c[0])/.03);v.multiplyScalar(voll);sehne.position.copy(sR).add(v);zug=Math.max(0,v.y);}
  else{if(hielt){schwing=zug;schwungUhr=0;}schwungUhr+=dt;const a=schwing*.34*Math.exp(-schwungUhr*17)*Math.cos(schwungUhr*96);sehne.position.set(sR.x,sR.y-a*.30,sR.z);zug=Math.max(0,-a*.2);}
  hielt=haelt;const biege=zug*.62;oben.rotation.x=biege;unten.rotation.x=-biege;
  // Die Sehnenenden wandern mit den Wurfarmen, der Pfeil liegt zwischen Sehne und Griff
  if(haelt){pfeil.scale.setScalar(1);pfeil.position.copy(sehne.position);pfeil.position.x+=.010;v.set(.030,0,0).sub(pfeil.position).normalize();pfeil.quaternion.setFromUnitVectors(w.set(0,-1,0),v);}else pfeil.scale.setScalar(1e-4);
 }
 const kernNach=k.nach;
 function nach(dt,o){kernNach(dt,o);modell.updateWorldMatrix(true,true);waffen(dt);for(const b of [beil,bogen,oben,unten,sehne,pfeil])b.updateWorldMatrix(false,true);}
 // Beilklinge für Spur und Schmiedeglühen: Wurzel am Stiel, Spitze an der Schneide
 const KL=[[0,-.05,.47],[0,-.245,.49]],klinge=(i,form,z)=>{z[0].set(...KL[0]).applyMatrix4(beil.matrixWorld);z[1].set(...KL[1]).applyMatrix4(beil.matrixWorld);return z;};
 // Spitzen der Wurfarme aus dem Netz: der jeweils fernste Punkt am eigenen Gelenk
 const spitze=[unten,oben].map(b=>{const n=netz.skeleton.bones.indexOf(b),{position:P,skinIndex:I,skinWeight:G}=netz.geometry.attributes,inv=netz.skeleton.boneInverses[n].clone().multiply(netz.bindMatrix),z=new T.Vector3();for(let i=0;i<P.count;i++){if(I.getX(i)!==n||G.getX(i)<.6)continue;v.fromBufferAttribute(P,i).applyMatrix4(inv);if(v.lengthSq()>z.lengthSq())z.copy(v);}return z;});
 const bogenEnden=z=>{z[0].copy(spitze[0]).applyMatrix4(unten.matrixWorld);z[1].copy(spitze[1]).applyMatrix4(oben.matrixWorld);{const g=v.setFromMatrixPosition(bogen.matrixWorld);z[0].lerp(g,.42);z[1].lerp(g,.42);}return z;},hiebBahn=z=>{z[0].set(0,.02,.02).applyMatrix4(beil.matrixWorld);z[1].set(0,-.24,.57).applyMatrix4(beil.matrixWorld);return z;},glutLauf=(j,p)=>j?p.length()/Math.max(.1,spitze[j===1?1:0].length())*.9:(-p.y-.03)*4.6;
 const pfeilStart=(o,r)=>{o.copy(sR).applyMatrix4(bogen.matrixWorld);if(r)r.set(0,-1,0).transformDirection(bogen.matrixWorld);return o;};
 return Object.assign(k,{gruppe,modell,netze,geistGeo:{grund:netz.geometry},bogen,beil,klinge,hiebBahn,bogenEnden,glutLauf,pfeilStart,tempo:n=>tempo(n)*GROESSE,nach,form:'grund',glut:0,
  bogenHand(an,sofort){bogenZiel=an?1:0;if(sofort)bogenDa=bogenZiel;},get bogenDa(){return bogenDa;},
  beilHand(an,sofort){beilZiel=an?1:0;if(sofort)inHand=beilZiel;},zeige(){netz.visible=true;}});
}
