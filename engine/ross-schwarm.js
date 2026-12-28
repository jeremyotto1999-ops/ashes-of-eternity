// Zwei Gegner der Aschefelder mit eigener Gestalt (Entwurf, seit V. 0.9.64): das Streitross und die Aschenkrähen.
// Das Streitross ist ein Modell (assets/gegner/streitross.glb), die Krähen sind gerechnet: ein Netz, ein Zeichenaufruf für alle Schwärme.
// Beide stürmen auf einer angesagten Bahn. Werte und Plätze stehen in asche-gegner.js, dort hängt auch das Verhalten.
const PI=Math.PI,{sin,cos,hypot,min,max,atan2,random,abs,floor,exp}=Math,glatt=x=>{x=max(0,min(1,x));return x*x*(3-2*x);};
export const STURM={
 streitross:{ansage:1.05,v:13.2,weit:14,breite:1.75,treffer:1.15,s:46,stoss:2.6,brems:.75,aus:1.45,k:1.8,rat:'Es stürmt los · zur Seite!',wie:['sturm','eisen']},
 kraehen:{ansage:.85,v:11.5,weit:9.5,breite:1.6,treffer:1.0,s:26,stoss:.6,brems:.35,aus:.35,k:1.7,rat:'Sie stoßen herab · zur Seite!',wie:['sturm','grab']}};
const U={roZeit:{value:0}};

