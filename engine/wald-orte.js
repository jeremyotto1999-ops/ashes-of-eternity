// Orte im Roten Wald (Entwurf): Netze und Kokons, Käfige, Namenstafeln, Hochsitz, umgestürzter Stamm, Zählstöcke.
// Alles selbst gebaut, wird mit dem Wald auf- und abgebaut. Orte und Bedeutung stehen in WALD.md (Karte seit V. 0.9.47).
// Netze und Kokons gehören zu vier Gegenden: 0 Riesenspinne, 1 Weberschlucht, 2 Weißer Faden (Vorboten), 3 Nest.
const {sin,cos,PI,min,max,hypot,abs}=Math;
export const RIEGEL=[498,0];                    // Stamm auf dem geraden Weg, geht nur von Osten auf
export const WEISS=[417,-22.6];                 // die eine weiße Lilie
export const KESSEL=[441,-15],LICHTUNG=[545,-30],NEST=[606,0]; // Kampfplätze: Riesenspinne, Jägermeister, Große Spinne
export const HOCHSITZ=[552.6,-17.2],ATEM=[489.4,-23.4],SCHMIED=[459.6,-5.4],DURNHELM=[502.9,37.2],KAMMER=[500.4,39.2],STIMME=[433.4,7.6];
// Drei Lichter, die nicht flackern: x, z, Höhe
const LICHTER=[[496.4,22.8,1.5],[494.2,27,1.4],[497.4,31.4,1.35]];
// Kokons: x, z, Höhe der Mitte, Größe. Der erste ist der, der noch atmet
const KOKONS=[[ATEM[0],ATEM[1],1.25,1.15],
 // Riesenspinne
 [431.4,-18.6,1.9,1],[435.2,-22.4,1.5,1.2],[439.4,-24.2,2.1,1.05],[443.6,-24,1.6,1.25],[447.6,-21.8,2,.95],[450.4,-18,1.6,1.05],[432.2,-16,2.4,.7],[445.8,-23.4,2.6,.7],[437.2,-23.8,2.7,.65],
 // Weberschlucht
 [478.4,-13.4,2.3,.75],[484.6,-18.6,2.1,.85],[486.8,-14,2.5,.65],[494.8,-25.4,2,.9],[500.6,-25.6,1.7,1.05],[506.8,-23.2,2.3,.8],[510.4,-19,2.1,.75],[516.6,-13.6,2.4,.65],[498.4,-14.8,2.6,.6],
 // Vorboten: erst einer, dann immer mehr
 [537.8,-9.2,1.7,.95],[547.2,8,1.5,1.05],[562.8,5.2,1.8,.9],[568.4,-11.4,1.4,1.1],[572.2,-3.6,2.2,.7],[577.6,9.6,1.6,1],[581,-8.6,1.9,.95],[585.4,5.4,1.5,1.1],[588.4,-7.4,2,.9],[579.4,3.6,2.5,.6],[592,7.4,1.7,1],
 // Nest: im Rund, groß und klein
 [594.6,-9.4,1.8,1.15],[597.8,-12.4,1.5,1.3],[602,-13.8,2.3,1],[606.4,-14.6,1.7,1.35],[610.6,-13.6,2.2,1.05],[614.4,-11.6,1.6,1.25],[617.6,-8,2,1.05],[619.4,-4.4,1.6,1.1],[599.8,-13.4,3.1,.7],[608.4,-14.4,3.2,.7],[616,-10,3,.7],[593.6,8.8,1.7,1.05],[618.4,6.8,1.8,1.1]];
