// Die Schattenklinge der Seelenernte (V. 0.9.67): ein Blatt aus Schatten und violettem Licht, das über dem echten Sensenblatt steht und mit jeder Seele weiter reicht.
// Es hängt am Gelenk der Sense, eine einzige Zeichnung, kein Licht. weit = Länge gegen das echte Blatt, kraft = wie deutlich, wild = wie unruhig.
export const DREHPUNKT=.785;                       // Mitte des Sensenkopfs über der rechten Faust (m)
const MITTE=[[.045,1.120],[.17,1.198],[.34,1.235],[.58,1.200],[.80,1.075],[.97,.875],[1.07,.640],[1.105,.420]],BREIT=[.060,.112,.142,.140,.120,.090,.052,.0004],GRIFF=.20;
export function kurve(t){const n=MITTE.length-1,s=t*n,i=Math.min(n-1,Math.floor(s)),u=s-i,[a,b,c,d]=[-1,0,1,2].map(k=>MITTE[Math.min(n,Math.max(0,i+k))]),p=[0,1].map(j=>.5*(2*b[j]+(c[j]-a[j])*u+(2*a[j]-5*b[j]+4*c[j]-d[j])*u*u+(3*b[j]-a[j]-3*c[j]+d[j])*u*u*u));return {x:p[0],z:p[1]-GRIFF,b:BREIT[i]+(BREIT[i+1]-BREIT[i])*u};}
export function schattenKlinge(T){
 const N=44,M=8,ort=[],quer=[],tu=[],idx=[];
 for(let i=0;i<=N;i++){const t=i/N,k=kurve(t),a=kurve(Math.max(0,t-.01)),e=kurve(Math.min(1,t+.01)),dx=e.x-a.x,dz=e.z-a.z,l=Math.hypot(dx,dz)||1;
  for(let j=0;j<=M;j++){const u=j/M*2-1;ort.push(0,-k.x,k.z);quer.push(0,dz/l*(k.b+.012),dx/l*(k.b+.012));tu.push(t,u);if(i<N&&j<M){const q=i*(M+1)+j;idx.push(q,q+1,q+M+1,q+1,q+M+2,q+M+1);}}}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(ort,3));g.setAttribute('quer',new T.Float32BufferAttribute(quer,3));g.setAttribute('tu',new T.Float32BufferAttribute(tu,2));g.setIndex(idx);
 const u={zeit:{value:0},weit:{value:1},kraft:{value:0},wild:{value:0},hell:{value:new T.Vector3(.24,.13,.43)},dunkel:{value:new T.Vector3(.008,.004,.014)}};
 const m=new T.ShaderMaterial({uniforms:u,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
  vertexShader:`attribute vec3 quer;attribute vec2 tu;uniform float zeit,weit,wild;varying vec2 q;varying float vW;
  void main(){q=tu;vec3 p=vec3(0.,0.,${DREHPUNKT});float g=max(0.,weit-1.),w=tu.x*tu.x;p+=(position-p)*mix(1.,weit,smoothstep(0.,.34,tu.x));float f=sin(tu.x*9.-zeit*7.)*.5+sin(tu.x*21.-zeit*12.)*.25;
   p+=quer*(tu.y*(1.05+.50*g)-.06+f*(.10+.25*wild)*w);p.x+=sin(tu.x*6.-zeit*5.)*.05*wild*w*weit;vW=weit;gl_Position=projectionMatrix*modelViewMatrix*vec4(p,1.);}`,
  fragmentShader:`uniform float zeit,kraft,wild;uniform vec3 hell,dunkel;varying vec2 q;varying float vW;
  float h(vec2 p){vec3 a=fract(vec3(p.xyx)*.1031);a+=dot(a,a.yzx+33.33);return fract((a.x+a.y)*a.z);}
  float n(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h(i),h(i+vec2(1.,0.)),f.x),mix(h(i+vec2(0.,1.)),h(i+vec2(1.)),f.x),f.y);}
  void main(){float t=q.x,u=q.y,s=n(vec2(t*7.*vW-zeit*2.6,u*2.4))*.55+n(vec2(t*17.*vW-zeit*4.4,u*6.+3.))*.30+n(vec2(t*40.*vW-zeit*6.,u*13.))*.15;
   float innen=smoothstep(-1.,-.10+.7*(s-.5),u+(s-.5)*.9),aussen=1.-smoothstep(.80,1.,u+(s-.5)*.22),an=smoothstep(.0,.10,t),spitze=1.-smoothstep(.90,1.,t);
   float riss=smoothstep(.30,.52,s+.20*u+.10*(1.-t)),al=innen*aussen*an*riss*mix(1.,spitze,.6),saum=smoothstep(.70,.90,u+(s-.5)*.16)*aussen*smoothstep(.36,.60,s+.15);
   vec3 c=mix(dunkel,hell*.16,s*s*smoothstep(-.2,1.,u))+hell*saum*(.55+.6*s+.4*wild);
   float k=kraft*an;al=clamp(al*.88+saum*.25,0.,.94)*k;if(al<.004)discard;gl_FragColor=vec4(c*al,al*.92);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});m.name='Schattenklinge';
 const netz=new T.Mesh(g,m);netz.name='Schattenklinge';netz.frustumCulled=false;netz.renderOrder=6;netz.visible=false;
 const st={weit:1,kraft:0,wild:0};
 return {netz,u,st,ziel:{weit:1,kraft:0,wild:0,schnell:7},
  tick(dt){const z=this.ziel,f=1-Math.exp(-dt*z.schnell);u.zeit.value=(u.zeit.value+dt*(1+st.wild))%500;for(const n of ['weit','kraft','wild'])u[n].value=st[n]+=(z[n]-st[n])*f;netz.visible=st.kraft>.012;},
  sofort(){for(const n of ['weit','kraft','wild'])u[n].value=st[n]=this.ziel[n];netz.visible=st.kraft>.012;}};
}
