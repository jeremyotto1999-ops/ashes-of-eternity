// Der Rote Wald der verlorenen Seelen (Gebiet 3, Entwurf, Plan in WALD.md).
//
// Alles steht unter einer einzigen Gruppe. bauen() legt sie beim Betreten an, abbauen() gibt beim Verlassen jede
// Geometrie, jede Textur und jeden Shader wieder frei. Der Wald liegt nie zusammen mit einem anderen Gebiet im Speicher.
//
// Lilien: Die Kamera schaut im Spiel immer im selben Winkel (34 Grad). Darum ist jedes Büschel ein Bild der echten
// Blume (CC0, ffish.asia / floraZia.com), aus genau diesem Winkel gerendert, auf einer stehenden Karte aus zwei Dreiecken.
// Zehntausende Blüten kosten so weniger als ein einziger Gegner. Wind, Ausweichen und Glühen rechnet der Shader.
// Kein Licht kommt in die Szene. Blau leuchtet nur das Aschenfeuer.
import {waldOrte,RIEGEL,WEISS} from './wald-orte.js';
const {sin,cos,PI,min,max,hypot,floor,abs,exp}=Math;
export const WEST=396,OST=628;
export const da=x=>x>380;
// Wege: x, z, halbe Breite des grauen Wegs, wie weit man sich vom Weg entfernen darf
export const WEGE=[
 // Hauptweg: Waldrand, Meer der Lilien, Lichtung der Namen, Jagdpfad, Rote Lichtung, Waldsaum
 [[399,1.2,1.5,5],[405,1.6,1.5,7],[412,-1.4,1.15,9],[420,.8,1.1,11],[428,3.2,1.1,12],[437,.4,1.15,12],[446,-2.8,1.1,10],[455,-1,1.1,7],[463,.2,1.1,5.5],[474,1.2,1.05,5],[486,-.6,1.05,5],[497,.6,1.2,6.5],[506,0,1.5,9.5],[516,.8,2.2,11],[526,-.6,1.5,9.5],[534,-1,1.2,6.5],[545,.3,1.15,5],[556,.8,1.15,5],[568,-.6,1.15,6],[579,0,1.3,6.5],[584,0,2.6,10.5],[591,0,4.6,12.5],[598,0,2.6,10.5],[604,.2,1.3,6],[613,.8,1.5,7],[621,.4,1.2,5],[634,-1.5,1.1,4]],
 // Weberschlucht im Norden, unten der Kessel der Webmutter
 [[446,-2.8,1.1,10],[452,-10,.9,5.5],[459,-17,.85,5],[468,-23,.85,5.5],[477,-28.5,1.6,8.5],[484,-30,2.2,10],[491,-27.5,1.3,7.5],[498,-20,.85,5],[504,-11,.9,5.5],[511,-3,1.1,9]],
 // Hängender Hain im Süden
 [[455,-1,1.1,7],[460,8,.85,5.5],[468,16,.85,7],[479,19.5,.9,8],[490,18,.9,7.5],[500,11,.85,6],[509,4,1.1,9]],
 // Zu Durnhelm: fast kein Weg, nur die Lichter zeigen ihn
 [[477,19.5,.2,5],[474.5,27,.25,2.5],[478.5,33,.3,2.6],[480,39,1.3,5.8]],
 // Jagdpfad über den Norden, am Hochsitz vorbei
 [[531,-1,1.2,8],[538,-10,.95,5.5],[547,-18,.95,6.5],[557,-21,1,7.5],[567,-17,.95,6.5],[574,-8,1,5.5],[580,-1,1.3,6]],
];
const NORD=-44,SUED=46;
const klemm=(a,u,o)=>a<u?u:a>o?o:a,glatt=(a,b,x)=>{const t=klemm((x-a)/(b-a),0,1);return t*t*(3-2*t);};
const TEILE=WEGE.flatMap(w=>w.slice(1).map((b,i)=>[w[i],b]));
// Nur die Stücke in der Nähe zählen: je 8 Meter eine kurze Liste
const FELD=new Map(),teileBei=x=>{const k=floor(x/8);let l=FELD.get(k);if(!l){l=TEILE.filter(([a,b])=>min(a[0],b[0])<k*8+36&&max(a[0],b[0])>k*8-28);FELD.set(k,l);}return l;};
// Abstand zum Rand des grauen Wegs und Spielraum bis zur Grenze (negativ: außerhalb)
const mass={weg:0,raum:0};
function messen(x,z){let weg=99,raum=-99;for(const [a,b] of teileBei(x)){const dx=b[0]-a[0],dz=b[1]-a[1],t=klemm(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1),d=hypot(x-a[0]-dx*t,z-a[1]-dz*t);weg=min(weg,d-(a[2]+(b[2]-a[2])*t));raum=max(raum,a[3]+(b[3]-a[3])*t-d);}mass.weg=weg;mass.raum=raum;return mass;}
const welle=(x,z)=>.5+.25*sin(x*.31+1.7*sin(z*.23))+.25*sin(z*.37-x*.17+1.3*sin(x*.13));
export function boden(x,z){const m=messen(x,z),w=glatt(.2,4.5,m.weg);return (welle(x,z)-.35)*.55*w+glatt(0,-7,m.raum)*(1.1+.9*welle(x*1.7,z*1.4));}
export function begehbar(x,z){return x>399.4&&x<621&&messen(x,z).raum>.35;}
export const raumBei=(x,z)=>messen(x,z).raum;

