// Sarens Blutzeichen als dunkelrote, pulsierende Runen, das Blut, das zu Saren zurückfließt,
// und der gesprungene Splitter des Ewigkeitsfragments. Mit ?blut=alt bleiben die bisherigen Formen.
export const RUNE={breite:192,hoehe:80};

function zufall(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}
// Drei Zeichen, je als Linienzüge in einem Feld von −1 bis 1: Ader, Wunde, Schloss
const FORM=[
 [[[0,-1],[0,1]],[[-.55,-.42],[0,.08],[.55,-.42]],[[-.38,.5],[0,.82],[.38,.5]]],
 [[[-.5,-1],[.1,-.2],[-.3,.12],[.5,1]],[[.52,-.72],[.1,-.2]],[[-.52,.72],[-.3,.12]]],
 [[[0,-1],[.62,-.1],[0,1],[-.62,-.1],[0,-1]],[[0,-.42],[0,.46]],[[-.3,-.02],[.3,-.02]]]
];

export function blutzeichen(T,{scene}){
 // Punktgröße in Metern: Three.js lässt sonst den Blickwinkel der Kamera außer Acht
 const meter=m=>{m.onBeforeCompile=s=>{s.vertexShader=s.vertexShader.replace('#include <logdepthbuf_vertex>','gl_PointSize*=projectionMatrix[1][1];\n#include <logdepthbuf_vertex>');};m.customProgramCacheKey=()=>'meter82';return m;};
 function linien(c,n,x,y,s){c.beginPath();for(const zug of FORM[n])zug.forEach(([a,b],i)=>c[i?'lineTo':'moveTo'](x+a*s*.62,y+b*s));c.stroke();}
 // n = Stufe 1 bis 3. Offene Zeichen bleiben als blasse Kerbe sichtbar.
 function zeichnen(c,n,scharf){
  const {breite:w,hoehe:h}=RUNE;c.clearRect(0,0,w,h);c.lineJoin='miter';c.lineCap='butt';
  for(let i=0;i<3;i++){const x=w*(.18+.32*i),y=h/2,an=i<n,s=an?27:20;
   if(an){const g=c.createRadialGradient(x,y,2,x,y,38);g.addColorStop(0,scharf?'rgba(190,26,22,.62)':'rgba(150,10,22,.55)');g.addColorStop(1,'rgba(90,0,10,0)');c.fillStyle=g;c.fillRect(x-38,0,76,h);
    c.strokeStyle='rgba(14,2,4,.95)';c.lineWidth=11;linien(c,i,x,y,s);c.strokeStyle=scharf?'#b3201a':'#8c0c18';c.lineWidth=6.5;linien(c,i,x,y,s);c.strokeStyle=scharf?'#ff7a4c':'#e2313a';c.lineWidth=2;linien(c,i,x,y,s);
    // Blut läuft aus der Rune
    c.fillStyle='#74070f';for(let j=0;j<=i;j++){const tx=x-7+j*8;c.beginPath();c.ellipse(tx,y+s+3+j%2*3,1.7,4.5,0,0,6.3);c.fill();}
   }else{c.strokeStyle='rgba(8,2,4,.6)';c.lineWidth=6;linien(c,i,x,y,s);c.strokeStyle='rgba(98,52,54,.72)';c.lineWidth=1.8;linien(c,i,x,y,s);}}
  if(n===3){c.strokeStyle='rgba(168,18,26,.85)';c.lineWidth=2.4;c.beginPath();c.moveTo(w*.07,h-6);c.lineTo(w*.93,h-6);c.moveTo(w*.07,6);c.lineTo(w*.93,6);c.stroke();}
 }
 // Doppelschlag wie ein Herz, mit jeder Stufe schneller und stärker
 function puls(n,t){const f=t*[.95,1.25,1.7][n-1]%1,schlag=Math.exp(-f*13)+.65*Math.exp(-Math.abs(f-.27)*15);return Math.min(1,schlag);}

 // ---- Blut fließt vom Ziel zu Saren ----
 const N=260,pos=new Float32Array(N*3).fill(-999),tropfen=Array.from({length:N},()=>({t:-1}));let i0=0,aktiv=false;
 const cv=document.createElement('canvas');cv.width=cv.height=32;{const c=cv.getContext('2d'),g=c.createRadialGradient(14,12,1,16,16,15);g.addColorStop(0,'#a3141c');g.addColorStop(.35,'#6d0610');g.addColorStop(.8,'rgba(48,1,6,.95)');g.addColorStop(1,'rgba(40,0,4,0)');c.fillStyle=g;c.fillRect(0,0,32,32);}
 const karte=new T.CanvasTexture(cv);karte.colorSpace=T.SRGBColorSpace;const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));
 const strom=new T.Points(geo,meter(new T.PointsMaterial({map:karte,size:.085,transparent:true,depthWrite:false,toneMapped:false})));strom.frustumCulled=false;strom.name='Blutstrom';scene.add(strom);
 let letzt=null;function fluss(von,n,hoch=1.2){const z=()=>Math.random()-.5,eng=letzt?Math.min(1,2.5/Math.max(.1,Math.hypot(von.x-letzt.x,von.z-letzt.z))):1;
  // Fäden statt einzelner Kugeln: Tropfen eines Fadens laufen dicht hintereinander auf derselben Bahn
  for(let f=0;f<2+n;f++){const x=von.x+z()*.6,y=von.y+hoch+z()*.9,zz=von.z+z()*.6,sx=z()*2.4,sy=.3+Math.random()*1.1,sz=z()*2.4,ab=f*.07+Math.random()*.05,d=.52+Math.random()*.16;
   for(let j=0;j<40;j++){const q=tropfen[i0=(i0+1)%N],l=z()*.05*(1+j*.06);q.t=-ab-j*.0085*eng;q.d=d;q.an=true;q.x=x+l;q.y=y+z()*.05;q.z=zz+l;q.sx=sx+z()*.12;q.sy=sy-j*.008;q.sz=sz+z()*.12;}}aktiv=true;}
 function tick(dt,ziel){
  letzt=ziel;
  if(!aktiv){strom.visible=false;return;}strom.visible=true;aktiv=false;
  for(let i=0;i<N;i++){const q=tropfen[i];if(!q.an)continue;q.t+=dt;const a=q.t/q.d;if(a>=1){q.an=false;pos[i*3+1]=-999;continue;}aktiv=true;if(a<0){pos[i*3+1]=-999;continue;}
   const e=a*a*(3-2*a),b=Math.sin(a*Math.PI);pos[i*3]=q.x+(ziel.x-q.x)*e+q.sx*b*.45;pos[i*3+1]=q.y+(ziel.y+1.15-q.y)*e+q.sy*b*.5;pos[i*3+2]=q.z+(ziel.z-q.z)*e+q.sz*b*.45;}
  geo.attributes.position.needsUpdate=true;
 }

 // ---- Ewigkeitsfragment: gesprungener, dunkler Splitter mit schwacher Glut ----
 function splitter(){
  const g=new T.Group(),r=zufall(4711),c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d');x.fillStyle='#000';x.fillRect(0,0,128,128);
  for(let i=0;i<15;i++){let a=r()*128,b=r()*128,w=r()*6.283;for(let j=0;j<7;j++){x.beginPath();x.moveTo(a,b);w+=(r()-.5)*1.7;a+=Math.cos(w)*13;b+=Math.sin(w)*13;x.lineTo(a,b);x.lineWidth=j<2?1.5:.8;x.strokeStyle=j<3?'#ff6a24':'#8a2408';x.stroke();}}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;const m=new T.MeshStandardMaterial({color:0x37323c,roughness:.42,metalness:.1,emissive:0xffffff,emissiveMap:t,emissiveIntensity:.8,flatShading:true});
  const teil=(h,b,px,py,pz,rz,ry)=>{const q=new T.CylinderGeometry(b*.55,b,h,5,3).toNonIndexed(),p=q.attributes.position,merk=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!merk.has(k)){const y=p.getY(i)/h+.5,s=y>.99?.12:1;merk.set(k,[p.getX(i)*s*(.8+r()*.5),p.getY(i)+(r()-.5)*h*.12,p.getZ(i)*s*(.8+r()*.5)]);}p.setXYZ(i,...merk.get(k));}q.computeVertexNormals();{const n=q.attributes.normal,u=q.attributes.uv;for(let i=0;i<p.count;i++)u.setXY(i,(Math.abs(n.getX(i))>Math.abs(n.getZ(i))?p.getZ(i):p.getX(i))*1.6+.5,p.getY(i)*1.1+.5);}const o=new T.Mesh(q,m);o.position.set(px,py,pz);o.rotation.set(0,ry,rz);g.add(o);return o;};
  teil(.86,.2,0,.06,0,.12,0);teil(.5,.11,.25,-.08,.05,-.34,1.2);teil(.34,.09,-.24,-.14,.09,.42,2.4);teil(.2,.06,.1,.5,-.12,.9,.5);teil(.15,.05,-.2,.36,.1,-.7,3);
  const rc=document.createElement('canvas');rc.width=rc.height=64;const y=rc.getContext('2d'),rg=y.createRadialGradient(32,32,0,32,32,32);rg.addColorStop(0,'rgba(112,104,108,.62)');rg.addColorStop(1,'rgba(60,56,60,0)');y.fillStyle=rg;y.fillRect(0,0,64,64);const rt=new T.CanvasTexture(rc);
  const rauch=Array.from({length:4},(_,i)=>{const s=new T.Sprite(new T.SpriteMaterial({map:rt,transparent:true,depthWrite:false,opacity:0}));s.userData.v=i/4;g.add(s);return s;});
  const ap=new Float32Array(14*3),ag=new T.BufferGeometry();ag.setAttribute('position',new T.BufferAttribute(ap,3));const asche=new T.Points(ag,meter(new T.PointsMaterial({map:rt,color:0xd08a5c,size:.09,transparent:true,opacity:.8,depthWrite:false})));asche.frustumCulled=false;g.add(asche);
  return {gruppe:g,tick(t){m.emissiveIntensity=.62+.3*Math.sin(t*1.3)+.12*Math.sin(t*7.1);for(const s of rauch){const a=(t*.16+s.userData.v)%1;s.position.set(Math.sin(t*.5+s.userData.v*9)*.14,-.2+a*1.35,Math.cos(t*.4+s.userData.v*7)*.1);s.scale.setScalar(.35+a*.75);s.material.opacity=.55*Math.sin(a*Math.PI);}
   for(let i=0;i<14;i++){const a=(t*(.1+i%4*.03)+i*.618)%1,w=i*2.4+t*.35;ap[i*3]=Math.cos(w)*(.24+.3*a);ap[i*3+1]=-.5+a*1.5;ap[i*3+2]=Math.sin(w)*(.24+.3*a);}ag.attributes.position.needsUpdate=true;}};
 }
 return {RUNE,zeichnen,puls,fluss,tick,splitter};
}
