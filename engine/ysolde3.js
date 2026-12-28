import {YZEIT} from './ysolde-stoff.js';
// Ysolde, dritte Gestalt (Entwurf): Nach dem scheinbaren Sieg steigt sie aus ihrer eigenen Asche, mit vollem Lebensbalken.
// Eigenes Modell (assets/gegner/ysolde3.glb), eigene Bewegungen (ysolde-plan.js), eigene Angriffe, eigene Musik.
// Kürzer und wilder als die zweite Gestalt. Alles, was trifft, steht vorher als Zeichen am Boden.
import {ORTE} from './asche-plan.js';
const {sin,cos,hypot,min,max,atan2,random,PI,floor,abs}=Math,[OX,OZ,OR]=ORTE.ysolde;
export const YSOLDE3_ART={ysolde3:{name:'Ysolde, die nicht loslässt',hp:2700,h:6.2,v:2.7,vz:2.0,steht:22,asche:0}};
export const YSOLDE3_ANGRIFF={ysolde3:{
 Attack:{r:4.9,w:1.35,s:50,l:.6,bis:5.2,k:.45,rat:'Glocke im Bogen · unter ihr durch oder weit zurück!'},
 Rasen:{r:4.7,w:1.3,s:44,s2:44,l:.8,bis:5.4,k:1.0,rat:'Hin, zurück, im Kreis · dreimal ausweichen!'},
 Schlag:{r:0,w:0,s:66,l:0,ab:0,bis:6.6,k:.6,rat:'Glocke von oben · zur Seite!',fern:true},
 Schwingen:{r:0,w:0,s:40,l:0,ab:3.4,bis:15,k:.6,rat:'Brennende Federn · zwischen die Bahnen!',fern:true},
 Regen:{r:0,w:0,s:36,l:0,ab:0,bis:16,k:.5,rat:'Federn fallen · in Bewegung bleiben!',fern:true},
 Laeuten:{r:0,w:0,s:42,l:0,ab:0,bis:16,k:.7,rat:'Der Kreis zieht sich zu · durch die Welle ausweichen!',fern:true},
 Einschlag:{r:0,w:0,s:78,l:0,k:.5,rat:'Sie ist über dir · weg vom Schatten!',fern:true},
}};
export const YSOLDE3_ORT=['ysolde3',OX+3.4,OZ,{ry:-PI/2,ruf:true}];
export function ysolde3(T,K){
 const {api,setze,klang,dauer,trifft,beginne,kreis,ring,platz,ablauf,treffe,glatt,schritt}=K,V=T.Vector3,X=YSOLDE3_ANGRIFF.ysolde3,held=()=>api.held().position,bod=(x,z)=>api.boden(x,z),uhrU={value:0},wandU={value:0},rissU={value:0};
 const FN=26,ZU=OR-.9;let g=null,uhr=0,wer=null,federn=null,brand=null,wand=null,risse=null,feuer=0,rissZiel=0,nach=null,innen=[],heissT=0;const fl=[...Array(FN)].map(()=>({t:-1})),hilf=new T.Object3D(),im=(q,r)=>hypot(q.x-OX,q.z-OZ)<r;
 const RAU=`float zu(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ra(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zu(i),zu(i+vec2(1,0)),f.x),mix(zu(i+vec2(0,1)),zu(i+vec2(1,1)),f.x),f.y);}float fb(vec2 p){return ra(p)*.55+ra(p*2.1+3.7)*.29+ra(p*4.3+9.1)*.16;}`;
 function bauen(gruppe){g=gruppe;
  // Brennfedern (ab V. 0.9.57 neu): gewölbte Schwungfedern aus verkohltem Horn mit einzelnen Ästen und Rissen darin.
  // Im Kiel und an den Bruchkanten sitzt Glut, am Ende verbrennen sie von außen nach innen. Kiel zeigt nach +z. Ein Zeichenaufruf
  const f=new T.BufferGeometry();{const NX=6,NY=15,p=[],u=[],x=[];for(let j=0;j<=NY;j++)for(let i=0;i<=NX;i++){const s=j/NY,q=i/NX*2-1,v=s<.16?0:Math.pow((s-.16)/.84,.42)*Math.pow(max(0,1-Math.pow((s-.16)/.84,3.2)),.62),br=(.018+.215*v)*(q<0?.72:1.12);
     p.push(q*br+.10*s*s,-.55*Math.pow(abs(q)*br,1.25)+.20*Math.pow(s-.35,2)+(q===0?.012:0),.92-1.84*s-abs(q)*v*.13);u.push(q,s);}
    for(let j=0;j<NY;j++)for(let i=0;i<NX;i++){const k=j*(NX+1)+i,l=k+NX+1;x.push(k,l,k+1,k+1,l,l+1);}f.setAttribute('position',new T.Float32BufferAttribute(p,3));f.setAttribute('uv',new T.Float32BufferAttribute(u,2));f.setIndex(x);f.computeVertexNormals();}
  brand=new T.InstancedBufferAttribute(new Float32Array(FN*2),2);brand.setUsage(T.DynamicDrawUsage);for(let i=0;i<FN;i++)brand.setXY(i,0,i*.37+.1);f.setAttribute('brand',brand);
  federn=new T.InstancedMesh(f,new T.ShaderMaterial({uniforms:{zeit:uhrU},side:T.DoubleSide,name:'Brennfeder',
   vertexShader:`attribute vec2 brand;varying vec2 u,br;varying vec3 nn,ss;void main(){u=uv;br=brand;mat4 m=modelViewMatrix*instanceMatrix;vec4 q=m*vec4(position,1.);nn=normalize(mat3(m)*normal);ss=-q.xyz;gl_Position=projectionMatrix*q;}`,
   fragmentShader:`uniform float zeit;varying vec2 u,br;varying vec3 nn,ss;${RAU}
   void main(){float x=abs(u.x),s=u.y,sd=br.y*17.,fahne=smoothstep(.13,.19,s),ast=s*46.+x*8.5*(u.x<0.?.8:1.)+sd,nr=floor(ast/3.4),z=zu(vec2(nr,u.x<0.?3.:8.)+sd),n=fb(vec2(u.x*3.,s*11.)+sd),ein=fb(vec2(u.x*1.7+4.,s*5.)+sd*1.3);
    // Lücken zwischen den Ästen, ausgefranster Rand, Brand von außen
    float spalt=abs(fract(ast/3.4)-.5)*2.,tief=mix(1.05,.34,step(.52,z)*fahne)-.10*z,lang=1.-.30*zu(vec2(nr*1.7,sd+u.x*0.))*fahne;
    float rest=min(lang-x+.10*(n-.5),max(tief-x,(.90-spalt)*.55));rest=mix(1.,rest,fahne);float bd=1.18-br.x*1.55+(ein-.5)*.75-x*.38+(1.-fahne)*.30;rest=min(rest,bd);if(rest<0.)discard;
    vec3 N=normalize(nn)*(gl_FrontFacing?1.:-1.),S=normalize(ss);float faser=.5+.5*sin(ast*6.283),ld=max(0.,dot(N,normalize(vec3(-.35,.85,.35)))),rand=pow(1.-abs(dot(N,S)),2.6);
    vec3 c=mix(vec3(.018,.015,.015),vec3(.095,.078,.070),n*.7+faser*.3)*(.35+1.15*ld)+vec3(.16,.17,.20)*rand*.55*(.5+.5*faser);
    float kiel=1.-smoothstep(.05,.13,x),p=.75+.25*sin(zeit*7.+s*9.+sd);c=mix(c,vec3(.13,.105,.085)*(.4+ld),kiel*.8);
    float glut=exp(-max(0.,rest)*15.)*fahne*(.30+.85*smoothstep(.35,.75,ein))+kiel*smoothstep(.30,.75,fb(vec2(s*9.-zeit*.5,sd)))*.55*(1.-s*.6)+smoothstep(.60,.80,n)*smoothstep(.55,.95,faser)*.17*fahne;
    glut=(glut+br.x*.55*(1.-smoothstep(0.,.35,bd)))*p;glut=min(glut,.95);c+=vec3(1.,.19+.15*glut,.02+.03*glut)*glut;gl_FragColor=vec4(c,1.);
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}),FN);federn.frustumCulled=false;hilf.scale.setScalar(0);hilf.updateMatrix();for(let i=0;i<FN;i++)federn.setMatrixAt(i,hilf.matrix);
  // Feuerwand am Rand der Arena
  const wg=new T.CylinderGeometry(1,1,1,72,1,true);wg.translate(0,.5,0);{const p=wg.attributes.position;for(let i=0;i<p.count;i++){const oben=p.getY(i)>.5,x=OX+p.getX(i)*OR,z=OZ+p.getZ(i)*OR;p.setXYZ(i,x*1+p.getX(i)*(oben?.5:0),oben?1:0,z+p.getZ(i)*(oben?.5:0));}const b=new Float32Array(p.count);for(let i=0;i<p.count;i++)b[i]=0;wg.setAttribute('grund',new T.BufferAttribute(b,1));}
  wand=new T.Mesh(wg,new T.ShaderMaterial({uniforms:{zeit:uhrU,an:wandU},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,name:'Feuerwand',
   vertexShader:'attribute float grund;uniform float an;varying vec2 u;void main(){u=vec2(uv.x*82.,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(position.x,grund-.15+position.y*2.7*an,position.z,1.);}',
   fragmentShader:`uniform float zeit,an;varying vec2 u;${RAU}// Zungen in verschiedener Höhe, dunkle Lücken, heißer Kern nur unten, Rauch und Funken darüber
   void main(){float y=u.y,hoch=.20+.95*smoothstep(.25,.75,fb(vec2(u.x*.16,zeit*.13))),x=u.x+(fb(vec2(u.x*.7,y*1.6-zeit*1.1))-.5)*1.9*y;
    float n=fb(vec2(x*1.05,y*1.5-zeit*1.45)),m=fb(vec2(x*3.1+4.,y*2.9-zeit*2.7)),h=y/hoch,d=n*.95+m*.50-.30-h*.62;
    float a=smoothstep(.0,.30,d),b=smoothstep(.22,.55,d),k=smoothstep(.42,.72,d)*(1.-smoothstep(.0,.5,h)),aus=1.-smoothstep(.75,1.,y);
    vec3 c=vec3(.20,.018,.004)*a+vec3(.62,.135,.018)*b+vec3(.55,.36,.12)*k;
    vec2 z=vec2(u.x*3.2+sin(y*9.+zeit)*.3,y*5.-zeit*1.9),i=floor(z);float w=zu(i);vec2 o=fract(z)-.5-vec2(w-.5,zu(i+5.)-.5)*.6;c+=vec3(1.,.42,.10)*smoothstep(.085,.02,length(o*vec2(1.,.55)))*step(.86,w)*(1.-y);
    float rauch=smoothstep(-.42,.08,d)*.55*(1.-y);gl_FragColor=vec4(c*aus,max(rauch,a*.5)*aus)*an;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`}));wand.frustumCulled=false;
  // Glühende Risse im Boden, die von ihr ausgehen
  const N=13,M=44,p=[],u=[],ix=[];for(let j=0;j<=N;j++)for(let i=0;i<=M;i++){const r=OR*.97*j/N,w=i/M*2*PI;p.push(OX+sin(w)*r,0,OZ+cos(w)*r);u.push(sin(w)*r,cos(w)*r);}for(let j=0;j<N;j++)for(let i=0;i<M;i++){const a=j*(M+1)+i,b=a+M+1;ix.push(a,b,a+1,a+1,b,b+1);}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.Float32BufferAttribute(p,3));rg.setAttribute('uv',new T.Float32BufferAttribute(u,2));rg.setIndex(ix);
  risse=new T.Mesh(rg,new T.ShaderMaterial({uniforms:{zeit:uhrU,an:rissU,mitte:{value:new T.Vector2()}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-5,name:'Glutrisse',
   vertexShader:'varying vec2 u;void main(){u=uv;vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;vec4 v=projectionMatrix*(m+vec4(0.,0.,.35,0.));gl_Position.z=v.z/v.w*gl_Position.w;}',
   fragmentShader:`uniform float zeit,an;uniform vec2 mitte;varying vec2 u;${RAU}vec2 zz(vec2 p){return vec2(zu(p),zu(p+17.3));}float zelle(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<2;y++)for(int x=-1;x<2;x++){vec2 o=vec2(float(x),float(y)),d=o+zz(i+o)-f;float l=dot(d,d);if(l<a){b=a;a=l;}else b=min(b,l);}return sqrt(b)-sqrt(a);}
   void main(){float d=length(u-mitte),weit=an*${(OR*1.35).toFixed(1)},v=smoothstep(weit,weit-3.2,d);if(v<.01)discard;vec2 q=u+.55*vec2(fb(u*.9),fb(u*.9+7.));float r=zelle(q*.42),r2=zelle(q*1.15+3.),n=fb(u*.5+2.);float l=smoothstep(.085,.0,r)*smoothstep(.28,.55,n+.12)+smoothstep(.06,.0,r2)*.45*smoothstep(.5,.7,n);float hof=smoothstep(.42,.0,r)*.13*smoothstep(.3,.6,n);float p=.72+.28*sin(zeit*1.9-d*.8+n*5.);vec3 c=vec3(1.,.40,.09)*l*p+vec3(.75,.13,.02)*hof*p;gl_FragColor=vec4(c*v*min(1.,an*2.)*(1.-smoothstep(${(OR*.7).toFixed(1)},${(OR*.96).toFixed(1)},length(u))*.7)*.8,1.);}`}));risse.frustumCulled=false;
  for(const o of [federn,wand,risse]){o.visible=false;o.userData.ohneSchatten82=true;o.renderOrder=o===risse?1:o===wand?6:0;g.add(o);}}
 let gelegt=false;function legen(){if(gelegt)return;gelegt=true;let p=risse.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,bod(p.getX(i),p.getZ(i))+.10);p.needsUpdate=true;p=wand.geometry.attributes.grund;const o=wand.geometry.attributes.position;for(let i=0;i<p.count;i++)p.setX(i,bod(o.getX(i),o.getZ(i)));p.needsUpdate=true;}
 function leer(){if(!g)return;feuer=rissZiel=0;wandU.value=rissU.value=0;nach=null;innen=[];wer=null;for(const f of fl)f.t=-1;for(const o of [federn,wand,risse])o.visible=false;}
 function probe(an,o){for(const m of [federn,wand,risse])m.visible=an;if(an){wandU.value=rissU.value=.01;}else leer();}
 const ruhig=()=>!nach&&!(wer&&wer.life>0&&wer.n82?.gerufen);

 // ---------- Federn ----------
 function feder(o){const f=fl.find(f=>f.t<0)||fl[0];Object.assign(f,{t:0,warte:0,fest:0},o);return f;}
 function federTick(dt){let da=false;fl.forEach((f,i)=>{if(f.t<0){hilf.scale.setScalar(0);}else{da=true;f.t+=dt;const t=f.t-f.warte;hilf.scale.setScalar(t<0?0:f.gr||1);
    if(f.art==='bahn'){const l=min(f.L,t*f.v),x=f.x+sin(f.w)*l,z=f.z+cos(f.w)*l;hilf.position.set(x,bod(x,z)+.9-.55*l/f.L,z);hilf.rotation.set(0,f.w,t*13+i,'YXZ');const k=l/f.L;brand.setX(i,.10+.75*k*k);if(t>0&&random()<dt*7)api.gluehen?.(x,z,1);if(l>=f.L)f.t=-1;}
    else{const u=min(1,t/f.fall);const y=bod(f.x,f.z)+.45+(1-u)*11;hilf.position.set(f.x+(1-u)*f.sx,y,f.z+(1-u)*f.sz);hilf.rotation.set(PI/2-.25*f.sx*.3,f.w,0,'YXZ');brand.setX(i,u<1?.05:min(1.35,.12+Math.pow((t-f.fall)/1.7,1.6)*1.2));if(t>f.fall+1.75)f.t=-1;}}
   hilf.updateMatrix();federn.setMatrixAt(i,hilf.matrix);});federn.visible=da;if(da)federn.instanceMatrix.needsUpdate=brand.needsUpdate=true;}
 // Eine Feder fällt in ihr Zeichen
 function faellt(x,z,s,T0,r=1.25){if(api.versperrt(x,z))return;feder({art:'fall',x,z,w:random()*6.3,sx:random()*2-1,sz:-1-random(),fall:.42,warte:max(0,T0-.42),gr:1.25});kreis(x,z,r,T0,()=>{treffe(x,z,r,s);api.wirbel?.(x,bod(x,z),z,4,.6);api.gluehen?.(x,z,3);if(random()<.5)api.klang2('ysolde3_feder',.22,x,z);},['glut','geluebde']);}

 function tick(dt,q){uhr+=dt;uhrU.value=YZEIT.value=uhr%600;if(!g)return;federTick(dt);
  wandU.value+=((feuer?1:0)-wandU.value)*min(1,dt*(feuer?1.4:2.2));rissU.value+=max(-dt*.35,min(dt*.30,rissZiel-rissU.value));if(wandU.value>.01||rissU.value>.01)legen();wand.visible=wandU.value>.02;risse.visible=rissU.value>.02;
  // Wer in die Wand läuft, wird zurückgeworfen
  heissT-=dt;if(feuer&&wandU.value>.6){const d=hypot(q.x-OX,q.z-OZ);if(d>ZU&&d<OR+3){api.stoss({x:OX+(q.x-OX)*2,z:OZ+(q.z-OZ)*2},min(.8,d-ZU+.2));if(heissT<=0&&api.treffbar()){heissT=.8;api.schaden(14,new V(OX+(q.x-OX)*1.3,q.y,OZ+(q.z-OZ)*1.3));api.gluehen?.(q.x,q.z,8);}}}
  // Wellen, die vom Rand zu ihr laufen
  for(const w of innen){w.warte-=dt;if(w.warte>0)continue;if(!w.wo){if(!(wer?.life>0)){w.aus=true;continue;}w.wo=api.warnung?.woge(w.x,w.z,{r0:w.R,r1:.9,dauer:w.T,hoch:1.15,art:'glut',farbe:'geluebde',kraft:1})||{r:w.R};w.t=0;}w.t+=dt;const u=min(1,w.t/w.T),r=w.R+(.9-w.R)*(1-(1-u)*(1-u)),d=hypot(q.x-w.x,q.z-w.z);if(!w.hat&&w.vor!==undefined&&d<w.vor+.25&&d>r-.35&&d<r+.75&&api.treffbar()){w.hat=true;api.schaden(w.s,new V(q.x+(q.x-w.x),q.y,q.z+(q.z-w.z)));}w.vor=r;if(u>=1){w.aus=true;api.gluehen?.(w.x,w.z,5);}}innen=innen.filter(w=>!w.aus);
  if(nach)nachher(dt,q);
  const e=wer;if(e?.life>0&&e.g.visible&&e.n82?.gerufen&&random()<dt*9){const a=e.g.position,w=random()*6.3,r=1+random()*2.2;api.gluehen?.(a.x+sin(w)*r,a.z+cos(w)*r,1);}
 }

 // ---------- Der scheinbare Sieg ----------
 // Stille, dann läutet die Glocke von allein. Sie kommt erst, wenn der Held im Kreis steht
 function beginnen(P0){rissZiel=0;nach={t:0,k:0,P:P0.clone()};legen();risse.material.uniforms.mitte.value.set(P0.x-OX,P0.z-OZ);}
 function nachher(dt,q){const n=nach,P0=n.P,e=api.gegner().find(o=>o.art82==='ysolde3');if(!e||e.life<=0){nach=null;return;}
  n.t+=dt;const k=(i,t,f)=>{if(n.k===i&&n.t>t){n.k++;f();}};
  k(0,.2,()=>api.stille?.());k(1,1.7,()=>{api.wirbel?.(P0.x,P0.y,P0.z,12,1.2);api.klang2('ysolde_seil',.5,P0.x,P0.z);});k(2,4.4,()=>api.untertitel?.('Dann … darf ich auch schlafen.'));k(3,7.2,()=>{api.untertitel?.('');api.titel?.('STILLE','Der Regen hört niemanden mehr');api.stille?.();});
  if(n.k===4&&n.t>11.4&&!im(q,OR-1.6)){n.t=11.4;return;}
  k(4,11.4,()=>{api.stille?.();api.klang2('ysolde3_laeuten',.55,P0.x,P0.z);api.beben(.12);rissZiel=.30;K.B?.stuerzen(2);api.blick?.(new V(P0.x,P0.y+.6,P0.z),7.5,.62);});
  k(5,13.1,()=>{api.klang2('ysolde3_laeuten',.8,P0.x,P0.z);api.beben(.25);rissZiel=.6;K.B?.stuerzen(3);api.gluehen?.(P0.x,P0.z,14);api.untertitel?.('Einer ist noch wach.');});
  k(6,14.6,()=>{api.klang2('ysolde3_laeuten',1,P0.x,P0.z);api.beben(.4);rissZiel=1;feuer=1;K.B?.stuerzen(9);K.B?.feuer(1);api.wirbel?.(P0.x,P0.y,P0.z,24,2);api.gluehen?.(P0.x,P0.z,22);api.einschlag?.(P0.x,P0.y,P0.z,3.4);const z=K.zu(e);z.gerufen=true;z.P=P0;api.kampf?.('ysolde3',true,true);});
  if(n.k>6)nach=null;}

 // ---------- Kampf ----------
 function wecken(e,z){wer=e;const a=e.g.position,P=z.P||a;a.set(P.x,bod(P.x,P.z),P.z);e.g.rotation.y=atan2(held().x-a.x,held().z-a.z);setze(z,'kino','Auftritt');z.fest=true;z.leben=e.hp;e.life=1;}
 function ruhe(e,z){if(e.n82?.gerufen&&e.life>0)K.B?.leer();api.kampf?.('ysolde3',false);if(z?.gerufen||z?.z!=='lauer'){feuer=0;rissZiel=0;innen=[];}if(wer===e)wer=null;e.life>0&&(e.life=e.hp);}
 const zeichen=(e,o)=>api.warnung?.neu({an:e.g,...o});
 function vor(e,z,dt,busy,d){const a=e.g.position,q=held();if(!z.gerufen){e.g.visible=false;return busy;}wer=e;
  if(z.z==='kino'){z.fest=true;api.dreh(e.g,q.x,q.z,dt*.6);const v=glatt((z.t-4.5)/1.7);e.life=max(1,Math.round(e.hp*v));
   if(!z.k){z.k=1;api.klang2('ysolde3_aufstieg',.85,a.x,a.z);api.blick?.(new V(a.x,a.y+2.4,a.z),7.2,.66);}
   if(z.t<3.4&&random()<dt*16){const w=random()*6.3,r=.8+random()*1.8;api.wirbel?.(a.x+sin(w)*r,a.y,a.z+cos(w)*r,3,1);api.gluehen?.(a.x+sin(w)*r,a.z+cos(w)*r,3);}
   if(z.k<2&&z.t>1.0){z.k=2;api.beben(.3);}
   if(z.k<3&&z.t>2.4){z.k=3;api.untertitel?.('Ich habe es ihnen VERSPROCHEN.');api.beben(.2);}
   if(z.k<4&&z.t>4.22){z.k=4;api.klang2('ysolde3_schrei',1,a.x,a.z);api.beben(.9);api.einschlag?.(a.x,a.y,a.z,5.5);api.welle(a,0xff7a2a,8);ring(a.x,a.z,0,12.5,13,{life:0},['glut','geluebde']);api.wirbel?.(a.x,a.y,a.z,30,2.4);api.gluehen?.(a.x,a.z,30);for(let i=0;i<14;i++){const w=i/14*2*PI;feder({art:'bahn',x:a.x,z:a.z,w,L:10+random()*2,v:15,gr:1.3,warte:random()*.15});}api.kampf?.('ysolde3',true);if(hypot(q.x-a.x,q.z-a.z)<5)api.stoss(a,2.6);}
   if(z.k<5&&z.t>4.9){z.k=5;api.untertitel?.('');api.titel?.('YSOLDE','Die nicht loslässt');}
   if(z.t>dauer(e,'Auftritt')-.05){e.life=e.hp;z.fest=false;z.kalt=.35;z.hx=OX;z.hz=OZ;z.sturz=5;z.regen=12;z.laeuten3=8;z.rasen=3;z.folge=0;setze(z,'gang','Idle');}return true;}
  for(const k of ['sturz','regen','laeuten3','rasen'])if(z[k]>0)z[k]-=dt;
  const wut=e.life<e.hp*.4;if(wut&&!z.wut){z.wut=true;z.eil=1.13;api.untertitel?.('Niemand. Geht. Allein.');api.klang2('ysolde3_schrei',.7,a.x,a.z);api.beben(.4);rissZiel=1;}
  // Sturzflug: hoch, über dem Helden kreisen, fallen
  if(z.z==='sprung'){z.fest=true;if(z.t>dauer(e,'Aufflug')-.05){setze(z,'weg','Aufflug');z.t=0;z.sx=a.x;z.sz=a.z;z.ziel=zeichen(e,{an:null,x:q.x,z:q.z,r:3.5,wie:['rauch','geluebde'],kraft:1});}return true;}
  if(z.z==='weg'){z.fest=true;e.g.visible=false;const T1=1.25,T2=T1+.72;if(z.t<T1){const k=min(1,dt*(z.t<.2?9:3.6));z.sx+=(q.x-z.sx)*k;z.sz+=(q.z-z.sz)*k;const l=hypot(z.sx-OX,z.sz-OZ),R=OR-3.2;if(l>R){z.sx=OX+(z.sx-OX)*R/l;z.sz=OZ+(z.sz-OZ)*R/l;}}
   else if(!z.zu){z.zu=true;api.klang2('ysolde3_sturz',.9,z.sx,z.sz);}
   if(z.ziel){z.ziel.x=z.sx;z.ziel.z=z.sz;z.ziel.v=min(.98,z.t/(T2+.34));}e.strike760={hint:X.Einschlag.rat};
   if(z.t>=T2){a.set(z.sx,bod(z.sx,z.sz),z.sz);e.g.rotation.y=atan2(q.x-a.x,q.z-a.z);e.g.visible=true;setze(z,'fall','Einschlag');z.tat3=false;z.zu=false;}return true;}
  if(z.z==='fall'){const s=.34;z.fest=z.t<s;if(z.ziel)z.ziel.v=min(1,.9+z.t);e.wind=z.t<s;e.recover541=z.t>s;
   if(!z.tat3&&z.t>=s){z.tat3=true;if(z.ziel){api.warnung?.weg(z.ziel,true);z.ziel=null;}treffe(a.x,a.z,3.5,X.Einschlag.s,a);api.klang2('ysolde3_laeuten',1,a.x,a.z);api.klang2('ysolde3_wucht',.9,a.x,a.z);api.beben(.8);api.einschlag?.(a.x,a.y,a.z,4.6);api.wirbel?.(a.x,a.y,a.z,26,2);api.gluehen?.(a.x,a.z,20);ring(a.x,a.z,34,9.5,8.2,e,['glut','geluebde']);}
   if(z.t>=dauer(e,'Einschlag')-.05){z.kalt=.4;setze(z,'gang','Idle');}return true;}
  if(z.z==='angriff'){const n=z.name,t=z.t;
   if(n==='Schlag'&&!z.vz&&t>.12){z.vz=true;z.zi=zeichen(e,{an:null,x:q.x,z:q.z,r:2.5,wie:['bruch','geluebde']});}
   if(n==='Schlag'&&z.zi){const S=1.34;if(t<S*.55){const w=atan2(q.x-a.x,q.z-a.z),l=max(2.4,min(4.4,hypot(q.x-a.x,q.z-a.z)));z.px=a.x+sin(w)*l;z.pz=a.z+cos(w)*l;api.dreh(e.g,q.x,q.z,dt*1.1);}z.zi.x=z.px;z.zi.z=z.pz;z.zi.v=min(1,t/S);}
   if(n==='Schwingen'&&!z.vz&&t>.42){z.vz=true;const w0=z.winkel=e.g.rotation.y=atan2(q.x-a.x,q.z-a.z);z.los=true;z.bahnen=[];const m=z.wut?9:7;for(let i=0;i<m;i++){const w=w0+(i-(m-1)/2)*.235;z.bahnen.push(w);K.bahn(a.x+sin(w)*1.3,a.z+cos(w)*1.3,w,12,.46,1.05/(z.eil||1)-.42+.16,()=>{const p=held(),x0=a.x+sin(w)*1.3,z0=a.z+cos(w)*1.3,dx=p.x-x0,dz=p.z-z0,l=dx*sin(w)+dz*cos(w);if(l>-.3&&l<12&&abs(dx*cos(w)-dz*sin(w))<.55&&api.treffbar())api.schaden(X.Schwingen.s,new V(x0,p.y,z0));},['stoss','geluebde']);}}
   if(n==='Rasen'){if(!z.v2&&t>.9){z.v2=zeichen(e,{r:X.Rasen.r,halb:X.Rasen.w,wie:['schnitt','geluebde']});}if(z.v2&&z.v2!==1)z.v2.v=min(1,(t-.6)/.95);if(z.v2&&z.v2!==1&&t>=1.55){api.warnung?.weg(z.v2,true);z.v2=1;}
    if(!z.v3&&t>1.62){z.v3=zeichen(e,{r:5.3,wie:['bruch','geluebde']});}if(z.v3&&z.v3!==1){z.v3.v=min(1,(t-1.5)/1.1);if(t>=2.6){api.warnung?.weg(z.v3,true);z.v3=1;klang(e,'hieb',.6,.85);api.klang2('ysolde3_schwung',.8,a.x,a.z);api.beben(.35);api.welle(a,0xff7a2a,5.4);api.wirbel?.(a.x,a.y,a.z,20,1.6);if(trifft(e,5.3,PI,X.Rasen.s+8))api.stoss(a,2);}}
    if(t>1.0&&t<1.6)api.dreh(e.g,q.x,q.z,dt*.9);}
  }else if(z.vz||z.v2||z.v3)raeumen(z);
  return undefined;}
 function raeumen(z){for(const k of ['zi','ziel','v2','v3'])if(z[k]&&z[k]!==1)api.warnung?.weg(z[k]);z.vz=z.v2=z.v3=z.zi=null;if(z.z!=='weg'&&z.z!=='fall')z.ziel=null;}
 function waehle(e,z,d){const geht=n=>d<X[n].bis&&d>=(X[n].ab||0);raeumen(z);z.folge=(z.folge||0)+1;const f=z.folge,w=z.wut;
  if(!(z.sturz>0)&&(d>4||f%2)){z.sturz=w?10:14;klang(e,'ruf',.6,1.1);setze(z,'sprung','Aufflug');api.wirbel?.(e.g.position.x,e.g.position.y,e.g.position.z,18,1.6);api.klang2('ysolde3_schwingen',.9,e.g.position.x,e.g.position.z);return null;}
  if(!(z.regen>0)){z.regen=w?13:17;return 'Regen';}
  if(!(z.laeuten3>0)){z.laeuten3=w?12:16;return 'Laeuten';}
  if(!(z.rasen>0)&&geht('Rasen')){z.rasen=w?7:11;return 'Rasen';}
  if(d>5.6)return geht('Schwingen')&&f%2?'Schwingen':geht('Schlag')?'Schlag':null;
  return f%3===0&&geht('Schwingen')?'Schwingen':f%2?'Attack':'Schlag';}
 function weg(e,z,d){const a=e.g.position,q=held();if(z.kalt>.25&&d<5){const F=platz(e,atan2(a.x-q.x,a.z-q.z)+.8,4.6);if(F)return [F[0],F[1],2.4,0];}return [q.x,q.z,d>7?4.0:2.8,3.4];}
 function schlag(e,z,zweiter){const a=e.g.position,n=z.name,v=z.a,w=zweiter?e.g.rotation.y:z.winkel;
  if(n==='Schwingen'){api.klang2('ysolde3_schwingen',.9,a.x,a.z);klang(e,'hieb',.45);api.beben(.16);for(const b of z.bahnen||[])for(let i=0;i<2;i++)feder({art:'bahn',x:a.x+sin(b)*1.3,z:a.z+cos(b)*1.3,w:b,L:11.5,v:26,warte:i*.07,gr:1.1});api.wirbel?.(a.x+sin(w)*2,a.y,a.z+cos(w)*2,16,1.6);return;}
  if(n==='Schlag'){setTimeout(()=>{if(e.life<=0||z.z!=='angriff')return;const x=z.px,y=z.pz;if(z.zi){api.warnung?.weg(z.zi,true);z.zi=null;}treffe(x,y,2.5,v.s,a);klang(e,'hieb',.5);api.klang2('ysolde3_wucht',.9,x,y);api.klang2('ysolde3_laeuten',.6,x,y);api.beben(.5);api.einschlag?.(x,bod(x,y),y,3);api.wirbel?.(x,bod(x,y),y,18,1.5);api.gluehen?.(x,y,12);const m=z.wut?7:5,w0=atan2(x-a.x,y-a.z);for(let i=0;i<m;i++){const b=w0+(i-(m-1)/2)*.62;for(const r of [3.6])faellt(x+sin(b)*r,y+cos(b)*r,30,.55+.05*i,1.15);}},140/(z.eil||1));return;}
  if(n==='Regen'){api.klang2('ysolde3_schwingen',.7,a.x,a.z);klang(e,'ruf',.4,1.2);const m=z.wut?4:3;for(let k=0;k<m;k++)setTimeout(()=>{if(e.life<=0||!K.drin()||z.z==='taumel')return;const p=held();faellt(p.x,p.z,v.s,.92,1.3);const w0=random()*6.3;for(let i=0;i<4;i++){const b=w0+i*1.571,r=2.5+random()*1.6;faellt(p.x+sin(b)*r,p.z+cos(b)*r,v.s,.92+.06*i,1.2);}},k*720);return;}
  if(n==='Laeuten'){api.klang2('ysolde3_laeuten',1,a.x,a.z);api.beben(.35);api.welle(a,0xffb060,3.4);const m=z.wut?4:3;for(let i=0;i<m;i++)innen.push({x:a.x,z:a.z,R:12.2,T:1.9,s:v.s,warte:.15+i*.78});for(let i=1;i<m;i++)setTimeout(()=>{if(e.life>0&&K.drin())api.klang2('ysolde3_laeuten',.7,a.x,a.z);},i*780);return;}
  klang(e,'hieb',.55,zweiter?1.1:1);api.klang2('ysolde3_schwung',.85,a.x,a.z);const traf=trifft(e,v.r,v.w,zweiter&&v.s2||v.s,w),sx=a.x+sin(w)*3.2,sz=a.z+cos(w)*3.2;api.wirbel?.(sx,bod(sx,sz),sz,16,1.4);api.gluehen?.(sx,sz,8);api.beben(.24);if(traf){api.stoss(a,1.8);api.klang2('ysolde3_wucht',.6,sx,sz);}}
 // Steckt die Glocke nach dem Sturz im Boden, trifft man sie härter
 function schutz(e,z){if(!z||z.fest||!z.gerufen)return 0;if(z.z==='fall')return 1.35;return 1;}
 // Das wahre Ende: Die Wand erlischt, sie legt die Flügel um sich, die Glocke schlägt ein letztes Mal
 function gefallen(P0){for(const f of fl)if(f.art==='fall')f.t=-1;innen=[];feuer=0;api.kampf?.('ysolde3',false);api.kinotod?.('ysolde3',P0);
  ablauf([[.1,()=>{api.stille?.();rissZiel=.55;}],[1.7,()=>{api.wirbel?.(P0.x,P0.y,P0.z,20,1.8);api.beben(.3);}],[3.1,()=>{api.klang2('ysolde3_laeuten',.6,P0.x,P0.z);rissZiel=.3;}],[4.8,()=>api.untertitel?.('Er war noch wach. Er hat … danke gesagt.')],[7.4,()=>{api.untertitel?.('');api.klang2('ysolde_chor',.45,P0.x,P0.z);}],[8.6,()=>{api.gluehen?.(P0.x,P0.z,30);api.wirbel?.(P0.x,P0.y,P0.z,26,2);rissZiel=0;api.klang2('ysolde3_laeuten',.35,P0.x,P0.z);}],[10.4,()=>{api.untertitel?.('Schlaft.');}],[12.4,()=>{api.untertitel?.('');api.sieg?.('ysolde',P0);}]]);}
 const stimmung=(r,f=0,x=0,z=0)=>{legen();if(r>rissU.value+.01)risse.material.uniforms.mitte.value.set(x,z);rissZiel=r;};
 return {stimmung,bauen,leer,probe,tick,beginnen,wecken,ruhe,vor,waehle,weg,schlag,schutz,gefallen,ruhig};
}
