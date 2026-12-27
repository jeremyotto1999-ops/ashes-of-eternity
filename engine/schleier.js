// Die Schleierpirsch (dritter Held, Entwurf) ab V. 0.9.44: Figur, eigene Bewegungen, Umhang und Schal als Federketten,
// Auflösen in Schatten, Tarnung, Nachbilder, Klingenspuren, Schattenrippen, Rauch. Keine Lichter, alles wird beim Laden gebaut.
import {feldKante} from './feld-kante.js';
import {rigLesen,bewegungen} from './totenweg-bewegung.js';
import {plan,tempo,KETTEN as KETTENNAME} from './schleier-plan.js';
export const DATEIEN={grund:'assets/figuren/schleier.glb',siegel:'assets/figuren/schleier-siegel.glb'};
export const GROESSE=1.16;
// Kette: Name, Glieder, Halt am Eltern-Gelenk, Steifheit je Glied, Reibung, Gewicht, Kapselabstand
const BAENDER=[...['l_a','l_b','l_c','l_d','r_a','r_b','r_c','r_d'].map(n=>['umh_'+n,4,.060,.945,.85]),['schal',6,.045,.955,.34],['lende',3,.15,.90,1]];
const ENDEN={umh:.28,schal:.17,lende:.16};
export const VIOLETT={dunkel:0x2a0a4a,mitte:0x7b2fd6,hell:0xb57cff};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
export const WEICH={weg:.06,zurueck:.19,ganz:.36,tiefe:.955};
export const fluss=t=>t<WEICH.zurueck?ss(0,WEICH.weg,t):1-ss(WEICH.zurueck,WEICH.ganz,t);

const N3=`float sch_h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float sch_n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sch_h(i),sch_h(i+vec3(1.,0.,0.)),f.x),mix(sch_h(i+vec3(0.,1.,0.)),sch_h(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(sch_h(i+vec3(0.,0.,1.)),sch_h(i+vec3(1.,0.,1.)),f.x),mix(sch_h(i+vec3(0.,1.,1.)),sch_h(i+vec3(1.)),f.x),f.y),f.z);}\n`;

