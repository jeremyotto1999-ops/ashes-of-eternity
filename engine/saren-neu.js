// Saren, neues Aussehen: Figur, Aderstab, Mantel als Federkette, Aderleuchten, Blutfäden.
// Benutzung: const s=await sarenBauen(T,laden,clips); s.spiele('Idle_Loop'); je Bild s.schritt(dt,{magie:0..1})
import {feldKante} from './feld-kante.js';
export const SAREN_DATEIEN=['assets/figuren/saren.glb','assets/figuren/aderstab.glb'];
const KETTEN=8,GLIEDER=3;
export async function sarenBauen(T,laden,clips,klon){
 const [koerper,stabDatei]=await Promise.all(SAREN_DATEIEN.map(f=>laden(f)));
 const modell=klon?klon(koerper.scene):koerper.scene,stab=stabDatei.scene.clone(true);
 const gruppe=new T.Group();gruppe.name='Saren';gruppe.add(modell);
 let koerperNetz,handNetz;modell.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;if(/Haende/.test(o.material.name))handNetz=o;else koerperNetz=o;}});
 for(const n of [koerperNetz,handNetz])n.material.userData.eigen82=true;
 // Jede Figur bekommt eigene Stoffe, damit das Leuchten nicht auf andere übergreift.
 for(const n of [koerperNetz,handNetz]){n.material=n.material.clone();n.material.envMapIntensity=.6;}
 koerperNetz.material.side=T.DoubleSide;
 // Rotvesper: Der dunkle Stoff wird von oben nach unten zu altem, fahlem Leinen mit Asche, schmutzigem Saum und laufendem Blut.
 // Ein Wert steuert alles (0 = Grundform), damit bei der Verwandlung kein neuer Shader entsteht.
 const fahl={value:0},fahlUhr={value:0};{const g=koerperNetz.geometry;g.computeBoundingBox();const unten=g.boundingBox.min.y,hoch=g.boundingBox.max.y-unten;
  koerperNetz.material.onBeforeCompile=s=>{s.uniforms.fahl82=fahl;s.uniforms.fahlUhr=fahlUhr;
   s.vertexShader=`varying vec3 vFahl;\n`+s.vertexShader.replace(`#include <begin_vertex>`,`#include <begin_vertex>\nvFahl=(position-vec3(0.,${unten.toFixed(5)},0.))/${hoch.toFixed(5)};`);
   s.fragmentShader=`varying vec3 vFahl;uniform float fahl82,fahlUhr;
   float fh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float fn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(fh(i),fh(i+vec3(1.,0.,0.)),f.x),mix(fh(i+vec3(0.,1.,0.)),fh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(fh(i+vec3(0.,0.,1.)),fh(i+vec3(1.,0.,1.)),f.x),mix(fh(i+vec3(0.,1.,1.)),fh(i+vec3(1.)),f.x),f.y),f.z);}
   float fw(vec3 p){return fn(p)*.55+fn(p*2.3+5.)*.29+fn(p*5.1-3.)*.16;}\n`+s.fragmentShader.replace(`#include <color_fragment>`,`#include <color_fragment>
   float nass82=0.;
   if(fahl82>.001){vec3 f=diffuseColor.rgb;float hell=dot(f,vec3(.30,.55,.15)),gross=max(f.r,max(f.g,f.b)),satt=(gross-min(f.r,min(f.g,f.b)))/max(gross,.002);
    float grob=fw(vFahl*vec3(9.,7.,9.)),fein=fw(vFahl*vec3(46.,40.,46.)),h=vFahl.y+(grob-.5)*.10;
    // Front läuft bei der Verwandlung von den Schultern zum Saum
    float an=smoothstep(0.,.12,fahl82*1.22-(1.-h)-.02);
    // Nur grauer Stoff: Haut und Haar sind heller, Rot bleibt Blut
    float stoff=(1.-smoothstep(.34,.60,satt*mix(smoothstep(.022,.060,gross),step(.012,gross),smoothstep(.50,.53,vFahl.y))))*(1.-smoothstep(.13,.22,hell));
    float falten=mix(.30,1.,smoothstep(.003,.055,hell)),faden=.90+.10*sin(vFahl.y*900.)*sin((vFahl.x+vFahl.z)*900.);
    vec3 leinen=mix(vec3(.105,.092,.076),vec3(.60,.55,.475),falten)*(.70+.42*grob)*(.86+.24*fein)*faden;
    // Asche in Flecken, Schmutz am Saum und an den Ärmeln
    leinen=mix(leinen,vec3(.15,.145,.14),smoothstep(.52,.74,fw(vFahl*vec3(17.,11.,17.)+9.))*.62);
    float saum=1.-smoothstep(.13,.33,vFahl.y+(grob-.5)*.26);leinen=mix(leinen,vec3(.052,.040,.030),min(1.,saum*(.72+.45*fein)));
    // Blut: alte Flecken und Bahnen, die langsam nach unten laufen
    float bahn=fn(vec3(vFahl.x*34.,vFahl.y*3.2+fahlUhr*.05,vFahl.z*34.)),ab=fn(vec3(vFahl.x*13.,1.5,vFahl.z*13.)),fleck=fw(vFahl*vec3(8.,6.,8.)+21.);
    float lauf=smoothstep(.56,.70,bahn)*smoothstep(.36,.58,ab)*smoothstep(.10,.30,vFahl.y),alt=smoothstep(.54,.64,fleck),blut=clamp(max(lauf,alt*.9),0.,1.);
    vec3 rot=mix(vec3(.15,.012,.010),vec3(.32,.012,.010),lauf*(.4+.6*fein));leinen=mix(leinen,rot*(.6+.6*falten),blut*.94);nass82=max(lauf,alt*.45)*stoff*an;
    // Vor der Front saugt sich der Stoff mit Blut voll
    float rand=smoothstep(0.,.05,fahl82*1.22-(1.-h)+.07)*(1.-an)*step(fahl82,.985);
    diffuseColor.rgb=mix(diffuseColor.rgb,leinen,stoff*an);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.20,.008,.008),rand*stoff);nass82=max(nass82,rand*stoff);}`)
   .replace(`#include <roughnessmap_fragment>`,`#include <roughnessmap_fragment>\nroughnessFactor=mix(roughnessFactor,mix(.94,.30,nass82),step(.001,fahl82)*smoothstep(0.,.3,fahl82));`);};
  koerperNetz.material.customProgramCacheKey=()=>`saren-fahl82`;}
 const stabStoffe=[];stab.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();stabStoffe.push(o.material);}});
 // Blutschritt (engine/ausweichen.js): Körper, Hände und Stab lösen sich gemeinsam auf. 0 = ganz, 1 = fort.
 const fliess={value:0},fliessR={value:new T.Vector3(1,0,0)},fliessO={value:new T.Vector3()};
 for(const s of new Set([koerperNetz.material,handNetz.material,...stabStoffe])){const vor=s.onBeforeCompile,key=s.customProgramCacheKey();
  s.onBeforeCompile=function(p,r){vor.call(this,p,r);p.uniforms.fliess82=fliess;p.uniforms.fliessR82=fliessR;p.uniforms.fliessO82=fliessO;
   const N=`float flh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
   float fln(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(flh(i),flh(i+vec3(1.,0.,0.)),f.x),mix(flh(i+vec3(0.,1.,0.)),flh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(flh(i+vec3(0.,0.,1.)),flh(i+vec3(1.,0.,1.)),f.x),mix(flh(i+vec3(0.,1.,1.)),flh(i+vec3(1.)),f.x),f.y),f.z);}\n`;
   p.vertexShader='uniform float fliess82;uniform vec3 fliessR82,fliessO82;varying vec3 vFliess;\n'+N+p.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vFliess=vec3(0.);if(fliess82>.001){vec3 fw=(modelMatrix*vec4(transformed,1.)).xyz-fliessO82;vFliess=fw;float fk=fln(fw*5.+3.);
    // Die Gestalt wird gegen die Laufrichtung zu Strähnen gezogen und sackt etwas ab
    vec3 fz=-fliessR82*fliess82*fliess82*(.10+.75*fk*fk);fz.y-=fliess82*fliess82*.22*fk*clamp(fw.y,0.,1.6);
    mvPosition.xyz+=(viewMatrix*vec4(fz,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}`);
   p.fragmentShader='uniform float fliess82;varying vec3 vFliess;\n'+N.replaceAll('flh','fmh').replaceAll('fln','fmn')+p.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float fliessRand=0.;if(fliess82>.001){vec3 fp=vFliess*vec3(1.,.42,1.);float fq=fmn(fp*9.)*.55+fmn(fp*27.+4.)*.45,fr=smoothstep(.12,.88,fq)-fliess82*1.04;if(fr<0.)discard;
    fliessRand=clamp(max(1.-smoothstep(0.,.30,fr),fliess82*1.5),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.002,.004),fliessRand);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.020,.0008,.0012),fliessRand);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   roughnessFactor=mix(roughnessFactor,.62,fliessRand);`);};
  s.customProgramCacheKey=()=>key+'-fliess';feldKante(s,1.25);}
 function fliessen(f,richtung){
  if(richtung)fliessR.value.copy(richtung);fliess.value=f;gruppe.getWorldPosition(fliessO.value);
  gruppe.visible=f<.985;faeden.visible=f<.2;if(f>.2)band.visible=false;
 }
 const knochen=n=>modell.getObjectByName(n),handR=knochen('hand_r'),handL=knochen('hand_l'),becken=knochen('pelvis');
 const griff=new T.Group();griff.name='Grip770';griff.position.set(-.012,.085,.028);griff.rotation.set(Math.PI/2,0,0);griff.add(stab);handR.add(griff);
 const mixer=new T.AnimationMixer(modell);let aktion=null,schluessel='';
 const spiele=(name,blende=.2)=>{if(name===schluessel)return aktion;const c=clips.find(k=>k.name===name);if(!c)return aktion;const neu=mixer.clipAction(c).reset();neu.play();if(aktion)neu.crossFadeFrom(aktion,blende,false);aktion=neu;schluessel=name;return neu;};
 // ---------- Mantel ----------
 modell.updateMatrixWorld(true);
 const v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),m=new T.Matrix4(),ketten=[];
 const beckenInv=new T.Matrix4().copy(becken.matrixWorld).invert(),beckenQ=becken.getWorldQuaternion(new T.Quaternion());
 for(let k=0;k<KETTEN;k++){
  const g=[...Array(GLIEDER)].map((_,l)=>knochen(`rock_${k}_${l}`)),p=g.map(b=>b.getWorldPosition(new T.Vector3()));
  const ende=p[2].clone().add(p[2].clone().sub(p[1]).setY(0).multiplyScalar(.8)).setY(p[2].y-.27);p.push(ende);
  ketten.push({g,ruheB:p.map(a=>a.clone().applyMatrix4(beckenInv)),laenge:[0,1,2].map(i=>p[i+1].distanceTo(p[i])),richtung:[0,1,2].map(i=>p[i+1].clone().sub(p[i]).normalize()),ruheQ:g.map(b=>b.quaternion.clone()),jetzt:p.map(a=>a.clone()),alt:p.map(a=>a.clone())});
 }
 ketten.forEach((c,k)=>{const d=ketten[(k+1)%KETTEN];c.ring=c.jetzt.map((p,i)=>p.distanceTo(d.jetzt[i]));});
 const beine=['l','r'].map(s=>[knochen('thigh_'+s),knochen('calf_'+s),knochen('foot_'+s)]),beinPunkte=beine.map(()=>[new T.Vector3(),new T.Vector3(),new T.Vector3()]);
 const anker=new T.Vector3(),mitte=new T.Vector3(),figurQ=new T.Quaternion(),beckenJetzt=new T.Quaternion(),kipp=new T.Quaternion();let rest=0,frisch=true;
 const schubKapsel=(p,a,b,r)=>{w.subVectors(b,a);const l=w.lengthSq(),t=Math.max(0,Math.min(1,v.subVectors(p,a).dot(w)/l));v.copy(a).addScaledVector(w,t);const dx=p.x-v.x,dy=p.y-v.y,dz=p.z-v.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<r&&d>1e-5){const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;}};
 let senk=0;const ruhe=[new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()],fuss=new T.Vector3();
 function mantel(dt,wind=0){
  modell.updateWorldMatrix(true,true);const mass=gruppe.getWorldScale(v).x*modell.scale.x,grund=gruppe.getWorldPosition(fuss).y+senk+.02*mass;
  beine.forEach((b,i)=>b.forEach((k,j)=>k.getWorldPosition(beinPunkte[i][j])));
  // Ruhelage folgt dem Becken nur in Drehung um die Hochachse und zu einem Drittel in der Neigung
  modell.getWorldQuaternion(figurQ);becken.getWorldQuaternion(beckenJetzt);q.copy(figurQ).multiply(beckenQ);kipp.copy(q).slerp(beckenJetzt,.55);becken.getWorldPosition(anker);
  if(frisch||dt>.12){rest=0;}
  rest=Math.min(rest+dt,.05);const h=1/60;const zeit=performance.now()*.001;let runden=0;while(rest>=h*.999&&runden<3){rest-=h;runden++;}
  if(frisch)runden=1;
  for(let r=0;r<Math.max(1,runden);r++){for(let k=0;k<KETTEN;k++){const c=ketten[k];
   for(let i=0;i<4;i++){ruhe[i].copy(c.ruheB[i]).multiplyScalar(mass);ruhe[i].applyQuaternion(i?kipp:beckenJetzt).add(anker);}
   if(frisch||c.jetzt[3].distanceToSquared(ruhe[3])>2.2)for(let i=0;i<4;i++){c.jetzt[i].copy(ruhe[i]);c.alt[i].copy(ruhe[i]);}
   c.jetzt[0].copy(ruhe[0]);
   if(r<runden){
    for(let i=1;i<4;i++){const p=c.jetzt[i],a=c.alt[i],zug=[0,.16,.075,.045][i];v.copy(p);p.x+=(p.x-a.x)*.90;p.y+=(p.y-a.y)*.90-9.8*h*h*.5*mass;p.z+=(p.z-a.z)*.90;a.copy(v);
     p.lerp(ruhe[i],zug);const b=Math.sin(zeit*1.7+k*1.3+i*.6)*.00028*(1+wind*3)*i*mass;p.x+=b;p.z+=b*.6;
     for(const bp of beinPunkte){schubKapsel(p,bp[0],bp[1],.165*mass);schubKapsel(p,bp[1],bp[2],.12*mass);}
     if(p.y<grund)p.y=grund;}
    for(let n=0;n<2;n++)for(let i=0;i<3;i++){const l=c.laenge[i]*mass;v.subVectors(c.jetzt[i+1],c.jetzt[i]);const d=v.length()||1e-5;c.jetzt[i+1].addScaledVector(v,(l-d)/d);}
   }
  }
   // Stoffbahnen halten zusammen: Nachbarketten ziehen sich gegenseitig mit
   if(runden)for(let k=0;k<KETTEN;k++){const c=ketten[k],d=ketten[(k+1)%KETTEN];for(let i=1;i<4;i++){const l=c.ring[i]*mass*1.12;v.subVectors(d.jetzt[i],c.jetzt[i]);const e=v.length();if(e>l){v.multiplyScalar((e-l)/e*.5);c.jetzt[i].add(v);d.jetzt[i].sub(v);}}}
  }
  for(let k=0;k<KETTEN;k++){const c=ketten[k];
   // Drehungen in die Gelenke schreiben
   for(let i=0;i<3;i++){const b=c.g[i];b.parent.getWorldQuaternion(q2);v.subVectors(c.jetzt[i+1],c.jetzt[i]).normalize();w.copy(c.richtung[i]).applyQuaternion(figurQ);q3.setFromUnitVectors(w,v).multiply(figurQ);b.quaternion.copy(q2.invert().multiply(q3));b.updateWorldMatrix(false,false);}
  }
  frisch=false;
 }
 const a=new T.Vector3(),b=new T.Vector3();
 // Stab beim Stehen und Gehen aufrechter tragen; er gleitet durch die Hand, statt in den Boden zu stechen.
 let lieg=0;const griffRuhe=griff.quaternion.clone(),hoch=new T.Vector3(0,1,0);let auf=0;
 // Im Tod kippt der Stab aus der Hand flach auf den Boden.
 function stabLegen(){
  const f=Math.min(1,Math.max(0,(lieg-.95)/.45)),k=f*f*(3-2*f);griff.quaternion.copy(griffRuhe);stab.position.y=0;if(k<=0)return;
  handR.updateWorldMatrix(true,false);handR.getWorldQuaternion(q);q2.copy(q).multiply(griffRuhe);v.copy(hoch).applyQuaternion(q2);gruppe.getWorldQuaternion(q3);w.set(.55,.02,.84).normalize().applyQuaternion(q3);
  q3.setFromUnitVectors(v,w).multiply(q2);griff.quaternion.copy(q.invert().multiply(q3)).slerp(griffRuhe,1-k);
 }
 function stabHalten(dt,ziel){
  auf+=(ziel-auf)*(1-Math.exp(-dt*9));griff.quaternion.copy(griffRuhe);stab.position.y=0;if(auf<.01)return;
  handR.updateWorldMatrix(true,false);handR.getWorldQuaternion(q);q2.copy(q).multiply(griffRuhe);v.copy(hoch).applyQuaternion(q2);gruppe.getWorldQuaternion(q3);w.set(-.10,1,.16).normalize().applyQuaternion(q3);
  q3.setFromUnitVectors(v,w).multiply(q2);griff.quaternion.copy(q.invert().multiply(q3)).slerp(griffRuhe,1-auf);
  griff.updateWorldMatrix(false,false);const s=gruppe.getWorldScale(a).x*modell.scale.x;a.set(0,-1.05,0).applyMatrix4(griff.matrixWorld);const tief=a.y-gruppe.getWorldPosition(b).y-senk;if(tief<.01)stab.position.y=(.01-tief)/s;
 }
 // ---------- Blutfäden zwischen den Fingern ----------
 const paare=[['index_03_l','thumb_03_l'],['middle_03_l','thumb_03_l'],['index_03_l','middle_03_l'],['ring_03_l','middle_02_l'],['pinky_03_l','ring_03_l'],['ring_03_l','thumb_02_l']].map(p=>p.map(knochen)),TEIL=7,platz=new Float32Array(paare.length*TEIL*2*3),geo=new T.BufferGeometry(),idx=[];
 paare.forEach((_,k)=>{for(let i=0;i<TEIL-1;i++){const a=(k*TEIL+i)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}});geo.setAttribute('position',new T.BufferAttribute(platz,3).setUsage(T.DynamicDrawUsage));geo.setIndex(idx);
 const fadenStoff=new T.MeshBasicMaterial({color:0x7a0d0c,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}),faeden=new T.Mesh(geo,fadenStoff);faeden.name='Blutfaeden';faeden.frustumCulled=false;handL.add(faeden);
 // Die linke Hand steht halb offen, sonst wären die Fäden nicht zu sehen.
 const offen=['index','middle','ring','pinky','thumb'].flatMap((f,i)=>[1,2,3].map(n=>{const b=knochen(`${f}_0${n}_l`);return b&&{b,q:b.quaternion.clone(),k:f==='thumb'?.5:.78-.10*(i%2)};})).filter(Boolean);
 const c=new T.Vector3();let magie=0,uhr=0;
 function fadenSchritt(){
  handL.updateWorldMatrix(true,true);m.copy(handL.matrixWorld).invert();let n=0;const at=faeden.geometry.attributes.position,feld=at.array;const unten=c.set(0,-1,0).transformDirection(m).clone();
  paare.forEach(([x,y],k)=>{a.setFromMatrixPosition(x.matrixWorld).applyMatrix4(m);b.setFromMatrixPosition(y.matrixWorld).applyMatrix4(m);const d=a.distanceTo(b),haeng=(.010+.12*d)*(1-.75*magie),dick=.00085+.0010*magie;
   for(let i=0;i<TEIL;i++){const t=i/(TEIL-1),s=4*t*(1-t);v.lerpVectors(a,b,t).addScaledVector(unten,haeng*s+Math.sin(uhr*(3+k)+t*9)*.0016*magie);const r=dick*(1-.45*s);w.set(k%2?r:0,k%2?0:r,r*.6);feld[n++]=v.x+w.x;feld[n++]=v.y+w.y;feld[n++]=v.z+w.z;feld[n++]=v.x-w.x;feld[n++]=v.y-w.y;feld[n++]=v.z-w.z;}});
  at.needsUpdate=true;
 }
 // ---------- Verwandlung "Die Rotvesper" (Entwurf): dieselbe Figur, Blutbänder kreisen, Adern und Augen brennen ----------
 const BAENDER=5,BT=26,bplatz=new Float32Array(BAENDER*BT*2*3),bg=new T.BufferGeometry(),bi=[];for(let k=0;k<BAENDER;k++)for(let i=0;i<BT-1;i++){const a=(k*BT+i)*2;bi.push(a,a+1,a+2,a+1,a+3,a+2);}bg.setAttribute('position',new T.BufferAttribute(bplatz,3).setUsage(T.DynamicDrawUsage));bg.setIndex(bi);
 const bandStoff=new T.MeshBasicMaterial({color:0x5c0a0a,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false}),band=new T.Mesh(bg,bandStoff);band.name='Rotvesper';band.frustumCulled=false;band.visible=false;gruppe.add(band);let vesper=0,vesperZiel=0;
 const verwandle=an=>{vesperZiel=an?1:0;};let front=0;
 function bandSchritt(dt){vesper+=(vesperZiel-vesper)*(1-Math.exp(-dt*2.6));front+=Math.max(-dt*1.4,Math.min(dt*.72,vesperZiel-front));fahl.value=front;fahlUhr.value+=dt;band.visible=vesper>.01;bandStoff.opacity=.85*vesper;if(!band.visible)return;let n=0;const at=band.geometry.attributes.position,bf=at.array;for(let k=0;k<BAENDER;k++){const w0=uhr*(.9+.13*k)*(k%2?-1:1)+k*1.257,h0=.35+.34*k;for(let i=0;i<BT;i++){const t=i/(BT-1),w=w0+t*2.3,r=(.62+.10*Math.sin(uhr*1.3+k*2+t*4))*(1.25-.45*vesper),y=h0+.16*Math.sin(w*1.5+uhr+k)+.10*Math.sin(t*9-uhr*2.4),d=.030*Math.sin(Math.PI*t)*(.75+.25*Math.sin(t*21+uhr*5));bf[n++]=Math.sin(w)*r;bf[n++]=y-d;bf[n++]=Math.cos(w)*r;bf[n++]=Math.sin(w)*(r+.012);bf[n++]=y+d;bf[n++]=Math.cos(w)*(r+.012);}}at.needsUpdate=true;}
 function schritt(dt,o){mixer.update(dt);nach(dt,o);}
 // Nach dem Mischer: Hand, Stab, Mantel, Fäden und Leuchten. Im Spiel führt das Spiel selbst den Mischer.
 function nach(dt,{name=schluessel,senkung=0,magie:ziel=0,wind=0,aufrecht=/Idle_Loop|Walk/.test(name)&&!/Spell/.test(name)?.8:/Jog/.test(name)?.3:0}={}){
  uhr+=dt;senk=senkung;bandSchritt(dt);ziel=Math.max(ziel,vesper*.55);magie+=(ziel-magie)*(1-Math.exp(-dt*(ziel>magie?14:4)));for(const f of offen)f.b.quaternion.slerp(f.q,f.k);lieg=name==='Death01'?lieg+dt:0;if(lieg>0){auf=0;stabLegen();}else stabHalten(dt,aufrecht);mantel(dt,wind);fadenSchritt();
  const puls=.5+.5*Math.sin(uhr*2.1);handNetz.material.emissiveIntensity=.10+.10*puls+magie*(1.35+.25*Math.sin(uhr*17));
  for(const s of stabStoffe)s.emissiveIntensity=.16+.12*puls+magie*(1.9+.3*Math.sin(uhr*13));
  koerperNetz.material.emissiveIntensity=.34+.10*puls+magie*.8;fadenStoff.color.setRGB(.19+.55*magie,.010+.02*magie,.010+.015*magie);
 }
 const stabFarben=stabStoffe.map(m=>[m.color.clone(),m.emissive?.clone()]);let chor=false;
 // Stab des stummen Chors: ausgeblichenes Holz, kaltes Glimmen
 function stabArt(an){if(an===chor)return;chor=an;stabStoffe.forEach((m,i)=>{const [c,e]=stabFarben[i];m.color.copy(c);if(e)m.emissive.copy(e);if(an){m.color.multiplyScalar(1.7);m.color.b*=1.25;m.emissive?.setHex(0x5a5a9a);}});}
 return {fliessen,stabArt,gruppe,modell,stab,griff,mixer,spiele,schritt,nach,vesperSofort(an){vesper=vesperZiel=front=fahl.value=an?1:0;},stoffe:[koerperNetz.material,handNetz.material,...stabStoffe,fadenStoff,bandStoff],verwandle,get aktion(){return aktion},neuBeginnen(){frisch=true;}};
}
