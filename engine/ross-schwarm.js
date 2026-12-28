// Zwei Gegner der Aschefelder mit eigener Gestalt (Entwurf, seit V. 0.9.64): das Streitross und die Aschenkrähen.
// Das Streitross ist ein Modell (assets/gegner/streitross.glb), die Krähen sind seit V. 0.9.73 ein echtes Vogelmodell
// (Alexei Ostapenko, CC BY 4.0): Punkte und Haltungen aus seiner Bewegung liegen in kraehe.bin, die Grafikkarte mischt sie. Ein Netz, ein Zeichenaufruf für alle Schwärme.
// Beide stürmen auf einer angesagten Bahn. Werte und Plätze stehen in asche-gegner.js, dort hängt auch das Verhalten.
import {feuerMerken} from './ross-feuer.js';
const PI=Math.PI,{sin,cos,hypot,min,max,atan2,random,abs,floor,exp}=Math,glatt=x=>{x=max(0,min(1,x));return x*x*(3-2*x);};
export const STURM={
 streitross:{ansage:1.05,v:13.2,weit:14,breite:1.75,treffer:1.15,s:46,stoss:2.6,brems:.75,aus:1.45,k:1.8,rat:'Es stürmt los · zur Seite!',wie:['sturm','eisen']},
 kraehen:{ansage:.85,v:11.5,weit:9.5,breite:1.6,treffer:1.0,s:26,stoss:.6,brems:.35,aus:.35,k:1.7,rat:'Sie stoßen herab · zur Seite!',wie:['sturm','grab']}};
const U={roZeit:{value:0}};