const gegend=x=>x<470?0:x<530?1:x<593?2:3;
// Netze: x, z, Mitte, Breite, Höhe, Drehung
const NETZE=[[431.2,-15.4,1.9,4.2,3.4,.9],[433.6,-20.4,2,5,4,.55],[437.4,-24.4,2,5.2,4.2,.15],[442.6,-25.2,2.1,5.6,4.4,-.05],[447.8,-23.2,2,5,4.1,-.4],[451.6,-18.6,1.9,4.8,3.8,-.7],[430.6,-6.4,1.4,2.6,2.4,1.1],[454.4,-10.6,1.4,3,2.6,-.8],
 [477.2,-11.6,1.8,3.8,3.4,.5],[482,-17.6,1.8,4.2,3.6,.35],[487.4,-24.4,1.9,4.6,3.8,.4],[492.6,-26.6,2,5,4,.1],[498.4,-26.8,2,5.2,4.2,0],[504.2,-25.8,2,5,4,-.2],[509.4,-21.8,1.9,4.6,3.8,-.55],[514.4,-17,1.8,4.2,3.4,-.6],[519.4,-10.2,1.6,3.4,3,-.7],[489,-13.6,1.3,2.6,2.2,.8],[506,-14,1.3,2.6,2.2,-.6],
 [536.4,-10.6,1.5,3,2.6,.5],[561.4,-10.8,1.7,3.8,3.2,.2],[568.4,-12.2,1.8,4.4,3.6,-.1],[572.6,-2.6,1.5,3,2.6,.4],[577.4,-7.6,1.8,4.4,3.6,.15],[585,-7.8,1.9,4.6,3.8,-.05],[590.6,-7.6,1.9,4.4,3.8,.3],[580.8,8.4,1.5,3.4,2.8,-.3],
 [593.8,-9.8,2.2,5.4,4.6,.75],[597.2,-13.2,2.4,6,5,.45],[602.4,-15,2.6,6.4,5.4,.15],[608.4,-15.4,2.6,6.6,5.4,-.08],[614,-13.4,2.5,6.2,5.2,-.45],[618.2,-8.6,2.3,5.6,4.8,-.9]];
const KAEFIGE=[[477.6,11.4,0],[485,9.8,1],[484.4,18.6,0],[490.6,14.6,1],[490.2,24.6,0],[500,15.2,1],[504.4,23.6,0],[508.4,12.2,1],[511.4,16.8,0],[518,11.8,1],[467.6,20.2,1],[458.8,21,0]];
const zufall=q=>()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296);

