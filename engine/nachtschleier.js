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
 const klinge=(i,form,z)=>{z[0].set(0,.05,.12).applyMatrix4(waffen[i].matrixWorld);z[1].set(0,.33,.30).applyMatrix4(waffen[i].matrixWorld);return z;};
 let glut=0,blitz=0;const kernNach=k.nach;
 const zeige=()=>{const f=mat.userData.held.hkAn.value>.5?k.u.form.value:1-k.u.form.value,an=f>.001&&k.u.fort.value<.985,wirft=an&&f>.5&&k.u.fort.value<.5&&k.u.tarn.value<.9;netz.visible=an;netz.userData.ohneSchatten82=!wirft;if(!wirft||netz.userData.warf82===false)netz.castShadow=wirft;netz.userData.warf82=wirft;};
 function nach(dt,o){for(const [p,a,f] of halb)p.quaternion.identity().slerp(a.quaternion,f);kernNach(dt,o);zeige();blitz*=Math.exp(-dt*5);
  mat.emissiveIntensity=1.15*(1+.08*Math.sin(k.uhr*1.9)+.05*Math.sin(k.uhr*4.7))*(1+.8*glut)+blitz*1.5;}
 return Object.defineProperties(Object.assign(k,{gruppe,modell,netze:{grund:netz,siegel:netz},geistGeo:{grund:geist,siegel:geist},art:'siegel',form:'siegel',waffen,klinge,zeige,nach,nacht:true,tempo:n=>tempo(n)*GROESSE,blitzen(x=1){blitz=Math.max(blitz,x);}}),{glut:{get:()=>glut,set:x=>{glut=x;}},wach:{set(){}}});
}