// ---------- Stoff des Streitrosses ----------
// Verkohltes Fell mit Glut in den Rissen, brennende Augen, das Feuer auf Kamm und Schweif steht in ross-feuer.js
export function rossStoff(T,s){feuerMerken(T,s);s.traverse(o=>{if(!o.isMesh)return;for(const m of [].concat(o.material)){if(m.userData.ross82||!m.fKante)continue;m.userData.ross82=true;m.fAlt.value=0;m.fKante.value=.10;m.envMapIntensity=.3;m.side=T.DoubleSide;
 const vor=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);m.onBeforeCompile=function(q,r){vor.call(this,q,r);Object.assign(q.uniforms,U);
  q.fragmentShader='uniform float roZeit;vec3 roGlut=vec3(0.);\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {vec2 ru=vMapUv;
  if(ru.x<.5&&ru.y<.5&&!(ru.x>.386&&ru.y<.347)){ // Fell
   float g=fN(fRuhe*5.+2.),r1=abs(fN(fRuhe*11.)-.5),r2=abs(fN(fRuhe*24.+7.)-.5),wo=smoothstep(.47,.70,g+.12*sin(roZeit*.9+fRuhe.z*6.)),verz=.05*(fN(fRuhe*46.)-.5),b1=.004+.016*fN(fRuhe*19.+3.),riss=smoothstep(b1+.012,b1*.3,abs(r1+verz))*smoothstep(.22,.55,fN(fRuhe*15.+9.))+.65*smoothstep(.022,.004,abs(r2+verz*.8))*smoothstep(.16,.02,r1);
   diffuseColor.rgb*=mix(1.,.42,wo)*(.75+.5*fN(fRuhe*30.));roGlut=vec3(1.,.20,.03)*riss*wo*(.55+.35*sin(roZeit*2.2+g*9.))*.80+vec3(.30,.025,.004)*wo*smoothstep(.13,.0,r1)*.30;roGlut*=1.-smoothstep(.55,1.,fAsche);
   vec2 px=ru*1932.;float au=min(min(distance(px,vec2(57.,76.)),distance(px,vec2(444.,872.))),min(distance(px,vec2(830.,908.)),distance(px,vec2(882.,908.))));float ag=smoothstep(8.,2.5,au);roGlut=mix(roGlut,vec3(1.9,.62,.13),ag);}
  else if(ru.x<.5&&ru.y<.347){float br=fN(fRuhe*17.);diffuseColor.rgb*=.55+.6*br;roGlut=vec3(.8,.14,.02)*smoothstep(.020,.0,abs(br-.62))*smoothstep(.45,.7,fN(fRuhe*6.+4.))*.45;} // Decke: glimmende Brandränder
 }`).replace(' {float fWest=',' totalEmissiveRadiance+=roGlut;\n {float fWest=');};
 m.customProgramCacheKey=()=>key()+'|ross3';m.needsUpdate=true;}});}

// ---------- Aschenkrähen ----------
const N=13,SCHWAERME=3;
// Datei: Kopf, UV, Dreiecke, dann je Haltung alle Punkte und Normalen. Haltungen 0 bis 15 Flügelschlag, 16 Gleiten, 17 Sitzen, 18 Picken, 19 Sturzflug
async function kraeheLesen(T){const b=await (await fetch('./assets/gegner/kraehe.bin')).arrayBuffer(),k=new DataView(b),nv=k.getUint32(4,true),ni=k.getUint32(8,true),np=k.getUint32(12,true),mx=k.getFloat32(16,true);let o=32;
 const uv=new Uint16Array(b,o,nv*2);o+=nv*4;const ix=new Uint16Array(b,o,ni);o+=(ni+ni%2)*2;const P=new Float32Array(nv*np*4),M=new Float32Array(nv*np*4);
 for(let h=0;h<np;h++){const a=new Int16Array(b,o,nv*3);o+=(nv*3+nv%2)*2;for(let i=0;i<nv;i++)for(let c=0;c<3;c++)P[(h*nv+i)*4+c]=a[i*3+c]/32767*mx;}
 for(let h=0;h<np;h++){const a=new Int8Array(b,o,nv*3);o+=nv*3+(4-nv*3%4)%4;for(let i=0;i<nv;i++)for(let c=0;c<3;c++)M[(h*nv+i)*4+c]=a[i*3+c]/127;}
 const bild=a=>{const t=new T.DataTexture(a,nv,np,T.RGBAFormat,T.FloatType);t.needsUpdate=true;return t;},gleit=new Float32Array(nv*3),nor=new Float32Array(nv*3);for(let i=0;i<nv*3;i++){const v=(16*nv+floor(i/3))*4+i%3;gleit[i]=P[v];nor[i]=M[v];}
 const farbe=await new T.TextureLoader().loadAsync('./assets/gegner/kraehe.webp');farbe.flipY=false;farbe.colorSpace=T.SRGBColorSpace;farbe.anisotropy=4;return {nv,uv,ix,gleit,nor,P:bild(P),M:bild(M),farbe};}
export function schwaermeBauen(T,{scene,boden,wirbel}){
 const M=N*SCHWAERME,geo=new T.BufferGeometry(),lage=new T.InstancedBufferAttribute(new Float32Array(M*4),4),haltung=new T.InstancedBufferAttribute(new Float32Array(M*4),4);for(const a of [lage,haltung])a.setUsage(T.DynamicDrawUsage);
 for(const [n,k] of [['position',3],['normal',3],['uv',2]])geo.setAttribute(n,new T.BufferAttribute(new Float32Array(3*k),k));geo.setIndex([0,1,2]);geo.setAttribute('lage',lage);geo.setAttribute('haltung',haltung);
 // lage: Flügelschlag 0 bis 1, Sitzen, Glut, Asche. haltung: Gleiten, Sturzflug, Picken, Zufall
 const leerBild=new T.DataTexture(new Uint8Array(4),1,1);leerBild.needsUpdate=true;const leerFeld=new T.DataTexture(new Float32Array(4),1,1,T.RGBAFormat,T.FloatType);leerFeld.needsUpdate=true;const Q={kOrt:{value:leerFeld},kNorm:{value:leerFeld},kBild:{value:leerBild}};
 const FELD=`attribute vec4 lage,haltung;uniform highp sampler2D kOrt,kNorm;varying vec4 vK;varying vec3 vP;varying vec2 vU;vec3 kH(highp sampler2D t,int h){return texelFetch(t,ivec2(gl_VertexID,h),0).xyz;}
vec3 kMisch(highp sampler2D t){float f=lage.x*16.;int a=int(floor(f))%16,b=(a+1)%16;vec3 p=mix(kH(t,a),kH(t,b),fract(f));if(haltung.x>.01)p=mix(p,kH(t,16),haltung.x);if(haltung.y>.01)p=mix(p,kH(t,19),haltung.y);if(lage.y>.01)p=mix(p,mix(kH(t,17),kH(t,18),haltung.z),lage.y);return p;}\n`;
 const ORT='#include <begin_vertex>\n transformed=kMisch(kOrt);vK=vec4(haltung.w,lage.z,lage.w,lage.y);vP=position;vU=uv;';
 const stoff=new T.MeshStandardMaterial({color:0xffffff,roughness:.72,metalness:0,side:T.DoubleSide,envMapIntensity:.4,name:'Aschenkraehe'});stoff.userData.fremd=true;
 stoff.onBeforeCompile=q=>{Object.assign(q.uniforms,U,Q);q.vertexShader=FELD+q.vertexShader.replace('#include <beginnormal_vertex>','#include <beginnormal_vertex>\n objectNormal=normalize(kMisch(kNorm)+vec3(0.,1e-4,0.));').replace('#include <begin_vertex>',ORT);
  q.fragmentShader='uniform float roZeit;uniform sampler2D kBild;varying vec4 vK;varying vec3 vP;varying vec2 vU;float kZ(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float kN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kZ(i),kZ(i+vec2(1,0)),f.x),mix(kZ(i+vec2(0,1)),kZ(i+vec2(1,1)),f.x),f.y);}\n'+q.fragmentShader.replace('#include <map_fragment>',`vec4 kF=texture2D(kBild,vU);if(kF.a<.45)discard;diffuseColor.rgb=kF.rgb*vec3(.80,.80,.88);`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float n=kN(vP.xz*40.+vK.x*9.)*.6+kN(vP.xz*95.)*.4,sp=smoothstep(.16,.58,abs(vP.x)),ze=(1.-min(1.,length(vP.xz)*1.7))*.70+kN(vP.xz*15.)*.20+n*.10;if(vK.z>0.&&ze<vK.z*1.06)discard;float rand=vK.z>0.?smoothstep(vK.z*1.06+.030,vK.z*1.06,ze)*step(.42,n):0.;diffuseColor.rgb*=1.-.8*min(1.,vK.z*4.);
    float kiel=smoothstep(.035,.10,dot(kF.rgb,vec3(.33))),ader=smoothstep(.50,.78,n+.22*sp)*kiel;totalEmissiveRadiance=vec3(1.,.15,.015)*(ader*sp*(.42+1.1*vK.y)*(1.-.75*vK.w)*(.75+.25*sin(roZeit*4.+vK.x*30.+vP.x*9.))+rand*.5);
    float au=length((vU-vec2(.838,.393))*vec2(1.,1.));totalEmissiveRadiance+=vec3(2.4,.80,.14)*smoothstep(.017,.007,au);}`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularColor*=.10+3.2*pow(clamp(dot(kF.rgb,vec3(.33))*5.,0.,1.),1.6);');};
 stoff.customProgramCacheKey=()=>'aschenkraehe2';
 const tiefe=new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking,side:T.DoubleSide});tiefe.onBeforeCompile=q=>{Object.assign(q.uniforms,Q);q.vertexShader=FELD+q.vertexShader.replace('#include <begin_vertex>',ORT);q.fragmentShader='uniform sampler2D kBild;varying vec4 vK;varying vec2 vU;\n'+q.fragmentShader.replace('#include <map_fragment>','if(texture2D(kBild,vU).a<.45||vK.z>.6)discard;');};tiefe.customProgramCacheKey=()=>'aschenkraehe-tiefe';
 const netz=new T.InstancedMesh(geo,stoff,M);netz.customDepthMaterial=tiefe;netz.name='Aschenkraehen';netz.frustumCulled=false;netz.castShadow=true;netz.receiveShadow=false;netz.visible=false;netz.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(netz);
 // Nur jeder zweite Vogel wirft Schatten: Bei 32 flatternden Krähen sieht man den Unterschied nicht, es spart aber 7.000 Dreiecke
 let voll=0;netz.onBeforeShadow=()=>{voll=netz.count;netz.count=Math.ceil(voll/2);};netz.onAfterShadow=()=>{netz.count=voll;};
 let da=false;kraeheLesen(T).then(k=>{const uv=new Float32Array(k.uv.length);for(let i=0;i<uv.length;i++)uv[i]=k.uv[i]/65535;geo.setAttribute('position',new T.BufferAttribute(k.gleit,3));geo.setAttribute('normal',new T.BufferAttribute(k.nor,3));geo.setAttribute('uv',new T.BufferAttribute(uv,2));geo.setIndex(new T.BufferAttribute(new Uint16Array(k.ix),1));Q.kOrt.value=k.P;Q.kNorm.value=k.M;Q.kBild.value=k.farbe;da=true;}).catch(e=>console.warn('Krähe:',e));
 const V=()=>new T.Vector3(),mat=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),gr=new T.Vector3(),z=V();
 const voegel=Array.from({length:M},(_,i)=>{const h=k=>{const s=sin(i*127.1+k*311.7)*43758.5;return s-floor(s);};return {i,k:i%N,h:[h(1),h(2),h(3),h(4),h(5)],p:V(),v:V(),yaw:0,neig:0,roll:0,ph:h(6)*6,falt:1,schlag:0,glut:0,asche:0,gross:1.24+.40*h(7),da:false,fall:-1,gleit:0,sturz:0,pick:0};});
 const schwarm=Array.from({length:SCHWAERME},(_,i)=>({e:null,l:voegel.slice(i*N,i*N+N),tod:-1,uhr:i*3}));
 const nimm=e=>{const s=schwarm.find(s=>s.e===e)||schwarm.find(s=>!s.e);if(!s)return null;if(s.e!==e){s.e=e;s.tod=-1;const a=e.g.position;for(const o of s.l){sitz(o,a,o.p);o.v.set(0,0,0);o.yaw=o.h[3]*6.28;o.falt=1;o.asche=0;o.fall=-1;o.gleit=o.sturz=o.pick=0;o.da=true;}}return s;};
 const sitz=(o,a,wo)=>{const w=o.k*2.4+o.h[0],r=.35+1.45*Math.sqrt((o.k+.5)/N),x=a.x+sin(w)*r,y=a.z+cos(w)*r;return wo.set(x,boden(x,y)+.215,y);};
 function verlieren(e){for(const s of schwarm)if(s.e===e&&s.tod<0){s.tod=0;s.e={tot:true};for(const o of s.l){if(o.fall<0&&o.da){if(o.h[4]<.55)o.fall=0;else{o.flucht=true;}}}}}
 // art: lauer, auftritt, kreis, anlauf, sturm, hacken, streu
 function fliegen(e,art,w,dt,anteil,uhr){const s=nimm(e);if(!s)return;const a=e.g.position,by=boden(a.x,a.z),leben=max(4,Math.ceil(N*anteil));let da=0;for(const o of s.l)if(o.da&&o.fall<0&&++da>leben)o.fall=0;
  for(const o of s.l){if(!o.da||o.fall>=0)continue;const [h1,h2,h3,h4]=o.h;let k=5,vm=8,falt=0,hoch=.8,takt=15;
   if(art==='lauer'){sitz(o,a,z);if((o.hops=(o.hops??h1*4)-dt)<0){o.hops=1.6+random()*4;o.v.y=1.5;o.yaw+=random()*2-1;}o.v.y-=9*dt;o.v.x=(z.x-o.p.x)*2;o.v.z=(z.z-o.p.z)*2;o.p.addScaledVector(o.v,dt);if(o.p.y<z.y){o.p.y=z.y;o.v.y=0;}
    const pi=glatt(sin(uhr*(1.1+h2)+h3*9)*3-1.6);o.pick+=(pi*(.55+.45*abs(sin(uhr*7+h1*6)))-o.pick)*min(1,dt*12);o.neig*=1-min(1,dt*8);o.sturz*=1-min(1,dt*9);o.gleit*=1-min(1,dt*9);o.roll*=1-min(1,dt*6);o.falt+=(1-o.falt)*min(1,dt*7);o.schlag+=(-.1-o.schlag)*min(1,dt*8);o.glut=.12;continue;}
   const dreh=h3<.8?1:-1;
   if(art==='sturm'){const l=-.35-o.k*.24+.5*h1,q1=(h2-.5)*(.5+.06*o.k),x=sin(w),y=cos(w);z.set(a.x+x*l+y*q1,by+.80+.75*h4+.05*sin(uhr*9+h1*6),a.z+y*l-x*q1);k=16;vm=19;falt=.62;hoch=.15;takt=22;o.glut+=(1-o.glut)*min(1,dt*8);}
   else if(art==='anlauf'){const u=o.ph*.1+uhr*(5+2*h1)+o.k*.48,r=.45+.5*h2;z.set(a.x-sin(w)*1.3+sin(u)*r,by+2.55+.75*h4,a.z-cos(w)*1.3+cos(u)*r);k=8;vm=11;o.glut+=(.75-o.glut)*min(1,dt*4);}
   else if(art==='hacken'){const u=uhr*(4.6+1.5*h1)*dreh+o.k*.9,r=.75+1.25*h2;z.set(a.x+sin(u)*r,by+.55+1.15*h4+.3*sin(uhr*7+h1*9),a.z+cos(u)*r);k=11;vm=13;takt=19;o.glut+=(.8-o.glut)*min(1,dt*6);}
   else if(art==='streu'){const u=uhr*(1.2+h1)*dreh+o.k*2.4,r=1.3+1.7*h2;z.set(a.x+sin(u)*r,by+.35+1.0*h4+.35*sin(uhr*6+h1*9),a.z+cos(u)*r);k=4;vm=6;takt=24;hoch=1;o.glut+=(.1-o.glut)*min(1,dt*3);}
   else{const u=uhr*(1.55+1.25*h1)*dreh+o.k*.75,r=.9+1.6*h2;z.set(a.x+sin(u)*r,by+1.15+1.35*h4+.22*sin(uhr*1.9+h1*9),a.z+cos(u)*r);k=art==='auftritt'?7:5.5;o.glut+=(.28-o.glut)*min(1,dt*2);if(sin(uhr*.8+h1*9)>.55){hoch=.18;falt=.10;}}
   // Kraft zum Ziel, Tempo begrenzt, Neigung aus der Kurve
   z.sub(o.p).multiplyScalar(k);const l=z.length();if(l>vm)z.multiplyScalar(vm/l);o.v.lerp(z,1-exp(-dt*(art==='sturm'?14:6.5)));o.p.addScaledVector(o.v,dt);const b2=boden(o.p.x,o.p.z)+.18;if(o.p.y<b2)o.p.y=b2;
   const v=hypot(o.v.x,o.v.z),wz=v>.4?atan2(o.v.x,o.v.z):o.yaw;let d=wz-o.yaw;d=atan2(sin(d),cos(d));o.yaw+=d*min(1,dt*11);o.roll+=(max(-.8,min(.8,-d*1.8))-o.roll)*min(1,dt*7);o.neig+=(max(-.45,min(.60,-atan2(o.v.y,max(1.8,v))*.7))-o.neig)*min(1,dt*8);
   o.ph+=dt*(takt+max(0,o.v.y)*2);o.falt+=(0-o.falt)*min(1,dt*8);o.sturz+=((falt>.5?.92:0)-o.sturz)*min(1,dt*8);o.gleit+=(max(0,min(1,1-hoch/.8))-o.gleit)*min(1,dt*6);o.pick=0;o.schlag=o.ph;}}
 function tick(dt,uhr){U.roZeit.value=uhr;let n=0;for(const s of schwarm){if(!s.e)continue;if(s.tod>=0){s.tod+=dt;if(s.tod>3.4){s.e=null;for(const o of s.l)o.da=false;}}
   for(const o of s.l){if(!o.da)continue;
    if(o.fall>=0){o.fall+=dt;const b=boden(o.p.x,o.p.z)+.05;if(o.p.y>b+.01){o.v.y-=11*dt;o.v.x*=1-dt*.9;o.v.z*=1-dt*.9;o.p.addScaledVector(o.v,dt);o.roll+=dt*(4+5*o.h[0]);o.neig=min(1.2,o.neig+dt*2);o.schlag=uhr*22+o.i;o.gleit=.35;o.sturz=.3;o.falt=0;if(o.p.y<=b){o.p.y=b;o.roll=PI*.92;o.neig=.1;o.gleit=1;o.sturz=.45;if(o.h[1]<.5)wirbel?.(o.p.x,b,o.p.z,2,.3);}}
     o.asche=max(0,min(1,(o.fall-.75)/1.25));o.glut=.4;if(o.asche>=1){o.da=false;o.fall=-1;continue;}}
    else if(s.tod>=0){o.v.y+=dt*7;o.v.x+=sin(o.h[0]*6.28)*dt*9;o.v.z+=cos(o.h[0]*6.28)*dt*9;o.p.addScaledVector(o.v,dt);o.ph+=dt*24;o.schlag=o.ph;o.falt=o.gleit=o.sturz=0;o.yaw=atan2(o.v.x,o.v.z);o.neig=-.45;o.roll*=.9;o.asche=max(0,(s.tod-1.5)/1.4);if(o.asche>=1){o.da=false;continue;}}
    q.setFromEuler(eu.set(o.neig,o.yaw,o.roll));mat.compose(o.p,q,gr.setScalar(o.gross));netz.setMatrixAt(n,mat);{const f=o.schlag/6.2832;lage.setXYZW(n,f-floor(f),o.falt<.02?0:o.falt,o.glut,o.asche);haltung.setXYZW(n,o.gleit,o.sturz,o.pick,o.h[2]);}n++;}}
  netz.count=n;netz.visible=n>0&&da;if(n){netz.instanceMatrix.needsUpdate=lage.needsUpdate=haltung.needsUpdate=true;}}
 function los(e){for(const s of schwarm)if(s.e===e&&s.tod<0){s.e=null;for(const o of s.l)o.da=false;}}
 function leer(){for(const s of schwarm){s.e=null;s.tod=-1;for(const o of s.l){o.da=false;o.fall=-1;}}netz.visible=false;}
 function probe(an,o){netz.visible=an;if(!an)return;netz.count=1;mat.makeTranslation(o.x,o.y+.3,o.z);netz.setMatrixAt(0,mat);lage.setXYZW(0,.2,0,.3,0);haltung.setXYZW(0,.5,0,0,.4);netz.instanceMatrix.needsUpdate=lage.needsUpdate=haltung.needsUpdate=true;}
 return {netz,fliegen,verlieren,tick,los,leer,probe,hat:e=>schwarm.some(s=>s.e===e),traeger:()=>schwarm.filter(s=>s.e&&s.tod<0).map(s=>s.e)};}
// Leere Bewegungen für das Grundgerüst der Gegner: Die Krähen fliegen gerechnet, nur die Zeiten zählen
export const SCHWARMZEIT={Idle:[2,1],Walk:[1,1],Lauer:[2,1],Auftritt:[.9,0],Attack:[1.45,0,.80,1.12],Hit:[.35,0],Taumel:[1.9,0],Death:[2.6,0],Sturm:[1,1],Anlauf:[1,1]};
export function schwarmClips(T){return Object.entries(SCHWARMZEIT).map(([n,[d,rund,schlag,schlag2]])=>{const c=new T.AnimationClip(n,d,[]);c.userData={rund:!!rund,...(schlag?{schlag}:{}),...(schlag2?{schlag2}:{})};return c;});}
