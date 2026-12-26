// Friedhof-Oberflächen: Moos und Schmutz auf Grabsteinen, nasses Pflaster,
// Bodenvariation und Wind. Ergänzt vorhandene Materialien, statt sie zu ersetzen.
//
// Alles wird im Shader über die Weltposition begrenzt: volle Wirkung westlich von
// x=voll, ab x=osten (Garrans Osttor) unverändert. Mit ?flaechen=alt zeigt das Spiel die bisherigen Flächen.

// ?welt=alt: Wirkung wie bis V. 0.9.7 nur westlich von x=-81, sonst der ganze Abschnitt bis zum Osttor.
const BISHER=new URLSearchParams(location.search).get('welt')==='alt';
export const WERTE={voll:BISHER?-87:12.4,osten:BISHER?-81:13.6,moos:1,schmutz:.75,naesse:1,variation:1,wind:1};

// Bereich der Wegekarte in Metern
const KX=-177,KZ=-22,KB=BISHER?97:191,KT=40,PX=8;

function zufall(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
// Kachelbares Rauschen, Werte 0 bis 1
function rauschFeld(n,start,seed){
 const out=new Float32Array(n*n);let amp=1,summe=0;
 for(let z=start,o=0;o<4;o++,z*=2,amp*=.5){const r=zufall(seed+o*97),g=Float32Array.from({length:z*z},r);summe+=amp;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*z,v=y/n*z,i=Math.floor(u),j=Math.floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);
   const q=(p,k)=>g[(k%z)*z+p%z];out[y*n+x]+=amp*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b);}}
 for(let i=0;i<out.length;i++)out[i]=Math.max(0,Math.min(1,(out[i]/summe-.5)*1.9+.5));return out;
}

const GRENZE=BISHER?-60:14,imGebiet=o=>o.position.x<=GRENZE&&!o.userData.kapitel2;

