// Lebendes Blut der Rotvesper (V. 0.9.58): acht Klauen auf dem Rücken, zwei Kugeln mit Wirbel in den Händen, Geschosse, Lanze und Blutfaden.
// Alles ist EIN Netz aus Schläuchen und Tropfen, dessen Form der Shader aus wenigen Punkten rechnet, dazu ein zweites für den Schein. Zwei Zeichnungen, keine Lichter.
// Die Punkte stehen in der Welt. Die Klauen führt schritt(): Ruhe, Eile, Spannen, oder einzelne stoßen nach echten Zielen.
const KLAUEN=8,ROHRE=10,TROPFEN=16;   // Rohre 8 und 9 sind die beiden Stränge des Blutfadens, Tropfen 0 bis 5 Geschosse, ab 6 Spritzer
const GEMEIN=`uniform vec4 kA[${ROHRE}],kB[${ROHRE}],kC[${ROHRE}],kD[${ROHRE}],oP[2],gP[${TROPFEN}],gR[${TROPFEN}];uniform float zeit,mass,schein;
 float vh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(vh(i),vh(i+vec3(1.,0.,0.)),f.x),mix(vh(i+vec3(0.,1.,0.)),vh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(vh(i+vec3(0.,0.,1.)),vh(i+vec3(1.,0.,1.)),f.x),mix(vh(i+vec3(0.,1.,1.)),vh(i+vec3(1.)),f.x),f.y),f.z);}\n`;
