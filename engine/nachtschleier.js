// Der Nachtschleier, erstes Siegel des Assassinen (V. 0.9.59): Figur, Schattenrippen mit Gelenken, Sichelscheine, Risse.
// Körper: „VAZKRYN NEMESIS // The Amethyst Talon“ von 6 (Atahan3D), CC BY 4.0, umgebaut. Haar: „Long black hair“ von Marc Sawyer, CC BY 4.0.
// Kern: engine/held-kern.js, Stoff mit Tarnung und Auflösen: engine/schleier.js, Bewegungen: engine/nacht-plan.js. Keine Lichter.
import {heldKern,grob} from './held-kern.js';
import {schleierStoff} from './schleier.js';
import {plan,tempo,KETTEN} from './nacht-plan.js';
export const DATEI='assets/figuren/nachtschleier.glb',GROESSE=1.08;
const BAHN=[...'abcdefg'].map(c=>'umh_'+c),kl=(v,a,b)=>Math.max(a,Math.min(b,v)),ss=(a,b,x)=>{x=kl((x-a)/(b-a),0,1);return x*x*(3-2*x);};
export async function nachtBauen(T,laden,{takt=()=>{},klon=s=>s}={}){
 const datei=await laden(DATEI),modell=klon(datei.scene),gruppe=new T.Group();gruppe.name='Nachtschleier';gruppe.add(modell);let netz=null;modell.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
 const haar={glieder:3,ende:.10,halt:.16,reib:.90,schwer:.9,beine:0,weit:.42,wind:.00010};
 const k=await heldKern(T,{modell,gruppe,plan,ketten:KETTEN,takt,skelett:netz.skeleton,
  baender:[...BAHN.map(n=>({n,glieder:4,ende:.28,halt:.050,reib:.945,koerper:.19})),{n:'haar_l',...haar},{n:'haar_r',...haar},{n:'haar_h',...haar,halt:.13},{n:'lende',glieder:3,ende:.16,halt:.13,reib:.90,schwer:1,beine:.115,weit:.8},{n:'schurz',glieder:3,ende:.16,halt:.12,reib:.90,schwer:1,beine:.115,weit:.8}],bahnen:[BAHN]});
 Object.assign(k.u,{fort:{value:0},art:{value:0},zieh:{value:new T.Vector3()},tarn:{value:0},saum:{value:1}});
 const geist=grob(T,netz);netz.name='Nachtschleier';netz.frustumCulled=false;netz.castShadow=netz.receiveShadow=true;netz.material=schleierStoff(T,netz.material,k.u,{siegel:true,glut:1.15});k.u.form.value=1;
 const K=k.knochen,mat=netz.material,waffen=['l','r'].map(s=>K('waffe_'+s)),halb=[];
 for(const s of 'lr')halb.push([K('elle_'+s),K('lowerarm_'+s),.5],[K('knie_'+s),K('calf_'+s),.5],[K('tasse_'+s),K('thigh_'+s),.46]);
 // Die Sichel ist ein Bogen: Die Spur zieht von der Faust bis zu ihrer Spitze oben am Rücken der Klinge
 const klinge=(i,form,z)=>{z[0].set(0,.02,.22).applyMatrix4(waffen[i].matrixWorld);z[1].set(0,.50,.22).applyMatrix4(waffen[i].matrixWorld);return z;};
 let glut=0,blitz=0;const kernNach=k.nach;
 const zeige=()=>{const f=mat.userData.held.hkAn.value>.5?k.u.form.value:1-k.u.form.value,an=f>.001&&k.u.fort.value<.985,wirft=an&&f>.5&&k.u.fort.value<.5&&k.u.tarn.value<.9;netz.visible=an;netz.userData.ohneSchatten82=!wirft;if(!wirft||netz.userData.warf82===false)netz.castShadow=wirft;netz.userData.warf82=wirft;};
 function nach(dt,o){for(const [p,a,f] of halb)p.quaternion.identity().slerp(a.quaternion,f);kernNach(dt,o);zeige();blitz*=Math.exp(-dt*5);
  mat.emissiveIntensity=1.15*(1+.08*Math.sin(k.uhr*1.9)+.05*Math.sin(k.uhr*4.7))*(1+.8*glut)+blitz*1.5;}
 return Object.defineProperties(Object.assign(k,{gruppe,modell,netze:{grund:netz,siegel:netz},geistGeo:{grund:geist,siegel:geist},art:'siegel',form:'siegel',waffen,klinge,zeige,nach,nacht:true,tempo:n=>tempo(n)*GROESSE,blitzen(x=1){blitz=Math.max(blitz,x);}}),{glut:{get:()=>glut,set:x=>{glut=x;}},wach:{set(){}}});
}

