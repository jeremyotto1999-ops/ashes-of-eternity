// Wetter der Aschefelder: Wolken, Regen in drei Tiefen, Aufschläge, Blitz mit Einschlag und Nachleuchten.
// U sind die gemeinsamen Werte aller Stoffe (Zeit, Blitz, Held). Nichts hier braucht ein Licht im Spiel.
import {boden,wasserTiefe,begehbar} from './asche-plan.js';
const {sin,cos,PI,min,max,hypot,floor,abs,exp,pow}=Math;
export const HIMMEL=`uniform sampler2D rausch82;uniform float zeit,blitz,glanz;uniform vec4 blitzOrt;
 float n82(vec2 p){return texture2D(rausch82,p*.03125).r;}
 // Ziehende Wolken in zwei Lagen, verschieden schnell. Bei Blitz leuchten sie um die Einschlagstelle auf
 vec3 himmel82(vec3 d,vec3 ort){float h=max(d.y,.02);vec2 p=d.xz/(h+.22)*3.2+ort.xz*.03;float a=n82(p*1.+zeit*vec2(.30,.07))*.55+n82(p*2.3+zeit*vec2(.52,.10)+7.)*.29+n82(p*5.1+zeit*vec2(.8,.2))*.16;
  float w=smoothstep(.26,.70,a);vec3 c=mix(vec3(.31,.335,.37),vec3(.020,.024,.032),w);c+=vec3(.10,.075,.05)*smoothstep(.35,.0,h)*(1.-w);
  vec2 e=normalize(blitzOrt.xz-ort.xz+vec2(1e-3));float nahe=pow(max(0.,dot(normalize(d.xz+vec2(1e-4)),e)),3.);
  c+=vec3(.62,.70,1.)*(blitz*(.35+1.9*nahe)*(.35+.9*w)+glanz*.35*nahe*w);return c;}`;
