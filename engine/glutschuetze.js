// Der Glutschütze, erstes Siegel des Jägers (ab V. 0.9.53): Figur mit Aschenbüchse, Glutkessel und Glutkäfern.
// Kern: engine/held-kern.js, Bewegungen: engine/glut-plan.js. Keine Lichter.
import {heldKern,heldStoff} from './held-kern.js';
import {plan,tempo,KETTEN} from './glut-plan.js';
export const DATEI='assets/figuren/jaeger-glut.glb',KAEFER='assets/figuren/glutkaefer.glb',GROESSE=1.17;
const BAHN=[...'abcdefg'].map(c=>'umh_'+c);
export async function glutschuetzeBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Glutschuetze';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map(n=>({n,glieder:4,ende:.27,halt:.050,reib:.945,koerper:.17})),{n:'lende',glieder:3,ende:.18,halt:.13,reib:.90,schwer:1,beine:.12,weit:.8}],bahnen:[BAHN]});
 netz.name='Glutschuetze';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;netz.material=heldStoff(T,netz.material,k.u,{an:true,kante:[1.3,.50,.12],rand:[1.0,.44,.14],randKraft:.17,eigen:.20,entfaerben:.42,glut:1.15});
 k.u.form.value=1;
 // Die Krone der Büchse (ab V. 0.9.57): geschwärztes Eisen, das von innen glüht. Die Zähne bleiben als Form erkennbar,
 // heiß sind nur die Innenseite, die Wurzel und feine Risse. Lage in der Ruhe der Büchse: Lauf entlang -y, Mitte bei z=.112
 {const m=netz.material,sk=netz.skeleton,i=sk.bones.findIndex(b=>b.name==='waffe_r'),wM={value:sk.boneInverses[i].clone().multiply(netz.bindMatrix)},wH={value:1},vor=m.onBeforeCompile,key=m.customProgramCacheKey;m.userData.krone=wH;m.defines={...m.defines,HL_TEIL:'(1.-.86*gsK)'};
  m.onBeforeCompile=(s,r)=>{vor.call(m,s,r);Object.assign(s.uniforms,{gsM:wM,gsHeiss:wH});
   s.vertexShader='uniform mat4 gsM;varying vec4 vKr;varying float vIn;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec3 a=(gsM*vec4(position,1.)).xyz;a.z-=.112;vKr=vec4(a,dot(skinWeight,vec4(equal(skinIndex,vec4(${i}.)))));vec3 n=normalize(mat3(gsM)*normal);vIn=-dot(n.xz,a.xz/max(.01,length(a.xz)));}`);
   s.fragmentShader='uniform float gsHeiss;varying vec4 vKr;varying float vIn;\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float gsK=step(.6,vKr.w)*smoothstep(-.655,-.690,vKr.y),gsT=clamp((-.69-vKr.y)/.17,0.,1.);{float n=hk_n(vKr.xyz*46.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(vec3(.040,.035,.032),vec3(.115,.085,.060),n),gsK);}`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n   metalnessFactor=mix(metalnessFactor,.35,gsK);roughnessFactor=mix(roughnessFactor,.62,gsK);')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   if(gsK>0.){float n=hk_n(vKr.xyz*vec3(38.,15.,38.)),r=1.-smoothstep(.02,.10,abs(hk_n(vKr.xyz*vec3(30.,17.,30.)+7.)-.5)),in82=smoothstep(.05,.75,vIn);
    float h=(in82*pow(1.-gsT,1.6)*(.25+.75*n)*.62+r*(.34-.26*gsT)*(1.-.6*in82)+.16*(1.-smoothstep(0.,.18,gsT)))*gsHeiss;totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(1.,.15+.20*h,.012+.03*h)*h,gsK);}
   {float g=max(totalEmissiveRadiance.r,totalEmissiveRadiance.g);totalEmissiveRadiance*=mix(1.,.62,smoothstep(.55,1.1,g));}`);};
  m.customProgramCacheKey=()=>key.call(m)+'-krone';}
 const K=k.knochen,v=new T.Vector3(),w=new T.Vector3(),buechse=K('waffe_r'),deckel=K('deckel'),kessel=K('kessel'),mat=netz.material;
 // Alles in Ruhelage der Büchse: Lauf zeigt nach -y, oben ist +z
 const MUND=[0,-.80,.112],ROHR=new T.Vector3(-.188,.570,-.018),SCHACHT=new T.Vector3(0,.18,-.045);
 let klappe=0,klappeV=0,klappeZiel=0,glut=1,ladung=0,blitz=0;
 const muendung=(o,r)=>{o.set(...MUND).applyMatrix4(buechse.matrixWorld);if(r)r.set(0,-1,0).transformDirection(buechse.matrixWorld);return o;};
 const kernNach=k.nach;
 function nach(dt,o){
  kernNach(dt,o);
  // Der Kesseldeckel springt wie an einer Feder: leichtes Klappern beim Gehen, weit offen beim Freilassen
  klappeV+=((klappeZiel-klappe)*210-klappeV*13)*dt;klappe+=klappeV*dt;if(klappe<0){klappe=0;klappeV*=-.35;}deckel.rotation.x=klappe;
  ladung=Math.max(0,ladung-dt*1.9);blitz*=Math.exp(-dt*7);const f=1+.13*Math.sin(k.uhr*7.3)*Math.sin(k.uhr*3.1)+.05*Math.sin(k.uhr*19);mat.emissiveIntensity=1.15*glut*f*(1+ladung*.55)+blitz*.55;mat.userData.krone.value=(.62+.38*glut)*f+ladung*.7+blitz*.9;k.u.blitz.value=blitz*.35;
 }
 // Lauf für das Schmiedeglühen: vom zweiten Messingring bis zur Krone
 const lauf=[[0,-.10,.112],[0,-.72,.112]],klinge=(i,form,z)=>{z[0].set(...lauf[0]).applyMatrix4(buechse.matrixWorld);z[1].set(...lauf[1]).applyMatrix4(buechse.matrixWorld);return z;};
 const kolben=z=>{z[0].set(0,.05,.10).applyMatrix4(buechse.matrixWorld);z[1].set(0,.46,-.05).applyMatrix4(buechse.matrixWorld);return z;};
 return Object.assign(k,{gruppe,modell,netze:{grund:netz},geistGeo:{grund:netz.geometry},buechse,muendung,klinge,kolben,
  rauch:o=>o.copy(ROHR).applyMatrix4(kessel.matrixWorld),schacht:o=>o.copy(SCHACHT).applyMatrix4(kessel.matrixWorld),
  tempo:n=>tempo(n)*GROESSE,nach,form:'grund',glut:0,zeige(){netz.visible=true;},
  deckel(ziel,stoss=0){klappeZiel=ziel;klappeV+=stoss;},laden(x){ladung=Math.max(ladung,x);},blitzen(x=1){blitz=Math.max(blitz,x);},glutHell(x){glut=x;}});
}
/** Der Schwarm: ein einziger Zeichenaufruf für alle Glutkäfer. Die Beine laufen im Shader im Dreifußgang. */
export async function schwarmBauen(T,laden,{scene,zahl=14}){
 const d=await laden(KAEFER);let me=null;d.scene.updateMatrixWorld(true);d.scene.traverse(o=>{if(o.isMesh)me=o;});
 const q=me.geometry,g=new T.BufferGeometry(),n=q.attributes.position.count,M=me.isSkinnedMesh?me.skeleton.boneInverses[0].clone().multiply(me.bindMatrix):new T.Matrix4(),N=new T.Matrix3().getNormalMatrix(M),v=new T.Vector3(),p=new Float32Array(n*3),no=new Float32Array(n*3),be=new Float32Array(n*3);
 const hub=me.skeleton?me.skeleton.bones.map((b,i)=>new T.Vector3().setFromMatrixPosition(me.skeleton.boneInverses[i].clone().invert())):[],null0=hub[0]?.clone()||v.clone(),PH=[0,0,0,0,Math.PI,Math.PI,Math.PI];
 for(let i=0;i<n;i++){v.fromBufferAttribute(q.attributes.position,i).applyMatrix4(M).add(null0).toArray(p,i*3);v.fromBufferAttribute(q.attributes.normal,i).applyMatrix3(N).normalize().toArray(no,i*3);
  let b=0,s=-1;if(q.attributes.skinIndex)for(const [f,j] of [['getX',0],['getY',1],['getZ',2],['getW',3]]){const x=q.attributes.skinWeight[f](i);if(x>s){s=x;b=q.attributes.skinIndex[f](i);}}
  const h=hub[b];be[i*3]=b?PH[b]:0;be[i*3+1]=b?Math.min(1,Math.max(0,(Math.abs(p[i*3])-Math.abs(h.x))/.14)):0;be[i*3+2]=0;}
 g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('normal',new T.BufferAttribute(no,3));g.setAttribute('uv',q.attributes.uv.clone());g.setAttribute('bein',new T.BufferAttribute(be,3));g.setIndex(q.index.clone());
 const stoff=me.material.clone();stoff.name='Glutkaefer';stoff.envMapIntensity=.6;stoff.emissiveIntensity=1.5;stoff.userData.eigen82=stoff.userData.fremd=true;
 const lage=new T.InstancedBufferAttribute(new Float32Array(zahl*4),4);lage.setUsage(T.DynamicDrawUsage);g.setAttribute('lauf',lage); // x Schrittphase, y Tempo, z Glut, w Zittern
 stoff.onBeforeCompile=s=>{s.vertexShader='attribute vec3 bein;attribute vec4 lauf;varying float vGlut,vBein,vUnten;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {float a=lauf.x+bein.x,h=bein.y;transformed.z+=cos(a)*.13*h*lauf.y;transformed.y+=max(0.,sin(a))*.11*h*lauf.y;transformed.xyz+=vec3(sin(lauf.x*7.3+position.y*9.),sin(lauf.x*9.1),cos(lauf.x*8.2))*lauf.w*.02*(1.-h);vGlut=lauf.z;vBein=h;vUnten=smoothstep(.15,-.45,normal.y);
   float dick=(1.-h)*smoothstep(.02,-.20,position.z)*max(0.,lauf.z-1.)*.10;transformed+=normalize(objectNormal+1e-5)*dick;}`);
  s.fragmentShader='varying float vGlut,vBein,vUnten;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   // Schwarzer Panzer, nur die Risse glühen. Bauch und Fußspitzen tragen Restglut, damit man die Beine laufen sieht
   {float g=max(totalEmissiveRadiance.r,totalEmissiveRadiance.g)/1.5,heiss=max(0.,vGlut-1.4);vec3 e82=vec3(1.,.27,.035)*(smoothstep(.20-.12*min(1.,heiss),.58,g)*1.7+smoothstep(.05,.22,g)*.07);e82*=vec3(1.,.82,.7);e82=mix(e82,vec3(1.,.24,.03)*(.35+.65*g)*1.1,vUnten*(1.-vBein));
    totalEmissiveRadiance=e82*(1.-.75*vBein)+vec3(1.,.30,.05)*smoothstep(.72,1.,vBein)*.55;float s82=pow(1.-abs(dot(normalize(vNormal),normalize(vViewPosition))),2.2);totalEmissiveRadiance+=vec3(.30,.33,.40)*s82*.38;diffuseColor.rgb*=.62;}
   totalEmissiveRadiance*=vGlut;totalEmissiveRadiance+=vec3(1.,.36,.06)*max(0.,vGlut-1.4)*.35;`);};
 stoff.customProgramCacheKey=()=>'glutkaefer2';
 const netz=new T.InstancedMesh(g,stoff,zahl);netz.name='Glutkaefer';netz.frustumCulled=false;netz.castShadow=false;netz.receiveShadow=true;netz.count=0;netz.visible=false;netz.instanceMatrix.setUsage(T.DynamicDrawUsage);netz.userData.beweglich=true;scene.add(netz);
 const m=new T.Matrix4(),qu=new T.Quaternion(),q2=new T.Quaternion(),s=new T.Vector3(),auf=new T.Vector3(0,1,0),eu=new T.Euler(0,0,0,'YXZ');
 return {netz,zahl,/** liste: [{ort,blick,neig,roll,gross,phase,tempo,glut,zittern}] */
  setze(liste){const c=Math.min(zahl,liste.length);for(let i=0;i<c;i++){const a=liste[i];qu.setFromEuler(eu.set(a.neig||0,a.blick||0,a.roll||0));m.compose(a.ort,qu,s.setScalar(a.gross));netz.setMatrixAt(i,m);lage.setXYZW(i,a.phase||0,a.tempo||0,a.glut??1,a.zittern||0);}netz.count=c;netz.visible=c>0;if(c){netz.instanceMatrix.needsUpdate=true;lage.needsUpdate=true;}},
  probe(an,ort){if(an)this.setze([{ort:ort.clone(),gross:.3}]);else this.setze([]);},weg(){netz.removeFromParent();g.dispose();}};
}