// Je Punkt nur einmal Mitte, Achsen und Rauschen: sonst braucht das Übersetzen des Shaders Sekunden.
const FORM=`attribute vec4 teil;varying vec3 vN,vV,vP;varying vec4 vT;varying vec2 vW; // teil: Art (0 Rohr, 1 Kugel, 2 Wirbel, 3 Tropfen), Nummer, t, w
 vec3 roh(vec3 A,vec3 B,vec3 C,vec3 aus,float faden,float t){t=clamp(t,0.,1.);
  vec3 q=normalize(C-A+1e-4),s=normalize(cross(q,vec3(0.,1.,0.))+1e-4),u=cross(s,q);float h=(t*19.-zeit*8.+faden*3.1416)*distance(A,C)*.35;
  vec3 f=mix(A,C,t)+(B-.5*(A+C))*4.*t*(1.-t)+(s*cos(h)+u*sin(h))*.045*mass*sin(3.1416*t);
  float g=t*2.,k=step(1.,g),z=g-k;vec3 e=mix(mix(A,B,z),mix(B,C,z),k)+aus*mix(.10*distance(A,B),.17*distance(B,C),k)*sin(3.1416*z);return faden>.5?f:e;}
 // Halbmesser ohne Rauschen
 float rad(int art,int n,float t,float w,float g,float L,float str){float o=0.;
  if(art==0){float r=t<.5?mix(.020,.031,smoothstep(0.,.14,t))-.006*smoothstep(.14,.36,t)*(1.-smoothstep(.38,.5,t)):.033*pow(max(0.,1.-(t-.5)*2.),.72);
   r*=1.+.13*sin(t*24.-zeit*6.5+float(n)*1.7);float k=pow(max(0.,cos(w)),7.),x=(t-.515)/.030,y=(t-.30)/.022;r=(r+(.055*exp(-x*x)+.022*exp(-y*y))*k)*smoothstep(0.,.10,g-t+.002);o=n>=${KLAUEN}?.013*(1.+.35*sin(t*40.-zeit*13.+float(n))):r;}
  else if(art==1)o=sin(3.1416*t);
  else if(art==2)o=.17*pow(max(0.,sin(3.1416*min(1.,t*1.02))),.7)*(.45+.75*t)*(1.+.3*sin(t*21.-zeit*9.));
  else if(L<1.){float q=t<.86?pow(max(0.,t/.86),1.9):sqrt(max(0.,1.-(t-.86)*(t-.86)/.0196));o=(n<6?.052*(1.+mix(.75,.16,smoothstep(.1,.95,t))*cos(3.*w+t*18.+zeit*9.+float(n))):.060)*q*(1.+.16*sin(t*30.-zeit*26.+w)*(1.-t));}
  else if(str>.5)o=.017*sin(3.1416*min(1.,t*1.15))*step(t,.87);
  else{float k=smoothstep(.74,.80,t),r=mix(.019*smoothstep(0.,.15,t)*(1.+.35*cos(3.*w+t*30.-zeit*11.)),.086*pow(max(0.,1.-(t-.80)/.20),.85)*(1.+.10*sin(t*60.-zeit*20.)),k);o=r*mix(1.,pow(abs(cos(w)),1.4)*.84+.16,k);}
  return o;}
 void main(){int art=int(teil.x+.5),n=int(teil.y+.5);float t=teil.z,w=teil.w,D=schein>.5?(teil.x<.5?3.3:teil.x<1.5?2.5:teil.x<2.5?2.6:2.8):1.,cw=cos(w),sw=sin(w),skala=mass,lang=1.,fx=1.,fy=1.,g=1.,L=0.,str=0.,rau=.3;vec3 c,T,N,B,rp=vec3(t*9.-zeit*1.9,cw,float(n)*3.+sw);bool fort=false;
  if(art==0){vec4 q=kD[n];fort=q.x<.01;g=q.x;vec3 A=kA[n].xyz,K=kB[n].xyz,E=kC[n].xyz,aus=normalize(K-.5*(A+E)+1e-4);float f=float(n-${KLAUEN-1});t*=g;vec3 a=roh(A,K,E,aus,f,t-.055),m=roh(A,K,E,aus,f,t),e=roh(A,K,E,aus,f,t+.055);c=(a+2.*m+e)*.25;T=normalize(e-a+1e-5);N=aus-T*dot(aus,T);N=dot(N,N)<1e-5?normalize(cross(T,vec3(.31,.2,.9))):normalize(N);B=cross(T,N);
   skala=mass*q.y;lang=distance(A,K)+distance(K,E);fy=n<${KLAUEN}?1.-.42*smoothstep(.5,.72,t):1.;rau=.32;}
  else if(art==1){vec4 q=oP[n];fort=q.w<.004;c=q.xyz+vec3(0.,cos(3.1416*t)*q.w*mass*D,0.);T=vec3(0.,-1.,0.);N=vec3(1.,0.,0.);B=vec3(0.,0.,1.);skala=q.w*mass;lang=q.w*mass*2.;rau=.55;rp=vec3(sin(3.1416*t)*cw,cos(3.1416*t),sin(3.1416*t)*sw)*2.7+vec3(0.,-zeit*1.9,float(n)*9.);}
  else if(art==2){vec4 q=oP[n/2];fort=q.w<.012;float k=mod(float(n),2.),dr=1.-2.*k,a=t*(k<.5?5.6:4.2)*dr+zeit*(k<.5?4.6:-3.4)+float(n)*1.3,kipp=k<.5?.34:-.62,R=q.w*mass*(k<.5?2.05:1.62)*(1.+.10*sin(a*3.+zeit*5.));
   vec3 x=vec3(1.,kipp*.5,0.),z=vec3(0.,kipp,1.),y=x*cos(a)+z*sin(a);T=normalize(-x*sin(a)+z*cos(a))*dr;N=normalize(y-T*dot(y,T));B=cross(T,N);c=q.xyz+y*R;skala=q.w*mass;lang=R*5.;fx=1.5;fy=.75;rau=0.;}
  else{vec4 P=gP[n],Q=gR[n];fort=abs(P.w)<.01;float bieg=step(P.w,0.),z;T=Q.xyz;N=normalize(cross(T,vec3(0.,1.,0.))+vec3(1e-4));B=cross(N,T);g=abs(P.w)*mass;L=Q.w;skala=g;vec2 v=vec2(0.);
   if(L<1.){lang=L*1.35*(1.+1.4*bieg);z=mix(-lang,.13,t);v=vec2(sin(t*9.-zeit*21.+float(n)*2.),cos(t*8.-zeit*18.+float(n)))*.15*(1.-t)*(1.-t)*L-vec2(bieg*z*z*g*.42,0.);rp=vec3(t*11.-zeit*11.,cw*1.7,sw*1.7+float(n)*5.);rau=.62;}
   else{str=floor(L)-1.;lang=fract(L)*4.;z=mix(-lang,.34,t);rau=0.;if(str>.5){float h=t*17.-zeit*24.+str*3.1416;v=vec2(cos(h),sin(h))*.050*sin(3.1416*min(1.,t*1.12));}}
   lang*=g;c=P.xyz+(T*z+N*v.x+B*v.y)*g;}
  if(fort){gl_Position=vec4(2.,2.,2.,1.);return;}
  float r=rad(art,n,t,w,g,L,str),h=t>.5?-.012:.012,r2=rad(art,n,t+h,w,g,L,str),r3=rad(art,n,t,w+.12,g,L,str),x=1.+rau*(vn(rp)-.47);vec3 q=N*cw*fx+B*sw*fy,seit=normalize(B*cw*fx-N*sw*fy);
  vec3 nn=art==1?vec3(sin(3.1416*t)*cw,cos(3.1416*t),sin(3.1416*t)*sw):normalize(N*cw/fx+B*sw/fy)-T*clamp((r2-r)/h*skala/max(lang,.05),-3.,3.)-seit*clamp((r3-r)/(.12*max(r,.004)),-1.5,1.5);
  vec3 p=c+q*r*x*skala*D;vec4 mv=viewMatrix*vec4(p,1.);vN=(viewMatrix*vec4(normalize(nn),0.)).xyz;vV=-mv.xyz;vP=p;vW=vec2(cw,sw);vT=vec4(teil.xyz,art==0?kD[n].z:art==3?gP[n].w:1.);gl_Position=projectionMatrix*mv;}`;
