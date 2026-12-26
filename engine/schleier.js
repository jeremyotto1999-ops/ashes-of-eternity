// Die Schleierpirsch (dritter Held, Entwurf) ab V. 0.9.44: Figur, eigene Bewegungen, Umhang und Schal als Federketten,
// Auflösen in Schatten, Tarnung, Nachbilder, Klingenspuren, Schattenrippen, Rauch. Keine Lichter, alles wird beim Laden gebaut.
import {rigLesen,bewegungen} from './totenweg-bewegung.js';
import {plan,tempo,KETTEN as KETTENNAME} from './schleier-plan.js';
export const DATEIEN={grund:'assets/figuren/schleier.glb',siegel:'assets/figuren/schleier-siegel.glb'};
export const GROESSE=1.16;
// Kette: Name, Glieder, Halt am Eltern-Gelenk, Steifheit je Glied, Reibung, Gewicht, Kapselabstand
const BAENDER=[['umh_l_a',3,.16,.90,1],['umh_l_b',3,.16,.90,1],['umh_r_a',3,.16,.90,1],['umh_r_b',3,.16,.90,1],['schal',6,.045,.955,.34],['lende',3,.15,.90,1]];
const ENDEN={umh:.46,schal:.17,lende:.16};
export const VIOLETT={dunkel:0x2a0a4a,mitte:0x7b2fd6,hell:0xb57cff};
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
export const WEICH={weg:.055,zurueck:.20,ganz:.36};
export const fluss=t=>t<WEICH.zurueck?ss(0,WEICH.weg,t):1-ss(WEICH.zurueck,WEICH.ganz,t);

const N3=`float sch_h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
float sch_n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(sch_h(i),sch_h(i+vec3(1.,0.,0.)),f.x),mix(sch_h(i+vec3(0.,1.,0.)),sch_h(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(sch_h(i+vec3(0.,0.,1.)),sch_h(i+vec3(1.,0.,1.)),f.x),mix(sch_h(i+vec3(0.,1.,1.)),sch_h(i+vec3(1.)),f.x),f.y),f.z);}\n`;