export async function schleierBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEIEN.grund),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Schleierpirsch';gruppe.add(modell);
 // Alle Formen teilen sich ein Skelett: Beim Verwandeln läuft die Bewegung ohne Bruch weiter.
 const u={fort:{value:0},art:{value:0},zieh:{value:new T.Vector3()},fuss:{value:new T.Vector3()},tarn:{value:0},saum:{value:0},zeit:{value:0},form:{value:0},wehen:{value:0},stoff:{value:new T.Vector2(900,-1)}};
 const netze={grund:null,siegel:null};let geistGeo={};
 function stoff(m,siegel){m=m.clone();m.envMapIntensity=.6;m.side=T.DoubleSide;m.userData.eigen82=m.userData.fremd=true;m.emissiveIntensity=siegel?1.0:.95;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{schFort:u.fort,schArt:u.art,schZieh:u.zieh,schFuss:u.fuss,schTarn:u.tarn,schSaum:u.saum,schZeit:u.zeit,schForm:u.form,schWehen:u.wehen,schStoff:u.stoff,schSiegel:{value:siegel?1:0}});
   s.vertexShader='uniform float schFort,schArt,schZeit,schWehen;uniform vec2 schStoff;uniform vec3 schZieh,schFuss;varying vec3 vSch,vRuh;\n'+N3+s.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   vec3 schR=vec3(0.);{float um=dot(skinWeight,step(schStoff.x,skinIndex)*step(skinIndex,vec4(schStoff.y)))*smoothstep(1.36,.62,position.y);
    if(um>.001){vec2 r=normalize(position.xz);float w=atan(r.x,-r.y)*7.,a=w+position.y*8.+schZeit*(2.4+2.6*schWehen),b=w*1.9-position.y*13.-schZeit*3.7,h=um*(.010+.030*schWehen);
     schR.xz=r*h*(sin(a)+.45*sin(b));objectNormal=normalize(objectNormal-vec3(0.,h*(8.*cos(a)-5.8*cos(b)),0.)*sign(dot(objectNormal.xz,r)));}}`).replace('#include <begin_vertex>','#include <begin_vertex>\n   transformed+=schR;').replace('#include <project_vertex>',`#include <project_vertex>
   vRuh=position;
   vSch=(modelMatrix*vec4(transformed,1.)).xyz-schFuss;if(schFort>.001&&schArt<.5){float fk=sch_n(vSch*4.+3.);vec3 fz=schZieh*schFort*(.12+.95*fk*fk);fz.y-=schFort*.34*clamp(vSch.y,0.,2.)*(.5+.5*fk);
    mvPosition.xyz+=(viewMatrix*vec4(fz,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}`);
   s.fragmentShader='uniform float schFort,schArt,schTarn,schSaum,schZeit,schForm,schSiegel;varying vec3 vSch,vRuh;\n'+N3+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float schGlut=0.;
   if(schForm>.001&&schForm<.999){float w=sch_n(vSch*vec3(7.,4.,7.)-vec3(0.,schZeit*2.,0.))*.62+sch_n(vSch*19.)*.38,h=vSch.y/2.25,g=schForm*1.34-.17,d=(g-h-(w-.5)*.30)*(schSiegel>.5?1.:-1.);if(d<0.)discard;schGlut=1.-smoothstep(0.,.075,d);}
   else if(schSiegel>.5?schForm<.5:schForm>.5)discard;
   if(schFort>.001){vec3 q=vSch*vec3(1.,.5,1.);float w=sch_n(q*8.-vec3(0.,schZeit*1.5,0.))*.6+sch_n(q*23.)*.4,d=schArt<.5?smoothstep(.12,.88,w)-schFort*1.03:min(vSch.y,1.20+.22*(vSch.y-1.20))/2.25+(w-.5)*.34-(schFort*1.36-.18);if(d<0.)discard;schGlut=max(schGlut,1.-smoothstep(0.,schArt<.5?.10:.085,d));}
   float schT=0.;if(schTarn>.001){float w=sch_n(vSch*vec3(9.,3.5,9.)-vec3(0.,schZeit*1.1,0.));float w2=w*.6+sch_n(vSch*21.)*.4;schT=clamp((schTarn*1.42-vSch.y/2.25-.06+(w2-.5)*.42*(1.-schTarn*.7))*3.4,0.,1.);if(w2<schT*.27+.30*(4.*schT*(1.-schT)))discard;schGlut=max(schGlut,exp(-pow((schT-.16)/.13,2.))*smoothstep(.30,.62,w2)*step(.004,schT));}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.004,.022),max(schGlut*.9,schT*.985));`)
   // Rot der Rauheitstextur trägt die Verdeckung, 0 heißt: hier ist der Stoff zerrissen
   .replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
   if(texelRoughness.r<.13)discard;`)
   .replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
   {vec3 al=max(diffuseColor.rgb,vec3(.004)),w=vec3(.36,.44,.20);float t=mix(.74,.88,schSiegel);vec3 e=reflectedLight.directDiffuse/al,i=reflectedLight.indirectDiffuse/al;reflectedLight.directDiffuse=mix(e,vec3(dot(e,w)),t)*al;reflectedLight.indirectDiffuse=mix(i,vec3(dot(i,w)),t)*al;}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   // Das Glühen in den Fugen wandert langsam von der Hüfte zum Nacken
   {float rs=(1.-smoothstep(.055,.095,abs(vRuh.x)))*step(vRuh.z,-.03)*smoothstep(.93,.98,vRuh.y)*(1.-smoothstep(1.54,1.60,vRuh.y));float ph=(vRuh.y-.99)/.53-(fract(schZeit*.30)*1.9-.45);totalEmissiveRadiance*=mix(1.,.95+1.35*exp(-ph*ph*14.),rs);}
   totalEmissiveRadiance+=diffuseColor.rgb*mix(.15,.18,schSiegel);
   totalEmissiveRadiance*=1.-.90*schT;totalEmissiveRadiance+=vec3(.36,.13,.90)*schGlut*schGlut*(schFort>.001&&schArt<.5?.38:1.)*(.55+.45*schSiegel);`)
   .replace('#include <opaque_fragment>',`float schRand=pow(1.-clamp(abs(dot(normalize(mix(normal,normalize(vNormal)*(gl_FrontFacing?1.:-1.),schT)),normalize(vViewPosition))),0.,1.),mix(2.6,4.4,schT));float schSchemen=schFort>.001&&schArt<.5?.40:1.;
   outgoingLight+=vec3(.30,.115,.86)*(schRand*schT*1.15*schSchemen+schRand*schRand*schSaum*.30)+vec3(.30,.36,.50)*schRand*schRand*mix(.34,.16,schSiegel)*(1.-schT);
   outgoingLight.r=mix(outgoingLight.r,min(outgoingLight.r,outgoingLight.b*.64),schSiegel*smoothstep(1.18,1.55,diffuseColor.b/max(diffuseColor.r,.004))); // Violett bleibt auch im Laternenlicht violett
   #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'schleierpirsch';return feldKante(m,.75);}
 function einsetzen(quelle,form){
  const teile=[];quelle.traverse(o=>{if(o.isSkinnedMesh)teile.push(o);});teile.sort((a,b)=>b.geometry.index.count-a.geometry.index.count);const [haupt,schatten]=teile;
  for(const n of teile){n.frustumCulled=false;n.name='Schleier '+form+(n===haupt?'':' Schatten');}
  haupt.material=stoff(haupt.material,form==='siegel');haupt.castShadow=true;haupt.receiveShadow=true;netze[form]=haupt;geistGeo[form]=(schatten||haupt).geometry;
  // Die einfache Form dient nur den Nachbildern. Den Schatten wirft der Körper selbst, engine/friedhof-licht.js vereinfacht ihn dafür
  schatten?.removeFromParent();return [haupt];
 }
 einsetzen(modell,'grund');const skelett=netze.grund.skeleton;
 async function siegelLaden(){ // einmal, im Hintergrund oder beim Fund des Siegels
  if(netze.siegel)return netze.siegel;const d=await laden(DATEIEN.siegel);if(netze.siegel)return netze.siegel;
  for(const n of einsetzen(klon(d.scene),'siegel')){netze.grund.parent.add(n);n.position.copy(netze.grund.position);n.quaternion.copy(netze.grund.quaternion);n.scale.copy(netze.grund.scale);n.bind(skelett,netze.grund.bindMatrix);n.visible=false;}
  return netze.siegel;
 }
 const K=n=>modell.getObjectByName(n);
 // ---- Bewegungen ----
 const rig=rigLesen(T,modell),clips=(await bewegungen(T,rig,plan(T,rig),takt)).map(c=>{c.tracks=c.tracks.filter(t=>!KETTENNAME.test(t.name));return c;});
 const mixer=new T.AnimationMixer(modell),akt=new Map(clips.map(c=>[c.name,mixer.clipAction(c)]));let jetzt=null,name='',serie=-1,zuletzt=[];
 function spiele(n,{blende=.10,dauer=0,serie:sn=0,neu=false}={}){
  if(n===name&&sn===serie&&!neu)return jetzt;const a=akt.get(n);if(!a)return jetzt;const c=a.getClip(),rund=c.userData.rund,alt=jetzt,laeuft=/Loop/.test(n)&&/Walk|Jog/.test(name)&&/Walk|Jog/.test(n)&&alt?(alt.time/alt.getClip().duration)%1:0;
  // Dieselbe Bewegung noch einmal: ohne Blende neu ansetzen
  for(const b of akt.values())if(b!==alt&&b!==a&&b.isScheduled())b.stop();
  a.stopFading();a.stopWarping();a.reset();a.setLoop(rund?T.LoopRepeat:T.LoopOnce,rund?Infinity:1);a.clampWhenFinished=!rund;a.setEffectiveTimeScale(dauer?c.duration/dauer:1);a.setEffectiveWeight(1);a.time=laeuft*c.duration;
  if(alt&&alt!==a){alt.fadeOut(blende);a.fadeIn(blende);}a.play();jetzt=a;name=n;serie=sn;return a;
 }
 // ---- Schulterplatten folgen dem Arm zur Hälfte ----
 const platten=['l','r'].map(s=>[K('schulter_'+s),K('upperarm_'+s)]);
 // ---- Wirbel: jeder ist ein eigenes Gelenk zwischen zwei Rückenknochen, die Dornen stellen sich auf und schwingen nach ----
 const HO=[.99,1.09,1.21,1.37,1.53],RK=['pelvis','spine_01','spine_02','spine_03','neck_01'],wirbel=[];for(let i=0;K('wirbel_'+i);i++){const b=K('wirbel_'+i),r=rig.l('wirbel_'+i),j=RK.indexOf(b.parent.name),A=rig.l(RK[j]),B=rig.l(RK[j+1]);wirbel.push({b,kind:K(RK[j+1]),u:Math.min(1,Math.max(0,(r.y-HO[j])/(HO[j+1]-HO[j]))),ra:r.clone().sub(A),ab:B.clone().sub(A),rb:r.clone().sub(B),x:0,vx:0,z:0,vz:0});}
 const alteDrehung=new T.Quaternion(),jetztDrehung=new T.Quaternion(),wx=new T.Vector3(),wy=new T.Vector3(),eul=new T.Euler();let brust=null,wach=0;
 function wirbeln(dt){brust??=K('spine_02');brust.getWorldQuaternion(jetztDrehung);if(frisch)alteDrehung.copy(jetztDrehung);
  // Drehgeschwindigkeit des Rumpfes, in seinem eigenen Raum
  q.copy(alteDrehung).invert().multiply(jetztDrehung);if(q.w<0)q.set(-q.x,-q.y,-q.z,-q.w);const h=Math.max(dt,1/240),ox=Math.max(-9,Math.min(9,2*q.x/h)),oy=Math.max(-12,Math.min(12,2*q.y/h));alteDrehung.copy(jetztDrehung);
  const s=Math.min(dt,.033);for(let i=0;i<wirbel.length;i++){const w=wirbel[i],k=w.kind.quaternion,beuge=2*k.x*(k.w<0?-1:1),zx=.10*Math.sin(uhr*1.7-i*.55)-beuge*.9-ox*.035-wach*.30,zz=-oy*.030+.03*Math.sin(uhr*1.1+i*.7);
   w.vx+=((zx-w.x)*(190-9*i)-w.vx*15)*s;w.x+=w.vx*s;w.vz+=((zz-w.z)*(170-8*i)-w.vz*13)*s;w.z+=w.vz*s;w.x=Math.max(-.55,Math.min(.45,w.x));w.z=Math.max(-.40,Math.min(.40,w.z));
   q2.identity().slerp(k,w.u);wx.copy(w.rb).applyQuaternion(k).add(w.ab);w.b.position.copy(w.ra).lerp(wx,w.u);w.b.quaternion.copy(q2).multiply(q3.setFromEuler(eul.set(w.x,w.z,0)));}}
 // ---- Federketten ----
 modell.updateMatrixWorld(true);const v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),fq=new T.Quaternion(),m4=new T.Matrix4();
 const ketten=BAENDER.map(([n,z,halt,reib,schwer])=>{const g=[...Array(z)].map((_,i)=>K(`${n}_${i}`)),p=g.map(b=>rig.l(b.name).clone()),art=n.split('_')[0];
  const e=p.at(-1).clone().add(p.at(-1).clone().sub(p.at(-2)).normalize().multiplyScalar(ENDEN[art]));p.push(e);const el=g[0].parent,o=rig.l(el.name);
  return {n,art,g,el,halt,reib,schwer,ruhe:p.map(a=>a.clone().sub(o)),lang:p.slice(1).map((a,i)=>a.distanceTo(p[i])),richt:p.slice(1).map((a,i)=>a.clone().sub(p[i]).normalize()),x:p.map(a=>a.clone()),alt:p.map(a=>a.clone())};});
 const bahnen=['l','r'].map(s=>ketten.filter(c=>c.n.startsWith('umh_'+s))),nz=skelett.bones.map(b=>b.name);{const z=nz.map((n,i)=>/^umh_/.test(n)?i:-1).filter(i=>i>=0);u.stoff.value.set(z[0]-.5,z.at(-1)+.5);if(z.at(-1)-z[0]!==z.length-1)u.stoff.value.set(900,-1);}
 for(const b of bahnen)for(let k=0;k<b.length-1;k++)b[k].neben=b[k].ruhe.map((r,i)=>r.distanceTo(b[k+1].ruhe[i]));
 for(const c of ketten){c.eq=new T.Quaternion();c.halb=new T.Quaternion();c.ort=new T.Vector3();}
 const beine=['l','r'].map(s=>[K('thigh_'+s),K('calf_'+s),K('foot_'+s)]),bp=beine.map(()=>[new T.Vector3(),new T.Vector3(),new T.Vector3()]),ruhe=new T.Vector3(),wind=new T.Vector3();
 let frisch=true,rest=0,uhr=0;
 const kapsel=(p,a,b,r)=>{w.subVectors(b,a);const t=Math.max(0,Math.min(1,v.subVectors(p,a).dot(w)/w.lengthSq()));v.copy(a).addScaledVector(w,t);const dx=p.x-v.x,dy=p.y-v.y,dz=p.z-v.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<r&&d>1e-5){const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;}};
 function federn(dt,luft,sieg){
  modell.updateWorldMatrix(true,true);const mass=gruppe.getWorldScale(v).x;modell.getWorldQuaternion(fq);const grund=u.fuss.value.y+.03;
  beine.forEach((b,i)=>b.forEach((k,j)=>bp[i][j].setFromMatrixPosition(k.matrixWorld)));
  rest=Math.min(rest+dt,.05);const h=1/60;let r=0;while(rest>=h*.999&&r<3){rest-=h;r++;}if(frisch)r=1;
  // Schal weht zur Seite, der Umhang nur leicht
  wind.set(Math.sin(uhr*.7)*.4+.9,.55+.35*Math.sin(uhr*1.9),-.55).applyQuaternion(fq);
  for(const c of ketten){c.el.getWorldQuaternion(c.eq);c.ort.setFromMatrixPosition(c.el.matrixWorld);c.halb.copy(fq).slerp(c.eq,c.art==='schal'?.35:.45);}
  for(let s=0;s<Math.max(1,r);s++){
   for(const c of ketten){if(!sieg&&c.art==='lende')continue;const n=c.g.length,eq=c.eq,ort=c.ort,halbes=c.halb;{
    for(let i=0;i<=n;i++){ruhe.copy(c.ruhe[i]).multiplyScalar(mass).applyQuaternion(i?halbes:eq).add(ort);
     if(frisch||c.x[i].distanceToSquared(ruhe)>5){c.x[i].copy(ruhe);c.alt[i].copy(ruhe);}
     if(!i){c.x[0].copy(ruhe);continue;}if(!r)continue;const p=c.x[i],a=c.alt[i],zug=c.halt/(1+.7*(i-1));v.copy(p);{const gx=p.x-a.x,gy=p.y-a.y,gz=p.z-a.z,g=Math.sqrt(gx*gx+gy*gy+gz*gz),mx=(c.art==='schal'?.050:.060)*mass;if(g>mx){const q=mx/g;a.set(p.x-gx*q,p.y-gy*q,p.z-gz*q);}}
     p.x+=(p.x-a.x)*c.reib;p.y+=(p.y-a.y)*c.reib-9.8*h*h*.55*c.schwer;p.z+=(p.z-a.z)*c.reib;a.copy(v);p.lerp(ruhe,zug);
     const kraft=(c.art==='schal'?.00190:.00016)*luft*i;p.addScaledVector(wind,kraft*(.7+.5*Math.sin(uhr*3.1+i*1.1)));p.y+=Math.sin(uhr*4.3-i*1.25)*.0011*i*(c.art==='schal'?1.3:.16);
     if(c.art!=='schal')for(const b of bp){kapsel(p,b[0],b[1],.150*mass);kapsel(p,b[1],b[2],.115*mass);}
     else kapsel(p,bp[0][0],ort,.20*mass);
     if(p.y<grund)p.y=grund;}
    // höchstens so weit aus der Ruhelage kippen, wie es Stoff an diesem Halt tut
    for(let i=0;i<n;i++){const l=c.lang[i]*mass,mx=(c.art==='schal'?.95:.55)+.16*i;ruhe.copy(c.richt[i]).applyQuaternion(halbes);v.subVectors(c.x[i+1],c.x[i]);const d=v.length()||1e-5,k=v.dot(ruhe)/d,g=Math.cos(Math.min(2.6,mx));if(k<g){v.multiplyScalar(1/d).addScaledVector(ruhe,-k);const q=v.length()||1e-5,sn=Math.sqrt(1-g*g);v.multiplyScalar(sn/q).addScaledVector(ruhe,g).multiplyScalar(l);c.x[i+1].lerp(v.add(c.x[i]),.55);}}
    for(let k=0;k<2;k++)for(let i=0;i<n;i++){const l=c.lang[i]*mass;v.subVectors(c.x[i+1],c.x[i]);const d=v.length()||1e-5;c.x[i+1].addScaledVector(v,(l-d)/d);}
   }}
   // Querfäden: benachbarte Bahnen bleiben ein Stück Stoff, sie falten sich, reißen aber nicht auseinander
   for(const b of bahnen)for(let k=0;k<b.length-1;k++){const A=b[k],B=b[k+1];for(let i=1;i<A.x.length;i++){const l=A.neben[i]*mass,g=A.x[i],h=B.x[i];v.subVectors(h,g);const d=v.length()||1e-5,z=d>l*1.12?l*1.12:d<l*.62?l*.62:d;if(z!==d){const f=(d-z)/d*.42;g.addScaledVector(v,f);h.addScaledVector(v,-f);}}}
  }
  for(const c of ketten){if(!sieg&&c.art==='lende')continue;const n=c.g.length;
   for(let i=0;i<n;i++){const b=c.g[i];b.parent.getWorldQuaternion(q2);v.subVectors(c.x[i+1],c.x[i]).normalize();w.copy(c.richt[i]).applyQuaternion(fq);q.setFromUnitVectors(w,v).multiply(fq);b.quaternion.copy(q2.invert().multiply(q));b.updateWorldMatrix(false,false);}
  }
  frisch=false;
 }
 // ---- Klingen: Wurzel und Spitze in der Welt ----
 const waffen=['l','r'].map(s=>K('waffe_'+s)),KL={grund:[[0,0,.07],[0,0,.514]],siegel:[[.06,0,.14],[.15,0,.885]]};
 const klinge=(i,form,ziel)=>{const [a,b]=KL[form],m=i?-1:1;ziel[0].set(a[0]*m,a[1],a[2]).applyMatrix4(waffen[i].matrixWorld);ziel[1].set(b[0]*m,b[1],b[2]).applyMatrix4(waffen[i].matrixWorld);return ziel;};
 const zeige=()=>{const f=u.form.value,g=f<.999,s=f>.001&&!!netze.siegel,voll=u.fort.value<.985;netze.grund.visible=g&&voll;if(netze.siegel)netze.siegel.visible=s&&voll;const wirft=u.fort.value<.5&&u.tarn.value<.9;for(const [k,an] of [['grund',f<.5],['siegel',f>=.5]]){const o=netze[k];if(!o)continue;const w=an&&wirft;o.userData.ohneSchatten82=!w;if(!w||o.userData.warf82===false)o.castShadow=w;o.userData.warf82=w;}};
 function nach(dt,{luft=.5}={}){
  uhr+=dt;u.zeit.value=uhr%512;u.wehen.value+=(Math.min(1,luft*.75)-u.wehen.value)*(1-Math.exp(-dt*5));gruppe.getWorldPosition(u.fuss.value);
  for(const [p,a] of platten)p.quaternion.identity().slerp(a.quaternion,.55);
  wirbeln(dt);federn(dt,luft,u.form.value>.001);zeige();
  netze.grund.material.emissiveIntensity=1.05*(1+glut);if(netze.siegel)netze.siegel.material.emissiveIntensity=1.05*(1+.8*glut);
 }
 let glut=0;
 return {gruppe,modell,mixer,clips,akt,u,netze,skelett,ketten,rig,geistGeo,siegelLaden,spiele,nach,klinge,waffen,zeige,knochen:K,tempo:n=>tempo(n)*GROESSE,frisch(){frisch=true;},
  set wach(x){wach=x;},set glut(x){glut=x;},get glut(){return glut;},get name(){return name;},get aktion(){return jetzt;},get form(){return u.form.value>.5?'siegel':'grund';},
  dauer:n=>akt.get(n)?.getClip().duration||0,schlag:n=>akt.get(n)?.getClip().userData||{}};
}

// ---------- Wirkungen: Rauch und Funken, Bodenschatten, Klingenspuren, Nachbilder, Schattenrippen ----------
export function schleierWirkung(T,{scene,camera}){
 const g=new T.Group();g.name='Schleierwirkung';g.userData.beweglich=true;scene.add(g);let uhr=0;const zeit={value:0},zf=Math.random;
 const mischung={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
 // Kachelbares Rauschen als kleine Textur: billiger als Rauschen im Bildpunkt
 const GR=128,feld=new Uint8Array(GR*GR*4),gitter=k=>{const a=[...Array(k*k)].map(()=>zf());return (x,y)=>{x*=k;y*=k;const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,s=f*f*(3-2*f),t=h*h*(3-2*h),q=(a1,b1)=>a[((b1%k)+k)%k*k+((a1%k)+k)%k];return (q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t;};};
 {const a=[4,9,19,37].map(gitter),b=[6,13,27].map(gitter);for(let y=0;y<GR;y++)for(let x=0;x<GR;x++){const u=x/GR,v=y/GR,i=(y*GR+x)*4;feld[i]=255*(a[0](u,v)*.42+a[1](u,v)*.28+a[2](u,v)*.19+a[3](u,v)*.11);feld[i+1]=255*(b[0](u,v)*.5+b[1](u,v)*.3+b[2](u,v)*.2);feld[i+3]=255;}}
 const rausch=new T.DataTexture(feld,GR,GR);rausch.wrapS=rausch.wrapT=T.RepeatWrapping;rausch.magFilter=T.LinearFilter;rausch.minFilter=T.LinearMipmapLinearFilter;rausch.generateMipmaps=true;rausch.needsUpdate=true;const bild={value:rausch};
 // ---- Rauch und Funken: ein Topf, eine Zeichnung ----
 const N=220,ecke=new T.InstancedBufferGeometry();ecke.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));ecke.setIndex([0,1,2,0,2,3]);ecke.instanceCount=N;
 const A=['ort','fahrt','werte','sorte'].map((n,i)=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*(i<2?3:4)),i<2?3:4);a.setUsage(T.DynamicDrawUsage);ecke.setAttribute(n,a);return a;});for(let i=0;i<N;i++)A[2].setXYZW(i,-99,1,0,0);
 const rauchStoff=new T.ShaderMaterial({uniforms:{zeit,bild},...mischung,vertexShader:`attribute vec3 ort,fahrt;attribute vec4 werte,sorte;uniform float zeit;varying vec2 q;varying float vA,vS,vF,vT;
  void main(){float a=zeit-werte.x,t=a/werte.y;q=position.xy;vS=werte.w;vF=sorte.x;vT=t;if(t<0.||t>1.){gl_Position=vec4(2.,2.,2.,1.);vA=0.;return;}
   float br=(1.-exp(-2.6*a))/2.6;vec3 m=ort+fahrt*br;m.y+=sorte.y*a*(.6+.4*a);m.x+=sin(a*2.6+werte.w*40.)*.07*t;m.z+=cos(a*2.2+werte.w*70.)*.07*t;
   float gr=vF>.5?werte.z*(1.-.7*t):werte.z*(.55+.75*sqrt(t));vA=vF>.5?smoothstep(0.,.08,t)*(1.-t)*sorte.z:smoothstep(0.,.14,t)*pow(1.-t,1.35)*sorte.z;
   vec4 mv=viewMatrix*vec4(m,1.);float w=werte.w*6.28+(vF>.5?0.:a*(werte.w-.5)*1.4);vec2 e=vec2(cos(w)*q.x-sin(w)*q.y,sin(w)*q.x+cos(w)*q.y);mv.xy+=(vF>.5?q:e)*gr;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D bild;varying vec2 q;varying float vA,vS,vF,vT;
  void main(){float r=dot(q,q);if(r>1.||vA<.003)discard;
   if(vF>.5){float k=pow(1.-r,3.);vec3 f=mix(vec3(.30,.10,.95),vec3(.86,.70,1.),k)*k*vA*1.5;gl_FragColor=vec4(f,k*vA*.35);}
   else{vec2 p=q*.34+vS*7.;float n=texture2D(bild,p+vec2(0.,-vT*.10)).r,f2=texture2D(bild,p*1.9+vec2(vT*.12,.3)).g;float al=(1.-r)*(1.-r)*smoothstep(.30,.74,n*.72+f2*.42+(1.-r)*.10)*vA;
    float hell=smoothstep(.50,.78,f2+.22*n)*(1.-vT);gl_FragColor=vec4(mix(vec3(.030,.008,.062),vec3(.38,.14,.80),hell*(.35+.65*vS))*al*1.15,al);}
  }`});rauchStoff.name='Schleier Rauch';
 const rauchNetz=new T.Mesh(ecke,rauchStoff);rauchNetz.name='Schattenrauch';rauchNetz.frustumCulled=false;rauchNetz.renderOrder=7;g.add(rauchNetz);let platz=0,letzter=-99;
 // art 0 Rauch, 1 Funke
 function hauch(x,y,z,{vx=0,vy=0,vz=0,gross=.4,leben=.8,steigt=.25,staerke=.6,funke=0}={}){const i=platz++%N;A[0].setXYZ(i,x,y,z);A[1].setXYZ(i,vx,vy,vz);A[2].setXYZW(i,uhr,leben,gross,zf());A[3].setXYZW(i,funke,steigt,staerke,0);for(const a of A)a.needsUpdate=true;letzter=Math.max(letzter,uhr+leben);}
 function wolke(ort,n,{streu=.35,hoch=1.6,unten=.1,weg=.6,...o}={}){for(let i=0;i<n;i++){const w=zf()*6.283,r=Math.sqrt(zf())*streu,x=Math.sin(w),z=Math.cos(w);hauch(ort.x+x*r,ort.y+unten+zf()*hoch,ort.z+z*r,{vx:x*weg*(.4+zf()),vy:(zf()-.3)*weg*.6,vz:z*weg*(.4+zf()),...o,gross:(o.gross||.4)*(.7+.6*zf()),leben:(o.leben||.8)*(.7+.6*zf())});}}
 // Rauch, der aus den Gliedern selbst kommt: beim Ausweichen und Tarnen zieht so die ganze Gestalt als Schemen davon
 const GLIED=['Head','spine_03','spine_02','spine_01','pelvis','lowerarm_l','lowerarm_r','upperarm_l','upperarm_r','calf_l','calf_r','thigh_l','thigh_r','hand_l','hand_r'],go=new T.Vector3();let gz=0;
 function schemen(figur,n,{weg=null,zug=0,gross=.30,leben=.42,staerke=.9,funke=.2}={}){for(let i=0;i<n;i++){const b=figur.knochen(GLIED[(gz+=4)%GLIED.length]);if(!b)continue;go.setFromMatrixPosition(b.matrixWorld);const f=zf()<funke;hauch(go.x+(zf()-.5)*.16,go.y+(zf()-.5)*.16,go.z+(zf()-.5)*.16,{vx:(weg?weg.x*zug:0)+(zf()-.5)*.7,vy:(zf()-.4)*.5,vz:(weg?weg.z*zug:0)+(zf()-.5)*.7,gross:f?.038:gross*(.7+.6*zf()),leben:leben*(.7+.6*zf()),steigt:f?.7:.22,staerke,funke:f?1:0});}}
 // ---- Bodenschatten: bis zu vier Lachen, dazu als fünfte Fläche die Aura. Alles eine einzige Zeichnung ----
 // Die Aura ist eine Rauchwand hinter der Gestalt. Sie steht immer jenseits der Figur und verdeckt sie nie
 const aU={kraft:{value:0},ort:{value:new T.Vector3()},stoss:{value:0}};let auraDa=false;
 const F=4,scheibe=new T.InstancedBufferGeometry(),kreis=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);scheibe.setAttribute('position',kreis.attributes.position);scheibe.setIndex(kreis.index);scheibe.instanceCount=F+1;const FA=new T.InstancedBufferAttribute(new Float32Array(F*4+4),4),FB=new T.InstancedBufferAttribute(new Float32Array(F*2+2),2);FB.setXY(F,0,-1);FA.setUsage(T.DynamicDrawUsage);FB.setUsage(T.DynamicDrawUsage);scheibe.setAttribute('lage',FA);scheibe.setAttribute('kraft',FB);
 const bodenStoff=new T.ShaderMaterial({uniforms:{zeit,bild,aura:aU.kraft,ort:aU.ort,stoss:aU.stoss},...mischung,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`attribute vec4 lage;attribute vec2 kraft;uniform vec3 ort;uniform float stoss,aura;varying vec2 q,k;void main(){q=position.xz;k=kraft;
   if(kraft.y<-.5){if(aura<.02){gl_Position=vec4(2.,2.,2.,1.);return;}q.y=-q.y;vec3 b=normalize(vec3(ort.x-cameraPosition.x,0.,ort.z-cameraPosition.z)),s=vec3(-b.z,0.,b.x);vec3 m=ort+b*.62+s*q.x*(1.80+stoss*.7)+vec3(0.,(q.y*.5+.5)*(3.40+stoss)+.02,0.);gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);return;}
   vec3 m=lage.xyz+position*lage.w;gl_Position=kraft.x<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(m,1.);}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit,aura;varying vec2 q,k;
  void wand(){float h=q.y*.5+.5,x=q.x+.10*sin(h*5.-zeit*1.3);vec2 a=vec2(x*.42,h*.62-zeit*.16),b=vec2(x*.95+.3,h*1.15-zeit*.31);float n=texture2D(bild,a).r,f=texture2D(bild,b+n*.10).g,z=texture2D(bild,b*2.1+vec2(0.,-zeit*.2)).r;
   float breit=mix(.80,.42,smoothstep(.1,1.,h)),k=1.-smoothstep(breit*.35,breit*1.18,abs(x)),leib=k*(1.-smoothstep(.38,.98,h))*smoothstep(0.,.10,h);float w=n*.50+f*.34+z*.16;
   float rauch=smoothstep(.41-leib*.20,.68-leib*.16,w+leib*.10)*leib*aura;if(rauch<.004)discard;float zunge=smoothstep(.47,.66,f*.6+z*.4)*smoothstep(.02,.35,rauch)*(1.-smoothstep(.55,1.,h));
   vec3 c=mix(vec3(.045,.012,.105),vec3(.30,.10,.70),smoothstep(.42,.70,w))*rauch+vec3(.46,.20,1.)*zunge*rauch*.70;gl_FragColor=vec4(c,rauch*.76);
  }
  void main(){if(k.y<-.5){wand();return;}float r=length(q);if(r>1.)discard;float w=atan(q.y,q.x)/6.2832;
   float n=texture2D(bild,vec2(w*2.+r*.35-zeit*.05,r*.55-zeit*.13)).r,f=texture2D(bild,vec2(w*3.-r*.6+zeit*.07,r*.8+zeit*.05)).g,kante=r+(n-.5)*.62;
   float al=(1.-smoothstep(.45,.92,kante))*k.x,glut=smoothstep(.40,.70,kante)*(1.-smoothstep(.70,.95,kante))*smoothstep(.40,.72,f)*k.y;
   float arm=smoothstep(.52,.74,texture2D(bild,vec2(w*4.+r*.9+zeit*.045,r*.30-zeit*.09)).g)*(1.-smoothstep(.55,1.,r))*smoothstep(.12,.35,r)*k.y;
   vec3 c=vec3(.016,.004,.034)*al+vec3(.34,.13,.76)*(glut*1.05+arm*.34)*k.x;gl_FragColor=vec4(c,min(1.,al*.90+glut*.14));
  }`});bodenStoff.name='Schleier Boden';const boden=new T.Mesh(scheibe,bodenStoff);boden.name='Bodenschatten';boden.frustumCulled=false;boden.renderOrder=3;g.add(boden);
 const lachen=[...Array(F)].map(()=>({x:0,y:0,z:0,r:1,k:0,ziel:0,glut:0,schnell:8}));
 const lache=(i,ort,r,ziel,glut=.5,schnell=8)=>{const l=lachen[i];if(ort){l.x=ort.x;l.y=ort.y;l.z=ort.z;}l.r=r;l.ziel=ziel;l.glut=glut;l.schnell=schnell;};
 // ---- Klingenspuren ----
 const P=11,UNTER=6,M=(P-1)*UNTER+1,sp=[0,1].map(()=>({a:[...Array(P)].map(()=>new T.Vector3()),b:[...Array(P)].map(()=>new T.Vector3()),n:0,kraft:0})),sGeo=new T.BufferGeometry(),sOrt=new T.BufferAttribute(new Float32Array(2*M*2*3),3),sUV=new T.BufferAttribute(new Float32Array(2*M*2*3),3),sIx=[];
 for(let k=0;k<2;k++)for(let i=0;i<M-1;i++){const a=(k*M+i)*2;sIx.push(a,a+1,a+2,a+1,a+3,a+2);}sOrt.setUsage(T.DynamicDrawUsage);sUV.setUsage(T.DynamicDrawUsage);sGeo.setAttribute('position',sOrt);sGeo.setAttribute('lage',sUV);sGeo.setIndex(sIx);
 const spurStoff=new T.ShaderMaterial({uniforms:{zeit,bild,siegel:{value:0}},...mischung,side:T.DoubleSide,vertexShader:`attribute vec3 lage;varying vec3 l;void main(){l=lage;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit,siegel;varying vec3 l;void main(){float t=l.x,v=l.y,k=l.z;if(k<.01)discard;float n=texture2D(bild,vec2(t*.9-zeit*.6,v*.7)).r,f=texture2D(bild,vec2(t*2.1,v*1.7+zeit*.3)).g;
   float kopf=smoothstep(0.,.02+.55*(1.-k),t),innen=mix(.0,.74,pow(t,.85)),q=clamp((v-innen)/(1.-innen),0.,1.),aus=pow(1.-t,1.25)*kopf;float leib=pow(q,1.25)*aus*smoothstep(.20+.32*t,.52+.30*t,n*.7+f*.45),rand=smoothstep(mix(.86,.95,t),.985,v)*(1.-smoothstep(.988,1.,v))*pow(1.-t,1.6)*kopf;
   float al=leib*k*mix(.62,.84,siegel);vec3 c=mix(vec3(.035,.012,.065),mix(vec3(.13,.05,.30),vec3(.36,.12,.92),siegel),smoothstep(.45,.80,f)*v)*al+mix(vec3(.20,.12,.36),vec3(.78,.52,1.),siegel)*rand*k*mix(.55,1.25,siegel);
   gl_FragColor=vec4(c,min(1.,al+rand*k*.30));
  }`});spurStoff.name='Schleier Spur';const spuren=new T.Mesh(sGeo,spurStoff);spuren.name='Klingenspuren';spuren.frustumCulled=false;spuren.renderOrder=8;spuren.visible=false;g.add(spuren);
 const paar=[new T.Vector3(),new T.Vector3()],cr=(p,i,t,z)=>{const a=p[Math.max(0,i-1)],b=p[i],c=p[Math.min(P-1,i+1)],d=p[Math.min(P-1,i+2)],t2=t*t,t3=t2*t;return z.set(...['x','y','z'].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)));},c1=new T.Vector3(),c2=new T.Vector3();
 function spur(dt,figur,an){ // an: 0..1 je Bild
  let sicht=false;for(let k=0;k<2;k++){const s=sp[k];s.kraft+=((an?1:0)-s.kraft)*(1-Math.exp(-dt*(an?40:13)));if(s.kraft<.02&&!an){s.n=0;s.kraft=0;for(let i=0;i<M*2;i++)sUV.setZ(k*M*2+i,0);sUV.needsUpdate=true;continue;}
   sicht=true;figur.klinge(k,figur.form,paar);s.l=paar[0].distanceTo(paar[1]);paar[1].sub(paar[0]).normalize();if(!s.n){for(let i=0;i<P;i++){s.a[i].copy(paar[0]);s.b[i].copy(paar[1]);}s.n=1;s.uhr=0;}
   else if((s.uhr=(s.uhr||0)+dt)<.0155){s.a[0].copy(paar[0]);s.b[0].copy(paar[1]);}
   else{s.uhr%=.0155;const a=s.a.pop(),b=s.b.pop();s.a.unshift(a.copy(paar[0]));s.b.unshift(b.copy(paar[1]));s.n=Math.min(P,s.n+1);}
   for(let j=0;j<M;j++){const i=Math.min(P-1,Math.floor(j/UNTER)),t=j/UNTER-i,o=(k*M+j)*2;cr(s.a,i,t,c1);cr(s.b,i,t,c2).normalize();const l=s.l;sOrt.setXYZ(o,c1.x+c2.x*l*.30,c1.y+c2.y*l*.30,c1.z+c2.z*l*.30);sOrt.setXYZ(o+1,c1.x+c2.x*l,c1.y+c2.y*l,c1.z+c2.z*l);const x=j/(M-1);sUV.setXYZ(o,x,0,s.kraft);sUV.setXYZ(o+1,x,1,s.kraft);}
   sOrt.needsUpdate=sUV.needsUpdate=true;}
  spuren.visible=sicht;spurStoff.uniforms.siegel.value=figur.form==='siegel'?1:0;
 }
 // ---- Nachbilder: eingefrorenes Skelett, dunkle Gestalt mit violettem Rand ----
 const geister=[];function geistBauen(figur,z=2){for(let i=0;i<z;i++){const sk=new T.Skeleton(figur.skelett.bones.map(()=>new T.Bone()),figur.skelett.boneInverses.map(m=>m.clone()));sk.computeBoneTexture();sk.update=()=>{};
   const us={bild,alter:{value:1},kraft:{value:1},fuss:{value:new T.Vector3()}},m=new T.ShaderMaterial({uniforms:us,...mischung,depthWrite:true,vertexShader:`#include <common>
#include <skinning_pars_vertex>
varying vec3 vN,vV,vO;uniform vec3 fuss;uniform float alter;void main(){
#include <skinbase_vertex>
#include <beginnormal_vertex>
#include <skinnormal_vertex>
#include <begin_vertex>
#include <skinning_vertex>
vec4 w=modelMatrix*vec4(transformed,1.);vO=w.xyz-fuss;w.y+=alter*alter*.18*fract(vO.x*3.7+vO.z*5.1);vec4 mv=viewMatrix*w;vN=normalize(normalMatrix*objectNormal);vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
    fragmentShader:`uniform sampler2D bild;uniform float alter,kraft;varying vec3 vN,vV,vO;void main(){float n=texture2D(bild,vec2(vO.x+vO.z*.8,vO.y*.62-alter*.3)*.9).r*.65+texture2D(bild,vec2(vO.z-vO.x*.6,vO.y)*2.1).g*.35;if(n<alter*.95)discard;
     float r=pow(1.-abs(dot(normalize(vN),normalize(vV))),1.7),al=(.42+.30*r)*(1.-alter)*kraft;gl_FragColor=vec4(vec3(.014,.004,.030)*al+vec3(.40,.16,.82)*r*(1.-alter)*(1.-alter)*kraft*.95,al);
    }`});m.name='Schleier Nachbild';const n=new T.SkinnedMesh(figur.geistGeo.grund,m);n.bindMode='detached';n.bind(sk,figur.netze.grund.bindMatrix);n.bindMatrixInverse.identity();n.frustumCulled=false;n.visible=false;n.renderOrder=5;n.matrixAutoUpdate=false;g.add(n);geister.push({n,sk,us,uhr:9,dauer:.4});}}
 let gi=0;function nachbild(figur,{dauer=.42,kraft=1}={}){const x=geister[gi++%geister.length];if(!x)return;figur.skelett.update();x.sk.boneMatrices.set(figur.skelett.boneMatrices);if(x.sk.boneTexture)x.sk.boneTexture.needsUpdate=true;x.n.geometry=figur.geistGeo[figur.form]||figur.geistGeo.grund;x.uhr=0;x.dauer=dauer;x.us.kraft.value=kraft;x.us.fuss.value.copy(figur.u.fuss.value);x.n.visible=true;}
 // ---- Schattenrippen: fünf Bögen je Seite als echte Körper. Jede hängt an ihrem Wirbel, ist am Ansatz dick, läuft spitz aus und löst sich in Rauch auf ----
 const rippen=new T.Group();rippen.name='Schattenrippen';rippen.visible=false;const rU={zeit,bild,wuchs:{value:0},hell:{value:1}};rippen.material={uniforms:rU};
 const RI=[[1,.60,.66,.10,.10],[2,.76,.46,.11,.16],[3,.82,.20,.10,.20],[5,.74,-.02,.09,.20],[7,.56,-.20,.07,.16]]; // Wirbel, Weite, Anstieg, Durchhang, Schwung nach hinten
 const skinTeile='#include <common>\n#include <skinning_pars_vertex>\nuniform float zeit,wuchs;',atem=`float at=zeit*1.5+k*1.3;c.y+=sin(at)*.026*u*u+sin(zeit*2.3+k*2.1)*.012*u;c.z+=sin(zeit*1.2+k*2.7)*.045*u*u;`;
 const rippStoff=new T.ShaderMaterial({uniforms:rU,...mischung,depthWrite:true,vertexShader:skinTeile+`attribute vec3 mitte;attribute vec3 lage;varying vec3 l,vN,vV;varying float vH;void main(){float u=lage.x,k=lage.z;
#include <skinbase_vertex>
   vec3 c=mitte,o=position-mitte;${atem}float dick=clamp((wuchs*1.16-u)*5.,0.,1.);o*=dick*(1.+.075*sin(at-u*2.6));
   vec3 transformed=c+o,objectNormal=normal;
#include <skinnormal_vertex>
#include <skinning_vertex>
   vec4 mv=modelViewMatrix*vec4(transformed,1.);l=lage;vN=normalMatrix*objectNormal;vH=normalize((modelMatrix*vec4(objectNormal,0.)).xyz).y;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit,wuchs,hell;varying vec3 l,vN,vV;varying float vH;void main(){float u=l.x;if(u>wuchs*1.16)discard;vec2 q=vec2(u*.62-zeit*.07+l.z*.37,l.y*1.0+u*.35+l.z*.21);float n=texture2D(bild,q).r,f=texture2D(bild,vec2(q.x*2.2-zeit*.10,q.y*2.+.4)).g;
   float unten=smoothstep(.15,.5,abs(fract(l.y+.5)-.5)*2.-.0),weg=smoothstep(.42,1.05,u)*.60+unten*smoothstep(.12,.5,u)*.40;if(n*.62+f*.38<weg*.92-.02)discard;
   float r=1.-abs(dot(normalize(vN),normalize(vV))),rand=pow(r,2.9)*(.55+.9*smoothstep(.35,.65,f)),ader=smoothstep(.56,.74,f)*(.35+.65*u),wurzel=exp(-u*u*46.),brand=smoothstep(.16,.0,n*.62+f*.38-weg*.92)*step(.02,weg);
   vec3 c=mix(vec3(.020,.006,.052),vec3(.115,.046,.290),pow(.5+.5*vH,1.6))*(.6+.8*n)+vec3(.150,.052,.420)*smoothstep(.30,.72,n)*(1.-u*.55)*hell;
   c+=vec3(.40,.15,.98)*(rand*(.80+.6*n)+ader*.42+brand*.80)*hell+vec3(.46,.30,1.)*(wurzel*.55+pow(r,6.)*.70)*hell;float al=mix(.96,.70,smoothstep(.45,1.,u));gl_FragColor=vec4(c*al,al);
  }`});rippStoff.name='Schleier Rippen';
 const saumStoff=new T.ShaderMaterial({uniforms:rU,...mischung,side:T.DoubleSide,vertexShader:skinTeile+`attribute vec3 zug;attribute vec4 lage;varying vec3 l;void main(){float u=lage.x,k=lage.z;
#include <skinbase_vertex>
   vec3 c=position;${atem}vec3 transformed=c;
#include <skinning_vertex>
   vec4 mv=modelViewMatrix*vec4(transformed,1.);vec4 z4=vec4(zug,0.);mat4 sm=bindMatrixInverse*boneMatX*bindMatrix;vec3 d=normalize((modelViewMatrix*(sm*z4)).xyz),s=normalize(cross(d,normalize(-mv.xyz)));mv.xyz+=s*lage.y*lage.w*(1.+.12*sin(zeit*2.4+k*5.+u*7.));mv.y+=lage.w*.45*u*max(0.,lage.y);l=vec3(u,lage.y,k);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit,wuchs,hell;varying vec3 l;void main(){float u=l.x,q=abs(l.y),an=smoothstep(u-.02,u+.14,wuchs*1.16);if(an<.01)discard;float n=texture2D(bild,vec2(u*.9-zeit*.20+l.z*.31,l.y*.30-zeit*.05+l.z*.17)).r,f=texture2D(bild,vec2(u*2.1-zeit*.33,l.y*.6+l.z*.4)).g;
   float al=pow(1.-q,1.5)*smoothstep(.30,.72,n*.6+f*.45+(1.-q)*.10)*an*(1.-smoothstep(.72,1.,u))*mix(.55,.95,u);gl_FragColor=vec4(mix(vec3(.035,.010,.080),vec3(.42,.16,.95),smoothstep(.40,.75,f)*(.45+.55*(1.-q)))*al*hell,al*.62);
  }`});saumStoff.name='Schleier Rippenrauch';
 function rippenBinden(figur){for(const o of [...rippen.children]){o.geometry.dispose();rippen.remove(o);}
  const p=[],no=[],mi=[],la=[],si=[],sw=[],ix=[],p2=[],zu=[],l2=[],s2=[],w2=[],i2=[],S=18,Q=8,kn=figur.skelett.bones.map(b=>b.name),v=new T.Vector3(),t=new T.Vector3(),h=new T.Vector3(),b=new T.Vector3(),x=new T.Vector3();
  for(const m of [1,-1])RI.forEach(([wi,L,an,ha,hi],k)=>{const o=figur.rig.l('wirbel_'+wi),bi=kn.indexOf('wirbel_'+wi),ph=k+(m>0?0:.5),f=(u,z)=>z.set(m*(.012+L*Math.sin(u*1.62)/Math.sin(1.62)),o.y+.012+an*Math.pow(u,1.75)-ha*Math.sin(u*Math.PI),o.z-.035-hi*Math.sin(Math.min(1,u*1.12)*Math.PI*.9)+.16*u*u);
   for(let i=0;i<=S;i++){const u=i/S;f(Math.max(0,u-.01),t);f(Math.min(1,u+.01),v);t.subVectors(v,t).normalize();f(u,v);b.set(0,0,1).addScaledVector(t,-t.z).normalize();h.crossVectors(b,t).multiplyScalar(m).normalize();
    const g=(.20+.80*Math.sin(Math.min(1,u*3.4+.03)*Math.PI/2))*Math.pow(1-u*.985,1.12),hoch=.070*g*(1-.05*k)+.0015,tief=.040*g+.001,a=p.length/3;
    for(let j=0;j<Q;j++){const w=j/Q*Math.PI*2,c=Math.cos(w),s=Math.sin(w),sch=c>0?1.30:.85,s1=s*Math.pow(Math.abs(s),.55);x.copy(v).addScaledVector(h,c*hoch*sch).addScaledVector(b,s1*tief);p.push(x.x,x.y,x.z);x.set(0,0,0).addScaledVector(h,c*.75).addScaledVector(b,s*1.15).normalize();no.push(x.x,x.y,x.z);mi.push(v.x,v.y,v.z);la.push(u,j/Q,ph);si.push(bi,0,0,0);sw.push(1,0,0,0);
     if(i<S){const j2=(j+1)%Q,A=a+j,B=a+j2;m>0?ix.push(A,B,A+Q,B,B+Q,A+Q):ix.push(A,A+Q,B,B,A+Q,B+Q);}}
    const a2=p2.length/3;for(const s of [-1,1]){p2.push(v.x,v.y,v.z);zu.push(t.x,t.y,t.z);l2.push(u,s,ph,.17*(.45+.55*Math.sin(Math.min(1,u*1.6)*Math.PI/2))*(1-.35*u));s2.push(bi,0,0,0);w2.push(1,0,0,0);}if(i<S)i2.push(a2,a2+1,a2+2,a2+1,a2+3,a2+2);}});
  const geo=(o,i)=>{const g=new T.BufferGeometry();for(const [n,a,z] of o)g.setAttribute(n,n==='skinIndex'?new T.Uint16BufferAttribute(a,z):new T.Float32BufferAttribute(a,z));g.setIndex(i);return g;};
  const n0=figur.netze.grund,teile=[[geo([['position',p,3],['normal',no,3],['mitte',mi,3],['lage',la,3],['skinIndex',si,4],['skinWeight',sw,4]],ix),rippStoff,6,'Rippen'],[geo([['position',p2,3],['zug',zu,3],['lage',l2,4],['skinIndex',s2,4],['skinWeight',w2,4]],i2),saumStoff,5,'Rippenrauch']];
  for(const [g,st,ro,na] of teile){const o=new T.SkinnedMesh(g,st);o.name=na;o.frustumCulled=false;o.renderOrder=ro;o.bind(figur.skelett,n0.bindMatrix);rippen.add(o);}
  n0.parent.add(rippen);rippen.position.copy(n0.position);rippen.quaternion.copy(n0.quaternion);rippen.scale.copy(n0.scale);
 }
 const auraSetzen=(ort,kraft,stoss=0)=>{if(ort)aU.ort.value.copy(ort);aU.kraft.value=kraft;aU.stoss.value=stoss;auraDa=kraft>.02;};
 // ---- Schattenklingen des Todesstoßes: brechen sternförmig aus dem Ziel ----
 const ZACK=9,stoss=(()=>{const p=[],l=[],ix=[];for(let k=0;k<ZACK;k++){const o=p.length/3;for(const [a,b] of [[0,-1],[0,1],[.45,-1],[.45,1],[1,0]]){p.push(a,b,0);l.push(k,zf());}ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('lage',new T.Float32BufferAttribute(l,2));geo.setIndex(ix);
  const m=new T.ShaderMaterial({uniforms:{alter:{value:9},richt:{value:new T.Vector3(0,0,1)},gross:{value:1},kranz:{value:0}},...mischung,side:T.DoubleSide,vertexShader:`attribute vec2 lage;uniform float alter,gross,kranz;uniform vec3 richt;varying vec2 q;varying float vA;void main(){float k=lage.x,z=fract(sin(k*12.9898)*43758.5),y=fract(sin(k*78.233)*12543.1);float w=k/9.*6.2832+z*.5;vec3 d;if(kranz>.5)d=normalize(vec3(sin(w),.55+.75*z,cos(w)));else{vec3 s=normalize(vec3(-richt.z,0.,richt.x));d=normalize(richt*(.95+.5*z)+s*sin(w)*.95+vec3(0.,1.,0.)*(cos(w)*.75+.18));}
    float raus=1.-pow(1.-clamp(alter/.10,0.,1.),3.),weg=smoothstep(.22,.55,alter),L=(1.0+.85*y)*gross*raus;vec3 m=(modelMatrix*vec4(0.,0.,0.,1.)).xyz+d*(position.x*L+weg*.3+kranz*.38);vec3 b=normalize(cross(d,normalize(cameraPosition-m)));m+=b*position.y*.085*gross*(position.x<.1?.35:1.)*(1.-weg);q=position.xy;vA=1.-weg;gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);}`,
   fragmentShader:`varying vec2 q;varying float vA;void main(){float k=1.-abs(q.y),r=smoothstep(.0,.5,k);vec3 c=mix(vec3(.62,.34,1.),vec3(.030,.006,.060),smoothstep(.15,.75,k));gl_FragColor=vec4(c*vA*(.35+.65*r),vA*r*.92);
   }`});m.name='Schleier Todesstoß';const o=new T.Mesh(geo,m);o.name='Schattenklingen';o.frustumCulled=false;o.renderOrder=8;o.visible=false;g.add(o);return o;})();
 function klingen(ort,richt,gross=1){stoss.position.copy(ort);stoss.updateMatrixWorld();stoss.material.uniforms.alter.value=0;stoss.material.uniforms.kranz.value=richt?0:1;if(richt)stoss.material.uniforms.richt.value.copy(richt);stoss.material.uniforms.gross.value=gross;stoss.visible=true;}
 function tick(dt){uhr+=dt;zeit.value=uhr;if(uhr>900&&uhr>letzter){uhr=0;letzter=-99;for(let i=0;i<N;i++)A[2].setX(i,-99);A[2].needsUpdate=true;}
  rauchNetz.visible=uhr<=letzter;let sicht=false;lachen.forEach((l,i)=>{l.k+=(l.ziel-l.k)*(1-Math.exp(-dt*l.schnell));if(l.k>.004)sicht=true;else l.k=0;FA.setXYZW(i,l.x,l.y+.035,l.z,l.r*(.55+.45*Math.min(1,l.k*1.2)));FB.setXY(i,l.k,l.glut);});if(sicht||boden.visible)FA.needsUpdate=FB.needsUpdate=true;boden.visible=sicht||auraDa;
  for(const x of geister){if(!x.n.visible)continue;x.uhr+=dt;const a=x.uhr/x.dauer;x.us.alter.value=Math.min(1,a);if(a>=1)x.n.visible=false;}
  if(stoss.visible){const a=stoss.material.uniforms.alter;a.value+=dt;if(a.value>.56)stoss.visible=false;}}
 function ruhe(){for(const l of lachen)l.k=l.ziel=0;for(const x of geister)x.n.visible=false;for(const s of sp){s.n=0;s.kraft=0;}spuren.visible=stoss.visible=auraDa=false;aU.kraft.value=0;for(let i=0;i<N;i++)A[2].setX(i,-99);A[2].needsUpdate=true;letzter=-99;}
 return {g,tick,hauch,wolke,schemen,lache,lachen,spur,geistBauen,nachbild,geister,rippen,rippenBinden,auraSetzen,klingen,ruhe,
  probe(an,ort,figur){if(an){if(figur){figur.netze.grund.visible=true;if(figur.netze.siegel)figur.netze.siegel.visible=true;}this.wolke(ort,4,{leben:9});for(let i=0;i<2;i++)lachen[i].k=lachen[i].ziel=.5;lache(0,ort,1,.5);if(figur){nachbild(figur,{dauer:9});}klingen(ort,new T.Vector3(0,0,1));auraSetzen(ort,1);spuren.visible=true;rippen.visible=true;tick(.01);spuren.visible=true;}else{ruhe();rippen.visible=false;figur?.zeige();}}};
}
