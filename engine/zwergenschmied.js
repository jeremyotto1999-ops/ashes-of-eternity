// Der Zwergenschmied in den Gewölben (Entwurf, neue Lore): Figur, Bewegungen, Lavaschmiede.
// Figur: "Overlord" von DJMaesen (CC BY 4.0), zum Zwerg umgeformt, Bart und Schürze ergänzt.
// Eine Farbe gehört nur diesem Ort: Lavarot. Es kommt genau ein Punktlicht in die gemeinsame Liste, die Zahl der echten Lichter bleibt gleich.
const {sin:S,cos:C,PI}=Math,W=2*PI;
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
float zR(vec2 p){vec2 i=floor(p),f=fract(p);float a=9.,b=9.;for(int y=-1;y<=1;y++)for(int x=-1;x<=1;x++){vec2 g=vec2(float(x),float(y)),o=vec2(zH(i+g),zH(i+g+17.3));float d=length(g+o-f);if(d<a){b=a;a=d;}else if(d<b)b=d;}return b-a;}`;

// Alles Glühende ist ein einziges Netz. art: 0 Becken, 1 Lavafall, 2 Risse im Boden, 3 Werkstück, 4 Schein an der Wand
function lavaNetz(T){
 const p=[],u=[],a=[],ix=[];const platte=(art,pkt,uv)=>{const o=p.length/3;for(let i=0;i<4;i++){p.push(...pkt[i]);u.push(...uv[i]);a.push(art);}ix.push(o,o+1,o+2,o,o+2,o+3);};
 const E=[[0,0],[1,0],[1,1],[0,1]];
 platte(4,[[-3.4,.2,-1.02],[3.4,.2,-1.02],[3.4,3.6,-1.02],[-3.4,3.6,-1.02]],E);
 platte(1,[[-.62,.40,-.42],[.62,.40,-.42],[.46,1.86,-.60],[-.46,1.86,-.60]],E);
 platte(0,[[-1.02,.50,.62],[1.02,.50,.62],[1.02,.50,-.56],[-1.02,.50,-.56]],E);
 platte(1,[[-.24,.02,.80],[.24,.02,.80],[.20,.51,.61],[-.20,.51,.61]],E.map(([x,y])=>[x*.4+.3,y*.4]));
 platte(2,[[-3.3,.028,4.1],[3.3,.028,4.1],[3.3,.028,.55],[-3.3,.028,.55]],E);
 // Klinge auf dem Amboss, quer vor dem Schmied
 {const h=.575,cx=ORT.amboss[0]-246,cz=ORT.amboss[1]+7,w=.38,c=Math.cos(w),s=Math.sin(w),q=(x,y,z)=>[cx+x*c+z*s,y,cz-x*s+z*c];platte(3,[q(-.42,h,.05),q(.34,h,.05),q(.34,h,-.05),q(-.42,h,-.05)],E);platte(3,[q(-.42,h-.03,.05),q(.34,h-.03,.05),q(.34,h,.05),q(-.42,h,.05)],E);}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('art',new T.Float32BufferAttribute(a,1));g.setIndex(ix);
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,uniforms:{t:{value:0},schlag:{value:0}},vertexShader:'attribute float art;varying vec2 vU;varying float vA;varying vec3 vP;void main(){vU=uv;vA=art;vP=position;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float t,schlag;varying vec2 vU;varying float vA;varying vec3 vP;
${RAUSCH}
vec3 glut(float h){return vec3(1.,.09,.012)*smoothstep(.08,.55,h)*.95+vec3(.35,.30,.05)*smoothstep(.55,.9,h)+vec3(.0,.34,.12)*smoothstep(.86,1.05,h);}
void main(){vec3 c=vec3(0.);float a=1.;
 if(vA<.5){vec2 q=vP.xz*2.6;float n=zF(q*.8+vec2(t*.06,t*.10)+zF(q+t*.05)*1.2),r=zR(q*1.05+vec2(0.,t*.05));float h=.40+.55*n+.45*(1.-smoothstep(.0,.16,r))-.30*smoothstep(.25,.6,r);c=glut(h)+vec3(.05,.006,.002);}
 else if(vA<1.5){vec2 q=vec2(vU.x*3.2,vU.y*1.5+t*.42);float n=zF(q*vec2(1.7,1.)+zN(q)*.7),rd=smoothstep(0.,.20,vU.x)*smoothstep(1.,.80,1.-0.*vU.x)*smoothstep(0.,.20,1.-vU.x);c=glut(.34+.78*n);a=smoothstep(.10,.55,rd+n*.35-.12);}
 else if(vA<2.5){vec2 q=vP.xz*vec2(1.15,1.3);float r=zR(q+zF(q*2.)*.35),w=length((vU-vec2(.5,.62))*vec2(1.,1.15));float nah=1.-smoothstep(.10,.50,w);float l=1.-smoothstep(.0,.030+.05*nah,r),s=1.-smoothstep(.0,.36,r);float puls=.75+.25*sin(t*1.3+vP.x*2.);c=glut(.35+.75*l*nah)*l*puls+vec3(.55,.05,.008)*s*.35*puls;a=nah*clamp(l+.42*s,0.,1.);}
 else if(vA<3.5){float k=1.-smoothstep(.55,1.,vU.x);c=glut(.35+.75*k+schlag*.35);a=1.;}
 else{vec2 q=(vU-vec2(.5,.22))*vec2(1.5,1.25);float d=length(q);c=vec3(.62,.055,.010);a=(1.-smoothstep(.0,.62,d))*(.46+.05*sin(t*5.1)+.04*sin(t*8.7));}
 if(a<.01)discard;gl_FragColor=vec4(c,a);}`});
 const o=new T.Mesh(g,m);o.name='Lavaschmiede';o.renderOrder=2;o.castShadow=o.receiveShadow=false;return o;
}
// Funken vom Amboss: ein Zeichenaufruf, die Bahn steht im Shader
function funkenNetz(T){
 const N=34,p=new Float32Array(N*3),s=new Float32Array(N);let sa=5;const z=()=>(sa=(sa*16807)%2147483647)/2147483647;for(let i=0;i<N;i++){const w=z()*6.283,h=.5+z()*1.5;p.set([Math.cos(w)*(.5+z()),h,Math.sin(w)*(.5+z())],i*3);s[i]=z();}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p,3));g.setAttribute('s',new T.BufferAttribute(s,1));
 const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{u:{value:9},gr:{value:400}},vertexShader:'attribute float s;uniform float u,gr;varying float vA;void main(){float t=u/(.45+.45*s);vA=t<1.&&u>=0.?1.-t*t:0.;vec3 q=position*u*1.9;q.y=max(-.62,position.y*u*1.7-3.6*u*u);vec4 v=modelViewMatrix*vec4(q,1.);gl_Position=projectionMatrix*v;gl_PointSize=vA*gr*(.018+.022*s)/max(.3,-v.z);}',
  fragmentShader:'varying float vA;void main(){float d=length(gl_PointCoord-.5);if(d>.5||vA<.01)discard;gl_FragColor=vec4(mix(vec3(1.,.16,.03),vec3(1.,.62,.22),vA)*(1.-d*1.6),vA);}'});
 const o=new T.Points(g,m);o.name='Schmiedefunken';o.frustumCulled=false;return o;
}