export async function schleierBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEIEN.grund),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Schleierpirsch';gruppe.add(modell);
 // Alle Formen teilen sich ein Skelett: Beim Verwandeln läuft die Bewegung ohne Bruch weiter.
 const u={fort:{value:0},art:{value:0},zieh:{value:new T.Vector3()},fuss:{value:new T.Vector3()},tarn:{value:0},saum:{value:0},zeit:{value:0},form:{value:0}};
 const netze={grund:null,siegel:null},werfer={grund:null,siegel:null};let geistGeo={};
 function stoff(m,siegel){m=m.clone();m.envMapIntensity=.6;m.side=T.DoubleSide;m.userData.eigen82=m.userData.fremd=true;m.emissiveIntensity=siegel?1.0:.95;
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{schFort:u.fort,schArt:u.art,schZieh:u.zieh,schFuss:u.fuss,schTarn:u.tarn,schSaum:u.saum,schZeit:u.zeit,schForm:u.form,schSiegel:{value:siegel?1:0}});
   s.vertexShader='uniform float schFort,schArt;uniform vec3 schZieh,schFuss;varying vec3 vSch;\n'+N3+s.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
   vSch=(modelMatrix*vec4(transformed,1.)).xyz-schFuss;if(schFort>.001&&schArt<.5){float fk=sch_n(vSch*4.+3.);vec3 fz=schZieh*schFort*(.10+.55*fk*fk);fz.y-=schFort*.34*clamp(vSch.y,0.,2.)*(.5+.5*fk);
    mvPosition.xyz+=(viewMatrix*vec4(fz,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}`);
   s.fragmentShader='uniform float schFort,schArt,schTarn,schSaum,schZeit,schForm,schSiegel;varying vec3 vSch;\n'+N3+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
   float schGlut=0.;
   if(schForm>.001&&schForm<.999){float w=sch_n(vSch*vec3(7.,4.,7.)-vec3(0.,schZeit*2.,0.))*.62+sch_n(vSch*19.)*.38,h=vSch.y/2.25,g=schForm*1.34-.17,d=(g-h-(w-.5)*.30)*(schSiegel>.5?1.:-1.);if(d<0.)discard;schGlut=1.-smoothstep(0.,.075,d);}
   else if(schSiegel>.5?schForm<.5:schForm>.5)discard;
   if(schFort>.001){vec3 q=vSch*vec3(1.,.5,1.);float w=sch_n(q*8.-vec3(0.,schZeit*1.5,0.))*.6+sch_n(q*23.)*.4,d=schArt<.5?smoothstep(.12,.88,w)-schFort*1.03:vSch.y/2.25+(w-.5)*.34-(schFort*1.36-.18);if(d<0.)discard;schGlut=max(schGlut,1.-smoothstep(0.,schArt<.5?.22:.085,d));}
   float schT=0.;if(schTarn>.001){float w=sch_n(vSch*vec3(9.,3.5,9.)-vec3(0.,schZeit*1.1,0.));schT=clamp(schTarn*1.75-vSch.y/2.25*.75+(w-.5)*.35*(1.-schTarn),0.,1.);if(w<schT*.34)discard;schGlut=max(schGlut,pow(4.*schT*(1.-schT),5.)*smoothstep(.40,.74,w)*.9);}
   diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.012,.004,.022),max(schGlut*.9,schT*.94));`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   totalEmissiveRadiance*=1.-.62*schT;totalEmissiveRadiance+=vec3(.36,.13,.90)*schGlut*schGlut*(schFort>.001&&schArt<.5?.38:1.)*(.55+.45*schSiegel);`)
   .replace('#include <opaque_fragment>',`float schRand=pow(1.-clamp(abs(dot(normalize(normal),normalize(vViewPosition))),0.,1.),2.6);
   outgoingLight+=vec3(.30,.115,.86)*schRand*(schSaum*.42+schT*1.3)+vec3(.30,.36,.50)*schRand*schRand*.34*(1.-schT);
   #include <opaque_fragment>`);};
  m.customProgramCacheKey=()=>'schleierpirsch';return m;}
 function einsetzen(quelle,form){
  const teile=[];quelle.traverse(o=>{if(o.isSkinnedMesh)teile.push(o);});teile.sort((a,b)=>b.geometry.index.count-a.geometry.index.count);const [haupt,schatten]=teile;
  for(const n of teile){n.frustumCulled=false;n.name='Schleier '+form+(n===haupt?'':' Schatten');}
  haupt.material=stoff(haupt.material,form==='siegel');haupt.castShadow=!schatten;haupt.receiveShadow=true;netze[form]=haupt;geistGeo[form]=(schatten||haupt).geometry;
  if(schatten){schatten.material=new T.MeshBasicMaterial({colorWrite:false,depthWrite:false});schatten.material.name='Schleier Schattenwerfer';schatten.castShadow=true;schatten.receiveShadow=false;werfer[form]=schatten;}
  return teile;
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
 // ---- Federketten ----
 modell.updateMatrixWorld(true);const v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),fq=new T.Quaternion(),m4=new T.Matrix4();
 const ketten=BAENDER.map(([n,z,halt,reib,schwer])=>{const g=[...Array(z)].map((_,i)=>K(`${n}_${i}`)),p=g.map(b=>rig.l(b.name).clone()),art=n.split('_')[0];
  const e=p.at(-1).clone().add(p.at(-1).clone().sub(p.at(-2)).normalize().multiplyScalar(ENDEN[art]));p.push(e);const el=g[0].parent,o=rig.l(el.name);
  return {n,art,g,el,halt,reib,schwer,ruhe:p.map(a=>a.clone().sub(o)),lang:p.slice(1).map((a,i)=>a.distanceTo(p[i])),richt:p.slice(1).map((a,i)=>a.clone().sub(p[i]).normalize()),x:p.map(a=>a.clone()),alt:p.map(a=>a.clone())};});
 const beine=['l','r'].map(s=>[K('thigh_'+s),K('calf_'+s),K('foot_'+s)]),bp=beine.map(()=>[new T.Vector3(),new T.Vector3(),new T.Vector3()]),ruhe=new T.Vector3(),eq=new T.Quaternion(),ort=new T.Vector3(),wind=new T.Vector3();
 let frisch=true,rest=0,uhr=0;
 const kapsel=(p,a,b,r)=>{w.subVectors(b,a);const t=Math.max(0,Math.min(1,v.subVectors(p,a).dot(w)/w.lengthSq()));v.copy(a).addScaledVector(w,t);const dx=p.x-v.x,dy=p.y-v.y,dz=p.z-v.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<r&&d>1e-5){const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;}};
 function federn(dt,luft,sieg){
  modell.updateWorldMatrix(true,true);const mass=gruppe.getWorldScale(v).x;modell.getWorldQuaternion(fq);const grund=u.fuss.value.y+.03;
  beine.forEach((b,i)=>b.forEach((k,j)=>bp[i][j].setFromMatrixPosition(k.matrixWorld)));
  rest=Math.min(rest+dt,.05);const h=1/60;let r=0;while(rest>=h*.999&&r<3){rest-=h;r++;}if(frisch)r=1;
  // Schal weht zur Seite, der Umhang nur leicht
  wind.set(Math.sin(uhr*.7)*.4+.9,.55+.35*Math.sin(uhr*1.9),-.55).applyQuaternion(fq);
  for(const c of ketten){if(!sieg&&c.art!=='umh')continue;const n=c.g.length;c.el.getWorldQuaternion(eq);ort.setFromMatrixPosition(c.el.matrixWorld);
   const halbes=q3.copy(fq).slerp(eq,c.art==='schal'?.35:.45);
   for(let s=0;s<Math.max(1,r);s++){
    for(let i=0;i<=n;i++){ruhe.copy(c.ruhe[i]).multiplyScalar(mass).applyQuaternion(i?halbes:eq).add(ort);
     if(frisch||c.x[i].distanceToSquared(ruhe)>5){c.x[i].copy(ruhe);c.alt[i].copy(ruhe);}
     if(!i){c.x[0].copy(ruhe);continue;}if(!r)continue;const p=c.x[i],a=c.alt[i],zug=c.halt/(1+.7*(i-1));v.copy(p);
     p.x+=(p.x-a.x)*c.reib;p.y+=(p.y-a.y)*c.reib-9.8*h*h*.55*c.schwer;p.z+=(p.z-a.z)*c.reib;a.copy(v);p.lerp(ruhe,zug);
     const kraft=(c.art==='schal'?.00235:.00016)*luft*i;p.addScaledVector(wind,kraft*(.7+.5*Math.sin(uhr*3.1+i*1.1)));p.y+=Math.sin(uhr*4.3-i*1.25)*.0011*i*(c.art==='schal'?1.3:.16);
     if(c.art!=='schal')for(const b of bp){kapsel(p,b[0],b[1],.150*mass);kapsel(p,b[1],b[2],.115*mass);}
     else kapsel(p,bp[0][0],ort,.20*mass);
     if(p.y<grund)p.y=grund;}
    for(let k=0;k<2;k++)for(let i=0;i<n;i++){const l=c.lang[i]*mass;v.subVectors(c.x[i+1],c.x[i]);const d=v.length()||1e-5;c.x[i+1].addScaledVector(v,(l-d)/d);}
   }
   for(let i=0;i<n;i++){const b=c.g[i];b.parent.getWorldQuaternion(q2);v.subVectors(c.x[i+1],c.x[i]).normalize();w.copy(c.richt[i]).applyQuaternion(fq);q.setFromUnitVectors(w,v).multiply(fq);b.quaternion.copy(q2.invert().multiply(q));b.updateWorldMatrix(false,false);}
  }
  frisch=false;
 }
 // ---- Klingen: Wurzel und Spitze in der Welt ----
 const waffen=['l','r'].map(s=>K('waffe_'+s)),KL={grund:[[0,0,.07],[0,0,.439]],siegel:[[0,0,.10],[.10,0,.70]]};
 const klinge=(i,form,ziel)=>{const [a,b]=KL[form],m=i?-1:1;ziel[0].set(a[0]*m,a[1],a[2]).applyMatrix4(waffen[i].matrixWorld);ziel[1].set(b[0]*m,b[1],b[2]).applyMatrix4(waffen[i].matrixWorld);return ziel;};
 const zeige=()=>{const f=u.form.value,g=f<.999,s=f>.001&&!!netze.siegel,voll=u.fort.value<.985;netze.grund.visible=g&&voll;if(netze.siegel)netze.siegel.visible=s&&voll;const wirft=u.fort.value<.5&&u.tarn.value<.9;if(werfer.grund)werfer.grund.visible=f<.5&&wirft;if(werfer.siegel)werfer.siegel.visible=f>=.5&&wirft;};
 function nach(dt,{luft=.5}={}){
  uhr+=dt;u.zeit.value=uhr%512;gruppe.getWorldPosition(u.fuss.value);
  for(const [p,a] of platten)p.quaternion.identity().slerp(a.quaternion,.55);
  federn(dt,luft,u.form.value>.001);zeige();
  const puls=.5+.5*Math.sin(uhr*2.2);netze.grund.material.emissiveIntensity=(.82+.20*puls)*(1+glut);if(netze.siegel)netze.siegel.material.emissiveIntensity=(.92+.16*puls)*(1+.8*glut);
 }
 let glut=0;
 return {gruppe,modell,mixer,clips,akt,u,netze,skelett,ketten,geistGeo,siegelLaden,spiele,nach,klinge,zeige,knochen:K,tempo:n=>tempo(n)*GROESSE,frisch(){frisch=true;},
  set glut(x){glut=x;},get glut(){return glut;},get name(){return name;},get aktion(){return jetzt;},get form(){return u.form.value>.5?'siegel':'grund';},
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
 const N=88,ecke=new T.InstancedBufferGeometry();ecke.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));ecke.setIndex([0,1,2,0,2,3]);ecke.instanceCount=N;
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
    float hell=smoothstep(.50,.78,f2+.22*n)*(1.-vT);gl_FragColor=vec4(mix(vec3(.022,.006,.045),vec3(.27,.10,.54),hell*(.35+.65*vS))*al*1.15,al);}
  }`});rauchStoff.name='Schleier Rauch';
 const rauchNetz=new T.Mesh(ecke,rauchStoff);rauchNetz.name='Schattenrauch';rauchNetz.frustumCulled=false;rauchNetz.renderOrder=7;g.add(rauchNetz);let platz=0,letzter=-99;
 // art 0 Rauch, 1 Funke
 function hauch(x,y,z,{vx=0,vy=0,vz=0,gross=.4,leben=.8,steigt=.25,staerke=.6,funke=0}={}){const i=platz++%N;A[0].setXYZ(i,x,y,z);A[1].setXYZ(i,vx,vy,vz);A[2].setXYZW(i,uhr,leben,gross,zf());A[3].setXYZW(i,funke,steigt,staerke,0);for(const a of A)a.needsUpdate=true;letzter=Math.max(letzter,uhr+leben);}
 function wolke(ort,n,{streu=.35,hoch=1.6,unten=.1,weg=.6,...o}={}){for(let i=0;i<n;i++){const w=zf()*6.283,r=Math.sqrt(zf())*streu,x=Math.sin(w),z=Math.cos(w);hauch(ort.x+x*r,ort.y+unten+zf()*hoch,ort.z+z*r,{vx:x*weg*(.4+zf()),vy:(zf()-.3)*weg*.6,vz:z*weg*(.4+zf()),...o,gross:(o.gross||.4)*(.7+.6*zf()),leben:(o.leben||.8)*(.7+.6*zf())});}}
 // ---- Bodenschatten: bis zu vier Lachen ----
 const F=4,scheibe=new T.InstancedBufferGeometry(),kreis=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);scheibe.setAttribute('position',kreis.attributes.position);scheibe.setIndex(kreis.index);scheibe.instanceCount=F;const FA=new T.InstancedBufferAttribute(new Float32Array(F*4),4),FB=new T.InstancedBufferAttribute(new Float32Array(F*2),2);FA.setUsage(T.DynamicDrawUsage);FB.setUsage(T.DynamicDrawUsage);scheibe.setAttribute('lage',FA);scheibe.setAttribute('kraft',FB);
 const bodenStoff=new T.ShaderMaterial({uniforms:{zeit,bild},...mischung,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`attribute vec4 lage;attribute vec2 kraft;varying vec2 q,k;void main(){q=position.xz;k=kraft;vec3 m=lage.xyz+position*lage.w;gl_Position=kraft.x<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(m,1.);}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit;varying vec2 q,k;void main(){float r=length(q);if(r>1.)discard;float w=atan(q.y,q.x)/6.2832;
   float n=texture2D(bild,vec2(w*2.+r*.35-zeit*.05,r*.55-zeit*.13)).r,f=texture2D(bild,vec2(w*3.-r*.6+zeit*.07,r*.8+zeit*.05)).g,kante=r+(n-.5)*.62;
   float al=(1.-smoothstep(.45,.92,kante))*k.x,glut=smoothstep(.40,.70,kante)*(1.-smoothstep(.70,.95,kante))*smoothstep(.40,.72,f)*k.y;
   vec3 c=vec3(.016,.004,.034)*al+vec3(.34,.13,.70)*glut*.8*k.x;gl_FragColor=vec4(c,min(1.,al*.86+glut*.12));
  }`});bodenStoff.name='Schleier Boden';const boden=new T.Mesh(scheibe,bodenStoff);boden.name='Bodenschatten';boden.frustumCulled=false;boden.renderOrder=3;g.add(boden);
 const lachen=[...Array(F)].map(()=>({x:0,y:0,z:0,r:1,k:0,ziel:0,glut:0,schnell:8}));
 const lache=(i,ort,r,ziel,glut=.5,schnell=8)=>{const l=lachen[i];if(ort){l.x=ort.x;l.y=ort.y;l.z=ort.z;}l.r=r;l.ziel=ziel;l.glut=glut;l.schnell=schnell;};
 // ---- Klingenspuren ----
 const P=12,UNTER=4,M=(P-1)*UNTER+1,sp=[0,1].map(()=>({a:[...Array(P)].map(()=>new T.Vector3()),b:[...Array(P)].map(()=>new T.Vector3()),n:0,kraft:0})),sGeo=new T.BufferGeometry(),sOrt=new T.BufferAttribute(new Float32Array(2*M*2*3),3),sUV=new T.BufferAttribute(new Float32Array(2*M*2*3),3),sIx=[];
 for(let k=0;k<2;k++)for(let i=0;i<M-1;i++){const a=(k*M+i)*2;sIx.push(a,a+1,a+2,a+1,a+3,a+2);}sOrt.setUsage(T.DynamicDrawUsage);sUV.setUsage(T.DynamicDrawUsage);sGeo.setAttribute('position',sOrt);sGeo.setAttribute('lage',sUV);sGeo.setIndex(sIx);
 const spurStoff=new T.ShaderMaterial({uniforms:{zeit,bild,siegel:{value:0}},...mischung,side:T.DoubleSide,vertexShader:`attribute vec3 lage;varying vec3 l;void main(){l=lage;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit,siegel;varying vec3 l;void main(){float t=l.x,v=l.y,k=l.z;if(k<.01)discard;float n=texture2D(bild,vec2(t*.9-zeit*.6,v*.7)).r,f=texture2D(bild,vec2(t*2.1,v*1.7+zeit*.3)).g;
   float leib=smoothstep(0.,.55,v)*pow(1.-t,1.3)*smoothstep(.22,.62,n+.34*(1.-t)),rand=smoothstep(.80,.97,v)*(1.-smoothstep(.985,1.,v))*pow(1.-t,1.7);
   float al=leib*k*mix(.50,.74,siegel);vec3 c=mix(vec3(.035,.012,.065),mix(vec3(.13,.05,.30),vec3(.36,.12,.92),siegel),smoothstep(.45,.80,f)*v)*al+mix(vec3(.20,.12,.36),vec3(.78,.52,1.),siegel)*rand*k*mix(.55,1.25,siegel);
   gl_FragColor=vec4(c,min(1.,al+rand*k*.30));
  }`});spurStoff.name='Schleier Spur';const spuren=new T.Mesh(sGeo,spurStoff);spuren.name='Klingenspuren';spuren.frustumCulled=false;spuren.renderOrder=8;spuren.visible=false;g.add(spuren);
 const paar=[new T.Vector3(),new T.Vector3()],cr=(p,i,t,z)=>{const a=p[Math.max(0,i-1)],b=p[i],c=p[Math.min(P-1,i+1)],d=p[Math.min(P-1,i+2)],t2=t*t,t3=t2*t;return z.set(...['x','y','z'].map(k=>.5*(2*b[k]+(c[k]-a[k])*t+(2*a[k]-5*b[k]+4*c[k]-d[k])*t2+(3*b[k]-a[k]-3*c[k]+d[k])*t3)));},c1=new T.Vector3();
 function spur(dt,figur,an){ // an: 0..1 je Bild
  let sicht=false;for(let k=0;k<2;k++){const s=sp[k];s.kraft+=((an?1:0)-s.kraft)*(1-Math.exp(-dt*(an?40:13)));if(s.kraft<.02&&!an){s.n=0;s.kraft=0;for(let i=0;i<M*2;i++)sUV.setZ(k*M*2+i,0);sUV.needsUpdate=true;continue;}
   sicht=true;figur.klinge(k,figur.form,paar);if(!s.n){for(let i=0;i<P;i++){s.a[i].copy(paar[0]);s.b[i].copy(paar[1]);}s.n=1;}
   else{const a=s.a.pop(),b=s.b.pop();s.a.unshift(a.copy(paar[0]));s.b.unshift(b.copy(paar[1]));s.n=Math.min(P,s.n+1);}
   for(let j=0;j<M;j++){const i=Math.min(P-1,Math.floor(j/UNTER)),t=j/UNTER-i,o=(k*M+j)*2;cr(s.a,i,t,c1);sOrt.setXYZ(o,c1.x,c1.y,c1.z);cr(s.b,i,t,c1);sOrt.setXYZ(o+1,c1.x,c1.y,c1.z);const x=j/(M-1);sUV.setXYZ(o,x,0,s.kraft);sUV.setXYZ(o+1,x,1,s.kraft);}
   sOrt.needsUpdate=sUV.needsUpdate=true;}
  spuren.visible=sicht;spurStoff.uniforms.siegel.value=figur.form==='siegel'?1:0;
 }
 // ---- Nachbilder: eingefrorenes Skelett, dunkle Gestalt mit violettem Rand ----
 const geister=[];function geistBauen(figur,z=3){for(let i=0;i<z;i++){const sk=new T.Skeleton(figur.skelett.bones.map(()=>new T.Bone()),figur.skelett.boneInverses.map(m=>m.clone()));sk.computeBoneTexture();sk.update=()=>{};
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
 // ---- Schattenrippen: vier Bögen je Seite, wachsen aus der Wirbelsäule ----
 const rippen=(()=>{const p=[],t=[],l=[],ix=[],S=16;for(const m of [1,-1])for(let k=0;k<4;k++){const y0=.30-.125*k,L=[.62,.74,.70,.56][k],hoch=[.44,.26,.05,-.10][k];const f=u=>{const w=u*1.75;return [m*(.02+L*Math.sin(w*.9)*.92),y0+hoch*u*u+.10*Math.sin(u*3.1),-.16-.20*Math.sin(u*2.9)-.06*k*.4+.24*u*u];};
   for(let i=0;i<=S;i++){const u=i/S,a=f(Math.max(0,u-.01)),b=f(Math.min(1,u+.01)),c=f(u),o=p.length/3;for(const s of [-1,1]){p.push(...c);t.push(b[0]-a[0],b[1]-a[1],b[2]-a[2]);l.push(u,s,k+(m>0?0:.5),(.034-.004*k)*Math.sin(Math.min(1,u*5+.25)*Math.PI/2)*(1-u*.86));}if(i)ix.push(o-2,o-1,o,o-1,o+1,o);}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('zug',new T.Float32BufferAttribute(t,3));geo.setAttribute('lage',new T.Float32BufferAttribute(l,4));geo.setIndex(ix);
  const m=new T.ShaderMaterial({uniforms:{zeit,bild,wuchs:{value:0},hell:{value:1}},...mischung,side:T.DoubleSide,vertexShader:`attribute vec3 zug;attribute vec4 lage;uniform float zeit,wuchs;varying vec3 l;void main(){float u=lage.x,k=lage.z;vec3 q=position;q.y+=sin(zeit*1.9+k*2.1)*.030*u;q.z+=sin(zeit*1.5+k*3.7)*.040*u;q.x*=.55+.45*wuchs;
    vec4 mv=modelViewMatrix*vec4(q,1.);vec3 d=normalize((modelViewMatrix*vec4(zug,0.)).xyz),s=normalize(cross(d,normalize(-mv.xyz)));mv.xyz+=s*lage.y*lage.w*2.3*(1.+.10*sin(zeit*7.+k*5.+u*9.));l=vec3(u,lage.y,k);gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform sampler2D bild;uniform float zeit,wuchs,hell;varying vec3 l;void main(){float u=l.x,q=abs(l.y),an=smoothstep(u-.02,u+.10,wuchs*1.12);if(an<.01)discard;float n=texture2D(bild,vec2(u*.8-zeit*.16+l.z*.31,l.y*.22+l.z*.17)).r;
    float kern=pow(max(0.,1.-q*2.6),1.4),leib=(1.-smoothstep(.20,.46,q))*.9,schein=pow(1.-q,2.2)*smoothstep(.25,.75,n+.18),aus=1.-smoothstep(.82,1.,u);float al=(leib*.62+schein*.30)*an*aus;
    vec3 c=vec3(.030,.008,.065)*al+(vec3(.40,.15,.82)*(leib*(.30+.55*n)+schein*.42)+vec3(.80,.58,1.)*kern*(.30+.45*n))*an*aus*hell;gl_FragColor=vec4(c,al);
   }`});m.name='Schleier Rippen';const o=new T.Mesh(geo,m);o.name='Schattenrippen';o.frustumCulled=false;o.renderOrder=6;o.visible=false;return o;})();
 // ---- Schattenklingen des Todesstoßes: brechen sternförmig aus dem Ziel ----
 const ZACK=9,stoss=(()=>{const p=[],l=[],ix=[];for(let k=0;k<ZACK;k++){const o=p.length/3;for(const [a,b] of [[0,-1],[0,1],[.45,-1],[.45,1],[1,0]]){p.push(a,b,0);l.push(k,zf());}ix.push(o,o+1,o+2,o+1,o+3,o+2,o+2,o+3,o+4);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('lage',new T.Float32BufferAttribute(l,2));geo.setIndex(ix);
  const m=new T.ShaderMaterial({uniforms:{alter:{value:9},richt:{value:new T.Vector3(0,0,1)},gross:{value:1},kranz:{value:0}},...mischung,side:T.DoubleSide,vertexShader:`attribute vec2 lage;uniform float alter,gross,kranz;uniform vec3 richt;varying vec2 q;varying float vA;void main(){float k=lage.x,z=fract(sin(k*12.9898)*43758.5),y=fract(sin(k*78.233)*12543.1);float w=k/9.*6.2832+z*.5;vec3 d;if(kranz>.5)d=normalize(vec3(sin(w),.55+.75*z,cos(w)));else{vec3 s=normalize(vec3(-richt.z,0.,richt.x));d=normalize(richt*(.95+.5*z)+s*sin(w)*.95+vec3(0.,1.,0.)*(cos(w)*.75+.18));}
    float raus=1.-pow(1.-clamp(alter/.10,0.,1.),3.),weg=smoothstep(.22,.55,alter),L=(1.0+.85*y)*gross*raus;vec3 m=(modelMatrix*vec4(0.,0.,0.,1.)).xyz+d*(position.x*L+weg*.3+kranz*.38);vec3 b=normalize(cross(d,normalize(cameraPosition-m)));m+=b*position.y*.085*gross*(position.x<.1?.35:1.)*(1.-weg);q=position.xy;vA=1.-weg;gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);}`,
   fragmentShader:`varying vec2 q;varying float vA;void main(){float k=1.-abs(q.y),r=smoothstep(.0,.5,k);vec3 c=mix(vec3(.62,.34,1.),vec3(.030,.006,.060),smoothstep(.15,.75,k));gl_FragColor=vec4(c*vA*(.35+.65*r),vA*r*.92);
   }`});m.name='Schleier Todesstoß';const o=new T.Mesh(geo,m);o.name='Schattenklingen';o.frustumCulled=false;o.renderOrder=8;o.visible=false;g.add(o);return o;})();
 function klingen(ort,richt,gross=1){stoss.position.copy(ort);stoss.updateMatrixWorld();stoss.material.uniforms.alter.value=0;stoss.material.uniforms.kranz.value=richt?0:1;if(richt)stoss.material.uniforms.richt.value.copy(richt);stoss.material.uniforms.gross.value=gross;stoss.visible=true;}
 function tick(dt){uhr+=dt;zeit.value=uhr;if(uhr>900&&uhr>letzter){uhr=0;letzter=-99;for(let i=0;i<N;i++)A[2].setX(i,-99);A[2].needsUpdate=true;}
  rauchNetz.visible=uhr<=letzter;let sicht=false;lachen.forEach((l,i)=>{l.k+=(l.ziel-l.k)*(1-Math.exp(-dt*l.schnell));if(l.k>.004)sicht=true;else l.k=0;FA.setXYZW(i,l.x,l.y+.035,l.z,l.r*(.55+.45*Math.min(1,l.k*1.2)));FB.setXY(i,l.k,l.glut);});if(sicht||boden.visible)FA.needsUpdate=FB.needsUpdate=true;boden.visible=sicht;
  for(const x of geister){if(!x.n.visible)continue;x.uhr+=dt;const a=x.uhr/x.dauer;x.us.alter.value=Math.min(1,a);if(a>=1)x.n.visible=false;}
  if(stoss.visible){const a=stoss.material.uniforms.alter;a.value+=dt;if(a.value>.56)stoss.visible=false;}}
 function ruhe(){for(const l of lachen)l.k=l.ziel=0;for(const x of geister)x.n.visible=false;for(const s of sp){s.n=0;s.kraft=0;}spuren.visible=stoss.visible=false;for(let i=0;i<N;i++)A[2].setX(i,-99);A[2].needsUpdate=true;letzter=-99;}
 return {g,tick,hauch,wolke,lache,lachen,spur,geistBauen,nachbild,geister,rippen,klingen,ruhe,
  probe(an,ort,figur){if(an){if(figur){figur.netze.grund.visible=true;if(figur.netze.siegel)figur.netze.siegel.visible=true;}this.wolke(ort,4,{leben:9});for(let i=0;i<2;i++)lachen[i].k=lachen[i].ziel=.5;lache(0,ort,1,.5);if(figur){nachbild(figur,{dauer:9});}klingen(ort,new T.Vector3(0,0,1));spuren.visible=true;rippen.visible=true;tick(.01);spuren.visible=true;}else{ruhe();rippen.visible=false;figur?.zeige();}}};
}