export function roterWald(T,Q){
 // Q: scene, lader(url)->Promise<Texture>, hindernis(o), feuer: [[x,z]], brennt(i), wenig()
 let s=40471;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296),nah=(a,b)=>a+(b-a)*r(),glocke=()=>(r()+r()+r()-1.5)/1.5;
 const V4=n=>Array.from({length:n},()=>new T.Vector4(0,-99,0,0));
 const U={zeit:{value:0},figur:{value:V4(8)},glut:{value:V4(6)},feuer:{value:new T.Vector4(0,-99,0,0)},held:{value:new T.Vector3()}};
 const ORT=waldOrte(T,{boden,messen,U,offen:id=>Q.offen?.(id),nah,licht:Q.licht});
 let wurzel=null,bilder=[],netze=[],hindernisse=false;const seelen=[];

 // ---------- Feste Orte ----------
 const BOEGEN=[[413.4,-1.2,2.7,3.3,1.42],[447.5,-2.6,2.8,3.5,1.7],[500.5,.3,2.9,3.6,1.6],[531.5,-1,2.9,3.6,1.5],[579.5,0,3.1,4,1.57],[606,.3,2.8,3.5,1.6]]; // x, z, halbe Weite, Höhe, Drehung
 const RIESE=[591,-10,2.35,.7,2]; // der Baum über der Roten Lichtung
 const baeume=[],raster=new Map(),seelRaster=new Map(),fach=(R,x,z)=>R.get(floor(x/6)*1000+floor(z/6)),legRein=(R,q)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(floor(q[0]/6)+i)*1000+floor(q[1]/6)+j;if(!R.has(k))R.set(k,[]);R.get(k).push(q);}};
 // am Rand dicht, im Feld vereinzelt, nie im Weg und südlich des Wegs nur weit weg. Erst beim ersten Betreten gerechnet
 function pflanzen(){
  if(baeume.length)return;s=40471;const setze=b=>{baeume.push(b);legRein(raster,b);};setze(RIESE);
  const gut=(x,z,a)=>(fach(raster,x,z)||[]).every(b=>hypot(b[0]-x,b[1]-z)>a);
  for(let i=0;i<30000&&baeume.length<1080;i++){const x=nah(WEST-8,OST+16),z=nah(NORD,SUED),m=messen(x,z),innen=m.raum>0;
   if(m.weg<1.9||m.raum<-11||x>577&&x<606&&m.raum>-1.2||BOEGEN.some(b=>hypot(b[0]-x,b[1]-z)<4.4)||ORT.sperrt(x,z))continue;
   // „südlich“ heißt: der Weg liegt nördlich davon, die Kamera schaut dort hindurch
   const suedlich=messen(x,z-4).raum>messen(x,z+4).raum;const M=messen(x,z);
   if(innen){if(suedlich||r()>.05||!gut(x,z,5.9))continue;}
   else if(suedlich&&(M.raum>-1.6||r()>.45)||!gut(x,z,M.raum>-4?2.7:4.2))continue;
   setze([x,z,nah(.78,1.24)*(innen?1.12:1),nah(0,6.283),r()*4|0]);}
  for(const [x,z,h] of ORT.LICHTER){const q=[x,z,h,-1];seelen.push(q);legRein(seelRaster,q);}
  for(let i=0;i<12000&&seelen.length<190;i++){const x=nah(404,OST+4),z=nah(NORD+6,SUED-4),m=messen(x,z);if(m.weg<1||m.raum<-7||x>582&&x<600&&abs(z)<9||hypot(x-477,z-31)<9||(fach(seelRaster,x,z)||[]).some(q=>hypot(q[0]-x,q[1]-z)<4.2))continue;const q=[x,z,nah(.75,1.7),r()];seelen.push(q);legRein(seelRaster,q);}
 }
 const schein=(x,z)=>{let l=0;for(const q of fach(seelRaster,x,z)||[]){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<20)l+=1/(1+d*.9);}return min(1,l);};
 const unterBaum=(x,z)=>{let d=9;for(const b of fach(raster,x,z)||[])d=min(d,hypot(b[0]-x,b[1]-z)/b[2]);return d;};

 // ---------- Kahle Bäume: krumm, tief verzweigt, die Kamera sieht nur die unteren fünf Meter ----------
 function baumform(nr,fern=false,grob=false){
  let q=977+nr*7919;const z=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296),n=(a,b)=>a+(b-a)*z();
  const p=[],uv=[],ix=[];
  const rohr=(pk,rad,seiten)=>{const start=p.length/3;let lang=0;for(let i=0;i<pk.length;i++){const a=pk[max(0,i-1)],b=pk[min(pk.length-1,i+1)],d=new T.Vector3(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize(),h=abs(d.y)>.92?new T.Vector3(1,0,0):new T.Vector3(0,1,0),e=new T.Vector3().crossVectors(d,h).normalize(),f=new T.Vector3().crossVectors(d,e);if(i)lang+=hypot(pk[i][0]-pk[i-1][0],pk[i][1]-pk[i-1][1],pk[i][2]-pk[i-1][2]);
    for(let k=0;k<=seiten;k++){const w=k/seiten*2*PI,R=rad[i]*(seiten>5?1+.16*sin(w*3+i*.6+nr)+.09*sin(w*5-i):1),c=cos(w)*R,g=sin(w)*R;p.push(pk[i][0]+e.x*c+f.x*g,pk[i][1]+e.y*c+f.y*g,pk[i][2]+e.z*c+f.z*g);uv.push(k/seiten*(seiten>5?2:1),lang*.55);}}
   for(let i=0;i<pk.length-1;i++)for(let k=0;k<seiten;k++){const a=start+i*(seiten+1)+k,b=a+seiten+1;ix.push(a,b,a+1,a+1,b,b+1);}};
  const ast=(o,d,l,R,tief)=>{const N=[7,4,3,2][tief],pk=[o],rad=[R];let c=o,v=d.slice();for(let i=1;i<=N;i++){const wirr=[.24,.46,.55,.5][tief];v=[v[0]+n(-wirr,wirr),v[1]+n(-wirr,wirr)*.7+(tief===1?.10:tief?.05:.12),v[2]+n(-wirr,wirr)];const L=hypot(...v);v=v.map(x=>x/L);c=[c[0]+v[0]*l/N,c[1]+v[1]*l/N,c[2]+v[2]*l/N];pk.push(c);rad.push(max(.006,R*(1-i/N*(tief?.86:.62))));
    if(tief<3&&(tief||i>1&&i<7)){const wie=tief===0?(i===3?2:1):fern?0:tief===1?(i===1?0:i===4?2:1):i>1?1:0;for(let k=0;k<wie;k++){const w=n(0,6.283),hoch=n(-.12,.62),w2=[cos(w),hoch,sin(w)],mi=tief?.55:.2,e=[w2[0]*(1-mi)+v[0]*mi,w2[1]*(1-mi)+v[1]*mi,w2[2]*(1-mi)+v[2]*mi],E=hypot(...e);ast(c,e.map(x=>x/E),l*[.46,.55,.6][tief]*n(.6,1.1),rad[i]*[.52,.6,.62][tief],tief+1);}}}
   if(!grob||tief<3)rohr(pk,rad,grob?[6,3,3][tief]:[fern?6:8,fern?3:4,3,3][tief]);};
  const H=n(5.2,6.6),R=n(.24,.36);ast([0,-.15,0],[n(-.2,.2),1,n(-.12,.12)],H,R,0);
  // Wurzeln
  const wz=fern?4:6+(z()*2|0);for(let k=0;k<wz;k++){const w=(k+n(-.25,.25))/wz*6.283,l=n(.9,2.1),pk=[],rad=[];let a=w;for(let i=0;i<5;i++){const t=i/4;a+=n(-.22,.22);pk.push([cos(a)*(R*.35+t*l),.42*(1-t)*(1-t)-.05-.10*t+.05*sin(t*7+k),sin(a)*(R*.35+t*l)]);rad.push(R*(.52-.43*t));}rohr(pk,rad,grob?3:5);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();return g;
 }
 // Was zwischen Kamera und Held steht, löst sich in feines Raster auf
 const DURCH=`{vec3 a82=held-cameraPosition,b82=ort82-cameraPosition;float t82=dot(b82,a82)/dot(a82,a82);
  if(t82<.985){float d82=length(b82-a82*min(t82,1.))/(.62+2.3*(1.-t82)),k82=smoothstep(.72,1.12,d82);if(k82<.99&&fract(52.9829189*fract(dot(floor(gl_FragCoord.xy),vec2(.06711056,.00583715))))>k82)discard;}}`;
 function durchsicht(m,extra=''){m.onBeforeCompile=q=>{q.uniforms.held=U.held;q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 ort82;').replace('#include <project_vertex>',`#include <project_vertex>
  {vec4 o82=vec4(transformed,1.);
  #ifdef USE_INSTANCING
  o82=instanceMatrix*o82;
  #endif
  ort82=(modelMatrix*o82).xyz;}`);q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 ort82;uniform vec3 held;').replace('#include <clipping_planes_fragment>','#include <clipping_planes_fragment>\n'+DURCH).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+extra);};m.customProgramCacheKey=()=>'wald82'+extra.length;return m;}

 // ---------- Lilien ----------
 function lilienNetz(l,mat){
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-.5,0,0,.5,0,0,-.5,.5,0,.5,.5,0,-.5,1,0,.5,1,0],3));g.setIndex([0,1,2,2,1,3,2,3,4,4,3,5]);
  const ort=new Float32Array(l.length*4),art=new Float32Array(l.length*4);l.forEach((p,i)=>{ort.set(p.slice(0,4),i*4);art.set(p.slice(4),i*4);});
  g.setAttribute('ort',new T.InstancedBufferAttribute(ort,4));g.setAttribute('art',new T.InstancedBufferAttribute(art,4));g.instanceCount=l.length;
  g.boundingSphere=new T.Box3().setFromPoints(l.map(p=>new T.Vector3(p[0],p[1]+.4,p[2]))).getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=1;
  const m=new T.Mesh(g,mat);m.userData.alle=l.length;m.userData.ohneSchatten82=true;return m;
 }
 function lilienStoff(karte){
  // art: Bild 0..15 (Vorzeichen: gespiegelt), Helligkeit, Zufall, Schein der Seelenlichter
  const m=new T.ShaderMaterial({uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...U,karte:{value:karte}},fog:true,side:T.DoubleSide,
   vertexShader:`attribute vec4 ort,art;uniform float zeit;uniform vec4 figur[8],glut[6],feuer;varying vec2 bild;varying vec4 wie;varying float hoch;
   #include <common>
   #include <fog_pars_vertex>
   void main(){
    float nr=floor(abs(art.x)),h=position.y;vec2 k=vec2(mod(nr,4.),floor(nr/4.));float u=(art.x<0.?-position.x:position.x)+.5;
    bild=vec2((k.x+.02+u*.96)*.25,1.-(k.y+1.-(.02+h*.96))*.25);hoch=h;
    // Karte steht senkrecht, in der Höhe um 1/cos(34 Grad) gestreckt: im Bild genau wie gerendert. Der Fuß liegt bei .17
    vec3 w=ort.xyz+vec3(position.x*ort.w,(h-.19)*ort.w*1.205,0.);float hm=max(0.,h-.12)*ort.w;
    float boe=.35+.65*smoothstep(-.35,.95,sin(ort.x*.36+ort.z*.21-zeit*.85)+.4*sin(ort.x*.15-zeit*.33));
    w.x+=(.30*boe+sin(zeit*1.7+ort.x*1.3+art.z*6.28)*(.05+.10*boe))*hm*hm;w.y-=.05*boe*hm*hm;
    float neben=1.;
    for(int i=0;i<8;i++){vec2 d=ort.xz-figur[i].xy;float l=length(d),a=figur[i].z*(1.-smoothstep(.25,1.15,l));vec2 q=d/max(l,.06);w.x+=q.x*a*hm*1.25;w.z+=q.y*a*hm*.9;w.y-=a*hm*.62;}
    float heiss=0.;for(int i=0;i<6;i++){float l=distance(ort.xz,glut[i].xy);heiss+=glut[i].w*(1.-smoothstep(glut[i].z*.45,glut[i].z,l))*(.75+.25*sin(zeit*2.+art.z*9.));}
    wie=vec4(art.y,min(heiss,1.6),art.w,feuer.z*(1.-smoothstep(1.2,5.2,distance(ort.xz,feuer.xy))));
    vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,fragmentShader:`uniform sampler2D karte;varying vec2 bild;varying vec4 wie;varying float hoch;
   #include <common>
   #include <fog_pars_fragment>
   void main(){vec4 c=texture2D(karte,bild,-.8);
    // Feine Staubfäden sollen in der Ferne nicht verschwinden
    vec2 g=fwidth(bild)*1024.;float a=c.a*(1.+.20*max(0.,log2(max(g.x,g.y))));a=clamp((a-.42)/max(fwidth(a),.08)+.5,0.,1.);if(a<.06)discard;
    float hell=dot(c.rgb,vec3(.55,.3,.15)),tief=smoothstep(.12,.62,hoch);
    vec3 rot=mix(vec3(.030,.0004,.0014),vec3(.60,.0065,.012),smoothstep(.02,.17,hell));rot=mix(rot,vec3(1.,.085,.06),smoothstep(.15,.34,hell)*.75);
    float bluete=smoothstep(.004,.03,c.r-c.g*1.9);if(wie.x>5.){rot=mix(vec3(.10,.09,.095),vec3(.86,.82,.80),smoothstep(.03,.30,hell));}vec3 f=mix(vec3(.006,.004,.005),rot,bluete)*min(wie.x,1.5)*(.10+.90*tief);
    f+=bluete*(vec3(1.,.62,.62)*hell*wie.z*.75+vec3(1.,.10,.06)*wie.y*(.35+1.8*hell)+vec3(.12,.28,.9)*wie.w*hell*2.2);
    gl_FragColor=vec4(f,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
    gl_FragColor.a=a;
   }`});m.alphaToCoverage=true;m.name='Spinnenlilien';return m;
 }
 const fleck=(x,z)=>.5+.30*sin(x*.53+1.9*sin(z*.41+x*.12))+.20*sin(z*.77-x*.29+1.3*sin(x*.33));
 async function lilien(mat,pause){
  const zellen=new Map(),STEP=.37;
  for(let i=0;i<(OST+14-WEST)/STEP;i++){if(i%60===59)await pause();for(let j=0;j<(SUED-NORD)/STEP;j++){
   const x=WEST-4+(i+r())*STEP,z=NORD+(j+r())*STEP,m=messen(x,z);if(m.weg<-.12||m.raum<-9.5)continue;const F=fleck(x,z);if(hypot(x-WEISS[0],z-WEISS[1])<.9||ORT.kahl(x,z))continue;
   // Rand löst sich auf: erst Einzelne auf dem grauen Weg, dann das Meer. Dazwischen dunkle Lücken.
   const rand=glatt(-.1,1.1,m.weg+(r()-.5)*.7);if(r()>rand*(.42+.75*F))continue;const st=unterBaum(x,z);if(st<.42)continue;
   if(Q.feuer.some(f=>hypot(f[0]-x,f[1]-z)<1.9))continue;
   const unten=r()<.40,einzel=rand<.6||!unten&&r()<.34,g=(unten?nah(.72,.98):einzel?nah(.95,1.38):nah(.98,1.30))*(.84+.26*F)*(.72+.28*rand),nr=einzel?8+(r()*8|0):r()*12|0;
   const tief=(unten?nah(.16,.34):.42+.80*F*nah(.7,1.25))*(.55+.45*glatt(.4,1.6,st));
   const k=floor(x/11)+','+floor((z-NORD)/15.5);if(!zellen.has(k))zellen.set(k,[]);zellen.get(k).push([x,boden(x,z),z,g,(nr+.5)*(r()<.5?-1:1),tief,r(),schein(x,z)]);}}
  // Die eine weiße
  zellen.get(floor(WEISS[0]/11)+','+floor((WEISS[1]-NORD)/15.5))?.push([WEISS[0],boden(...WEISS),WEISS[1],1.5,8.5,9,.4,.7],[WEISS[0]+.3,boden(...WEISS),WEISS[1]-.25,1.25,11.5,8,.7,.7]);
  // Vorn stehende zuerst zeichnen, dann deckt sich der Rest von selbst ab. Für schwache Geräte: jede zweite.
  // Jede dritte steht am Ende der Liste: In fernen Zellen fällt sie weg, ohne dass ein Loch entsteht.
  for(const l of zellen.values()){const vorn=(a,b)=>b[2]-a[2],extra=l.filter((q,i)=>i%3===2).sort(vorn),fest=l.filter((q,i)=>i%3!==2).sort(vorn);l.length=0;l.push(...fest,...extra);const m=lilienNetz(l,mat);m.name='Spinnenlilien';wurzel.add(m);netze.push(m);}
 }

 // ---------- Boden ----------
 function bodenNetze(mat){
  const L=24,D=.8,LZ=24,nz=LZ/D;
  for(let x0=WEST-10;x0<OST+24;x0+=L)for(let z0=NORD-4;z0<SUED+4;z0+=LZ){let da=-99;for(let i=0;i<=4;i++)for(let j=0;j<=4;j++)da=max(da,messen(x0+i*L/4,z0+j*LZ/4).raum);if(da<-26)continue;const nx=L/D,p=[],w=[],ix=[],uv=[];for(let j=0;j<=nz;j++)for(let i=0;i<=nx;i++){const x=x0+i*D,z=z0+j*D,m=messen(x,z);p.push(x,boden(x,z),z);uv.push(x,z);w.push(m.weg,glatt(.2,1.5,unterBaum(x,z)),schein(x,z));}
   for(let j=0;j<nz;j++)for(let i=0;i<nx;i++){const a=j*(nx+1)+i,b=a+nx+1;ix.push(a,b,a+1,a+1,b,b+1);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setAttribute('wert',new T.Float32BufferAttribute(w,3));g.setIndex(ix);g.computeVertexNormals();const m=new T.Mesh(g,mat);m.receiveShadow=true;m.name='Waldboden';wurzel.add(m);}
 }
 function bodenStoff(b){
  const m=new T.MeshStandardMaterial({color:0xffffff,map:b.laub,normalMap:b.laubN,roughness:.93,metalness:0});m.name='Waldboden';
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{stein:{value:b.stein},steinN:{value:b.steinN},streu:{value:b.streu},glut:U.glut,zeit:U.zeit});
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 wert;varying vec3 vWert;varying vec2 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWert=wert;vO=position.xz;');
   q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vWert;varying vec2 vO;uniform sampler2D stein,steinN,streu;uniform vec4 glut[6];float wegTeil;
    float h82(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
    float n82(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h82(i),h82(i+vec2(1,0)),f.x),mix(h82(i+vec2(0,1)),h82(i+vec2(1,1)),f.x),f.y);}`)
   .replace('#include <map_fragment>',`vec2 uvS=mat2(.86,.51,-.51,.86)*(vO+vec2(n82(vO*.6),n82(vO*.6+5.))*.9)*.15;vec3 l82=texture2D(map,vO*.36).rgb,s82=texture2D(stein,uvS).rgb;float hs=dot(s82,vec3(.3,.6,.1)),hl=dot(l82,vec3(.3,.6,.1)),rau=n82(vO*1.7)*.6+n82(vO*5.3)*.4;
    wegTeil=1.-smoothstep(-.42,.34,vWert.x+(rau-.5)*1.15+(hl-.2)*.8);
    // Weg: helle Asche, darin blasse Steine. Daneben schwarzes Laub mit liegen gebliebenen Blütenblättern
    vec3 asche=mix(vec3(.27,.255,.27),vec3(.47,.45,.465),n82(vO*.9))*(.58+.62*rau)*mix(1.,.45+1.9*hs,smoothstep(.42,.72,n82(vO*.42+9.))*.8+.05);
    vec3 laub=vec3(hl)*vec3(.20,.155,.175)*(.6+.8*rau);vec4 b82=texture2D(streu,vO*.43);float blatt=b82.a*smoothstep(.25,.6,n82(vO*.8+7.)+.35*smoothstep(0.,1.,vWert.x));
    laub=mix(laub,b82.rgb*.62,blatt);asche=mix(asche,b82.rgb*.9,b82.a*smoothstep(.40,.66,n82(vO*.7+21.)*.8+.45*smoothstep(-1.4,.2,vWert.x)-.12));
    diffuseColor.rgb*=mix(laub,asche,wegTeil)*(.35+.65*vWert.y);`)
   .replace('#include <normal_fragment_maps>',`vec3 mapN=mix(texture2D(normalMap,vO*.36).xyz,texture2D(steinN,uvS).xyz,wegTeil)*2.-1.;mapN.xy*=normalScale*mix(1.2,.55,wegTeil);normal=normalize(tbn*mapN);`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.72)*vWert.z*.55;
    for(int i=0;i<6;i++)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.09,.05)*glut[i].w*(1.-smoothstep(0.,glut[i].z*1.15,distance(vO,glut[i].xy)))*2.;`);};
  m.customProgramCacheKey=()=>'waldboden82';return m;
 }

 // Gefallene Blütenblätter: schmal, gebogen, verschieden alt. Kachelt ohne Naht
 function streuBild(){
  const N=512,c=document.createElement('canvas');c.width=c.height=N;const g=c.getContext('2d');let q=71;const z=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<150;i++){const x=z()*N,y=z()*N,w=z()*6.283,l=11+z()*13,b=2.2+z()*2.4,k=(z()-.5)*13,a=z(),f=`rgb(${70+a*105|0},${3+a*9|0},${8+a*10|0})`;for(const ox of [-N,0,N])for(const oy of [-N,0,N]){if(abs(x+ox-N/2)>N/2+30||abs(y+oy-N/2)>N/2+30)continue;g.save();g.translate(x+ox,y+oy);g.rotate(w);g.fillStyle=f;g.beginPath();g.moveTo(-l,0);g.quadraticCurveTo(0,k-b,l,0);g.quadraticCurveTo(0,k+b*2,-l,0);g.fill();g.restore();}}
  const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;bilder.push(t);return t;
 }
 // ---------- Steine am Weg ----------
 function steine(mat){
  const g=new T.IcosahedronGeometry(1,1),p=g.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),f=1+.16*sin(x*3.1+z*2.)+.12*sin(y*4.3+x)+.07*sin(z*9.+y*7.);p.setXYZ(i,x*f,max(-.5,y*f),z*f);}
  {const v=[],q=[],u=g.attributes.uv;for(let i=0;i<p.count;i+=3)if(max(p.getY(i),p.getY(i+1),p.getY(i+2))>-.45)for(let k=i;k<i+3;k++){v.push(p.getX(k),p.getY(k),p.getZ(k));q.push(u.getX(k),u.getY(k));}g.deleteAttribute('normal');g.setAttribute('uv',new T.Float32BufferAttribute(q,2));g.setAttribute('position',new T.Float32BufferAttribute(v,3));} // die Unterseite liegt im Boden
  g.computeVertexNormals();
  const l=[];for(let i=0;i<26000&&l.length<560;i++){const x=nah(400,OST),z=nah(NORD,SUED),m=messen(x,z);if(m.weg<.05||m.weg>1.5||r()>.35)continue;l.push([x,z,nah(.10,.34)*(r()<.12?1.8:1)]);}
  const M=new T.Matrix4(),K=new T.Quaternion(),E=new T.Euler(),alle=l;for(let c=0;c<16;c++){const l=alle.filter(q=>floor((q[0]-WEST)/15)===c);if(!l.length)continue;const N=new T.InstancedMesh(g,mat,l.length);l.forEach(([x,z,k],i)=>N.setMatrixAt(i,M.compose(new T.Vector3(x,boden(x,z)+k*.12,z),K.setFromEuler(E.set(nah(-.3,.3),nah(0,6),nah(-.3,.3))),new T.Vector3(k*nah(.9,1.5),k*nah(.5,.9),k*nah(.8,1.2)))));
  N.receiveShadow=true;N.name='Waldsteine';N.computeBoundingSphere();wurzel.add(N);}
 }

 // ---------- Wurzelbogen: Tor in den Wald ----------
 function bogen(mat,x,z,weite,hoch,dreh){
  const p=[],uv=[],ix=[];let q=31+x|0;const zz=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296),n=(a,b)=>a+(b-a)*zz();
  for(let k=0;k<9;k++){const v=n(-1.25,1.25),h=hoch*n(.80,1.06),wR=weite*n(.92,1.14),N=16,start=p.length/3,R=n(.08,.24),ph=n(0,6),dick=k<2?1.5:1;
   for(let i=0;i<=N;i++){const t=i/N,a=PI*(t*1.10-.05),kx=-cos(a)*wR+sin(t*9+ph)*.16,ky=sin(a)*h-.05+sin(t*13+ph)*.09,kz=v+sin(t*5+ph)*.42*(k%2?1:-1),rad=R*dick*(1.35-.75*sin(a)+.18*sin(t*21+ph)),tx=sin(a),ty=cos(a);
    for(let j=0;j<=6;j++){const w=j/6*2*PI,c=cos(w)*rad,s2=sin(w)*rad;p.push(kx-ty*c*1.,ky+tx*c,kz+s2);uv.push(j/6,t*5);}}
   for(let i=0;i<N;i++)for(let j=0;j<6;j++){const a=start+i*7+j,b=a+7;ix.push(a,a+1,b,a+1,b+1,b);}}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
  const m=new T.Mesh(g,mat);m.position.set(x,boden(x,z),z);m.rotation.y=dreh;m.castShadow=true;m.name='Wurzelbogen';wurzel.add(m);
 }
 // ---------- Seelenlichter ----------
 function seelenNetz(){
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);const o=new Float32Array(seelen.length*4);seelen.forEach((q,i)=>o.set([q[0],boden(q[0],q[1])+q[2],q[1],q[3]],i*4));g.setAttribute('ort',new T.InstancedBufferAttribute(o,4));g.instanceCount=seelen.length;
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{zeit:U.zeit,held:U.held},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec4 ort;uniform float zeit;uniform vec3 held;varying vec2 q;varying float v;
   void main(){q=position.xy;float fest=step(ort.w,-.5),w=ort.w*6.283;vec3 o=ort.xyz+(1.-fest*.85)*vec3(sin(zeit*.31+w)*.7+sin(zeit*.83+w*3.)*.18,sin(zeit*.62+w*2.)*.22,cos(zeit*.27+w*1.7)*.5);
    // Sie weichen dem Helden langsam aus
    vec2 d=o.xz-held.xz;float l=length(d);o.xz+=d/max(l,.1)*(1.-smoothstep(.5,3.,l))*.9*(1.-fest);
    v=mix(.72+.28*sin(zeit*(1.1+ort.w)+w*5.),1.15,fest);vec4 mv=viewMatrix*vec4(o,1.);mv.xy+=position.xy*(.40+.14*abs(ort.w));gl_Position=projectionMatrix*mv;v*=1.-smoothstep(26.,44.,-mv.z);}`,
   fragmentShader:`varying vec2 q;varying float v;void main(){float d=length(q);if(d>1.)discard;float k=exp(-d*d*95.),h=pow(1.-d,2.6);gl_FragColor=vec4((vec3(1.,.93,.90)*k*1.6+vec3(.80,.38,.42)*h*.30)*v,1.);}`}));
  m.name='Seelenlichter';m.frustumCulled=false;m.renderOrder=6;m.userData.eigen82=m.userData.ohneSchatten82=true;wurzel.add(m);
 }

 // ---------- Blütenblätter in der Luft ----------
 const WN=150,wA=new Float32Array(WN*4),wB=new Float32Array(WN*4);let wI=0,wNetz=null;
 function blattNetze(){
  const form=n=>{const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,-.32,-.1,.10,.32,-.1,.10,0,1,-.12],3));g.setIndex([0,2,1,1,2,3]);g.instanceCount=n;return g;};
  const kopf=`uniform float zeit;varying float hell;
   #include <common>
   #include <fog_pars_vertex>
   vec3 dreh(vec3 p,float a,float b){float c=cos(a),s=sin(a);p.yz=mat2(c,s,-s,c)*p.yz;c=cos(b);s=sin(b);p.xz=mat2(c,s,-s,c)*p.xz;return p;}`,
   ende=`hell=.55+.45*abs(sin(ta));vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
   }`,frag=`varying float hell;
   #include <common>
   #include <fog_pars_fragment>
   void main(){gl_FragColor=vec4(vec3(.62,.012,.02)*hell,1.);
   #include <colorspace_fragment>
   #include <fog_fragment>
   }`,stoff=v=>new T.ShaderMaterial({uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),zeit:U.zeit},fog:true,side:T.DoubleSide,vertexShader:v,fragmentShader:frag});
  wA.fill(0);for(let i=0;i<WN;i++)wB[i*4+3]=-99;
  const g=form(WN);g.setAttribute('a',new T.InstancedBufferAttribute(wA,4).setUsage(T.DynamicDrawUsage));g.setAttribute('b',new T.InstancedBufferAttribute(wB,4).setUsage(T.DynamicDrawUsage));
  // a: Ort, Größe  b: Richtung, Startzeit. Aufsteigen, bremsen, taumelnd sinken
  wNetz=new T.Mesh(g,stoff(kopf+`attribute vec4 a,b;void main(){float t=zeit-b.w,lebt=step(0.,t)*(1.-smoothstep(1.7,2.6,t)),br=(1.-exp(-t*2.6))/2.6,ta=t*(5.+fract(a.w*77.)*6.)+a.w*90.;
   vec3 w=a.xyz+b.xyz*br+vec3(sin(t*3.+a.w*50.)*.16*t,-.42*t*t*.55,cos(t*2.6+a.w*31.)*.12*t);w.y=max(w.y,a.y-.75);w+=dreh(position*a.w*lebt,ta,ta*.6);`+ende));
  wNetz.name='Blätterwirbel';
  const N=70,g2=form(N),z=new Float32Array(N*4);for(let i=0;i<N*4;i++)z[i]=r();g2.setAttribute('a',new T.InstancedBufferAttribute(z,4));
  const fall=new T.Mesh(g2,stoff(kopf+`attribute vec4 a;void main(){vec3 g=vec3(26.,5.5,24.),m=cameraPosition+vec3(0.,-4.1,-11.),w=a.xyz*g+vec3(zeit*(.35+.3*a.w),-zeit*(.22+.16*a.w),zeit*.10);w.x+=sin(zeit*.9+a.w*40.)*.35;w=mod(w-m+g*.5,g)-g*.5+m;float ta=zeit*(1.2+a.w*1.6)+a.w*60.;w+=dreh(position*(.045+.03*a.w),ta,ta*.7);`+ende));
  fall.name='Fallende Blätter';for(const m of [wNetz,fall]){m.frustumCulled=false;m.userData.eigen82=m.userData.ohneSchatten82=true;wurzel.add(m);}
 }
 function wirbel(x,y,z,n=14,kraft=1){
  if(!wurzel||!wNetz)return;const m=messen(x,z);if(m.weg<-.8)n=Math.ceil(n*.4);
  for(let k=0;k<n;k++){const i=wI++%WN,w=nah(0,6.283),d=nah(.1,.7);wA.set([x+cos(w)*d,y+nah(.2,.6),z+sin(w)*d,nah(.045,.085)],i*4);wB.set([cos(w)*nah(1.,3.4)*kraft,nah(1.8,4.4)*kraft,sin(w)*nah(1.,3.)*kraft,U.zeit.value+nah(0,.06)],i*4);}
  for(const n of ['a','b'])wNetz.geometry.attributes[n].needsUpdate=true;
 }
 // Wo ein Gegner stirbt, glühen die Blüten auf und verlöschen langsam
 const glueher=Array.from({length:6},()=>({t:99,x:0,z:0,r:0}));let gI=0;
 function gluehen(x,z,weit=3.4){const g=glueher[gI++%6];g.t=0;g.x=x;g.z=z;g.r=weit;}

 // ---------- Auf- und Abbau ----------
 async function bauen(){
  if(wurzel)return;const lade=async(url,farbe)=>{const t=await Q.lader(url);t.wrapS=t.wrapT=T.RepeatWrapping;if(farbe)t.colorSpace=T.SRGBColorSpace;t.anisotropy=2;t.needsUpdate=true;bilder.push(t);return t;};
  const A='./assets/wald/',S='./assets/chapter2/v0720/materials/cobblestone_floor_03_',[karte,laub,laubN,rindeN,stein,steinN]=await Promise.all([lade(A+'lilien.webp',true),lade(A+'laub.webp',true),lade(A+'laub-relief.webp'),lade(A+'rinde-relief.webp'),lade(S+'diff.jpg',true),lade(S+'normal.png')]);
  karte.wrapS=karte.wrapT=T.ClampToEdgeWrapping;
  pflanzen();s=9241;wurzel=new T.Group();wurzel.name='Roter Wald';netze=[];zellen=[];const pause=()=>new Promise(j=>setTimeout(j,0));await pause();
  bodenNetze(bodenStoff({laub,laubN,stein,steinN,streu:streuBild()}));await pause();
  await lilien(lilienStoff(karte),pause);await pause();
  const holz=durchsicht(new T.MeshStandardMaterial({color:0x0d0a0d,normalMap:rindeN,normalScale:new T.Vector2(1.5,1.5),roughness:.88}),'float r82=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);totalEmissiveRadiance+=vec3(.030,.022,.035)*r82;');holz.name='Schwarzes Holz';
  const zelle=new Map();for(const b of baeume){const raum=messen(b[0],b[1]).raum,i=floor(b[0]/15),j=floor((b[1]+60)/24),k=i*100+j+','+(raum<-3.2?4+(i+j)%2:(raum>-1.6?0:2)+(i+j)%2)+',' /* je Zelle drei Baumformen, jede ein Zeichenaufruf */ +(raum>-1.6?1:0);if(!zelle.has(k))zelle.set(k,[]);zelle.get(k).push(b);}
  const formen=[...[0,1,2,3].map(k=>baumform(k)),baumform(5,true),baumform(6,true)],fein=[0,1,2,3].map(k=>baumform(k,false,true)),M=new T.Matrix4(),K=new T.Quaternion(),Y=new T.Vector3(0,1,0);
  for(const [k,l] of zelle){const nr=+k.split(',')[1],N=new T.InstancedMesh(formen[nr],holz,l.length);l.forEach(([x,z,g,w],i)=>N.setMatrixAt(i,M.compose(new T.Vector3(x,boden(x,z)-.05,z),K.setFromAxisAngle(Y,w),new T.Vector3(g,g,g))));N.castShadow=k.endsWith(',1');N.name='Kahle Bäume';N.computeBoundingSphere();wurzel.add(N);
   // Dieselben Bäume ohne die feinsten Zweige, sobald die ganze Zelle weit weg ist
   if(nr<4){const F=new T.InstancedMesh(fein[nr],holz,l.length);F.instanceMatrix=N.instanceMatrix;F.name='Kahle Bäume, fern';F.computeBoundingSphere();wurzel.add(F);F.userData.stufe=1;N.userData.stufe=0;}}
  for(const b of BOEGEN)bogen(holz,...b);await pause();ORT.bauen(wurzel,{holz,rindeN,bilder});
  steine(new T.MeshStandardMaterial({color:0x49434c,normalMap:laubN,normalScale:new T.Vector2(1.3,1.3),roughness:.95,name:'Waldstein'}));
  seelenNetz();blattNetze();
  if(!hindernisse){hindernisse=true;for(const [x,z,g] of baeume)if(messen(x,z).raum>-2)Q.hindernis({x,z,w:.62*g,d:.62*g,margin:.2,baum82:true});for(const [x,z,w,,d] of BOEGEN)for(const v of [-1,1])Q.hindernis({x:x+v*w*cos(d),z:z-v*w*sin(d),w:.7,d:.9,margin:.2});for(const o of ORT.hindernisse)Q.hindernis(o);}
  for(const o of wurzel.children)if(o.geometry&&!o.userData.eigen82&&!o.isGroup){const b=o.boundingSphere||o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere);zellen.push([o,b.center.x+(o.position.x||0),b.center.z+(o.position.z||0),b.radius]);}
  Q.scene.add(wurzel);wurzel.updateMatrixWorld(true);
 }
 let zellen=[];
 function abbauen(){
  if(!wurzel)return;ORT.abbauen();zellen=[];wurzel.removeFromParent();const M=new Set();wurzel.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();for(const m of [].concat(o.material||[]))M.add(m);});for(const m of M)m.dispose();for(const t of bilder)t.dispose();
  bilder=[];netze=[];wurzel=null;wNetz=null;
 }

 // ---------- Je Bild ----------
 const spur=Array.from({length:4},()=>({x:0,z:-99,k:0}));let spurT=0,spurI=0;
 function tick(dt,held,figuren){
  if(!wurzel)return;U.zeit.value=(U.zeit.value+dt)%3600;U.held.value.set(held.x,held.y+.95,held.z);
  // Drei Figuren live, eine für den Helden, vier Stellen seiner Spur: die Blüten richten sich erst nach und nach wieder auf
  const F=U.figur.value;let n=0;for(const g of figuren){if(n>=4)break;const p=g.position;if(g.visible===false||abs(p.x-held.x)>14)continue;F[n++].set(p.x,p.z,1,0);}for(;n<4;n++)F[n].set(0,-99,0,0);
  if((spurT-=dt)<=0){const v=spur[(spurI+3)%4];if(hypot(v.x-held.x,v.z-held.z)>.55){const q=spur[spurI++%4];q.x=held.x;q.z=held.z;q.k=1;spurT=.1;}}
  spur.forEach((q,i)=>{q.k=max(0,q.k-dt*.85);F[4+i].set(q.x,q.z,q.k*q.k*(3-2*q.k)*.9,0);});
  glueher.forEach((g,i)=>{g.t+=dt;const k=g.t<.5?g.t*2:exp(-(g.t-.5)*.16);U.glut.value[i].set(g.x,g.z,g.r*min(1,.3+g.t*1.6),g.t>26?0:k);});
  let nahe=1e9;Q.feuer.forEach((f,i)=>{const d=hypot(f[0]-held.x,f[1]-held.z);if(d<nahe){nahe=d;U.feuer.value.set(f[0],f[1],Q.brennt(i)?1:0,0);}});
  // Was weiter weg ist, als der Nebel sehen lässt, wird gar nicht erst gezeichnet
  const weit=Q.weit?.()||44;for(const [o,x,z,R] of zellen){const dz=z-held.z;const st=o.userData.stufe;o.visible=abs(x-held.x)-R<weit*.72&&dz+R>-weit&&dz-R<13&&(st===undefined||(hypot(x-held.x,dz)-R*.7>7.5)===(st===1));}
  ORT.tick(dt,held);
  const teil=Q.wenig?.()?.6:1;for(const [m,x,z,R] of zellen)if(m.userData.alle&&m.name==='Spinnenlilien')m.geometry.instanceCount=Math.ceil(m.userData.alle*min(teil,hypot(x-held.x,z-held.z)-R>14?.5:hypot(x-held.x,z-held.z)-R>8?.67:1));
 }
 return {ORT,bauen,abbauen,tick,wirbel,gluehen,boden,begehbar,baeume,seelen,get wurzel(){return wurzel;},get zahl(){return netze.reduce((a,m)=>a+m.userData.alle,0);}};
}