export function zwergenschmied(T,Q){
 // Q: scene, laden, klon, boden, held, klang(art,ort), licht(farbe,staerke,weite,x,y,z), stoff(szene)
 const g=new T.Group();g.name='Zwergenschmied';const y=Q.boden(ORT.x,ORT.z);let F=null,mixer=null,akt={},jetzt='',uhr=0,lauf=null,redet=0,letzter=0,gier=0,licht=null,lava=null,funken=null,kopf=null,blick=0,schlag=0;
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
   if(!mixer)return;const d=Math.hypot(q.x-ORT.x,q.z-ORT.z);g.visible=q.x>200&&q.x<290;if(!g.visible)return;uhr+=dt;lava.material.uniforms.t.value=uhr;schlag*=Math.exp(-dt*6);lava.material.uniforms.schlag.value=schlag;funken.material.uniforms.u.value+=dt;
   if(licht)licht.intensity=21+2*S(uhr*3.1)+2*S(uhr*7.7)+schlag*10;if(d>24)return;
   redet=Math.max(0,redet-dt);spiele(redet>0||d<2.1?'Reden':'Schmieden',.35);
   const a=akt.Schmieden,vor=a.time;mixer.update(dt);if(jetzt==='Schmieden')for(const t of a.userData.schlag)if(vor<t&&a.time>=t){schlag=1;funken.material.uniforms.u.value=0;if(d<17)Q.klang('schlag',funken.position,Math.max(.12,1-d/17));}
   // Kopf folgt dem Helden, der Körper bleibt am Amboss
   const soll=d<6&&jetzt==='Reden'?Math.max(-.9,Math.min(.9,Math.atan2(q.x-ORT.x,q.z-ORT.z)-ORT.ry)):0;blick+=(soll-blick)*(1-Math.exp(-dt*4));if(kopf&&Math.abs(blick)>.01)kopf.quaternion.premultiply(D.setFromEuler(E.set(0,blick*.8,0)));
  },
  probe(an,q){if(!mixer)return;g.visible=true;if(an){g.userData.o=g.position.clone();g.position.set(q.x-ORT.x,q.y-y,q.z-ORT.z);funken.material.uniforms.u.value=.1;}else{g.position.copy(g.userData.o||g.position.set(0,0,0));funken.material.uniforms.u.value=9;}}
 };
 return s;
}
