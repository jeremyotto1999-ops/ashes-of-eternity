// Gemeinsamer Kern für Heldenfiguren ab V. 0.9.52: Bewegungen abspielen, Schulterplatten, Stoffbahnen als Federketten,
// Stoff mit Wehen und Verwandlungskante. Jäger und alle Siegelgestalten nutzen ihn, die Schleierpirsch behält ihren eigenen.
import {feldKante} from './feld-kante.js';
import {rigLesen,bewegungen} from './totenweg-bewegung.js';

const RAUSCH=`float hk_h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float hk_n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(hk_h(i),hk_h(i+vec3(1.,0.,0.)),f.x),mix(hk_h(i+vec3(0.,1.,0.)),hk_h(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(hk_h(i+vec3(0.,0.,1.)),hk_h(i+vec3(1.,0.,1.)),f.x),mix(hk_h(i+vec3(0.,1.,1.)),hk_h(i+vec3(1.)),f.x),f.y),f.z);}\n`;

/** Stoff einer Gestalt.
 *  u: gemeinsame Werte der Figur, siehe heldKern. an: ab form .5 sichtbar (true) oder bis dahin (false).
 *  kante: Farbe der Verwandlungskante, rand: Farbe des Lichtsaums, entfaerben: wie stark buntes Lampenlicht gedämpft wird */
export function heldStoff(T,m,u,{an=false,kante=[1,.5,.15],rand=[.42,.46,.40],randKraft=.22,entfaerben=.55,eigen=.12,hoehe=2.2,umhang=[1.40,.55],glut=1,glanz=1}={}){
 m=m.clone();m.envMapIntensity=.6;m.side=T.DoubleSide;m.userData.eigen82=m.userData.fremd=true;m.emissiveIntensity=glut;
 const ein={hkAn:{value:an?1:0},hkKante:{value:new T.Vector3(...kante)},hkRand:{value:new T.Vector3(...rand)},hkWerte:{value:new T.Vector4(randKraft,entfaerben,eigen,hoehe)},hkUmhang:{value:new T.Vector2(...umhang)},hkGlanz:{value:glanz}};
 m.userData.held=ein;
 m.onBeforeCompile=s=>{Object.assign(s.uniforms,ein,{hkForm:u.form,hkZeit:u.zeit,hkWehen:u.wehen,hkStoff:u.stoff,hkFuss:u.fuss,hkBlitz:u.blitz});
  s.vertexShader='uniform float hkZeit,hkWehen;uniform vec2 hkStoff,hkUmhang;uniform vec3 hkFuss;varying vec3 vHk;\n'+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vec3 hkR=vec3(0.);{float um=dot(skinWeight,step(hkStoff.x,skinIndex)*step(skinIndex,vec4(hkStoff.y)))*smoothstep(hkUmhang.x,hkUmhang.y,position.y);
    if(um>.001){vec2 r=normalize(position.xz);float w=atan(r.x,-r.y)*6.,a=w+position.y*7.+hkZeit*(2.1+2.6*hkWehen),b=w*1.9-position.y*12.-hkZeit*3.4,h=um*(.009+.030*hkWehen);
     hkR.xz=r*h*(sin(a)+.45*sin(b));objectNormal=normalize(objectNormal-vec3(0.,h*(7.*cos(a)-5.4*cos(b)),0.)*sign(dot(objectNormal.xz,r)));}}`)
   .replace('#include <begin_vertex>','#include <begin_vertex>\n   transformed+=hkR;').replace('#include <project_vertex>',`#include <project_vertex>
   vHk=(modelMatrix*vec4(transformed,1.)).xyz-hkFuss;`);
  s.fragmentShader='uniform float hkForm,hkZeit,hkAn,hkBlitz,hkGlanz;uniform vec3 hkKante,hkRand;uniform vec4 hkWerte;varying vec3 vHk;\n'+RAUSCH+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float hkG=0.;
   if(hkForm>.001&&hkForm<.999){float w=hk_n(vHk*vec3(7.,4.5,7.)-vec3(0.,hkZeit*1.6,0.))*.62+hk_n(vHk*19.)*.38,d=(hkForm*1.36-.18-vHk.y/hkWerte.w-(w-.5)*.32)*(hkAn>.5?1.:-1.);if(d<0.)discard;hkG=1.-smoothstep(0.,.075,d);}
   else if(hkAn>.5?hkForm<.5:hkForm>.5)discard;
   diffuseColor.rgb*=1.-.85*hkG;`)
   // Rot der Rauheitstextur trägt die Verdeckung, 0 heißt: hier ist der Stoff zerrissen
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   if(texelRoughness.r<.13)discard;`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 al=max(diffuseColor.rgb,vec3(.004)),w=vec3(.36,.44,.20),e=reflectedLight.directDiffuse/al,i=reflectedLight.indirectDiffuse/al;reflectedLight.directDiffuse=mix(e,vec3(dot(e,w)),hkWerte.y)*al;reflectedLight.indirectDiffuse=mix(i,vec3(dot(i,w)),hkWerte.y)*al;float gz=mix(hkGlanz,1.,metalnessFactor);reflectedLight.directSpecular*=gz;reflectedLight.indirectSpecular*=gz;}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   totalEmissiveRadiance+=diffuseColor.rgb*hkWerte.z+hkKante*hkG*hkG*1.6;`)
   .replace('#include <opaque_fragment>',`float hkS=pow(1.-clamp(abs(dot(normal,normalize(vViewPosition))),0.,1.),2.8);outgoingLight+=hkRand*hkS*hkS*hkWerte.x+hkKante*hkBlitz*(.02+.98*hkS);
   #include <opaque_fragment>`);};
 m.customProgramCacheKey=()=>'heldenstoff';return feldKante(m,.75);
}