// ---------- Bild ----------
// Rippen: je Seite vier, jede aus drei Gliedern. Ansatz zur Brust, dann Richtung und Länge je Glied (Figurenraum, +x = links, +z = vorn)
const RIPPE=[[[.035,.09,-.265],[.72,.66,-.20,.56],[.92,-.30,.04,.50],[.10,-1,.10,.82]],[[.040,.02,-.275],[.80,.50,-.30,.47],[.90,-.36,.0,.39],[.06,-1,.08,.72]],[[.040,-.06,-.28],[.90,.26,-.32,.39],[.84,-.50,.0,.27],[.0,-1,.08,.60]],[[.035,-.14,-.285],[.93,.02,-.34,.31],[.72,-.66,.0,.18],[-.06,-1,.06,.48]]];
// Andere Haltungen: je Rippe drei Richtungen
const STOSS=RIPPE.map((_,i)=>[[.86,.42-.16*i,.30],[.40,.10-.06*i,.92],[-.40+.05*i,-.30+.10*i,.90]]),AUF=RIPPE.map((_,i)=>[[.62,.78-.18*i,-.10],[.78,.62-.26*i,.0],[.62,.78-.40*i,.12]]),ZU=RIPPE.map(()=>[[.55,.10,-.80],[.35,-.80,-.10],[-.35,-.92,.20]]);
const RAUSCH=`float nh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float nn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(nh(i),nh(i+vec2(1.,0.)),f.x),mix(nh(i+vec2(0.,1.)),nh(i+1.),f.x),f.y);}`;
/** W: schleierWirkung (Rauch, Nachbilder), V: Wirkung aller Helden (Ringe, Funken) */
export function nachtWirkung(T,{scene,W}){
 const g=new T.Group();g.name='Nachtschleier Wirkung';g.userData.beweglich=g.userData.ohneSchatten82=true;scene.add(g);const zeit={value:0},zf=Math.random;let uhr=0;
 const mischung={transparent:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
 // ---- Schattenrippen: 24 Glieder, eine Zeichnung ----
 const Z=RIPPE.length*2*3,hell={value:1},rGeo=(()=>{const p=[],n=[],ix=[],Q=8,E=[[-.13,0],[-.05,.62],[.0,1.18],[.07,1.0],[.45,.86],[.86,.80],[1,.78]];
  for(const [y,r] of E)for(let j=0;j<Q;j++){const w=j/Q*Math.PI*2;p.push(Math.cos(w)*r,y,Math.sin(w)*r*.62);n.push(Math.cos(w),y<0?-.5:0,Math.sin(w));}
  for(let i=0;i<E.length-1;i++)for(let j=0;j<Q;j++){const a=i*Q+j,b=i*Q+(j+1)%Q;ix.push(a,a+Q,b,b,a+Q,b+Q);}const o=new T.InstancedBufferGeometry();o.setAttribute('position',new T.Float32BufferAttribute(p,3));o.setAttribute('normal',new T.Float32BufferAttribute(n,3));o.setIndex(ix);o.instanceCount=Z;return o;})();
 const A=['von','nach','quer','dick'].map(n=>{const a=new T.InstancedBufferAttribute(new Float32Array(Z*4),4);a.setUsage(T.DynamicDrawUsage);rGeo.setAttribute(n,a);return a;});
 const rippen=new T.Mesh(rGeo,new T.ShaderMaterial({name:'Nachtschleier Rippen',uniforms:{zeit,hell},...mischung,depthWrite:true,vertexShader:`attribute vec4 von,nach,quer,dick;varying vec3 vN,vV;varying vec2 l;varying float vK;void main(){vec3 d=nach.xyz-von.xyz;float L=length(d);if(L<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec3 y=d/L,x=normalize(quer.xyz-y*dot(quer.xyz,y)),z=cross(x,y);float t=position.y,r=mix(dick.x,dick.y,clamp(t,0.,1.));vec3 m=von.xyz+y*(t<0.?t*.62:t*L)+(x*position.x+z*position.z)*r;
   vN=normalize((viewMatrix*vec4(x*normal.x+y*normal.y+z*normal.z,0.)).xyz);vec4 mv=viewMatrix*vec4(m,1.);vV=-mv.xyz;l=vec2(mix(dick.z,dick.z+.3333,clamp(t,0.,1.)),dick.w);vK=smoothstep(-.10,0.,t)*(1.-smoothstep(.0,.16,t));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:RAUSCH+`uniform float zeit,hell;varying vec3 vN,vV;varying vec2 l;varying float vK;void main(){float r=1.-abs(dot(normalize(vN),normalize(vV))),n=nn(vec2(l.x*16.-zeit*.9,l.y*31.+gl_FragCoord.y*.0)),rand=smoothstep(.42,.86,r);
   vec3 c=vec3(.012,.005,.030)+vec3(.050,.018,.130)*(1.-r)*n+(vec3(.42,.16,1.10)*rand*(.55+.75*n)+vec3(.75,.55,1.2)*smoothstep(.80,.97,r)*.55+vec3(.40,.15,1.)*vK*.40)*hell;float a=mix(.97,.80,smoothstep(.75,1.,l.x));gl_FragColor=vec4(c*a,a);}`}));
 rippen.name='Schattenrippen';rippen.frustumCulled=false;rippen.renderOrder=6;rippen.visible=false;rippen.userData.ohneSchatten82=true;g.add(rippen);
 const R=[];for(const m of [1,-1])RIPPE.forEach(([o,...gl],i)=>R.push({m,i,o:new T.Vector3(o[0]*m,o[1],o[2]),lang:gl.map(x=>x[3]),d:gl.map(x=>new T.Vector3(x[0]*m,x[1],x[2]).normalize()),w:gl.map(()=>new T.Vector3()),ph:zf()*6}));
 const H={lauf:0,stoss:0,auf:0,zu:0},ziel=new T.Vector3(),a=new T.Vector3(),b=new T.Vector3(),q=new T.Quaternion(),q1=new T.Quaternion(),e=new T.Vector3(),qu=new T.Vector3();let wuchs=0,brust=null,fig=null;
 /** haltung: {lauf,stoss,auf,zu} je 0..1 · gross: wie weit die Rippen gewachsen sind (0..1) */
 function rippenTick(dt,s,gross,haltung,schnell=6){
  wuchs+=(gross-wuchs)*(1-Math.exp(-dt*schnell));rippen.visible=wuchs>.02;if(!rippen.visible)return;if(fig!==s){fig=s;brust=s.knochen('spine_03');}
  for(const n in H){const z=haltung[n]||0;H[n]+=(z-H[n])*(1-Math.exp(-dt*(n==='stoss'&&z>H[n]?42:n==='stoss'?9:8)));}
  s.gruppe.getWorldQuaternion(q);brust.getWorldQuaternion(q1);q.slerp(q1,.5);const mass=s.gruppe.getWorldScale(e).x,h=Math.min(dt,.033)/2;
  R.forEach((r,ri)=>{a.copy(r.o).applyMatrix4(brust.matrixWorld);const ru=RIPPE[r.i];qu.set(.25*r.m,.2,1).applyQuaternion(q);
   for(let k=0;k<3;k++){const t=ru[k+1],A1=AUF[r.i][k],S=STOSS[r.i][k],C=ZU[r.i][k],atem=Math.sin(uhr*1.35+r.ph*.4+r.i*.7-k*.8)*(.035+.02*k),w0=Math.max(0,1-H.stoss-H.auf-H.zu);
    ziel.set((t[0]*w0+A1[0]*H.auf+S[0]*H.stoss+C[0]*H.zu)*r.m,t[1]*w0+A1[1]*H.auf+S[1]*H.stoss+C[1]*H.zu+atem*w0+.10*H.lauf*w0,t[2]*w0+A1[2]*H.auf+S[2]*H.stoss+C[2]*H.zu+atem*.6*w0-H.lauf*w0*(.30+.22*k)).applyQuaternion(q).normalize();
    // Jedes Glied ist träger als das davor: Der Stoß läuft vom Rücken bis in die Spitze
    const steif=(210-45*k)*(1+3.4*H.stoss),brems=(17-2*k)*(1+.9*H.stoss),d=r.d[k],v=r.w[k];if(d.dot(ziel)<-.85)d.addScaledVector(qu,.2);for(let j=0;j<2;j++){v.addScaledVector(b.subVectors(ziel,d),steif*h).multiplyScalar(Math.exp(-brems*h));d.addScaledVector(v,h).normalize();}if(H.stoss>.05)d.lerp(ziel,Math.min(1,H.stoss*dt*(34-7*k))).normalize();
    const wach=kl(wuchs*3.2-k*.95,0,1),L=r.lang[k]*mass*wach*(1+.42*H.stoss),D=.030*mass*(1-.08*r.i)*(.3+.7*wach),i=ri*3+k;b.copy(a).addScaledVector(d,L);
    const d0=D*[.30,.86,.62][k],d1=D*[.92,.56,.02][k];A[0].setXYZW(i,a.x,a.y,a.z,0);A[1].setXYZW(i,b.x,b.y,b.z,0);A[2].setXYZW(i,qu.x,qu.y,qu.z,0);A[3].setXYZW(i,d0,d1,k/3,ri/8);a.copy(b);if(k===2)(r.spitze??=new T.Vector3()).copy(b);}});
  for(const x of A)x.needsUpdate=true;
 }
 // ---- Zeichen: Sichelschein (0), Riss in der Luft (1), Risse im Boden (2). Ein Topf, eine Zeichnung ----
 const N=14,zGeo=new T.InstancedBufferGeometry();zGeo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));zGeo.setIndex([0,1,2,0,2,3]);zGeo.instanceCount=N;
 const zA=['m0','m1','m2','werte'].map(n=>{const x=new T.InstancedBufferAttribute(new Float32Array(N*4),4);x.setUsage(T.DynamicDrawUsage);zGeo.setAttribute(n,x);return x;});for(let i=0;i<N;i++)zA[3].setXYZW(i,-99,1,0,0);let platz=0,letzter=-99;
 const zeichen=new T.Mesh(zGeo,new T.ShaderMaterial({name:'Nachtschleier Zeichen',uniforms:{zeit},...mischung,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:`attribute vec4 m0,m1,m2,werte;uniform float zeit;varying vec2 q;varying vec3 w;void main(){float t=(zeit-werte.x)/werte.y;q=position.xy;w=vec3(t,werte.z,werte.w);
   if(t<0.||t>1.){gl_Position=vec4(2.,2.,2.,1.);return;}float g=werte.z<.5?1.+.16*t:1.;gl_Position=projectionMatrix*viewMatrix*vec4(vec3(m0.w,m1.w,m2.w)+(m0.xyz*q.x+m1.xyz*q.y)*g+m2.xyz*(werte.z<.5?t:0.),1.);}`,
  fragmentShader:RAUSCH+`varying vec2 q;varying vec3 w;void main(){float t=w.x;vec3 c=vec3(0.);float a=0.;
   if(w.y<.5){ // Mondsichel: außen eine helle Schneide, innen Schatten, der nachzieht
    float r=length(q);if(r>1.)discard;float wi=atan(q.x,q.y),kopf=mix(-2.0,2.05,1.-pow(1.-min(1.,t/.42),2.)),hinter=kopf-wi;if(hinter<0.)discard;float sp=cos(clamp(wi*.76,-1.57,1.57))*smoothstep(0.,.85,hinter)*(1.-.45*smoothstep(1.2,3.4,hinter)),innen=1.-.36*sp-.004,x=(r-innen)/(1.-innen);if(x<0.)discard;
    float n=nn(vec2(wi*3.+w.z*9.,r*7.-t*3.)),weg=smoothstep(.25,1.,t),zug=1.-smoothstep(.6,3.2,hinter+weg*2.2),schneide=smoothstep(.70,.95,x)*(1.-smoothstep(.965,1.,x))*smoothstep(0.,.22,hinter);
    float leib=pow(x,1.15)*smoothstep(.10+.6*weg,.50+.4*weg,n*.6+x*.5)*zug;a=leib*.80;c=mix(vec3(.035,.010,.090),vec3(.40,.15,1.05),smoothstep(.25,1.,x)*(.45+.55*n))*leib+vec3(.80,.58,1.25)*schneide*zug*(1.-weg)*1.25+vec3(.42,.16,1.)*exp(-hinter*hinter*30.)*x*(1.-weg)*.8;
   }else if(w.y<1.5){ // Riss: ein Spalt in der Luft, dahinter nur Nacht
    float auf=smoothstep(0.,.10,t)*(1.-smoothstep(.55,1.,t)),y=q.y,za=(nn(vec2(y*9.+w.z*50.,1.))-.5)*.22+(nn(vec2(y*23.+w.z*20.,4.))-.5)*.10,b=pow(max(0.,1.-y*y),.85)*.30*auf+.002,d=(abs(q.x-za*(.4+.6*(1.-abs(y))))-b)/.30;
    float n=nn(vec2(q.x*5.+w.z*7.,q.y*4.-t*6.)),kern=1.-smoothstep(-.10,.0,d),saum=exp(-pow(max(0.,d+.02)*9.,1.25))*step(-.12,d)*(.6+.8*n)*smoothstep(1.,.86,abs(y)),dunst=(1.-smoothstep(0.,1.5,d))*smoothstep(.40,.80,n)*(1.-y*y);
    a=max(kern*.96,dunst*.55*auf);c=vec3(.004,.0,.010)*kern+vec3(.055,.018,.13)*dunst*auf+(vec3(.52,.22,1.25)*saum+vec3(.9,.75,1.2)*saum*saum*saum*.6)*auf*step(.001,b);
   }else{ // Boden: acht schmale Risse, dort wo die Rippen einstechen
    float r=length(q);if(r>1.)discard;float wi=atan(q.x,q.y)/6.2832*8.+w.z,k=floor(wi),f=fract(wi)-.5,z=nh(vec2(k,w.z*7.+3.)),l0=.20+.10*z,l1=.62+.36*fract(z*7.3),raus=min(1.,t/.07),u=(r-l0)/(l1-l0);
    float kr=(nn(vec2(r*17.,k*3.))-.5)*.022,br=.036*pow(max(0.,1.-u),1.3)*smoothstep(0.,.16,u)*step(0.,u)*step(u,raus),d=abs(f*6.2832/8.*r+kr)-br,weg=1.-smoothstep(.45,1.,t),kern=(1.-smoothstep(-.008,.004,d))*step(.001,br),saum=exp(-max(0.,d)*60.)*step(.001,br);
    a=kern*.92*weg+saum*.10*weg;c=vec3(.006,.002,.014)*kern*weg+vec3(.48,.18,1.15)*saum*weg*(1.-t*.55)*(1.-kern*.75);}
   if(a+c.b<.004)discard;gl_FragColor=vec4(c,a);}`}));
 zeichen.name='Nachtschleier Zeichen';zeichen.frustumCulled=false;zeichen.renderOrder=8;zeichen.visible=false;zeichen.userData.ohneSchatten82=true;g.add(zeichen);
 const X=new T.Vector3(),Y=new T.Vector3(),F=new T.Vector3();
 function setze(art,ort,dauer){const i=platz++%N;zA[0].setXYZW(i,X.x,X.y,X.z,ort.x);zA[1].setXYZW(i,Y.x,Y.y,Y.z,ort.y);zA[2].setXYZW(i,F.x,F.y,F.z,ort.z);zA[3].setXYZW(i,uhr,dauer,art,zf());for(const x of zA)x.needsUpdate=true;letzter=Math.max(letzter,uhr+dauer);zeichen.visible=true;}
 /** Mondsichel vor der Figur: ry Blick, neig Neigung der Bahn (0 waagrecht, 90 senkrecht), seite 1 oder -1: Laufrichtung */
 function sichel(ort,ry,{neig=0,seite=1,gross=1.7,dauer=.34,weit=.55,kipp=0}={}){const n=neig*Math.PI/180;F.set(Math.sin(ry),0,Math.cos(ry));X.set(Math.cos(ry),0,-Math.sin(ry)).multiplyScalar(Math.cos(n)*seite);X.y=Math.sin(n);Y.copy(F);Y.y=kipp;Y.normalize().multiplyScalar(gross);X.multiplyScalar(gross);F.multiplyScalar(weit);setze(0,ort,dauer);}
 function riss(ort,ry,{gross=1,neig=18,dauer=.9}={}){const n=neig*Math.PI/180;a.set(Math.cos(ry),0,-Math.sin(ry));X.copy(a).multiplyScalar(Math.cos(n));X.y=Math.sin(n);Y.copy(a).multiplyScalar(-Math.sin(n));Y.y=Math.cos(n);X.multiplyScalar(gross*.60);Y.multiplyScalar(gross);F.set(0,0,0);setze(1,ort,dauer);}
 function boden(ort,gross=1.6,dauer=1.5){X.set(gross,0,0);Y.set(0,0,-gross);F.set(0,0,0);a.copy(ort);a.y+=.04;setze(2,a,dauer);}
 function tick(dt){uhr+=dt;zeit.value=uhr;zeichen.visible=uhr<=letzter;if(uhr>900&&uhr>letzter){uhr=0;letzter=-99;for(let i=0;i<N;i++)zA[3].setX(i,-99);zA[3].needsUpdate=true;}}
 function spitzen(fn){if(rippen.visible)for(const r of R)if(r.spitze)fn(r.spitze,r);}
 function ruhe(){letzter=-99;for(let i=0;i<N;i++)zA[3].setX(i,-99);zA[3].needsUpdate=true;zeichen.visible=rippen.visible=false;wuchs=0;fig=null;for(const n in H)H[n]=0;}
 return {g,rippen,rippenTick,sichel,riss,boden,tick,spitzen,ruhe,hell,H,get wuchs(){return wuchs;},probe(an){rippen.visible=zeichen.visible=an;if(!an)ruhe();}};
}
/** Verlauf des Rippenstoßes um den Zeitpunkt r (Sekunden im Clip): erst zurück, dann zu, kurz stehen, dann lösen */
export const rippenStoss=(t,r)=>({auf:ss(r-.22,r-.08,t)*(1-ss(r-.05,r,t)),stoss:ss(r-.045,r+.01,t)*(1-ss(r+.20,r+.42,t))});
