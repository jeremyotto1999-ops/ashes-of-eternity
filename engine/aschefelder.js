// Die Aschefelder (Gebiet 4, Entwurf): Boden, Trümmer, Stoffe, Wetter. Wird beim Betreten gebaut und beim Verlassen ganz abgebaut.
// Zeichenaufrufe: Alles Feste eines Feldes ist ein Netz (asche-bau.js), alle Tücher und Masken eines Feldes ein zweites.
import {WEGE,ORTE,TRICHTER,BRAND,BANNER,MASKEN,GRABEN,GRABEN_TIEF,messen,boden,begehbar,pfuetze,wasserTiefe,grabenStark,glatt,klemm,WEST,OST,NORD,SUED} from './asche-plan.js';
import {sammler,teileLaden,HOLZ,RINDE,EISEN,LEINEN,ERDE,STEIN,SEIL,GLATT} from './asche-bau.js';
import {wetter,HIMMEL} from './asche-wetter.js';
const {sin,cos,PI,min,max,hypot,floor,abs,exp,pow,atan2}=Math;
export {ORTE,messen,boden,begehbar};
const BN=BRAND.length;
export function aschefelder(T,Q){
 let s=90211;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296),nah=(a,b)=>a+(b-a)*r();
 const U={zeit:{value:0},held:{value:new T.Vector3()},blitz:{value:0},blitzOrt:{value:new T.Vector4(0,0,0,0)},glanz:{value:0},regen:{value:1},feuer:{value:new T.Vector4(0,-99,0,0)},feuerTon:{value:new T.Color(1,.42,.12)},
  brand:{value:BRAND.map(([x,z,R])=>new T.Vector4(x,boden(x,z)+.35,z,R>2.9?1:.62))},spiegel:{value:null},spiegelM:{value:new T.Matrix4()},spiegelAn:{value:0}};
 let wurzel=null,zellen=[],bilder=[],W=null,rausch=null,hindernisse=false,netzTuch=[],netzFest=[];
 const Y=boden,V3=(x,y,z)=>new T.Vector3(x,y,z);
 const M4=(x,y,z,rx=0,ry=0,rz=0,sx=1,sy=sx,sz=sx)=>new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromEuler(new T.Euler(rx,ry,rz,'YXZ')),new T.Vector3(sx,sy,sz));
 function rauschBild(){const N=256,F=32,d=new Uint8Array(N*N),h=(x,y)=>{const v=sin((x&31)*127.1+(y&31)*311.7)*43758.5453;return v-floor(v);};for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*F,v=y/N*F,i=floor(u),j=floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);d[y*N+x]=((h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b)*255;}
  const t=new T.DataTexture(d,N,N,T.RedFormat);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;return t;}
 // Schein der Restfeuer: im Punktschatten gerechnet, ohne echtes Licht
 const GLUT=`uniform vec4 brand[${BN}];uniform float zeit;vec3 glut82(vec3 o,vec3 n){float g=0.;for(int i=0;i<${BN};i++){vec3 d=brand[i].xyz-o;float l=dot(d,d);if(l<49.)g+=brand[i].w*(.35+.65*max(0.,dot(n,d)/sqrt(l+.01)))/(1.+l*.55)*(1.-l/49.)*(.82+.18*sin(zeit*(9.+float(i))+float(i)*4.)*sin(zeit*5.3+float(i)));}return vec3(1.,.36,.085)*g;}`;

 // ---------- Boden ----------
 function bodenStoff(b){
  const m=new T.MeshStandardMaterial({color:0xffffff,map:b.schlamm,normalMap:b.schlamm,roughness:.9,metalness:0});m.name='Ascheboden';
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{aschebild:{value:b.asche},rausch82:{value:rausch},zeit:U.zeit,blitz:U.blitz,glanz:U.glanz,blitzOrt:U.blitzOrt,brand:U.brand,spiegel:U.spiegel,spiegelM:U.spiegelM,spiegelAn:U.spiegelAn});
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 wert;varying vec4 vWert;varying vec3 vO,vGlut;'+GLUT).replace('#include <begin_vertex>','#include <begin_vertex>\nvWert=wert;vO=position;vGlut=glut82(position,normal);');
   q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
    varying vec4 vWert;varying vec3 vO,vGlut;uniform sampler2D aschebild,spiegel;uniform mat4 spiegelM;uniform float spiegelAn;float wasser82,nass82,asche82,spur82,hoch82;
    ${HIMMEL}
    // Einschlagende Tropfen: kleine, schnelle Ringe im Wasser. Ringe, die feiner als ein Bildpunkt wären, verblassen, sonst zerfallen sie in Quadrate (V. 0.9.74)
    vec2 ringe82(vec2 p){vec2 s=vec2(0.);float px=length(fwidth(p));for(int k=0;k<3;k++){vec2 q=p*(k==0?1.5:k==1?2.3:3.6)+float(k)*7.31,i=floor(q),f=fract(q)-.5;float h=fract(sin(dot(i,vec2(127.1,311.7)))*43758.5),u=zeit*(1.5+.7*h)+h*9.,t=fract(u),g=fract(sin(floor(u)*17.3+h*91.)*4375.5);vec2 d=f-(vec2(g,fract(g*57.))-.5)*.5;float l=length(d),r=t*.40,mass=k==0?1.5:k==1?2.3:3.6,a=sin((l-r)*34.)*exp(-pow((l-r)*10.,2.))*(1.-t)*(1.-t)*smoothstep(0.,.06,l)*step(.52,g)*smoothstep(.34,.12,px*mass*5.4);s+=d/max(l,.02)*a;}return s;}`)
   .replace('#include <map_fragment>',`vec2 uA=vO.xz*.34,uB=mat2(.62,-.785,.785,.62)*vO.xz*.21+vec2(.37,.11),uC=mat2(.8,.6,-.6,.8)*vO.xz*.24;
    float rau=n82(vO.xz*1.7)*.55+n82(vO.xz*5.3)*.45,grob=n82(mat2(.8,.6,-.6,.8)*vO.xz*.33+3.)*.5+n82(mat2(.6,-.8,.8,.6)*vO.xz*.95)*.32+n82(vO.xz*2.6+4.)*.18,fleck=n82(vO.xz*.17+11.)*.6+n82(vO.xz*.47)*.4;
    float mi=smoothstep(.36,.64,n82(vO.xz*.61+1.7));vec3 sA=texture2D(map,uA).xyz,sB=texture2D(map,uB).xyz,sC=texture2D(aschebild,uC).xyz;
    float hs=mix(sA.z,sB.z,mi);
    float weg82=1.-smoothstep(-.5,.7,vWert.x+(rau-.5)*2.);
    // Wasser füllt zuerst die Tritte und Furchen: Der Rand folgt dem Relief und läuft weich aus
    float pegel=vWert.y+(.52-hs)*.20+(rau-.5)*.06;{float wp=min(.10,length(fwidth(vO.xz))*3.);wasser82=smoothstep(-.02-wp,.075+wp,pegel);}nass82=smoothstep(-.34,.0,pegel);
    asche82=smoothstep(.47,.66,grob*.72+fleck*.32+.07*smoothstep(0.,4.,vWert.x)+(sC.z-.5)*.30)*(1.-.8*weg82)*(1.-nass82);
    vec3 schlamm=mix(vec3(.0105,.0080,.0064),vec3(.092,.066,.047),pow(clamp(hs*1.15-.12,0.,1.),1.5))*(.62+.62*fleck);
    // Lehm, Ruß und fahle Asche wechseln sich in großen Flecken ab
    schlamm=mix(schlamm,schlamm*vec3(1.30,.98,.74),smoothstep(.55,.8,fleck));schlamm*=mix(1.,.55,smoothstep(.42,.2,fleck));
    vec3 asche=mix(vec3(.012,.0115,.012),vec3(.050,.047,.046),smoothstep(.15,.9,sC.z))*(.55+.7*rau);
    vec3 schwarz=vec3(.0085,.0078,.0080)*(.6+rau+.9*smoothstep(.55,.9,sC.z));
    vec3 c82=mix(schlamm,asche,asche82*.88);hoch82=mix(hs,sC.z,asche82);float br=smoothstep(.22,.62,vWert.z+(rau-.5)*.55+(grob-.5)*.5);c82=mix(c82,schwarz,br*.94);
    {float qw=vWert.w+(n82(vO.xz*.30+5.)-.5)*1.0,sp=abs(abs(qw)-.62),spur=smoothstep(.34,.02,sp+(rau-.5)*.10)*weg82*(1.-wasser82)*smoothstep(.36,.60,n82(vO.xz*.30+21.));spur82=spur;c82*=1.-.45*spur;}
    c82*=mix(1.,.58,nass82);c82=mix(c82,vec3(.006,.0065,.0072),wasser82);
    // Wolkenschatten ziehen über das Feld
    c82*=.62+.70*smoothstep(.30,.68,n82(mat2(.8,.6,-.6,.8)*vO.xz*.10-zeit*vec2(.17,.04))*.7+n82(mat2(.6,.8,-.8,.6)*vO.xz*.23-zeit*vec2(.26,.06))*.3);
    diffuseColor.rgb*=c82*1.75/(1.+blitz*1.25);`)
   .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n reflectedLight.directSpecular*=mix(.30,.95,nass82)/(1.+blitz*2.6);')
   .replace('#include <normal_fragment_maps>',`vec2 nA=sA.xy*2.-1.,nB=mat2(.62,.785,-.785,.62)*(sB.xy*2.-1.),nC=mat2(.8,-.6,.6,.8)*(sC.xy*2.-1.),nn=mix(mix(nA,nB,mi)*1.35,nC*1.15,asche82);
    // Wagenspuren drücken sich in den Schlamm
    {vec2 dx=dFdx(vO.xz),dy=dFdy(vO.xz);float D=dx.x*dy.y-dx.y*dy.x;vec2 dq=vec2(dFdx(spur82),dFdy(spur82));if(abs(D)>1e-9){vec2 gr=vec2(dq.x*dy.y-dq.y*dx.y,dq.y*dx.x-dq.x*dy.x)/D;nn+=clamp(gr*.10,-.55,.55);}}
    nn*=1.-.35*nass82;
    {float fern=smoothstep(9.,24.,distance(vO,cameraPosition));vec2 rg=ringe82(vO.xz)*mix(.42,.05,fern)+(vec2(n82(vO.xz*3.6+zeit*vec2(1.6,.5)),n82(vO.xz*3.6+9.-zeit*vec2(.6,1.3)))-.5)*mix(.055,.010,fern);nn=mix(nn,rg,smoothstep(.15,.9,wasser82));}
    normal=normalize(tbn*vec3(nn,1.));`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(mix(.60,.96,asche82),.40,nass82);roughnessFactor=mix(roughnessFactor,.34,spur82*.8);roughnessFactor=mix(roughnessFactor,.10,wasser82);')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {vec3 wn=inverseTransformDirection(normal,viewMatrix),sicht=normalize(vO-cameraPosition),R=reflect(sicht,wn);R.y=max(abs(R.y),.22);float f=.03+.97*pow(1.-max(0.,dot(-sicht,wn)),4.);
     vec3 sp=himmel82(R,vO);sp=sp*sp*1.05+sp*.11;sp/=1.+blitz*2.2;
     // Der Blitz selbst spiegelt sich als helle Bahn, ebenso die Restfeuer
     vec2 zu=blitzOrt.xz-vO.xz;float t=dot(zu,R.xz)/max(dot(R.xz,R.xz),1e-3),qd=length(R.xz*t-zu),hoch=vO.y+R.y*t;sp+=vec3(.85,.9,1.)*exp(-qd*qd*1.6)*step(0.,t)*smoothstep(26.,14.,hoch)*(blitz*5.+glanz*1.2)*blitzOrt.w;
     if(spiegelAn>.5&&wasser82>.02){vec4 sm=spiegelM*vec4(vO,1.);vec2 su=sm.xy/sm.w+wn.xz*vec2(.10,.05);if(su.x>.0&&su.x<1.&&su.y>.0&&su.y<1.){vec4 bild=texture2D(spiegel,su);float rand=smoothstep(0.,.06,su.x)*smoothstep(1.,.94,su.x)*smoothstep(1.,.92,su.y);sp=mix(sp,bild.rgb,bild.a*rand*.92);}}
     float naehe=nass82*(1.-wasser82);totalEmissiveRadiance+=sp*(wasser82*(.30+1.45*f)+naehe*(.045+.30*f)*smoothstep(.25,.8,hoch82));
     // Blitz: Der Boden bleibt dunkel, nur nasse Kanten blitzen auf
     vec3 zb=normalize(blitzOrt.xyz+vec3(0.,9.,0.)-vO),hb=normalize(zb-sicht);float ka=pow(max(0.,dot(wn,hb)),46.)*(.12+.70*nass82)*(1.-wasser82*.7)+pow(max(0.,dot(wn,hb)),130.)*nass82*2.;
     totalEmissiveRadiance+=vec3(.55,.67,1.)*ka*(blitz*.30+glanz*.06);
     float e=distance(vO,blitzOrt.xyz);totalEmissiveRadiance+=blitzOrt.w*(diffuseColor.rgb*1.6+vec3(.016))*vec3(.62,.74,1.)*(blitz*1.1*exp(-e*e*.10))+blitzOrt.w*vec3(1.,.40,.12)*glanz*.55*exp(-e*e*3.)*(.4+hoch82);
     totalEmissiveRadiance+=vGlut*(diffuseColor.rgb*3.4+(nass82*.05+wasser82*.10)*pow(max(0.,1.-abs(dot(sicht,wn))),1.5));}`);};
  m.customProgramCacheKey=()=>'ascheboden2';return m;
 }
 // Kacheln 28 x 28 m. Nah am Weg feiner als weit draußen
 function bodenNetze(mat){
  const L=28,l=[];for(let x0=WEST-16;x0<OST+16;x0+=L)for(let z0=NORD-6;z0<SUED+4;z0+=L){let da=-99,graben=0;for(let i=0;i<=5;i++)for(let j=0;j<=5;j++){da=max(da,messen(x0+i*L/5,z0+j*L/5).raum);graben=max(graben,grabenStark(x0+i*L/5,z0+j*L/5));}if(da<-26)continue;const n=da<-7?20:graben>.3?52:42,D=L/n,p=[],w=[],ix=[];
   for(let j=0;j<=n;j++)for(let i=0;i<=n;i++){const x=x0+i*D,z=z0+j*D,m=messen(x,z);p.push(x,Y(x,z),z);let br=0;for(const [a,b,R] of TRICHTER)br=max(br,1.25-hypot(x-a,z-b)/R);for(const [a,b,R] of BRAND)br=max(br,1.35-hypot(x-a,z-b)/R);w.push(m.weg,wasserTiefe(x,z),klemm(br,0,1),m.quer);}
   for(let j=0;j<n;j++)for(let i=0;i<n;i++){const a=j*(n+1)+i,b=a+n+1;(i+j)%2?ix.push(a,b,a+1,a+1,b,b+1):ix.push(a,b,b+1,a,b+1,a+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(p.length/3*2).map((_,i)=>i%2?p[(i>>1)*3+2]*.34:p[(i>>1)*3]*.34),2));g.setAttribute('wert',new T.Float32BufferAttribute(w,4));g.setIndex(ix);
   // Richtungen aus der Höhenformel, damit zwischen den Kacheln keine Naht entsteht
   const no=new Float32Array(p.length),v=V3(0,1,0);for(let i=0;i<p.length;i+=3){const x=p[i],z=p[i+2],e=.35;v.set(Y(x-e,z)-Y(x+e,z),2*e,Y(x,z-e)-Y(x,z+e)).normalize();no.set([v.x,v.y,v.z],i);}g.setAttribute('normal',new T.BufferAttribute(no,3));
   const m=new T.Mesh(g,mat);m.receiveShadow=true;m.name='Ascheboden';m.userData.ohneSchatten82=true;l.push(m);}return l;}

 // ---------- Ein Stoff für alles Feste ----------
 // Zelte, Planen, Banner und Masken werden weich durchsichtig, wo sie zwischen Kamera und Held hängen. Eigener Stoff, damit das nur diese paar Teile betrifft
 const LOCH='float frei82=1.;{vec3 h82=(viewMatrix*vec4(held.x,held.y+1.,held.z,1.)).xyz,f82=-vViewPosition;float v82=smoothstep(.45,1.25,f82.z-h82.z);if(v82>0.){frei82=mix(1.,smoothstep(1.05,2.05,length((f82.xy/f82.z-h82.xy/h82.z)*h82.z*vec2(1.,.85))),v82);if(frei82<.02)discard;}}',
  FREI='diffuseColor.a=frei82;\n#include <opaque_fragment>';   // V. 0.9.57: weich durchsichtig statt Punktraster
 function festStoff(b,loch){
  const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.8,metalness:0,name:'Trümmer'});
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{stoffe:{value:b.stoffe},held:U.held,zeit:U.zeit,blitz:U.blitz,brand:U.brand});
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec4 farbe;varying vec3 vF,vN8,vGlut;varying float vL;varying vec2 vU;varying vec3 vO;'+GLUT).replace('#include <begin_vertex>','#include <begin_vertex>\nvF=farbe.rgb/255.;vF*=vF;vL=farbe.a;vU=uv;vN8=normal;vO=position;vGlut=glut82(position,normal);');
   q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
    precision highp sampler2DArray;uniform sampler2DArray stoffe;uniform vec3 held;uniform float zeit,blitz;varying vec3 vF,vN8,vGlut,vO;varying float vL;varying vec2 vU;vec3 st82;float eis82,nas82;`)
   .replace('#include <map_fragment>',`${loch?LOCH:''}st82=texture(stoffe,vec3(vU,floor(vL+.5))).xyz;eis82=1.-step(.5,abs(vL-2.));nas82=smoothstep(-.1,.9,vN8.y);
    // In Fugen und unten sammelt sich Schmutz, oben steht Nässe
    diffuseColor.rgb*=vF*mix(.42,1.55,st82.z)*mix(1.,.66,nas82)*1.75/(1.+blitz*.35);`)
   .replace('#include <roughnessmap_fragment>','float roughnessFactor=mix(mix(.86,.44,eis82),mix(.42,.24,eis82),nas82*.85)+(.5-st82.z)*.22;roughnessFactor=clamp(roughnessFactor,.14,1.);')
   .replace('#include <metalnessmap_fragment>','float metalnessFactor=eis82*.55*smoothstep(.2,.6,st82.z);')
   .replace('#include <normal_fragment_maps>',`{vec3 q0=dFdx(-vViewPosition),q1=dFdy(-vViewPosition);vec2 s0=dFdx(vU),s1=dFdy(vU);vec3 a=cross(q1,normal),c=cross(normal,q0),t=a*s0.x+c*s1.x,bb=a*s0.y+c*s1.y;float d=max(dot(t,t),dot(bb,bb));float sc=d==0.?0.:inversesqrt(d);vec2 n2=(st82.xy*2.-1.)*1.25;normal=normalize(t*sc*n2.x+bb*sc*n2.y+normal);}`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    {float rk=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=(vec3(.030,.034,.041)+vec3(.09,.11,.15)*blitz)*rk*(.35+.65*nas82);
     totalEmissiveRadiance+=vGlut*(diffuseColor.rgb*3.6+vec3(.012)*(1.+3.*eis82));}`);};
  if(loch){const vor=m.onBeforeCompile;m.transparent=true;m.onBeforeCompile=q=>{vor(q);q.fragmentShader=q.fragmentShader.replace('#include <opaque_fragment>',FREI);};}m.customProgramCacheKey=()=>'aschefest3'+(loch?'l':'');return m;}
 async function stoffBild(url){const bild=await new Promise((j,n)=>{const i=new Image();i.onload=()=>j(i);i.onerror=n;i.src=url;}),N=bild.width,L=bild.height/N,c=document.createElement('canvas');c.width=N;c.height=bild.height;const g=c.getContext('2d',{willReadFrequently:true});g.drawImage(bild,0,0);const d=g.getImageData(0,0,N,bild.height).data,a=new Uint8Array(d.length);
  // Zeilen umdrehen, damit das Relief wie bei gewöhnlichen Bildern liegt
  for(let l=0;l<L;l++)for(let y=0;y<N;y++)a.set(d.subarray((l*N+y)*N*4,(l*N+y+1)*N*4),(l*N+N-1-y)*N*4);c.width=c.height=1;
  const t=new T.DataArrayTexture(a,N,N,L);t.format=T.RGBAFormat;t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=2;t.needsUpdate=true;return t;}

 // ---------- Tücher und Masken: ein Bild, ein Stoff ----------
 const FELD={banner:[[0,.5,.25,1],[.25,.5,.5,1],[.5,.5,.75,1]],laken:[.75,.5,1,1],streifen:i=>[i%8*.0625,0,(i%8+1)*.0625,.5],maske:i=>{const x=i%3,y=i/3|0;return [.5+x/6,.25*(1-y),.5+(x+1)/6,.25*(2-y)];}};
 function tuchBild(){const c=document.createElement('canvas');c.width=c.height=1024;const g=c.getContext('2d');let q=5;const z=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296);
  const stueck=(X,Y0,B,H,grund,hell,dunkel,zeichen,risse,loecher,russ=.8)=>{const t=document.createElement('canvas');t.width=B;t.height=H;const k=t.getContext('2d');k.fillStyle=grund;k.fillRect(0,0,B,H);
   for(let i=0;i<B*H/50;i++){k.globalAlpha=.11*z();k.fillStyle=z()<.5?dunkel:hell;if(z()<.5)k.fillRect(z()*B,z()*H,1,20+z()*90);else k.fillRect(z()*B,z()*H,8+z()*B*.3,1);}
   k.globalAlpha=1;zeichen?.(k,B,H);
   let G=k.createLinearGradient(0,H*.35,0,H);G.addColorStop(0,'rgba(20,12,9,0)');G.addColorStop(1,'rgba(16,10,8,'+russ+')');k.fillStyle=G;k.fillRect(0,H*.35,B,H*.65);
   for(let i=0;i<B*H/5200*(russ+.15);i++){const x=z()*B,y=z()*H,R=(6+z()*B*.18);G=k.createRadialGradient(x,y,0,x,y,R);G.addColorStop(0,'rgba(18,10,7,.55)');G.addColorStop(1,'rgba(18,10,7,0)');k.fillStyle=G;k.fillRect(x-R,y-R,R*2,R*2);}
   k.globalCompositeOperation='destination-out';k.fillStyle='#000';let x=-2;while(x<B){const b=(.04+z()*.10)*B,h=(.05+pow(z(),1.7)*risse)*H;k.beginPath();k.moveTo(x-2,H+2);k.lineTo(x+b*.35,H-h);k.lineTo(x+b*.6,H-h*.72);k.lineTo(x+b,H+2);k.fill();x+=b*(.8+z()*1.1);}
   for(let i=0;i<loecher;i++){const X=z()*B,Y=H*(.12+z()*.8),R=B*(.015+z()*.065);k.beginPath();for(let j=0;j<9;j++){const w=j/9*6.283,l=R*(.45+z()*.9);k.lineTo(X+cos(w)*l*.7,Y+sin(w)*l*1.6);}k.fill();}
   for(const v of [0,1])for(let y=H*.06;y<H;y+=H*(.03+z()*.09)){const l=B*(.02+z()*.09);k.beginPath();k.moveTo(v*B,y);k.lineTo(v?B-l:l,y+H*.018);k.lineTo(v*B,y+H*.04);k.fill();}
   g.drawImage(t,X,Y0);};
  const tinte='#1d0d07';
  // Banner 1: gebrochener Kreis mit Schwert (Entwurf)
  stueck(0,0,256,512,'#e2791a','#ffae4a','#8a3d08',(k)=>{k.globalAlpha=.86;k.strokeStyle=k.fillStyle=tinte;k.lineWidth=15;k.beginPath();k.arc(128,190,62,-1.1,3.6);k.stroke();k.fillRect(121,92,14,214);k.fillRect(92,128,72,12);k.beginPath();k.moveTo(121,306);k.lineTo(128,334);k.lineTo(135,306);k.fill();},.42,10);
  // Banner 2: gespalten, drei Querbalken und eine Hand
  stueck(256,0,256,512,'#c9620f','#f09a3c','#6d2f07',(k)=>{k.globalAlpha=.82;k.fillStyle=tinte;for(let i=0;i<3;i++){k.save();k.translate(128,70+i*34);k.rotate(-.05+i*.06);k.fillRect(-84,-8,168,15);k.restore();}k.beginPath();k.ellipse(128,250,34,42,0,0,7);k.fill();for(let i=0;i<4;i++){k.save();k.translate(128,250);k.rotate(-.42+i*.28);k.fillRect(-7,-104,13,80);k.restore();}k.save();k.translate(128,250);k.rotate(1.1);k.fillRect(-7,-66,13,48);k.restore();k.globalCompositeOperation='destination-out';k.globalAlpha=1;k.beginPath();k.moveTo(92,514);k.lineTo(124,330);k.lineTo(131,345);k.lineTo(170,514);k.fill();k.globalCompositeOperation='source-over';},.34,7);
  // Banner 3: halb verbrannt, nur noch Fahne und Rand
  stueck(512,0,256,512,'#8f4310','#d07a2c','#3b1a08',(k)=>{k.globalAlpha=.7;k.strokeStyle=tinte;k.lineWidth=12;k.strokeRect(26,26,204,520);k.lineWidth=9;k.beginPath();k.moveTo(60,80);k.lineTo(128,200);k.lineTo(196,80);k.moveTo(60,150);k.lineTo(128,270);k.lineTo(196,150);k.stroke();k.globalAlpha=1;let G=k.createLinearGradient(0,512,150,120);G.addColorStop(0,'rgba(8,5,4,.96)');G.addColorStop(1,'rgba(8,5,4,0)');k.fillStyle=G;k.fillRect(0,0,256,512);},.78,20);
  // Laken aus dem Lazarett: bleich, mit alten Flecken
  stueck(768,0,256,512,'#a89c8b','#d0c6b6','#6a5d4d',(k)=>{for(let i=0;i<7;i++){const x=40+z()*180,y=60+z()*380,R=18+z()*52,G=k.createRadialGradient(x,y,R*.2,x,y,R);G.addColorStop(0,'rgba(74,22,12,.62)');G.addColorStop(.75,'rgba(84,34,18,.40)');G.addColorStop(1,'rgba(74,30,16,0)');k.fillStyle=G;k.fillRect(x-R,y-R,R*2,R*2);}},.12,5,.30);
  // Acht Streifen
  for(let i=0;i<8;i++)stueck(i*64,512,64,512,i<5?['#d96f16','#c25c10','#e8892a','#a94c10','#8c3c10'][i]:['#a49784','#8b7f70','#b8ac99'][i-5],i<5?'#ffb35a':'#d4cab8',i<5?'#7a3307':'#54493d',null,[.35,.6,.2,.75,.5,.4,.7,.25][i],[2,4,1,6,3,2,5,1][i],i<5?.7:.35);
  // Sechs Masken: Holz, gerissen, lachend, blind, gehörnt, halb
  for(let i=0;i<6;i++){const X=512+(i%3)*170.67,Y0=512+(i/3|0)*256,k=g;k.save();k.beginPath();k.rect(X,Y0,170,256);k.clip();k.translate(X+85,Y0+128);const f=['#b9ab95','#a3937c','#c8bca6','#8f7f6a','#ada08c','#bfb29c'][i];k.fillStyle=f;
   k.beginPath();const br=[62,54,66,58,60,62][i],lang=[104,116,96,108,100,106][i];for(let j=0;j<=40;j++){const w=j/40*2*PI,u=sin(w),v=-cos(w),kinn=v>0?1-.34*v*v:1;k.lineTo(u*br*kinn*(1+.02*sin(j*3.7+i)),v*lang);}k.fill();if(i===4)for(const v of [-1,1]){k.beginPath();k.moveTo(v*34,-84);k.quadraticCurveTo(v*66,-104,v*72,-126);k.quadraticCurveTo(v*78,-92,v*54,-58);k.fill();}
   k.globalCompositeOperation='source-atop';for(let j=0;j<120;j++){k.globalAlpha=.05+.15*z();k.fillStyle=z()<.6?'#3b2c20':'#e6dcc8';k.fillRect(-85+z()*170,-128+z()*256,1+z()*2,30+z()*120);}k.globalAlpha=1;
   for(const v of [-1,1]){const ex=v*25,ey=-14+[0,6,-4,0,4,0][i],G=k.createRadialGradient(ex,ey,2,ex,ey,32);G.addColorStop(0,'rgba(10,7,5,.95)');G.addColorStop(1,'rgba(10,7,5,0)');k.fillStyle=G;k.fillRect(ex-34,ey-34,68,68);if(i===3){k.strokeStyle='#120b08';k.lineWidth=5;k.beginPath();k.moveTo(ex-15,ey-9);k.lineTo(ex+15,ey+9);k.moveTo(ex+15,ey-9);k.lineTo(ex-15,ey+9);k.stroke();}else{k.fillStyle='#050403';k.beginPath();k.ellipse(ex,ey,i===1?9:15,i===1?14:7,v*[.18,0,-.32,0,.3,.1][i],0,7);k.fill();}}
   k.strokeStyle='rgba(30,20,14,.85)';k.lineWidth=5;k.beginPath();k.moveTo(-4,-12);k.lineTo(-9,26);k.lineTo(7,29);k.stroke();k.lineWidth=6;k.beginPath();if(i===2){k.fillStyle='#0a0604';k.ellipse(0,54,30,13,0,0,PI);k.fill();}else if(i===5){for(let j=-3;j<=3;j++){k.moveTo(j*8,50);k.lineTo(j*8,66);}k.moveTo(-28,58);k.lineTo(28,58);}else{k.moveTo(-22,58);k.quadraticCurveTo(0,i===0?52:66,22,58);}k.stroke();
   // ein Strich Orange, jedes Mal anders
   k.globalAlpha=.8;k.fillStyle='#b8480c';k.beginPath();if(i%3===0){k.moveTo(18,-128);k.lineTo(32,-126);k.lineTo(38,70);k.lineTo(28,84);}else if(i%3===1){k.moveTo(-70,-44);k.lineTo(70,-52);k.lineTo(70,-38);k.lineTo(-70,-30);}else{k.moveTo(-60,10);k.lineTo(-20,24);k.lineTo(-24,34);k.lineTo(-60,24);k.moveTo(60,10);k.lineTo(20,24);k.lineTo(24,34);k.lineTo(60,24);}k.fill();k.globalAlpha=1;
   k.strokeStyle='#120b08';k.lineWidth=2.5;k.beginPath();let x=-20+z()*40,y=-120;k.moveTo(x,y);for(let j=0;j<5;j++){x+=(z()-.5)*24;y+=18+z()*14;k.lineTo(x,y);}k.stroke();
   if(i===1||i===3){k.globalCompositeOperation='destination-out';k.beginPath();if(i===1){k.moveTo(30,-128);k.lineTo(24,-70);k.lineTo(44,-54);k.lineTo(90,-60);k.lineTo(90,-128);}else{k.moveTo(-90,40);k.lineTo(-34,52);k.lineTo(-18,84);k.lineTo(-26,128);k.lineTo(-90,128);}k.fill();}k.restore();}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
 const WIND=`uniform float zeit;uniform vec3 held;attribute vec4 farbe,wind;varying vec4 vF;
   void weh82(inout vec3 t,inout vec3 n){if(wind.y<0.){vec2 d=normalize(held.xz-wind.zw+vec2(1e-3));mat2 D=mat2(d.y,-d.x,d.x,d.y);t.xz=D*(t.xz-wind.zw)+wind.zw;n.xz=D*n.xz;}
    else{float f=wind.y,ph=wind.x,l=wind.z,bo=.55+.45*sin(zeit*.7+t.x*.21)+.2*sin(zeit*1.9+t.z*.4);vec2 q=normalize(n.xz+vec2(1e-4));float w=(sin(zeit*4.6-f*5.2+ph)*.075+sin(zeit*7.9-f*9.+ph*2.7)*.032)*f*1.5*l;t.xz+=q*w;t.x+=f*f*(.40*bo+.05*sin(zeit*5.2-f*6.+ph))*l;t.z+=f*f*.24*bo*l;t.y+=f*f*.17*bo*l;}}`;
 function tuchStoff(karte){const m=new T.MeshStandardMaterial({map:karte,alphaTest:.45,side:T.DoubleSide,roughness:.72,name:'Tücher',transparent:true,forceSinglePass:true});
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{zeit:U.zeit,held:U.held,blitz:U.blitz});q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\n'+WIND).replace('#include <beginnormal_vertex>','vec3 objectNormal=vec3(normal);vec3 t82=position;weh82(t82,objectNormal);').replace('#include <begin_vertex>','vec3 transformed=t82;vF=vec4(farbe.rgb/255.*farbe.rgb/255.,farbe.a/255.);');
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec4 vF;uniform float blitz;uniform vec3 held;').replace('#include <map_fragment>',LOCH+'\n#include <map_fragment>\ndiffuseColor.rgb*=vF.rgb*2.6/(1.+blitz*.3);').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=diffuseColor.rgb*vF.a*(.42+blitz*.3);').replace('#include <opaque_fragment>',FREI);};
  m.customProgramCacheKey=()=>'aschetuch4';return m;}
 // Sammelt Tücher je Feld. Jedes Stück bekommt eigene Falten, eigenen Zuschnitt und eigenen Farbton
 function tuecher(){const F=new Map(),v=V3(),w=V3();return {
   tuch(M,b,h,feld,{I=3,J=5,farbe=[.38,.38,.38],glut=.25,steif=1,schmal=0,falten=.05,maske=null,bogen=0}={}){v.setFromMatrixPosition(M);const k=floor(v.x/20)+','+floor(v.z/24);let Z=F.get(k);if(!Z)F.set(k,Z={p:[],n:[],u:[],f:[],w:[],ix:[]});const s0=Z.p.length/3,ph=nah(0,6.28),fa=nah(2,5),sp=r()<.5,ton=nah(.72,1.25),wm=nah(-.06,.06),P=[];
    for(let j=0;j<=J;j++)for(let i=0;i<=I;i++){const u=i/I,t=j/J,q=1-schmal*t,x=(u-.5)*b*q+wm*t*b*3*t;let zt=falten*sin(u*fa*3.1+ph)*(.4+t)+falten*.5*sin(u*9+t*4+ph);if(maske!==null){const X=(u-.5)*b,Yy=(.5-t)*h;zt=.17*b/.52-X*X*2.2/(b/.52)-Yy*Yy*.35+.05*exp(-X*X*180)*(t>.3&&t<.7?1:0);P.push([X,Yy,zt]);}else P.push([x,-t*h-bogen*sin(u*PI)*h*(1-t*.6),zt]);}
    const N=(i,j)=>P[klemm(j,0,J)*(I+1)+klemm(i,0,I)];
    for(let j=0;j<=J;j++)for(let i=0;i<=I;i++){const a=N(i+1,j),c=N(i-1,j),d=N(i,j-1),e=N(i,j+1);v.set(a[0]-c[0],a[1]-c[1],a[2]-c[2]);w.set(d[0]-e[0],d[1]-e[1],d[2]-e[2]);v.cross(w).normalize().transformDirection(M);w.set(...N(i,j)).applyMatrix4(M);Z.p.push(w.x,w.y,w.z);Z.n.push(v.x*127,v.y*127,v.z*127,0);const u=sp?1-i/I:i/I,t=j/J;Z.u.push(feld[0]+(feld[2]-feld[0])*(.01+.98*u),feld[3]-(feld[3]-feld[1])*(.01+.98*t));Z.f.push(...farbe.map(x=>Math.round(Math.sqrt(min(1,x*ton))*255)),glut*255);if(maske)Z.w.push(0,-1,maske[0],maske[1]);else Z.w.push(ph+u*2.4,t,steif*h/2.3,0);}
    for(let j=0;j<J;j++)for(let i=0;i<I;i++){const a=s0+j*(I+1)+i,c=a+I+1;Z.ix.push(a,c,a+1,a+1,c,c+1);}},
   fertig(mat){const l=[];for(const Z of F.values()){const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(new Float32Array(Z.p),3));g.setAttribute('normal',new T.BufferAttribute(new Int8Array(Z.n),4,true));g.setAttribute('uv',new T.BufferAttribute(new Float32Array(Z.u),2));g.setAttribute('farbe',new T.BufferAttribute(new Uint8Array(Z.f),4));g.setAttribute('wind',new T.BufferAttribute(new Float32Array(Z.w),4));g.setIndex(Z.ix);g.computeBoundingSphere();g.boundingSphere.radius+=1;const m=new T.Mesh(g,mat);m.name='Tücher';m.receiveShadow=true;m.userData.ohneSchatten82=true;l.push(m);}return l;}};}

 function flammenNetz(orte){const N=orte.length*5,g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);const a=new Float32Array(N*4);orte.forEach(([x,y,z,k],i)=>{for(let j=0;j<5;j++)a.set([x+nah(-.45,.45)*k,y+nah(-.05,.12)*k,z+nah(-.3,.3)*k,k*nah(.55,1)],(i*5+j)*4);});g.setAttribute('a',new T.InstancedBufferAttribute(a,4));g.instanceCount=N;
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{zeit:U.zeit,rausch82:{value:rausch}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec4 a;uniform float zeit;varying vec2 q;varying float f;void main(){q=position.xy;f=fract(a.x*7.3+a.z*3.1)*50.;vec4 mv=viewMatrix*vec4(a.xyz,1.);mv.xy+=vec2(position.x*.36,position.y*1.25)*a.w;mv.x+=position.y*position.y*.38*a.w;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D rausch82;uniform float zeit;varying vec2 q;varying float f;void main(){float n=texture2D(rausch82,vec2(q.x*.045+f,q.y*.07-zeit*.075+f)).r*.6+texture2D(rausch82,vec2(q.x*.11+f,q.y*.15-zeit*.14)).r*.4;float b=1.-smoothstep(0.,1.,abs(q.x)/(.95*(1.-q.y*.82)*(.45+.75*n)));float h=b*smoothstep(0.,.12,q.y)*smoothstep(1.,.30,q.y+(.5-n)*.9);vec3 c=mix(vec3(.75,.12,.015),vec3(1.,.62,.20),smoothstep(.25,.85,h))*h*1.35;gl_FragColor=vec4(c,1.);}`}));m.name='Restfeuer';m.frustumCulled=false;m.renderOrder=6;m.userData.ohneSchatten82=m.userData.eigen82=true;wurzel.add(m);}

 // ---------- Farben ----------
 const FA={holz:[.125,.098,.080],alt:[.092,.077,.066],dunkel:[.050,.041,.036],kohle:[.017,.015,.014],eisen:[.21,.205,.20],blank:[.34,.335,.33],rost:[.155,.078,.042],leder:[.085,.050,.032],seil:[.19,.155,.115],tuch:[.115,.100,.088],leinen:[.24,.215,.185],sack:[.150,.125,.096],erde:[.062,.045,.034],lehm:[.105,.074,.052],stein:[.11,.108,.108],messing:[.24,.16,.075],rot:[.17,.030,.018]};
 const HIND=[],sperre=(x,z,w,d=w,margin=.15)=>HIND.push({x,z,w,d,margin});
 const frei=(x,z,a=0)=>{const m=messen(x,z);return m.weg>.35+a&&grabenStark(x,z)<.05&&hypot(x-ORTE.ysolde[0],z-ORTE.ysolde[1])>ORTE.ysolde[2]&&hypot(x-ORTE.hohler[0],z-ORTE.hohler[1])>ORTE.hohler[2];};

 // ---------- Waffen: jede Klinge einzeln geformt ----------
 function klinge(B,M,l,b,d,farbe,{spitz=.22,krumm=0,bruch=0,N=3}={}){const v=V3(),n=V3(),N3=new T.Matrix3().getNormalMatrix(M),st=[];for(let i=0;i<=N;i++){const t=i/N,q=t>1-spitz&&!bruch?max(.04,(1-t)/spitz):1;st.push([t*l,b*q*(1-.22*t),d*(1-.3*t),krumm*t*t]);}
  v.setFromMatrixPosition(M);B.start(v.x,v.z);const seite=[[1,0,0,1],[0,1,-1,0],[-1,0,0,-1],[0,-1,1,0]];
  for(const [x1,z1,x2,z2] of seite){const o=[];for(const [y,w,k,kr] of st)for(const [x,z] of [[x1,z1],[x2,z2]]){const yb=y+(bruch&&y>=l?x*w*bruch:0);v.set(kr+x*w,yb,z*k).applyMatrix4(M);n.set((x1+x2)*d*4,0,(z1+z2)*b*.9).applyMatrix3(N3).normalize();o.push(B.punkt(v.x,v.y,v.z,n.x,n.y,n.z,(x1+x2)*.1+x*w*2,y*.8,farbe,EISEN));}for(let i=0;i<N;i++){const a=o[i*2],c=o[i*2+1],e=o[i*2+2],f=o[i*2+3];B.dreieck(a,c,e);B.dreieck(e,c,f);}}}
 const orte=(M,l)=>l.map(p=>V3(...p).applyMatrix4(M).toArray());
 // Steckt mit der Spitze im Boden. art: 0 Langschwert, 1 Anderthalbhänder, 2 Krummschwert, 3 gebrochene Klinge, 4 Kurzschwert mit Ring, 5 Zweihänder, 6 Streitaxt, 7 gebrochener Speer, 8 Kriegshammer
 function waffe(B,x,z,art,k=1,neig=null,liegt=false){
  B.ton(.22);const y=Y(x,z),ry=nah(-.7,.7)+(r()<.12?nah(0,3):0),rx=neig??nah(-.20,.22),rz=nah(-.26,.26),rost=r()<.4,f=rost?[.16,.105,.075]:r()<.3?FA.blank:FA.eisen;
  const M=liegt?M4(x,y+.05,z,PI/2-.06,nah(0,6.28),0,k):M4(x,y-.12*k,z,rx,ry,rz,k),R=(p,d,S,c,lage,dk)=>B.rohr(orte(M,p),typeof d==='function'?(t,w)=>d(t,w)*k:d*k,S,c,lage,dk);
  if(art<=5){const [l,b,g,kn,ps]=[[.88,.036,.20,.034,.17],[.98,.032,.28,.030,.20],[.80,.050,.17,.030,.11],[.55,.038,0,0,0],[.62,.040,.15,.05,.12],[1.18,.042,.42,.040,.24]][art];
   if(art===3){klinge(B,M,l*nah(.7,1.25),b,.010,f,{bruch:nah(-3,3),N:2});return;}
   // Klinge steht auf dem Kopf: Spitze unten
   const K=M.clone().multiply(new T.Matrix4().makeRotationZ(PI)).setPosition(V3(0,l,0).applyMatrix4(M));klinge(B,K,l,b,.0095,f,{krumm:art===2?-.12:0,spitz:art===2?.30:.2,N:art===2?4:3});
   const bg=art===2?.05:art===1?-.035:.0;R([[-ps,l+bg,0],[-ps*.4,l+.004,0],[ps*.4,l+.004,0],[ps,l+(art===2?-.03:bg),0]],t=>.013+.009*sin(t*PI),4,rost?FA.rost:FA.messing,EISEN);
   if(art===5)R([[-.07,l-.16,0],[.07,l-.16,0]],.010,4,f,EISEN);
   R([[0,l+.01,0],[0,l+g*.5,0],[0,l+g,0]],t=>.0165+.004*sin(t*PI*3),5,FA.leder,SEIL);
   if(art===4)R(Array.from({length:7},(_,i)=>[cos(i/6*2*PI)*.042,l+g+.042+sin(i/6*2*PI)*.042,0]),.009,4,f,EISEN);else R([[0,l+g-.01,0],[0,l+g+kn*.6,0],[0,l+g+kn*1.5,0]],t=>t>.99?.006:kn*(.6+.8*sin(t*PI)),6,rost?FA.rost:FA.messing,EISEN);}
  else if(art===6||art===8){const l=art===6?.95:1.05;R([[0,-.05,0],[.01,l*.5,0],[0,l,0]],.019,5,FA.holz,HOLZ,FA.holz);
   if(art===6)for(const v of r()<.4?[-1,1]:[1]){const p=orte(M,[[v*.015,l-.10,.012],[v*.17,l-.20,0],[v*.20,l-.07,0],[v*.16,l+.06,0],[v*.015,l-.01,.012],[v*.015,l-.10,-.012],[v*.015,l-.01,-.012]]);B.start(x,z);for(const [q,sn] of [[[0,1,2,3,4],1],[[5,1,2,3,6],-1]]){const n=V3(0,0,sn*v).transformDirection(M),o=q.map(i=>B.punkt(...p[i],n.x,n.y,n.z,p[i][0]*3,p[i][1]*3,f,EISEN));for(let i=1;i<4;i++)sn>0===v>0?B.dreieck(o[0],o[i],o[i+1]):B.dreieck(o[0],o[i+1],o[i]);}}
   else{R([[-.11,l-.06,0],[.08,l-.06,0]],.042,6,f,EISEN,f);R([[.08,l-.06,0],[.21,l-.075,0]],t=>.030*(1-.9*t),5,f,EISEN);}}
  else{const l=nah(.8,1.5);R([[0,-.1,0],[.015,l*.5,.01],[0,l,0]],.017,5,FA.holz,HOLZ);if(r()<.55)for(let i=0;i<3;i++)R([[0,l-.03,0],[nah(-.02,.02),l+nah(.05,.16),nah(-.02,.02)]],t=>.009*(1-t),3,FA.lehm,HOLZ);else{klinge(B,M.clone().multiply(new T.Matrix4().makeTranslation(0,l,0)),.24,.032,.010,f,{spitz:.7,N:3});}}
 }
 function schild(B,x,z,art,liegt,ry=nah(0,6.28)){B.ton(.2);const y=Y(x,z),k=nah(.9,1.12),M=liegt?M4(x,y+.05,z,nah(-.25,.25),ry,nah(-.2,.2),k):M4(x,y+.30*k,z,PI/2-nah(.25,.55),ry,nah(-.3,.3),k),I=art?6:10,rn=[],F1=r()<.35?[.20,.075,.028]:r()<.5?FA.dunkel:FA.alt;
  // Rund, Drachenschild oder zersplittert: gewölbte Fläche aus Ringen
  const rand=w=>art===1?(cos(w)>0?.36+.10*pow(cos(w),2):.36+.40*pow(-cos(w),1.6))*(1-.0*w):.40;
  for(let i=0;i<4;i++){const t=[0,.35,.75,1][i];rn.push(Array.from({length:13},(_,j)=>{const w=j/12*2*PI,q=rand(w)*t*(art===2&&t>.7&&j>3&&j<8?.55+.25*sin(j*7):1);return V3(sin(w)*q,.10*(1-t*t),cos(w)*q).applyMatrix4(M).toArray();}));}
  B.gitter(rn,F1,HOLZ,1.6,1.6);const ring=Array.from({length:13},(_,j)=>{const w=j/12*2*PI,q=rand(w)*(art===2&&j>3&&j<8?.55+.25*sin(j*7):1);return V3(sin(w)*q,.005,cos(w)*q).applyMatrix4(M).toArray();});B.rohr(ring,.016*k,4,FA.rost,EISEN);
  B.rohr(orte(M,[[0,.09,0],[0,.13,0],[0,.165,0]]),t=>(.085*cos(t*1.45)+.004)*k,7,FA.eisen,EISEN);}
 function helm(B,x,z){B.ton(.25);const y=Y(x,z),M=M4(x,y-.04,z,nah(-.9,.6),nah(0,6.28),nah(-.7,.7),nah(.95,1.1)),art=r();const rn=[];for(let i=0;i<5;i++){const t=i/4;rn.push(Array.from({length:10},(_,j)=>{const w=j/9*2*PI,q=[.150,.158,.145,.09,.012][i];return V3(sin(w)*q,[-.02,.09,.18,.245,art<.4?.31:.262][i],cos(w)*q*1.12).applyMatrix4(M).toArray();}));}
  B.gitter(rn.reverse(),r()<.5?[.085,.052,.034]:[.062,.060,.060],EISEN,2,2);B.rohr(orte(M,Array.from({length:9},(_,j)=>[sin(j/8*2*PI)*.158,.02,cos(j/8*2*PI)*.176])),.012,4,FA.rost,EISEN);if(art>.6)B.rohr(orte(M,[[0,.16,.165],[0,.03,.178],[0,-.05,.17]]),.012,4,FA.eisen,EISEN);if(art<.25)for(const v of [-1,1])B.rohr(orte(M,[[v*.13,.17,0],[v*.24,.22,.02],[v*.27,.34,.03]]),t=>.022*(1-.9*t),5,FA.leinen,GLATT);}

 // ---------- Laufgraben ----------
 function graben(B,t){
  // Mittellinie weich, je Seite so weit nach außen, bis der Spielraum endet
  const L=[];const kur=new T.CatmullRomCurve3(GRABEN.map(([x,z])=>V3(x,0,z)),false,'centripetal');const N=78;
  for(let i=0;i<=N;i++){const u=i/N,p=kur.getPointAt(u),d=kur.getTangentAt(u),nx=-d.z,nz=d.x;const q={x:p.x,z:p.z,nx,nz,u,g:0,w:[0,0]};[-1,1].forEach((v,k)=>{let a=1.2;while(a<4.5&&messen(p.x+nx*v*a,p.z+nz*v*a).raum>.02)a+=.06;q.w[k]=a;});q.g=grabenStark(p.x,p.z);L.push(q);}
  const ort=(q,v,a)=>[q.x+q.nx*v*a,q.z+q.nz*v*a];
  for(const [k,v] of [[0,-1],[1,1]]){const nord=(q)=>q.nz*v<0,r0=[];
   L.forEach((q,i)=>{if(q.g<.08)return;const a=q.w[k],[ix,iz]=ort(q,v,a-.5),[ox,oz]=ort(q,v,a+1.5),yu=Y(ix,iz)-.1,yo=Y(ox,oz)+(nord(q)?.34:.06)*q.g,re=[];const ne=nord(q)?.10:.22;
     for(let j=0;j<8;j++){const t=j/7,h=yu+(yo-yu)*pow(t,.9),aus=a+.02+ne*t+.10*sin(i*1.7+j*2.1)+.07*sin(i*.6-j*1.3)+(t>.9?.14:0)-(t<.15?.10:0);const [x,z]=ort(q,v,aus);re.push([x,h,z]);}
     const [x1,z1]=ort(q,v,a+.75+.12*sin(i*.9)),[x2,z2]=ort(q,v,a+1.5+.2*sin(i*1.3));re.push([x1,(yo+Y(x1,z1))/2+.03,z1],[x2,Y(x2,z2)-.10,z2]);if(v>0)re.reverse();r0.push([i,re,q]);});
   // In Stücken, damit jedes Feld nur seinen Teil bekommt
   for(let a=0;a<r0.length-1;a+=9){const st=r0.slice(a,a+10);if(st.length<2)continue;B.ton(.1);B.gitter(st.map(e=>e[1]),(i,j)=>{const m=v>0?9-j:j,t=m/7,h=.75+.5*sin(st[i][0]*2.3+m*4.1)*.5+.25*sin(m*2.6+st[i][0]*.4);const f=m>7?FA.erde:[FA.erde[0]*(1-t)+FA.lehm[0]*t,FA.erde[1]*(1-t)+FA.lehm[1]*t,FA.erde[2]*(1-t)+FA.lehm[2]*t];return f.map(c=>c*h*(m<1?.45:1));},ERDE,.42,.42);}
   // Pfosten, Bretter dahinter, manche herausgefallen
   let letzt=null;for(let i=2;i<L.length-2;i+=3){const q=L[i];if(q.g<.35){letzt=null;continue;}const n=nord(q),a=q.w[k]-.13,[x,z]=ort(q,v,a),yu=Y(...ort(q,v,a-.3))-.2,ho=(n?1.62:1.16)*q.g+nah(-.12,.22),sch=n?.16:.24,[tx,tz]=ort(q,v,a+sch);B.ton(.2);B.rohr([[x,yu,z],[(x+tx)/2+nah(-.03,.03),yu+ho*.5,(z+tz)/2],[tx,yu+ho+.2,tz]],(t,w)=>.066*(1+.12*sin(w*3))*(1-.08*t),7,r()<.25?FA.kohle:FA.holz,RINDE,FA.lehm);
    if(letzt&&r()<.86){const Z=n?5:3,fehlt=floor(r()*7);for(let b=0;b<Z;b++){if(b===fehlt)continue;const t0=(b+.55)/Z*.86,h0=.16+t0*(n?1.45:1.02)*q.g,dn=.075,A=[letzt.x+q.nx*v*dn+(letzt.tx-letzt.x)*t0,letzt.yu+.2+h0+nah(-.03,.03),letzt.z+q.nz*v*dn+(letzt.tz-letzt.z)*t0],C=[x+q.nx*v*dn+(tx-x)*t0,yu+.2+h0+nah(-.03,.03),z+q.nz*v*dn+(tz-z)*t0];const d=hypot(C[0]-A[0],C[2]-A[2]),kurz=r()<.13?nah(.4,.7):1.04,ry=atan2(-(C[2]-A[2]),C[0]-A[0]);B.ton(.28);B.quader([A[0]+(C[0]-A[0])*kurz/2,(A[1]+C[1])/2,A[2]+(C[2]-A[2])*kurz/2],[d*kurz,.17+nah(-.03,.03),.042],ry,Math.asin(klemm((C[1]-A[1])/d,-1,1))+(kurz<1?-.16:nah(-.02,.02)),r()<.22?FA.dunkel:FA.holz,HOLZ,(n?-1:1)*0,.12);}}
    letzt={x,z,tx,tz,yu};
    // Balken quer über den Graben, einer davon gebrochen
    if(k===0&&i%12===5&&q.g>.8){const [px,pz]=ort(q,1,q.w[1]+.25),[qx,qz]=ort(q,-1,q.w[0]+.35),h1=Y(px,pz)+.12,h2=Y(qx,qz)+.42;B.ton();if(i%24===5)B.rohr([[qx,h2,qz],[(px+qx)/2,(h1+h2)/2+.03,(pz+qz)/2],[px,h1,pz]],.085,7,FA.alt,RINDE,FA.holz);else{B.rohr([[qx,h2,qz],[qx+(px-qx)*.42,h2-.34,qz+(pz-qz)*.42]],.08,7,FA.dunkel,RINDE,FA.lehm);}}
   }
   // Sandsäcke auf der Brustwehr: im Norden zwei bis drei Lagen, im Süden lückenhaft
   {let weg=0;for(let i=1;i<L.length;i++){const q=L[i],vq=L[i-1];if(q.g<.5)continue;weg+=hypot(q.x-vq.x,q.z-vq.z);const n=nord(q);while(weg>.60){weg-=.60;const luecke=sin(i*.41+k*2)+.4*sin(i*1.3);if(n?luecke<-.95:luecke<.35)continue;const ry=atan2(-(q.z-vq.z),q.x-vq.x),lagen=n?(luecke>.55?3:2):1;for(let j=0;j<lagen;j++){const [x,z]=ort(q,v,q.w[k]+.52+j*.05+nah(-.04,.04)),x2=x+cos(ry)*(j%2?.30:0),z2=z-sin(ry)*(j%2?.30:0);B.ton(.24);B.sack([x2,Y(...ort(q,v,q.w[k]+1.4))+(n?.30:.10)+.10+j*.185,z2],nah(.60,.70),nah(.20,.24),nah(.34,.40),ry+nah(-.13,.13),nah(-.07,.07),r()<.2?FA.tuch:FA.sack);}}}}
  }
  // Laufbretter: zwei Hölzer, darüber Latten. Stellenweise zerbrochen, dort steht Wasser
  for(let i=6;i<L.length-6;i++){const q=L[i],b=L[i+1];if(q.g<.75||sin(i*.55)<-.55)continue;const d=hypot(b.x-q.x,b.z-q.z),ry=atan2(-(b.z-q.z),b.x-q.x),y=Y(q.x,q.z);B.ton(.2);for(const v of [-1,1]){const [x,z]=ort(q,v,.36);B.quader([x,y+.035,z],[d*1.06,.07,.08],ry,0,FA.dunkel);}for(let j=0;j<3;j++){if(r()<.13)continue;const t=(j+.5)/3;B.ton(.35);B.quader([q.x+(b.x-q.x)*t,y+.085+nah(-.008,.012),q.z+(b.z-q.z)*t],[.145,.032,1.04+nah(-.14,.1)],ry+nah(-.09,.09),nah(-.05,.05),r()<.2?FA.dunkel:FA.holz,HOLZ,nah(-.05,.05));}}
  // Unterstand: schwarzer Eingang im Norden, von Balken gehalten
  for(const i0 of [34,58]){const q=L[i0],v=q.nz<0?1:-1,k=v<0?0:1,[x,z]=ort(q,v,q.w[k]-.16),y=Y(...ort(q,v,q.w[k]-.6)),ry=atan2(-(L[i0+1].z-q.z),L[i0+1].x-q.x),c=cos(ry),e=sin(ry);B.ton();B.quader([x,y+.66,z],[1.02,1.36,.06],ry,0,[.0015,.0013,.0012],GLATT,0,0);for(const w of [-1,1])B.quader([x+c*w*.60,y+.72,z-e*w*.60+.05],[.17,1.62,.18],ry,nah(-.03,.03),FA.alt,RINDE);B.quader([x,y+1.52,z+.06],[1.62,.19,.22],ry,.03,FA.holz,HOLZ);B.quader([x+.1*c,y+1.74,z-.04],[1.9,.13,.30],ry,-.03,FA.dunkel,HOLZ);sperre(x,z-.1,.4,.3,0);}
  // Leiter nach oben und ein paar herabgefallene Säcke
  {const q=L[46],v=q.nz<0?1:-1,k=v<0?0:1,[x,z]=ort(q,v,q.w[k]-.42),[x2,z2]=ort(q,v,q.w[k]+.12),y=Y(x,z),c=.22;B.ton();for(const w of [-1,1])B.rohr([[x+w*c,y,z],[x2+w*c,y+1.95,z2]],.030,5,FA.holz,HOLZ);for(let j=0;j<6;j++){const t=(j+.7)/6.6;if(j===3)continue;B.rohr([[x-c-.03+(x2-x)*t,y+1.95*t,z+(z2-z)*t],[x+c+.03+(x2-x)*t,y+1.95*t+nah(-.02,.02),z+(z2-z)*t]],.021,5,FA.alt,HOLZ);}}
  for(const [i,v,a] of [[22,1,.5],[23,1,.75],[41,-1,.6],[52,1,.55],[53,1,.35],[64,-1,.7]]){const q=L[i],k=v<0?0:1,[x,z]=ort(q,v,q.w[k]-a);B.ton(.2);B.sack([x,Y(x,z)+.09,z],.62,.2,.38,nah(0,3),nah(-.1,.1),FA.sack);}
  const lampe=L[34];return {L,lampe};
 }

 // ---------- Trümmer im ganzen Gebiet ----------
 function truemmer(B,C,t,O){
  const pfahl=(x,z,h,w,ne,d,f=FA.holz,lage=RINDE,spitz=true)=>{const y=Y(x,z),dx=sin(w)*ne*h,dz=cos(w)*ne*h;B.ton(.2);B.rohr([[x,y-.35,z],[x+dx*.5+nah(-.03,.03),y+h*.5,z+dz*.5],[x+dx*.86,y+h*.86,z+dz*.86],[x+dx,y+h,z+dz]],(q,a)=>q>.99&&spitz?.008:d*(1-.12*q)*(1+.10*sin(a*3+x)),7,f,lage);};
  const reiter=(x,z,w,L=3.2)=>{const y=Y(x,z)+.60,c=cos(w),e=sin(w),n=5+floor(r()*4),sch=nah(-.12,.12);B.ton();B.rohr([[x-c*L/2,y-sch,z+e*L/2],[x,y+nah(-.05,.03),z],[x+c*L/2,y+sch,z-e*L/2]],.085,7,FA.alt,RINDE,FA.holz);for(let i=0;i<n;i++){if(r()<.12)continue;const q=(i/(n-1)-.5)*L*.88,v=i%2?1:-1,px=x+c*q,pz=z-e*q,l=nah(.75,1.2);B.ton(.25);B.rohr([[px-e*v*.62,y-.78,pz-c*v*.62],[px,y+.02,pz],[px+e*v*l*.62,y+l*.66,pz+c*v*l*.62],[px+e*v*l*.76,y+l*.81,pz+c*v*l*.76]],q=>q>.99?.006:.042,5,r()<.25?FA.kohle:FA.dunkel,RINDE);}if(messen(x,z).raum>.2)sperre(x,z,abs(c)*L*.8+.5,abs(e)*L*.8+.6,.1);};
  for(const [x,z,w,L] of [[712,-8,.3],[719,7.6,-.4,2.6],[727,8,.2],[738,-15,.5,3.8],[749,-13,-.2],[757,11.6,.1,2.4],[760,-9,.7],[824,11.6,.3,2.6],[846,7,.2],[852,-8.6,-.3,2.4],[862,-7.6,.4],[872,7,0,3.6],[875,-7.2,.2]])reiter(x,z,w,L);
  // Banner: jeder anders hoch, anders geneigt, anderes Tuch, anderer Kopf
  BANNER.forEach(([x,z,h,w,ne],i)=>{const y=Y(x,z),c=cos(w),e=sin(w),b=[.62,.50,.72][i%3],kr=nah(-.10,.10),kopf=[x+ne*h,y+h,z];B.ton();B.rohr([[x,y-.3,z],[x+ne*h*.5+.03*sin(i*3),y+h*.5,z],kopf],q=>.052-.018*q,6,FA.holz,HOLZ);
   const q=[x+ne*h*.94,y+h*.94,z],fe=i%4;if(fe<3){B.rohr([[q[0]-c*b,q[1]-kr,q[2]+e*b],[q[0]+c*b,q[1]+kr,q[2]-e*b]],.026,5,FA.alt,HOLZ);C.tuch(M4(q[0]+e*.05,q[1]-.02,q[2]+c*.05,0,w,kr),b*1.8,h*nah(.50,.66),FELD.banner[fe],{I:6,J:11,farbe:[[.40,.38,.36],[.38,.38,.38],[.42,.36,.33]][fe],glut:[.34,.30,.22][fe],schmal:nah(-.05,.12),falten:.07});}
   // Fahne seitlich an der Stange
   else{const M=new T.Matrix4().makeBasis(V3(0,-1,0),V3(-1,0,0),V3(0,0,1)).setPosition(q[0]+.03,q[1]-.55,q[2]);C.tuch(M,1.05,h*.42,FELD.banner[1],{I:5,J:9,farbe:[.38,.36,.34],glut:.3,schmal:.45,falten:.06,steif:1.2});}
   if(i%3===0){B.rohr([kopf,[kopf[0],kopf[1]+.10,z],[kopf[0],kopf[1]+.34,z]],q=>q<.1?.02:q<.6?.05:.004,4,FA.eisen,EISEN);}else if(i%3===1)B.rohr(Array.from({length:9},(_,j)=>[kopf[0]+cos(j/8*2*PI)*.13,kopf[1]+.15+sin(j/8*2*PI)*.13,z]),.018,4,FA.messing,EISEN);
   if(i%2)C.tuch(M4(kopf[0],kopf[1]-.08,z+.04,0,nah(-1,1),0),.10,nah(.5,1.0),FELD.streifen(i%5),{I:1,J:6,glut:.25});});
  // Gräberfeld: die Reihen stehen noch, wie sie gefallen sind. Neun Waffenarten, keine zwei gleich
  const arten=[0,0,1,1,2,3,3,3,4,5,6,7,8,0,1],tuchAn=(x,z,k)=>{const n=1+(r()<.3);for(let i=0;i<n;i++)C.tuch(M4(x+nah(-.05,.05),Y(x,z)+nah(.62,.92)*k,z+.035,0,nah(-1.2,1.2),nah(-.1,.1)),nah(.09,.21),nah(.28,.95),FELD.streifen(floor(r()*5)),{I:2,J:5,glut:.24,schmal:nah(-.2,.5),falten:.025});};
  let zahl=0;for(let i=0;i<30;i++)for(let j=0;j<15;j++){const x=768+i*1.42+nah(-.22,.22)+(j%2)*.3,z=-33+j*1.95+nah(-.2,.2),m=messen(x,z);if(m.weg<.5||m.raum<-4.5||z>-4||r()<.13||TRICHTER.some(([a,c,R])=>hypot(x-a,z-c)<R))continue;const k=nah(.82,1.32);waffe(B,x,z,arten[floor(r()*15)],k,r()<.16?nah(.4,.95):null,r()<.05);if(r()<.36)tuchAn(x,z,k);if(r()<.13)helm(B,x+nah(-.1,.1),z+.5);zahl++;}
  for(let i=0;i<1200&&zahl<600;i++){const x=nah(703,940),z=nah(-30,22);if(x>766&&x<811&&z<-3||!frei(x,z,.3)||messen(x,z).raum<-4||r()>.4||hypot(x-842,z+29)<13)continue;const k=nah(.85,1.25);waffe(B,x,z,arten[floor(r()*15)],k,r()<.3?nah(.4,1.1):null,r()<.25);if(r()<.18)tuchAn(x,z,k);zahl++;}
  for(let i=0;i<230;i++){const x=nah(703,940),z=nah(-34,24);if(!frei(x,z,.2)||messen(x,z).raum<-4||hypot(x-842,z+29)<13)continue;r()<.68?schild(B,x,z,floor(r()*3),r()<.75):helm(B,x,z);}
  // Pfeile und Speere in kleinen Schwärmen
  for(let i=0;i<150;i++){const x=nah(702,940),z=nah(-32,24);if(!frei(x,z,.3)||messen(x,z).raum<-5)continue;if(r()<.35){waffe(B,x,z,7,nah(1.1,1.5),nah(-.5,.5));continue;}const w=nah(-.6,.6)+PI*.9,n=2+floor(r()*5);for(let k=0;k<n;k++){const a=nah(-.6,.6),c=nah(-.6,.6),v=w+nah(-.2,.2),l=nah(.42,.66),Yy=Y(x+a,z+c);B.ton(.2);const o=[x+a+sin(v)*l*.45,Yy+l*.88,z+c+cos(v)*l*.45];B.rohr([[x+a,Yy-.05,z+c],o],.0075,3,FA.seil,HOLZ);for(const e of [0,1.57])C.tuch(M4(...o,.45*cos(v),v+e,0),.05,.13,FELD.streifen(5+floor(r()*3)),{I:1,J:1,glut:.02,steif:0,falten:0});}}
  // ---- Heerlager: Palisade, Wurfarm, Waffenständer, orange Fahnen, Kochstelle. Alles gerade, eng, kriegerisch
  for(let i=0;i<54;i++){const u=i/53,x=812+u*22,z=-13.2-1.4*sin(u*PI);if(i%17>14)continue;pfahl(x,z,nah(2.3,3.2),nah(0,6.28),nah(.01,.10),nah(.10,.15),i%5?FA.holz:FA.kohle);}for(const h of [.8,1.9])B.rohr([[812.5,Y(812.5,-13.3)+h,-13.15],[823,Y(823,-14.6)+h+.1,-14.4],[833.5,Y(833.5,-13.4)+h,-13.2]],.06,6,FA.dunkel,HOLZ);
  {const X=836.4,Z=-6.8,y=Y(X,Z),R=(a,c,d,f=FA.holz)=>{B.ton();B.rohr([[X+a[0],y+a[1],Z+a[2]],[X+(a[0]+c[0])/2,y+(a[1]+c[1])/2,Z+(a[2]+c[2])/2],[X+c[0],y+c[1],Z+c[2]]],(t,w)=>d*(1+.06*sin(w*4)),8,f,RINDE,FA.lehm);};
   for(const v of [-1,1]){R([-2.4,0,v*1.1],[2.6,.05,v*1.1],.15);R([-1.5,.1,v*1.1],[0,3.4,v*.85],.13);R([1.5,.1,v*1.1],[0,3.4,v*.85],.13);R([-.8,1.6,v],[.8,1.6,v],.08,FA.dunkel);}B.rohr([[X,y+3.4,Z-1.15],[X,y+3.4,Z+1.15]],.11,7,FA.eisen,EISEN,FA.eisen);R([-2.2,.1,-1.2],[-2.2,.1,1.2],.12);R([2.3,.1,-1.2],[2.3,.1,1.2],.12);
   R([1.9,1.2,0],[-1.7,5.5,0],.17);R([-1.7,5.5,0],[-2.1,6.1,.1],.12,FA.kohle);R([-2.9,.2,1.9],[-6.2,.35,3.1],.14,FA.kohle);B.quader([X+1.95,y+.95,Z],[1.1,1.1,1.2],.05,.2,FA.dunkel);for(const v of [-1,1])B.quader([X+1.95,y+.95,Z+v*.62],[1.16,.12,.03],.05,.2,FA.eisen,EISEN);B.rohr([[X-1.7,y+5.4,Z],[X-2.3,y+3.4,Z+.2],[X-2.2,y+1.6,Z+.3]],.03,5,FA.seil,SEIL);sperre(X,Z,5.4,2.6);for(let i=0;i<7;i++){const a=X+3.4+nah(-.5,.6),c=Z+.9+nah(-.6,.6);B.ton(.2);B.gitter(Array.from({length:5},(_,q)=>Array.from({length:8},(_,j)=>{const w=j/7*2*PI,l=.23*sin(max(.02,q/4*PI));return [a+cos(w)*l,Y(a,c)+.2+(i>4?.3:0)+.22*cos(q/4*PI),c+sin(w)*l];})).reverse(),FA.stein,STEIN,2,2);}}
  const teil=(n,x,z,ry=0,k=1,ton=1,rx=0,rz=0,dy=0,feld)=>{const B2=n==='zelt'?O:B;B2.ton(.14);B2.teil(t[n],M4(x,Y(x,z)+dy,z,rx,ry,rz,k),ton,feld,.6);};
  // Zelte des Heeres: dunkles Leder mit orangem Saum, in einer Reihe. Zelte im Lazarett: helles Leinen
  for(const [x,z,w,k] of [[816.6,-10.2,.10,1.15],[821.2,-10.8,0,1.2],[826.2,-11,-.06,1.15]]){teil('zelt',x,z,w,k,[.20,.155,.12]);sperre(x,z,3.6*k*.9,3.2*k*.9);C.tuch(M4(x,Y(x,z)+1.80*k,z+1.92*k,0,w,0),.5,1.1,FELD.banner[floor(r()*3)],{I:3,J:6,glut:.3});}
  for(const [x,z,w] of [[818.4,-6.6,.2],[831.8,-6.4,-.4]]){teil('waffenstaender',x,z,w,1.15);sperre(x,z,1.5,.7);for(let i=0;i<3;i++){const a=x+(i-1)*.42,c=z+.12;B.ton();B.rohr([[a,Y(a,c)+.05,c+.12],[a+.05,Y(a,c)+1.9,c-.22]],.017,5,FA.holz,HOLZ);klinge(B,M4(a+.05,Y(a,c)+1.88,c-.22,-.18,0,0),.26,.035,.01,FA.blank,{spitz:.7});}}
  for(let i=0;i<9;i++)schild(B,813.4+i*.62,8.7+.22*sin(i*2),i%2,false,PI+nah(-.15,.15));
  {const X=820.2,Z=5.6,y=Y(X,Z);for(let i=0;i<3;i++){const w=i*2.094+.4;B.ton();B.rohr([[X+cos(w)*.85,y,Z+sin(w)*.85],[X-cos(w)*.06,y+1.75,Z-sin(w)*.06]],.032,5,FA.alt,RINDE);}B.rohr([[X,y+1.7,Z],[X,y+1.05,Z]],.012,4,FA.eisen,EISEN);teil('kessel',X,Z,0,.62,1,0,0,.42);for(let i=0;i<9;i++){const w=i/9*6.28;B.ton(.3);B.gitter(Array.from({length:4},(_,q)=>Array.from({length:7},(_,j)=>{const a=j/6*2*PI,l=.15*sin(max(.05,q/3*PI));return [X+cos(w)*.62+cos(a)*l,y+.05+.12*cos(q/3*PI),Z+sin(w)*.62+sin(a)*l];})).reverse(),FA.stein,STEIN,2,2);}sperre(X,Z,1.4);}
  for(const [x,z,w] of [[823.2,6.6,.9],[817.6,4.2,1.2],[833.4,4.8,-.5]]){const y=Y(x,z),c=cos(w),e=sin(w);B.ton();B.rohr([[x-c*.8,y+.2,z+e*.8],[x,y+.22,z],[x+c*.8,y+.2,z-e*.8]],(q,a)=>.17*(1+.06*sin(a*4)),9,FA.alt,RINDE,FA.lehm);}teil('tisch',827.8,-7.4,.1,1);sperre(827.8,-7.4,2.6,1);
  // Kisten und Fässer, jede mit eigenem Maß
  const kiste=(x,z,g,ry,dy=0)=>{const y=Y(x,z)+dy;B.ton(.22);B.quader([x,y+g*.5,z],[g*1.15,g,g*.95],ry,0,FA.alt);const c=cos(ry),e=sin(ry);for(const v of [-1,1]){B.quader([x+c*v*g*.5+e*.0,y+g*.5,z-e*v*g*.5],[g*.10,g*1.03,g*1.0],ry,0,FA.dunkel);}B.quader([x,y+g*.96,z],[g*1.2,g*.08,g*1.0],ry,0,FA.holz);};
  const fass=(x,z,g,liegt)=>{B.ton(.22);const y=Y(x,z),w=nah(0,3),p=liegt?[[x-cos(w)*.4*g,y+.27*g,z-sin(w)*.4*g],[x-cos(w)*.2*g,y+.27*g,z-sin(w)*.2*g],[x,y+.27*g,z],[x+cos(w)*.2*g,y+.27*g,z+sin(w)*.2*g],[x+cos(w)*.4*g,y+.27*g,z+sin(w)*.4*g]]:[0,.2,.4,.6,.8].map(h=>[x,y+h*g,z]);B.rohr(p,t=>(.24+.06*sin(t*PI))*g,10,FA.alt,HOLZ,FA.dunkel);for(const i of [1,3]){const a=p[i],b=p[i-1];B.rohr([a.map((v,k)=>v+(b[k]-v)*.12),a.map((v,k)=>v-(b[k]-v)*.12)],.297*g,10,FA.rost,EISEN);}};
  for(const [x,z,g,ry,dy] of [[829.6,-9.6,.7,.2],[830.5,-9.4,.55,-.3],[829.8,-9.5,.5,.6,.7],[813.9,-8.8,.6,.1],[812.9,5.2,.65,.4],[842.6,6.2,.6,.3],[708.4,-7.2,.6,.3],[746,18.8,.7,1],[738.4,21.4,.55,.2]])kiste(x,z,g,ry,dy);for(const [x,z,g,l] of [[831.4,-9.2,1.1],[832.1,-8.7,1],[814.4,-9.6,1.05],[823.4,8.8,1,1],[739.4,24.8,1.1,1],[751.4,9.8,1,1],[716.8,-6.6,1,1]])fass(x,z,g,l);
  // ---- Feldlazarett: helle Planen auf Stangen, Tragen in Reihen, Tücher auf Leinen. Keine Waffe, kein Orange
  const plane=(x,z,b,l,ry,h)=>{const c=cos(ry),e=sin(ry),o=(u,v)=>[x+c*u+e*v,z-e*u+c*v];for(const u of [-1,0,1])for(const v of [-1,1]){const [a,d]=o(u*b/2,v*l/2);B.ton();B.rohr([[a,Y(a,d)-.2,d],[a+nah(-.05,.05),Y(a,d)+(v<0?h+.35:h),d]],.040,6,FA.holz,RINDE);}
    const y=Y(x,z),I=8,rr=[];for(let i=0;i<=I;i++)rr.push(Array.from({length:6},(_,j)=>{const u=(i/I-.5)*(b+.5),v=(j/5-.5)*(l+.5),dh=-.20*pow(sin(i/I*2*PI),2)-.10*sin(j/5*PI),[a,d]=o(u,v);return [a,y+(h+.06)+(.35)*(1-j/5)+dh+(i===0||i===I?-.10:0)+nah(-.02,.02),d];}));O.ton(.08);O.gitter(rr.slice().reverse(),FA.leinen,LEINEN,.6,.6);O.gitter(rr.map(q=>q.map(p=>[p[0],p[1]-.02,p[2]])),FA.tuch,LEINEN,.6,.6);
    // Fransen am vorderen Rand
    for(let i=0;i<7;i++){const [a,d]=o((i/6-.5)*b,l/2+.25);C.tuch(M4(a,y+h-.02,d,0,ry,0),b/6.4,nah(.18,.5),FELD.laken,{I:2,J:2,farbe:[.42,.42,.42],glut:.05,falten:.03,steif:.5});}};
  plane(839.4,-33.6,5.2,3.4,.06,2.15);plane(848.4,-31.4,4.6,3.2,-.12,2.05);
  for(const [x,z,w,k] of [[835.6,-37.8,.4,1.45],[844.2,-38.6,-.05,1.55],[852.2,-36.4,-.5,1.4]]){teil('zelt',x,z,w,k,[.50,.55,.66]);}
  const trage=(x,z,w,voll)=>{const y=Y(x,z)+.24,c=cos(w),e=sin(w);B.ton(.12);for(const v of [-1,1]){B.rohr([[x-c*1.15+e*v*.34,y,z+e*1.15+c*v*.34],[x+c*1.15+e*v*.34,y,z-e*1.15+c*v*.34]],.032,5,FA.holz,HOLZ,FA.holz);for(const u of [-.8,.8])B.quader([x+c*u+e*v*.34,y-.12,z-e*u+c*v*.34],[.05,.24,.05],w,0,FA.alt);}B.quader([x,y+.02,z],[1.8,.045,.66],w,0,FA.leinen,LEINEN);
    if(voll){const re=[];for(let i=0;i<=9;i++){const u=i/9,q=(u-.5)*1.72,h=[.03,.13,.15,.13,.11,.17,.20,.19,.16,.04][i],b=[.10,.17,.16,.19,.21,.24,.25,.14,.13,.06][i];re.push(Array.from({length:8},(_,j)=>{const a=j/7*PI,l=cos(a)*(b+.05*sin(i*3+j)),hh=y+.04+sin(a)*(h+.012*sin(i*5+j*2));return [x+c*q+e*l,hh,z-e*q+c*l];}));}B.gitter(re,(i,j)=>i>2&&i<6&&j>2&&j<6&&voll>1?FA.rot:FA.leinen,LEINEN,1.2,1.2);}};
  for(const [x,z,w,v] of [[837.4,-33.4,1.5,1],[838.9,-33.5,1.62,2],[840.4,-33.3,1.55,1],[841.8,-33.6,1.5,0],[846.8,-31.2,1.45,2],[848.3,-31.2,1.4,1],[849.8,-31,1.5,1],[836.6,-27.4,.25,1],[837.2,-25.4,.1,0],[849.6,-26.2,1.2,2],[899.5,-10.6,.7,1],[902.6,-12.6,.35,2],[913.8,-12.5,-.35,1],[917,-10.4,-.7,1],[896.8,3.6,-.5,1],[919,4,.5,2]])trage(x,z,w,v);
  sperre(839.6,-33.9,6,2.6);sperre(848.6,-31.7,5,2.4);
  // Wäscheleinen mit Binden und Laken
  const leine=(a,b,n,l0)=>{const A=[a[0],Y(...a)+2.1,a[1]],D=[b[0],Y(...b)+2,b[1]];for(const [p,q] of [[a,A],[b,D]]){B.ton();B.rohr([[p[0],Y(...p)-.2,p[1]],q],.045,6,FA.holz,RINDE);B.rohr([[p[0]-.3,q[1]-.08,p[1]],[p[0]+.3,q[1]-.05,p[1]]],.025,4,FA.holz,HOLZ);}const S=t=>[A[0]+(D[0]-A[0])*t,A[1]+(D[1]-A[1])*t-.35*sin(t*PI),A[2]+(D[2]-A[2])*t];B.rohr(Array.from({length:8},(_,k)=>S(k/7)),.010,3,FA.seil,SEIL);const ry=atan2(-(D[2]-A[2]),D[0]-A[0]);for(let i=0;i<n;i++){const t=(i+.7)/(n+.4);if(r()<.1)continue;const gr=i%3===l0;C.tuch(M4(...S(t),0,ry,0),gr?nah(.7,1.0):nah(.10,.20),gr?nah(.8,1.25):nah(.5,1.3),gr?FELD.laken:FELD.streifen(5+floor(r()*3)),{I:gr?5:1,J:gr?7:6,farbe:[.42,.42,.42],glut:.07,falten:gr?.05:.02});}};
  leine([834.6,-29.6],[840.2,-28.6],11,1);leine([845.6,-24.6],[851.4,-25.6],12,0);leine([846.4,-35.2],[850.4,-34.6],8,2);
  teil('trog',843.2,-26.8,.3,1,[1,.42,.26]);
  for(const [x,z] of [[842.4,-34.6],[835,-31.6],[851.4,-29.4],[845.2,-27.6]])teil('eimer',x,z,nah(0,6),1.25);teil('tisch',843.4,-36,.05,1);teil('karre',834.4,-23,.7,1.35);
  // Reihe frischer Gräber hinter dem Lazarett
  for(let i=0;i<7;i++){const x=851+i*1.65,z=-19.6-.5*sin(i*1.4),y=Y(x,z),w=nah(-.08,.08);const re=[];for(let a=0;a<=6;a++)re.push(Array.from({length:6},(_,j)=>{const q=j/5*PI,l=cos(q)*.42*(.7+.3*sin(a/6*PI)),h=sin(q)*.26*pow(sin(max(.04,a/6*.98+.01)*PI),.5);return [x+l+w*(a-3),y+h+nah(-.015,.015),z+a*.30];}));B.ton();B.gitter(re.reverse(),FA.lehm,ERDE,.7,.7);teil(i%3?'grabzeichen':'grabstein',x,z-.12,nah(-.2,.2),nah(1.05,1.35),1,nah(-.1,.1),nah(-.12,.12));}
  // Verkohlte Balken an den Brandstellen
  for(const [x,z,R] of BRAND)for(let i=0;i<8;i++){const w=nah(0,6.28),d=nah(.1,R*.5),a=nah(0,6.28),l=nah(.4,1.2),X=x+cos(w)*d,Z=z+sin(w)*d,y=Y(X,Z);B.ton(.4);B.rohr([[X-cos(a)*l,y+nah(0,.15),Z-sin(a)*l],[X,y+nah(.08,.3),Z],[X+cos(a)*l,y+nah(.1,.55),Z+sin(a)*l]],(t,q)=>nah(.05,.09)*(1-.35*t),6,FA.kohle,RINDE,FA.kohle);}
  // Straße der Masken: verschieden große Masken, manche schief, manche zu zweit an einem Pfahl
  MASKEN.forEach(([x,z,h],i)=>{const y=Y(x,z),ne=nah(-.07,.07);B.ton(.2);B.rohr([[x,y-.3,z],[x+ne*h*.5+.03,y+h*.5,z-.02],[x+ne*h,y+h+nah(0,.25),z-.06]],(t,w)=>nah(.040,.055)*(1+.15*sin(w*2+t*5)),6,FA.dunkel,RINDE);if(i%2)B.rohr([[x-.22,y+h-.42,z-.05],[x+.2,y+h-.34,z-.05]],.022,4,FA.dunkel,HOLZ);const k=nah(.78,1.35);C.tuch(M4(x+ne*h,y+h-.1,z,0,0,nah(-.22,.22)),.52*k,.78*k,FELD.maske(floor(r()*6)),{I:5,J:5,farbe:[.40,.39,.37],glut:.05,maske:[x+ne*h,z]});
   if(i%5===2)C.tuch(M4(x+ne*h*.6,y+h*.52,z+.02,0,0,nah(-.3,.3)),.40,.60,FELD.maske(floor(r()*6)),{I:4,J:4,farbe:[.32,.31,.30],glut:.03,maske:[x+ne*h*.6,z]});if(i%3===0)C.tuch(M4(x+ne*h,y+h-.40,z-.02,0,nah(-1,1),0),.13,nah(.5,1.1),FELD.streifen(floor(r()*5)),{I:1,J:5});});
  // Seile um Ysoldes Platz, voller Gelübdetücher
  const SCHNUR=[];for(const [a,b,n] of [[-1.25,1.25,7],[2.0,2.75,3],[-2.75,-2.0,3]])for(let i=0;i<n;i++){const w=a+(b-a)*i/(n-1);SCHNUR.push([908+sin(w)*13.6,-2-cos(w)*(abs(w)>1.5?11:12.4),2.5+.35*sin(i*2.3),i===0]);}
  const seil=(a,b,t)=>[a[0]+(b[0]-a[0])*t,(Y(a[0],a[1])+a[2])*(1-t)+(Y(b[0],b[1])+b[2])*t-.75*sin(t*PI),a[1]+(b[1]-a[1])*t];
  SCHNUR.forEach((a,i)=>{const [x,z,h]=a,y=Y(x,z);B.ton();B.rohr([[x,y-.3,z],[x+.04,y+h*.5,z],[x,y+h,z]],.06,6,FA.dunkel,RINDE);const q=SCHNUR[i+1];if(!q||q[3])return;B.rohr(Array.from({length:7},(_,k)=>seil(a,q,k/6)),.013,3,FA.seil,SEIL);for(let k=1;k<13;k++){if(r()<.14)continue;const [X,Yy,Z]=seil(a,q,k/13);C.tuch(M4(X,Yy,Z,0,atan2(-(q[1]-a[1]),q[0]-a[0])+nah(-.4,.4),0),nah(.12,.26),nah(.4,1.25),FELD.streifen(floor(r()*(k%3?5:8))),{I:2,J:5,glut:.26,schmal:nah(-.2,.4),falten:.03});}});
  // Fertige Bauteile: Wagen (umgestürzt, zerbrochen), Räder, Grabzeichen
  for(const [x,z,rz,ry,rx,k,ton] of [[752,7.4,.25,2.2,0,1,1],[740,22,1.25,.4,0,1.05,.8],[736,-13,.05,-.7,.35,1,.9],[844.4,8.4,.18,1.1,0,.95,1],[866,-6.8,.1,2.6,-.3,1,.45],[811.4,-15.4,0,.3,.12,1,1],[744.6,26.2,.06,1.5,.5,1.1,.9],[713.4,-10.2,1.4,-.5,0,1,.7]]){B.ton(.1);B.teil(t.wagen,M4(x,Y(x,z)+.02+abs(sin(rz))*.55,z,rx,ry,rz,k),ton);if(messen(x,z).raum>-.5)sperre(x-sin(ry)*1.1,z-cos(ry)*1.1,abs(cos(ry))*2+abs(sin(ry))*3.6,abs(sin(ry))*2+abs(cos(ry))*3.6,.05);}
  for(const [x,z,rz,k] of [[709,6,1.4,1.3],[737.5,-9.6,1.3,1.1],[755.2,6,.35,1.35],[771,-7.6,1.5,1.2],[826.5,9.8,.2,1.3],[848,5.6,1.45,1.15],[869,-8.5,.4,1.25],[743,21.6,1.4,1.4],[889,8,1.4,1.2],[731,6.4,1.5,1.2]])teil('rad',x,z,x,k,nah(.7,1.1),0,rz,rz>1?.12:-.08);
  for(let i=0;i<74;i++){const x=nah(706,936),z=nah(-34,20);if(!frei(x,z,.6)||messen(x,z).raum<-3||hypot(x-842,z+29)<9)continue;teil('grabzeichen',x,z,nah(-.5,.5),nah(.9,1.6),nah(.7,1.2),nah(-.16,.16),nah(-.22,.22),-.06);}
  for(const [x,z,w] of [[775.2,-40.1,-.15],[758.6,-45.6,.25],[853,-13.8,0],[855.2,-14.2,.1],[857.4,-13.8,-.1],[859.7,-14.4,.05]])teil('grabstein',x,z,w,nah(1.05,1.25),1,0,w*.4,-.05);
  for(const [x,z] of [[776.6,-39.4],[851.5,-17],[741.8,20.2],[815.8,6]]){teil('schaufel',x,z,nah(0,6),1.15,1,nah(-.25,.25),.1,.18);}
  waffe(B,ORTE.pferd[0]+1.5,ORTE.pferd[1]-.6,1,1.3,.1);C.tuch(M4(ORTE.pferd[0]+1.5,Y(ORTE.pferd[0]+1.5,ORTE.pferd[1]-.6)+1.0,ORTE.pferd[1]-.55,0,.2,0),.26,.95,FELD.streifen(0),{I:2,J:6,glut:.3});
 }
 // Verbrannte Bäume und der Gelübdebaum hinter Ysolde
 function baeume(B,C){
  // Die Kamera steht rund 10 m südlich vom Helden: Was dort stünde, würde ihn verdecken. Die Zufallszahlen laufen weiter, damit sonst alles bleibt
  const davor=(x,z)=>{for(let k=2;k<=11;k+=1.5)for(const d of [-1.2,0,1.2])if(messen(x+d,z-k).raum>.35)return true;return false;};
  const G=Q.baum,bl=[],formen=[G.form(0,2),G.form(1,2),G.form(2,1),G.form(3,1),G.form(5,1)];
  for(let i=0;i<3000&&bl.length<66;i++){const x=nah(696,944),z=nah(-46,30),m=messen(x,z);if(m.raum>-1.2||m.raum<-9||z>20||bl.some(q=>hypot(q[0]-x,q[1]-z)<6.2)||hypot(x-908,z+17)<9)continue;if(messen(x,z-4).raum>messen(x,z+4).raum&&r()<.8)continue;bl.push([x,z]);const nr=m.raum<-4?floor(r()*2):floor(r()*5);const M=M4(x,Y(x,z)-.1,z,nah(-.12,.12),nah(0,6),nah(-.12,.12),nah(.55,.95));if(davor(x,z))continue;B.ton(.3);B.form(formen[nr],M,[.030,.028,.028],RINDE);}
  for(const g of formen)g.dispose();
  const X=908,Z=-17.6,g=G.form(0),M=M4(X,Y(X,Z)-.2,Z,0,1.1,0,1.7);B.ton(0);B.form(g,M,[.052,.044,.040],RINDE);const p=g.attributes.position,v=V3(),L=[];for(let i=0;i<9000&&L.length<240;i++){v.fromBufferAttribute(p,floor(r()*p.count)).applyMatrix4(M);const d=hypot(v.x-X,v.z-Z);if(v.y-Y(X,Z)<2.2||d<1||v.y>14||L.some(q=>hypot(q[0]-v.x,q[1]-v.y,q[2]-v.z)<.28))continue;L.push([v.x,v.y,v.z]);}
  L.forEach(([x,y,z],i)=>C.tuch(M4(x,y,z,0,nah(-1.2,1.2),0),nah(.10,.28),nah(.5,1.5),FELD.streifen(floor(r()*(i%4?5:8))),{I:1,J:5,glut:.30,schmal:nah(-.2,.5),falten:.03}));g.dispose();}

 // ---------- Spiegelbild in den Pfützen: dieselben Netze, dunkel und klein, von unten gesehen ----------
 let sp=null;
 function spiegelBauen(karte){
  const kopf='attribute vec4 farbe;varying vec3 c;varying float d;uniform float boden82;',ende='c=mix(c,vec3(.105,.112,.125),1.-exp(-d*d*.0007));';
  const fest=new T.ShaderMaterial({uniforms:{zeit:U.zeit,brand:U.brand,blitz:U.blitz},vertexShader:'attribute vec4 farbe;varying vec3 c;'+GLUT+'uniform float blitz;void main(){vec3 f=farbe.rgb/255.;f*=f;c=f*(.55+.5*max(0.,-normal.y)+.35*max(0.,normal.z))*(1.+blitz*1.6)+glut82(position,normal)*(f*3.+.02);vec4 v=viewMatrix*vec4(position,1.);c=mix(vec3(.10,.107,.12),c,exp(-dot(v.xyz,v.xyz)*.0007));gl_Position=projectionMatrix*v;}',fragmentShader:'varying vec3 c;void main(){gl_FragColor=vec4(c,1.);}'});
  const tuch=new T.ShaderMaterial({uniforms:{zeit:U.zeit,held:U.held,karte:{value:karte},blitz:U.blitz},side:T.DoubleSide,vertexShader:WIND+'uniform float blitz;varying vec2 u;varying float d;void main(){vec3 t=position,n=normal;weh82(t,n);u=uv;vF=vec4(farbe.rgb/255.*farbe.rgb/255.,farbe.a/255.)*(1.+blitz);vec4 v=viewMatrix*vec4(t,1.);d=exp(-dot(v.xyz,v.xyz)*.0007);gl_Position=projectionMatrix*v;}',fragmentShader:'uniform sampler2D karte;varying vec4 vF;varying vec2 u;varying float d;void main(){vec4 k=texture2D(karte,u);if(k.a<.45)discard;gl_FragColor=vec4(mix(vec3(.10,.107,.12),k.rgb*vF.rgb*2.2,d),1.);}'});
  const rt=new T.WebGLRenderTarget(512,256,{depthBuffer:true,type:T.UnsignedByteType});rt.texture.generateMipmaps=false;const cam=new T.PerspectiveCamera();const welt=new T.Scene(),helden=new T.Scene();for(const q of [welt,helden]){q.matrixWorldAutoUpdate=false;}helden.overrideMaterial=new T.MeshBasicMaterial({color:0x2a2f38});
  const teile=[];for(const [l,m] of [[netzFest,fest],[netzTuch,tuch]])for(const o of l){const q=new T.Mesh(o.geometry,m);q.matrixAutoUpdate=false;const b=o.geometry.boundingSphere;teile.push([q,b.center.x,b.center.z,b.radius]);}
  sp={rt,cam,welt,helden,teile,fest,tuch,takt:0,M:new T.Matrix4().set(.5,0,0,.5,0,.5,0,.5,0,0,.5,.5,0,0,0,1)};U.spiegel.value=rt.texture;}
 const spN=new T.Vector3(),spZ=new T.Vector3();
 function spiegeln(held){const R=Q.renderer,K=Q.kamera;if(!sp||!R||!K||Q.wenig?.()){U.spiegelAn.value=0;return;}if(sp.takt++&1)return;
  const h=boden(held.x,held.z)-.06,c=sp.cam;c.fov=K.fov;c.aspect=K.aspect;c.near=.3;c.far=60;c.updateProjectionMatrix();K.getWorldDirection(spZ);spZ.multiplyScalar(10).add(K.position);c.position.set(K.position.x,2*h-K.position.y,K.position.z);spZ.y=2*h-spZ.y;c.up.set(0,-1,0);c.lookAt(spZ);c.updateMatrixWorld();c.matrixWorldInverse.copy(c.matrixWorld).invert();
  U.spiegelM.value.copy(sp.M).multiply(c.projectionMatrix).multiply(c.matrixWorldInverse);
  const l=[];for(const [q,x,z,r1] of sp.teile)if(abs(x-held.x)-r1<13&&z-held.z+r1>-20&&z-held.z-r1<3)l.push(q);sp.welt.children=l;sp.helden.children=(Q.figuren?.()||[]).filter(g=>g?.visible&&abs(g.position.x-held.x)<14).slice(0,4);
  const vor=R.getRenderTarget(),auto=R.autoClear,ton=R.toneMapping,F=R.getClearColor(new T.Color()),a=R.getClearAlpha();R.setRenderTarget(sp.rt);R.setClearColor(0,0);R.autoClear=false;R.clear();R.render(sp.welt,c);R.render(sp.helden,c);R.setRenderTarget(vor);R.setClearColor(F,a);R.autoClear=auto;sp.welt.children=[];sp.helden.children=[];U.spiegelAn.value=1;}

 // ---------- Spritzer: Schlamm und Wasser bei Tritten und Hieben, Glut bei gefallenen Gegnern. Ein Zeichenaufruf ----------
 const SN=140;let spritz=null,spN0=0,spBis=0;
 function spritzerBauen(){const q=new T.InstancedBufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));q.setIndex([0,1,2,2,1,3]);const a=n=>{const x=new T.InstancedBufferAttribute(new Float32Array(SN*4),4);x.setUsage(T.DynamicDrawUsage);q.setAttribute(n,x);return x;};
  spritz={ort:a('ort'),zug:a('zug'),wert:a('wert')};for(let i=0;i<SN;i++)spritz.wert.setXYZW(i,-99,1,0,0);q.instanceCount=SN;
  const m=new T.Mesh(q,new T.ShaderMaterial({uniforms:{uhr:{value:0},blitz:U.blitz},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
   vertexShader:'attribute vec4 ort,zug,wert;uniform float uhr;varying vec2 q;varying vec3 k;void main(){float t=(uhr-wert.x)/wert.y;q=position.xy;k=vec3(t,wert.z,ort.w);if(t<0.||t>=1.){gl_Position=vec4(2.,2.,2.,1.);return;}float s=t*wert.y;bool glut=wert.z>1.5;vec3 v=zug.xyz,p=ort.xyz+v*s+(glut?vec3(.25*sin(s*5.+ort.w*40.),0.,.2*cos(s*4.+ort.w*30.)):vec3(0.,-4.9*s*s,0.));vec4 A=viewMatrix*vec4(p,1.),B=viewMatrix*vec4(p-(glut?vec3(0.):(v+vec3(0.,-9.8*s,0.))*.035),1.);vec2 d=A.xy-B.xy;float L=length(d);d=L>1e-4?d/L:vec2(0.,1.);float g=zug.w*(wert.z>.5&&!glut?1.+t*2.4:1.);A.xy+=(vec2(-d.y,d.x)*q.x+d*q.y)*g+d*q.y*(wert.z<.5?L:0.);gl_Position=projectionMatrix*A;}',
   fragmentShader:'uniform float blitz;varying vec2 q;varying vec3 k;void main(){float r=length(q);if(r>1.)discard;float a=1.-k.x;if(k.y>1.5){float i=(exp(-r*r*7.)*1.5+exp(-r*r*2.)*.25)*a;gl_FragColor=vec4(vec3(1.,.36,.09)*i*1.5,i*.2);}else if(k.y>.5){float i=(1.-r*r)*a*a*.26;gl_FragColor=vec4(vec3(.085,.088,.095)*(1.+blitz*1.5)*i,i);}else{float i=smoothstep(1.,.35,r)*min(1.,a*2.);vec3 c=mix(vec3(.030,.023,.018),vec3(.20,.22,.25),step(.62,k.z)*.7);gl_FragColor=vec4(c*(1.+blitz*1.5)*i,i);}}'}));
  m.name='Spritzer';m.frustumCulled=false;m.renderOrder=5;m.visible=false;m.userData.ohneSchatten82=m.userData.eigen82=true;spritz.netz=m;wurzel.add(m);}
 // sorte: 0 Tropfen aus Schlamm und Wasser, 1 Dunst, 2 Glut
 function stueck(x,y,z,vx,vy,vz,gross,dauer,sorte){if(!spritz)return;const i=spN0++%SN,u=U.zeit.value;spritz.ort.setXYZW(i,x,y,z,Math.random());spritz.zug.setXYZW(i,vx,vy,vz,gross);spritz.wert.setXYZW(i,u,dauer,sorte,0);spritz.ort.needsUpdate=spritz.zug.needsUpdate=spritz.wert.needsUpdate=true;spBis=max(spBis,u+dauer);spritz.netz.visible=true;}
 const zz=Math.random;
 function wirbel(x,y,z,n=8,k=1){if(!spritz)return;y=boden(x,z);const nass=wasserTiefe(x,z)>0;for(let i=0;i<min(24,n);i++){const w=zz()*6.283,v=(.7+1.5*zz())*k;stueck(x+cos(w)*.18*k,y+.05,z+sin(w)*.18*k,cos(w)*v,(1.5+2.3*zz())*(.7+.3*k),sin(w)*v,(nass?.022:.028)+.022*zz(),.42+.3*zz(),0);}for(let i=0;i<min(6,1+n/5);i++){const w=zz()*6.283;stueck(x+cos(w)*.3*k,y+.18,z+sin(w)*.3*k,cos(w)*.5*k,.35+.3*zz(),sin(w)*.5*k,.26*k,.7+.4*zz(),1);}}
 function gluehen(x,z,n=8){if(!spritz)return;const y=boden(x,z);for(let i=0;i<min(26,4+n);i++){const w=zz()*6.283,R=.15+.7*zz();stueck(x+cos(w)*R,y+.1+.9*zz(),z+sin(w)*R,.25+.5*zz(),.5+.9*zz(),.15*cos(w),.030+.035*zz(),1.1+1.3*zz(),2);}}

 // ---------- Auf- und Abbau ----------
 async function bauen(){
  if(wurzel)return;const pause=()=>new Promise(j=>setTimeout(j,0)),A='./assets/aschefelder/';
  const lade=async u=>{const t=await Q.lader(A+u);t.wrapS=t.wrapT=T.RepeatWrapping;t.anisotropy=4;t.needsUpdate=true;bilder.push(t);return t;};
  const [schlamm,asche,stoffe,t]=await Promise.all([lade('schlamm.webp'),lade('asche.webp'),stoffBild(A+'stoffe.webp'),teileLaden(A+'teile.bin')]);bilder.push(stoffe);
  s=90211;rausch=rauschBild();bilder.push(rausch);wurzel=new T.Group();wurzel.name='Aschefelder';HIND.length=0;
  for(const m of bodenNetze(bodenStoff({schlamm,asche})))wurzel.add(m);await pause();
  const B=sammler(T,16,12,r),O=sammler(T,40,48,r),C=tuecher();graben(B,t);await pause();truemmer(B,C,t,O);await pause();baeume(B,C);await pause();
  netzFest=[...B.fertig(festStoff({stoffe}),'Trümmer'),...O.fertig(festStoff({stoffe},true),'Zelte')];for(const m of netzFest){m.castShadow=false;m.geometry.computeBoundingBox();wurzel.add(m);}wurzel.userData.werfer82=netzFest.map(m=>{const b=m.geometry.boundingBox;return [m,b.min.x,b.max.x,b.min.z,b.max.z,m.geometry.index.count/3];});const karte=tuchBild();bilder.push(karte);netzTuch=C.fertig(tuchStoff(karte));for(const m of [...netzTuch,...netzFest.filter(m=>m.material.transparent)])m.renderOrder=1;for(const m of netzTuch)wurzel.add(m);spiegelBauen(karte);await pause();
  flammenNetz(BRAND.map(([x,z,R])=>[x,Y(x,z)+.05,z,R>2.9?1.4:.95]));W=wetter(T,U,{rausch,wurzel,r,nah});spritzerBauen();
  zellen=[];for(const o of wurzel.children)if(o.isMesh&&!o.userData.eigen82){const q=o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere);zellen.push([o,q.center.x,q.center.z,q.radius]);o.matrixAutoUpdate=false;}
  if(!hindernisse){hindernisse=true;for(const o of HIND)Q.hindernis?.(o);}
  Q.scene.add(wurzel);wurzel.updateMatrixWorld(true);
 }
 function abbauen(){if(!wurzel)return;wurzel.removeFromParent();const M=new Set();wurzel.traverse(o=>{o.geometry?.dispose();for(const m of [].concat(o.material||[]))M.add(m);});for(const m of M)m.dispose();for(const t of bilder)t.dispose();if(sp){sp.rt.dispose();sp.fest.dispose();sp.tuch.dispose();sp.helden.overrideMaterial.dispose();sp=null;}U.spiegelAn.value=0;bilder=[];zellen=[];netzFest=[];netzTuch=[];wurzel=null;W=null;rausch=null;spritz=null;U.blitz.value=U.glanz.value=0;}
 // ---------- Je Bild ----------
 let steht=false;
 function tick(dt,held){if(!wurzel)return;if(!steht)U.zeit.value=(U.zeit.value+dt)%3600;U.held.value.copy(held);W.tick(dt,held,steht);if(spritz.netz.visible){spritz.netz.material.uniforms.uhr.value=U.zeit.value;if(U.zeit.value>spBis+.1)spritz.netz.visible=false;}
  if(Q.licht?.blitz){Q.licht.blitz.b=U.blitz.value;Q.licht.blitz.g=U.glanz.value;Q.licht.blitz.ort.copy(U.blitzOrt.value);}
  if(!steht&&Q.regie?.()!==false)W.regie(dt,held,Q.donner);
  const weit=Q.weit?.()||44;for(const [o,x,z,R] of zellen){const dx=abs(x-held.x)-R,dz=z-held.z;o.visible=dx<weit*.68&&dz+R>-weit&&dz-R<11;}spiegeln(held);}
 return {bauen,abbauen,tick,U,boden,begehbar,wirbel,gluehen,blitzWert:()=>U.blitz.value,blitz:(...a)=>W?.blitz(...a),get wetter(){return W;},get wurzel(){return wurzel;},get zellen(){return zellen;},get hindernisse(){return HIND;},halt(t){steht=t!==false;if(typeof t==='number')W?.setzen(t);}};
}