const BLUT=`varying vec3 vN,vV,vP;varying vec4 vT;varying vec2 vW;uniform float hell;uniform vec3 obenV;
 void main(){vec3 N=normalize(vN),V=normalize(vV);if(dot(N,V)<0.)N=-N;float nv=clamp(dot(N,V),0.,1.),rand=1.-nv;
  // Strömung: feine helle Adern winden sich in der Länge und ziehen zur Spitze
  float d=vT.z*3.2;vec3 q=vT.x<.5?vec3(vT.z*7.-zeit*2.1,mat2(cos(d),sin(d),-sin(d),cos(d))*vW*1.5+vT.y*3.):vP*15.+vec3(0.,-zeit*2.2,zeit*.7);
  float w1=vn(q*.9+7.),a=vn(q+w1*1.8),b=vn(q*2.7+w1*3.+4.),ader=pow(1.-abs(a*2.-1.),7.)*.75+pow(1.-abs(b*2.-1.),9.)*.40,tief=smoothstep(.20,.75,a*.7+b*.3);
  vec3 c=mix(vec3(.038,.0010,.0026),vec3(.30,.0055,.0090),tief*.65+.30*nv);
  c+=vec3(.86,.075,.045)*ader*(.35+.65*nv)*hell;                      // Glut in der Tiefe
  c+=vec3(.80,.020,.026)*pow(rand,2.6)*.85*hell;                      // Licht bricht sich am Rand
  if(vT.x<.5){float sp=smoothstep(.70,1.,vT.z);c+=vec3(.85,.13,.08)*sp*.55*hell*max(1.,vT.w*.8);}
  if(vT.x>.5&&vT.x<1.5)c+=vec3(1.0,.15,.09)*pow(nv,3.)*.50*hell;      // Kern der Kugel
  if(vT.x>2.5)c+=vec3(1.0,.17,.10)*smoothstep(.62,1.,vT.z)*.20*hell*(.4+.6*nv);
  N=normalize(N+vec3(a-.5,b-.5,w1-.5)*.55);vec3 H=normalize(V+normalize(obenV+vec3(-.25,.0,.35)));float s=pow(max(0.,dot(N,H)),70.)*.75+pow(max(0.,dot(N,H)),14.)*.10;c+=vec3(1.,.74,.70)*s; // nasser Glanz
  gl_FragColor=vec4(c,1.);}`;
const HOF=`varying vec3 vN,vV,vP;varying vec4 vT;uniform float hell;
 void main(){float nv=abs(dot(normalize(vN),normalize(vV))),n=vn(vP*7.+vec3(0.,-zeit*1.4,0.)),al=pow(nv,2.6)*(.55+.6*n)*(vT.x<.5?.20*smoothstep(0.,.12,vT.z)*(.6+.9*smoothstep(.4,1.,vT.z)):vT.x<1.5?.34:vT.x<2.5?.10:.30)*hell;gl_FragColor=vec4(vec3(.95,.020,.026)*al,al*.22);}`;
