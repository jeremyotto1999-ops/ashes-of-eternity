// Der Zwergenschmied in den Gewölben (Entwurf, neue Lore): Figur, Bewegungen, Lavaschmiede.
// Figur: "Overlord" von DJMaesen (CC BY 4.0), zum Zwerg umgeformt, Bart und Schürze ergänzt.
// Eine Farbe gehört nur diesem Ort: Lavarot. Es kommt genau ein Punktlicht in die gemeinsame Liste, die Zahl der echten Lichter bleibt gleich.
const {sin:S,cos:C,PI}=Math,W=2*PI;
export const ZISCHT=2.05; // Sekunde in der Bewegung „Schmieden“
export const ORT={x:244.15,z:-4.75,ry:.95,amboss:[245.03,-4.12],esse:[246,-7.1]};

// Haltungen, siehe totenweg-bewegung.js
export const PLAN={
 schmied(T,rig){
  const fx=rig.l('foot_l').x+.05,fy=rig.l('foot_l').y,fz=rig.l('foot_l').z,nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);},kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
  const stiel=(H,n=[1,0,0])=>{H=nm(H);const d=H[0]*n[0]+H[1]*n[1]+H[2]*n[2];n=nm(n.map((x,i)=>x-H[i]*d));return {or:kr(n,H),nr:n,vr:[1]};};
  const steh={b:[0,-.03,0],bd:[4,0,0],r:[6,0,0],h:[2,0,0],hl:[.34,-.34,.16],hr:[-.36,-.32,.14],gl:[40],gr:[66],vl:[.4],ol:[0,-1,.25],...stiel([.05,-.35,.93]),el:[1,-.1,-.7],er:[-1,-.1,-.7],fl:[fx,fy,fz+.05],fr:[-fx,fy,fz-.03],fdl:[0,16,0],fdr:[0,-16,0],kl:[.3,0,1],kr:[-.3,0,1]};
  const zange={hl:[.12,-.22,.40],ol:[-.25,-.25,.94],nl:[-.9,-.4,0],vl:[1],gl:[64]};
  return {grund:{...steh},palm:[.828,-.345,-.4375],anhang:[{n:'bart',l:.36,steif:.35,d:[0,-1,.12],kraft:70,brems:5}],
   clips:{
    // Zwei Schläge, ein prüfender Blick
    Schmieden:{d:3.2,rund:true,daten:{schlag:[.62,1.52]},keys:[
     [0,{...zange,r:[12,-6,0],h:[14,0,0],hr:[-.30,.02,.30],...stiel([-.05,.75,.66])}],[.36,{b:[0,0,-.03],r:[-4,-16,0],h:[16,8,0],hr:[-.30,.34,.10],...stiel([-.05,.80,-.60]),er:[-1,.2,.1]}],
     [.62,{b:[0,-.06,.03],r:[20,6,0],h:[12,0,0],hr:[-.05,-.10,.44],...stiel([.05,-.12,1]),er:[-1,.1,-.3]}],[.76,{r:[17,3,0],hr:[-.08,-.03,.42],...stiel([.03,.14,1])}],
     [1.24,{b:[0,0,-.03],r:[-4,-16,0],h:[16,8,0],hr:[-.30,.34,.10],...stiel([-.05,.80,-.60]),er:[-1,.2,.1]}],[1.52,{b:[0,-.06,.03],r:[20,6,0],h:[12,0,0],hr:[-.05,-.10,.44],...stiel([.05,-.12,1]),er:[-1,.1,-.3]}],[1.68,{r:[17,3,0],hr:[-.08,-.03,.42],...stiel([.03,.14,1])}],
     [2.15,{b:[0,-.04,.02],r:[24,4,4],h:[22,-6,8],hr:[-.34,-.22,.20],...stiel([-.1,.2,.97])}],[2.75,{b:[0,-.03,.01],r:[20,-2,2],h:[18,4,4],hr:[-.34,-.16,.22],...stiel([-.1,.35,.92])}]]},
    // Hammer ruht, er hört zu
    Reden:{d:4.4,rund:true,plus:(t,z)=>{const a=t/4.4*W;z.b=[.012*S(a),-.03-.008*S(2*a),0];z.r=[4+2*S(2*a),2*S(a),-1.5*S(a)];z.h=[-8-2*S(2*a+1),3*S(a+.6),2*S(a)];z.hl=[.36,-.32,.12+.02*S(a)];return z;}},
    Nicken:{d:1.8,keys:[[0,{}],[.4,{h:[-14,0,-4],r:[2,-6,0],hr:[-.32,-.08,.30],...stiel([-.05,.55,.80])}],[.8,{h:[10,0,-2],r:[8,-4,0],hr:[-.34,-.16,.28],...stiel([-.05,.40,.90])}],[1.15,{h:[-6,0,0]}],[1.8,steh]]}
   }};
 }};

