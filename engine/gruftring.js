// Die Halle der Namen (Entwurf), bis V. 0.9.47 „Der Ring unter den Gräbern“: verborgenes Beinhaus unter der Grablege der Äbte.
// Hinein führt nur der offene Sarg ohne Namen. Treppe, Gang, Halle, Nische. Hinten schaufelt Morvan, der bleiche Hüter.
// Heraus führt die Treppe. Solange er kämpft, schließt Grabnebel den Gang.
// Mauern und Säulen: kammer() in totenweg-welt.js, sein Verhalten: totenweg-gegner.js, seine Gräber und Namen: morvan.js.
const {abs,hypot,min,max,sin,cos,PI,floor}=Math;
export const RING={x:342,z:-80,start:[342,-65.4],sarg:[251.6,-19.6],davor:[251.6,-17.4],treppe:[342,-65.2],tafel:[340.3,-69.4],schwelle:-73.4};
// Begehbar: Gang, Halle mit schrägen Ecken, flache Nische. Dieselbe Formel steht als ring82Frei in index.html.
export const imRaum=(x,z)=>{const a=abs(x-342),d=z+80;return d>6?a<=1.5&&d<=15.3:d>=-7.1?a<=8.3&&a+abs(d)<=12.1:a<=2.3&&d>=-7.7;};
// Mauerlinie, Höhe an jedem Punkt. Im Süden niedrig, weil die Kamera von dort hereinsieht.
const HALB=[[2.2,18.5,1.9],[2.2,16.4,1.8],[2.2,7.5,1.35],[5.2,7.5,.62],[9.2,3.5,1.35],[9.2,-4.2,2.8],[5.4,-8,3.5],[3.2,-8,3.6],[3.2,-11,3.4]];
export const WAND=[...HALB.map(([x,z,h])=>[-x,z,h]),...HALB.slice().reverse()];
// Kerzen: x, z, Größe. Kammer stellt sie auf, hier leuchtet der Boden darunter.
export const KERZEN=[[-1.75,14.2,.9],[1.75,10.8,1],[-1.7,7.9,.8],[-7.9,3.1,1.1],[8.3,.6,1],[-8.35,-3.6,1.2],[7.2,-5.3,1.2],[-5.7,-6.6,1.3],[-2.7,-9.6,1.3],[2.75,-9.9,1.1],[2.2,-8.2,.8],[5.2,6.3,.8]];
// Offene Gräber: x, z, Drehung, halbe Breite, halbe Länge
export const GRAEBER=[[0,-8.9,PI/2,.62,1.35],[-7.55,.2,.06,.52,1.12],[7.6,-2.2,-.05,.52,1.12]];
const FARBE=0x3fae7a;

// Abstand zur Mauerlinie (innen negativ) und Mauerhöhe an der nächsten Stelle
function linie(x,z){let best=1e9,h=1,nx=0,nz=0,innen=false;const n=WAND.length;for(let i=0;i<n;i++){const [ax,az,ha]=WAND[i],[bx,bz,hb]=WAND[(i+1)%n],ex=bx-ax,ez=bz-az,t=max(0,min(1,((x-ax)*ex+(z-az)*ez)/(ex*ex+ez*ez))),px=ax+ex*t,pz=az+ez*t,d=hypot(x-px,z-pz);if(d<best){best=d;h=ha+(hb-ha)*t;nx=px;nz=pz;}if(az>z!==bz>z&&x<(bx-ax)*(z-az)/(bz-az)+ax)innen=!innen;}return {d:innen?-best:best,h,nx,nz};}
export const zurWand=linie;

