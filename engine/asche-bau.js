// Werkzeug für die Aschefelder: Alles Feste landet je Feld (20 x 24 m) in einem einzigen Netz mit einem Stoff.
// Je Punkt: Ort, Richtung, Bildort, Farbe (Wurzel, 8 Bit) und die Lage im Stoffbild:
export const HOLZ=0,RINDE=1,EISEN=2,LEINEN=3,ERDE=4,STEIN=5,SEIL=6,GLATT=7;
const {sin,cos,PI,min,max,hypot,floor,abs,sqrt,pow,round}=Math;
export function sammler(T,DX=20,DZ=24,zufall=Math.random){
 const F=new Map(),v=new T.Vector3(),w=new T.Vector3(),N3=new T.Matrix3();let Z=null,klang=[1,1,1];
 const zelle=(x,z)=>{const k=floor(x/DX)+','+floor(z/DZ);Z=F.get(k);if(!Z)F.set(k,Z={p:[],n:[],u:[],f:[],ix:[]});};
 const b8=c=>round(sqrt(min(1,max(0,c)))*255);
 const punkt=(x,y,z,a,b,c,u,q,f,l)=>{Z.p.push(x,y,z);Z.n.push(round(a*127),round(b*127),round(c*127),0);Z.u.push(u,q);Z.f.push(b8(f[0]*klang[0]),b8(f[1]*klang[1]),b8(f[2]*klang[2]),l);return Z.p.length/3-1;};
 const A={
  // Jedes Stück bekommt seinen eigenen leichten Farbton
  ton(k=.16){const h=1-k+2*k*zufall(),t=(zufall()-.5)*k*.5;klang=[h*(1+t),h,h*(1-t)];return A;},
  start(x,z){zelle(x,z);return A;},punkt,
  dreieck(a,b,c){Z.ix.push(a,b,c);},
  rohr(pk,rad,S,farbe,lage=HOLZ,deckel=null,mal=1){
   zelle(pk[0][0],pk[0][2]);const N=pk.length,s0=Z.p.length/3,D=new T.Vector3(),E=new T.Vector3(1,0,0),G=new T.Vector3(),u0=zufall();let lang=0;
   for(let i=0;i<N;i++){const c=pk[i],a=pk[max(0,i-1)],b=pk[min(N-1,i+1)];D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();if(!i&&abs(D.x)>.9)E.set(0,0,1);E.addScaledVector(D,-E.dot(D)).normalize();G.crossVectors(E,D);if(i)lang+=hypot(c[0]-pk[i-1][0],c[1]-pk[i-1][1],c[2]-pk[i-1][2]);
    for(let k=0;k<=S;k++){const q=k/S*2*PI,R=typeof rad==='function'?rad(i/(N-1),q):rad,x=E.x*cos(q)+G.x*sin(q),y=E.y*cos(q)+G.y*sin(q),z=E.z*cos(q)+G.z*sin(q);punkt(c[0]+x*R,c[1]+y*R,c[2]+z*R,x,y,z,u0+k/S*(S>6?1:.6)*mal,lang*.45,farbe,lage);}}
   for(let i=0;i<N-1;i++)for(let k=0;k<S;k++){const a=s0+i*(S+1)+k,b=a+S+1;Z.ix.push(a,b,a+1,a+1,b,b+1);}
   if(deckel)for(const [i,q] of [[0,-1],[N-1,1]]){const c=pk[i],b=pk[i?i-1:1],l=hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])||1,d=[(c[0]-b[0])/l,(c[1]-b[1])/l,(c[2]-b[2])/l],m=punkt(...c,...d,.5,.5,deckel,lage),o=s0+i*(S+1),r=[];for(let k=0;k<=S;k++){const j=(o+k)*3;r.push(punkt(Z.p[j],Z.p[j+1],Z.p[j+2],...d,.5+.1*cos(k),.5+.1*sin(k),deckel,lage));}for(let k=0;k<S;k++)q>0?Z.ix.push(m,r[k+1],r[k]):Z.ix.push(m,r[k],r[k+1]);}
   return A;},
  // Behauener Quader: Mitte, Maße, Drehung, leicht schiefe Ecken
  quader(c,g,ry,rz,farbe,lage=HOLZ,rx=0,schief=.05){
   zelle(c[0],c[2]);const M=new T.Matrix4().compose(new T.Vector3(...c),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(1,1,1));N3.getNormalMatrix(M);
   const e=[];for(let i=0;i<8;i++)e.push([(i&1?.5:-.5)*g[0]+(zufall()-.5)*schief*min(g[0],.5),(i&2?.5:-.5)*g[1]+(zufall()-.5)*schief*min(g[1],.5),(i&4?.5:-.5)*g[2]+(zufall()-.5)*schief*min(g[2],.5)].map(x=>x));
   const lang=g.indexOf(max(...g)),u0=zufall(),v0=zufall();
   for(const [n,l] of [[[1,0,0],[1,3,7,5]],[[-1,0,0],[0,4,6,2]],[[0,1,0],[2,6,7,3]],[[0,-1,0],[0,1,5,4]],[[0,0,1],[4,5,7,6]],[[0,0,-1],[0,2,3,1]]]){const k=n.findIndex(x=>x);let [q,r]=[0,1,2].filter(j=>j!==k);if(q===lang)[q,r]=[r,q];w.set(...n).applyMatrix3(N3).normalize();const o=l.map(i=>{v.set(...e[i]).applyMatrix4(M);return punkt(v.x,v.y,v.z,w.x,w.y,w.z,u0+e[i][q]*1.6,v0+e[i][r]*.55,farbe,lage);});Z.ix.push(o[0],o[1],o[2],o[0],o[2],o[3]);}
   return A;},
  // Gitter aus Punkten: r[i][j]=[x,y,z], weich gerundet. farbe darf eine Funktion (i,j) sein
  gitter(r,farbe,lage,mu=.5,mv=.5,beide=false){
   const I=r.length,J=r[0].length;zelle(r[I>>1][0][0],r[I>>1][0][2]);const o=[],P=(i,j)=>r[max(0,min(I-1,i))][max(0,min(J-1,j))];let U=0;
   for(let i=0;i<I;i++){if(i)U+=hypot(r[i][0][0]-r[i-1][0][0],r[i][0][2]-r[i-1][0][2],(r[i][0][1]-r[i-1][0][1]));let V=0;o.push([]);for(let j=0;j<J;j++){if(j)V+=hypot(...[0,1,2].map(k=>r[i][j][k]-r[i][j-1][k]));const a=P(i+1,j),b=P(i-1,j),c=P(i,j+1),d=P(i,j-1);v.set(a[0]-b[0],a[1]-b[1],a[2]-b[2]);w.set(c[0]-d[0],c[1]-d[1],c[2]-d[2]);v.cross(w).normalize();o[i].push(punkt(...r[i][j],v.x,v.y,v.z,U*mu,V*mv,typeof farbe==='function'?farbe(i,j):farbe,lage));}}
   for(let i=0;i<I-1;i++)for(let j=0;j<J-1;j++){const a=o[i][j],b=o[i+1][j],c=o[i][j+1],d=o[i+1][j+1];Z.ix.push(a,b,c,c,b,d);}
   return A;},
  // Gefüllter Sack: in der Mitte dick, an den Enden zugebunden
  sack(c,l,h,b,ry,rz,farbe){
   const X=[-1,-.80,-.28,.30,.82,1],D=[.10,.72,1,1.02,.74,.12],W=[.62,.90,1,1,.92,.60],K=8,co=cos(ry),si=sin(ry),r=[],hang=zufall()*.18;
   for(let i=0;i<6;i++){r.push([]);for(let k=0;k<=K;k++){const q=k/K*2*PI,cy=Math.sign(sin(q))*pow(abs(sin(q)),.7),cz=Math.sign(cos(q))*pow(abs(cos(q)),.7),x=X[i]*l/2,y=cy*h/2*D[i]-hang*h*X[i]*X[i]+x*sin(rz),z=cz*b/2*W[i];r[i].push([c[0]+x*co+z*si,c[1]+y,c[2]-x*si+z*co]);}}
   return A.gitter(r,farbe,LEINEN,1.4,1.4);},
  // Fertiges Bauteil aus teile.bin
  teil(t,M,ton=1,feld,matt=.35){
   v.setFromMatrixPosition(M);zelle(v.x,v.z);N3.getNormalMatrix(M);const s=Z.p.length/3,m=typeof ton==='number'?[ton,ton,ton]:ton;
   for(let i=0;i<t.n;i++){v.set(t.p[i*3],t.p[i*3+1],t.p[i*3+2]).applyMatrix4(M);w.set(t.r[i*3],t.r[i*3+1],t.r[i*3+2]).applyMatrix3(N3).normalize();const f=[t.f[i*4]/255,t.f[i*4+1]/255,t.f[i*4+2]/255].map((q,k)=>q*q*m[k]),g=(f[0]*.4+f[1]*.5+f[2]*.1)*matt;punkt(v.x,v.y,v.z,w.x,w.y,w.z,t.u[i*2],t.u[i*2+1],f.map(q=>q*(1-matt)+g),feld??t.f[i*4+3]);}
   for(const i of t.i)Z.ix.push(i+s);return A;},
  // Beliebige Form von Three.js
  form(g,M,farbe,lage){const p=g.attributes.position,n=g.attributes.normal,u=g.attributes.uv,q=g.index;return A.teil({n:p.count,p:p.array,r:n.array,u:u.array,f:{},i:q?q.array:Array.from({length:p.count},(_,i)=>i)},M,1,lage),A.faerben(p.count,farbe,lage);},
  faerben(n,farbe,lage){const o=Z.f.length-n*4;for(let i=0;i<n;i++){for(let k=0;k<3;k++)Z.f[o+i*4+k]=b8(farbe[k]*klang[k]);Z.f[o+i*4+3]=lage;}return A;},
  fertig(mat,name){const l=[];for(const q of F.values()){if(!q.ix.length)continue;const g=new T.BufferGeometry(),n=q.p.length/3;g.setAttribute('position',new T.BufferAttribute(new Float32Array(q.p),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(q.n),4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(q.u),2));g.setAttribute('farbe',new T.BufferAttribute(new Uint8Array(q.f),4,false));g.setIndex(new T.BufferAttribute(n>65535?new Uint32Array(q.ix):new Uint16Array(q.ix),1));g.computeBoundingSphere();const m=new T.Mesh(g,mat);m.name=name;m.castShadow=m.receiveShadow=true;l.push(m);}F.clear();return l;}
 };
 return A;
}
// teile.bin lesen (Aufbau siehe _sicherung/test-werkzeug/v0950/teilebacken.mjs)
export async function teileLaden(url){const b=await (await fetch(url)).arrayBuffer(),D=new DataView(b),k=D.getUint32(0,true),kopf=JSON.parse(new TextDecoder().decode(new Uint8Array(b,4,k))),o0=4+k,aus={};
 for(const [name,q] of Object.entries(kopf)){const p=new Float32Array(q.n*3),r=new Float32Array(q.n*3),f=new Uint8Array(q.n*4),u=new Float32Array(q.n*2);for(let i=0;i<q.n;i++){const o=o0+q.ab+i*20;for(let j=0;j<3;j++){p[i*3+j]=D.getInt16(o+j*2,true)/32767*q.r;r[i*3+j]=D.getInt8(o+8+j)/127;}for(let j=0;j<4;j++)f[i*4+j]=D.getUint8(o+12+j);u[i*2]=D.getInt16(o+16,true)/1024;u[i*2+1]=D.getInt16(o+18,true)/1024;}aus[name]={n:q.n,p,r,f,u,i:new Uint16Array(b.slice(o0+q.ab+q.n*20,o0+q.ab+q.n*20+q.i*2))};}
 return aus;}
