// Figuren der vergessenen Totenwacht (x < 14): abgenutzte Materialien, Zerfall zu Asche,
// angekündigte Hiebe am Boden, Garrans Auftritt, zweite Phase und Tod.
//
// Ergänzt die vorhandenen Materialien im Shader. Werte, Schaden und Zeiten der Kämpfe bleiben gleich.
// Mit ?figuren=alt zeigt das Spiel die Figuren wie bis V. 0.9.7.
import {schlankeGeometrie} from './totenwacht-schlank.js';
import {GRAEBER} from './totenwacht-welt.js';

export const ASCHE={zerfall:1.7,teilchen:560};
const OSTEN=[10.5,14];

export function totenwachtFiguren(T,{scene,warnung=null,kapitel2=()=>false}){
 const ueberall={value:0},zeit={value:0},fertig=new WeakSet(),liste=m=>Array.isArray(m)?m:[m];
 const KOPF=`varying vec3 fRuhe;varying float fWx;uniform float fUeberall,fAsche,fRiss,fAlt,fGrau,fZeitA,fKante;uniform vec4 fSpanne;
float fH(vec3 p){p=fract(p*.3183099+vec3(.1,.2,.3));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float fN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);
 return mix(mix(mix(fH(i),fH(i+vec3(1,0,0)),f.x),mix(fH(i+vec3(0,1,0)),fH(i+vec3(1,1,0)),f.x),f.y),mix(mix(fH(i+vec3(0,0,1)),fH(i+vec3(1,0,1)),f.x),mix(fH(i+vec3(0,1,1)),fH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
 const TEIL=`#include <emissivemap_fragment>
 {float fWest=fUeberall>.5?1.:1.-smoothstep(${OSTEN[0].toFixed(1)},${OSTEN[1].toFixed(1)},fWx);
  if(fAlt*fWest>0.){ // Staub, Ruß und stumpfe Stellen statt gleichmäßiger Farbe
   float fS=fN(fRuhe*7.)*.6+fN(fRuhe*21.)*.4,fD=smoothstep(.34,.72,fS)*fAlt*fWest;
   diffuseColor.rgb*=mix(1.,.56,fD);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.185,.165)*(.5+fS),fD*.24);
   roughnessFactor=mix(roughnessFactor,.95,fD*.8);
   float fG=dot(diffuseColor.rgb,vec3(.3,.59,.11));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(fG)*vec3(.92,.94,1.)*.72,fGrau*fWest);
  }
  if(fRiss>0.){ // Risse mit Restglut
   float fL=1.-smoothstep(.0,.05,abs(fN(fRuhe*5.5)-.5)),fK=1.-smoothstep(.0,.07,abs(fN(fRuhe*12.+4.)-.5));
   float fT=(fL*.9+fK*fL)*smoothstep(.30,.62,fN(fRuhe*2.3+9.)+fRiss*.25);
   totalEmissiveRadiance+=vec3(1.,.17,.035)*fT*fRiss*(1.15+.45*sin(fZeitA*2.6));
  }
  if(fAsche>0.){ // Zerfall (V. 0.9.73): Der Leib verkohlt, reißt fein auf und blättert von den Füßen her in dünnen Schuppen ab. Glut nur als haarfeiner Saum
   float fL0=clamp(dot(fRuhe,fSpanne.xyz)+fSpanne.w,0.,1.),fF=fN(fRuhe*19.),fS2=fN(fRuhe*vec3(58.,34.,58.)),fZ=fL0*.66+smoothstep(.2,.8,fN(fRuhe*4.2))*.15+smoothstep(.2,.8,fF)*.11+fS2*.08,fM=fAsche*1.10-.09;if(fZ<fM)discard;
   float fV=smoothstep(0.,.20,fAsche),fNah=1.-smoothstep(fM,fM+.20,fZ),fRand=1.-smoothstep(fM,fM+.013,fZ),fRi=smoothstep(.034,.006,abs(fN(fRuhe*13.+3.)-.5))*smoothstep(.35,.65,fF);
   vec3 fKo=mix(vec3(.012,.010,.010),vec3(.085,.078,.074),smoothstep(.46,.72,fS2*.6+fF*.4)*(.35+.65*fNah));diffuseColor.rgb=mix(diffuseColor.rgb,fKo,fV);roughnessFactor=mix(roughnessFactor,1.,fV);
   totalEmissiveRadiance=totalEmissiveRadiance*(1.-fV)+(vec3(.95,.17,.018)*fRand*(.35+.65*fS2)+vec3(.55,.055,.006)*fRi*(.25+.75*fNah)*(.6+.4*sin(fZeitA*5.+fF*30.)))*smoothstep(0.,.08,fAsche)*(1.-smoothstep(.72,1.,fAsche)*.6);
  }
  if(fWx>660.){ // Aschefelder: kühles Kantenlicht vom Himmel, damit sich jede Figur vom dunklen Boden abhebt
   float fK=1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),fO=.35+.65*clamp(normalize(normal).y*.6+.5,0.,1.);
   totalEmissiveRadiance+=(vec3(.40,.49,.60)*pow(fK,2.4)*fO*.15+diffuseColor.rgb*vec3(.165,.18,.20)*(.45+.55*fO))*fKante*(1.-smoothstep(0.,.3,fAsche));
  }
 }`;
 // Manche Modelle bringen Bilder ohne Glättung mit: aus der Nähe Pixelklötze, aus der Ferne graues Flimmern (V. 0.9.64)
 const glatt=m=>{if(/palette/i.test(m?.name||''))return;for(const n of ['map','normalMap','roughnessMap','metalnessMap','aoMap','emissiveMap','specularColorMap','specularIntensityMap']){const t=m?.[n];if(t&&!t.isDataTexture&&t.magFilter===1003){t.magFilter=1006;t.minFilter=1008;t.generateMipmaps=true;t.anisotropy=4;if(t.image?.width&&t.image.complete!==false)t.needsUpdate=true;}}};
 function material(m,mass,alt,grau=0){
  glatt(m);
  if(!m?.isMeshStandardMaterial||fertig.has(m)||m.userData.fremd||m.userData.eigen82)return;fertig.add(m);
  m.fAsche={value:0};m.fRiss={value:0};m.fAlt={value:alt};m.fGrau={value:grau};m.fMass={value:mass};m.fKante={value:.55};m.fSpanne={value:new T.Vector4(0,.5,0,0)};
  const vor=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(s,r){vor.call(this,s,r);for(const k of ['fAsche','fRiss','fAlt','fGrau','fMass','fKante','fSpanne'])s.uniforms[k]=this[k];s.uniforms.fZeitA=zeit;s.uniforms.fUeberall=ueberall;
   s.vertexShader='varying vec3 fRuhe;varying float fWx;uniform float fMass;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\n fRuhe=position*fMass;fWx=(modelMatrix*vec4(transformed,1.)).x;');
   s.fragmentShader=KOPF+s.fragmentShader.replace('#include <emissivemap_fragment>',()=>TEIL).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n if(fAsche>0.){float fO=1.-.92*smoothstep(0.,.2,fAsche);material.specularColor*=fO;material.specularF90*=fO;}');};
  m.customProgramCacheKey=function(){return key.call(this)+'-totenwacht';};m.needsUpdate=true;
 }
 const maximum=g=>{if(!g.boundingBox)g.computeBoundingBox();const s=g.boundingBox.getSize(new T.Vector3());return 1/Math.max(1e-6,s.x,s.y,s.z);};
 function ergaenzen(wurzel,alt=.8,grau=0){wurzel.traverse(o=>{if(o.isMesh)for(const m of liste(o.material))material(m,maximum(o.geometry)*1.9,alt,grau);});}
 // Gegnermodell direkt nach dem Laden
 function modell(k,a,eigen=false){if(eigen){ergaenzen(a.scene,.5,.0);return;}if(k==='runner')a.scene.traverse(o=>{if(o.isMesh)for(const m of liste(o.material))m?.color?.multiply(new T.Color(.52,.47,.42));});ergaenzen(a.scene,k==='boss'?.7:.85,k==='elite'?.82:k==='runner'?.4:.12);}
 const west=g=>g.position.x<14||kapitel2();
 function neu(g,u){
  if(!west(g))return;ergaenzen(u.wrap,.7);
  u.wrap.traverse(o=>{if(o.isMesh)o.geometry=schlankeGeometrie(T,o.geometry);});
 }

 // Held und Oren: Staub und stumpfe Stellen, weniger Dreiecke bei gleicher Form
 function helden(...wurzeln){for(const w of wurzeln){ergaenzen(w,w===wurzeln[0]?.45:.8);w.traverse(o=>{if(o.isMesh&&o.isSkinnedMesh)o.geometry=schlankeGeometrie(T,o.geometry);});if(w!==wurzeln[0])einStueck(w);}}
 // Teile mit gleichem Skelett und gleicher Textur werden eine Figur aus einem Stück
 function einStueck(w){const l=[];w.traverse(o=>{if(o.isSkinnedMesh&&o.visible&&o.material&&!Array.isArray(o.material))l.push(o);});const a=l[0];if(!a)return;
  const gleich=l.filter(o=>o.material.map===a.material.map&&o.parent===a.parent&&o.skeleton.bones.length===a.skeleton.bones.length&&o.skeleton.bones.every((b,i)=>b===a.skeleton.bones[i])&&o.bindMatrix.equals(a.bindMatrix)&&o.matrix.equals(a.matrix));if(gleich.length<2)return;
  const namen={position:3,normal:3,uv:2,skinIndex:4,skinWeight:4},aus={},index=[];let start=0;for(const n in namen)aus[n]=[];
  for(const o of gleich){const g=o.geometry,z=g.attributes.position.count;for(const n in namen){const q=g.attributes[n];for(let i=0;i<z;i++)for(let k=0;k<namen[n];k++)aus[n].push(q.getComponent(i,k));}const ix=g.index;for(let i=0;i<(ix?ix.count:z);i++)index.push(start+(ix?ix.getX(i):i));start+=z;o.visible=false;}
  const g=new T.BufferGeometry();for(const n in namen)g.setAttribute(n,n==='skinIndex'?new T.Uint16BufferAttribute(aus[n],4):new T.Float32BufferAttribute(aus[n],namen[n]));g.setIndex(index);
  const m=new T.SkinnedMesh(g,a.material);m.name='Oren aus einem Stück';m.bindMode=a.bindMode;m.position.copy(a.position);m.quaternion.copy(a.quaternion);m.scale.copy(a.scale);m.castShadow=a.castShadow;m.receiveShadow=a.receiveShadow;m.frustumCulled=a.frustumCulled;a.parent.add(m);m.bind(a.skeleton,a.bindMatrix);}

 // ---- Aschewolke: ein Punktobjekt für alle ----
 const N=ASCHE.teilchen,pos=new Float32Array(N*3),farbe=new Float32Array(N*3),v=Array.from({length:N},()=>({t:0,x:0,y:0,z:0}));let naechster=0,lebend=0;pos.fill(-999);
 const art=new Float32Array(N*3),pg=new T.BufferGeometry();pg.setAttribute('position',new T.BufferAttribute(pos,3));pg.setAttribute('farbe',new T.BufferAttribute(farbe,3));pg.setAttribute('art',new T.BufferAttribute(art,3));
 // art: Größe, Drehung, Deckkraft. Jede Flocke ist eine taumelnde Schuppe mit unregelmäßigem Rand
 const wolke=new T.Points(pg,new T.ShaderMaterial({name:'Ascheschuppen',transparent:true,depthWrite:false,uniforms:{hoehe:{value:700}},vertexShader:`attribute vec3 farbe,art;varying vec3 vF;varying vec2 vA;uniform float hoehe;void main(){vF=farbe;vA=art.yz;vec4 mv=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;gl_PointSize=min(64.,art.x*projectionMatrix[1][1]*.5*hoehe/max(.1,-mv.z));}`,
  fragmentShader:`varying vec3 vF;varying vec2 vA;void main(){vec2 p=gl_PointCoord*2.-1.;float c=cos(vA.x),s=sin(vA.x);if(vA.y>0.){p=vec2(c*p.x-s*p.y,s*p.x+c*p.y);p.y/=.16+.60*abs(cos(vA.x*1.7));}float r=length(p);if(vA.y<0.){float a=(1.-r)*(1.-r)*-vA.y;if(r>1.||a<.004)discard;gl_FragColor=vec4(vF,a);return;}r=max(abs(p.x+.35*p.y),abs(p.y-.2*p.x*p.x)*1.15)+.14*sin(p.x*9.+vA.x*.1)+.1*sin(p.y*13.+vA.x*.2);float a=smoothstep(.80,.50,r)*vA.y;if(a<.02)discard;gl_FragColor=vec4(vF*(.7+.45*p.x*p.x),a);}`}));wolke.frustumCulled=false;wolke.name='Totenwacht-Asche';scene.add(wolke);wolke.onBeforeRender=k=>{wolke.material.uniforms.hoehe.value=k.domElement.height;};
 function flocke(x,y,z,glut=false,weit=1,zug=1){const i=naechster=(naechster+1)%N,q=v[i];pos[i*3]=x;pos[i*3+1]=y;pos[i*3+2]=z;q.t=q.d=1.3+Math.random()*1.7;q.x=(Math.random()-.35)*.6*weit;q.y=.15+Math.random()*.65;q.z=(Math.random()-.5)*.45*weit;q.g=glut;q.h=!glut&&Math.random()<.24;q.s=q.h?.55+.6*Math.random():(.026+.060*Math.random()**2.2)*(glut?.75:1);q.w=Math.random()*40;q.dr=(Math.random()-.5)*9;q.zug=zug;}
 function wolkeTick(dt){
  lebend=0;for(let i=0;i<N;i++){const q=v[i];if(q.t<=0)continue;q.t-=dt;if(q.t<=0){pos[i*3+1]=-999;continue;}lebend++;const a=q.t/q.d,u=(1-a)*q.zug;q.w+=q.dr*dt;
   pos[i*3]+=(q.x+.25+1.5*u+.35*Math.sin(q.w*.8))*dt;pos[i*3+1]+=(q.y*(.35+a*.65)+.22*Math.cos(q.w*.9))*dt;pos[i*3+2]+=(q.z-.45*u+.3*Math.cos(q.w*.7))*dt;const h=.016+.040*((i*.618)%1);if(q.h)farbe.set([.040,.035,.032],i*3);else if(q.g&&a>.2){const g=(a-.2)/.8;farbe.set([.03+1.1*g,.02+.24*g*g,.012+.02*g],i*3);}else farbe.set([h*1.05,h,h*.98],i*3);
   art[i*3]=q.h?q.s*(1+1.6*(1-a)):q.s;art[i*3+1]=q.w;art[i*3+2]=Math.min(1,(1-a)*9)*Math.min(1,a*2.6)*(q.h?-.50*a:.95);}
  wolke.visible=lebend>0;if(lebend)for(const n in pg.attributes)pg.attributes[n].needsUpdate=true;
 }

 // ---- Tod: eigene Materialkopien, damit nur dieser Gegner zerfällt ----
 const tote=new Set();
 function tod(u){
  if(!west(u.wrap))return;const eigene=[];const alle=new T.Box3();let haut=null;u.wrap.traverse(o=>{if(o.isSkinnedMesh){if(!o.geometry.boundingBox)o.geometry.computeBoundingBox();alle.union(o.geometry.boundingBox);haut??=o;}});
  // Der Zerfall läuft einmal der Länge nach durch den Leib: beim Menschen von den Füßen zum Kopf, beim Tier vom Schweif zum Kopf
  const achse=b=>{const g=b.getSize(new T.Vector3()),l=Math.max(g.x,g.y,g.z);return g.z>g.y*1.05&&g.z>g.x*1.5?'z':g.y>l*.6?'y':g.z>=g.x?'z':'x';},spanne=(o,m)=>{const b=o.isSkinnedMesh?alle:(o.geometry.boundingBox||(o.geometry.computeBoundingBox(),o.geometry.boundingBox)),k=achse(b),g=Math.max(1e-6,b.max[k]-b.min[k]),q=new T.Vector4(0,0,0,-b.min[k]/g);q[k]=1/(g*m);return q;};
  u.wrap.traverse(o=>{if(!o.isMesh)return;const neu=liste(o.material).map(m=>{if(!m?.fAsche)return m;const c=m.clone();c.userData.fremd=true;c.onBeforeCompile=m.onBeforeCompile;c.customProgramCacheKey=m.customProgramCacheKey;for(const k of ['fRiss','fAlt','fGrau','fMass','fKante'])c[k]={value:m[k].value};c.fAsche={value:0};c.fSpanne={value:spanne(o,c.fMass.value)};eigene.push(c);return c;});
   o.material=Array.isArray(o.material)?neu:neu[0];o.userData.own801=true;});
  const kn=[];u.wrap.traverse(o=>{if(o.isBone&&!/ende?$|^root$|^wurzel$/i.test(o.name))kn.push(o);});if(haut){const k=achse(alle),g=Math.max(1e-6,alle.max[k]-alle.min[k]),zu=haut.bindMatrix.clone().invert(),m=new T.Matrix4(),S=haut.skeleton;for(const o of kn){const i=S.bones.indexOf(o);o.userData.f82=i<0?.5:(new T.Vector3().setFromMatrixPosition(m.copy(S.boneInverses[i]).invert().premultiply(zu))[k]-alle.min[k])/g;}}u.zerfall={kn,m:eigene,gesamt:u.left,boss:u.key==='boss',dreh:null};tote.add(u);
 }
 const q0=new T.Quaternion(),oben=new T.Vector3(0,1,0);
 function toteTick(dt){
  for(const u of tote){if(!u.wrap.parent){tote.delete(u);continue;}const z=u.zerfall,o=u.wrap.position,dauer=z.boss?1.9:ASCHE.zerfall,a=Math.max(0,Math.min(1,1-(u.left-.12)/dauer));
   if(z.boss){ // Garran kniet und wendet sich den drei Gräbern zu
    const w=Math.atan2(GRAEBER[0]-o.x,GRAEBER[1]-o.z);q0.setFromAxisAngle(oben,w);u.wrap.quaternion.slerp(q0,1-Math.exp(-dt*2.6));}
   for(const m of z.m)m.fAsche.value=a;
   if(a>.60&&!z.ohne){z.ohne=true;u.wrap.traverse(o=>{if(o.isMesh){o.castShadow=false;o.userData.ohneSchatten82=true;}});} // wer zu Asche wird, wirft keinen Schatten mehr
   if(a>.02&&a<.97){z.rest=(z.rest||0)+dt*(z.boss?260:210)*Math.min(1,a*5);while(z.rest>1){z.rest--;const r=z.boss?.75:.42,nah=z.kn.filter(k=>Math.abs((k.userData.f82??.5)-a*1.05)<.17),l=nah.length?nah:z.kn,k=l[Math.floor(Math.random()*l.length)];if(k){const e=k.matrixWorld.elements;flocke(e[12]+(Math.random()-.5)*.32,Math.max(o.y+.04,e[13]+(Math.random()-.5)*.28),e[14]+(Math.random()-.5)*.32,Math.random()<.34);}else flocke(o.x+(Math.random()-.5)*r*1.6,o.y+Math.random()*(z.boss?1.9:.95),o.z+(Math.random()-.5)*r*1.6,Math.random()<.3);}}
  }
 }

 // ---- Angekündigte Hiebe: Fächer am Boden zeigt Richtung, Reichweite und Zeit ----
 const faecher=[],WINKEL=2.2,flaeche=new T.CircleGeometry(1,20,Math.PI/2-WINKEL/2,WINKEL);flaeche.rotateX(-Math.PI/2);flaeche.rotateY(Math.PI);
 const rand=new T.RingGeometry(.955,1,24,1,Math.PI/2-WINKEL/2,WINKEL);rand.rotateX(-Math.PI/2);rand.rotateY(Math.PI);
 // Fläche und Rand in einem Netz: Die Deckkraft steckt in der vierten Farbe, das spart je Hieb einen Zeichenaufruf
 const feld=new T.BufferGeometry();{const p=[],c=[];for(const [g,k] of [[flaeche,.25],[rand,1]]){const n=g.toNonIndexed().attributes.position;p.push(...n.array);for(let i=0;i<n.count;i++)c.push(1,1,1,k);}feld.setAttribute('position',new T.Float32BufferAttribute(p,3));feld.setAttribute('color',new T.Float32BufferAttribute(c,4));}
 for(let i=0;i<4;i++){const g=new T.Group(),mk=(o,v=false)=>new T.MeshBasicMaterial({color:0x6e1a12,vertexColors:v,transparent:true,opacity:o,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4});
  g.add(new T.Mesh(feld,mk(.55,true)),new T.Mesh(flaeche,mk(.3)));g.visible=false;g.name='Totenwacht-Hieb';scene.add(g);faecher.push(g);}
 function hiebe(gegner){
  if(warnung){for(const e of gegner){const s=e.wruf82;if(!s&&!e.wind)continue;const an=e.wind&&e.life>0&&!e.role760&&!e.ilar79&&(!e.chapter750||kapitel2())&&west(e.g);if(!an){e.hieb82=0;if(s){warnung.weg(s,s.v>.88&&e.life>0);e.wruf82=null;}continue;}
    if(!s||e.clock>(e.hiebT82||0)+.05){if(s)warnung.weg(s);e.hieb82=Math.max(.2,e.clock);e.wruf82=warnung.neu({an:e.g,r:e.reach750||e.reichweite82||2.1,halb:WINKEL/2,wie:warnung.wieVon(e.elite?'wache':/hunger|Knochen/i.test(e.name750||e.name||'')?'namenlos':'ruhelos')});}
    e.hiebT82=e.clock;if(e.wruf82)e.wruf82.v=1-e.clock/e.hieb82;}return;}
  let n=0;for(const e of gegner){if(n>=4||!e.wind||e.life<=0||e.role760||e.ilar79||e.chapter750&&!kapitel2()||!west(e.g)){if(!e.wind)e.hieb82=0;continue;}
   e.hieb82||=Math.max(.2,e.clock);const f=faecher[n++],a=Math.max(0,Math.min(1,1-e.clock/e.hieb82));f.visible=true;f.position.set(e.g.position.x,e.g.position.y+.05,e.g.position.z);f.rotation.y=e.g.rotation.y;f.scale.setScalar(e.reach750||e.reichweite82||2.1);
   f.children[1].scale.setScalar(.15+.85*a);f.children[1].material.opacity=.08+.22*a;f.children[0].material.opacity=.22+.38*a;}
  for(;n<4;n++)faecher[n].visible=false;
 }

 // ---- Garran ----
 let garranU=null,riss=0,trift=0;
 function garran(u,zustand,phase2,dt,o){
  if(u!==garranU){garranU?.wrap?.traverse(o=>{if(o.isMesh)for(const m of liste(o.material))if(m?.fRiss)m.fRiss.value=0;});garranU=u;riss=0;}
  if(!u)return;const ziel=phase2?1:0;riss+=(ziel-riss)*(1-Math.exp(-dt*1.5));
  if(Math.abs(riss-(u.riss82??-1))>.004){u.riss82=riss;u.wrap.traverse(q=>{if(q.isMesh)for(const m of liste(q.material))if(m?.fRiss)m.fRiss.value=riss;});}
  if(phase2&&u.wrap.visible){trift+=dt*7;while(trift>1){trift--;flocke(o.x+(Math.random()-.5)*.9,.5+Math.random()*2,o.z+(Math.random()-.5)*.7,Math.random()<.45,.6);}}
 }
 // Solange Garran wartet, kniet er vor den Gräbern. true = die übliche Pose entfällt.
 function pose(u,zustand,spielen,dt){
  if(u.key!=='boss'||!u.clips.has('Death'))return false;
  if(zustand==='dormant'){spielen(u,'Death',.05);u.auf82=false;return true;}
  if(zustand==='awakening'){
   if(!u.auf82){u.auf82=true;if(u.name==='Death'&&u.action){u.action.paused=false;u.action.time=u.action.getClip().duration;u.action.setEffectiveTimeScale(-u.action.getClip().duration/1.35);u.steht82=1.35;}else u.steht82=0;}
   u.steht82-=dt;if(u.steht82>0)return true;}
  return false;
 }
 function zerbersten(o){for(let i=0;i<70;i++)flocke(o.x+(Math.random()-.5)*1.1,.4+Math.random()*2.1,o.z+(Math.random()-.5)*1,Math.random()<.5,2.4);}
 let aufbau=true;
 // ---- Staubwelle am Boden statt einer flachen Scheibe ----
 const sc=document.createElement('canvas');sc.width=sc.height=128;{const c=sc.getContext('2d'),g=c.createRadialGradient(64,64,18,64,64,63);g.addColorStop(0,'rgba(255,255,255,0)');g.addColorStop(.62,'rgba(255,255,255,.28)');g.addColorStop(.86,'rgba(255,255,255,.85)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);c.globalCompositeOperation='destination-out';for(let i=0;i<150;i++){const w=i*2.399,r=30+i*7%34;c.globalAlpha=.10+i%5*.05;c.beginPath();c.arc(64+Math.cos(w)*r,64+Math.sin(w)*r,2+i%6,0,7);c.fill();}}
 const st=new T.CanvasTexture(sc),sg=new T.PlaneGeometry(2,2);sg.rotateX(-Math.PI/2);const wellen=Array.from({length:4},()=>{const m=new T.Mesh(sg,new T.MeshBasicMaterial({map:st,color:0x8b8780,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-3}));m.visible=false;m.name='Totenwacht-Staub';m.userData.t=1;scene.add(m);return m;});let wi=0;const dreck=new T.Color(0x4a453f);
 function staub(o,farbe,r){const m=wellen[wi=(wi+1)%4];m.position.set(o.x,(o.y||0)+.07,o.z);m.rotation.y=Math.random()*6.283;m.material.color.setHex(farbe).lerp(dreck,.7);m.userData.t=0;m.userData.r=r;m.visible=true;}
 function staubTick(dt){for(const m of wellen)if(m.visible){const a=m.userData.t+=dt/.55;if(a>=1){m.visible=false;continue;}m.scale.setScalar(m.userData.r*(.45+.6*(1-(1-a)**3)));m.material.opacity=.55*(1-a)**1.4;}}

 function tick(dt,{gegner}){zeit.value=performance.now()*.001%600;ueberall.value=kapitel2()?1:0;staubTick(dt);toteTick(dt);hiebe(gegner);wolkeTick(dt);}
 return {modell,neu,helden,staub,tod,tick,garran,pose,zerbersten,ergaenzen,stoff82:(m,g,alt=.35)=>material(m,g?maximum(g)*1.9:1,alt),flocke,graeber:GRAEBER,wolke,faecher,get tote(){return tote.size}};
}