// Ein Loch im Boden, das wirklich tief aussieht: der Blickstrahl wird bis zur Grubenwand verfolgt. Dazu Ansage und Aushub.
// ort: x, y, z, Drehung · mass: halbe Breite, halbe Länge, offen 0..1, Ansage 0..1 · art: Zufall, Glimmen, frei
export function grabStoff(T){return new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-5,uniforms:{t:{value:0},licht:{value:new T.Vector3(342,1.4,-80)},kraft:{value:1}},
 vertexShader:`attribute vec4 ort,mass,art;varying vec2 p;varying vec3 r,wo;varying vec4 vM,vA;void main(){vec2 H=mass.xy+.62;p=position.xz*H;float c=cos(ort.w),s=sin(ort.w);wo=vec3(ort.x+c*p.x+s*p.y,ort.y+.035,ort.z-s*p.x+c*p.y);vec3 d=wo-cameraPosition;r=vec3(c*d.x-s*d.z,d.y,s*d.x+c*d.z);vM=mass;vA=art;gl_Position=projectionMatrix*viewMatrix*vec4(wo,1.);}`,
 fragmentShader:`uniform float t,kraft;uniform vec3 licht;varying vec2 p;varying vec3 r,wo;varying vec4 vM,vA;
 float h2(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}
 float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
 float fb(vec2 q){return n2(q)*.54+n2(q*2.07+5.3)*.30+n2(q*4.3+1.7)*.16;}
 float sd(vec2 q,vec2 h){vec2 d=abs(q)-h;return length(max(d,0.))+min(max(d.x,d.y),0.);}
 void main(){vec2 H=vM.xy;float z=vA.x*17.,rau=(fb(p*4.2+z)-.5)*.17,o=smoothstep(0.,1.,vM.z);vec4 c=vec4(0.);
  float nah=1.35/(1.+.10*dot(licht-wo,licht-wo));vec3 gruen=vec3(.15,.62,.40)*nah*kraft;
  if(o>.001){vec2 h=H*vec2(mix(.06,1.,o),mix(.35,1.,o));float d=sd(p,h)+rau*(.35+.65*o);
   if(d<0.){vec3 R=normalize(r);float tief=1.15*o+.04;vec2 g=h+.02;float tx=((R.x>0.?g.x:-g.x)-p.x)/(abs(R.x)<1e-4?1e-4:R.x),tz=((R.z>0.?g.y:-g.y)-p.y)/(abs(R.z)<1e-4?1e-4:R.z),ty=-tief/min(R.y,-1e-3),w=min(min(tx,tz),ty);vec3 P=vec3(p.x,0.,p.y)+R*w;
    vec2 uv=ty<=min(tx,tz)?P.xz*2.4:tx<tz?vec2(P.z*2.2,P.y*5.):vec2(P.x*2.2,P.y*5.);float n=fb(uv+z),hell=exp(P.y*2.3)*(ty<=min(tx,tz)?.75:tz<tx?1.:.62);vec3 e=mix(vec3(.070,.055,.045),vec3(.165,.135,.110),n)*hell*1.5;
    e+=gruen*.20*hell*n+vec3(.10,.55,.34)*vA.y*exp(-(P.y+tief)*3.2)*(.35+.65*fb(P.xz*2.6+vec2(t*.22,-t*.17)+z))*.9;c=vec4(e*smoothstep(0.,-.05,d)*.9+e*.1,1.);}
   else{float w=(.40+.22*fb(p*2.2+z+3.))*o,a=smoothstep(w,w*.35,d)*smoothstep(.30,.62,fb(p*7.+z)+.42*(1.-d/max(w,.01))),n=fb(p*11.+z),l=fb(p*11.+z+vec2(.12,.10));vec3 e=mix(vec3(.105,.083,.066),vec3(.235,.195,.155),clamp(.5+(n-l)*3.2,0.,1.));c=vec4(e*(.85+gruen*1.3),a*.96);}}
  if(vM.w>.001&&vM.w<1.){float d=sd(p,H),v=vM.w,rand=smoothstep(.055,.0,abs(d+.02)),innen=smoothstep(.0,-.02,d),f=innen*smoothstep(.0,.10,v*1.05-abs(p.y)/H.y),riss=smoothstep(.055,.0,abs(fb(p*3.1+z)-.5))*innen;
   vec3 w=vec3(.86,.25,.085);float a=max(rand*(.55+.45*v),max(f*(.20+.22*v),innen*.12)+riss*(.25+.55*v));c.rgb=mix(c.rgb,mix(w,vec3(1.,.55,.25),riss*.5+rand*v*.4),a);c.a=max(c.a,a);}
  if(c.a<.01)discard;gl_FragColor=c;}`});}