function netz(T,k,o,w,g){ // Auflösung: Klauen, Kugeln, Wirbel, Tropfen
 const p=[],ix=[],gitter=(art,nr,m,n)=>{const a=p.length/4;for(let i=0;i<=m;i++)for(let j=0;j<=n;j++)p.push(art,nr,i/m,j/n*Math.PI*2);for(let i=0;i<m;i++)for(let j=0;j<n;j++){const b=a+i*(n+1)+j,c=b+n+1;ix.push(b,c,b+1,b+1,c,c+1);}};
 for(let i=0;i<ROHRE;i++)gitter(0,i,...k);for(let i=0;i<2;i++)gitter(1,i,...o);if(w)for(let i=0;i<4;i++)gitter(2,i,...w);for(let i=0;i<TROPFEN;i++)gitter(3,i,...(i<6?g:[Math.min(10,g[0]),Math.min(6,g[1])]));
 const e=new T.BufferGeometry();e.setAttribute('teil',new T.Float32BufferAttribute(p,4));e.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(p.length/4*3),3));e.setIndex(ix);return e;}
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);};
export function vesperBlut(T,{rücken,gruppe}){
 const v4=n=>[...Array(n)].map(()=>new T.Vector4()),u={kA:{value:v4(ROHRE)},kB:{value:v4(ROHRE)},kC:{value:v4(ROHRE)},kD:{value:v4(ROHRE)},oP:{value:v4(2)},gP:{value:v4(TROPFEN)},gR:{value:v4(TROPFEN)},zeit:{value:0},mass:{value:1},hell:{value:1.25},obenV:{value:new T.Vector3(0,1,0)}};
 const leib=new T.Mesh(netz(T,[22,8],[10,12],[26,5],[24,14]),new T.ShaderMaterial({uniforms:{...u,schein:{value:0}},vertexShader:GEMEIN+FORM,fragmentShader:GEMEIN+BLUT,side:T.DoubleSide}));
 const hof=new T.Mesh(netz(T,[11,6],[7,8],null,[8,6]),new T.ShaderMaterial({uniforms:{...u,schein:{value:1}},vertexShader:GEMEIN+FORM,fragmentShader:GEMEIN+HOF,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation}));
 leib.name=leib.material.name='Rotvesper Blut';hof.name=hof.material.name='Rotvesper Schein';hof.renderOrder=5;for(const m of [leib,hof]){m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.userData.ohneSchatten82=true;}
 leib.onBeforeRender=(r,s,cam)=>u.obenV.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);
 // ---- Klauen ----
 const V=()=>new T.Vector3(),G=Math.PI/180,winkel=[-76,-54,-32,-11,11,32,54,76],kl=winkel.map((w,i)=>({w:w*G,m:Math.sign(w),i,g:V(),s:V(),gv:V(),sv:V(),g2:V(),s2:V(),wuchs:0,ziel:1,tempo:3,stoss:null,ph:i*2.4,frisch:true}));
 const b=V(),d=V(),o=V(),x=V(),y=V(),q=new T.Quaternion(),fq=new T.Quaternion(),h={eile:0,spann:0,hoch:0,senk:0};let uhr=0;
 // Ort im Rahmen der Brust: Maße der Figur
 const welt=(z,px,py,pz)=>z.set(px,py,pz).multiplyScalar(u.mass.value).applyQuaternion(q).add(b);
 function ruhe(k){const e=h.eile,s=h.spann,c=h.senk,atem=Math.sin(uhr*1.5+k.ph)*.018,w=k.w*(1-.10*s+.10*e)+atem*1.6,sx=Math.sin(w),sy=Math.cos(w),l1=(.50+.05*Math.cos(k.w))*(1+.10*s),wa=w+k.m*(.95-.35*s+.10*Math.sin(uhr*2.1+k.ph)),l2=.29*(1+.12*s);
  welt(k.a0??=V(),sx*.07,.155+sy*.05,-.215);
  const gx=sx*l1*(1-.12*e),gy=.155+sy*l1*(1-.38*e)-.42*c*Math.abs(sy),gz=-.235-.13+.16*s-.34*e+.03*Math.sin(uhr*1.9+k.ph);welt(k.zg??=V(),gx,gy,gz);
  welt(k.zs??=V(),gx+Math.sin(wa)*l2*(1-.35*e),gy+Math.cos(wa)*l2*(1-.5*e)-.10*e-.30*c,gz+.17+.13*s-.52*e);}
 const feder=(p,v,z,dt,k,r)=>{x.subVectors(z,p);v.addScaledVector(x,k*dt).multiplyScalar(Math.exp(-r*dt));p.addScaledVector(v,dt);};
 function klauen(dt){
  rücken.updateWorldMatrix(true,false);rücken.getWorldQuaternion(q);b.setFromMatrixPosition(rücken.matrixWorld);gruppe.getWorldQuaternion(fq);
  for(const k of kl){ruhe(k);if(k.frisch||k.g.distanceToSquared(k.zg)>4){k.g.copy(k.zg);k.s.copy(k.zs);k.gv.set(0,0,0);k.sv.set(0,0,0);k.frisch=false;}
   for(let r=Math.min(.05,dt);r>1e-5;r-=1/90){const s=Math.min(r,1/90);feder(k.g,k.gv,k.zg,s,260,17);feder(k.s,k.sv,k.zs,s,170,11);}
   k.wuchs+=Math.sign(k.ziel-k.wuchs)*Math.min(Math.abs(k.ziel-k.wuchs),dt*k.tempo);
   k.g2.copy(k.g);k.s2.copy(k.s);let hell=0;const st=k.stoss;
   if(st){st.t+=dt;const t=st.t-st.ab,T0=st.schlag;if(t>0){st.ort(o);o.y+=st.dy;const heb=ss(0,T0-.10,t)*(1-ss(T0-.09,T0-.02,t)),stich=ss(T0-.105,T0,t)**1.6*(1-ss(T0+st.halt,T0+st.halt+.26,t));
     // Ausholen: Knöchel hoch und zurück, Spitze angezogen
     d.copy(k.zg).sub(b);k.g2.addScaledVector(d,.22*heb);k.g2.y+=.16*heb*u.mass.value;k.s2.addScaledVector(d,.10*heb);k.s2.y+=.20*heb*u.mass.value;
     // Stich: der Knöchel bleibt hoch über der Mitte, die Spitze fährt ins Ziel
     y.copy(k.a0).lerp(o,.52);y.y=Math.max(k.a0.y,o.y)+(.34+.10*Math.abs(k.w))*u.mass.value;y.addScaledVector(d.set(Math.cos(0)*k.m,0,0).applyQuaternion(fq),(.18+.24*Math.abs(Math.sin(k.w)))*u.mass.value);
     k.g2.lerp(y,stich);d.subVectors(o,y).normalize();x.copy(o).addScaledVector(d,st.tief);k.s2.lerp(x,stich);hell=Math.max(heb*.4,stich);
     if(!st.traf&&t>=T0){st.traf=true;st.dann?.(k.i,o);}
     if(t>T0+st.halt+.28){k.stoss=null;k.g.copy(k.g2);k.s.copy(k.s2);}}}
   const D=u.kD.value[k.i];u.kA.value[k.i].copy({x:k.a0.x,y:k.a0.y,z:k.a0.z,w:0});u.kB.value[k.i].set(k.g2.x,k.g2.y,k.g2.z,0);u.kC.value[k.i].set(k.s2.x,k.s2.y,k.s2.z,0);D.set(ss(0,1,k.wuchs),1+.22*hell,1+hell,0);}
 }
 // Spritzer: zähe Blutstränge, die aus einem Treffer schlagen, im Bogen fallen und dünner werden
 const flug=[...Array(TROPFEN-6)].map((_,i)=>({i:i+6,p:V(),v:V(),t:9,d:1,g:1}));let fz=0;
 function spritzer(ort,richt,{n=4,weit=4,hoch=2.6,streu=1.1,gross=.55,dauer=.42}={}){const w0=Math.atan2(richt.x,richt.z);for(let j=0;j<n;j++){const s=flug[fz++%flug.length],w=w0+((j+.5)/n-.5)*2*streu+(Math.random()-.5)*.35,k=weit*(.65+.6*Math.random());s.p.copy(ort);s.v.set(Math.sin(w)*k,hoch*(.35+Math.random()),Math.cos(w)*k);s.ziel=null;s.t=0;s.d=dauer*(.75+.5*Math.random());s.g=gross*(.7+.6*Math.random());}}
 /** Blut fließt als Stränge heim: von ort im Bogen zu ziel(v) */
 function heim(ort,ziel,{n=3,gross=.6,dauer=.55}={}){for(let j=0;j<n;j++){const s=flug[fz++%flug.length];s.p.copy(ort);s.a=ort.clone();s.ziel=ziel;s.v.set(0,1,0);s.t=-j*.055;s.d=dauer*(.9+.25*Math.random());s.g=gross*(.8+.5*Math.random());s.q=[(j%2?1:-1)*(.5+Math.random()*.9),.5+Math.random()*.9];}}
 function fliegen(dt){for(const s of flug){const P=u.gP.value[s.i];if(s.t>=s.d){P.w=0;s.ziel=null;continue;}s.t+=dt;
  if(s.ziel){const e=Math.max(0,s.t/s.d),z=e*e*(2.2-1.2*e);s.ziel(o);x.copy(s.p);d.subVectors(o,s.a);const b=Math.sin(Math.PI*z);s.p.copy(s.a).addScaledVector(d,z);d.normalize();s.p.x+=d.z*s.q[0]*b;s.p.z-=d.x*s.q[0]*b;s.p.y+=s.q[1]*b*.7;x.subVectors(s.p,x);const w=x.length()/Math.max(.001,dt);if(w>.1){x.normalize();s.v.lerp(x,.5).normalize();}
   P.set(s.p.x,s.p.y,s.p.z,s.t<=0?0:s.g*Math.min(1,e*7)*Math.min(1,(1-e)*8)/u.mass.value);u.gR.value[s.i].set(s.v.x,s.v.y,s.v.z,Math.min(.98,.35+w*.07));continue;}s.v.y-=9.5*dt;s.v.x*=1-1.2*dt;s.v.z*=1-1.2*dt;s.p.addScaledVector(s.v,dt);const y1=s.t/s.d,l=s.v.length(),g=s.g*Math.min(1,y1*6)*(1-y1*y1);P.set(s.p.x,s.p.y,s.p.z,Math.max(0,g)/u.mass.value);u.gR.value[s.i].set(s.v.x/l,s.v.y/l,s.v.z/l,Math.min(.98,.30+l*.13));}}
 const k=[1,1],kZ=[1,1],kugeln=[V(),V()];
 return {leib,hof,u,kl,h,kugeln,netze:[leib,hof],
  /** Klaue i stößt nach ort(v) (setzt v auf das Ziel), Einschlag nach schlag Sekunden */
  stoss(i,ort,{schlag=.3,ab=0,halt=.09,tief=.12,dy=0,dann}={}){kl[i].stoss={ort,schlag,ab,halt,tief,dy,dann,t:0,traf:false};},
  wachsen(an,{tempo=2.4,nach=0,sofort=false}={}){kl.forEach((q,i)=>{q.ziel=an?1:0;q.tempo=tempo;if(sofort)q.wuchs=q.ziel;});},
  wachse(i,tempo=3,ziel=1){kl[i].ziel=ziel;kl[i].tempo=tempo;},
  spitze:(i,z)=>z.copy(kl[i].s2),frisch(){for(const q of kl)q.frisch=true;},
  kugel(i,g){kZ[i]=g;},
  // Tropfen: Platz i, ort null blendet aus. L unter 1 Puls (Länge), sonst Lanze: 1 Spitze, 2 und 3 Stränge, Nachkommastelle × 4 = Länge
  tropfen(i,ort,richt,g=1,L=.5){if(!ort){u.gP.value[i].w=0;return;}u.gP.value[i].set(ort.x,ort.y,ort.z,g);u.gR.value[i].set(richt.x,richt.y,richt.z,L);},
  faden(a,c,hoch=.36,kraft=1,wuchs=1){for(const i of [KLAUEN,KLAUEN+1]){if(!a){u.kD.value[i].x=0;continue;}u.kA.value[i].set(a.x,a.y,a.z,0);u.kC.value[i].set(c.x,c.y,c.z,0);u.kB.value[i].set((a.x+c.x)/2,(a.y+c.y)/2+hoch,(a.z+c.z)/2,0);u.kD.value[i].set(wuchs,kraft,1,0);}},
  spritzer,heim,
  hell(z){u.hell.value=z;},
  schritt(dt,handL,handR){uhr+=dt;u.zeit.value=uhr%600;u.mass.value=gruppe.getWorldScale(o).x;klauen(dt);fliegen(dt);[handL,handR].forEach((n,i)=>{n.updateWorldMatrix(true,false);kugeln[i].setFromMatrixPosition(n.matrixWorld);k[i]+=(kZ[i]-k[i])*(1-Math.exp(-dt*(kZ[i]>k[i]?9:22)));u.oP.value[i].set(kugeln[i].x,kugeln[i].y,kugeln[i].z,.064*Math.max(0,k[i]));});}};
}