const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
/** Baut Spieler und Federn um ein geladenes Modell.
 *  baender: [{n,glieder,ende,halt,reib,schwer,weit,wind,beine,koerper}], bahnen: Gruppen von Bandnamen, die nebeneinander ein Stück Stoff sind */
export async function heldKern(T,{modell,gruppe,plan,ketten:KN,takt=()=>{},baender=[],bahnen=[],stoffName=/^umh_/,skelett}){
 const u={zeit:{value:0},form:{value:0},wehen:{value:0},stoff:{value:new T.Vector2(900,-1)},fuss:{value:new T.Vector3()},blitz:{value:0}};
 const K=n=>modell.getObjectByName(n),rig=rigLesen(T,modell),clips=(await bewegungen(T,rig,plan(T,rig),takt)).map(c=>{c.tracks=c.tracks.filter(t=>!KN.test(t.name));return c;});
 const mixer=new T.AnimationMixer(modell),akt=new Map(clips.map(c=>[c.name,mixer.clipAction(c)]));let jetzt=null,name='',serie=-1;
 function spiele(n,{blende=.10,dauer=0,serie:sn=0,neu=false}={}){
  if(n===name&&sn===serie&&!neu)return jetzt;const a=akt.get(n);if(!a)return jetzt;const c=a.getClip(),rund=c.userData.rund,alt=jetzt,laeuft=/Loop/.test(n)&&/Walk|Jog/.test(name)&&/Walk|Jog/.test(n)&&alt?(alt.time/alt.getClip().duration)%1:0;
  for(const b of akt.values())if(b!==alt&&b!==a&&b.isScheduled())b.stop();
  a.stopFading();a.stopWarping();a.reset();a.setLoop(rund?T.LoopRepeat:T.LoopOnce,rund?Infinity:1);a.clampWhenFinished=!rund;a.setEffectiveTimeScale(dauer?c.duration/dauer:1);a.setEffectiveWeight(1);a.time=laeuft*c.duration;
  if(alt&&alt!==a){alt.fadeOut(blende);a.fadeIn(blende);}a.play();jetzt=a;name=n;serie=sn;return a;
 }
 const platten=['l','r'].map(s=>[K('schulter_'+s),K('upperarm_'+s)]).filter(p=>p[0]&&p[1]);
 modell.updateMatrixWorld(true);const v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),fq=new T.Quaternion();
 const ketten=baender.map(b=>{const g=[...Array(b.glieder)].map((_,i)=>K(`${b.n}_${i}`)),p=g.map(o=>rig.l(o.name).clone()),e=p.at(-1).clone().add(p.at(-1).clone().sub(p.at(-2)).normalize().multiplyScalar(b.ende));p.push(e);const el=g[0].parent,o=rig.l(el.name);
  return {weit:.55,wind:.00016,beine:.150,koerper:0,mitte:.45,schwer:.85,...b,g,el,ruhe:p.map(a=>a.clone().sub(o)),lang:p.slice(1).map((a,i)=>a.distanceTo(p[i])),richt:p.slice(1).map((a,i)=>a.clone().sub(p[i]).normalize()),x:p.map(a=>a.clone()),alt:p.map(a=>a.clone()),eq:new T.Quaternion(),halb:new T.Quaternion(),ort:new T.Vector3()};});
 {const z=skelett.bones.map((b,i)=>stoffName.test(b.name)?i:-1).filter(i=>i>=0);if(z.length&&z.at(-1)-z[0]===z.length-1)u.stoff.value.set(z[0]-.5,z.at(-1)+.5);}
 const reihen=bahnen.map(l=>l.map(n=>ketten.find(k=>k.n===n)));for(const b of reihen)for(let k=0;k<b.length-1;k++)b[k].neben=b[k].ruhe.map((r,i)=>r.distanceTo(b[k+1].ruhe[i]));
 const beine=['l','r'].map(s=>[K('thigh_'+s),K('calf_'+s),K('foot_'+s)]),bp=beine.map(()=>[new T.Vector3(),new T.Vector3(),new T.Vector3()]),rumpf=[K('pelvis'),K('spine_03')],rp=[new T.Vector3(),new T.Vector3()],ruhe=new T.Vector3(),wind=new T.Vector3();
 let frisch=true,rest=0,uhr=0;
 const kapsel=(p,a,b,r)=>{w.subVectors(b,a);const t=Math.max(0,Math.min(1,v.subVectors(p,a).dot(w)/Math.max(1e-6,w.lengthSq())));v.copy(a).addScaledVector(w,t);const dx=p.x-v.x,dy=p.y-v.y,dz=p.z-v.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<r&&d>1e-5){const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;}};
 function federn(dt,luft){
  if(!ketten.length)return;modell.updateWorldMatrix(true,true);const mass=gruppe.getWorldScale(v).x;modell.getWorldQuaternion(fq);const grund=u.fuss.value.y+.03;
  beine.forEach((b,i)=>b.forEach((k,j)=>bp[i][j].setFromMatrixPosition(k.matrixWorld)));rumpf.forEach((k,i)=>rp[i].setFromMatrixPosition(k.matrixWorld));
  rest=Math.min(rest+dt,.05);const h=1/60;let r=0;while(rest>=h*.999&&r<3){rest-=h;r++;}if(frisch)r=1;
  wind.set(Math.sin(uhr*.7)*.4+.9,.55+.35*Math.sin(uhr*1.9),-.55).applyQuaternion(fq);
  for(const c of ketten){c.el.getWorldQuaternion(c.eq);c.ort.setFromMatrixPosition(c.el.matrixWorld);c.halb.copy(fq).slerp(c.eq,c.mitte);}
  for(let s=0;s<Math.max(1,r);s++){
   for(const c of ketten){const n=c.g.length,{eq,ort,halb}=c;
    for(let i=0;i<=n;i++){ruhe.copy(c.ruhe[i]).multiplyScalar(mass).applyQuaternion(i?halb:eq).add(ort);
     if(frisch||c.x[i].distanceToSquared(ruhe)>5){c.x[i].copy(ruhe);c.alt[i].copy(ruhe);}
     if(!i){c.x[0].copy(ruhe);continue;}if(!r)continue;const p=c.x[i],a=c.alt[i],zug=c.halt/(1+.7*(i-1));v.copy(p);{const gx=p.x-a.x,gy=p.y-a.y,gz=p.z-a.z,g=Math.sqrt(gx*gx+gy*gy+gz*gz),mx=.060*mass;if(g>mx){const z=mx/g;a.set(p.x-gx*z,p.y-gy*z,p.z-gz*z);}}
     p.x+=(p.x-a.x)*c.reib;p.y+=(p.y-a.y)*c.reib-9.8*h*h*.55*c.schwer;p.z+=(p.z-a.z)*c.reib;a.copy(v);p.lerp(ruhe,zug);
     p.addScaledVector(wind,c.wind*luft*i*(.7+.5*Math.sin(uhr*3.1+i*1.1)));p.y+=Math.sin(uhr*4.3-i*1.25)*.00017*i;
     // Was auf dem Rücken hängt, hält den Umhang flach: erst unter der Hüfte darf er frei wehen
     if(c.ruecken){v.set(0,0,-1).applyQuaternion(fq);const d=w.subVectors(p,rp[1]).dot(v),mx=(c.ruecken+Math.max(0,(rp[0].y-p.y)/mass+.10)*1.1)*mass;if(d>mx)p.addScaledVector(v,mx-d);}
     if(c.koerper)kapsel(p,rp[0],rp[1],c.koerper*mass);
     if(c.beine)for(const b of bp){kapsel(p,b[0],b[1],c.beine*mass);kapsel(p,b[1],b[2],c.beine*.77*mass);}
     if(p.y<grund)p.y=grund;}
    // höchstens so weit aus der Ruhelage kippen, wie es Stoff an diesem Halt tut
    for(let i=0;i<n;i++){const l=c.lang[i]*mass,mx=c.weit+.16*i;ruhe.copy(c.richt[i]).applyQuaternion(halb);v.subVectors(c.x[i+1],c.x[i]);const d=v.length()||1e-5,k=v.dot(ruhe)/d,g=Math.cos(Math.min(2.6,mx));if(k<g){v.multiplyScalar(1/d).addScaledVector(ruhe,-k);const z=v.length()||1e-5,sn=Math.sqrt(1-g*g);v.multiplyScalar(sn/z).addScaledVector(ruhe,g).multiplyScalar(l);c.x[i+1].lerp(v.add(c.x[i]),.55);}}
    for(let k=0;k<2;k++)for(let i=0;i<n;i++){const l=c.lang[i]*mass;v.subVectors(c.x[i+1],c.x[i]);const d=v.length()||1e-5;c.x[i+1].addScaledVector(v,(l-d)/d);}
   }
   for(const b of reihen)for(let k=0;k<b.length-1;k++){const A=b[k],B=b[k+1];for(let i=1;i<A.x.length;i++){const l=A.neben[i]*mass,g=A.x[i],h2=B.x[i];v.subVectors(h2,g);const d=v.length()||1e-5,z=d>l*1.12?l*1.12:d<l*.62?l*.62:d;if(z!==d){const f=(d-z)/d*.42;g.addScaledVector(v,f);h2.addScaledVector(v,-f);}}}
  }
  for(const c of ketten){const n=c.g.length;for(let i=0;i<n;i++){const b=c.g[i];b.parent.getWorldQuaternion(q2);v.subVectors(c.x[i+1],c.x[i]).normalize();w.copy(c.richt[i]).applyQuaternion(fq);q.setFromUnitVectors(w,v).multiply(fq);b.quaternion.copy(q2.invert().multiply(q));b.updateWorldMatrix(false,false);}}
  frisch=false;
 }
 // Beine einer Laufbewegung unter eine andere Bewegung legen (Schießen im Gehen). Nach mixer.update und vor nach aufrufen
 const BEIN=['thigh_l','calf_l','foot_l','ball_l','thigh_r','calf_r','foot_r','ball_r'],lese=new Map(),bq=new T.Quaternion(),bw=new T.Quaternion(),bp1=new T.Vector3();
 function beinSpuren(n){if(lese.has(n))return lese.get(n);const c=akt.get(n)?.getClip(),z={};if(c){for(const b of ['pelvis',...BEIN]){const t=c.tracks.find(t=>t.name.endsWith(b+'.quaternion'));if(t&&K(b))z[b]=[K(b),t.createInterpolant()];}const p=c.tracks.find(t=>t.name.endsWith('pelvis.position'));if(p)z.ort=p.createInterpolant();z.d=c.duration;}lese.set(n,z);return z;}
 function beineSetzen(n,phase,g,dreh=0){
  const z=beinSpuren(n);if(!z.pelvis)return;const t=(phase%1+1)%1*z.d,becken=z.pelvis[0];q.identity();for(let o=becken.parent;o&&o!==modell.parent;o=o.parent)q.premultiply(o.quaternion);q2.copy(q).invert().multiply(fq.setFromAxisAngle(bp1.set(0,1,0),dreh)).multiply(q);
  if(z.ort){const a=z.ort.evaluate(t);bp1.set(a[0],a[1],a[2]);becken.position.lerp(bp1,g*.85);}
  for(const b of BEIN){const k=z[b];if(!k)continue;bq.fromArray(k[1].evaluate(t));if(b.startsWith('thigh')){bw.fromArray(z.pelvis[1].evaluate(t));bq.premultiply(bw).premultiply(q2).premultiply(bw.copy(becken.quaternion).invert());}k[0].quaternion.slerp(bq,g);}
 }
 const kern={};
 function nach(dt,{luft=.5}={}){uhr+=dt;u.zeit.value=uhr%512;u.wehen.value+=(Math.min(1,luft*.75)-u.wehen.value)*(1-Math.exp(-dt*5));gruppe.getWorldPosition(u.fuss.value);for(const [p,a] of platten)p.quaternion.identity().slerp(a.quaternion,.55);federn(dt,luft);}
 return Object.assign(Object.defineProperties(kern,{uhr:{get:()=>uhr},name:{get:()=>name},aktion:{get:()=>jetzt}}),{u,rig,clips,mixer,akt,ketten,skelett,spiele,nach,beine:beineSetzen,knochen:K,frisch(){frisch=true;},
  dauer:n=>akt.get(n)?.getClip().duration||0,schlag:n=>akt.get(n)?.getClip().userData||{}});
}
export {ss};
/** Am Ende des Index hängt eine grobe Fassung derselben Figur (userData.voll = Länge der vollen). Schatten und Nachbilder nehmen die grobe, aus der Spielkamera sieht man keinen Unterschied */
export function grob(T,netz){
 const g=netz.geometry,voll=netz.userData.voll;if(!voll)return g;const rest=g.index.count-voll,k=new T.BufferGeometry();k.index=g.index;Object.assign(k.attributes,g.attributes);k.boundingSphere=g.boundingSphere;k.boundingBox=g.boundingBox;k.setDrawRange(voll,rest);g.setDrawRange(0,voll);
 netz.onBeforeShadow=()=>g.setDrawRange(voll,rest);netz.onAfterShadow=()=>g.setDrawRange(0,voll);return k;
}
