// Wasser: ein eigener leichter Shader für jede Wasserfläche im zweiten Gebiet.
//
// Bis V. 0.9.20 war die Rinne eine glatte Farbfläche ohne Textur und ohne Wellen. Zu sehen waren nur Glanzpunkte der
// Lampen und die Ascheflocken davor. In der Schlucht gab es gar kein Wasser. Vergleich: ?wasser=alt
//
// Eine Fläche besteht aus: zwei Wellenbewegungen, dunkler Tiefe, gerechneter Spiegelung (Himmel, Mond, Mauern, Bögen,
// Lampen, Figuren), weichem Ufer mit Schaum und nassem Rand, Ringen um Figuren. Nichts davon zeichnet die Szene ein
// zweites Mal, es kommt kein Licht dazu. „Niedrig" nutzt eine kürzere Fassung desselben Shaders.

export const FLUSS=-4.9;                                  // Wasserspiegel in der Schlucht
const RINNE={x0:74.6,x1:107.8,z:-7.7,halb:.72,y:.13};     // Rinne auf dem Aquädukt
// Übergelaufenes Wasser auf dem Deck: x, z, halbe Breite, halbe Tiefe. Man kann hindurchlaufen.
export const LACHEN=[[103.6,-4.5,4.3,1.85],[80.6,-4.9,3.0,1.45],[116.2,-3.2,2.5,1.6]];
const FIGUREN=6,LAMPEN=3;