// ---------- Stoff des Streitrosses ----------
// Verkohltes Fell mit Glut in den Rissen, brennende Augen, Flammen auf Kamm und Schweif (Streifen mit U über 1.2)
export function rossStoff(T,s){s.traverse(o=>{if(!o.isMesh)return;for(const m of [].concat(o.material)){if(m.userData.ross82||!m.fKante)continue;m.userData.ross82=true;m.fAlt.value=0;m.fKante.value=.10;m.envMapIntensity=.3;m.side=T.DoubleSide;
 const vor=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);m.onBeforeCompile=function(q,r){vor.call(this,q,r);Object.assign(q.uniforms,U);
  q.vertexShader='uniform float roZeit;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n#ifdef USE_MAP\n if(uv.x>1.2){float h=uv.y;transformed.x+=sin(roZeit*7.+position.z*9.+h*4.)*.035*h/max(.01,1.);}\n#endif');
  q.fragmentShader='uniform float roZeit;vec3 roGlut=vec3(0.);float roFl=0.;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
 {vec2 ru=vMapUv;
  if(ru.x>1.2){float s=(ru.x-1.75)*4.,h=ru.y,a=fN(vec3(fRuhe.x*16.,fRuhe.y*9.-roZeit*2.3,fRuhe.z*13.+roZeit*.5)),b=fN(vec3(fRuhe.x*34.+5.,fRuhe.y*19.-roZeit*4.1,fRuhe.z*30.)),w=(1.-s*s)*(1.05-h*.95)*.62+(a*.7+b*.3-.52)*(.65+.7*h)-fAsche*2.2;roFl=1.;
   if(w<.17)discard;float k=smoothstep(.17,.66,w);diffuseColor.rgb=vec3(.012,.008,.006);roGlut=mix(vec3(.10,.008,.002),mix(vec3(.85,.13,.015),vec3(1.05,.42,.09),smoothstep(.55,1.,k)),smoothstep(.10,.62,k))*(.75+.5*b);}
  else if(ru.x<.5&&ru.y<.5&&!(ru.x>.386&&ru.y<.347)){ // Fell
   float g=fN(fRuhe*5.+2.),r1=abs(fN(fRuhe*11.)-.5),r2=abs(fN(fRuhe*24.+7.)-.5),wo=smoothstep(.47,.70,g+.12*sin(roZeit*.9+fRuhe.z*6.)),verz=.05*(fN(fRuhe*46.)-.5),b1=.004+.016*fN(fRuhe*19.+3.),riss=smoothstep(b1+.012,b1*.3,abs(r1+verz))*smoothstep(.22,.55,fN(fRuhe*15.+9.))+.65*smoothstep(.022,.004,abs(r2+verz*.8))*smoothstep(.16,.02,r1);
   diffuseColor.rgb*=mix(1.,.42,wo)*(.75+.5*fN(fRuhe*30.));roGlut=vec3(1.,.20,.03)*riss*wo*(.55+.35*sin(roZeit*2.2+g*9.))*.80+vec3(.30,.025,.004)*wo*smoothstep(.13,.0,r1)*.30;roGlut*=1.-smoothstep(.55,1.,fAsche);
   vec2 px=ru*1932.;float au=min(min(distance(px,vec2(57.,76.)),distance(px,vec2(444.,872.))),min(distance(px,vec2(830.,908.)),distance(px,vec2(882.,908.))));float ag=smoothstep(8.,2.5,au);roGlut=mix(roGlut,vec3(1.9,.62,.13),ag);}
  else if(ru.x<.5&&ru.y<.347){float br=fN(fRuhe*17.);diffuseColor.rgb*=.55+.6*br;roGlut=vec3(.8,.14,.02)*smoothstep(.020,.0,abs(br-.62))*smoothstep(.45,.7,fN(fRuhe*6.+4.))*.45;} // Decke: glimmende Brandränder
 }`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n if(roFl>.5){material.specularColor=vec3(0.);material.diffuseColor=vec3(0.);}').replace(' {float fWest=',' totalEmissiveRadiance+=roGlut;\n {float fWest=');};
 m.customProgramCacheKey=()=>key()+'|ross2';m.needsUpdate=true;}});}

// ---------- Aschenkrähen ----------
const N=13,SCHWAERME=3;
// Eine Krähe: Rumpf aus Ringen, Fächerschwanz, zwei Flügel aus einzelnen Federn. fl: Seite·Weg am Flügel, y0 der Schulter
function kraehe(T){const p=[],n=[],c=[],f=[],ix=[];
 const punkt=(x,y,z,nx,ny,nz,h,g,s,d)=>{p.push(x,y,z);n.push(nx,ny,nz);c.push(h,h,h*1.06);f.push(s,d,g);return p.length/3-1;};
 // Rumpf: z vorn. Radius breit, hoch, Mitte
 const R=[[.335,.002,.002,.012],[.285,.011,.013,.016],[.238,.019,.023,.024],[.232,.036,.040,.030],[.185,.046,.050,.034],[.13,.043,.044,.022],[.04,.066,.066,.004],[-.07,.064,.060,-.002],[-.17,.042,.036,.004],[-.25,.020,.014,.008]],S=9;
 R.forEach(([z,b,h,m],j)=>{for(let i=0;i<=S;i++){const a=i/S*2*PI,x=sin(a),y=cos(a);punkt(x*b,m+y*h,z,x,y,.15,j<3?.055:.040+.022*sin(j*2.7+i*3.1),0,0,0);}if(j)for(let i=0;i<S;i++){const a=(j-1)*(S+1)+i,b=a+S+1;ix.push(a,a+1,b,b,a+1,b+1);}});
 // Feder: schmaler Streifen mit Kiel, Spitze und Glutsaum
 const feder=(x0,y0,z0,x1,y1,z1,b,s,d0,d1,h)=>{const lx=x1-x0,lz=z1-z0,l=hypot(lx,lz)||1,qx=lz/l,qz=-lx/l,B=[.55,1,.92,.12],Z=[0,.35,.78,1],a=[];
  for(let j=0;j<4;j++){const k=Z[j],x=x0+lx*k,y=y0+(y1-y0)*k,z=z0+lz*k,d=d0+(d1-d0)*k;for(const q of [-1,0,1])a.push(punkt(x+qx*b*B[j]*q,y+(q?0:.006),z+qz*b*B[j]*q,q*.25*qx,1,q*.25*qz,h*(q?1:.75),j===3?1:q&&j>1?.55:0,s,d));}
  for(let j=0;j<3;j++)for(let i=0;i<2;i++){const u=a[j*3+i],v=a[j*3+i+3];ix.push(u,u+1,v,v,u+1,v+1);}};
 for(const s of [-1,1])for(const [x0,y0,z0,x1,y1,z1,b] of [[.030,-.045,.0,.034,-.105,.012,.012],[.034,-.105,.012,.034,-.175,-.004,.006],[.034,-.172,-.006,.034,-.178,.050,.005],[.034,-.172,-.006,.060,-.178,.038,.005],[.034,-.172,-.006,.012,-.178,.038,.005]]){const a=[];for(const [x,y,z] of [[x0,y0,z0],[x1,y1,z1]])for(const q of [-1,1])a.push(punkt(s*x+q*b,y,z,q*.6,.2,.6,.030,0,0,-1));ix.push(a[0],a[1],a[2],a[2],a[1],a[3]);}
 for(let i=-2;i<=2;i++)feder(i*.007,.006-.002*abs(i),-.20,i*.052,.0-.004*abs(i),-.42+.018*abs(i),.024,0,0,0,.034+.006*(i&1));
 for(const s of [-1,1]){
  // Deckfedern am Arm, Handschwingen gespreizt, Armschwingen nach hinten
  for(let i=0;i<4;i++)feder(s*(.035+i*.075),.030,.085-.006*i,s*(.055+i*.080),.024,-.055-.004*i,.046,s,.03+i*.13,.07+i*.14,.060-.006*i);
  for(let i=0;i<6;i++){const u=i/5;feder(s*(.05+.23*u),.022,.03,s*(.075+.275*u),.014,-.165+.012*u,.030,s,.06+.42*u,.12+.50*u,.036+.008*(i%2));}
  for(let i=0;i<6;i++){const u=i/5,w=.62+1.18*u,l=.205+.075*sin(u*2.2);feder(s*(.265+.012*i),.024,.020+.008*i,s*(.275+.012*i+sin(w)*l),.016,.020+.008*i-cos(w)*l,.018,s,.52+.05*u,.68+.32*sin(w),.032+.007*(i%2));}
 }
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setAttribute('fl',new T.Float32BufferAttribute(f,3));g.setIndex(ix);return g;}
export function schwaermeBauen(T,{scene,boden,wirbel}){
 const M=N*SCHWAERME,geo=kraehe(T),lage=new T.InstancedBufferAttribute(new Float32Array(M*4),4);lage.setUsage(T.DynamicDrawUsage);geo.setAttribute('lage',lage);
 const stoff=new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:0,side:T.DoubleSide,envMapIntensity:.4,name:'Aschenkraehe'});stoff.userData.fremd=true;
 stoff.onBeforeCompile=q=>{Object.assign(q.uniforms,U);
  q.vertexShader='attribute vec3 fl;attribute vec4 lage;varying vec4 vK;varying vec3 vP;\n'+q.vertexShader.replace('#include <beginnormal_vertex>',`#include <beginnormal_vertex>
   float kD=fl.y,kF=lage.y,kA=lage.x*(.55+.75*kD)-kF*.35*step(.001,kD),kC=cos(kA),kS=sin(kA);if(kD>.0)objectNormal=vec3(objectNormal.x*kC-fl.x*objectNormal.y*kS,objectNormal.y*kC+fl.x*objectNormal.x*kS,objectNormal.z);`)
   .replace('#include <begin_vertex>',`#include <begin_vertex>
   if(kD<-.5){transformed.y=mix(-.03,transformed.y,step(.9,kF));transformed.z-=.10*(1.-step(.9,kF));}
   if(kD>.0){float l=abs(position.x)*(1.-.74*kF*smoothstep(.0,.3,kD)),y=position.y;transformed.x=fl.x*(l*kC-y*kS*.3);transformed.y=y+l*kS;transformed.z-=kF*(.03+kD*.27);transformed.y+=kF*(.024-.045*kD);transformed.x+=fl.x*kF*.030*(1.-kD);}vK=vec4(fl.z,lage.z,lage.w,kD);vP=position;`);
  q.fragmentShader='uniform float roZeit;varying vec4 vK;varying vec3 vP;float kZ(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float kN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(kZ(i),kZ(i+vec2(1,0)),f.x),mix(kZ(i+vec2(0,1)),kZ(i+vec2(1,1)),f.x),f.y);}\n'+q.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
   {float n=kN(vP.xz*46.+vK.w*3.)*.65+kN(vP.xz*110.)*.35,ze=(1.-min(1.,length(vP.xz)*2.1))*.72+kN(vP.xz*17.)*.28;if(vK.z>0.&&ze<vK.z*1.05)discard;float rand=vK.z>0.?smoothstep(vK.z*1.05+.13,vK.z*1.05,ze)*(.45+.55*n):0.;diffuseColor.rgb*=1.-.7*min(1.,vK.z*4.);
    diffuseColor.rgb*=.42+.70*n;if(vK.w==0.&&vP.z<.21){float re=vP.z*62.+.5*abs(vP.y)*60.,co=atan(vP.x,vP.y)*4.2+.5*mod(floor(re),2.),sch=smoothstep(.05,.75,fract(re)+.55*abs(fract(co)-.5));diffuseColor.rgb*=.30+.95*sch;totalEmissiveRadiance=vec3(0.);}totalEmissiveRadiance=vec3(1.,.17,.025)*(smoothstep(.45,1.,vK.x)*smoothstep(.40,.75,n)*(.10+.9*vK.y)+rand*1.1);
    float au=length(vec2(vP.z-.212,vP.y-.046));if(vK.x==0.&&vK.w==0.&&abs(vP.x)>.022)totalEmissiveRadiance+=vec3(2.2,.75,.16)*smoothstep(.0090,.004,au);}`).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularColor*=.30;');};
 stoff.customProgramCacheKey=()=>'aschenkraehe';
 const netz=new T.InstancedMesh(geo,stoff,M);netz.name='Aschenkraehen';netz.frustumCulled=false;netz.castShadow=true;netz.receiveShadow=false;netz.visible=false;netz.instanceMatrix.setUsage(T.DynamicDrawUsage);scene.add(netz);
 const V=()=>new T.Vector3(),mat=new T.Matrix4(),q=new T.Quaternion(),eu=new T.Euler(0,0,0,'YXZ'),gr=new T.Vector3(),z=V();
 const voegel=Array.from({length:M},(_,i)=>{const h=k=>{const s=sin(i*127.1+k*311.7)*43758.5;return s-floor(s);};return {i,k:i%N,h:[h(1),h(2),h(3),h(4),h(5)],p:V(),v:V(),yaw:0,neig:0,roll:0,ph:h(6)*6,falt:1,schlag:0,glut:0,asche:0,gross:1.02+.38*h(7),da:false,fall:-1};});
 const schwarm=Array.from({length:SCHWAERME},(_,i)=>({e:null,l:voegel.slice(i*N,i*N+N),tod:-1,uhr:i*3}));
 const nimm=e=>{const s=schwarm.find(s=>s.e===e)||schwarm.find(s=>!s.e);if(!s)return null;if(s.e!==e){s.e=e;s.tod=-1;const a=e.g.position;for(const o of s.l){sitz(o,a,o.p);o.v.set(0,0,0);o.yaw=o.h[3]*6.28;o.falt=1;o.asche=0;o.fall=-1;o.da=true;}}return s;};
 const sitz=(o,a,wo)=>{const w=o.k*2.4+o.h[0],r=.35+1.45*Math.sqrt((o.k+.5)/N),x=a.x+sin(w)*r,y=a.z+cos(w)*r;return wo.set(x,boden(x,y)+.205,y);};
 function verlieren(e){for(const s of schwarm)if(s.e===e&&s.tod<0){s.tod=0;s.e={tot:true};for(const o of s.l){if(o.fall<0&&o.da){if(o.h[4]<.55)o.fall=0;else{o.flucht=true;}}}}}
 // art: lauer, auftritt, kreis, anlauf, sturm, hacken, streu
 function fliegen(e,art,w,dt,anteil,uhr){const s=nimm(e);if(!s)return;const a=e.g.position,by=boden(a.x,a.z),leben=max(4,Math.ceil(N*anteil));let da=0;for(const o of s.l)if(o.da&&o.fall<0&&++da>leben)o.fall=0;
  for(const o of s.l){if(!o.da||o.fall>=0)continue;const [h1,h2,h3,h4]=o.h;let k=5,vm=8,falt=0,hoch=.8,takt=15;
   if(art==='lauer'){sitz(o,a,z);if((o.hops=(o.hops??h1*4)-dt)<0){o.hops=1.6+random()*4;o.v.y=1.5;o.yaw+=random()*2-1;}o.v.y-=9*dt;o.v.x=(z.x-o.p.x)*2;o.v.z=(z.z-o.p.z)*2;o.p.addScaledVector(o.v,dt);if(o.p.y<z.y){o.p.y=z.y;o.v.y=0;}
    const pi=glatt(sin(uhr*(1.1+h2)+h3*9)*3-1.6);o.neig+=((-.20+1.35*pi*abs(sin(uhr*9+h1*6)))-o.neig)*min(1,dt*14);o.roll*=1-min(1,dt*6);o.falt+=(1-o.falt)*min(1,dt*7);o.schlag+=(-.1-o.schlag)*min(1,dt*8);o.glut=.12;continue;}
   const dreh=h3<.8?1:-1;
   if(art==='sturm'){const l=-.35-o.k*.24+.5*h1,q1=(h2-.5)*(.5+.06*o.k),x=sin(w),y=cos(w);z.set(a.x+x*l+y*q1,by+.80+.75*h4+.05*sin(uhr*9+h1*6),a.z+y*l-x*q1);k=16;vm=19;falt=.62;hoch=.25;takt=22;o.glut+=(1-o.glut)*min(1,dt*8);}
   else if(art==='anlauf'){const u=o.ph*.1+uhr*(5+2*h1)+o.k*.48,r=.45+.5*h2;z.set(a.x-sin(w)*1.3+sin(u)*r,by+2.55+.75*h4,a.z-cos(w)*1.3+cos(u)*r);k=8;vm=11;o.glut+=(.75-o.glut)*min(1,dt*4);}
   else if(art==='hacken'){const u=uhr*(4.6+1.5*h1)*dreh+o.k*.9,r=.75+1.25*h2;z.set(a.x+sin(u)*r,by+.55+1.15*h4+.3*sin(uhr*7+h1*9),a.z+cos(u)*r);k=11;vm=13;takt=19;o.glut+=(.8-o.glut)*min(1,dt*6);}
   else if(art==='streu'){const u=uhr*(1.2+h1)*dreh+o.k*2.4,r=1.3+1.7*h2;z.set(a.x+sin(u)*r,by+.35+1.0*h4+.35*sin(uhr*6+h1*9),a.z+cos(u)*r);k=4;vm=6;takt=24;hoch=1;o.glut+=(.1-o.glut)*min(1,dt*3);}
   else{const u=uhr*(1.55+1.25*h1)*dreh+o.k*.75,r=.55+1.35*h2;z.set(a.x+sin(u)*r,by+1.15+1.35*h4+.22*sin(uhr*1.9+h1*9),a.z+cos(u)*r);k=art==='auftritt'?7:5.5;o.glut+=(.28-o.glut)*min(1,dt*2);if(sin(uhr*.8+h1*9)>.55){hoch=.18;falt=.10;}}
   // Kraft zum Ziel, Tempo begrenzt, Neigung aus der Kurve
   z.sub(o.p).multiplyScalar(k);const l=z.length();if(l>vm)z.multiplyScalar(vm/l);o.v.lerp(z,1-exp(-dt*(art==='sturm'?14:6.5)));o.p.addScaledVector(o.v,dt);const b2=boden(o.p.x,o.p.z)+.18;if(o.p.y<b2)o.p.y=b2;
   const v=hypot(o.v.x,o.v.z),wz=v>.4?atan2(o.v.x,o.v.z):o.yaw;let d=wz-o.yaw;d=atan2(sin(d),cos(d));o.yaw+=d*min(1,dt*11);o.roll+=(max(-1.1,min(1.1,-d*2.2))-o.roll)*min(1,dt*7);o.neig+=(max(-1.1,min(1.1,-atan2(o.v.y,max(1.2,v))))-o.neig)*min(1,dt*8);
   o.ph+=dt*(takt+max(0,o.v.y)*2.4);o.falt+=(falt-o.falt)*min(1,dt*9);o.schlag=.10+hoch*(.72*sin(o.ph)+.12*sin(o.ph*2+.6));}}
 function tick(dt,uhr){U.roZeit.value=uhr;let n=0;for(const s of schwarm){if(!s.e)continue;if(s.tod>=0){s.tod+=dt;if(s.tod>3.4){s.e=null;for(const o of s.l)o.da=false;}}
   for(const o of s.l){if(!o.da)continue;
    if(o.fall>=0){o.fall+=dt;const b=boden(o.p.x,o.p.z)+.05;if(o.p.y>b+.01){o.v.y-=11*dt;o.v.x*=1-dt*.9;o.v.z*=1-dt*.9;o.p.addScaledVector(o.v,dt);o.roll+=dt*(4+5*o.h[0]);o.neig=min(1.2,o.neig+dt*2);o.schlag=.55+.25*sin(uhr*30+o.i);o.falt=.25;if(o.p.y<=b){o.p.y=b;o.roll=PI*.92;o.neig=.1;o.schlag=.12;o.falt=.35;if(o.h[1]<.5)wirbel?.(o.p.x,b,o.p.z,2,.3);}}
     o.asche=max(0,min(1,(o.fall-.75)/1.25));o.glut=.4;if(o.asche>=1){o.da=false;o.fall=-1;continue;}}
    else if(s.tod>=0){o.v.y+=dt*7;o.v.x+=sin(o.h[0]*6.28)*dt*9;o.v.z+=cos(o.h[0]*6.28)*dt*9;o.p.addScaledVector(o.v,dt);o.ph+=dt*24;o.schlag=.1+.8*sin(o.ph);o.falt=0;o.yaw=atan2(o.v.x,o.v.z);o.neig=-.45;o.roll*=.9;o.asche=max(0,(s.tod-1.5)/1.4);if(o.asche>=1){o.da=false;continue;}}
    q.setFromEuler(eu.set(o.neig,o.yaw,o.roll));mat.compose(o.p,q,gr.setScalar(o.gross));netz.setMatrixAt(n,mat);lage.setXYZW(n,o.schlag,o.falt,o.glut,o.asche);n++;}}
  netz.count=n;netz.visible=n>0;if(n){netz.instanceMatrix.needsUpdate=lage.needsUpdate=true;}}
 function los(e){for(const s of schwarm)if(s.e===e&&s.tod<0){s.e=null;for(const o of s.l)o.da=false;}}
 function leer(){for(const s of schwarm){s.e=null;s.tod=-1;for(const o of s.l){o.da=false;o.fall=-1;}}netz.visible=false;}
 function probe(an,o){netz.visible=an;if(!an)return;netz.count=1;mat.makeTranslation(o.x,o.y+.3,o.z);netz.setMatrixAt(0,mat);lage.setXYZW(0,.2,0,.3,0);netz.instanceMatrix.needsUpdate=lage.needsUpdate=true;}
 return {netz,fliegen,verlieren,tick,los,leer,probe,hat:e=>schwarm.some(s=>s.e===e),traeger:()=>schwarm.filter(s=>s.e&&s.tod<0).map(s=>s.e)};}
// Leere Bewegungen für das Grundgerüst der Gegner: Die Krähen fliegen gerechnet, nur die Zeiten zählen
export const SCHWARMZEIT={Idle:[2,1],Walk:[1,1],Lauer:[2,1],Auftritt:[.9,0],Attack:[1.45,0,.80,1.12],Hit:[.35,0],Taumel:[1.9,0],Death:[2.6,0],Sturm:[1,1],Anlauf:[1,1]};
export function schwarmClips(T){return Object.entries(SCHWARMZEIT).map(([n,[d,rund,schlag,schlag2]])=>{const c=new T.AnimationClip(n,d,[]);c.userData={rund:!!rund,...(schlag?{schlag}:{}),...(schlag2?{schlag2}:{})};return c;});}