// ---------- Bild ----------
// Rippen: je Seite vier, gebogen wie ein aufgebrochener Brustkorb. Ansatz zur Brust, dann drei Richtungen mit Länge (Figurenraum, +x = links, +z = vorn).
// Durch die Stützpunkte läuft eine weiche Kurve, darum gibt es keine Knie wie bei Spinnenbeinen
// Sie schwingen erst zur Seite und richten sich dann auf wie die Zinken einer Klaue: von vorn und von hinten dieselbe klare Form
const RIPPE=[[[.036,.10,-.250],[.50,.58,-.52,.36],[.66,.78,.04,.40],[-.02,.94,.40,.42]],[[.046,.02,-.262],[.78,.26,-.50,.38],[.88,.52,.08,.42],[.16,.92,.42,.42]],[[.046,-.07,-.268],[.90,-.10,-.44,.36],[.92,.30,.16,.40],[.30,.86,.44,.38]],[[.040,-.16,-.270],[.84,-.46,-.40,.32],[.94,.02,.20,.36],[.46,.78,.44,.33]]];
// Andere Haltungen: je Rippe drei Richtungen
const STOSS=RIPPE.map((_,i)=>[[.86,.42-.16*i,.30],[.40,.10-.06*i,.92],[-.40+.05*i,-.30+.10*i,.90]]),AUF=RIPPE.map((_,i)=>[[.60,.80-.20*i,-.20],[.86,.50-.28*i,-.06],[.74,.62-.42*i,.30]]),ZU=RIPPE.map(()=>[[.55,.10,-.80],[.35,-.80,-.10],[-.35,-.92,.20]]);
const RAUSCH=`float nh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1.,0.)),f.x),mix(nh(i+vec2(0.,1.)),nh(i+1.),f.x),f.y);}`;
/** W: schleierWirkung (Rauch, Nachbilder), V: Wirkung aller Helden (Ringe, Funken) */
export function nachtWirkung(T,{scene,W}){
 const g=new T.Group();g.name='Nachtschleier Wirkung';g.userData.beweglich=g.userData.ohneSchatten82=true;scene.add(g);const zeit={value:0},zf=Math.random;let uhr=0;
 const mischung={transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
 // ---- Schattenknochen: acht Rippen am Rücken und bis zu ARM Arme oder Stacheln. Ein Netz je Zeichnung: Körper, dahinter die Aura ----
 const RI=RIPPE.length*2,ARM=12,Z=RI+ARM,hell={value:1},rGeo=(()=>{const p=[],ix=[],Q=8,E=28;for(let i=0;i<=E;i++)for(let j=0;j<Q;j++)p.push(j/Q*Math.PI*2,i/E,0);
  for(let i=0;i<E;i++)for(let j=0;j<Q;j++){const a=i*Q+j,b=i*Q+(j+1)%Q;ix.push(a,b,a+Q,b,b+Q,a+Q);}const o=new T.InstancedBufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setIndex(ix);o.instanceCount=RI;return o;})();
 // k0 bis k3: Stützpunkte. Dazu Dicke, gewachsene Länge 0..1, Zufall, Auflösung 0..1. ebene: Senkrechte der Biegung, w = 1 bei Armen
 const A=['k0','k1','k2','k3','ebene'].map(n=>{const a=new T.InstancedBufferAttribute(new Float32Array(Z*4),4);a.setUsage(T.DynamicDrawUsage);rGeo.setAttribute(n,a);return a;});
 const KURVE=`attribute vec4 k0,k1,k2,k3,ebene;uniform float zeit;varying vec3 vN,vV,vW;varying vec4 l;varying float vA;
   vec3 bahn(float s){s=clamp(s,0.,1.)*3.;vec3 v=k0.xyz*2.-k1.xyz,n=k3.xyz*2.-k2.xyz,a,b,c,d;float t;if(s<1.){a=v;b=k0.xyz;c=k1.xyz;d=k2.xyz;t=s;}else if(s<2.){a=k0.xyz;b=k1.xyz;c=k2.xyz;d=k3.xyz;t=s-1.;}else{a=k1.xyz;b=k2.xyz;c=k3.xyz;d=n;t=s-2.;}
    return .5*(2.*b+(c-a)*t+(2.*a-5.*b+4.*c-d)*t*t+(3.*b-a-3.*c+d)*t*t*t);}
   // Dicke über die Länge: kräftige Wurzel, Knöchel an den Gelenken, lange Kralle. Außen stehen Dornen zurück
   float dick(float t){float g=.62+.55*exp(-t*9.)+.30*exp(-pow((t-.33)/.045,2.))+.26*exp(-pow((t-.66)/.040,2.));return g*pow(max(0.,1.-pow(t,2.6)),.9);}
   float dorn(float t){float z=t*5.2+.35,f=fract(z);return step(.12,t)*step(t,.86)*pow(1.-f,2.4)*(.55+.45*fract(sin(floor(z)*7.7+k2.w*31.)*43.));}
   void ort(out vec3 m,out vec3 y,out vec3 x,out vec3 z,out float t){t=position.y;float e=max(.02,k1.w);vec3 a=bahn(t*e-.015),b=bahn(t*e+.015);m=(a+b)*.5;y=normalize(b-a+vec3(0.,1e-5,0.));z=normalize(ebene.xyz-y*dot(ebene.xyz,y)+vec3(1e-5));x=cross(y,z);}`;
 const koerper=new T.ShaderMaterial({name:'Nachtschleier Rippen',uniforms:{zeit,hell},...mischung,depthWrite:true,vertexShader:KURVE+`void main(){if(k1.w<.02||k0.w<.0005){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 m,y,x,z;float t;ort(m,y,x,z,t);float w=position.x,c=cos(w),s=sin(w),au=pow(max(0.,c),5.),d=dorn(t)*(1.-.70*ebene.w),r=k0.w*dick(t);
   // Querschnitt wie ein Knochen: hochkant, außen ein Grat, innen eine Kehle
   vec3 q=x*(c*(1.10+.20*au)-.18*pow(max(0.,-c),2.))+z*s*.66;vec3 p=m+q*r+(x*1.0-y*.85)*au*d*k0.w*1.55;vN=normalize((viewMatrix*vec4(normalize(x*c*.75+z*s*1.25),0.)).xyz);vec4 mv=viewMatrix*vec4(p,1.);vV=-mv.xyz;vW=p;l=vec4(t,w,k2.w,k3.w);vA=ebene.w;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:RAUSCH+`uniform float zeit,hell;varying vec3 vN,vV,vW;varying vec4 l;varying float vA;void main(){float t=l.x,ru=sin(l.y*.5),n=nn(vec2(t*34.+l.z*50.,ru*5.)),f=nn(vec2(t*9.+l.z*20.,ru*16.)),g=nn(vec2(t*13.-zeit*.35,ru*7.+l.z*9.));
   // Spitze und Ansatz lösen sich in Rauch auf
   float weg=max(l.w*1.25,max(smoothstep(.80,1.02,t)*.72,vA*(.24+.30*smoothstep(.35,1.,t)+(1.-smoothstep(.0,.12,t))*.45))),da=n*.45+g*.55+.02;if(da<weg)discard;float saum=1.-smoothstep(0.,.16,da-weg);
   vec3 v=normalize(vV),fl=normalize(cross(dFdx(vV),dFdy(vV)));if(dot(fl,v)<0.)fl=-fl;vec3 N=normalize(vN);if(dot(N,v)<0.)N=-N;N=normalize(mix(N,fl,.42)+vec3((n-.5)*.35,(f-.5)*.35,0.));
   vec3 mond=normalize(vec3(-.42,.80,.42)),h=normalize(mond+v);float d=max(0.,dot(N,mond)*.55+.50),gl=pow(max(0.,dot(N,h)),26.),r=1.-max(0.,dot(N,v));
   vec3 bein=mix(vec3(.036,.026,.060),vec3(.185,.150,.265),f*.7+n*.3)*(1.-.55*smoothstep(.55,.8,n));vec3 c=bein*d*(1.15+.25*hell)+vec3(.26,.23,.36)*gl*(.35+.65*f);
   float ad=exp(-pow(abs(g-.5)/.030,2.))*smoothstep(.40,.65,f)*(.55+.45*sin(zeit*2.2-t*9.+l.z*6.));c+=vec3(.36,.12,1.)*(ad*.55*hell+saum*.55*smoothstep(.02,.2,weg)+pow(r,2.6)*.20);
   gl_FragColor=vec4(c,.985);}`});
 const schein=new T.ShaderMaterial({name:'Nachtschleier Aura',uniforms:{zeit,hell},...mischung,depthWrite:false,vertexShader:KURVE+`void main(){if(k1.w<.02||k0.w<.0005){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 m,y,x,z;float t;ort(m,y,x,z,t);float w=position.x,c=cos(w),s=sin(w),wo=sin(t*11.-zeit*2.6+k2.w*30.)*.5+sin(t*23.+zeit*1.9+w*2.)*.3;
   float r=k0.w*(dick(t)*.9+.55)*(1.45+.50*ebene.w)+.050+.032*wo*(1.-t*.4);vec3 p=m+(x*c+z*s)*r;p.y+=(.045+.05*t)*(1.+wo*.6);vN=normalize((viewMatrix*vec4(x*c+z*s,0.)).xyz);vec4 mv=viewMatrix*vec4(p,1.);vV=-mv.xyz;vW=p;l=vec4(t,w,k2.w,k3.w);vA=ebene.w;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:RAUSCH+`uniform float zeit,hell;varying vec3 vN,vV,vW;varying vec4 l;varying float vA;void main(){float t=l.x,k=max(0.,dot(normalize(vN),normalize(vV)));vec2 q=vec2(vW.x+vW.z,vW.y);float n=nn(q*vec2(6.,4.6)+vec2(l.z*9.,-zeit*1.15)),f=nn(q*vec2(14.,10.)+vec2(l.z*21.,-zeit*2.1));
   float a=pow(k,1.7)*smoothstep(.24,.66,n*.66+f*.40)*smoothstep(0.,.05,t)*(1.-smoothstep(.86,1.,t))*(1.-l.w);if(a<.006)discard;vec3 c=mix(vec3(.040,.012,.100),vec3(.34,.12,.92),smoothstep(.48,.80,f*.6+n*.4))*(.70+.30*hell);c+=vec3(.16,.05,.44)*(1.-k)*.6;gl_FragColor=vec4(c*a*1.25,a*.56);}`});
 const rippen=new T.Mesh(rGeo,koerper),aura=new T.Mesh(rGeo,schein);rippen.name='Schattenrippen';aura.name='Schattenrippen Aura';for(const m of [rippen,aura]){m.frustumCulled=false;m.visible=false;m.userData.ohneSchatten82=true;g.add(m);}aura.renderOrder=5;rippen.renderOrder=6;
 const e1=new T.Vector3(),e2=new T.Vector3(),PK=[0,1,2,3].map(()=>new T.Vector3());
 function knochen(i,dicke,lang,saat,fort,arm=0){for(let k=0;k<4;k++)A[k].setXYZW(i,PK[k].x,PK[k].y,PK[k].z,[dicke,lang,saat,fort][k]);e1.subVectors(PK[1],PK[0]);e2.subVectors(PK[3],PK[1]);e1.cross(e2);if(e1.lengthSq()<1e-7)e1.set(1,0,0);e1.normalize();A[4].setXYZW(i,e1.x,e1.y,e1.z,arm);}
 const leise=(von,bis)=>{for(let i=von;i<bis;i++)A[0].setW(i,0);};let armeDa=false;
 const zeigen=()=>{rippen.visible=aura.visible=wuchs>.02||armeDa;rGeo.instanceCount=armeDa?Z:RI;if(rippen.visible)for(const x of A)x.needsUpdate=true;};
 const R=[];for(const m of [1,-1])RIPPE.forEach(([o,...gl],i)=>R.push({m,i,o:new T.Vector3(o[0]*m,o[1],o[2]),lang:gl.map(x=>x[3]),d:gl.map(x=>new T.Vector3(x[0]*m,x[1],x[2]).normalize()),w:gl.map(()=>new T.Vector3()),ph:zf()*6}));
 const H={lauf:0,stoss:0,auf:0,zu:0},ziel=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),q=new T.Quaternion(),q1=new T.Quaternion(),e=new T.Vector3(),qu=new T.Vector3();let wuchs=0,brust=null,fig=null;
 /** haltung: {lauf,stoss,auf,zu} je 0..1 · gross: wie weit die Rippen gewachsen sind (0..1) */
 function rippenTick(dt,s,gross,haltung,schnell=6){
  wuchs+=(gross-wuchs)*(1-Math.exp(-dt*schnell));if(wuchs<=.02){leise(0,RI);zeigen();return;}if(fig!==s){fig=s;brust=s.knochen('spine_03');}
  for(const n in H){const z=haltung[n]||0;H[n]+=(z-H[n])*(1-Math.exp(-dt*(n==='stoss'&&z>H[n]?42:n==='stoss'?9:8)));}
  s.gruppe.getWorldQuaternion(q);brust.getWorldQuaternion(q1);q.slerp(q1,.5);const mass=s.gruppe.getWorldScale(e).x,h=Math.min(dt,.033)/2;
  R.forEach((r,ri)=>{a.copy(r.o).applyMatrix4(brust.matrixWorld);const ru=RIPPE[r.i];qu.set(.25*r.m,.2,1).applyQuaternion(q);
   for(let k=0;k<3;k++){const t=ru[k+1],A1=AUF[r.i][k],S=STOSS[r.i][k],C=ZU[r.i][k],atem=Math.sin(uhr*1.35+r.ph*.4+r.i*.7-k*.8)*(.035+.02*k),w0=Math.max(0,1-H.stoss-H.auf-H.zu);
    ziel.set((t[0]*w0+A1[0]*H.auf+S[0]*H.stoss+C[0]*H.zu)*r.m,t[1]*w0+A1[1]*H.auf+S[1]*H.stoss+C[1]*H.zu+atem*w0+.10*H.lauf*w0,t[2]*w0+A1[2]*H.auf+S[2]*H.stoss+C[2]*H.zu+atem*.6*w0-H.lauf*w0*(.30+.22*k)).applyQuaternion(q).normalize();
    // Jedes Glied ist träger als das davor: Der Stoß läuft vom Rücken bis in die Spitze
    const steif=(210-45*k)*(1+3.4*H.stoss),brems=(17-2*k)*(1+.9*H.stoss),d=r.d[k],v=r.w[k];if(d.dot(ziel)<-.85)d.addScaledVector(qu,.2);for(let j=0;j<2;j++){v.addScaledVector(b.subVectors(ziel,d),steif*h).multiplyScalar(Math.exp(-brems*h));d.addScaledVector(v,h).normalize();}if(H.stoss>.05)d.lerp(ziel,Math.min(1,H.stoss*dt*(34-7*k))).normalize();
    const L=r.lang[k]*mass*(1+.42*H.stoss);b.copy(a).addScaledVector(d,L);if(!k)PK[0].copy(a);PK[k+1].copy(b);a.copy(b);if(k===2)(r.spitze??=new T.Vector3()).copy(b);}
   knochen(ri,.080*mass*(1-.10*r.i)*(.45+.55*wuchs),kl(wuchs*1.06,0,1),r.ph/6.3,(1-wuchs)*.55);});
  zeigen();
 }
 // ---- Schattenarme: steigen um ihn auf, schließen sich zu einer Hülle, reißen auf und vergehen. zu, auf: 0..1 ----
 const ruhig=x=>x*x*(3-2*x);
 function arme(ort,zu,auf,gross=1){const n=10;armeDa=zu>.01&&auf<.995;if(!armeDa){leise(RI,Z);zeigen();return;}
  for(let i=0;i<n;i++){const z=(i*.618)%1,w=i/n*6.2832+uhr*.35*(1-auf),u=ruhig(kl(zu*1.35-z*.35,0,1)),f=1-(1-auf)**3,h=1+.16*(z-.5);
   const P=(k,wa,ra,ha,wb,rb,hb)=>{const ww=w+wa+(wb-wa)*f,r=(ra+(rb-ra)*f)*gross,y=(ha+(hb-ha)*f)*h;PK[k].set(ort.x+Math.sin(ww)*r,ort.y+y+.03*Math.sin(uhr*3+i*2+k),ort.z+Math.cos(ww)*r);};
   P(0,-.25,.98,-.12,-.25,1.0,-.12);P(1,.30,.98,.62,.10,1.42,.62);P(2,1.25,.70,1.38,.30,1.95,1.22);P(3,2.7,.30,2.16,.75,2.45,.62+.6*z);knochen(RI+i,.098*(.75+.5*z)*gross,u,z,kl((auf-.30)/.68,0,1)*.98,1);}
  leise(RI+n,Z);zeigen();}
 // ---- Stacheln des Todesstoßes: brechen gebogen aus dem Ziel, richt = Stoßrichtung ----
 const st={t:9,ort:new T.Vector3(),r:new T.Vector3(),gross:1};
 function stacheln(ort,richt,gross=1){st.t=0;st.ort.copy(ort);st.r.copy(richt);st.gross=gross;}
 function stachelTick(dt){if(st.t>.62){if(st.an){st.an=armeDa=false;leise(RI,Z);zeigen();}return;}st.an=true;st.t+=dt;const raus=1-(1-kl(st.t/.11,0,1))**3,fort=kl((st.t-.26)/.36,0,1),n=9,sx=-st.r.z,sz=st.r.x;armeDa=true;
  for(let i=0;i<n;i++){const z=(i*.618)%1,w=i/n*6.2832+.4,s=Math.sin(w),c=Math.cos(w),L=(1.05+.65*z)*st.gross;for(let k=0;k<4;k++){const x=k/3,v=L*x*(.55+.45*(1-x)*.8+.2),q=L*x*(.62-.18*x),krumm=.22*x*x*L;PK[k].set(st.ort.x+st.r.x*v+sx*s*q,st.ort.y+c*q*.9+.10*x-krumm*(.4+.6*z),st.ort.z+st.r.z*v+sz*s*q);}knochen(RI+i,.082*st.gross*(.8+.4*z),raus,z,fort,1);}
  leise(RI+n,Z);zeigen();}
 // ---- Zeichen: Sichelschein (0), Riss in der Luft (1), Risse im Boden (2). Ein Topf, eine Zeichnung ----
 const N=14,zGeo=new T.InstancedBufferGeometry();zGeo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));zGeo.setIndex([0,1,2,0,2,3]);zGeo.instanceCount=N;
 const zA=['m0','m1','m2','werte'].map(n=>{const x=new T.InstancedBufferAttribute(new Float32Array(N*4),4);x.setUsage(T.DynamicDrawUsage);zGeo.setAttribute(n,x);return x;});for(let i=0;i<N;i++)zA[3].setXYZW(i,-99,1,0,0);let platz=0,letzter=-99;
 const zeichen=new T.Mesh(zGeo,new T.ShaderMaterial({name:'Nachtschleier Zeichen',uniforms:{zeit},...mischung,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`attribute vec4 m0,m1,m2,werte;uniform float zeit;varying vec2 q;varying vec3 w;void main(){float t=(zeit-werte.x)/werte.y;q=position.xy;w=vec3(t,werte.z,werte.w);
   if(t<0.||t>1.){gl_Position=vec4(2.,2.,2.,1.);return;}float g=werte.z<.5?1.+.16*t:1.;gl_Position=projectionMatrix*viewMatrix*vec4(vec3(m0.w,m1.w,m2.w)+(m0.xyz*q.x+m1.xyz*q.y)*g+m2.xyz*(werte.z<.5?t:0.),1.);}`,
  fragmentShader:RAUSCH+`varying vec2 q;varying vec3 w;void main(){float t=w.x;vec3 c=vec3(0.);float a=0.;
   if(w.y<.5){ // Mondsichel (V. 0.9.75): ein Riss aus Schatten zieht der Klinge nach, zerfasert in Fetzen und Rauch. Stahl blitzt nur kurz an der Spitze
    float r=length(q);if(r>1.)discard;float wi=atan(q.x,q.y),kopf=mix(-1.9,1.75,1.-pow(1.-min(1.,t/.42),2.)),hinter=kopf-wi;if(hinter<0.)discard;
    float z=w.z*37.,gr=nn(vec2(wi*2.1+z,r*5.-t*1.5)),fa=nn(vec2(wi*1.5+z,r*34.+gr*5.))*.6+nn(vec2(wi*3.7-z,r*61.+gr*9.))*.4,fe=nn(vec2(wi*11.+z,3.)),weg=smoothstep(.22,1.,t);
    float form=cos(clamp(wi*.80,-1.57,1.57))*smoothstep(0.,.55,hinter)*(1.-.62*smoothstep(.7,2.6,hinter)),aussen=1.-.10*fe*(.35+weg)-.05*gr,innen=aussen-.40*form*(.75+.5*gr),x=(r-innen)/max(.02,aussen-innen);if(x<0.||x>1.)discard;
    float zug=1.-smoothstep(.5,2.5,hinter+weg*2.0),leib=smoothstep(.16+.55*weg,.44+.48*weg,fa*.62+gr*.22+x*.30)*smoothstep(0.,.30,x)*smoothstep(1.,.86,x)*zug;
    float klinge=smoothstep(.72,.90,x)*smoothstep(1.,.95,x)*exp(-hinter*2.6)*smoothstep(0.,.10,hinter)*smoothstep(.25,.55,fa)*(1.-weg),glimm=smoothstep(.50,.72,fa)*(1.-smoothstep(.72,.92,fa))*leib;
    a=min(.92,leib*.90+klinge*.3);c=vec3(.010,.004,.020)*leib+vec3(.17,.055,.44)*glimm*(1.-weg)*(.35+.65*exp(-hinter*1.2))+vec3(.62,.50,.80)*klinge*.85;
   }else if(w.y<1.5){ // Riss: die Luft splittert. Ein schmaler Hauptspalt, davon feine Sprünge, dahinter treibt violetter Nebel. Der Rand raucht und schließt sich ungleich
    float auf=smoothstep(0.,.10,t)*(1.-smoothstep(.45,1.,t)),y=q.y,f0=y*4.5+w.z*40.,i0=floor(f0),za=(mix(nh(vec2(i0,w.z)),nh(vec2(i0+1.,w.z)),fract(f0))-.5)*.34*(1.-y*y),ra=.55+.9*nn(vec2(y*7.+w.z*30.,2.)),b=pow(max(0.,1.-y*y),1.5)*.170*ra*auf,d=abs(q.x-za)-b;
    float zw=9.;for(int i=0;i<5;i++){float h=nh(vec2(float(i)*3.1,w.z*9.)),h2=nh(vec2(float(i)*5.7+1.,w.z*4.)),m=mod(float(i),2.)<.5?1.:-1.,y0=-.62+.31*float(i)+.16*(h-.5),L=.22+.34*h2,u=(q.x-za*.8)*m/L;float yy=y0+(h-.35)*.55*u*L*1.6+(nn(vec2(u*5.,h*40.))-.5)*.09*u;if(u>0.&&u<1.)zw=min(zw,abs(y-yy)-.020*(1.-u)*smoothstep(0.,.25,auf)*step(u,auf*1.6));}
    float n=nn(vec2(q.x*5.+w.z*7.,q.y*3.4-t*5.)),n2=nn(vec2(q.x*12.-w.z*9.,q.y*9.-t*9.)),raus=n*.62+n2*.38,kern=(1.-smoothstep(-.055,.015,d+(n2-.5)*.05))*auf,fein=(1.-smoothstep(-.010,.006,zw))*auf*step(zw,8.);
    float tiefe=nn(vec2(q.x*5.+w.z*3.,q.y*2.6+t*1.4))*.6+nn(vec2(q.x*13.-t*2.,q.y*7.+w.z*8.))*.4,glimm=exp(-pow(abs(d)*26.,1.2))*smoothstep(.40,.72,raus)*auf*step(.004,b),dunst=exp(-max(0.,d)*5.5)*smoothstep(.42,.80,raus)*(1.-abs(y))*(1.-smoothstep(.75,1.,abs(q.x)))*auf*smoothstep(0.,.03,b+.01);
    a=max(max(kern*.93,fein*.80),dunst*.50);c=(vec3(.005,.001,.012)+vec3(.085,.030,.21)*smoothstep(.46,.82,tiefe)*smoothstep(-.005,-.09,d))*kern+vec3(.050,.016,.12)*dunst+vec3(.24,.095,.54)*glimm*smoothstep(.35,.65,n2)+vec3(.20,.075,.48)*exp(-abs(zw)*75.)*auf*step(zw,8.)*.45*(1.-kern)*smoothstep(.35,.65,n);
   }else{ // Boden: acht schmale Risse, dort wo die Rippen einstechen
    float r=length(q);if(r>1.)discard;float wi=atan(q.x,q.y)/6.2832*8.+w.z,k=floor(wi),f=fract(wi)-.5,z=nh(vec2(k,w.z*7.+3.)),l0=.20+.10*z,l1=.62+.36*fract(z*7.3),raus=min(1.,t/.07),u=(r-l0)/(l1-l0);
    float z2=nn(vec2(r*9.+k*7.,k*3.)),z3=nn(vec2(r*31.,k*5.+w.z*9.)),quer=f*6.2832/8.*r+(z2-.5)*.10+(z3-.5)*.028,br=.030*pow(max(0.,1.-u),.8)*(.25+1.3*nn(vec2(r*22.+k*4.,w.z*5.)))*smoothstep(0.,.10,u)*step(0.,u)*step(u,raus),d=abs(quer)-br,weg=1.-smoothstep(.45,1.,t);
    float zu=(u-.30-.25*z)*(z>.5?1.:-1.),ast=abs(quer-(z>.5?1.:-1.)*(u-.30)*.20-(z3-.5)*.03)-.012*smoothstep(1.,.35,u)*step(.30,u)*step(u,raus);if(u<.30)ast=9.;d=min(d,ast);
    float kern=(1.-smoothstep(-.006,.006,d))*step(.001,br),fl=nn(q*7.+w.z*20.)*.6+nn(q*19.-w.z*11.)*.4,russ=exp(-max(0.,d)*17.)*smoothstep(.30,.62,fl)*step(.001,br),glimm=exp(-max(0.,d)*70.)*step(.001,br)*smoothstep(.50,.72,nn(q*11.+vec2(t*1.5,w.z*8.)))*(1.-smoothstep(.10,.75,t));
    a=max(kern*.94,russ*.62)*weg;c=(vec3(.006,.002,.014)*kern+vec3(.022,.010,.045)*russ*(1.-kern)+vec3(.24,.09,.52)*glimm*(1.-kern*.8))*weg;}
   if(a+c.b<.004)discard;gl_FragColor=vec4(c,a);}`}));
 zeichen.name='Nachtschleier Zeichen';zeichen.frustumCulled=false;zeichen.renderOrder=8;zeichen.visible=false;zeichen.userData.ohneSchatten82=true;g.add(zeichen);
 const X=new T.Vector3(),Y=new T.Vector3(),F=new T.Vector3();
 function setze(art,ort,dauer){const i=platz++%N;zA[0].setXYZW(i,X.x,X.y,X.z,ort.x);zA[1].setXYZW(i,Y.x,Y.y,Y.z,ort.y);zA[2].setXYZW(i,F.x,F.y,F.z,ort.z);zA[3].setXYZW(i,uhr,dauer,art,zf());for(const x of zA)x.needsUpdate=true;letzter=Math.max(letzter,uhr+dauer);zeichen.visible=true;}
 /** Mondsichel vor der Figur: ry Blick, neig Neigung der Bahn (0 waagrecht, 90 senkrecht), seite 1 oder -1: Laufrichtung */
 function sichel(ort,ry,{neig=0,seite=1,gross=1.7,dauer=.34,weit=.55,kipp=0}={}){const n=neig*Math.PI/180;F.set(Math.sin(ry),0,Math.cos(ry));X.set(Math.cos(ry),0,-Math.sin(ry)).multiplyScalar(Math.cos(n)*seite);X.y=Math.sin(n);Y.copy(F);Y.y=kipp;Y.normalize().multiplyScalar(gross);X.multiplyScalar(gross);F.multiplyScalar(weit);setze(0,ort,dauer);}
 function riss(ort,ry,{gross=1,neig=18,dauer=.9}={}){const n=neig*Math.PI/180;a.set(Math.cos(ry),0,-Math.sin(ry));X.copy(a).multiplyScalar(Math.cos(n));X.y=Math.sin(n);Y.copy(a).multiplyScalar(-Math.sin(n));Y.y=Math.cos(n);X.multiplyScalar(gross*.60);Y.multiplyScalar(gross);F.set(0,0,0);setze(1,ort,dauer);}
 function boden(ort,gross=1.6,dauer=1.5){X.set(gross,0,0);Y.set(0,0,-gross);F.set(0,0,0);a.copy(ort);a.y+=.04;setze(2,a,dauer);}
 function tick(dt){uhr+=dt;zeit.value=uhr;stachelTick(dt);zeichen.visible=uhr<=letzter;if(uhr>900&&uhr>letzter){uhr=0;letzter=-99;for(let i=0;i<N;i++)zA[3].setX(i,-99);zA[3].needsUpdate=true;}}
 function spitzen(fn){if(rippen.visible)for(const r of R)if(r.spitze)fn(r.spitze,r);}
 function ruhe(){letzter=-99;for(let i=0;i<N;i++)zA[3].setX(i,-99);zA[3].needsUpdate=true;zeichen.visible=rippen.visible=aura.visible=armeDa=st.an=false;st.t=9;leise(0,Z);for(const x of A)x.needsUpdate=true;wuchs=0;fig=null;for(const n in H)H[n]=0;}
 return {g,rippen,rippenTick,arme,stacheln,sichel,riss,boden,tick,spitzen,ruhe,hell,H,get wuchs(){return wuchs;},probe(an){rippen.visible=aura.visible=zeichen.visible=an;if(an)rGeo.instanceCount=Z;if(!an)ruhe();}};
}
/** Verlauf des Rippenstoßes um den Zeitpunkt r (Sekunden im Clip): erst zurück, dann zu, kurz stehen, dann lösen */
export const rippenStoss=(t,r)=>({auf:ss(r-.22,r-.08,t)*(1-ss(r-.05,r,t)),stoss:ss(r-.045,r+.01,t)*(1-ss(r+.20,r+.42,t))});