function zufall(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
// Kachelbare Wellen: RG Neigung, B Höhe, A feines Muster für Schaum
function wellenBild(T,n=128){
 const feld=(start,seed,okt)=>{const o=new Float32Array(n*n);let amp=1,sum=0;for(let k=0,z=start;k<okt;k++,z*=2,amp*=.5){const r=zufall(seed+k*31),g=Float32Array.from({length:z*z},r);sum+=amp;
  for(let y=0;y<n;y++)for(let x=0;x<n;x++){const u=x/n*z,v=y/n*z,i=u|0,j=v|0;let a=u-i,b=v-j;a=a*a*a*(a*(a*6-15)+10);b=b*b*b*(b*(b*6-15)+10);const q=(p,s)=>g[(s%z)*z+p%z];o[y*n+x]+=amp*((q(i,j)*(1-a)+q(i+1,j)*a)*(1-b)+(q(i,j+1)*(1-a)+q(i+1,j+1)*a)*b);}}
  for(let i=0;i<o.length;i++)o[i]/=sum;return o;};
 const h=feld(6,41,4),s=feld(11,977,3),d=new Uint8Array(n*n*4),k=v=>Math.max(0,Math.min(255,v*255));
 for(let y=0;y<n;y++)for(let x=0;x<n;x++){const i=y*n+x,dx=h[y*n+(x+1)%n]-h[y*n+(x+n-1)%n],dy=h[((y+1)%n)*n+x]-h[((y+n-1)%n)*n+x];d.set([k(.5-dx*4),k(.5-dy*4),k((h[i]-.5)*1.8+.5),k((s[i]-.5)*2+.5)],i*4);}
 const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;
}

// Weniger Dreiecke für kleine Steine: Punkte, die nah beieinander liegen, fallen zusammen
function grob(T,g,n){const p=g.attributes.position;g.computeBoundingBox();const b=g.boundingBox,s=b.getSize(new T.Vector3()),z=Math.max(s.x,s.y,s.z)/n,netz=new Map(),wer=[];
 for(let i=0;i<p.count;i++){const k=((p.getX(i)-b.min.x)/z|0)+((p.getY(i)-b.min.y)/z|0)*1024+((p.getZ(i)-b.min.z)/z|0)*1048576;if(!netz.has(k))netz.set(k,i);wer[i]=netz.get(k);}
 const ix=g.index,c=ix?ix.count:p.count,neu=[];for(let i=0;i<c;i+=3){const [a,d,e]=[0,1,2].map(k=>wer[ix?ix.getX(i+k):i+k]);if(a!==d&&d!==e&&a!==e)neu.push(a,d,e);}
 const o=new T.BufferGeometry();for(const k in g.attributes)o.setAttribute(k,g.attributes[k]);o.setIndex(neu);return o;}

export function wasser(T,{grafik,felsen}){
 const wellen=wellenBild(T),mond=new T.Vector3(-8,10,-2).normalize();
 const U={zeit:{value:0},wellen:{value:wellen},mond:{value:mond},
  figuren:{value:Array.from({length:FIGUREN},()=>new T.Vector4(0,0,0,0))},   // x, z, Stärke der Ringe, Höhe des Spiegelbilds
  lampen:{value:Array.from({length:LAMPEN},()=>new T.Vector4(0,-99,0,0))},   // Ort, Stärke
  schein:{value:new T.Vector4(0,0,0,0)}};                                    // Seelenfalter: x, z, Stärke, Reichweite
 const nebel=()=>T.UniformsUtils.clone(T.UniformsLib.fog),fertig=[];
 const mach=(vertexShader,fragmentShader,einfach,o={})=>{const m=new T.ShaderMaterial({uniforms:{...nebel(),...U,...(o.eigen||{})},vertexShader,fragmentShader,fog:true,transparent:true,depthWrite:false,defines:einfach?{EINFACH:1}:{},side:o.side??T.FrontSide,forceSinglePass:true});m.name='Wasser';return m;};

 const VERTEX=`attribute float ufer;attribute vec3 lauf;varying float vUfer;varying vec3 vLauf,vOrt;
 #include <common>
 #include <fog_pars_vertex>
 void main(){vUfer=ufer;vLauf=lauf;vec4 w=modelMatrix*vec4(position,1.);vOrt=w.xyz;vec4 mvPosition=viewMatrix*w;gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`;
 // vLauf: Strömung in x und z, dann die Art: 0 Lache, 1 Rinne, 2 Fluss
 const FRAGMENT=`uniform float zeit;uniform sampler2D wellen;uniform vec3 mond;uniform vec4 figuren[${FIGUREN}];uniform vec4 lampen[${LAMPEN}];uniform vec4 schein;
 varying float vUfer;varying vec3 vLauf,vOrt;
 #include <common>
 #include <fog_pars_fragment>
 void main(){
  vec2 p=vOrt.xz,l=vLauf.xy*zeit;float fluss=smoothstep(1.4,1.6,vLauf.z),rinne=smoothstep(.4,.6,vLauf.z)*(1.-fluss);
  // Zwei Wellenzüge in verschiedener Größe und Richtung
  float masz=mix(1.,.42,fluss);
  vec4 a=texture2D(wellen,(p-l)*.31*masz+vec2(0.,zeit*.013));
  #ifdef EINFACH
  vec4 b=a.yxwz;
  #else
  vec4 b=texture2D(wellen,(vec2(.8*p.x+.6*p.y,.8*p.y-.6*p.x)-l*.55)*.83*masz-vec2(zeit*.021,zeit*.017));
  #endif
  vec2 n=((a.xy-.5)*1.1+(b.xy-.5)*.8)*mix(.20,mix(.34,.42,fluss),max(fluss,rinne));
  float ufer=vUfer+(a.b-.5)*mix(.80,.12,rinne)*mix(1.,1.6,fluss)+(b.a-.5)*mix(.03,.12,fluss);
  // Pfeiler und Bögen stehen im Fluss
  if(fluss>.5){vec2 q=vec2(abs(mod(p.x-74.,8.)-4.)-.95,abs(abs(p.y)-7.)-.95);ufer=min(ufer,length(max(q,0.))+(a.b-.5)*.3);
   vec2 g=vec2(abs(mod(p.x-73.,6.)-0.),0.);g=vec2(min(g.x,6.-g.x)-.75,abs(p.y+29.2)-.7);ufer=min(ufer,length(max(g,0.))+(a.b-.5)*.3);}
  if(ufer<-.55)discard;
  vec3 V=normalize(cameraPosition-vOrt);float dunkel=0.,kamm=0.;
  // Ringe um Figuren
  for(int i=0;i<${FIGUREN};i++){vec4 f=figuren[i];if(f.z<=0.)continue;vec2 d=p-f.xy;float r=length(d);if(r>2.6)continue;
   float w=sin(r*11.-zeit*7.)*exp(-r*1.15)*f.z*smoothstep(.10,.38,r);n+=d/max(r,.05)*w*.95;kamm+=max(0.,w-.10)*.9;}
  vec3 N=normalize(vec3(n.x,1.,n.y)),R=reflect(-V,N);R.y=max(R.y,.03);
  float fresnel=.045+.955*pow(1.-clamp(dot(N,V),0.,1.),4.);
  // Spiegelung: dunkler Himmel mit Wolken
  vec3 himmel=mix(vec3(.030,.044,.074),vec3(.012,.020,.040),clamp(R.y*1.2,0.,1.));
  #ifndef EINFACH
  float wolke=smoothstep(.42,.8,texture2D(wellen,R.xz/(R.y+.3)*.11+p*.004+zeit*.0011).b);himmel+=vec3(.105,.140,.205)*wolke;
  // Was im Norden steht, spiegelt sich dunkel: Brüstung an der Rinne, zweite Brücke am Fluss
  float ziel=mix(-9.05,-29.2,fluss),weg=(ziel-p.y)/min(R.z,-.02),hoch=vOrt.y+R.y*weg,quer=p.x+R.x*weg;
  if(ziel<p.y){float zu=1.-smoothstep(.75,1.05,hoch);
   if(fluss>.5){float bogen=abs(mod(quer-73.,6.)-3.);zu=(1.-smoothstep(-.6,.1,hoch))*(1.-smoothstep(.1,-.25,bogen-1.75)*(1.-smoothstep(-2.4,-2.,hoch+max(0.,bogen-.6)*.7)));}
   else zu*=mix(1.-smoothstep(1.,3.,p.y+8.),1.,rinne);
   dunkel=zu*.86;}
  for(int i=0;i<${FIGUREN};i++){vec4 f=figuren[i];if(f.w<=0.)continue;vec2 d=f.xy-p,q=normalize(R.xz);float s=dot(d,q);if(s<0.||s>5.)continue;
   float h=s*R.y/max(length(R.xz),.05);dunkel=max(dunkel,(1.-smoothstep(.18,.42,abs(d.x*q.y-d.y*q.x)))*(1.-smoothstep(f.w*.8,f.w,h))*.9);}
  #endif
  vec3 spiegel=himmel*(1.-dunkel);
  float g=max(dot(R,mond),0.);spiegel+=vec3(.55,.72,1.)*(pow(g,60.)*.55+pow(g,260.)*.8)*(1.-dunkel);
  #ifndef EINFACH
  for(int i=0;i<${LAMPEN};i++){vec4 f=lampen[i];if(f.w<=0.)continue;vec3 d=f.xyz-vOrt;float s=max(dot(d,R),0.);vec3 e=d-R*s;spiegel+=vec3(1.,.46,.13)*f.w*(exp(-dot(e,e)*26.)*2.2+exp(-dot(e,e)*4.)*.10);}
  #endif
  // Dunkle Tiefe, zum Ufer hin heller und durchsichtiger
  float tief=smoothstep(0.,mix(.75,2.6,fluss),ufer);
  vec3 farbe=mix(vec3(.013,.021,.022),vec3(.0022,.0055,.0085),tief)*(.8+.5*a.b);
  farbe+=spiegel*(fresnel*2.1+.16);
  // Seelenfalter werfen einen Schimmer aufs Wasser
  vec2 u=p-schein.xy;farbe+=vec3(.42,.46,.05)*schein.z*exp(-dot(u,u)/max(schein.w*schein.w,.01))*(.045+.20*pow(clamp(1.-abs(a.b-b.b)*4.5,0.,1.),5.)*smoothstep(.35,.7,a.b));
  // Schaum: feine Säume, die mit den Wellen vor und zurück laufen
  float puls=.5+.5*sin(zeit*.9+p.x*.6+a.b*5.);float muster=smoothstep(.46,.72,b.a*.6+a.a*.5);
  float saum=(1.-smoothstep(.01,.05+.05*puls,ufer))*smoothstep(-.03,.02,ufer)*(.25+.75*muster)+.5*smoothstep(.045,.0,abs(ufer-.20-.13*puls))*muster*fluss;
  float schaum=clamp(saum*mix(mix(.10,.30,rinne),1.,fluss)+kamm*.42+rinne*.4*smoothstep(105.5,107.8,p.x)*muster,0.,1.);
  farbe=mix(farbe,vec3(.105,.130,.150),schaum*.8);
  // Nasser Rand auf den Steinen: nur dunkler, kein Wasser
  float nass=1.-smoothstep(-.02,mix(.16,.03,max(fluss,rinne)),ufer);
  float deck=mix(mix(mix(.66,.90,rinne),.95,tief),.98,fluss*tief);deck=max(deck*smoothstep(-.02,mix(.30,.07,max(fluss,rinne)),ufer),schaum*.7);
  float feucht=nass*.46*smoothstep(-.55,-.10,ufer);
  gl_FragColor=vec4(mix(farbe,vec3(.002,.003,.004),nass),max(deck*(1.-nass),feucht));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`;
 const wasserMat=[mach(VERTEX,FRAGMENT,false),mach(VERTEX,FRAGMENT,true)];

 // Fallendes Wasser und der Schwall des Ertrunkenen: Strähnen statt Punkte. uv.y läuft in Fließrichtung, fest.x ist das Alter.
 const FALLV=`varying vec2 vUv;
 #include <common>
 #include <fog_pars_vertex>
 void main(){vUv=uv;vec4 mvPosition=modelViewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mvPosition;
 #include <fog_vertex>
 }`;
 const FALLF=`uniform float zeit;uniform sampler2D wellen;uniform vec4 fest;varying vec2 vUv;
 #include <common>
 #include <fog_pars_fragment>
 void main(){
  float t=vUv.y,s=texture2D(wellen,vec2(vUv.x*fest.z,t*.35-zeit*fest.w)).b,f=texture2D(wellen,vec2(vUv.x*fest.z*2.3+.37,t*.8-zeit*fest.w*1.7)).a;
  float rand=smoothstep(0.,.16,vUv.x)*smoothstep(1.,.84,vUv.x),dicht=smoothstep(.22+.20*t,.56,s*.65+f*.42)*rand;
  float front=fest.x<0.?1.:smoothstep(fest.x*1.5,fest.x*1.5-.22,t)*smoothstep(fest.x*1.7-1.05,fest.x*1.7-.6,t);
  vec3 farbe=mix(vec3(.020,.032,.042),vec3(.20,.25,.29),smoothstep(.34,.74,f)*(.5+.5*t));
  gl_FragColor=vec4(farbe,clamp(dicht*fest.y*front*(.55+.45*smoothstep(.4,.8,f))*(fest.x<0.?1.:smoothstep(1.,.72,t)),0.,1.));
  #include <tonemapping_fragment>
  #include <colorspace_fragment>
  #include <fog_fragment>
 }`;
 const strahl=(fest)=>{const m=mach(FALLV,FALLF,false,{side:T.DoubleSide,eigen:{fest:{value:fest}}});m.name='Wasserstrahl';return m;};

 // ---- Flächen ----
 function flaeche(teile){ // teile: {x0,x1,z0,z1,nx,nz,y,ufer(x,z),lauf}
  const p=[],u=[],l=[],ix=[];for(const q of teile){const o=p.length/3,w=q.nx+1;for(let j=0;j<=q.nz;j++)for(let i=0;i<w;i++){const x=q.x0+(q.x1-q.x0)*i/q.nx,z=q.z0+(q.z1-q.z0)*j/q.nz;p.push(x,q.y,z);u.push(q.ufer(x,z));l.push(...q.lauf);}
   for(let j=0;j<q.nz;j++)for(let i=0;i<q.nx;i++){const a=o+j*w+i,V=[a,a+1,a+w,a+w+1];if(V.every(k=>u[k]<-1.1))continue;ix.push(a,a+w,a+1,a+1,a+w,a+w+1);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('ufer',new T.Float32BufferAttribute(u,1));g.setAttribute('lauf',new T.Float32BufferAttribute(l,3));g.setIndex(ix);g.computeBoundingSphere();return g;
 }
 const netze=[];let lampenOrte=[],strahlen=[],fall=null,bereit=false;
 function neu(g,ordnung,name){const m=new T.Mesh(g,wasserMat[grafik?.art==='niedrig'?1:0]);m.renderOrder=ordnung;m.name=name;m.userData.ohneSchatten82=true;netze.push(m);return m;}

 // gruppe: Abschnitt des Aquädukts, tal(x,z): Boden der Schlucht, lampen: Liste [x,y,z], felsMat: Material der Ufersteine
 function aquaedukt({gruppe,tal,lampen,felsMat,felsen}){
  lampenOrte=[...lampen.filter(l=>l[0]>72&&l[0]<124),[98,.9,2.4]];
  const oval=([cx,cz,b,t])=>(x,z)=>(1-Math.hypot((x-cx)/b,(z-cz)/t))*Math.min(b,t);
  const wand=(x)=>Math.min(x-74.9,121.1-x);
  const oben=[{x0:RINNE.x0,x1:RINNE.x1,z0:RINNE.z-RINNE.halb,z1:RINNE.z+RINNE.halb,nx:12,nz:6,y:RINNE.y,ufer:(x,z)=>RINNE.halb-Math.abs(z-RINNE.z)-.02,lauf:[.42,0,1]},
   ...LACHEN.map(q=>({x0:q[0]-q[2]*1.35,x1:q[0]+q[2]*1.35,z0:Math.max(-6.62,q[1]-q[3]*1.35),z1:q[1]+q[3]*1.35,nx:16,nz:9,y:.034,ufer:oval(q),lauf:[.05,.02,0]}))];
  gruppe.add(neu(flaeche(oben),1,'Wasser: Rinne und Lachen'));
  gruppe.add(neu(flaeche([{x0:74.2,x1:121.8,z0:-40,z1:34,nx:24,nz:40,y:FLUSS,ufer:(x,z)=>Math.min((FLUSS-tal(x,z))/.22,wand(x)),lauf:[.03,.16,2]}]),-5,'Wasser: Fluss'));
  // Absturz am zweiten Bruch
  const h=RINNE.y-FLUSS+.1,g=new T.PlaneGeometry(1.35,h,3,8),v=g.attributes.position,uv=g.attributes.uv;for(let i=0;i<v.count;i++){const t=.5-v.getY(i)/h;uv.setY(i,t);v.setZ(i,.95*Math.sqrt(Math.max(0,t)));}
  fall=new T.Mesh(g,strahl(new T.Vector4(-1,1.15,1.15,.62)));fall.rotation.y=Math.PI/2;fall.position.set(107.75,(RINNE.y+FLUSS)/2,RINNE.z);fall.name='Wasser: Absturz';fall.renderOrder=2;gruppe.add(fall);
  // Nasse Steine am Ufer, zwischen den Bögen und am Bruch der Rinne
  if(felsen){const r=zufall(733),l=[];for(let x=75.6;x<121.5;x+=1.15+r()*1.5){const s=r();let z=-20;while(z>-39&&tal(x,z)<FLUSS-.12)z-=.3;l.push([x,FLUSS-.18-r()*.12,z+.7-r()*1.3,.35+s*s*.95,r()*6.283]);}
   for(const [x,z,s] of [[108.9,-6.1,.5],[109.6,-8.6,.7],[107.9,-9,.42],[99.4,-3.0,.2],[107.2,-2.9,.24],[83.7,-4.3,.18],[118.4,-2.1,.2]])l.push([x,z<-6||x>108.5?-.3:-.04,z,s,x*z]);
   for(const [x,z] of [[80.2,-9.2],[88,-9.4],[95.6,-9.1],[104.2,-9.3],[111.9,-9.4],[107,-10.6],[110.8,-11.8]])l.push([x,FLUSS-.25,z,.6+r()*.7,r()*6.283]);
   const mitte=new T.Matrix4().makeTranslation(-felsen.center.x,-felsen.bounds.min.y,-felsen.center.z),M=new T.Matrix4(),D=new T.Quaternion(),Y=new T.Vector3(0,1,0);
   for(const t of felsen.parts){const m=felsMat(t.material);m.color.multiplyScalar(.62);m.roughness=.34;const b=new T.InstancedMesh(grob(T,t.geometry,9),m,l.length);l.forEach(([x,y,z,s,a],i)=>{M.compose(new T.Vector3(x,y,z),D.setFromAxisAngle(Y,a),new T.Vector3(1,.7,1).multiplyScalar(s/felsen.size.y)).multiply(mitte).multiply(t.matrixWorld);b.setMatrixAt(i,M);});b.computeBoundingSphere();b.receiveShadow=true;b.name='Nasse Steine';b.userData.ohneSchatten82=true;gruppe.add(b);}}
  bereit=true;
 }
 // Schwall des Ertrunkenen: Bogen vom Mund bis zum Boden, 3,9 m weit
 function schwallNetz(){const n=12,k=8,p=[],u=[],ix=[];for(let j=0;j<=n;j++)for(let i=0;i<=k;i++){const t=j/n,w=(i/k-.5)*2*.40*(.35+.65*t),r=.35+3.5*t;p.push(Math.sin(w)*r,1.25+.55*t-1.78*t*t,Math.cos(w)*r);u.push(i/k,t);if(j&&i){const a=(j-1)*(k+1)+i-1,b=a+1,c=a+k+1;ix.push(a,b,c,b,c+1,c);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);g.computeBoundingSphere();return g;}
 function buehne(scene){const g=schwallNetz();strahlen=[0,1].map(()=>{const m=new T.Mesh(g,strahl(new T.Vector4(0,1.5,1.3,.9)));m.visible=false;m.name='Wasserschwall';m.renderOrder=3;scene.add(m);return m;});}
 function schwall(x,y,z,winkel){const m=strahlen.find(m=>!m.visible)||strahlen[0];if(!m)return;m.position.set(x,y,z);m.rotation.y=winkel;m.visible=true;m.material.uniforms.fest.value.x=0;}
 function probe(an,o){for(const m of strahlen){m.visible=an;if(an&&o)m.position.set(o.x,o.y,o.z);}}
 // Alle Fassungen im Ladebildschirm übersetzen: je ein kleines Muster
 function muster(){const g=flaeche([{x0:0,x1:.2,z0:0,z1:.2,nx:1,nz:1,y:.1,ufer:()=>1,lauf:[0,0,0]}]);return wasserMat.map(m=>new T.Mesh(g,m));}

 grafik?.bei(()=>{for(const m of netze)m.material=wasserMat[grafik.art==='niedrig'?1:0];});
 const nass=(x,z)=>x>RINNE.x0&&x<RINNE.x1&&Math.abs(z-RINNE.z)<RINNE.halb||LACHEN.some(q=>Math.hypot((x-q[0])/q[2],(z-q[1])/q[3])<1.02);
 const alt=new WeakMap(),jetztNah=[];
 // held und gegner: Gruppen mit position; nur in der Nähe des Aquädukts zu tun
 function tick(dt,held,figuren){
  for(const m of strahlen)if(m.visible){const f=m.material.uniforms.fest.value;f.x+=dt/.95;if(f.x>1)m.visible=false;}
  if(!bereit||held.x<56||held.x>140)  return;
  U.zeit.value=(U.zeit.value+dt)%2000;
  jetztNah.length=0;for(const g of figuren){if(jetztNah.length>=FIGUREN)break;const p=g.position;if(!g.visible||Math.abs(p.x-held.x)>15||p.y<-.8||p.y>1.5)continue;if(p.z>-1||p.z<-9.4)continue;jetztNah.push(g);}
  const F=U.figuren.value;for(let i=0;i<FIGUREN;i++){const g=jetztNah[i],f=F[i];if(!g){f.set(0,0,0,0);continue;}const p=g.position;let a=alt.get(g);if(!a)alt.set(g,a={x:p.x,z:p.z,v:0});
   const v=Math.min(1,Math.hypot(p.x-a.x,p.z-a.z)/Math.max(dt,.004)/2.2);a.x=p.x;a.z=p.z;a.v+=(v-a.v)*Math.min(1,dt*5);f.set(p.x,p.z,nass(p.x,p.z)?.28+.72*a.v:0,1.85);}
  // Die drei nächsten Lampen
  lampenOrte.sort((a,b)=>Math.abs(a[0]-held.x)-Math.abs(b[0]-held.x));const L=U.lampen.value;for(let i=0;i<LAMPEN;i++){const q=lampenOrte[i];if(q)L[i].set(q[0],q[1],q[2],.9+.1*Math.sin(U.zeit.value*9+q[0]));}
 }
 return {aquaedukt,buehne,schwall,probe,muster,tick,uniforms:U,nass,get bereit(){return bereit;},RINNE};
}