export function wetter(T,U,{rausch,wurzel,r,nah}){
 const viereck=()=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);return g;};
 const dazu=(g,mat,name,ordnung)=>{const m=new T.Mesh(g,mat);m.name=name;m.frustumCulled=false;m.renderOrder=ordnung;m.userData.ohneSchatten82=m.userData.eigen82=true;wurzel.add(m);return m;};
 const U2={rausch82:{value:rausch},zeit:U.zeit,blitz:U.blitz,glanz:U.glanz,blitzOrt:U.blitzOrt};
 // Himmel für tiefe Kameras (Bossauftritte): dieselben Wolken wie in den Pfützen
 const kuppel=dazu(new T.SphereGeometry(70,24,12),new T.ShaderMaterial({uniforms:{...U2,dunst:{value:new T.Color().setRGB(.10,.107,.120)}},side:T.BackSide,depthWrite:false,vertexShader:'varying vec3 d;void main(){d=position;vec4 p=projectionMatrix*viewMatrix*vec4(position+cameraPosition,1.);gl_Position=p.xyww;}',
  fragmentShader:HIMMEL+'varying vec3 d;uniform vec3 dunst;void main(){vec3 r=normalize(d);vec3 c=himmel82(vec3(r.x,max(r.y,.0)+.06,r.z),cameraPosition)*vec3(.62,.64,.68);c=c/(1.+blitz*max(c.b,.0)*1.5);c=mix(dunst*(1.+blitz*.5),c,smoothstep(-.02,.20,r.y));gl_FragColor=vec4(pow(c,vec3(.72)),1.);}'}),'Himmel',-5);
 // ---------- Regen: fern fein und dicht, in der Mitte klar, nah wenige große unscharfe ----------
 const N=2600,gR=viereck(),aR=new Float32Array(N*4),bR=new Float32Array(N*2);for(let i=0;i<N*4;i++)aR[i]=r();for(let i=0;i<N;i++){const t=i/N;bR[i*2]=t<.55?0:t<.955?1:2;bR[i*2+1]=pow(r(),2.2);}
 // Mischen, damit weniger Tropfen (Sparstufe) aus allen Tiefen fehlen
 for(let i=N-1;i>0;i--){const j=floor(r()*(i+1));for(const k of [0,1]){const q=bR[i*2+k];bR[i*2+k]=bR[j*2+k];bR[j*2+k]=q;}}
 gR.setAttribute('a',new T.InstancedBufferAttribute(aR,4));gR.setAttribute('b',new T.InstancedBufferAttribute(bR,2));gR.instanceCount=N;
 const regen=dazu(gR,new T.ShaderMaterial({uniforms:{zeit:U.zeit,blitz:U.blitz,feuer:U.feuer,feuerTon:U.feuerTon,stark:U.regen,pixel:{value:1/600}},transparent:true,depthWrite:false,side:T.DoubleSide,vertexShader:`attribute vec4 a;attribute vec2 b;uniform float zeit,pixel,stark;uniform vec4 feuer;varying float v,h,w;varying float warm;
  void main(){float L=b.x;vec3 G=L<.5?vec3(58.,18.,30.):L<1.5?vec3(30.,13.,20.):vec3(9.,7.,5.),m=cameraPosition+(L<.5?vec3(0.,-4.,-27.):L<1.5?vec3(0.,-3.2,-11.):vec3(0.,-1.6,-4.6));
   float boe=.5+.5*sin(zeit*.6+a.x*1.2)+.25*sin(zeit*1.7);vec3 wind=vec3(3.6+2.*boe+1.6*(a.w-.5),-17.-7.*a.w,1.2+.9*(a.z-.5));
   vec3 q=mod(a.xyz*G+wind*zeit-m+G*.5,G)-G*.5+m;vec3 z=normalize(wind),s=normalize(cross(z,q-cameraPosition));float d=distance(q,cameraPosition),l=(L<.5?.26:L<1.5?.16:.30)+(L<.5?.50:L<1.5?1.05:.7)*b.y*fract(a.w*7.7+a.x);
   float px=L<.5?.62:L<1.5?.72+.35*b.y:2.6;q+=z*position.y*l+s*position.x*px*pixel*d;h=position.y;w=L>1.5?1.:0.;
   v=(L<.5?.10+.26*b.y:L<1.5?.09+.50*b.y:.05+.05*b.y)*stark;v*=L<1.5?smoothstep(2.,6.,d):1.;v*=1.-smoothstep(34.,46.,d);vec3 f=q-feuer.xyz;warm=feuer.w*exp(-dot(f,f)*.10);gl_Position=projectionMatrix*viewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform float blitz;uniform vec3 feuerTon;varying float v,h,w,warm;void main(){float a=v*mix(h*(1.-h)*(1.-h)*6.,sin(h*3.1416),w);vec3 c=vec3(.60,.66,.74)*(1.+blitz*.55)+feuerTon*warm*2.2;gl_FragColor=vec4(c,min(.62,a*(1.+blitz*.55+warm*1.4)));}`}),'Regen',8);
 // Aufschläge: jeder sitzt wirklich auf dem Boden. Auf Wasser höher und heller, im Schlamm nur ein kurzer Spritzer
 const K=300,gS=viereck(),aS=new Float32Array(K*4),bS=new Float32Array(K*2),ende=new Float32Array(K);gS.setAttribute('a',new T.InstancedBufferAttribute(aS,4).setUsage(T.DynamicDrawUsage));gS.setAttribute('b',new T.InstancedBufferAttribute(bS,2).setUsage(T.DynamicDrawUsage));gS.instanceCount=K;
 const spritz=dazu(gS,new T.ShaderMaterial({uniforms:{zeit:U.zeit,blitz:U.blitz},transparent:true,depthWrite:false,vertexShader:`attribute vec4 a;attribute vec2 b;uniform float zeit;varying vec2 q;varying float t,k;
  void main(){t=clamp((zeit-a.w)/b.x,0.,1.);k=b.y;q=position.xy;vec4 mv=viewMatrix*vec4(a.xyz,1.);float g=mix(.045,.075,k);mv.xy+=vec2(position.x*g*(.5+t),position.y*g*1.9*(1.-(t-.45)*(t-.45)*3.));gl_Position=t>=1.||t<=0.?vec4(2.,2.,2.,1.):projectionMatrix*mv;}`,
  fragmentShader:`uniform float blitz;varying vec2 q;varying float t,k;void main(){float b=abs(q.x),s=smoothstep(.22,.0,abs(b-.25-.55*q.y))*(1.-q.y);s+=smoothstep(.2,0.,b)*(1.-q.y)*.6;gl_FragColor=vec4(vec3(.62,.68,.76)*(1.+blitz*.7),s*(1.-t)*mix(.20,.46,k));}`}),'Aufspritzer',7);
 // Regenböen und Dunst treiben in der Ferne über das Feld, nie vor dem Helden
 const F=12,gF=viereck(),aF=new Float32Array(F*4);for(let i=0;i<F*4;i++)aF[i]=r();gF.setAttribute('a',new T.InstancedBufferAttribute(aF,4));gF.instanceCount=F;
 const schleier=dazu(gF,new T.ShaderMaterial({uniforms:{zeit:U.zeit,blitz:U.blitz,rausch82:{value:rausch}},transparent:true,depthWrite:false,vertexShader:`attribute vec4 a;uniform float zeit;varying vec2 q;varying float v,z;
  void main(){vec3 G=vec3(64.,1.,22.),m=vec3(cameraPosition.x,0.,cameraPosition.z-33.),w=vec3(a.x*64.+zeit*(2.2+2.*a.w),.0,a.z*22.);w.xz=mod(w.xz-m.xz+G.xz*.5,G.xz)-G.xz*.5+m.xz;float rand=1.-abs(w.x-m.x)/32.;
   q=position.xy;z=a.y*40.+zeit*.25;v=smoothstep(0.,.3,rand)*(.16+.20*a.w);w+=vec3(position.x*10.,position.y*(4.+3.5*a.y)-.4,0.);gl_Position=projectionMatrix*viewMatrix*vec4(w,1.);}`,
  fragmentShader:`uniform sampler2D rausch82;uniform float blitz;varying vec2 q;varying float v,z;void main(){float n=texture2D(rausch82,vec2(q.x*.14+z*.03,q.y*.07-z*.01)+z).r*.65+texture2D(rausch82,vec2(q.x*.36-z*.05,q.y*.16)+z).r*.35;float a=v*smoothstep(.28,.75,n)*(1.-q.x*q.x)*sin(q.y*3.1416);gl_FragColor=vec4(vec3(.27,.285,.315)*(1.+blitz*1.3),a);}`}),'Regenschleier',5);

 // ---------- Blitz: verzweigt, wächst von oben, schlägt sichtbar ein und glüht nach ----------
 const BN=960,bA=new Float32Array(BN*4),bB=new Float32Array(BN*4),bC=new Float32Array(BN*3),gB=viereck();
 gB.setAttribute('von',new T.InstancedBufferAttribute(bA,4).setUsage(T.DynamicDrawUsage));gB.setAttribute('bis',new T.InstancedBufferAttribute(bB,4).setUsage(T.DynamicDrawUsage));gB.setAttribute('art',new T.InstancedBufferAttribute(bC,3).setUsage(T.DynamicDrawUsage));gB.instanceCount=0;
 // art: Beginn (Anteil), Helligkeit, Zufall. Beginn über 2: Funke, fliegt vom Einschlag weg
 const strahl=dazu(gB,new T.ShaderMaterial({uniforms:{alter:{value:9}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,vertexShader:`attribute vec4 von,bis;attribute vec3 art;uniform float alter;varying vec2 q;varying float k,e,f;
  void main(){vec3 a=von.xyz,b=bis.xyz;f=step(2.,art.x);float t=max(0.,alter-.055);
   if(f>.5){float u=t*(1.-.18*min(t,1.5));a=von.xyz+bis.xyz*u-vec3(0.,4.6*t*t,0.);b=a+(bis.xyz-vec3(0.,9.2*t,0.))*.030;a.y=max(a.y,von.y-.02);b.y=max(b.y,von.y);}
   vec3 z=b-a+vec3(1e-4),m=mix(a,b,position.y);vec3 s=normalize(cross(z,m-cameraPosition));float br=mix(von.w,f>.5?von.w*.4:bis.w,position.y);float d=distance(m,cameraPosition);
   m+=s*position.x*(br*7.+.014*d*.5*(1.-f))+normalize(z)*(position.y-.5)*br*1.2;q=position.xy;
   float da=f>.5?step(.055,alter):smoothstep(art.x-.02,art.x,alter/.055);float puls=alter<.055?.55:exp(-(alter-.055)*9.)+.75*exp(-pow((alter-.16)*30.,2.))+.5*exp(-pow((alter-.29)*26.,2.));
   k=da*puls*art.y*(1.-f);e=f>.5?da*art.y*max(0.,1.-t/(.35+.75*art.z)):da*exp(-max(0.,alter-.08)*(2.6+3.*(1.-art.y)))*art.y*(.7+.3*sin(art.z*40.+alter*30.));gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);}`,
  fragmentShader:`varying vec2 q;varying float k,e,f;void main(){float d=abs(q.x),kern=smoothstep(.20,.06,d),halo=pow(1.-d,3.2);vec3 c=vec3(1.,.985,.96)*kern*k*3.2+vec3(.42,.52,1.)*halo*k*.62+vec3(1.,.52,.26)*kern*e*(.55+f*2.)+mix(vec3(.42,.30,.62),vec3(1.,.40,.12),f)*halo*e*(.16+f*.5);gl_FragColor=vec4(c,1.);}`}),'Blitz',9);strahl.visible=false;
 // Einschlag: heller Fuß am Boden, danach Dampf und Rauch
 const gE=viereck(),aE=new Float32Array(9*4);for(let i=0;i<36;i++)aE[i]=r();gE.setAttribute('a',new T.InstancedBufferAttribute(aE,4));gE.instanceCount=9;
 const fuss=dazu(gE,new T.ShaderMaterial({uniforms:{alter:strahl.material.uniforms.alter,ort:U.blitzOrt,rausch82:{value:rausch}},transparent:true,depthWrite:false,premultipliedAlpha:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,vertexShader:`attribute vec4 a;uniform float alter;uniform vec4 ort;varying vec2 q;varying float t,h;
  void main(){float i=float(gl_InstanceID);h=i<.5?1.:0.;t=alter;q=position.xy*2.-vec2(0.,1.);vec4 mv=viewMatrix*vec4(ort.xyz,1.);if(h>.5)mv.xyz+=vec3(position.x*1.7,(position.y*2.-.62)*1.3,.4);else{float g=.35+t*(.55+.5*a.x);mv.xyz+=vec3((a.y-.5)*1.1+t*.6*a.z+position.x*g,.15+t*(.7+.9*a.w)+(position.y*2.-1.)*g,.3);}q.x=position.x;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D rausch82;varying vec2 q;varying float t,h;void main(){float d=length(q);if(h>.5){float p=t<.055?t/.055*.6:exp(-(t-.055)*8.)+.6*exp(-pow((t-.16)*28.,2.))+.35*exp(-pow((t-.29)*24.,2.));float g=exp(-d*d*9.)*1.5+exp(-d*d*3.)*.45;gl_FragColor=vec4((vec3(.80,.88,1.)*g*p+vec3(1.,.45,.15)*exp(-d*d*14.)*exp(-t*2.6)*.9)*(1.-smoothstep(.7,1.,d)),0.);}
   else{float n=texture2D(rausch82,q*.05+t*.04+h).r;float a=smoothstep(1.,.15,d+(n-.5)*.9)*smoothstep(.05,.3,t)*(1.-smoothstep(.9,2.6,t))*.20;gl_FragColor=vec4(vec3(.24,.25,.28)*a,a);}}`}),'Einschlag',9);fuss.visible=false;
 let bT=9,bStark=1,ferne=0,fT=9;
 function blitz(x,z,stark=1){
  const y0=boden(x,z),H=24;let n=0;const lege=(a,b,wa,wb,ta,hell)=>{if(n>=BN)return;bA.set([...a,wa],n*4);bB.set([...b,wb],n*4);bC.set([ta,hell,r()],n*3);n++;};
  const pfad=(a,b,tiefe,rau)=>{let P=[a,b];for(let k=0;k<tiefe;k++){const Q=[];for(let i=0;i<P.length-1;i++){const [p,q]=[P[i],P[i+1]],l=hypot(p[0]-q[0],p[1]-q[1],p[2]-q[2]);Q.push(p,[(p[0]+q[0])/2+nah(-1,1)*l*rau,(p[1]+q[1])/2+nah(-.4,.4)*l*rau,(p[2]+q[2])/2+nah(-1,1)*l*rau*.8]);}Q.push(b);P=Q;}return P;};
  const ast=(a,ri,l,w,t0,hell,gen)=>{const b=[a[0]+ri[0]*l,a[1]+ri[1]*l,a[2]+ri[2]*l],P=pfad(a,b,gen>1?3:4,.17),N=P.length-1;for(let i=0;i<N;i++){const f=i/N,g=(i+1)/N;lege(P[i],P[i+1],w*(1-.8*f),w*(1-.8*g),t0+f*l/H*.9,hell*(1-.55*f));if(gen<3&&i>1&&r()<(gen===1?.24:.16)){const v=r()<.5?-1:1;ast(P[i],[ri[0]*.6+v*nah(.35,.9),ri[1]*nah(.5,.9),ri[2]*.6+nah(-.5,.5)],l*(1-f)*nah(.35,.65)+.6,w*(1-.8*f)*.6,t0+f*l/H*.9,hell*.62,gen+1);}}};
  const oben=[x+nah(-6,6),y0+H,z+nah(-3,2)],P=pfad(oben,[x,y0-.05,z],6,.15),M=P.length-1;
  for(let i=0;i<M;i++){const f=i/M;lege(P[i],P[i+1],.060-.014*f,.060-.014*(f+1/M),f,1);}
  // Finger am Boden und Funken zuerst, damit sie nie fehlen
  for(let i=0;i<9;i++){const w=nah(0,6.283),l=nah(.7,2.6),Q=pfad([x,y0+.05,z],[x+cos(w)*l,boden(x+cos(w)*l,z+sin(w)*l)+.05,z+sin(w)*l],3,.2);for(let j=0;j<Q.length-1;j++){Q[j+1][1]=boden(Q[j+1][0],Q[j+1][2])+.05;lege(Q[j],Q[j+1],.020*(1-j/9),.012*(1-j/9),1,.8);}}
  for(let i=0;i<46;i++){const w=nah(0,6.283),v=nah(1.2,5.4);lege([x,y0+.08,z],[cos(w)*v,nah(1.6,6.4),sin(w)*v*.8],nah(.0035,.008),0,3,nah(.5,1));}
  for(let i=M-4;i>3;i--){const f=i/M;if(i<M-3&&r()<.27){const v=r()<.5?-1:1;ast(P[i],[v*nah(.45,1.05),-nah(.55,1),nah(-.5,.5)],nah(2.4,8)*(1-.55*f),.034,f,.72,1);}}
  gB.instanceCount=n;for(const k of ['von','bis','art'])gB.attributes[k].needsUpdate=true;bT=0;bStark=stark;U.blitzOrt.value.set(x,y0,z,1);strahl.visible=fuss.visible=true;return n;
 }
 const puls=t=>t<.03?t/.03*.4:t<.055?1:max(exp(-(t-.055)*11),.72*exp(-pow((t-.16)*28,2)),.45*exp(-pow((t-.29)*24,2)));
 // Wetterleuchten: weit weg, ohne Strahl, nur ein weiches Flackern in den Wolken
 const leuchten=(x,z)=>{fT=0;ferne=nah(.22,.42);U.blitzOrt.value.set(x,2,z,0);};
 const fern=t=>exp(-pow((t-.10)*14,2))*.7+exp(-pow((t-.27)*11,2))+.5*exp(-pow((t-.46)*9,2));
 // Regie: ein Blitz im Bild etwa alle 14 bis 30 Sekunden, dazwischen leuchtet es in der Ferne
 let warte=6,letzte=0,ruhig=0;
 function regie(dt,held,donner){if((warte-=dt)>0)return;if(ruhig>0){warte=3;return;}const imBild=letzte>=1&&r()<.62||letzte>2;
  if(imBild){for(let k=0;k<14;k++){const x=held.x+nah(-13,13),z=held.z-nah(9,24);if(abs(x-held.x)<3.2&&k<10)continue;blitz(x,z,nah(.8,1));donner?.(hypot(x-held.x,z-held.z),1,x,z);break;}letzte=0;warte=nah(9,17);}
  else{const w=nah(-1.2,1.2),d=nah(60,150);leuchten(held.x+sin(w)*d,held.z-cos(w)*d);donner?.(d*nah(2.5,8),.55*ferne/.4,held.x+sin(w)*d,held.z-cos(w)*d);letzte++;warte=nah(6,12);}}
 let sI=0;
 function tick(dt,held,steht){if(!steht){bT+=dt;fT+=dt;}
  strahl.material.uniforms.alter.value=bT;strahl.visible=bT<1.8;fuss.visible=bT<2.6;
  U.blitz.value=max(bT<1?puls(bT)*bStark:0,fT<.8?fern(fT)*ferne:0);U.glanz.value=bT<2?exp(-max(0,bT-.05)*2.4)*bStark:0;
  regen.material.uniforms.pixel.value=.89/(globalThis.innerHeight||600);
  // Aufschläge neu setzen, sobald einer vorbei ist
  let neu=false;const jetzt=U.zeit.value;for(let i=0;i<K;i++)if(jetzt>=ende[i]||ende[i]-jetzt>3){let x,z;x=held.x+nah(-13,13);z=held.z+nah(-15,7);const w=wasserTiefe(x,z)>0?1:0;const o=i*4;aS[o]=x;aS[o+1]=boden(x,z)+.01;aS[o+2]=z;aS[o+3]=jetzt+r()*.12;bS[i*2]=nah(.22,.40);bS[i*2+1]=w;ende[i]=aS[o+3]+bS[i*2]+r()*.1;neu=true;}
  if(neu)gS.attributes.a.needsUpdate=gS.attributes.b.needsUpdate=true;}
 return {tick,blitz,leuchten,regie,ruhe(t){ruhig=t;},sparen(k){gR.instanceCount=floor(N*k);gS.instanceCount=floor(K*k);schleier.visible=k>.5;},setzen(t){bT=t;},teile:{regen,spritz,schleier,kuppel,strahl}};
}