const RAUSCH=`float zH(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
float zN(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zH(i),zH(i+vec2(1,0)),f.x),mix(zH(i+vec2(0,1)),zH(i+vec2(1,1)),f.x),f.y);}
float zF(vec2 p){return zN(p)*.55+zN(p*2.1+7.)*.3+zN(p*4.3+3.)*.15;}
// Schollen: x = Abstand zum Rand der Scholle, y = Zufallszahl der Scholle
vec2 zR(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.,k=0.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=.12+.76*vec2(zH(i+g),zH(i+g+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;k=zH(i+g+5.7);}else if(d<b)b=d;}return vec2(b-a,k);}`;

// Alles Glühende ist ein einziges Netz. art: 0 Becken, 1 Lavafall, 2 erstarrte Zunge am Boden, 3 Werkstück, 4 Schein an der Wand
// Lava ab V. 0.9.48: dunkle Kruste in Schollen, Glut nur in den Rissen, am Fall frisch und heiß, nach vorn kühlt sie ab
function lavaNetz(T){
 const p=[],u=[],a=[],ix=[];const platte=(art,pkt,uv)=>{const o=p.length/3;for(let i=0;i<4;i++){p.push(...pkt[i]);u.push(...uv[i]);a.push(art);}ix.push(o,o+1,o+2,o,o+2,o+3);};
 const E=[[0,0],[1,0],[1,1],[0,1]];
 // Fläche aus vielen Punkten, ort(u,v) gibt die Lage an
 const feld=(art,nx,ny,ort)=>{const o=p.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){p.push(...ort(i/nx,j/ny));u.push(i/nx,j/ny);a.push(art);}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const q=o+j*(nx+1)+i;ix.push(q,q+1,q+nx+2,q,q+nx+2,q+nx+1);}};
 const wulst=x=>Math.sqrt(Math.max(0,1-(2*x-1)**2));
 platte(4,[[-3.4,.2,-1.02],[3.4,.2,-1.02],[3.4,3.6,-1.02],[-3.4,3.6,-1.02]],E);
 // Fall aus der Wand: gewölbter, zäher Strang, unten breiter
 feld(1,12,10,(x,y)=>{const b=.60-.16*y+.10*Math.pow(1-y,4);return [(x*2-1)*b+.035*Math.sin(y*5+x*2),.47+1.42*y,-.66+wulst(x)*(.15+.05*Math.sin(y*7+1))+.10*Math.pow(1-y,3)];});
 feld(0,14,10,(x,y)=>[(x*2-1)*1.03,.505+.022*Math.sin(x*9+y*4)*Math.sin(y*7),.63-1.20*y]);
 // Überlauf vorn, danach die Zunge auf dem Boden
 feld(1,8,12,(x,y)=>{const w=wulst(x),l=1-y,o=l<.38,k=o?l/.38:(l-.38)/.62;return [(x*2-1)*(.27+.05*Math.sin(y*6)+(o?0:.10*k*k*k))+.05*Math.sin(y*5),o?.535+.05*Math.sin(k*1.57)+w*.045:.55*(1-k)+.035,(o?.52+.33*k:.855+.09*Math.sin(k*1.57)+.10*k*k*k)+(o?0:w*.075)];});
 feld(2,30,20,(x,y)=>{const X=-1.75+3.5*x,Z=2.75-1.92*y,r=Math.hypot(X/1.62,(Z-1.05)/1.62);return [X,.022+.085*Math.pow(Math.max(0,1-r*r),.6)*(.72+.28*Math.sin(X*7+Z*3)*Math.sin(Z*6)),Z];});
 // Klinge auf dem Amboss, quer vor dem Schmied
 {const h=.575,cx=ORT.amboss[0]-246,cz=ORT.amboss[1]+7,w=.38,c=Math.cos(w),s=Math.sin(w),q=(x,y,z)=>[cx+x*c+z*s,y,cz-x*s+z*c];platte(3,[q(-.42,h,.05),q(.34,h,.05),q(.34,h,-.05),q(-.42,h,-.05)],E);platte(3,[q(-.42,h-.03,.05),q(.34,h-.03,.05),q(.34,h,.05),q(-.42,h,.05)],E);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('art',new T.Float32BufferAttribute(a,1));g.setIndex(ix);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,uniforms:{t:{value:0},schlag:{value:0},flacker:{value:1}},vertexShader:'attribute float art;varying vec2 vU;varying float vA;varying vec3 vP;void main(){vU=uv;vA=art;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float t,schlag,flacker;varying vec2 vU;varying float vA;varying vec3 vP;
${RAUSCH}
// Farbe nach Hitze: dunkelrot, lavarot, orange und nur im Kern gelb
vec3 glut(float h){return vec3(.42,.010,.0)*smoothstep(.02,.34,h)+vec3(.58,.070,.006)*smoothstep(.28,.66,h)+vec3(.0,.22,.020)*smoothstep(.62,.95,h)+vec3(.0,.34,.13)*smoothstep(.92,1.22,h);}
// q: Lage im Fluss, frisch: 1 heiß und dünn verkrustet, 0 fast erstarrt. Gibt Farbe zurück, w: Hitze
vec3 lava(vec2 q,float frisch,out float hitze){
 vec2 z=q+vec2(zN(q*1.6),zN(q*1.6+9.))*.55;float fein=zF(q*5.);
 vec2 R=zR(z),k=zR(z*2.7+4.);float atem=zN(q*.7+vec2(t*.10,-t*.07));
 float weit=mix(.020,.30,frisch*frisch)+.13*atem*(.35+frisch),d=R.x+(fein-.5)*.16;
 float riss=pow(1.-smoothstep(-.02,weit+.09,d),1.35);
 float haar=(1.-smoothstep(.0,.075,k.x+(fein-.5)*.06))*smoothstep(.40,.85,atem*.6+frisch*.55+R.y*.25);
 float schwel=exp(-max(d,0.)*(7.5-3.5*frisch))*.34;
 hitze=clamp(riss*(.62+.42*frisch+.22*atem)+haar*.42+schwel*(.5+frisch*.6),0.,1.2);
 // Relief: Schollen sind gewölbt, leicht gekippt und rau
 float h=smoothstep(.0,.34,d)*.085+R.y*.03+fein*.055+zN(q*11.)*.013;
 vec3 px=dFdx(vP),py=dFdy(vP),n=normalize(cross(px,py));if(n.y+n.z*.6<0.)n=-n;
 vec3 r1=cross(py,n),r2=cross(n,px);float det=dot(px,r1);vec3 gr=sign(det)*(dFdx(h)*r1+dFdy(h)*r2);n=normalize(max(abs(det),1e-7)*n-gr*1.25);
 float warm=max(0.,dot(n,normalize(vec3(.05,.55,-.83)))),kalt=max(0.,dot(n,normalize(vec3(-.35,.80,.48))));
 vec3 stein=vec3(.27,.215,.205)*(.30+.95*fein)*(.70+.6*R.y);
 vec3 c=stein*(vec3(1.55,.26,.10)*warm*flacker+vec3(.40,.42,.52)*kalt*kalt+vec3(1.3,.13,.03)*exp(-max(d,0.)*5.)*(.35+frisch));
 return mix(c,vec3(0.),smoothstep(.12,.5,hitze)*.8)+glut(hitze);}
void main(){vec3 c=vec3(0.);float a=1.,h=0.;
 if(vA<.5){float vor=clamp((vP.z+.57)/1.2,0.,1.),rand=1.-smoothstep(.72,1.02,abs(vP.x)+.12*zN(vP.xz*4.));vec2 q=vec2(vP.x*2.5*(1.+.18*vor),vP.z*2.6-t*.085);
  q.x+=.22*sin(vP.z*2.6+t*.05);c=lava(q,clamp(1.04-vor*.86,0.,1.)*(.55+.45*rand)+.05,h);c*=.45+.55*smoothstep(0.,.07,min(vU.x,1.-vU.x));}
 else if(vA<1.5){float unten=1.-vU.y,s=abs(vU.x*2.-1.);vec2 q=vec2((vU.x-.5)*3.0+.18*sin(vU.y*4.+t*.12),(vU.y+.22*(1.-s*s))*1.55+t*.16);q.x+=.35*(zN(vec2(vU.x*2.,vU.y*1.3+t*.16))-.5);
  c=lava(q,clamp(.92-.62*s*s-.12*unten,0.,1.),h);c*=.62+.38*sqrt(max(0.,1.-s*s));a=smoothstep(1.,.86,s+.34*zN(vec2(vU.x*2.,vP.y*4.+t*.35))*s);}
 else if(vA<2.5){float w=length(vec2(vP.x/1.62,(vP.z-1.05)/1.62)),n=zF(vP.xz*2.3+3.),r=w+(n-.5)*.62;vec2 q=vP.xz*2.15;q.y-=t*.012;
  c=lava(q,clamp(.72-1.05*r,0.,1.)*(.85+.15*sin(t*.35+vP.x*2.)),h);float weg=smoothstep(.62,.98,r);c*=1.-.55*weg;a=1.-smoothstep(.74,1.,r);a=max(a,h*(1.-smoothstep(.9,1.1,r)));}
 else if(vA<3.5){float k=1.-smoothstep(.55,1.,vU.x);c=glut(.35+.62*k+schlag*.35)+vec3(.05,.03,.03);a=1.;}
 else{vec2 q=(vU-vec2(.5,.22))*vec2(1.5,1.25);float d=length(q);c=vec3(.62,.055,.010);a=(1.-smoothstep(.0,.62,d))*.46*flacker*(.92+.16*(zN(vec2(vU.x*4.,vU.y*3.-t*1.1))-.5));}
 if(a<.01)discard;gl_FragColor=vec4(c,a);}`});
 const o=new T.Mesh(g,m);o.name='Lavaschmiede';o.renderOrder=2;o.castShadow=o.receiveShadow=false;return o;
}
// Funken: ein Zeichenaufruf, die Bahn steht im Shader. art 0 Amboss (nur nach dem Schlag), 1 Glut steigt aus dem Becken, 2 Spritzer der Lava
function funkenNetz(T){
 const N=74,p=new Float32Array(N*3),s=new Float32Array(N*2);let sa=5;const z=()=>(sa=(sa*16807)%2147483647)/2147483647;
 for(let i=0;i<N;i++){const art=i<34?0:i<62?1:2;if(art===0){const w=z()*6.283,h=.5+z()*1.5;p.set([Math.cos(w)*(.5+z()),h,Math.sin(w)*(.5+z())],i*3);}else p.set([(z()-.5)*1.9,z(),(z()-.5)*1.05],i*3);s.set([z(),art],i*2);}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);g.setAttribute('ort',new T.InstancedBufferAttribute(p,3));g.setAttribute('s',new T.InstancedBufferAttribute(s,2));g.instanceCount=N;
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{u:{value:9},t:{value:0},becken:{value:new T.Vector3(246-ORT.amboss[0]+.02,-.06,-7-ORT.amboss[1])}},
  vertexShader:`attribute vec3 ort;attribute vec2 s;uniform float u,t;uniform vec3 becken;varying float vA;varying vec2 q;
  vec3 weg(float x,float l){if(s.y<.5){vec3 q=ort*x*1.9;q.y=max(-.62,ort.y*x*1.7-3.6*x*x);return q;}
   if(s.y<1.5){float y=x*(.55+.65*s.x)*l;return becken+vec3(ort.x*(1.-.25*x)+.16*sin(y*3.+s.x*40.)*x,y,ort.z*.9+x*.35+.12*cos(y*2.6+s.x*31.)*x);}
   return becken+vec3(ort.x*.8+(s.x-.5)*x*1.3,(1.9+1.1*ort.y)*x-3.4*x*x,ort.z*.8+x*(.35+.5*ort.y));}
  void main(){q=position.xy;float l=s.y<.5?1.:s.y<1.5?2.2+1.6*ort.y:3.1+3.*ort.y,x,v;
   if(s.y<.5){x=u;float e=u/(.45+.45*s.x);vA=e<1.&&u>=0.?1.-e*e:0.;v=.05;}
   else{float r=fract(t/l+s.x*7.3);if(s.y<1.5){x=r;vA=smoothstep(0.,.08,r)*(1.-r)*(.65+.35*sin(t*9.+s.x*50.));v=.02;}else{x=r*l;float e=x/.95;vA=e<1.?1.-e*e*e:0.;v=.035;}}
   vec4 A=modelViewMatrix*vec4(weg(x,l),1.),B=modelViewMatrix*vec4(weg(x-v,l),1.);vec2 d=A.xy-B.xy;float L=length(d);d=L>1e-4?d/L:vec2(0.,1.);
   float b=(s.y>1.5?.022:.014)*(.6+.6*s.x),g=max(b*1.6,L*(s.y<.5?.75:.55));A.xy+=(d*position.y*g+vec2(-d.y,d.x)*position.x*b)*step(.01,vA);gl_Position=projectionMatrix*A;}`,
  fragmentShader:'varying float vA;varying vec2 q;void main(){float d=(1.-abs(q.x))*(1.-smoothstep(.35,1.,abs(q.y)));if(vA<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.10,.012),vec3(1.,.50,.14),vA*vA)*d*vA*1.5,1.);}'});
 const o=new T.Mesh(g,m);o.name='Schmiedefunken';o.frustumCulled=false;o.castShadow=false;o.renderOrder=3;o.userData.ohneSchatten82=true;return o;
}

export function zwergenschmied(T,Q){
 // Q: scene, laden, klon, boden, held, klang(art,ort), licht(farbe,staerke,weite,x,y,z), stoff(szene)
 const g=new T.Group();g.name='Zwergenschmied';const y=Q.boden(ORT.x,ORT.z);let F=null,mixer=null,akt={},jetzt='',uhr=0,lauf=null,redet=0,letzter=0,gier=0,licht=null,lava=null,funken=null,kopf=null,blick=0,schlag=0,zuck=0,runde=0;
 const D=new T.Quaternion(),E=new T.Euler();
 async function bauen(){
  const {rigLesen,bewegungen}=await import('./totenweg-bewegung.js');const a=await Q.laden('assets/figuren/zwergenschmied.glb');F=a.scene;const rig=rigLesen(T,F);let zeit=performance.now();
  const l=await bewegungen(T,rig,PLAN.schmied(T,rig),()=>performance.now()-zeit<3?undefined:new Promise(r=>setTimeout(()=>{zeit=performance.now();r();},0)));
  Q.stoff?.(F);F.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=false;for(const m of [].concat(o.material)){m.emissiveIntensity=1.5;}}});
  mixer=new T.AnimationMixer(F);for(const c of l){akt[c.name]=mixer.clipAction(c);akt[c.name].userData=c.userData;}
  F.scale.setScalar(1.27);F.position.set(ORT.x,y,ORT.z);F.rotation.y=ORT.ry;kopf=F.getObjectByName('Head');
  lava=lavaNetz(T);lava.position.set(246,y,-7);funken=funkenNetz(T);funken.position.set(ORT.amboss[0]-.02,y+.60,ORT.amboss[1]);
  g.add(F,lava,funken);Q.scene.add(g);licht=Q.licht(0xff2a08,21,9.5,245.9,y+1.55,-4.7);spiele('Schmieden',0);mixer.update(0);
 }
 function spiele(n,w=.3){if(jetzt===n)return;const a=akt[n],v=akt[jetzt];a.reset().play();if(v){v.fadeOut(w);a.fadeIn(w);}jetzt=n;}
 const s={ORT,gruppe:g,vorab:()=>lauf??=bauen().catch(e=>{lauf=null;throw e;}),get bereit(){return !!mixer;},get figuren(){return F&&g.visible?[F]:[];},
  nahe:q=>!!mixer&&g.visible&&Math.hypot(q.x-245.2,q.z+3.4)<2.6&&Math.abs(q.y-y)<1.2,
  schutz:q=>!!mixer&&Math.hypot(q.x-245.2,q.z+3.6)<2.7&&Math.abs(q.y-y)<1.2,
  rede(sek=5){redet=sek;},nicke(){if(!mixer)return;akt.Nicken.reset().setLoop(T.LoopOnce,1).play();redet=Math.max(redet,2.4);},
  tick(dt,q){
   if(!mixer)return;const d=Math.hypot(q.x-ORT.x,q.z-ORT.z);g.visible=q.x>200&&q.x<290;if(!g.visible)return;uhr+=dt;lava.material.uniforms.t.value=uhr;schlag*=Math.exp(-dt*6);lava.material.uniforms.schlag.value=schlag;funken.material.uniforms.u.value+=dt;funken.material.uniforms.t.value=uhr;
   // Flackern: langsames Atmen der Lava und unruhiges Zucken, Licht und Wandschein gehen gemeinsam
   zuck+=((Math.random()-.5)*.34-zuck)*(1-Math.exp(-dt*14));const fl=1+.09*S(uhr*1.3)+.07*S(uhr*3.7+1.4*S(uhr*.9))+.05*S(uhr*11.3)+zuck;lava.material.uniforms.flacker.value=fl;if(licht)licht.intensity=21*fl+schlag*10;if(d>24)return;
   redet=Math.max(0,redet-dt);spiele(redet>0||d<2.1?'Reden':'Schmieden',.35);
   const a=akt.Schmieden,vor=a.time;mixer.update(dt);if(jetzt==='Schmieden')for(const t of a.userData.schlag)if(vor<t&&a.time>=t){schlag=1;funken.material.uniforms.u.value=0;if(d<17)Q.klang('schlag',funken.position,Math.max(.12,1-d/17));}
   // Jede dritte Runde zischt es, während er sich prüfend über das Eisen beugt
   if(jetzt==='Schmieden'&&vor<ZISCHT&&a.time>=ZISCHT&&++runde%3===0&&d<17)Q.klang('zischen',funken.position,Math.max(.12,1-d/17));
   // Kopf folgt dem Helden, der Körper bleibt am Amboss
   const soll=d<6&&jetzt==='Reden'?Math.max(-.9,Math.min(.9,Math.atan2(q.x-ORT.x,q.z-ORT.z)-ORT.ry)):0;blick+=(soll-blick)*(1-Math.exp(-dt*4));if(kopf&&Math.abs(blick)>.01)kopf.quaternion.premultiply(D.setFromEuler(E.set(0,blick*.8,0)));
  },
  probe(an,q){if(!mixer)return;g.visible=true;if(an){g.userData.o=g.position.clone();g.position.set(q.x-ORT.x,q.y-y,q.z-ORT.z);funken.material.uniforms.u.value=.1;}else{g.position.copy(g.userData.o||g.position.set(0,0,0));funken.material.uniforms.u.value=9;}}
 };
 return s;
}