export function waldOrte(T,K){
 // K: boden(x,z), messen(x,z), U (gemeinsame Werte der Shader), offen(id)
 // Je Gegend eigene Werte: reißen, beben, sinken. Zeit und der atmende Kokon gelten überall
 const U={zeit:K.U.zeit,atem:{value:1},auf:{value:0}},UG=[0,1,2,3].map(()=>({riss:{value:0},beben:{value:99},sinkt:{value:0},ab:0}));
 const hindernisse=[],nach=(x,z,w,d,o={})=>{const h={x,z,w,d,margin:.2,...o};hindernisse.push(h);return h;};
 for(const [x,z,s] of KAEFIGE)nach(x+(s?-1.05:1.05),z-.2,.34,.34);
 for(const [a,b] of [[-1.15,-1],[1.15,-1],[-1.15,1],[1.15,1]])nach(HOCHSITZ[0]+a,HOCHSITZ[1]+b,.4,.4);
 nach(ATEM[0],ATEM[1],.8,.7);nach(LICHTUNG[0],LICHTUNG[1]-9.4,3,2.4);
 nach(RIEGEL[0],RIEGEL[1]-5.4,1.7,8.2);nach(RIEGEL[0],RIEGEL[1]+5.4,1.7,8.2);const riegel=nach(RIEGEL[0],RIEGEL[1],1.7,2.7,{riegel82:true});
 const eigen=[];let gruppe=null,pfropf=null,weg=0;

 // ---------- Kleiner Baukasten: Rohre und Bretter in eine Geometrie ----------
 function bau(){
  const p=[],n=[],uv=[],f=[],ix=[];
  const V=(...a)=>new T.Vector3(...a);
  return {
   rohr(pk,rad,S,farbe,deckel){const start=p.length/3;let lang=0;pk.forEach((c,i)=>{const a=pk[max(0,i-1)],b=pk[min(pk.length-1,i+1)],d=V(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),h=abs(d.y)>.9?V(1,0,0):V(0,1,0),e=V().crossVectors(d,h).normalize(),g=V().crossVectors(d,e);if(i)lang+=hypot(c[0]-pk[i-1][0],c[1]-pk[i-1][1],c[2]-pk[i-1][2]);
     for(let k=0;k<=S;k++){const w=k/S*2*PI,R=typeof rad==='function'?rad(i/(pk.length-1),w):rad,x=e.x*cos(w)+g.x*sin(w),y=e.y*cos(w)+g.y*sin(w),z=e.z*cos(w)+g.z*sin(w);p.push(c[0]+x*R,c[1]+y*R,c[2]+z*R);n.push(x,y,z);uv.push(k/S*(S>9?5:S>5?2:.5),lang*.6);f.push(...farbe);}});
    for(let i=0;i<pk.length-1;i++)for(let k=0;k<S;k++){const a=start+i*(S+1)+k,b=a+S+1;ix.push(a,a+1,b,a+1,b+1,b);}
    if(deckel)for(const [i,s] of [[0,-1],[pk.length-1,1]]){const a=pk[i],b=pk[i?i-1:1],d=V(a[0]-b[0],a[1]-b[1],a[2]-b[2]).normalize(),m=p.length/3;p.push(a[0]-d.x*.35,a[1]-d.y*.35,a[2]-d.z*.35);n.push(d.x,d.y,d.z);uv.push(.5,.5);f.push(...deckel.map(x=>x*.25));for(let k=0;k<=S;k++){const o=(start+i*(S+1)+k)*3;p.push(p[o],p[o+1],p[o+2]);n.push(d.x,d.y,d.z);uv.push(.5+.5*cos(k/S*6.28),.5+.5*sin(k/S*6.28));f.push(...deckel);}for(let k=0;k<S;k++)s>0?ix.push(m,m+1+k,m+2+k):ix.push(m,m+2+k,m+1+k);}},
   brett(c,g,ry,rz,farbe,bild){const q=new T.BoxGeometry(...g),m=new T.Matrix4().compose(V(...c),new T.Quaternion().setFromEuler(new T.Euler(0,ry,rz,'YXZ')),V(1,1,1));q.applyMatrix4(m);const s=p.length/3;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);const u=q.attributes.uv.array;for(let i=0;i<u.length;i+=2)bild?uv.push((bild[0]+u[i])*bild[2],(bild[1]+u[i+1])*bild[3]):uv.push(u[i]*g[0],u[i+1]*max(g[1],g[2]));for(let i=0;i<24;i++)f.push(...farbe);for(const i of q.index.array)ix.push(s+i);q.dispose();},
   fertig(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('color',new T.Float32BufferAttribute(f,3));g.setIndex(ix);return g;}};
 }
 const leinwand=(B,H,z,farbe=true)=>{const c=document.createElement('canvas');c.width=B;c.height=H;z(c.getContext('2d'),B,H);const t=new T.CanvasTexture(c);if(farbe)t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;eigen.push(t);return t;};

 // ---------- Netze ----------
 function netzBild(){return leinwand(512,512,(q,N)=>{const r=zufall(88),c=N*.5,n=17,W=[],L=[];for(let i=0;i<n;i++){W.push(i/n*6.283+(r()-.5)*.22);L.push(N*(.44+.05*r()));}
  q.strokeStyle='#fff';q.lineCap='round';q.shadowColor='rgba(255,255,255,.8)';q.shadowBlur=3;
  for(let i=0;i<n;i++){q.globalAlpha=.95;q.lineWidth=2;q.beginPath();q.moveTo(c,c);q.lineTo(c+cos(W[i])*L[i]*1.12,c+sin(W[i])*L[i]*1.12);q.stroke();}
  for(let k=1;k<17;k++){const v=(k+.35*r())/17;for(let i=0;i<n;i++){if(r()<.13+.12*v)continue;const j=(i+1)%n,a=[c+cos(W[i])*L[i]*v,c+sin(W[i])*L[i]*v],b=[c+cos(W[j])*L[j]*v,c+sin(W[j])*L[j]*v],m=[(a[0]+b[0])/2,(a[1]+b[1])/2],z=.80+.1*r();q.globalAlpha=.45+.4*r();q.lineWidth=1+.7*r();q.beginPath();q.moveTo(...a);q.quadraticCurveTo(c+(m[0]-c)*z,c+(m[1]-c)*z,...b);q.stroke();}}
  // zerrissene Fäden, die herunterhängen
  for(let i=0;i<26;i++){const x=c+(r()-.5)*N*.7,y=c+(r()-.5)*N*.5,l=20+r()*90;q.globalAlpha=.55;q.lineWidth=1.2;q.beginPath();q.moveTo(x,y);q.quadraticCurveTo(x+(r()-.5)*16,y+l*.6,x+(r()-.5)*24,y+l);q.stroke();}});}
 function netze(karte,nr){const UN=UG[nr],[kx,kz]=nr===3?NEST:KESSEL,[bx,bz]=nr===3?[24,23]:[17,15];
  const p=[],uv=[],zart=[],ix=[],G=5,quad=(f,phase)=>{const s=p.length/3;for(let j=0;j<=G;j++)for(let i=0;i<=G;i++){const u=i/G,v=j/G;p.push(...f(u,v));uv.push(u,v);zart.push(phase,sin(u*PI)*sin(v*PI));}for(let j=0;j<G;j++)for(let i=0;i<G;i++){const a=s+j*(G+1)+i,b=a+G+1;ix.push(a,a+1,b,a+1,b+1,b);}};
  NETZE.forEach(([x,z,h,b,l,w],n)=>{if(gegend(x)!==nr)return;const y=K.boden(x,z)+h;quad((u,v)=>{const a=(u-.5)*b,t=sin(u*PI)*sin(v*PI);return [x+cos(w)*a+sin(w)*t*.35,y+(v-.5)*l-t*.15,z-sin(w)*a+cos(w)*t*.35];},n*1.7);});
  // Bodennetz auf der Lichtung der Riesenspinne und im Nest
  if(nr===0||nr===3)quad((u,v)=>{const x=kx+(u-.5)*bx,z=kz+(v-.5)*bz;return [x,K.boden(x,z)+.07,z];},0);
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('zart',new T.Float32BufferAttribute(zart,2));g.setIndex(ix);
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),zeit:U.zeit,riss:UN.riss,karte:{value:karte}},fog:true,transparent:true,depthWrite:false,side:T.DoubleSide,
   vertexShader:`attribute vec2 zart;uniform float zeit,riss;varying vec2 u;varying float ph;
   #include <common>
   #include <fog_pars_vertex>
   void main(){u=uv;ph=zart.x;vec3 w=position;w.z+=zart.y*(.10*sin(zeit*1.1+zart.x)+.04*sin(zeit*2.7+zart.x*3.));w.y-=riss*riss*zart.y*1.6;vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
   }`,fragmentShader:`uniform sampler2D karte;uniform float riss;varying vec2 u;varying float ph;
   #include <common>
   #include <fog_pars_fragment>
   void main(){float a=texture2D(karte,u).a;float r=fract(sin(dot(floor(u*14.)+ph,vec2(12.98,78.23)))*43758.5);a*=1.-smoothstep(r*.8,r*.8+.2,riss);if(a<.02)discard;gl_FragColor=vec4(vec3(.52,.49,.51),a*.62);
   #include <colorspace_fragment>
   #include <fog_fragment>
   }`}));m.name='Netze';m.renderOrder=3;g.computeBoundingSphere();m.userData.ohneSchatten82=true;return m;
 }
 // ---------- Kokons ----------
 const seidenBild=()=>{const R=zufall(5),karte=leinwand(256,256,(q,n)=>{q.fillStyle='#8d868b';q.fillRect(0,0,n,n);for(let i=0;i<420;i++){const y=R()*n,s=(R()-.5)*90,h=R();q.strokeStyle=`rgba(${h>.45?'214,206,208':'44,38,44'},${.10+.35*R()})`;q.lineWidth=.6+R()*2.4;for(const o of [-n,0,n]){q.beginPath();q.moveTo(-4,y+o);q.bezierCurveTo(n*.3,y+o+s,n*.7,y+o-s,n+4,y+o);q.stroke();}}});karte.wrapS=karte.wrapT=T.RepeatWrapping;return karte;};
 function kokons(karte,nr){
  const KK=KOKONS.map((k,i)=>[k,i]).filter(([k])=>gegend(k[0])===nr);if(!KK.length)return null;
  const P=[],N=14,S=10;for(let i=0;i<=N;i++){const t=i/N;P.push([t,(.36*Math.pow(sin(PI*min(.98,t*.93+.05)),.62)*(1-.28*t)+.02)]);}
  const p=[],uv=[],ix=[];P.forEach(([t,r],i)=>{for(let k=0;k<=S;k++){const w=k/S*2*PI,q=r*(1+.10*sin(w*2+t*5)+.07*sin(w*5-t*17)+.05*sin(t*40));p.push(cos(w)*q+.05*sin(t*6),(t-.5)*1.55,sin(w)*q*.92);uv.push(k/S*2,t*2);}});
  for(let i=0;i<N;i++)for(let k=0;k<S;k++){const a=i*(S+1)+k,b=a+S+1;ix.push(a,b,a+1,a+1,b,b+1);}
  // Fäden nach oben und ein paar lose Enden
  for(const [x,z,l] of [[.02,0,5],[-.05,.03,5],[.16,.04,3.4]]){const s=p.length/3;for(const y of [.7,.7+l])for(const [a,b] of [[-.012,0],[.012,0],[0,.018]]){p.push((y<1?x*.4:x*3)+a,y,z+b);uv.push(0,y);}for(let k=0;k<3;k++){const a=s+k,b=s+(k+1)%3;ix.push(a,b,a+3,b,b+3,a+3);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  g.setAttribute('zart',new T.InstancedBufferAttribute(new Float32Array(KK.flatMap(([k,i],n)=>[i*2.1,i?0:1,(n*7)%KK.length*.16])),3));
  const m=new T.MeshStandardMaterial({map:karte,bumpMap:karte,bumpScale:2.4,roughness:.8,color:0xcfc6c8});m.name='Kokon';
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,U,UG[nr]);q.vertexShader=q.vertexShader.replace('#include <common>',`#include <common>
   attribute vec3 zart;uniform float zeit,beben,sinkt,atem,auf;varying float vAuf;`).replace('#include <begin_vertex>',`#include <begin_vertex>
   {float leib=1.-step(.78,position.y),z8=beben-zart.z,pulse=step(0.,z8)*exp(-z8*1.1)*step(z8,3.)+zart.y*atem*.12;vAuf=zart.y*auf;
   transformed.xz*=1.+leib*(zart.y*atem*.10*(.5+.5*sin(zeit*2.1))+pulse*.10*sin(zeit*47.+position.y*9.));
   transformed.xz*=1.-vAuf*leib*.75;transformed.x+=(.045*sin(zeit*.8+zart.x)+pulse*.10*sin(zeit*39.+zart.x))*(1.6-position.y*.3);transformed.z+=.03*sin(zeit*.63+zart.x*2.)*(1.6-position.y*.3);transformed.y-=sinkt*(1.2+.5*sin(zart.x));}`);
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float vAuf;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\nif(vAuf>.02&&fract(sin(dot(floor(vMapUv*24.),vec2(12.98,78.23)))*43758.5)<vAuf)discard;');};m.customProgramCacheKey=()=>'kokon82';
  const o=new T.InstancedMesh(g,m,KK.length),M=new T.Matrix4(),Q=new T.Quaternion(),Y=new T.Vector3(0,1,0);KK.forEach(([[x,z,h,k],i],n)=>o.setMatrixAt(n,M.compose(new T.Vector3(x,K.boden(x,z)+h,z),Q.setFromAxisAngle(Y,i*1.9),new T.Vector3(k,k,k))));o.castShadow=true;o.name='Kokons';o.computeBoundingSphere();return o;
 }
 // ---------- Holz und Eisen ----------
 const HOLZ=[.024,.019,.023],HELL=[.15,.115,.108],BRETT=[.13,.105,.105],EISEN=[.060,.054,.066];
 function galgen(b,e){
  KAEFIGE.forEach(([x,z,s],i)=>{const r=zufall(40+i*17),n=(a,c)=>a+(c-a)*r(),m=s?-1:1,y=K.boden(x,z),px=x+m*1.05,h=3.5+n(-.2,.4);
   b.rohr([[px,y-.2,z-.2],[px+n(-.05,.05),y+h*.5,z-.2],[px+n(-.06,.06),y+h,z-.2]],t=>.13-.03*t,6,HOLZ);b.rohr([[px+m*.3,y+h-.12,z-.2],[x-m*.35,y+h+.02,z-.2]],.075,5,HOLZ);b.rohr([[px,y+h-.95,z-.2],[px-m*.65,y+h-.1,z-.2]],.05,4,HOLZ);
   // Käfig: am Haken oder heruntergefallen
   const tief=i===9,cy=tief?y+.42:y+1.15+n(0,.25),w=n(0,1),kipp=tief?.5:0,D=(a,q)=>{const X=cos(a+w)*q[0],Z=sin(a+w)*q[0],Y=q[1];return [x+X*cos(kipp)-Y*sin(kipp),cy+X*sin(kipp)+Y*cos(kipp),z+Z];};
   for(let k=0;k<9;k++){const a=k/9*6.283;e.rohr([D(a,[.40,0]),D(a,[.45,.5]),D(a,[.40,1.02]),D(a,[.05,1.36])],.017,3,EISEN);}
   for(const [q,hh] of [[.40,0],[.45,.5],[.40,1.02]])e.rohr(Array.from({length:13},(_,k)=>D(k/12*6.283,[q,hh])),.021,3,EISEN);
   e.rohr([D(0,[0,-.02]),D(0,[0,.02])],.40,10,EISEN,EISEN);if(!tief)e.rohr([[x,cy+1.34,z],[x,y+h,z-.2]],.016,3,EISEN);
   // Lumpen und Knochenreste am Boden des Käfigs
   if(i%3!==1)for(let k=0;k<3;k++)b.rohr([D(k*2,[.05+.2*r(),.06]),D(k*2+1,[.30*r(),.08+.05*r()])],.022,4,[.30,.27,.24]);});
 }
 function hochsitz(b){
  const [x,z]=HOCHSITZ,y=K.boden(x,z);for(const [a,c] of [[-1.15,-1],[1.15,-1],[-1.15,1],[1.15,1]])b.rohr([[x+a*1.12,y-.2,z+c*1.1],[x+a*.9,y+2.9,z+c*.85],[x+a*.86,y+4.6,z+c*.8]],.10,6,HOLZ);
  for(const s of [-1,1]){b.rohr([[x-1.2,y+.5,z+s],[x+1.0,y+2.5,z+s*.88]],.05,4,HOLZ);b.rohr([[x+1.2,y+.6,z+s],[x-1.0,y+2.4,z+s*.88]],.05,4,HOLZ);}
  const r=zufall(3);for(let i=0;i<9;i++)b.brett([x-1.02+i*.255,y+2.86+r()*.03,z],[.235,.05,2.15+r()*.2],(r()-.5)*.03,0,BRETT);for(let i=0;i<4;i++)b.brett([x,y+3.1+i*.22,z+.92],[2.2,.17,.04],0,(r()-.5)*.03,BRETT);for(let i=0;i<4;i++)b.brett([x-1.02,y+3.1+i*.22,z],[.04,.17,1.9],0,0,BRETT);
  for(const s of [-1,1])b.rohr([[x+s*.24+.5,y,z+1.75],[x+s*.24+.5,y+2.95,z+1.0]],.04,4,HOLZ);for(let i=0;i<8;i++)b.brett([x+.5,y+.28+i*.34,z+1.68-i*.086],[.56,.05,.05],0,(r()-.5)*.06,BRETT);
  // Geweihe am Gerüst
  for(const s of [-1,1])for(let k=0;k<3;k++)b.rohr([[x+s*.05,y+2.4,z+1.0],[x+s*(.28+k*.12),y+2.55+k*.12,z+1.12],[x+s*(.34+k*.2),y+2.85+k*.2,z+1.08]],t=>.028*(1-t*.8),4,[.34,.30,.27]);
 }
 const stammPunkte=(a,b)=>Array.from({length:9},(_,i)=>{const t=i/8,z=RIEGEL[1]+a+(b-a)*t,x=RIEGEL[0]+.10*sin(z*.9);return [x,K.boden(x,z)*.5+.62+.05*sin(z*1.7),z];});
 function stamm(b){const R=(s)=>(t,w)=>(.82+.10*s*(t-.5))*(1+.09*sin(w*3+t*4)+.05*sin(w*7-t*9));b.rohr(stammPunkte(-9.6,-1.35),R(-1),12,HOLZ,HELL);b.rohr(stammPunkte(1.35,9.6),R(1),12,HOLZ,HELL);
  const r=zufall(12);for(let i=0;i<9;i++){const v=i%2?1:-1,z=RIEGEL[1]+v*(2.2+r()*6),x=RIEGEL[0]+(r()-.5)*.6,l=.7+r()*1.1,w=r()*6.28;b.rohr([[x,1.1,z],[x+cos(w)*l*.5,1.4+l*.6,z+sin(w)*l*.4],[x+cos(w+.4)*l,1.6+l*1.1,z+sin(w)*l*.8]],t=>.09*(1-t*.8),5,HOLZ);}}
 function mitte(b){b.rohr(stammPunkte(-1.45,1.45),(t,w)=>.80*(1+.09*sin(w*3+t*4)+.12*sin(w*5+t*13)),12,HOLZ,HELL);const r=zufall(8);for(let i=0;i<14;i++){const z=RIEGEL[1]-1.2+r()*2.4,w=r()*6.28;b.rohr([[RIEGEL[0]+cos(w)*.6,.9+sin(w)*.5,z],[RIEGEL[0]+cos(w)*(1+r()*.5),.8+sin(w)*(.8+r()*.4),z+(r()-.5)]],t=>.05*(1-t),4,HELL);}}
 // Zählstöcke um den Baum: jede Kerbe ein Zurückgebrachter
 function stoecke(b){const r=zufall(61);for(let i=0;i<150;i++){const a=PI*(.02+.96*r()),d=2.6+r()*4.6,x=LICHTUNG[0]+cos(a)*d*1.35,z=LICHTUNG[1]-10+sin(a)*d*.62;if(hypot(x-LICHTUNG[0],z-LICHTUNG[1])<6.4)continue;const y=K.boden(x,z),h=.45+r()*.75,nx=(r()-.5)*.22,nz=(r()-.5)*.2;b.rohr([[x,y-.1,z],[x+nx,y+h,z+nz]],.026+.012*r(),4,HOLZ);for(let k=0;k<4;k++){const t=.35+k*.15;b.brett([x+nx*t,y+h*t,z+nz*t+.012],[.075,.016,.05],0,.3,HELL);}}}
 function tafelBild(){return leinwand(512,256,(q,B,H)=>{const r=zufall(19);for(let i=0;i<4;i++)for(let j=0;j<4;j++){const x=i*128,y=j*64;q.fillStyle=`rgb(${92+r()*30|0},${80+r()*22|0},${78+r()*20|0})`;q.fillRect(x,y,128,64);for(let k=0;k<16;k++){q.strokeStyle=`rgba(28,20,24,${.12+.3*r()})`;q.lineWidth=.6+r()*1.6;const v=y+r()*64;q.beginPath();q.moveTo(x,v);q.quadraticCurveTo(x+64,v+(r()-.5)*9,x+128,v);q.stroke();}
   q.strokeStyle='rgba(18,10,13,.92)';q.lineWidth=2.6;q.lineCap='round';let u=x+14;const n=5+r()*5|0;for(let k=0;k<n&&u<x+112;k++){const g=6+r()*6,hh=13+r()*9;q.beginPath();q.moveTo(u,y+32-hh/2);q.lineTo(u+(r()-.5)*4,y+32+hh/2);if(r()<.8){q.moveTo(u,y+32+(r()-.5)*hh);q.lineTo(u+g,y+32+(r()-.5)*hh);}if(r()<.45){q.moveTo(u+g,y+32-hh/2);q.lineTo(u+g*.6,y+32+hh/2);}q.stroke();u+=g+5+r()*3;}
   if(r()<.3){q.strokeStyle='rgba(120,14,18,.8)';q.lineWidth=4;q.beginPath();q.moveTo(x+10,y+34);q.lineTo(x+118,y+26+r()*10);q.stroke();}}});}
 function tafeln(b,h){const r=zufall(23);for(let i=0;i<17;i++){const t=i/16,x=453.5+t*18.5+(r()-.5)*1.1,z=-8.2-1.4*sin(t*PI)+(r()-.5)*1.5+(abs(x-SCHMIED[0]-.6)<2.8?-1.4:0),y=K.boden(x,z),hh=1.3+r()*1.2;h.rohr([[x,y-.2,z],[x+(r()-.5)*.14,y+hh,z+(r()-.5)*.1]],.06,5,HOLZ);const n=1+(r()*3|0);for(let k=0;k<n;k++)b.brett([x+(r()-.5)*.12,y+hh-.14-k*.30,z+.075],[.62+r()*.24,.25,.035],(r()-.5)*.3,(r()-.5)*.28,[1,1,1],[i*3+k&3,r()*4|0,.25,.25]);}}

 function bauen(w,{holz,rindeN,rinde,rindeRelief}){
  gruppe=w;const stoff=new T.MeshStandardMaterial({vertexColors:true,normalMap:rindeN,normalScale:new T.Vector2(1.1,1.1),roughness:.9,name:'Totholz'}),borke=new T.MeshStandardMaterial({vertexColors:true,color:new T.Color(5.2,4.9,4.9),map:rinde,normalMap:rindeRelief,normalScale:new T.Vector2(1.3,1.3),roughness:.9,name:'Borke'}),eisen=new T.MeshStandardMaterial({vertexColors:true,roughness:.55,metalness:.45,name:'Käfigeisen'}),tafel=new T.MeshStandardMaterial({vertexColors:true,map:tafelBild(),roughness:.92,name:'Namenstafeln'});tafel.emissive=new T.Color(0xffffff);tafel.emissiveMap=tafel.map;tafel.emissiveIntensity=.16;
  const dazu=(b,m,n,schatten=true)=>{const o=new T.Mesh(b.fertig(),m);o.name=n;o.castShadow=schatten;o.receiveShadow=true;o.geometry.computeBoundingSphere();w.add(o);return o;};
  {const b=bau(),e=bau();galgen(b,e);dazu(b,stoff,'Galgen');dazu(e,eisen,'Käfige');}
  {const b=bau();hochsitz(b);dazu(b,stoff,'Hochsitz');}{const b=bau();stamm(b);dazu(b,borke,'Umgestürzter Stamm');}{const b=bau();mitte(b);pfropf=dazu(b,borke,'Stamm, Mitte');}{const b=bau();stoecke(b);dazu(b,stoff,'Zählstöcke',false);}
  {const b=bau(),h=bau();tafeln(b,h);dazu(b,tafel,'Namenstafeln');dazu(h,stoff,'Pfähle');}
  {const nb=netzBild(),sb=seidenBild();for(let i=0;i<4;i++){w.add(netze(nb,i));const k=kokons(sb,i);if(k)w.add(k);}}stellung();
 }
 function stellung(){weg=K.offen('link-wald')?1:0;riegel.disabled=!!weg;if(pfropf){pfropf.visible=!weg;pfropf.position.y=0;}U.auf.value=K.offen('q.wald.kokon')?1:0;U.atem.value=U.auf.value?0:1;const spinne=K.offen('wald.webmutter'),nest=K.offen('wald.grossespinne');UG.forEach((g,i)=>{const tot=i?nest:spinne;g.riss.value=tot?.85:0;g.sinkt.value=tot?1:0;g.beben.value=99;g.ab=0;});}
 function abbauen(){for(const t of eigen)t.dispose();eigen.length=0;gruppe=null;pfropf=null;}
 let offenT=-1,aufT=-1;
 function tick(dt){
  if(!gruppe)return;for(const g of UG){g.beben.value+=dt;if(g.ab>0){g.ab-=dt;if(g.ab<=0){g.ab=-1;}}if(g.ab<0){g.riss.value=min(.85,g.riss.value+dt*.35);g.sinkt.value=min(1,g.sinkt.value+dt*.28);if(g.sinkt.value>=1)g.ab=0;}}
  if(aufT>=0){aufT+=dt;U.atem.value=max(0,1-aufT*2);U.auf.value=min(1,aufT*.8);if(aufT>1.4)aufT=-1;}
  if(offenT>=0&&pfropf){offenT+=dt;pfropf.position.y=-offenT*offenT*1.6;if(offenT>1.1){pfropf.visible=false;offenT=-1;}}
 }
 return {LICHTER,KOKONS,hindernisse,bauen,abbauen,tick,stellung,
  sperrt:(x,z)=>hypot(x-KESSEL[0],z-KESSEL[1])<11.4||hypot(x-HOCHSITZ[0],z-HOCHSITZ[1])<3.4||hypot(x-KAMMER[0],z-KAMMER[1])<5.4||abs(x-RIEGEL[0])<2.2&&abs(z)<10||hypot(x-SCHMIED[0],z-SCHMIED[1])<4.2||KAEFIGE.some(k=>hypot(k[0]-x,k[1]-z)<2.1)||x>452&&x<473.5&&z<-6&&z>-11.8||hypot(x-WEISS[0],z-WEISS[1])<2.4||LICHTER.some(k=>hypot(k[0]-x,k[1]-z)<1.8),
  kahl:(x,z)=>hypot((x-KESSEL[0])/1.05,z-KESSEL[1])<6.6||hypot(x-LICHTUNG[0],z-LICHTUNG[1])<4.4||hypot(x-KAMMER[0],z-KAMMER[1])<2.4||hypot(x-DURNHELM[0],z-DURNHELM[1])<1.9||hypot(x-SCHMIED[0],z-SCHMIED[1])<2.2||abs(x-RIEGEL[0])<.8&&abs(z-RIEGEL[1])<9.4||hypot(x-LICHTUNG[0],z-LICHTUNG[1]+10)<2.4,
  // Gegend: 0 Riesenspinne, 3 Nest. Reißt das Nest, reißt nach und nach auch alles davor
  zittern(nr=0){UG[nr].beben.value=0;},reissen(nr=0){UG[nr].ab=-1;if(nr===3){UG[2].ab=2.5;UG[1].ab=5;}},gegend,oeffnen(){riegel.disabled=true;offenT=0;},befreien(){aufT=0;}};
}