export function friedhofOberflaechen(T,{grafik,scene,renderer,groundVisuals,pathVisuals,graveVisuals,treeVisuals,textur,modell,laden}){
 const W=WERTE,zeit={value:0};
 // R und G: zwei unabhängige Rauschmuster
 const N=256,ra=rauschFeld(N,5,11),rb=rauschFeld(N,9,71),rd=new Uint8Array(N*N*4);
 for(let i=0;i<N*N;i++){rd[i*4]=ra[i]*255;rd[i*4+1]=rb[i]*255;rd[i*4+3]=255;}
 const rausch=new T.DataTexture(rd,N,N);rausch.wrapS=rausch.wrapT=T.RepeatWrapping;rausch.magFilter=T.LinearFilter;rausch.minFilter=T.LinearMipmapLinearFilter;rausch.generateMipmaps=true;rausch.needsUpdate=true;
 // R: Pflaster mit weichem Rand
 function wegeKarte(){
  const w=KB*PX,h=KT*PX,d=new Uint8Array(w*h*4);
  for(const m of pathVisuals){const g=m.geometry.parameters,c=Math.cos(m.rotation.y),s=Math.sin(m.rotation.y),r=Math.hypot(g.width,g.depth)/2+.5;
   const x0=Math.max(0,Math.floor((m.position.x-r-KX)*PX)),x1=Math.min(w-1,Math.ceil((m.position.x+r-KX)*PX)),z0=Math.max(0,Math.floor((m.position.z-r-KZ)*PX)),z1=Math.min(h-1,Math.ceil((m.position.z+r-KZ)*PX));
   for(let j=z0;j<=z1;j++)for(let i=x0;i<=x1;i++){const dx=(i+.5)/PX+KX-m.position.x,dz=(j+.5)/PX+KZ-m.position.z,a=Math.abs(c*dx-s*dz)-g.width/2,b=Math.abs(s*dx+c*dz)-g.depth/2;
    const v=Math.max(0,Math.min(1,.5-Math.max(a,b)/1.3))*255,k=(j*w+i)*4;if(v>d[k])d[k]=v;}}
  for(let k=3;k<d.length;k+=4)d[k]=255;
  const t=new T.DataTexture(d,w,h);t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;return t;
 }
 const U={fZeit:zeit,fRausch:{value:rausch},fWege:{value:wegeKarte()},fErde:{value:textur('forest_floor')},fPflaster:{value:textur('cobblestone_floor_03')},fPflasterN:{value:textur('cobblestone_floor_03','normal')}};
 // Wegekarte für Kapitel II: Liste aus [halbe Breite, Punkte]. Ein Kanal, 6 Punkte je Meter.
 const ZX=14,ZZ=-45,ZB=298,ZT=90,ZP=6;U.fWege2={value:null};
 function kapitel2(wege){
  const w=ZB*ZP,h=ZT*ZP,d=new Uint8Array(w*h);
  for(const [halb,l] of wege)for(let i=1;i<l.length;i++){const [ax,az]=l[i-1],[bx,bz]=l[i],dx=bx-ax,dz=bz-az,q=dx*dx+dz*dz||1,r=halb+.7;
   const x0=Math.max(0,Math.floor((Math.min(ax,bx)-r-ZX)*ZP)),x1=Math.min(w-1,Math.ceil((Math.max(ax,bx)+r-ZX)*ZP)),z0=Math.max(0,Math.floor((Math.min(az,bz)-r-ZZ)*ZP)),z1=Math.min(h-1,Math.ceil((Math.max(az,bz)+r-ZZ)*ZP));
   for(let j=z0;j<=z1;j++)for(let k=x0;k<=x1;k++){const px=(k+.5)/ZP+ZX,pz=(j+.5)/ZP+ZZ,t=Math.max(0,Math.min(1,((px-ax)*dx+(pz-az)*dz)/q)),v=Math.max(0,Math.min(1,.5-(Math.hypot(px-ax-dx*t,pz-az-dz*t)-halb)/1.3))*255;if(v>d[j*w+k])d[j*w+k]=v;}}
  const t=new T.DataTexture(d,w,h,T.RedFormat);t.unpackAlignment=1;t.magFilter=t.minFilter=T.LinearFilter;t.needsUpdate=true;U.fWege2.value?.dispose();U.fWege2.value=t;
 }
 const zahl=n=>Number(n).toFixed(4);
 const KOPF_V='varying vec3 fWelt;\n',KOPF_F='varying vec3 fWelt;uniform sampler2D fRausch;\n';
 const ORT=`
 vec4 fP=vec4(transformed,1.);
 #ifdef USE_INSTANCING
 fP=instanceMatrix*fP;
 #endif
 fP=modelMatrix*fP;fWelt=fP.xyz;
 float fAnteil=1.-smoothstep(${zahl(W.voll)},${zahl(W.osten)},fP.x);
`;
 const ORT2=ORT.replace(/float fAnteil=.*/,'float fAnteil=1.;');
 const ANTEIL=`float fA=1.-smoothstep(${zahl(W.voll)},${zahl(W.osten)},fWelt.x);\n`;

 // Kapitel II: eigene Materialien, deshalb überall volle Wirkung. Die Höhe über dem Boden steht im Attribut fuss82.
 const VOLL='float fA=1.;\n';
 const STEIN=(moos,hoch='fWelt.y',anteil=ANTEIL)=>anteil+`
 if(fA>0.){
  vec3 fN=inverseTransformDirection(normal,viewMatrix);
  vec4 fR=texture2D(fRausch,vec2(fWelt.x+fWelt.z*.7,fWelt.y*.8+fWelt.z*.45)*.42);
  vec4 fR2=texture2D(fRausch,vec2(fWelt.x*1.3-fWelt.z,fWelt.y*.9+fWelt.x*.4)*1.9);
  float fUnten=1.-smoothstep(.02,.62,${hoch}),fOben=smoothstep(.3,.9,fN.y);
  // Schmutz: vom Boden aufsteigend, dazu senkrechte Regenspuren
  float fSpur=texture2D(fRausch,vec2((fWelt.x+fWelt.z)*1.6,fWelt.y*.12)).g;
  float fS=clamp(fUnten*(.55+.7*fR.g)+smoothstep(.52,.86,fSpur)*(1.-fOben)*.55,0.,1.)*${zahl(W.schmutz)}*fA;
  diffuseColor.rgb*=mix(vec3(1.),vec3(.40,.33,.25),fS);
  // Moos: auf Oberseiten, am Fuß und in Flecken
  float fM=smoothstep(.50,.74,fR.r*.62+fR2.g*.26+fOben*${zahl(.3*moos)}+fUnten*.22)*${zahl(W.moos*moos)}*fA;
  vec3 fGruen=mix(vec3(.070,.100,.026),vec3(.220,.270,.075),fR2.r);
  diffuseColor.rgb=mix(diffuseColor.rgb,fGruen,fM*.88);
  roughnessFactor=mix(roughnessFactor,1.,max(fM,fS*.7));
 }
`;
 const BODEN=(wege,anteil=ANTEIL)=>anteil+`
 if(fA>0.){
  vec2 fQ=fWelt.xz;
  vec4 fG=texture2D(fRausch,fQ*.021),fK=texture2D(fRausch,fQ*.13+vec2(.31,.17));
  ${wege==='zwei'?`// Abtei und Heiligtum: Reste von altem Pflaster, Gewölbe ganz gepflastert
  float fTief=step(fWelt.y,-.6)*step(218.,fWelt.x);float fHof=max(.24*smoothstep(172.,178.,fWelt.x)*step(abs(fQ.y),25.)*(1.+.35*smoothstep(262.,272.,fWelt.x)),fTief);`:''}
  float fWeg=${wege==='deck'?'smoothstep(.4,.7,inverseTransformDirection(normal,viewMatrix).y)':wege==='zwei'?`texture2D(fWege2,(fQ-vec2(${zahl(ZX)},${zahl(ZZ)}))/vec2(${zahl(ZB)},${zahl(ZT)})).r;fWeg=smoothstep(.36,.62,max(fWeg,fHof)+(texture2D(fRausch,fQ*.37).r-.5)*.62+(fK.g-.5)*.30)`:wege?`texture2D(fWege,(fQ-vec2(${zahl(KX)},${zahl(KZ)}))/vec2(${zahl(KB)},${zahl(KT)})).r;fWeg=smoothstep(.36,.62,fWeg+(texture2D(fRausch,fQ*.37).r-.5)*.62+(fK.g-.5)*.30)`:'0.'};
  float fV=fA*${zahl(W.variation)};
  // Zweite, gedrehte Lage in anderem Maßstab bricht das Kachelmuster (nur, wo Erde zu sehen ist)
  if(fWeg<1.){
  vec3 fE=texture2D(fErde,mat2(.79,.61,-.61,.79)*fQ/4.73).rgb;
  vec3 fErdig=mix(diffuseColor.rgb,fE*vec3(.80,.74,.62),smoothstep(.28,.72,fK.g)*.75);
  fErdig*=mix(vec3(.58,.60,.55),vec3(1.12,1.06,.96),smoothstep(.15,.85,fG.r));
  fErdig=mix(fErdig,fErdig*vec3(.62,.86,.42),smoothstep(.55,.85,fG.g)*.8);
${wege==='zwei'?`  // Kapitel II: Erde wie auf dem Friedhof, grau von Asche, mit wenig Laub
  float fGrau=dot(fErdig,vec3(.3,.6,.1));fErdig=mix(vec3(fGrau),fErdig,mix(.62,.16,smoothstep(120.,190.,fWelt.x)))*mix(vec3(.80,.84,.90),vec3(.70,.75,.74),smoothstep(120.,190.,fWelt.x));`:''}
  diffuseColor.rgb=mix(diffuseColor.rgb,fErdig,fV*(1.-fWeg));}
 ${wege?`
  if(fWeg>0.){
   vec2 fT=vec2(fQ.x,-fQ.y)/2.65;
   vec3 fC=texture2D(fPflaster,fT).rgb,fH=texture2D(fPflasterN,fT).xyz*2.-1.;
   float fHell=dot(fC,vec3(.3,.6,.1));
   fC*=mix(.72,1.12,fG.r)*mix(vec3(1.02,.95,.84),vec3(.86,.86,.82),fK.r);
   // Moos in den dunklen Fugen
   fC=mix(fC,vec3(.060,.082,.028),(1.-smoothstep(.05,.20,fHell))*smoothstep(.42,.70,fK.g)*.7);
   // Pfützen: Fugen laufen zuerst voll
   float fNass=smoothstep(.565,.68,fG.g*.50+fK.r*.55+(1.-smoothstep(.04,.30,fHell))*.10)*${zahl(W.naesse)};
   float fFeucht=max(fNass,smoothstep(.40,.6,fG.g*.50+fK.r*.55)*.5);
   fC*=mix(1.,.30,fFeucht);
   diffuseColor.rgb=mix(diffuseColor.rgb,fC,fWeg*fA);
   roughnessFactor=mix(roughnessFactor,mix(mix(.95,.5,fFeucht),.10,fNass),fWeg*fA);
   vec3 fWN=normalize(vec3(fH.x,1.6,-fH.y)*vec3(mix(.75,.07,fNass),1.,mix(.75,.07,fNass)));
   normal=normalize(mix(normal,(viewMatrix*vec4(fWN,0.)).xyz,fWeg*fA));
   // Wasser zeigt einen angedeuteten Wolkenhimmel, der beim Laufen mitwandert (kein echtes Spiegelbild)
   if(fNass>0.){float fSicht=1.-saturate(dot(normalize(vViewPosition),normal));
   vec3 fSp=inverseTransformDirection(reflect(-normalize(vViewPosition),normal),viewMatrix);
   float fWolke=smoothstep(.42,.72,texture2D(fRausch,fSp.xz/max(.25,fSp.y)*.16+fQ*.012).r);
   totalEmissiveRadiance+=mix(vec3(.040,.060,.100),vec3(.20,.27,.40),fWolke)*(fNass*fWeg*fA*(.22+.9*fSicht*fSicht)${wege==='zwei'?'*(1.-.8*fTief)':''});}
  }`:''}
 }
`;
 const WIND=(art,zwei)=>`#include <project_vertex>
 ${zwei?ORT2:ORT}
 if(fAnteil>0.){
  float fH=max(0.,fP.y),fPh=dot(fP.xz,vec2(.35,.22));
  float fB=sin(fZeit*1.15+fPh)*.65+sin(fZeit*2.45+fPh*2.3)*.35+.35;
  ${art==='baum'?'float fD=.0042*fH*fH*fB+.006*min(fH,3.)*sin(fZeit*4.3+fP.x*2.1+fP.y*1.7);':'float fD=min(fH,1.2)*(.16*fB+.035*sin(fZeit*5.6+fP.x*5.+fP.z*3.));'}
  mvPosition.xyz+=(viewMatrix*vec4(vec3(.90,-.12,.42)*fD*fAnteil*${zahl(W.wind)},0.)).xyz;
  gl_Position=projectionMatrix*mvPosition;
 }
`;
 const fertig=new WeakSet();
 function ergaenzen(m,art){
  if(!m?.isMeshStandardMaterial||fertig.has(m)||m.userData.sicht82)return;fertig.add(m); // sicht82: durchscheinende Kopie, trägt die Ergänzung schon
  const vor=m.onBeforeCompile,key=m.customProgramCacheKey,zwei=art.endsWith('2'),wind=art.startsWith('baum')||art.startsWith('gras');
  m.onBeforeCompile=function(s,r){vor.call(this,s,r);
   if(wind){s.uniforms.fZeit=U.fZeit;s.vertexShader='uniform float fZeit;varying vec3 fWelt;\n'+s.vertexShader.replace('#include <project_vertex>',WIND(art.replace('2',''),zwei));return;}
   const hoch=art==='bau2'||art==='stein2';
   s.vertexShader=(hoch?'attribute float fuss82;varying float fHoch;\n':'')+KOPF_V+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n'+(zwei?ORT2:ORT)+(hoch?'fHoch=fuss82;\n':''));
   s.uniforms.fRausch=U.fRausch;let kopf=KOPF_F;
   if(hoch)kopf+='varying float fHoch;\n';if(zwei){
    if(art==='weg2'||art==='deck2'){for(const k of ['fErde','fPflaster','fPflasterN','fWege2'])s.uniforms[k]=U[k];kopf+='uniform sampler2D fErde,fPflaster,fPflasterN,fWege2;\n';}
    s.fragmentShader=kopf+s.fragmentShader.replace('#include <emissivemap_fragment>',()=>'#include <emissivemap_fragment>\n'+(art==='weg2'?BODEN('zwei',VOLL):art==='deck2'?BODEN('deck',VOLL):art==='fels2'?STEIN(.5,'1.',VOLL):STEIN(art==='bau2'?.26:.16,'fHoch',VOLL)));return;}
   if(art!=='stein'&&art!=='bau'){s.uniforms.fErde=U.fErde;kopf+='uniform sampler2D fErde;\n';}
   if(art==='weg'){for(const k of ['fWege','fPflaster','fPflasterN'])s.uniforms[k]=U[k];kopf+='uniform sampler2D fWege,fPflaster,fPflasterN;\n';}
   // emissivemap_fragment folgt auf die Normalen: Farbe, Rauheit und Normale sind hier fertig.
   s.fragmentShader=kopf+s.fragmentShader.replace('#include <emissivemap_fragment>',()=>'#include <emissivemap_fragment>\n'+(art==='stein'?STEIN(1):art==='bau'?STEIN(.42):BODEN(art==='weg')));
  };
  m.customProgramCacheKey=function(){return key.call(this)+'-friedhof-'+art;};m.needsUpdate=true;
 }

 for(const m of groundVisuals)if(m.position.x-m.geometry.parameters.width/2<W.osten)ergaenzen(m.material,'weg');
 for(const o of scene.children)if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&o.geometry.parameters.width===340)ergaenzen(o.material,'boden');

 // ---- Platzhalter-Halme und Kiesel durch vorhandene Modelle ersetzen ----
 const mat4=new T.Matrix4(),ort3=new T.Vector3(),dreh=new T.Quaternion(),gr=new T.Vector3(),farbe=new T.Color();
 function entnehmen(b,wahl){ // Instanzen im Friedhof herausnehmen, übrige bleiben an ihrem Platz
  const raus=[];let n=0;for(let i=0;i<b.count;i++){b.getMatrixAt(i,mat4);mat4.decompose(ort3,dreh,gr);
   if(ort3.x<W.voll&&wahl(ort3,gr)){raus.push([ort3.x,ort3.y,ort3.z,gr.x,gr.y,gr.z]);continue;}
   if(n!==i){b.setMatrixAt(n,mat4);if(b.instanceColor){b.getColorAt(i,farbe);b.setColorAt(n,farbe);}}n++;}
  b.count=n;b.instanceMatrix.needsUpdate=true;if(b.instanceColor)b.instanceColor.needsUpdate=true;if(!n)b.visible=false;else b.computeBoundingSphere();return raus;
 }
 function streuen(teile,liste,matrix,duenn){ // je 48 m und Wegseite ein Bündel, damit nur sichtbare Bereiche gezeichnet werden
  const felder=new Map(),breit=48;for(const q of liste){const k=Math.floor(q[0]/breit)+(q[2]>0?1000:0);if(!felder.has(k))felder.set(k,[]);felder.get(k).push(q);}
  if(duenn&&grafik)for(const f of felder.values())grafik.mischen(f,0,2);
  for(const f of felder.values())for(const t of teile){const b=new T.InstancedMesh(t.geometry,t.material,f.length);
   f.forEach((q,i)=>{matrix(q,mat4);if(t.vor)mat4.multiply(t.vor);b.setMatrixAt(i,mat4);});b.computeBoundingSphere();b.receiveShadow=true;b.userData.friedhof=true;if(duenn)grafik?.klein(b);scene.add(b);}
 }
 async function platzhalterErsetzen(){
  const [gras,fels,klein]=await Promise.all([modell('grassTall'),modell('rock'),laden('./assets/friedhof/stein-klein.glb')]);
  const bund=scene.children.filter(o=>o.isInstancedMesh&&!o.userData.friedhof&&o.material&&!o.material.map&&o.material.isMeshStandardMaterial);
  const istHalm=o=>o.material.side===T.DoubleSide&&(o.geometry.attributes.position.count<=15&&!o.geometry.index||o.geometry.type==='ConeGeometry');
  const halme=[],kiesel=[],r=zufall(824);
  for(const o of bund){
   if(istHalm(o)){const h=o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox),hoch=h.max.y-h.min.y;for(const q of entnehmen(o,()=>true))halme.push([q[0],Math.min(0,q[1]),q[2],q[4]*hoch]);}
   else if(o.geometry.type==='IcosahedronGeometry')kiesel.push(...entnehmen(o,(p,s)=>s.x<.6&&p.y<.4));
  }
  // Ein Büschel ersetzt mehrere einzelne Dreiecke
  const bueschel=[];for(const q of halme){if(!BISHER&&q[2]>17.5)continue;const nah=bueschel.find(b=>Math.hypot(b[0]-q[0],b[2]-q[2])<(Math.abs(q[2])>17?1.7:1.05));if(nah)nah[3]=Math.max(nah[3],q[3]);else bueschel.push(q);}
  const g0=gras.size.y,mitte=new T.Matrix4().makeTranslation(-gras.center.x,-gras.bounds.min.y,-gras.center.z);
  streuen(gras.parts.map(p=>{const m=p.material.clone();m.color.multiply(new T.Color(.78,.72,.50));ergaenzen(m,'gras');return {geometry:p.geometry,material:m,vor:mitte.clone().multiply(p.matrixWorld)};}),bueschel,
   (q,m)=>{const s=Math.max(.3,Math.min(.75,q[3]*1.15))/g0,a=r()*6.283;m.compose(ort3.set(q[0],-.045,q[2]),dreh.setFromAxisAngle(gr.set(0,1,0),a),gr.set(s*1.1,s*(.85+r()*.3),s*1.1));},true);
  let kg=null;klein.traverse(o=>{if(o.isMesh)kg=o;});klein.updateMatrixWorld(true);
  if(kg){const b=new T.Box3().setFromObject(klein),c=b.getCenter(new T.Vector3()),s=b.getSize(new T.Vector3()),vor=new T.Matrix4().makeScale(1/s.x,1/s.y,1/s.z).multiply(new T.Matrix4().makeTranslation(-c.x,-c.y,-c.z)).multiply(kg.matrixWorld);
   const fm=fels.parts[0].material.clone();ergaenzen(fm,'stein');streuen([{geometry:kg.geometry,material:fm,vor}],kiesel,(q,m)=>{m.compose(ort3.set(q[0],q[1],q[2]),dreh.setFromAxisAngle(gr.set(0,1,0),r()*6.283),gr.set(q[3]*2,q[4]*2,q[5]*2));});}
 }

 // ---- Zwei Grabmale aus Blöcken durch Grabsteine aus dem Paket ersetzen ----
 const MALE=[[-128.5,-12.5,2],[-112.8,-8.5,4]];let maleFertig=false;
 function grabmale(){
  const muster=graveVisuals.map(q=>q.g.children[0]).filter(Boolean),ist=m=>{let n='';m.traverse(o=>{if(o.isMesh)n=o.material?.name||'';});return n;};
  if(!muster.length||!muster.every(m=>ist(m).startsWith('grave_stone')))return;maleFertig=true;
  for(const o of scene.children.filter(o=>o.isInstancedMesh&&!o.userData.friedhof&&o.geometry.type==='BoxGeometry'))entnehmen(o,p=>MALE.some(q=>Math.abs(p.x-q[0])<.05&&Math.abs(p.z-q[1])<.05));
  for(const [x,z,i] of MALE){const g=muster[i%muster.length].clone(true),b=new T.Box3().setFromObject(g),h=1.55/(b.max.y-b.min.y),w=new T.Group();w.add(g);w.scale.setScalar(h);w.position.set(x,0,z);scene.add(w);}
 }

 // ---- Später geladene Modelle nach und nach erfassen ----
 const baumGeo=new Set();let zeiger=0,ersetzt=false;
 function pruefen(o){
  if(o.isLight||o.isSprite||o.isPoints||!imGebiet(o))return;
  o.traverse(ergaenzenFalls);
 }
 function ergaenzenFalls(n){if(!n.isMesh||n.isSkinnedMesh)return;for(const m of Array.isArray(n.material)?n.material:[n.material]){if(!m||fertig.has(m))continue;const s=m.name||'';
   if(!BISHER&&!n.userData.totenwacht){if(s==='crypt_SculptAtlas'&&!m.userData.ton){m.userData.ton=true;m.color.multiplyScalar(.2);ergaenzen(m,'bau');}else if(s==='mdvl_palette'&&!m.userData.ton){m.userData.ton=true;m.color.multiplyScalar(.42);}else if(s==='Leaves'&&!m.userData.ton){m.userData.ton=true;m.color.multiply(new T.Color(.62,.56,.44));}}
   if(s.startsWith('grave_stone')||s==='gravestones_lod0')ergaenzen(m,'stein');
   else if(s.startsWith('Bark_DeadTree')||baumGeo.has(n.geometry)||baumGeo.has(n.userData.vorbild82))ergaenzen(m,'baum');
   else if(s==='Leaves'||s==='Grass'||s==='grass_medium_01'||s==='periwinkle_plant')ergaenzen(m,'gras');}
 }
 function baeumeMerken(){for(const {g} of treeVisuals)g.children[0]?.traverse(n=>{if(n.isMesh&&n.geometry.type==='BufferGeometry'&&n.material?.map)baumGeo.add(n.geometry);});}
 function tick(ort){
  zeit.value=performance.now()*.001%3600;if(ort.x>W.osten+(BISHER?30:0))return;
  if(!ersetzt){ersetzt=true;platzhalterErsetzen().catch(e=>console.warn('Friedhof-Modelle:',e));}
  if(!maleFertig)grabmale();
  baeumeMerken();
  const k=scene.children;for(let i=0;i<16&&k.length;i++){zeiger=(zeiger+1)%k.length;pruefen(k[zeiger]);}
 }
 // Neues Objekt vor dem ersten Bild ergänzen, damit sein Shader nur einmal entsteht.
 let gemerkt=-1e9;
 function neu(wurzel,o){if(!o.isMesh||!imGebiet(wurzel))return;const jetzt=performance.now();if(jetzt-gemerkt>250){gemerkt=jetzt;baeumeMerken();}ergaenzenFalls(o);}
 // Ladebildschirm: Ersatzmodelle laden, bevor das Spiel beginnt.
 async function vorab(){if(!ersetzt){ersetzt=true;await platzhalterErsetzen().catch(e=>console.warn('Friedhof-Modelle:',e));}if(!maleFertig)grabmale();}
 // Wege haben sich geändert: Karte neu zeichnen
 function wegeNeu(){U.fWege.value.dispose();U.fWege.value=wegeKarte();}
 // Liegt hier eine Pfütze? Dieselbe Rechnung wie im Boden-Shader (fNass, fWeg), für Schritte im Nassen.
 const probe1=(k,u,v)=>{u=(u-Math.floor(u))*N-.5;v=(v-Math.floor(v))*N-.5;const i=Math.floor(u),j=Math.floor(v),a=u-i,b=v-j,q=(x,y)=>rd[(((y+N)%N)*N+(x+N)%N)*4+k]/255;return (q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b;};
 const amWeg=(x,z)=>{if(x>=74&&x<122)return 1;const zwei=x>=14,t=(zwei?U.fWege2:U.fWege).value?.image;if(!t)return 0;const i=Math.floor(zwei?(x-ZX)*ZP:(x-KX)*PX),j=Math.floor(zwei?(z-ZZ)*ZP:(z-KZ)*PX);return i<0||j<0||i>=t.width||j>=t.height?0:t.data[(j*t.width+i)*(zwei?1:4)]/255;};
 const pfuetze=(x,z)=>amWeg(x,z)>.55&&probe1(1,x*.021,z*.021)*.50+probe1(0,x*.13+.31,z*.13+.17)*.55>.605;
 return {tick,neu,vorab,ergaenzen,wegeNeu,kapitel2,pfuetze,werte:W};
}
