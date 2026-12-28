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
 // Die Mündung der Büchse (ab V. 0.9.72): Trichter aus dunklem Eisen, innen weißgolden, zum Rand hin golden glühend wie in V. 0.9.56.
 // Dazu Glutschlitze im Lauf. Lage in der Ruhe der Büchse: Lauf entlang -y, Mitte bei z=.112
 {const m=netz.material,sk=netz.skeleton,i=sk.bones.findIndex(b=>b.name==='waffe_r'),wM={value:sk.boneInverses[i].clone().multiply(netz.bindMatrix)},wH={value:1},vor=m.onBeforeCompile,key=m.customProgramCacheKey;m.userData.krone=wH;
  m.onBeforeCompile=(s,r)=>{vor.call(m,s,r);Object.assign(s.uniforms,{gsM:wM,gsHeiss:wH});
   s.vertexShader='uniform mat4 gsM;varying vec4 vKr;varying float vIn;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {vec3 a=(gsM*vec4(position,1.)).xyz;a.z-=.112;vKr=vec4(a,dot(skinWeight,vec4(equal(skinIndex,vec4(${i}.)))));vec3 n=normalize(mat3(gsM)*normal);vIn=-dot(n.xz,a.xz/max(.01,length(a.xz)));}`);
   s.fragmentShader='uniform float gsHeiss;varying vec4 vKr;varying float vIn;\nvec3 gsFarbe(float h){return vec3(1.,.10+.36*h,0.)*h;}\n'+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   float gsY=-vKr.y+max(0.,-vKr.y-.628)*.3514,gsR=length(vKr.xz),gsW=step(.6,vKr.w),gsK=gsW*step(.6285,gsY),gsMe=gsK*step(.0685,gsR)*step(gsY,.776);
   {float n=hk_n(vKr.xyz*46.),n2=hk_n(vKr.xyz*130.);diffuseColor.rgb=mix(diffuseColor.rgb,mix(mix(vec3(.030,.028,.028),vec3(.095,.080,.066),n*.6+n2*.4),mix(vec3(.16,.085,.025),vec3(.42,.25,.085),n*.5+n2*.5),gsMe),gsK);}`)
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n   metalnessFactor=mix(metalnessFactor,mix(.35,.80,gsMe),gsK);roughnessFactor=mix(roughnessFactor,mix(.60,.46,gsMe),gsK);')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float g=max(totalEmissiveRadiance.r,totalEmissiveRadiance.g);totalEmissiveRadiance*=mix(1.,.62,smoothstep(.55,1.1,g));}
   if(gsK>0.){float n=hk_n(vKr.xyz*vec3(34.,22.,34.)),z=hk_n(vKr.xyz*vec3(85.,40.,85.)+3.),in82=max(smoothstep(.10,.45,vIn)*step(.74,gsY),step(.738,gsY)*step(gsR,.052)),t=clamp((gsY-.74)/.165,0.,1.),
    ri=1.-smoothstep(.015,.11,abs(hk_n(vKr.xyz*vec3(40.,30.,40.)+11.)-.5)),zu=smoothstep(.34,.74,n*.6+z*.4+.20*smoothstep(.84,.905,gsY)),au=smoothstep(.785,.895,gsY),za=smoothstep(.905,.975,gsY);
    float h=mix(au*(.015+.34*au*au*zu+.40*ri)*(1.-.35*za)+.30*au*au*smoothstep(.885,.90,gsY)*(1.-za),mix(1.15,.10,smoothstep(.0,.72,t))*(.70+.45*n)+.13*ri*(1.-t)+.42*smoothstep(.80,.98,t)*(.5+.7*n),in82)*(1.-gsMe);h=min(1.05,h*gsHeiss);totalEmissiveRadiance=mix(totalEmissiveRadiance,gsFarbe(h),gsK);}
   else if(gsW>.5&&gsY>.24&&gsR<.0535&&gsR>.036){float w=atan(vKr.x,vKr.z)/6.2832*6.+.5,q=abs(fract(w)-.5)/6.*6.2832*gsR,l=(gsY-.24)/.074,la=abs(fract(l)-.5)*.074,k=smoothstep(.0062,.0036,q)*smoothstep(.0245,.0205,la),r=smoothstep(.0105,.0060,q)*smoothstep(.0300,.0245,la);
    diffuseColor.rgb*=1.-.75*r;float n=hk_n(vKr.xyz*60.);totalEmissiveRadiance=mix(totalEmissiveRadiance,gsFarbe(min(.95,(.42+.42*n+.28*smoothstep(.3,.62,gsY))*gsHeiss)),k);}`)
   .replace('#include <opaque_fragment>','outgoingLight-=(outgoingLight-totalEmissiveRadiance)*.35*gsK;\n#include <opaque_fragment>');if(!s.fragmentShader.includes('.35*gsK;\n#include <opaque'))console.warn('Mündung: Stelle fehlt');};
  m.customProgramCacheKey=()=>key.call(m)+'-krone3';}
 const K=k.knochen,v=new T.Vector3(),w=new T.Vector3(),buechse=K('waffe_r'),deckel=K('deckel'),kessel=K('kessel'),mat=netz.material;
 // Alles in Ruhelage der Büchse: Lauf zeigt nach -y, oben ist +z
 const MUND=[0,-.852,.112],ROHR=new T.Vector3(-.188,.570,-.018),SCHACHT=new T.Vector3(0,.18,-.045);
 let klappe=0,klappeV=0,klappeZiel=0,glut=1,ladung=0,blitz=0;
 const muendung=(o,r)=>{o.set(...MUND).applyMatrix4(buechse.matrixWorld);if(r)r.set(0,-1,0).transformDirection(buechse.matrixWorld);return o;};
 const kernNach=k.nach;
 function nach(dt,o){
  kernNach(dt,o);
  // Der Kesseldeckel springt wie an einer Feder: leichtes Klappern beim Gehen, weit offen beim Freilassen
  klappeV+=((klappeZiel-klappe)*210-klappeV*13)*dt;klappe+=klappeV*dt;if(klappe<0){klappe=0;klappeV*=-.35;}deckel.rotation.x=klappe;
  ladung=Math.max(0,ladung-dt*1.9);blitz*=Math.exp(-dt*7);const f=1+.13*Math.sin(k.uhr*7.3)*Math.sin(k.uhr*3.1)+.05*Math.sin(k.uhr*19);mat.emissiveIntensity=1.15*glut*f*(1+ladung*.55)+blitz*.55;mat.userData.krone.value=(.55+.45*glut)*f+ladung*.45+blitz*.5;k.u.blitz.value=blitz*.35;
 }
 // Lauf für das Schmiedeglühen: vom zweiten Messingring bis zum Trichter
 const lauf=[[0,-.10,.112],[0,-.80,.112]],klinge=(i,form,z)=>{z[0].set(...lauf[0]).applyMatrix4(buechse.matrixWorld);z[1].set(...lauf[1]).applyMatrix4(buechse.matrixWorld);return z;};
 const kolben=z=>{z[0].set(0,.05,.10).applyMatrix4(buechse.matrixWorld);z[1].set(0,.46,-.05).applyMatrix4(buechse.matrixWorld);return z;};
 return Object.assign(k,{gruppe,modell,netze:{grund:netz},geistGeo:{grund:netz.geometry},buechse,muendung,klinge,kolben,
  rauch:o=>o.copy(ROHR).applyMatrix4(kessel.matrixWorld),schacht:o=>o.copy(SCHACHT).applyMatrix4(kessel.matrixWorld),
  tempo:n=>tempo(n)*GROESSE,nach,form:'grund',glut:0,zeige(){netz.visible=true;},
  deckel(ziel,stoss=0){klappeZiel=ziel;klappeV+=stoss;},laden(x){ladung=Math.max(ladung,x);},blitzen(x=1){blitz=Math.max(blitz,x);},glutHell(x){glut=x;}});
}
/** Die Form des Glutkäfers, gebaut aus Schalen und Gliedern: Länge 1, Kopf nach +z. bein: Phase, Hebel 0..1, Teil (0 Bauch und Beine, 1 Flügeldecke, 2 Kopf und Zangen) */
function kaeferForm(T){
 const p=[],be=[],ix=[],pt=(x,y,z,f=0,h=0,t=0)=>{p.push(x,y,z);be.push(f,h,t);return p.length/3-1;},netz=(l,m)=>{for(let i=0;i+1<l.length;i++)for(let j=0;j+1<l[0].length;j++){const a=l[i][j],b=l[i][j+1],c=l[i+1][j],d=l[i+1][j+1];m?ix.push(a,c,b,b,c,d):ix.push(a,b,c,b,d,c);}};
 // Flügeldecken: zwei Hälften mit Naht, Längsrippen und einem Rand, der über den Leib greift
 for(const s of [1,-1]){const l=[];for(let i=0;i<=9;i++){const u=i/9,z=.14-.64*u,w=(.255*Math.sqrt(Math.max(0,1-((u-.40)/.62)**2)))*(1-.10*u),r=[];for(let j=0;j<=7;j++){const v=j/7,b=v*1.62,rip=.008*Math.cos(v*22)*(1-u*u)*(v>.06?1:0);r.push(pt(s*(.006+Math.sin(Math.min(b,1.5708))*(w+rip)+(b>1.5708?.012:0)),.115+Math.cos(b)*(.205*Math.sqrt(Math.max(.02,1-((u-.36)/.66)**2))+rip)-(v<.08?.016:0),z,0,0,1));}l.push(r);}netz(l,s>0);}
 // Bauch
 {const l=[];for(let i=0;i<=6;i++){const u=i/6,z=.24-.70*u,w=.19*Math.sqrt(Math.max(.03,1-((u-.5)/.53)**2)),r=[];for(let j=0;j<=6;j++){const b=1.35+j/6*3.58;r.push(pt(Math.sin(b)*w,.115+Math.cos(b)*w*.42,z));}l.push(r);}netz(l,true);}
 // Halsschild und Kopf
 const schale=(z0,z1,w,h,y,n,t,f)=>{const l=[];for(let i=0;i<=n;i++){const u=i/n,k=Math.sqrt(Math.max(.0,1-((u-f)/(u<f?f+.04:1.04-f))**2)),r=[];for(let j=0;j<=8;j++){const b=-1.75+j/8*3.5;r.push(pt(Math.sin(b)*w*(.35+.65*k),y+Math.cos(b)*h*(.30+.70*k),z0+(z1-z0)*u,0,0,t));}l.push(r);}netz(l,false);};
 schale(.115,.310,.205,.150,.120,4,2,.38);schale(.290,.420,.120,.095,.115,3,2,.35);
 // Glieder: Schlauch entlang von Punkten
 const glied=(pk,r,ph,hb,t,Q=5)=>{const l=[];pk.forEach((q,i)=>{const o=pk[Math.max(0,i-1)],n=pk[Math.min(pk.length-1,i+1)],d=new T.Vector3(n[0]-o[0],n[1]-o[1],n[2]-o[2]).normalize(),a=new T.Vector3(0,1,.01).cross(d).normalize(),b=d.clone().cross(a),k=[];for(let j=0;j<=Q;j++){const w=j/Q*Math.PI*2;k.push(pt(q[0]+(a.x*Math.cos(w)+b.x*Math.sin(w))*r[i],q[1]+(a.y*Math.cos(w)+b.y*Math.sin(w))*r[i],q[2]+(a.z*Math.cos(w)+b.z*Math.sin(w))*r[i],ph,hb[i],t));}l.push(k);});netz(l,false);};
 // Sechs Beine mit hohem Knie, weit abgespreizt: von oben klar zu sehen
 for(const s of [1,-1])[[.20,.30,.34],[.04,.40,.02],[-.12,.34,-.36]].forEach(([z,w,v],i)=>{const ph=(i+(s>0?0:1))%2?Math.PI:0;glied([[s*.13,.105,z],[s*(.15+w*.42),.255,z+v*.42],[s*(.16+w*.66),.225,z+v*.66],[s*(.17+w*.95),.065,z+v*.92],[s*(.17+w*1.10),.006,z+v*1.12],[s*(.17+w*1.22),.004,z+v*1.30]],[.030,.036,.022,.018,.011,.003],ph,[0,.35,.5,.85,1,1],0);});
 // Zangen wie beim Hirschkäfer, dazu Fühler
 for(const s of [1,-1]){glied([[s*.055,.115,.395],[s*.125,.130,.475],[s*.135,.140,.570],[s*.070,.145,.650],[s*.022,.146,.672]],[.034,.030,.024,.015,.003],0,[0,0,0,0,0],2);glied([[s*.130,.139,.545],[s*.085,.142,.560],[s*.062,.143,.566]],[.014,.010,.002],0,[0,0,0],2,4);glied([[s*.075,.165,.385],[s*.150,.225,.450],[s*.235,.200,.500]],[.009,.007,.010],0,[0,0,0],2,4);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('bein',new T.Float32BufferAttribute(be,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(p.length/3*2),2));g.setIndex(ix);g.computeVertexNormals();return g;
}
/** Der Schwarm: ein Zeichenaufruf für alle Glutkäfer, einer für Schatten und Glutschein darunter. Die Beine laufen im Shader im Dreifußgang. */
export async function schwarmBauen(T,laden,{scene,zahl=14}){
 const g=kaeferForm(T),stoff=new T.MeshStandardMaterial({name:'Glutkaefer',color:0x0d0b0a,roughness:.34,metalness:.25,emissive:0xffffff,emissiveIntensity:1,side:T.DoubleSide});stoff.envMapIntensity=.9;stoff.userData.eigen82=stoff.userData.fremd=true;
 const lage=new T.InstancedBufferAttribute(new Float32Array(zahl*4),4);lage.setUsage(T.DynamicDrawUsage);g.setAttribute('lauf',lage); // x Schrittphase, y Tempo, z Glut, w Zittern
 stoff.onBeforeCompile=s=>{s.vertexShader='attribute vec3 bein;attribute vec4 lauf;varying float vGlut;varying vec3 vBein,vOrt82;\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   {float a=lauf.x+bein.x,h=bein.y;vOrt82=position;transformed.z+=cos(a)*.13*h*lauf.y;transformed.y+=max(0.,sin(a))*.11*h*lauf.y;transformed.xyz+=vec3(sin(lauf.x*7.3+position.y*9.),sin(lauf.x*9.1),cos(lauf.x*8.2))*lauf.w*.02*(1.-h);vGlut=lauf.z;vBein=bein;
   // Heiß: die Flügeldecken heben sich
   if(bein.z>.5&&bein.z<1.5){float k=max(0.,lauf.z-1.)*.16*smoothstep(.16,-.5,position.z);transformed.x+=sign(position.x)*k*.7;transformed.y+=k;}}`);
  s.fragmentShader=`varying float vGlut;varying vec3 vBein,vOrt82;
   float ka1(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5);}vec2 ka2(vec2 p){return vec2(ka1(p),ka1(p+19.7));}
   // Abstand zur nächsten Bruchkante zwischen Schollen
   float kaR(vec2 p){vec2 i=floor(p),f=fract(p),bv=vec2(0.);float d=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=g+ka2(i+g)-f;float e=dot(r,r);if(e<d){d=e;bv=r;}}d=8.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),r=g+ka2(i+g)-f;if(dot(r-bv,r-bv)>1e-4)d=min(d,dot(.5*(r+bv),normalize(r-bv)));}return d;}
  `+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
   vec2 kaP=vec2(atan(vOrt82.x,vOrt82.y-.05)*1.9,vOrt82.z*7.5);float kaD=kaR(kaP+3.),kaE=kaR(kaP*2.3+11.);diffuseColor.rgb*=.65+.9*ka1(floor(kaP*3.));diffuseColor.rgb*=.25+.75*smoothstep(.0,.10,kaD);`)
  .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n   roughnessFactor=mix(.62,.26,smoothstep(.02,.16,kaD))+vBein.y*.2;')
  .replace('#include <emissivemap_fragment>',`
   // Schwarzer Panzer. Glut sitzt nur in den Brüchen, in der Naht der Flügel und an den Gelenken
   {float heiss=max(0.,vGlut-1.),d=step(.5,vBein.z)*step(vBein.z,1.5),pu=.65+.35*ka1(floor(kaP)),r=(1.-smoothstep(.012,.042+.09*heiss,kaD))*pu,q=(1.-smoothstep(.008,.034,kaE))*.35*step(.35,pu),na=exp(-abs(vOrt82.x)*85.)*d*smoothstep(.17,.08,vOrt82.z);
    float h=d*(max(r,q)+na*1.1)+(1.-d)*(step(1.5,vBein.z)*r*.35+(1.-step(.5,vBein.z))*(exp(-pow((vBein.y-.42)*18.,2.))*.30+(1.-smoothstep(.0,.10,vOrt82.y))*(1.-vBein.y)*.9))+heiss*.10;h*=vGlut;
    totalEmissiveRadiance=vec3(1.75,.40+.45*min(1.,h),.035+.10*min(1.,h))*h*.95;}`);};
 stoff.customProgramCacheKey=()=>'glutkaefer3';
 const netz=new T.InstancedMesh(g,stoff,zahl);netz.name='Glutkaefer';netz.frustumCulled=false;netz.castShadow=false;netz.receiveShadow=true;netz.count=0;netz.visible=false;netz.instanceMatrix.setUsage(T.DynamicDrawUsage);netz.userData.beweglich=true;scene.add(netz);
 // Unter jedem Käfer ein kleiner Schatten und der Schein seiner Glut auf dem Boden
 const bodenG=new T.PlaneGeometry(1,1);bodenG.rotateX(-Math.PI/2);bodenG.setAttribute('lauf',lage);const schein=new T.InstancedMesh(bodenG,new T.ShaderMaterial({name:'Glutkaefer Schein',transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:'attribute vec4 lauf;varying vec2 q;varying float h;void main(){q=position.xz*2.;h=lauf.z*(.86+.14*sin(lauf.x*1.7));vec4 w=modelMatrix*instanceMatrix*vec4(position.x*3.4,.03,position.z*3.4,1.);gl_Position=projectionMatrix*viewMatrix*w;}',
  fragmentShader:'varying vec2 q;varying float h;void main(){float r=length(q);if(r>1.)discard;float s=exp(-dot(q*vec2(4.6,3.0),q*vec2(4.6,3.0)))*.72,g=pow(1.-r,2.4)*h;gl_FragColor=vec4(vec3(.50,.125,.016)*g*(1.-s*.8),s);}'}),zahl);schein.name='Glutkaefer Schein';schein.instanceMatrix=netz.instanceMatrix;schein.frustumCulled=false;schein.count=0;schein.visible=false;schein.renderOrder=3;schein.userData.ohneSchatten82=true;scene.add(schein);
 const m=new T.Matrix4(),qu=new T.Quaternion(),q2=new T.Quaternion(),s=new T.Vector3(),auf=new T.Vector3(0,1,0),eu=new T.Euler(0,0,0,'YXZ');
 return {netz,zahl,/** liste: [{ort,blick,neig,roll,gross,phase,tempo,glut,zittern}] */
  setze(liste){const c=Math.min(zahl,liste.length);for(let i=0;i<c;i++){const a=liste[i];qu.setFromEuler(eu.set(a.neig||0,a.blick||0,a.roll||0));m.compose(a.ort,qu,s.setScalar(a.gross));netz.setMatrixAt(i,m);lage.setXYZW(i,a.phase||0,a.tempo||0,a.glut??1,a.zittern||0);}netz.count=schein.count=c;netz.visible=schein.visible=c>0;if(c){netz.instanceMatrix.needsUpdate=true;lage.needsUpdate=true;}},
  probe(an,ort){if(an)this.setze([{ort:ort.clone(),gross:.3}]);else this.setze([]);},weg(){netz.removeFromParent();schein.removeFromParent();g.dispose();bodenG.dispose();}};
}