export function grabNetz(T,stoff,n){const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,-1,1,0,-1,-1,0,1,1,0,1],3));g.setIndex([0,2,1,1,2,3]);for(const k of ['ort','mass','art']){const a=new T.InstancedBufferAttribute(new Float32Array(n*4),4);a.setUsage(T.DynamicDrawUsage);g.setAttribute(k,a);}g.instanceCount=n;const m=new T.Mesh(g,stoff);m.frustumCulled=false;m.userData.ohneSchatten82=true;return m;}

export function gruftring(T,Q){
 // Q: scene, stein() Material, licht, held(), hueter() Gegner oder null, geladen(), laden(), besiegt(), musik(an), klang, blende(fn)
 const g=new T.Group();g.name='Gruftring';Q.scene.add(g);const {x:X,z:Z}=RING;
 let uhr=0,drin=false,gebaut=false,wechsel=false,war=true,sperrt=0,nebelStoff=null,zeichen=null,tor=null,dunst=null,schein=null,grab=null,innen=null,tafelStoff=null,ruf=0;const lichter=[],teile=[],V=new T.Vector3();
 const RAUSCHEN=`float h2(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}`;
 const nebel=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:1},farbe:{value:new T.Color(FARBE)}},
  vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float t,k;uniform vec3 farbe;varying vec2 u;${RAUSCHEN}void main(){vec2 q=u*vec2(1.6,2.2);float w=n2(q+vec2(t*.22,-t*.7)),n=n2(q*2.3+w*1.6+vec2(-t*.18,-t*1.1)),faden=1.-abs(2.*n-1.);float a=smoothstep(1.,.55,abs(u.x))*smoothstep(1.,-.35,u.y)*smoothstep(-1.,-.7,u.y);gl_FragColor=vec4(farbe*(.16+faden*faden*.95)*a*k,1.);}`});
 let saat=9;const r=()=>(saat=(saat*16807)%2147483647)/2147483647;
 // 24 Namensfelder, eins ist ausgekratzt. In den Boden gemeißelt, sie glühen nur, wenn er ruft.
 function runen(){const c=document.createElement('canvas');c.width=c.height=1024;const q=c.getContext('2d');q.translate(512,512);q.scale(2,2);q.strokeStyle='#fff';q.lineCap='round';
  for(const [ra,l] of [[246,2.4],[205,1.6],[84,2.2],[76,1.2]]){q.lineWidth=l;q.beginPath();q.arc(0,0,ra,0,7);q.stroke();}
  for(let i=0;i<24;i++){q.save();q.rotate((i+.5)/24*PI*2);q.lineWidth=2.1;if(i===12){q.lineWidth=2.8;for(let k=0;k<13;k++){q.beginPath();q.moveTo(-22+r()*44,-241+r()*31);q.lineTo(-22+r()*44,-241+r()*31);q.stroke();}}else for(let k=0;k<5;k++){const x=-20+k*10;q.beginPath();q.moveTo(x,-237);q.lineTo(x+(r()-.5)*4,-213);if(r()<.8){const y=-233+r()*12;q.moveTo(x,y);q.lineTo(x+3+r()*4,y+(r()-.3)*9);}if(r()<.4){const y=-226+r()*10;q.moveTo(x,y);q.lineTo(x-4,y+5);}q.stroke();}q.restore();q.save();q.rotate(i/24*PI*2);q.lineWidth=i%4?1:2.2;q.beginPath();q.moveTo(0,i%4?-205:-88);q.lineTo(0,-246);q.stroke();q.restore();}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
 // Namenstafeln an den Wänden: acht Inschriften, eine ist zerkratzt, eine leer
 function tafelBild(){const c=document.createElement('canvas');c.width=1024;c.height=512;const q=c.getContext('2d'),gl=document.createElement('canvas');gl.width=1024;gl.height=512;const e=gl.getContext('2d');e.fillStyle='#000';e.fillRect(0,0,1024,512);
  for(let i=0;i<8;i++){const x=i%4*256,y=floor(i/4)*256;for(let k=0;k<700;k++){const v=78+r()*62|0;q.fillStyle=`rgba(${v},${v+1},${v-2},.55)`;const a=r()*256,b=r()*256,s=4+r()*34;q.save();q.beginPath();q.rect(x,y,256,256);q.clip();q.fillRect(x+a-s/2,y+b-s/2,s,s*(.3+r()));q.restore();}
   q.strokeStyle='rgba(22,22,22,.9)';q.lineWidth=5;q.strokeRect(x+15,y+15,226,226);q.strokeStyle='rgba(168,168,160,.35)';q.lineWidth=2;q.strokeRect(x+19,y+19,226,226);
   if(i===7)continue;for(let z=0;z<4;z++){let a=36;while(a<212){const w=9+r()*9,b=y+44+z*46,p=[[a,b,a+(r()-.5)*5,b+30]];for(let k=0;k<2;k++)if(r()<.72){const h=b+r()*24;p.push([a,h,a+w*.8,h+(r()-.4)*13]);}for(const [f,l,dx] of [[q,'rgba(150,150,142,.5)',1.8],[q,'rgba(14,14,14,.95)',0],[e,'#fff',0]]){f.strokeStyle=l;f.lineWidth=4.2;f.lineCap='round';for(const s of p){f.beginPath();f.moveTo(x+s[0]+dx,s[1]+dx);f.lineTo(x+s[2]+dx,s[3]+dx);f.stroke();}}a+=w+5;if(r()<.16)a+=14;}}
   if(i===6)for(let k=0;k<46;k++){q.strokeStyle=k%3?'rgba(12,12,12,.9)':'rgba(180,178,168,.6)';q.lineWidth=2+r()*3;q.beginPath();q.moveTo(x+30+r()*190,y+34+r()*190);q.lineTo(x+30+r()*190,y+34+r()*190);q.stroke();}}
  const m=f=>{const t=new T.CanvasTexture(f);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;};return [m(c),m(gl)];}
 function tafeln(){
  const [bild,glut]=tafelBild(),b=new T.BoxGeometry(1,1,1).toNonIndexed(),p=b.attributes.position,n=b.attributes.normal,uv=b.attributes.uv;for(let i=0;i<p.count;i++){if(n.getZ(i)<.5)uv.setXY(i,.02,.5);if(p.getZ(i)>0){p.setX(i,p.getX(i)*.955);p.setY(i,p.getY(i)*.955);}}b.computeVertexNormals();
  tafelStoff=new T.MeshStandardMaterial({map:bild,emissiveMap:glut,emissive:FARBE,emissiveIntensity:0,roughness:.96,color:0x9a9c98});tafelStoff.name='Namenstafeln';
  tafelStoff.onBeforeCompile=s=>{s.vertexShader='attribute vec2 feld;\n'+s.vertexShader.replace('#include <uv_vertex>','#include <uv_vertex>\nvec2 f8=vec2(.25,.5)*(uv+feld);vMapUv=f8;vEmissiveMapUv=f8;');};tafelStoff.customProgramCacheKey=()=>'namenstafel';
  const l=[],setz=(x,y,z,ry,bw,bh,rx=0,rz=0,f=null,d=.09)=>l.push([x,y,z,ry,bw,bh,rx,rz,f??floor(r()*6),d]);
  // Seitenwände und Schrägen: Reihen zwischen den Säulen
  const n8=WAND.length;for(let i=0;i<n8;i++){const [ax,az,ha]=WAND[i],[bx,bz,hb]=WAND[(i+1)%n8],L=hypot(bx-ax,bz-az);if(ha+hb<3.8||abs(ax)<2.5&&abs(bx)<2.5||L<1.5||az>5||bz>5)continue;const mx=(ax+bx)/2,mz=(az+bz)/2;let nx=-(bz-az)/L,nz=(bx-ax)/L;if(nx*(0-mx)+nz*(-2-mz)<0){nx=-nx;nz=-nz;}const ry=Math.atan2(nx,nz);
   for(let a=.62;a<L-.4;a+=.78){const t=a/L,h=ha+(hb-ha)*t,x=ax+(bx-ax)*t,z=az+(bz-az)*t;if([-4,-.4,3.2].some(q=>abs(abs(x)-8.9)<.6&&abs(z-q)<.5))continue;for(let y=.62;y<h-.5;y+=.62){if(r()<.13)continue;const s=r()<.07?.16:(r()-.5)*.06;setz(x+nx*.36,y+(r()-.5)*.05,z+nz*.36,ry,.62+r()*.08,.48+r()*.05,-.03,s,r()<.05?6:null);}}}
  // Leere Steine, die er noch beschriften will, lehnen in der Nische
  for(const [x,z,ry,bw,bh,rx,f] of [[-1.55,-10.5,.12,.95,1.55,-.13,7],[-.45,-10.62,-.05,1.05,1.85,-.10,7],[.75,-10.55,.04,.9,1.45,-.14,6],[1.75,-10.45,-.2,.85,1.65,-.12,7],[-2.75,-9.0,1.45,.8,1.3,-.12,7]])setz(x,bh/2-.03,z,ry,bw,bh,rx,0,f,.16);
  setz(RING.tafel[0]-X-.18,1.0,RING.tafel[1]-Z,PI/2,1.05,.86,-.10,-.05,6,.13);
  const m=new T.InstancedMesh(b,tafelStoff,l.length),o=new T.Object3D(),fe=new Float32Array(l.length*2),fa=new T.Color();o.rotation.order='YXZ';l.forEach(([x,y,z,ry,bw,bh,rx,rz,f,d],i)=>{o.position.set(X+x,y,Z+z);o.rotation.set(rx,ry,rz);o.scale.set(bw,bh,d);o.updateMatrix();m.setMatrixAt(i,o.matrix);fe[i*2]=f%4;fe[i*2+1]=1-floor(f/4);fa.setScalar(.72+r()*.45);m.setColorAt(i,fa);});b.setAttribute('feld',new T.InstancedBufferAttribute(fe,2));
  m.frustumCulled=false;m.receiveShadow=true;m.userData.ohneSchatten82=true;m.name='Namenstafeln';return m;}
 // Erdreich um den Raum: die Halle liegt in der Erde, darum ist ringsum kein leerer Himmel
 function erdreich(){
  const S=.9,x0=-24,z0=-26,nx=54,nz=66,p=[],c=[],ix=[],id=[],zz=(x,z)=>.5+.5*sin(x*1.31+z*.77)*cos(z*1.13-x*.41);
  for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){let x=x0+i*S,z=z0+j*S;let q=linie(x,z);const tief=q.d<-S*1.45;if(q.d<.12){const l=hypot(x-q.nx,z-q.nz)||1,s=q.d<0?1:-1;const a=.10;x=q.nx+(q.nx-x)/l*a*s;z=q.nz+(q.nz-z)/l*a*s;}const d=max(0,q.d),h=q.h-.10+min(1.1,d*.22)*zz(x*1.7,z*1.5)+(zz(x*3.1+2,z*2.9)-.5)*.30*min(1,d);id.push(tief?-1:p.length/3);p.push(X+x,h,Z+z);const k=max(0,1-d/5.2)**2.2*(.55+.6*zz(x*2.3,z*2.1+4));c.push(.070*k,.058*k,.049*k);}
  const at=(i,j)=>j*(nx+1)+i;for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const q=[at(i,j),at(i,j+1),at(i+1,j),at(i+1,j+1)];const mx=(p[q[0]*3]+p[q[3]*3])/2-X,mz=(p[q[0]*3+2]+p[q[3]*3+2])/2-Z;if(q.some(k=>id[k]<0)||linie(mx,mz).d<-.05)continue;ix.push(q[0],q[1],q[2],q[2],q[1],q[3]);}
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('color',new T.Float32BufferAttribute(c,3));e.setIndex(ix);e.computeVertexNormals();const m=new T.Mesh(e,new T.MeshStandardMaterial({vertexColors:true,roughness:1,color:0xffffff}));m.name='Erdreich';m.userData.ohneSchatten82=true;return m;}
 function fussboden(){ // feines Netz, damit der Boden zu den Mauern hin dunkler wird
  const S=.62,nx=30,nz=51,p=[],c=[],uv=[],ix=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=(i-nx/2)*S,z=-11.4+j*S,d=-linie(x,z).d,k=max(.0,min(1,(d+.1)/1.7)),v=(.34+.66*k)*(.90+.14*sin(x*1.9+z*.7)*sin(z*1.7-x*.6))*(z>6.6?.9:1);p.push(X+x,0,Z+z);c.push(v,v,v);uv.push((X+x)*.34,(Z+z)*.34);}
  for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;if([a,a+1,b,b+1].every(k=>linie(p[k*3]-X,p[k*3+2]-Z).d>.35))continue;ix.push(a,b,a+1,a+1,b,b+1);}
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('color',new T.Float32BufferAttribute(c,3));e.setAttribute('uv',new T.Float32BufferAttribute(uv,2));e.setIndex(ix);e.computeVertexNormals();const m=new T.Mesh(e,Q.stein());m.receiveShadow=true;m.name='Gruftring_Boden';return m;}
 // Kerzenschein auf dem Boden, Lichtschacht über der Treppe, dünner Dunst: ein einziges Netz
 function scheine(){const p=[],a=[],ix=[],setz=(e,art,k)=>{const o=p.length/3;for(const [q,u,v] of e){p.push(...q);a.push(u,v,art,k);}ix.push(o,o+1,o+2,o+2,o+1,o+3);};
  KERZEN.forEach(([x,z,s],i)=>{const R=1.55*s+.35;setz([[[X+x-R,.045,Z+z-R],-1,-1],[[X+x-R,.045,Z+z+R],-1,1],[[X+x+R,.045,Z+z-R],1,-1],[[X+x+R,.045,Z+z+R],1,1]],0,i*1.7);});
  for(const [o,w] of [[-.55,1.5],[.1,2.1],[.7,1.3]])setz([[[X+o-w*.45,5.4,Z+15.6+o],-1,1],[[X+o-w*.8,.05,Z+13.4+o],-1,-1],[[X+o+w*.45,5.4,Z+15.6+o],1,1],[[X+o+w*.8,.05,Z+13.4+o],1,-1]],1,o*3+4);
  setz([[[X-9,.42,Z-8],-9,-8],[[X-9,.42,Z+7.4],-9,7.4],[[X+9,.42,Z-8],9,-8],[[X+9,.42,Z+7.4],9,7.4]],2,0);setz([[[X-2.1,.40,Z+7.4],-2.1,7.4],[[X-2.1,.40,Z+16],-2.1,16],[[X+2.1,.40,Z+7.4],2.1,7.4],[[X+2.1,.40,Z+16],2.1,16]],2,0);
  const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('a',new T.Float32BufferAttribute(a,4));e.setIndex(ix);
  const m=new T.Mesh(e,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},gruen:{value:0},held:{value:new T.Vector2()}},vertexShader:'attribute vec4 a;varying vec4 v;void main(){v=a;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
   fragmentShader:`uniform float t,gruen;uniform vec2 held;varying vec4 v;${RAUSCHEN}void main(){vec3 c;
    if(v.z<.5){float r=length(v.xy);if(r>1.)discard;float f=.84+.16*sin(t*9.+v.w)*sin(t*5.3+v.w*2.);c=vec3(.62,.27,.075)*pow(1.-r,2.2)*f*.62;}
    else if(v.z<1.5){float s=smoothstep(1.,.2,abs(v.x))*smoothstep(-1.,-.55,v.y)*(.55+.45*v.y);c=vec3(.42,.52,.58)*s*(.55+.45*n2(vec2(v.x*2.+v.w,v.y*1.3-t*.10)))*.20;}
    else{float n=n2(v.xy*.42+vec2(t*.10,t*.06)),m=n2(v.xy*.95+n*2.2-vec2(t*.07,-t*.05)),d=smoothstep(.45,.95,n*.55+m*.62);float weg=smoothstep(.6,2.6,length(v.xy-held));float rand=smoothstep(9.,7.6,abs(v.x));c=mix(vec3(.10,.125,.125),vec3(.05,.20,.135),gruen)*d*rand*(.35+.65*weg)*.75;}
    gl_FragColor=vec4(c,1.);}`}));m.name='Kerzenschein';m.frustumCulled=false;m.renderOrder=3;m.userData.ohneSchatten82=true;return m;}
 function bauen(){
  if(gebaut)return;gebaut=true;innen=new T.Group();g.add(innen);
  const z=new T.PlaneGeometry(13.1,13.1);z.rotateX(-PI/2);zeichen=new T.Mesh(z,new T.MeshBasicMaterial({map:runen(),color:FARBE,transparent:true,opacity:.2,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}));zeichen.position.set(X,.03,Z);
  nebelStoff=nebel();tor=new T.Mesh(new T.PlaneGeometry(3.9,2.7),nebelStoff);tor.position.set(X,1.25,Z+7.35);tor.visible=false;tor.renderOrder=4;
  const st=grabStoff(T);grab=grabNetz(T,st,GRAEBER.length);GRAEBER.forEach(([x,zz,ry,b,l],i)=>{grab.geometry.attributes.ort.setXYZW(i,X+x,0,Z+zz,ry);grab.geometry.attributes.mass.setXYZW(i,b,l,1,0);grab.geometry.attributes.art.setXYZW(i,.13+i*.31,i?.35:.9,0,0);});grab.name='Offene Graeber';grab.renderOrder=1;
  const boden=fussboden(),erde=erdreich(),ta=tafeln();schein=scheine();
  innen.add(boden,erde,ta,grab,zeichen,schein,tor);teile.push(boden,erde,ta,grab,zeichen,schein,tor);
  const d=new T.PlaneGeometry(1.3,2.3);d.rotateX(-PI/2+.5);dunst=new T.Mesh(d,nebelStoff);dunst.position.set(RING.sarg[0],Q.boden(...RING.sarg)+1.0,RING.sarg[1]);g.add(dunst);
  lichter.push(Q.licht(FARBE,0,12,X,2.1,Z-7),Q.licht(0xffb384,0,12,X-5.5,2.4,Z-5),Q.licht(FARBE,0,5.5,RING.sarg[0],Q.boden(...RING.sarg)+1.2,RING.sarg[1]+.6));
 }
 const amSarg=q=>gebaut&&hypot(q.x-RING.sarg[0],q.z-RING.sarg[1]-1.1)<2.8;
 const wachE=()=>{const e=Q.hueter();return e&&e.life>0&&!Q.besiegt()&&e.n82&&e.n82.z!=='lauer'&&e.n82.gier>0?e:null;};
 const frei=()=>Q.besiegt()||!wachE()||drin&&!Q.geladen()&&!wechsel;   // nur im Kampf geschlossen, nie ohne Gegner einsperren
 const amTor=q=>drin&&hypot(q.x-RING.treppe[0],q.z-RING.treppe[1])<1.9;
 const amBrett=q=>drin&&hypot(q.x-RING.tafel[0]-.4,q.z-RING.tafel[1])<1.35;
 async function hinein(){
  if(wechsel)return;wechsel=true;Q.klang('auf');
  await Q.blende(async()=>{await Q.laden();Q.held().position.set(RING.start[0],0,RING.start[1]);Q.held().rotation.y=PI;drin=true;war=Q.besiegt();});
  wechsel=false;
 }
 async function hinaus(){if(wechsel)return;wechsel=true;Q.klang('zu');await Q.blende(async()=>{Q.musik(false);const [x,z]=RING.davor;Q.held().position.set(x,0,z);drin=false;});wechsel=false;}
 const imRing=(x,z)=>x>315&&x<370&&imRaum(x,z);
 return {RING,bauen,imRing,imBereich:(x,z)=>x>315&&x<370&&z<-40,hinein,hinaus,ruf:v=>{ruf=max(ruf,v);},get drin(){return drin;},get gebaut(){return gebaut;},get stoff(){return grab?.material;},
  nahe:q=>wechsel?null:amSarg(q)?{id:'sarg',label:'Hineinsehen'}:amTor(q)?{id:'ausgang',label:'Hinaufsteigen'}:amBrett(q)?{id:'tafel',label:'Tafel lesen'}:null,
  tick(dt,q){
   if(!gebaut)return;const da=imRing(q.x,q.z),beim=q.x>228&&q.x<270&&q.z<4;if(drin&&!da&&!wechsel){drin=false;Q.musik(false);}if(da)drin=true;
   g.visible=da||beim;innen.visible=da;dunst.visible=beim;if(!g.visible){for(const l of lichter)l.intensity=0;return;}
   uhr+=dt;ruf=max(0,ruf-dt*.8);nebelStoff.uniforms.t.value=uhr;const e=Q.hueter(),wach=wachE(),wild=wach&&e.life<e.hp*.5,puls=.5+.5*sin(uhr*(wild?3.1:1.3)),zu=!!wach&&q.z<RING.schwelle+.6;
   sperrt+=((zu?1:0)-sperrt)*min(1,dt*3.5);tor.visible=da&&sperrt>.02;if(zu&&!frei()&&q.z>RING.schwelle-.5&&q.z<RING.schwelle+.6)q.z=RING.schwelle-.5;
   nebelStoff.uniforms.k.value=da?1.25*sperrt:(Q.besiegt()?.35:.8);
   if(da){zeichen.material.opacity=(wach?.24:.13)+puls*(wild?.10:.03)+ruf*.75;tafelStoff.emissiveIntensity=(wach?.16:.05)+puls*(wild?.18:.03)+ruf*1.9;
    schein.material.uniforms.t.value=uhr;schein.material.uniforms.gruen.value+=((wild?1:wach?.6:.12)-schein.material.uniforms.gruen.value)*min(1,dt*1.5);schein.material.uniforms.held.value.set(q.x-X,q.z-Z);
    // Das grüne Licht gehört zu seiner Laterne und wandert mit ihm
    const L=e&&e.life>0&&!Q.besiegt()&&Q.laterne?.(V);if(L)lichter[0].position.set(V.x,max(.9,V.y+.15),V.z+.25);else lichter[0].position.set(X,1.3,Z-7.4);
    grab.material.uniforms.t.value=uhr;grab.material.uniforms.licht.value.copy(lichter[0].position);
    lichter[0].intensity=(L?wach?17:12:Q.besiegt()?7:9)+puls*(wild?6:1.5)+ruf*10+1.1*sin(uhr*13)*sin(uhr*7.7);
    const gang=T.MathUtils.smoothstep(q.z,-74.5,-70);lichter[1].color.setHex(gang>.5?0xbfd2dc:0xffb384);lichter[1].position.set(gang>.5?X:X-3.2,gang>.5?3.3:3.4,gang>.5?Z+13:Z-3.0);lichter[1].intensity=(gang>.5?13*(gang*2-1):8*(1-gang*2))*(1+.05*sin(uhr*11)*sin(uhr*6.1));
   }else lichter[0].intensity=lichter[1].intensity=0;
   lichter[2].intensity=beim?(Q.besiegt()?1.5:4+puls*1.4):0;
   if(da){Q.musik(!!wach);if(!war&&Q.besiegt()){war=true;Q.musik(false);Q.sieg();}}
  },
  probe(an,q){if(!gebaut)return;if(an){g.visible=innen.visible=tor.visible=dunst.visible=true;for(const [o,d] of [[tor,1.4],[dunst,1]]){o.userData.ort=o.position.clone();o.position.set(q.x,q.y+d,q.z);}for(const o of teile){o.userData.kull=o.frustumCulled;o.frustumCulled=false;}}else{for(const o of [tor,dunst])if(o.userData.ort){o.position.copy(o.userData.ort);delete o.userData.ort;}for(const o of teile)if(o.userData.kull!==undefined){o.frustumCulled=o.userData.kull;delete o.userData.kull;}}}
 };
}
