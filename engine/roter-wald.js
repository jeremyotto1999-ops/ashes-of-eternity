// Der Rote Wald der verlorenen Seelen (Gebiet 3, Entwurf, Plan in WALD.md).
//
// Alles steht unter einer einzigen Gruppe. bauen() legt sie beim Betreten an, abbauen() gibt beim Verlassen jede
// Geometrie, jede Textur und jeden Shader wieder frei. Der Wald liegt nie zusammen mit einem anderen Gebiet im Speicher.
//
// Lilien: Die Kamera schaut im Spiel immer im selben Winkel (34 Grad). Darum ist jedes Büschel ein Bild der echten
// Blume (CC0, ffish.asia / floraZia.com), aus genau diesem Winkel gerendert, auf einer stehenden Karte aus zwei Dreiecken.
// Zehntausende Blüten kosten so weniger als ein einziger Gegner. Wind, Ausweichen und Glühen rechnet der Shader.
// Kein Licht kommt in die Szene. Blau leuchtet nur das Aschenfeuer.
import {waldOrte,WEISS,KESSEL,LICHTUNG,NEST} from './wald-orte.js';
import {waldBaeume,NAHE} from './wald-baeume.js';
import {TRUHEN_WALD} from './wald-leben.js';
const {sin,cos,PI,min,max,hypot,floor,abs,exp}=Math;
export const WEST=396,OST=626;
export const da=x=>x>380;
// Wege: x, z, halbe Breite des grauen Wegs, wie weit man sich vom Weg entfernen darf
export const WEGE=[
 // Hauptweg, erste Hälfte: Ankunft, Meer der Lilien, Lichtung der Namen
 [[398,1,1.5,5],[403,1.6,1.6,7],[409,3,1.4,8.5],[418,-3,1.2,11],[428,4,1.15,10.5],[436,2.8,1.1,7],[444,0,1.1,6.5],[451,-2,1.1,8],[461,1.4,1.5,9.5],[468,0,2.3,10.5],[474,0,1.5,8.5]],
 // Nordgabel: Weberschlucht
 [[474,0,1.5,8.5],[481,-11,.9,5.5],[492,-20,.95,6.5],[504,-20,.95,6.5],[515,-10,.9,5.5],[523,0,1.8,9]],
 // Südgabel: Hängender Hain
 [[474,0,1.5,8.5],[481,11,.85,6],[492,20,.9,8],[504,19,.9,8],[515,9,.85,6],[523,0,1.8,9]],
 // Hauptweg, zweite Hälfte: Jagdpfad, Weißer Faden, Nest, Waldsaum
 [[523,0,1.8,9],[532,5,1.2,7],[541,-4,1.15,7],[550,2,1.15,7],[557,0,1.7,8.5],[565,-5,1.1,6.5],[574,4,1.1,6.5],[582,-2,1.1,5.5],[590,0,1.8,7],[595,0,2.2,6.5],[600,0,4.2,11],[606,0,5.6,13.2],[612,0,4.2,11],[617,0,1.6,5.5],[622,.4,1.2,4]],
 // Lichtung der Riesenspinne, ein Bogen neben dem Hauptweg
 [[428,4,1.15,10.5],[433,-6,.9,5.5],[441,-15,2.4,11],[450,-10,.9,6],[451,-2,1.1,8]],
 // Der gerade Weg zwischen den Gabeln, vom gestürzten Stamm versperrt
 [[474,0,1.3,6],[486,-.6,1.05,5],[498,0,1.05,4.6],[511,.5,1.05,5],[523,0,1.6,8]],
 // Zu Durnhelm: fast kein Weg, nur die Lichter zeigen ihn
 [[495.5,20.5,.2,5],[494.5,26,.25,2.5],[498.5,32,.3,2.6],[500,38,1.3,5.8]],
 // Hochsitz und die Lichtung des Jägermeisters
 [[541,-4,1.15,7],[546,-14,.95,5.5],[545.5,-21,1.4,8],[545,-29,4,11.8]],
 // Kleine Umwege: weiße Lilie, Käfig, ausgehöhlter Baum
 [[418,-3,.6,8],[420.5,-13,.2,3.6],[417,-22,.8,5]],
 [[461,1.4,1,7],[466,13,.8,5],[463,23,1.2,6]],
 [[574,4,1,6],[578,15,.8,4.6],[573,23.5,1.2,6]],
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
 const U={zeit:{value:0},figur:{value:V4(8)},glut:{value:V4(6)},feuer:{value:new T.Vector4(0,-99,0,0)},held:{value:new T.Vector3()},heil:{value:0}};
 const ORT=waldOrte(T,{boden,messen,U,offen:id=>Q.offen?.(id),nah,licht:Q.licht});
 const BAUM=waldBaeume(T,{zeit:U.zeit});
 let wurzel=null,bilder=[],netze=[],hindernisse=false;const seelen=[];

 // ---------- Feste Orte ----------
 const BOEGEN=[[413.6,0,2.7,3.3,1.0],[455.5,-.4,2.9,3.6,1.3],[487,-.6,2.7,3.4,1.6],[527.5,2.6,2.9,3.7,1.1],[561.2,-2.6,2.9,3.6,.98],[593.4,0,3.3,4.3,1.57]]; // x, z, halbe Weite, Höhe, Drehung
 const RIESE=[LICHTUNG[0],LICHTUNG[1]-10,2.35,.7,2]; // der Baum über der Lichtung des Jägermeisters
 const KAMPF=[[...NEST,14.4],[...KESSEL,10.6],[...LICHTUNG,11.2]],frei82=(x,z)=>KAMPF.every(([a,b,r])=>hypot(x-a,z-b)>r); // auf den Kampfplätzen steht nichts im Weg
 const baeume=[],raster=new Map(),seelRaster=new Map(),fach=(R,x,z)=>R.get(floor(x/6)*1000+floor(z/6)),legRein=(R,q)=>{for(let i=-1;i<=1;i++)for(let j=-1;j<=1;j++){const k=(floor(q[0]/6)+i)*1000+floor(q[1]/6)+j;if(!R.has(k))R.set(k,[]);R.get(k).push(q);}};
 // am Rand dicht, im Feld vereinzelt, nie im Weg und südlich des Wegs nur weit weg. Erst beim ersten Betreten gerechnet
 function pflanzen(){
  if(baeume.length)return;s=40471;const setze=b=>{baeume.push(b);legRein(raster,b);};setze(RIESE);
  const gut=(x,z,a)=>(fach(raster,x,z)||[]).every(b=>hypot(b[0]-x,b[1]-z)>a);
  for(let i=0;i<30000&&baeume.length<1080;i++){const x=nah(WEST-8,OST+16),z=nah(NORD,SUED),m=messen(x,z),innen=m.raum>0;
   if(m.weg<1.9||m.raum<-11||!frei82(x,z)||z>NEST[1]&&hypot(x-NEST[0],(z-NEST[1])*.62)<14.6||BOEGEN.some(b=>hypot(b[0]-x,b[1]-z)<4.4)||ORT.sperrt(x,z)||truheNah(x,z,3.4))continue;
   // „südlich“ heißt: der Weg liegt nördlich davon, die Kamera schaut dort hindurch
   const suedlich=messen(x,z-4).raum>messen(x,z+4).raum;const M=messen(x,z);
   if(innen){if(suedlich||r()>.05||!gut(x,z,5.9))continue;}
   else if(suedlich&&(M.raum>-1.6||r()>.45)||!gut(x,z,M.raum>-4?2.7:4.2))continue;
   setze([x,z,nah(.78,1.24)*(innen?1.12:1),nah(0,6.283),r()*4|0]);}
  for(let i=baeume.length-1;i>=0;i--)if(ORT.weicht(baeume[i][0],baeume[i][1]))baeume.splice(i,1);
  for(const [x,z,h] of ORT.LICHTER){const q=[x,z,h,-1];seelen.push(q);legRein(seelRaster,q);}
  for(let i=0;i<12000&&seelen.length<190;i++){const x=nah(404,OST+4),z=nah(NORD+6,SUED-4),m=messen(x,z);if(m.weg<1||m.raum<-7||!frei82(x,z)||hypot(x-497,z-31)<9||(fach(seelRaster,x,z)||[]).some(q=>hypot(q[0]-x,q[1]-z)<4.2))continue;const q=[x,z,nah(.75,1.7),r()];seelen.push(q);legRein(seelRaster,q);}
 }
 const schein=(x,z)=>{let l=0;for(const q of fach(seelRaster,x,z)||[]){const d=(q[0]-x)**2+(q[1]-z)**2;if(d<20)l+=1/(1+d*.9);}return min(1,l);};
 const unterBaum=(x,z)=>{let d=9;for(const b of fach(raster,x,z)||[])d=min(d,hypot(b[0]-x,b[1]-z)/b[2]);return d;};

 // ---------- Lilien ----------
 function lilienNetz(l,mat){
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([0,0,0,1,0,0,0,1,0,1,1,0,0,2,0,1,2,0],3));g.setIndex([0,1,2,2,1,3,2,3,4,4,3,5]);
  const ort=new Float32Array(l.length*4),art=new Float32Array(l.length*4);l.forEach((p,i)=>{ort.set(p.slice(0,4),i*4);art.set(p.slice(4),i*4);});
  g.setAttribute('ort',new T.InstancedBufferAttribute(ort,4));g.setAttribute('art',new T.InstancedBufferAttribute(art,4));g.instanceCount=l.length;
  g.boundingSphere=new T.Box3().setFromPoints(l.map(p=>new T.Vector3(p[0],p[1]+.4,p[2]))).getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=1;
  const m=new T.Mesh(g,mat);m.userData.alle=l.length;m.userData.ohneSchatten82=true;return m;
 }
 function lilienStoff(karte){
  // art: Bild 0..15 (Vorzeichen: gespiegelt), Helligkeit, Zufall, Schein der Seelenlichter
  const m=new T.ShaderMaterial({uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),...U,karte:{value:karte}},fog:true,side:T.DoubleSide,
   vertexShader:`// Umriss jeder Blüte im Bild: unten der Stängel, darüber die Krone. So wird nur ein Drittel der Kartenfläche gezeichnet
   const vec4 BREIT[16]=vec4[16](vec4(.3531,.7365,.0969,.8625),vec4(.2927,.6990,.1135,.8667),vec4(.2438,.6958,.0198,.9313),vec4(.2156,.6260,-.0292,.8417),vec4(.3656,.6021,.1333,.7885),vec4(.4552,.6833,.2188,.9354),vec4(.3823,.7031,.1781,.8906),vec4(.2844,.6958,-.0042,.9188),vec4(.4271,.6094,.1750,.8542),vec4(.4427,.7479,.2927,.9635),vec4(.5531,.5979,.3656,.7885),vec4(.3458,.3865,.1583,.8823),vec4(.4833,.5656,.2229,.7562),vec4(.4104,.4792,.0646,.7115),vec4(.4229,.4719,.1781,.6260),vec4(.4510,.4917,.1865,.8010));
   const vec3 HOCH[16]=vec3[16](vec3(.1010,.3531,.8500),vec3(.1302,.3740,.7156),vec3(.1458,.3292,.7365),vec3(.0969,.3167,.8698),vec3(.0771,.2604,.8135),vec3(.1260,.2885,.7115),vec3(.1458,.3083,.6917),vec3(.1177,.3656,.8219),vec3(.1583,.3906,.7729),vec3(.1865,.3979,.7562),vec3(.1219,.2885,.6542),vec3(.1135,.2354,.7073),vec3(.1583,.3698,.7771),vec3(.2115,.4594,.8333),vec3(.1667,.3125,.6062),vec3(.1708,.3865,.7844));
   attribute vec4 ort,art;uniform float zeit,heil;uniform vec4 figur[8],glut[6],feuer;varying vec2 bild;varying vec4 wie;varying float hoch,wf;
   #include <common>
   #include <fog_pars_vertex>
   void main(){
    float nr=floor(abs(art.x));int ni=int(nr);vec4 br=BREIT[ni];vec3 ho=HOCH[ni];float h=position.y<.5?ho.x:position.y<1.5?ho.y:ho.z,u=position.y<.5?mix(br.x,br.y,position.x):mix(br.z,br.w,position.x),px=art.x<0.?.5-u:u-.5;vec2 k=vec2(mod(nr,4.),floor(nr/4.));
    bild=vec2((k.x+.02+u*.96)*.25,1.-(k.y+1.-(.02+h*.96))*.25);hoch=h;
    // Karte steht senkrecht, in der Höhe um 1/cos(34 Grad) gestreckt: im Bild genau wie gerendert. Der Fuß liegt bei .17
    vec3 w=ort.xyz+vec3(px*ort.w,(h-.19)*ort.w*1.205,0.);float hm=max(0.,h-.12)*ort.w;
    float boe=.35+.65*smoothstep(-.35,.95,sin(ort.x*.36+ort.z*.21-zeit*.85)+.4*sin(ort.x*.15-zeit*.33));
    float ph=art.z*6.283,eigen=sin(zeit*(1.15+.75*art.z)+ph+ort.x*.5)*(.05+.13*boe)+sin(zeit*(3.4+1.6*art.z)+ph*2.)*.030*boe*h,quer=cos(zeit*(.8+.6*art.z)+ph*1.7+ort.z*.4)*(.04+.07*boe);
    float biegt=hm*hm/(.35+.65*hm);w.x+=(.33*boe+eigen)*biegt;w.z+=(.10*boe+quer)*biegt;w.y-=(.05*boe+.10*eigen*eigen)*biegt;
    float neben=1.;
    for(int i=0;i<8;i++){vec2 d=ort.xz-figur[i].xy;float l=length(d),a=figur[i].z*(1.-smoothstep(.20,1.30,l));vec2 q=d/max(l,.06);a*=1.+.10*sin(zeit*9.+ph)*step(.02,a)*(1.-figur[i].w);w.x+=q.x*a*hm*1.35;w.z+=q.y*a*hm*1.05;w.y-=a*a*hm*.70;}
    float heiss=0.;for(int i=0;i<6;i++){float l=distance(ort.xz,glut[i].xy);heiss+=glut[i].w*(1.-smoothstep(glut[i].z*.45,glut[i].z,l))*(.75+.25*sin(zeit*2.+art.z*9.));}
    // Je näher am Nest, desto mehr Blüten sind weiß. Nach dem Sieg kommt das Rot vom Nest aus zurück
    {float K=smoothstep(556.,572.,ort.x)*.45+smoothstep(584.,598.,ort.x)*.41;K*=smoothstep(heil-5.,heil,distance(ort.xz,vec2(${NEST[0].toFixed(1)},${NEST[1].toFixed(1)})));wf=step(fract(art.z*7.31),K)*step(.001,K);}
    wie=vec4(art.y,min(heiss,1.6),art.w,feuer.z*(1.-smoothstep(1.2,5.2,distance(ort.xz,feuer.xy))));
    vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
    #include <fog_vertex>
   }`,fragmentShader:`uniform sampler2D karte;varying vec2 bild;varying vec4 wie;varying float hoch,wf;
   #include <common>
   #include <fog_pars_fragment>
   void main(){vec4 c=texture2D(karte,bild,-.8);
    // Feine Staubfäden sollen in der Ferne nicht verschwinden
    vec2 g=fwidth(bild)*1024.;float a=c.a*(1.+.20*max(0.,log2(max(g.x,g.y))));a=clamp((a-.42)/max(fwidth(a),.08)+.5,0.,1.);if(a<.06)discard;
    float hell=dot(c.rgb,vec3(.55,.3,.15)),tief=smoothstep(.12,.62,hoch);
    vec3 rot=mix(vec3(.020,.0002,.0010),vec3(.66,.0045,.010),smoothstep(.03,.19,hell));rot=mix(rot,vec3(1.,.060,.042),smoothstep(.17,.34,hell)*.80);
    float bluete=smoothstep(.004,.03,c.r-c.g*1.9);{float w9=wie.x>5.?1.:step(.5,wf);rot=mix(rot,mix(vec3(.06,.05,.055),vec3(.86,.82,.80),smoothstep(.04,.36,hell))*(wie.x>5.?1.:.80),w9);}vec3 f=mix(vec3(.006,.004,.005),rot,bluete)*min(wie.x,1.5)*(.10+.90*tief);
    f+=bluete*(vec3(1.,.62,.62)*hell*wie.z*.75+vec3(1.,.10,.06)*wie.y*(.35+1.8*hell)+vec3(.12,.28,.9)*wie.w*hell*2.2);
    gl_FragColor=vec4(f,1.);
    #include <colorspace_fragment>
    #include <fog_fragment>
    gl_FragColor.a=a;
   }`});m.alphaToCoverage=true;m.name='Spinnenlilien';return m;
 }
 const fleck=(x,z)=>.5+.30*sin(x*.53+1.9*sin(z*.41+x*.12))+.20*sin(z*.77-x*.29+1.3*sin(x*.33));
 // Lichtungen: hier steht fast nichts, dafür liegen Laub und Steine. Höhe: ganze Felder stehen niedrig oder hoch
 const truheNah=(x,z,weit)=>TRUHEN_WALD.some(([,a,b])=>hypot(x-a,(z-b)*(z>b?.72:1.15))<weit);
 const lichtung=(x,z)=>{const a=.5+.5*sin(x*.171+2.1*sin(z*.137+1.3))*cos(z*.193-1.6*sin(x*.119));return glatt(.66,.80,a+.10*sin(x*1.1+z*.7)+.05*sin(z*2.3-x*1.7));};
 const wuchs=(x,z)=>.5+.32*sin(x*.27-1.4*sin(z*.19+2.))+.18*sin(z*.52+x*.31);
 async function lilien(mat,pause){
  const zellen=new Map(),STEP=.315;
  for(let i=0;i<(OST+14-WEST)/STEP;i++){if(i%60===59)await pause();for(let j=0;j<(SUED-NORD)/STEP;j++){
   const x=WEST-4+(i+r())*STEP,z=NORD+(j+r())*STEP,m=messen(x,z);if(m.weg<-.12||m.raum<-9.5)continue;const F=fleck(x,z);if(hypot(x-WEISS[0],z-WEISS[1])<.9||ORT.kahl(x,z)||truheNah(x,z,1.75+.5*F))continue;
   // Rand löst sich auf: erst Einzelne auf dem grauen Weg, dann das Meer. Dazwischen dunkle Lücken.
   const rand=glatt(-.1,1.1,m.weg+(r()-.5)*.7);const L=lichtung(x,z);if(r()>rand*(.66+.50*F)*(1-.55*L))continue;const st=unterBaum(x,z);if(st<.42)continue;
   if(Q.feuer.some(f=>hypot(f[0]-x,f[1]-z)<1.9))continue;
   const unten=r()<.40,einzel=rand<.6||!unten&&r()<.34,g=(unten?nah(.72,.98):einzel?nah(.95,1.38):nah(.98,1.30))*(.66+.26*F+.52*wuchs(x,z))*(.72+.28*rand)*(1-.30*L)*(r()<.05?1.28:1),nr=einzel?8+(r()*8|0):r()*12|0;
   const tief=(unten?nah(.10,.24):.36+1.02*F*nah(.7,1.3))*(.55+.45*glatt(.4,1.6,st));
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
  m.onBeforeCompile=q=>{Object.assign(q.uniforms,{stein:{value:b.stein},steinN:{value:b.steinN},streu:{value:b.streu},rausch82:{value:b.rausch},glut:U.glut,zeit:U.zeit});
   q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nattribute vec3 wert;varying vec3 vWert;varying vec2 vO;').replace('#include <begin_vertex>','#include <begin_vertex>\nvWert=wert;vO=position.xz;');
   q.fragmentShader=q.fragmentShader.replace('#include <common>',`#include <common>
    varying vec3 vWert;varying vec2 vO;uniform sampler2D stein,steinN,streu;uniform vec4 glut[6];float wegTeil,pfl82,fuge82;
    uniform sampler2D rausch82;float n82(vec2 p){return texture2D(rausch82,p*.03125).r;}`)
   .replace('#include <map_fragment>',`vec2 uvS=mat2(.86,.51,-.51,.86)*(vO+vec2(n82(vO*.6),n82(vO*.6+5.))*.5)*.15;vec3 l82=texture2D(map,vO*.36).rgb,s82=texture2D(stein,uvS).rgb;float hs=dot(s82,vec3(.3,.6,.1)),hl=dot(l82,vec3(.3,.6,.1)),rau=n82(vO*1.7)*.6+n82(vO*5.3)*.4;
    wegTeil=1.-smoothstep(-.42,.34,vWert.x+(rau-.5)*1.15+(hl-.2)*.8);
    // Weg: altes, eingesunkenes Pflaster. Wo es fehlt, liegt festgetretene Erde mit Kies, in den Fugen und am Rand Asche und Laub
    float mitte82=smoothstep(.0,-1.1,vWert.x),kies=texture2D(stein,vO*.62+.37).g,pfl=smoothstep(.34,.52,n82(vO*.37+9.)*.75+.25*n82(vO*1.9)+.10*mitte82),fuge=smoothstep(.10,.30,hs);
    vec3 erde=mix(vec3(.070,.054,.058),vec3(.165,.138,.142),n82(vO*1.1+3.)*.6+.4*rau)*(.45+1.9*kies)*(.75+.5*hl*2.);
    vec3 platte=mix(vec3(.045,.036,.040),vec3(.66,.60,.645)*(.18+hs*1.05),fuge)*(.70+.5*n82(floor(uvS*8.)+.5))*(.80+.30*mitte82);
    float flug=smoothstep(.52,.80,n82(vO*.55+31.)*.7+rau*.4)*(.35+.4*(1.-fuge));
    pfl82=pfl;fuge82=fuge;vec3 asche=mix(mix(erde,platte,pfl),vec3(.30,.283,.30)*(.6+.6*rau),flug*.55);
    vec3 laub=vec3(hl)*vec3(.20,.155,.175)*(.6+.8*rau);vec4 b82=texture2D(streu,vO*.43);float blatt=b82.a*smoothstep(.25,.6,n82(vO*.8+7.)+.35*smoothstep(0.,1.,vWert.x));
    laub=mix(laub,b82.rgb*.62,blatt);asche=mix(asche,b82.rgb*.9,b82.a*smoothstep(.40,.66,n82(vO*.7+21.)*.8+.45*smoothstep(-1.4,.2,vWert.x)-.12));
    diffuseColor.rgb*=mix(laub*vec3(.60,.50,.52),asche*vec3(.92,.86,.88),wegTeil)*(.30+.70*vWert.y);`)
   .replace('#include <normal_fragment_maps>',`vec3 mapN=mix(texture2D(normalMap,vO*.36).xyz,texture2D(steinN,uvS).xyz,wegTeil)*2.-1.;mapN.xy*=normalScale*mix(1.2,mix(.55,1.35,pfl82),wegTeil);normal=normalize(tbn*mapN);`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(roughnessFactor,mix(.62,mix(.55,.74,fuge82),pfl82),wegTeil);')
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.70,.72)*vWert.z*.55;
    for(int i=0;i<6;i++)totalEmissiveRadiance+=diffuseColor.rgb*vec3(1.,.09,.05)*glut[i].w*(1.-smoothstep(0.,glut[i].z*1.15,distance(vO,glut[i].xy)))*2.;`);};
  m.customProgramCacheKey=()=>'waldboden84';return m;
 }

 // Weiches Rauschen, 32 Felder, kachelt. Einmal gerechnet, statt zwölfmal je Bildpunkt
 function rauschBild(){const N=256,F=32,d=new Uint8Array(N*N*4),h=(x,y)=>{const v=sin((x&31)*127.1+(y&31)*311.7)*43758.5453;return v-floor(v);};for(let y=0;y<N;y++)for(let x=0;x<N;x++){const u=x/N*F,v=y/N*F,i=floor(u),j=floor(v);let a=u-i,b=v-j;a=a*a*(3-2*a);b=b*b*(3-2*b);const w=(h(i,j)*(1-a)+h(i+1,j)*a)*(1-b)+(h(i,j+1)*(1-a)+h(i+1,j+1)*a)*b,k=(y*N+x)*4;d[k]=d[k+1]=d[k+2]=w*255;d[k+3]=255;}
  const t=new T.DataTexture(d,N,N);t.wrapS=t.wrapT=T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.needsUpdate=true;bilder.push(t);return t;}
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
  const l=[];for(let i=0;i<40000&&l.length<760;i++){const x=nah(400,OST),z=nah(NORD,SUED),m=messen(x,z),rand=m.weg>.05&&m.weg<1.5,L=lichtung(x,z);if(m.weg<.05||m.raum<-7||ORT.sperrt(x,z)||truheNah(x,z,1.3)||r()>(rand?.30:L*.42))continue;const gross=rand?r()<.10:r()<.22,k=nah(.09,.30)*(gross?1.9:1);l.push([x,z,k]);
   // Neben einem großen Stein liegen ein paar kleine
   if(gross)for(let n=0;n<3;n++){const w=nah(0,6.283),d=k*nah(1.3,2.4),X=x+cos(w)*d,Z=z+sin(w)*d;if(messen(X,Z).weg>.05)l.push([X,Z,k*nah(.22,.45)]);}}
  const M=new T.Matrix4(),K=new T.Quaternion(),E=new T.Euler(),alle=l;for(let c=0;c<16;c++){const l=alle.filter(q=>floor((q[0]-WEST)/15)===c).sort((a,b)=>b[2]-a[2]);if(!l.length)continue;const N=new T.InstancedMesh(g,mat,l.length);l.forEach(([x,z,k],i)=>N.setMatrixAt(i,M.compose(new T.Vector3(x,boden(x,z)+k*.12,z),K.setFromEuler(E.set(nah(-.3,.3),nah(0,6),nah(-.3,.3))),new T.Vector3(k*nah(.9,1.5),k*nah(.5,.9),k*nah(.8,1.2)))));
  N.receiveShadow=true;N.name='Waldsteine';N.userData.steine=l.length;N.computeBoundingSphere();wurzel.add(N);}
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
  const A='./assets/wald/',S='./assets/chapter2/v0720/materials/cobblestone_floor_03_',[karte,laub,laubN,brettN,rinde,rindeN,stein,steinN]=await Promise.all([lade(A+'lilien.webp',true),lade(A+'laub.webp',true),lade(A+'laub-relief.webp'),lade(A+'rinde-relief.webp'),lade(A+'rinde2.webp',true),lade(A+'rinde2-relief.webp'),lade(S+'diff.jpg',true),lade(S+'normal.png')]);
  karte.wrapS=karte.wrapT=T.ClampToEdgeWrapping;
  pflanzen();s=9241;wurzel=new T.Group();wurzel.name='Roter Wald';netze=[];zellen=[];const pause=()=>new Promise(j=>setTimeout(j,0));await pause();
  bodenNetze(bodenStoff({laub,laubN,stein,steinN,streu:streuBild(),rausch:rauschBild()}));await pause();
  await lilien(lilienStoff(karte),pause);await pause();
  const holz=BAUM.rinde({rinde,rindeN}),plan=[];
  // Je Zelle drei Wuchsformen, jede ein Zeichenaufruf. Was weit vom Weg steht, bekommt die einfache Form
  const zelle=new Map();baeume.forEach((b,nr)=>{const raum=messen(b[0],b[1]).raum,i=floor(b[0]/15),j=floor((b[1]+60)/24),t=((i*2+j)%3+3)%3,f=b===RIESE?4:raum<-3.2?NAHE+((i+j)&1):raum>-1.6?[[0,4],[1,2],[5,3]][t][nr&1]:[2,0,1][t],k=i*100+j+','+f+','+(raum>-1.6?1:0);if(!zelle.has(k))zelle.set(k,[]);zelle.get(k).push(b);});
  const formen=[];for(let k=0;k<NAHE;k++){formen.push(BAUM.form(k));if(k%2)await pause();}formen.push(BAUM.form(0,2),BAUM.form(1,2));const fein=[];for(let k=0;k<NAHE;k++)fein.push(BAUM.form(k,1));await pause();
  const M=new T.Matrix4(),K=new T.Quaternion(),E=new T.Euler(0,0,0,'YXZ');
  for(const [k,l] of zelle){const nr=+k.split(',')[1],schatten=k.endsWith(',1'),N=new T.InstancedMesh(formen[nr],holz,l.length);l.forEach(([x,z,g,w],i)=>{const h=b=>sin(x*12.9+z*78.2+b)*.5;N.setMatrixAt(i,M.compose(new T.Vector3(x,boden(x,z)-.06*g,z),K.setFromEuler(E.set(h(1)*.09,w,h(2)*.09)),new T.Vector3(g*(1+h(3)*.12),g,g*(1+h(4)*.12))));
    if(nr<NAHE)plan.push({g:formen[nr],m:M.clone(),schatten,weg:an=>{const m=an?BAUM.NULL:plan_m;for(const o of [N,N.userData.fein])if(o?.userData.voll)m.toArray(o.userData.voll,i*16);else o?.setMatrixAt(i,m);N.instanceMatrix.needsUpdate=true;if(an)N.userData.geist82=(N.userData.geist82||0)+1;}});const plan_m=M.clone();});N.castShadow=schatten;N.receiveShadow=true;N.name='Kahle Bäume';N.computeBoundingSphere();wurzel.add(N);
   // Dieselben Bäume ohne die feinsten Zweige, sobald die ganze Zelle weit weg ist
   if(nr<NAHE){const F=new T.InstancedMesh(fein[nr],holz,l.length);for(let i=0;i<l.length;i++)F.setMatrixAt(i,(N.getMatrixAt(i,M),M));F.name='Kahle Bäume, fern';F.computeBoundingSphere();wurzel.add(F);F.userData={stufe:1};N.userData.stufe=0;N.userData.fein=F;einzeln(F);}
   else if(!schatten)einzeln(N);}
  BOEGEN.forEach(([x,z,w,h,d],i)=>{const m=new T.Mesh(BAUM.tor(w,h,i),holz);m.position.set(x,boden(x,z),z);m.rotation.y=d;m.castShadow=m.receiveShadow=true;m.name='Torbaum';m.updateMatrix();wurzel.add(m);plan.push({g:m.geometry,m:m.matrix.clone(),schatten:true,weg:an=>{m.material=an?leer:holz;}});});
  await pause();ORT.bauen(wurzel,{holz,rindeN:brettN,rinde,rindeRelief:rindeN,bilder,baeume});
  steine(new T.MeshStandardMaterial({color:0x7d747c,map:stein,normalMap:laubN,normalScale:new T.Vector2(1.3,1.3),roughness:.95,name:'Waldstein'}));
  seelenNetz();blattNetze();BAUM.planen(plan);BAUM.geisterBauen(wurzel,{rinde,rindeN});
  if(!hindernisse){hindernisse=true;for(const [x,z,g] of baeume)if(messen(x,z).raum>-2)Q.hindernis({x,z,w:.62*g,d:.62*g,margin:.2,baum82:true});for(const [x,z,w,,d] of BOEGEN)for(const v of [-1,1])Q.hindernis({x:x+v*w*cos(d),z:z-v*w*sin(d),w:.7,d:.9,margin:.2});for(const o of ORT.hindernisse)Q.hindernis(o);}
  for(const o of wurzel.children)if(o.geometry&&!o.userData.eigen82&&!o.isGroup){const b=o.boundingSphere||o.geometry.boundingSphere||(o.geometry.computeBoundingSphere(),o.geometry.boundingSphere);zellen.push([o,b.center.x+(o.position.x||0),b.center.z+(o.position.z||0),b.radius]);}
  Q.scene.add(wurzel);wurzel.updateMatrixWorld(true);
 }
 // Von den Baumgruppen im Hintergrund werden nur die Bäume gezeichnet, die auch im Bild stehen. Nur Gruppen ohne Schatten
 const einzeln=m=>{m.userData.voll=m.instanceMatrix.array.slice();m.userData.da=-1;if(!m.geometry.boundingSphere)m.geometry.computeBoundingSphere();},sicht=new T.Frustum(),sichtM=new T.Matrix4(),kugel=new T.Sphere(),einM=new T.Matrix4();
 function einzelnZeigen(m){
  const v=m.userData.voll,z=m.instanceMatrix.array,g=m.geometry.boundingSphere;let n=0,neu=false;
  for(let o=0;o<v.length;o+=16){if(!v[o]&&!v[o+1]&&!v[o+2])continue;kugel.copy(g).applyMatrix4(einM.fromArray(v,o));kugel.radius+=.8;if(!sicht.intersectsSphere(kugel))continue;const q=n++*16;if(z[q+12]!==v[o+12]||z[q+14]!==v[o+14]||z[q+5]!==v[o+5]){neu=true;for(let j=0;j<16;j++)z[q+j]=v[o+j];}}
  if(neu)m.instanceMatrix.needsUpdate=true;m.count=n;if(!n)m.visible=false;
 }
 let spar=0,eng=0,heilt=false,zellen=[];const leer=new T.MeshStandardMaterial({colorWrite:false,depthWrite:false,transparent:true,name:'Torbaum, verborgen'});
 function abbauen(){
  if(!wurzel)return;ORT.abbauen();BAUM.abbauen();zellen=[];wurzel.removeFromParent();const M=new Set();wurzel.traverse(o=>{o.geometry?.dispose();if(o.isInstancedMesh)o.dispose();for(const m of [].concat(o.material||[]))M.add(m);});for(const m of M)m.dispose();for(const t of bilder)t.dispose();
  bilder=[];netze=[];wurzel=null;wNetz=null;
 }

 // ---------- Je Bild ----------
 const spur=Array.from({length:4},()=>({x:0,z:-99,k:0}));let spurT=0,spurI=0;
 function tick(dt,held,figuren){
  if(!wurzel)return;U.zeit.value=(U.zeit.value+dt)%3600;U.held.value.set(held.x,held.y+.95,held.z);
  if(heilt)U.heil.value=min(120,U.heil.value+dt*(3+U.heil.value*.22));else if(!U.heil.value&&Q.offen('wald.grossespinne'))U.heil.value=120;else if(U.heil.value>=120&&!Q.offen('wald.grossespinne'))U.heil.value=0;if(U.heil.value>=120)heilt=false;
  // Drei Figuren live, eine für den Helden, vier Stellen seiner Spur: die Blüten richten sich erst nach und nach wieder auf
  const F=U.figur.value;let n=0;for(const g of figuren){if(n>=4)break;const p=g.position;if(g.visible===false||abs(p.x-held.x)>14)continue;F[n++].set(p.x,p.z,1,0);}for(;n<4;n++)F[n].set(0,-99,0,0);
  if((spurT-=dt)<=0){const v=spur[(spurI+3)%4];if(hypot(v.x-held.x,v.z-held.z)>.55){const q=spur[spurI++%4];q.x=held.x;q.z=held.z;q.k=1;spurT=.1;}}
  spur.forEach((q,i)=>{q.k=max(0,q.k-dt*.85);F[4+i].set(q.x,q.z,q.k*q.k*(3-2*q.k)*.9,0);});
  glueher.forEach((g,i)=>{g.t+=dt;const k=g.t<.5?g.t*2:exp(-(g.t-.5)*.16);U.glut.value[i].set(g.x,g.z,g.r*min(1,.3+g.t*1.6),g.t>26?0:k);});
  let nahe=1e9;Q.feuer.forEach((f,i)=>{const d=hypot(f[0]-held.x,f[1]-held.z);if(d<nahe){nahe=d;U.feuer.value.set(f[0],f[1],Q.brennt(i)?1:0,0);}});
  // Was weiter weg ist, als der Nebel sehen lässt, wird gar nicht erst gezeichnet
  // Dreiecke im Rahmen halten: Wird das letzte Bild zu voll, werden ferne Lilien, Steine und Baumkronen langsam einfacher
  {const n=Q.dreiecke?.()||0,c=Q.rufe?.()||0;if(c>141)eng=6;else eng=max(0,eng-dt);if(n>276000)spar=min(1,spar+dt*2.2);else if(n<252000)spar=max(0,spar-dt*.12);}
  const weit=Q.weit?.()||44;for(const [o,x,z,R] of zellen){if(o.userData.fort82){o.visible=false;continue;}const dz=z-held.z;const st=o.userData.stufe;o.visible=abs(x-held.x)-R<weit*.72&&dz+R>-weit&&dz-R<13&&(st===undefined||(hypot(x-held.x,dz)-R*.7>4.2-6*spar)===(st===1));}
  if(Q.kamera){sicht.setFromProjectionMatrix(sichtM.multiplyMatrices(Q.kamera.projectionMatrix,Q.kamera.matrixWorldInverse));for(const [o] of zellen)if(o.visible&&o.userData.voll)einzelnZeigen(o);}
  ORT.tick(dt,held);if(Q.kamera)BAUM.tick(dt,Q.kamera,held);
  for(const [m,x,z,R] of zellen)if(m.userData.steine){if(eng&&abs(x-held.x)>14)m.visible=false;m.count=Math.ceil(m.userData.steine*(abs(x-held.x)>16?.4:.8)*(1-.4*spar));}
  const teil=Q.wenig?.()?.6:1-.12*(Q.entlasten?.()||0);for(const [m,x,z,R] of zellen)if(m.userData.alle&&m.name==='Spinnenlilien')m.geometry.instanceCount=Math.ceil(m.userData.alle*(1-.34*spar*min(1,max(0,hypot(x-held.x,z-held.z)-4)/9))*min(teil,hypot(x-held.x,z-held.z)-R>19?.36:hypot(x-held.x,z-held.z)-R>12?.5:hypot(x-held.x,z-held.z)-R>8?.67:1));
 }
 return {heil(){heilt=true;},ORT,BAUM,bauen,abbauen,tick,wirbel,gluehen,boden,begehbar,baeume,seelen,get wurzel(){return wurzel;},get zahl(){return netze.reduce((a,m)=>a+m.userData.alle,0);}};
}
