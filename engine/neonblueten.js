// Neonblüten am Aquädukt: die eine satte Farbe dieses Ortes (Stilregel in STIL.md).
//
// Lockere Nester gelber Blüten am Boden und am Wasserrand, zur Mitte des Ortes hin dichter. Höhe, Größe und Öffnung
// sind je Büschel verschieden, Böen ziehen hindurch. Sechs Bündel (Instancing), dazu Spiegelung und weicher Schein. Kein Licht kommt in die
// Szene: Der Schein auf Stein, Held und Wasser ist eine kurze Formel, die friedhof-atmosphaere.js und wasser.js nutzen.
// Vergleich ohne Blüten und ohne Schein: ?blueten=aus
import {FLUSS,LACHEN,RINNE} from './wasser-orte.js';

export const BLUETEN=typeof location==='undefined'||new URLSearchParams(location.search).get('blueten')!=='aus';
export const GELB=[.93,.640,.005];                         // linear, tiefes Gelb, auf dem Bildschirm etwa #F7D20F
const MITTE=99;
// Felder: x, z, halbe Breite, halbe Tiefe, Büschel, Kraft des Scheins
export const FELDER=[
 [97.5,-6.05,9.6,.34,165,.85],     // Fuß der Rinne
 [98.5,-9.0,8.6,.26,80,.0],        // zwischen Rinne und Brüstung
 [103.6,-4.5,4.9,2.35,185,1.0],    // um die große Lache
 [97.6,-4.9,2.5,.75,70,.55],
 [100.6,7.9,5.2,.95,125,.80],      // Südrand
 [92.6,-5.9,2.8,.45,34,.0],
 [81.0,-5.2,4.0,1.9,34,.24],       // erste Vorboten
 [116.0,-3.6,3.2,1.9,34,.26],
 [113.5,8.4,3.0,.7,18,.0],
 [98.0,-29.6,17,3.6,150,.55]       // Ufer unten in der Schlucht
];
// Pilgerdorf: dieselbe Farbe überall zwischen den Häusern, am Brunnen, an Mauern, Beeten und Karren. Eigener Satz, damit
// das Aquädukt bleibt, wie es ist. Reihenfolge und Aufbau wie oben.
export const DORF=[
 [126.8,7.0,2.6,1.1,46,.42],[128.6,-7.0,3.4,.7,60,.40],[136.5,-6.6,3.2,1.0,74,.55],
 [146.0,-4.6,2.1,1.5,120,.90],[151.6,-7.4,3.2,1.3,96,.70],[158.5,-6.6,3.0,1.0,58,.40],
 [150.5,-17.6,3.4,1.0,80,.55],[135.0,-17.8,5.0,.8,52,.0],[164.0,-13.0,1.8,3.2,60,.42],
 [137.5,9.0,2.2,2.6,86,.62],[130.5,18.6,4.2,.9,48,.0],[147.0,10.4,3.6,.8,96,.70],
 [152.0,20.0,4.4,1.8,110,.72],[161.0,8.8,3.0,2.0,92,.66],[169.4,4.6,1.7,1.4,46,.36],[170.4,-8.0,1.0,4.6,50,.30],
 [124.2,-15.0,1.8,4.6,42,.0],[166.6,21.0,3.6,1.0,40,.0]
];
const BRUCH=[[89.2,6.6,7.6,6.4],[111.6,-6.5,7.4,6.6]];
const f=v=>Number(v).toFixed(4);

// Schein der Felder an einem Ort der Welt, 0 bis etwa 1. Ohne Exponentialfunktion, damit er überall billig bleibt.
export function bluetenGLSL(){
 const oben=FELDER.filter(q=>q[5]&&q[1]>-20),unten=FELDER.find(q=>q[1]<-20);
 const f2=DORF.filter(q=>q[5]);
 const teil=(q,rx,rz)=>`d=(o.xz-vec2(${f(q[0])},${f(q[1])}))*vec2(${f(1/rx)},${f(1/rz)});k=1./(1.+dot(d,d));s+=${f(q[5])}*k*k;`;
 return `float bluetenSchein82(vec3 o){vec2 d;float k,s=0.;if(o.x>175.){s=0.;}else if(o.x>122.){${f2.map(q=>teil(q,q[2]*.85+.7,q[3]+1.15)).join('')}k=max(0.,1.-max(o.y,0.)*.34);s=max(0.,s-.06)*k*k*.8;}else if(o.y>-1.5){${oben.map(q=>teil(q,q[2]*.85+.7,q[3]+1.15)).join('')}k=max(0.,1.-max(o.y,0.)*.34);s=max(0.,s-.045)*k*k;}else{${teil(unten,unten[2],unten[3]+1.6)}s=max(0.,s-.05)*.8;}return s;}\n`;
}

export function neonblueten(T,Q,dorf=false){
 // Q: scene, boden(x,z), tal(x,z), wenig()
 let s=dorf?73013:90210;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296),nah=(a,b)=>a+(b-a)*r(),glocke=()=>(r()+r()+r()-1.5)/1.5;
 const U={...T.UniformsUtils.clone(T.UniformsLib.fog),zeit:{value:0},figur:{value:Array.from({length:3},()=>new T.Vector4(0,-99,0,0))}};

 // ---- Ein Büschel: Blüten in verschiedenen Höhen, Größen und Öffnungen auf dünnen Stielen, Knospen und Halme ----
 // fern: einfache Fassung für das Ufer tief unten und für die Spiegelung
 function bueschel(k,fern=false){
  let q=511+k*97;const z=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296),n=(a,b)=>a+(b-a)*z();
  const p=[],w=[],o=[],ix=[];let fuss=0;const punkt=(x,y,zz,art,hell)=>{p.push(x,y,zz);w.push(art,hell);o.push(fuss);return p.length/3-1;};
  const bluete=(x,zz,h,g,neig,dreh,offen)=>{const kx=x*1.3,kz=zz*1.3,b=.0055;
   if(!fern){fuss=0;const a=punkt(x-b,0,zz,0,.1),c=punkt(x+b,0,zz,0,.1);fuss=h;const d=punkt(kx,h,kz,0,.7);ix.push(a,c,d);}fuss=h;
   const cn=Math.cos(neig),sn=Math.sin(neig),cd=Math.cos(dreh),sd=Math.sin(dreh);
   // Blütenteller zur Kamera geneigt: Ebene kippt um neig nach Süden
   const ort=(rad,win,hoch)=>{const u=Math.cos(win)*rad,v=Math.sin(win)*rad,y1=hoch*cn-v*sn,z1=hoch*sn+v*cn;return [kx+u*cd+z1*sd,h+y1,kz-u*sd+z1*cd];};
   const m=punkt(...ort(0,0,0),1,1),weit=Math.sqrt(1-offen*offen*.72);
   for(let i=0;i<5;i++){const a=i/5*6.2832+n(-.16,.16),l=g*n(.80,1.14),v=n(-.13,.10)+(Math.sin(a)>0?.05:-.08);
    // rundes Blütenblatt aus zwei Dreiecken, bei den kleinsten Blüten aus einem
    const r1=l*weit*(1-.12*offen),hoch=g*(.14+.75*offen);
    if(fern||g<.044){ix.push(m,punkt(...ort(r1,a+.40,hoch),1,.42+v),punkt(...ort(r1*.98,a-.40,hoch),1,.36+v));continue;}
    const c=punkt(...ort(r1*.88,a+.50,hoch*.8),1,.56+v),u=punkt(...ort(r1*1.05,a+.02,hoch),1,.30+v),e=punkt(...ort(r1*.86,a-.50,hoch*.8),1,.48+v);ix.push(m,c,u,m,u,e);}};
  // eine hohe, zwei mittlere, zwei kleine Blüten, bewusst ungleich verteilt
  for(const [h0,h1,g0,g1] of [[.23,.35,.060,.086],[.14,.22,.050,.072],[.11,.24,.046,.066],[.05,.11,.030,.046]].concat(fern?[]:[[.06,.15,.024,.038]])){const a=n(0,6.283),d=n(.03,.21);bluete(Math.cos(a)*d,Math.sin(a)*d,n(h0,h1),n(g0,g1),n(.15,.85),n(-.9,.9),Math.pow(z(),1.8)*.55);}
  if(!fern){for(let i=0;i<2;i++){const x=n(-.24,.24),zz=n(-.24,.24),h=n(.08,.24),g=n(.011,.018);fuss=0;const u=punkt(x-.005,0,zz,0,.1),v=punkt(x+.005,0,zz,0,.1);fuss=h;const a=punkt(x-g,h,zz,1,.24),b=punkt(x+g,h,zz,1,.34),c=punkt(x,h+g*2.6,zz,1,.6);ix.push(a,b,c,u,v,a);}
   for(let i=0;i<5;i++){const x=n(-.24,.24),zz=n(-.24,.24),a=n(0,6.28),h=n(.07,.24),d=n(.03,.12);fuss=0;const A=punkt(x-.010*Math.cos(a),0,zz-.010*Math.sin(a),0,.15),C=punkt(x+.010*Math.cos(a),0,zz+.010*Math.sin(a),0,.15);fuss=h;const D=punkt(x+d*Math.sin(a),h,zz+d*Math.cos(a),0,n(.6,1));ix.push(A,C,D);}}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('wert',new T.Float32BufferAttribute(w,2));g.setAttribute('kopf',new T.Float32BufferAttribute(o,1));g.setIndex(ix);return g;
 }
 // Ort eines Punktes im Büschel: Stiellänge je Büschel, Wind in ziehenden Böen, wer hindurchgeht drückt die Stiele weg
 const STAND=`vec3 stand82(vec3 position,float kopf){
   float c=cos(art.x),s=sin(art.x);vec3 q=position;q.y+=kopf*(art.w-1.);q*=ort.w;q.xz=mat2(c,s,-s,c)*q.xz;float h=max(q.y,0.);vec3 w=ort.xyz+q;
   float boe=.35+.65*smoothstep(-.35,.95,sin(ort.x*.42+ort.z*.23-zeit*.95)+.4*sin(ort.x*.17-zeit*.37));
   w.xz+=(vec2(.55,.16)*boe+vec2(sin(zeit*1.9+ort.x*1.1+art.y*6.283),.6*sin(zeit*1.55+ort.z*1.3+art.y*9.))*(.16+.30*boe)+.10*sin(zeit*4.3+kopf*40.+art.y*20.))*h*(.18+h*.9);
   for(int i=0;i<3;i++){vec2 d=ort.xz-figur[i].xy;float l=length(d),a=figur[i].z*(1.-smoothstep(.18,.85,l));w.xz+=d/max(l,.08)*a*h*1.15;w.y-=a*h*.55;}
   return w;}`;
 const BLATT=`vec3 blatt82(float hell,float ton){vec3 b=mix(vec3(.47,.230,.001),vec3(${GELB.map(f).join()}),smoothstep(.18,.66,hell));b=mix(b,vec3(.98,.76,.085),smoothstep(.80,1.,hell)*.75);return b*mix(vec3(1.),vec3(.88,.74,.9),ton);}`;
 const material=new T.ShaderMaterial({uniforms:U,fog:true,side:T.DoubleSide,vertexShader:`attribute vec2 wert;attribute float kopf;attribute vec4 ort,art;uniform float zeit;uniform vec4 figur[3];varying vec2 vWert;varying vec2 vArt;
  #include <common>
  #include <fog_pars_vertex>
  ${STAND}
  void main(){
   vec3 w=stand82(position,kopf);vWert=wert;
   // Was tief im Nest steht, liegt im Schatten der höheren Blüten
   vArt=vec2(art.z*(.42+.58*smoothstep(.02,.24,w.y-ort.y)),fract(art.y*7.31));vec4 mvPosition=viewMatrix*vec4(w,1.);gl_Position=projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,fragmentShader:`varying vec2 vWert;varying vec2 vArt;
  #include <common>
  #include <fog_pars_fragment>
  ${BLATT}
  void main(){
   vec3 stiel=mix(vec3(.006,.008,.004),vec3(.060,.072,.020),vWert.y);
   gl_FragColor=vec4(mix(stiel,blatt82(vWert.y,vArt.y),vWert.x)*vArt.x,1.);
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`});material.name='Neonblüten';

 // ---- Plätze: Nester statt gleichmäßiger Streuung, dichter zur Mitte hin ----
 const loch=(x,z)=>BRUCH.some(q=>Math.abs(x-q[0])<q[2]/2+.25&&Math.abs(z-q[1])<q[3]/2+.25);
 const imWasser=(x,z)=>x>RINNE.x0-.2&&x<RINNE.x1+.2&&Math.abs(z-RINNE.z)<1.22||LACHEN.some(q=>Math.hypot((x-q[0])/q[2],(z-q[1])/q[3])<.90);
 const kraft=x=>dorf?.8:Math.max(.34,1-Math.pow(Math.abs(x-MITTE)/21,1.4)*.72);
 // Lücken und Verdichtungen, damit kein Teppich entsteht
 const fleck=(x,z)=>.5+.27*Math.sin(x*1.27+1.9*Math.sin(z*.83+x*.31))+.23*Math.sin(z*1.9-x*.57+1.3*Math.sin(x*.71));
 const plaetze=[];
 for(const [cx,cz,b,t,n] of dorf?DORF:FELDER){const tief=!dorf&&cz<-20;let i=0,schutz=0;while(i<n&&schutz++<n*14){
   const zx=cx+(tief?nah(-1,1):glocke())*b*(tief?1:1.15),zz=cz+nah(-1,1)*t,wie=2+r()*8|0;
   for(let k=0;k<wie&&i<n;k++){
    // Kern des Nestes, dazu einzelne Ausreißer, die kleiner werden und den Rand auflösen
    const aus=r()<.24,x=zx+glocke()*(aus?2.1:.85),z=zz+glocke()*(aus?1.75:Math.min(.62,t*1.2));
    if(dorf?x<122.4||x>172.4:x<74.6||x>121.4)continue;let y;if(dorf){if(!Q.frei(x,z)||Math.abs(z-1)<1.5&&r()<.75)continue;y=Q.boden(x,z);}else
    if(tief){y=Q.tal(x,z);if(y<FLUSS+.04||y>FLUSS+2.1||z>-14.5)continue;}else{if(loch(x,z)||imWasser(x,z)||z<-9.28||z>9.2)continue;y=Q.boden(x,z);}
    if(!tief&&r()>(kraft(x)+.12)*(aus?1:.35+1.1*fleck(x,z)))continue;
    const g=tief?nah(1.35,2.1):(aus?nah(.55,.90):.70+.75*Math.pow(r(),1.7)+.12*fleck(x,z));
    plaetze.push([x,y-.01,z,g,r()*6.283,r(),nah(.74,1.10)*(tief?.72:.74+.26*kraft(x)),aus?nah(.55,1.0):.60+1.0*r()*r()+.25*r()]);i++;}
  }}
 const gruppe=new T.Group();gruppe.name=dorf?'Neonblüten Dorf':'Neonblüten';gruppe.visible=false;const netze=[];
 const setze=(g,l)=>{const ort=new Float32Array(l.length*4),art=new Float32Array(l.length*4);l.forEach((p,i)=>{ort.set(p.slice(0,4),i*4);art.set(p.slice(4),i*4);});
  g.setAttribute('ort',new T.InstancedBufferAttribute(ort,4));g.setAttribute('art',new T.InstancedBufferAttribute(art,4));g.instanceCount=l.length;
  const k=new T.Box3().setFromPoints(l.map(p=>new T.Vector3(p[0],p[1],p[2])));g.boundingSphere=k.getBoundingSphere(new T.Sphere());g.boundingSphere.radius+=.8;return g;};
 (dorf?[[122,134],[134,144.5],[144.5,155],[155,173]]:[[74,86],[86,94],[94,99.5],[99.5,105],[105,122.1],null]).forEach((q,nr)=>{const l=plaetze.filter(p=>q?p[1]>-2&&p[0]>=q[0]&&p[0]<q[1]:p[1]<=-2).sort((p,q)=>p[5]-q[5]);if(!l.length)return;
  const m=new T.Mesh(setze(bueschel(nr,!q),l),material);m.name='Neonblüten '+nr;m.userData.ohneSchatten82=true;m.userData.alle=l.length;gruppe.add(m);netze.push(m);});

 // ---- Ruhige Spiegelung in den Lachen ----
 // Zu jedem Büschel vier weiche Lichtstreifen, genau dort, wo die Kamera das Spiegelbild der Blüten sieht, nach unten
 // lang gezogen wie auf stillem Wasser. Kein zweites Bild der Szene. Die Streifen fließen weich ineinander.
 if(!dorf){const l=plaetze.filter(p=>p[1]>-1&&LACHEN.some(q=>{const dx=(p[0]-q[0])/(q[2]+.5),dz=p[2]-q[1];return Math.abs(dx)<1&&dz<q[3]*.35&&dz>-q[3]-1.5;})).sort((p,q)=>p[5]-q[5]);
  if(l.length){const p=[],e=[],ix=[];[[-.13,.30,.05],[.12,.20,-.09],[.02,.15,.13],[-.20,.10,-.12]].forEach(([x,h,z],k)=>{for(const [a,b] of [[-1,-1],[1,-1],[-1,1],[1,1]]){p.push(x,h,z);e.push(a,b);}ix.push(k*4,k*4+1,k*4+2,k*4+2,k*4+1,k*4+3);});
   const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('ecke',new T.Float32BufferAttribute(e,2));g.setIndex(ix);
   const m=new T.Mesh(setze(g,l),new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.CustomBlending,blendSrc:T.OneMinusDstColorFactor,blendDst:T.OneFactor,
   vertexShader:`attribute vec2 ecke;attribute vec4 ort,art;uniform float zeit;uniform vec4 figur[3];varying vec3 vWert;varying vec2 vOrt;
   ${STAND}
   void main(){vec3 w=stand82(position,position.y);float y=.040,h=max(w.y-y,.02);vec3 c=cameraPosition,s=vec3(w.x,y-h*1.5,w.z);vec2 q=c.xz+(s.xz-c.xz)*(c.y-y)/(c.y-s.y);
    // Streifen läuft auf die Kamera zu, im Bild also senkrecht
    vec2 r=normalize(c.xz-w.xz);q+=vec2(-r.y,r.x)*ecke.x*(.085+.06*ort.w)+r*(ecke.y*(.26+h*1.5)+h*.75);q.x+=sin(q.y*2.1+zeit*.45+q.x*.5)*.020;
    vOrt=q;vWert=vec3(ecke,art.z*(.75+.5*fract(art.y*5.7+position.x*3.)));gl_Position=projectionMatrix*viewMatrix*vec4(q.x,y,q.y,1.);}`,
   fragmentShader:`uniform float zeit;varying vec3 vWert;varying vec2 vOrt;
   void main(){float innen=-1.;${LACHEN.map(q=>`innen=max(innen,(1.-length((vOrt-vec2(${f(q[0])},${f(q[1])}))/vec2(${f(q[2])},${f(q[3])})))*${f(Math.min(q[2],q[3]))});`).join('')}
    float d=max(0.,1.-dot(vWert.xy,vWert.xy)),zug=.84+.16*sin(vOrt.y*13.+1.2*sin(vOrt.x*1.3+zeit*.35)+zeit*.4);
    gl_FragColor=vec4(vec3(.92,.66,.08)*d*d*vWert.z*zug*.165*smoothstep(-.10,.42,innen),1.);
   }`}));m.name='Neonblüten Spiegelung';m.renderOrder=2;m.geometry.boundingSphere.radius+=1.5;m.userData.ohneSchatten82=true;m.userData.alle=l.length;gruppe.add(m);netze.push(m);}}

 // ---- Weicher Schein in der Luft über den Nestern: wenige große, sehr schwache Scheiben ----
 {const l=[];for(const p of plaetze){if(l.length>=72)break;if(r()<.5&&l.every(q=>Math.hypot(q[0]-p[0],q[2]-p[2])>(p[1]<-1?2.2:.95)))l.push([p[0],p[1]+.16,p[2],(p[1]<-1?2.4:1.25)*nah(.8,1.25),p[6]]);}
  const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);const ort=new Float32Array(l.length*4),stark=new Float32Array(l.length);l.forEach((p,i)=>{ort.set(p.slice(0,4),i*4);stark[i]=p[4];});
  g.setAttribute('ort',new T.InstancedBufferAttribute(ort,4));g.setAttribute('stark',new T.InstancedBufferAttribute(stark,1));g.instanceCount=l.length;
  const m=new T.Mesh(g,new T.ShaderMaterial({uniforms:{zeit:U.zeit},transparent:true,depthWrite:false,blending:T.AdditiveBlending,vertexShader:`attribute vec4 ort;attribute float stark;uniform float zeit;varying vec2 q;varying float v;
   void main(){q=position.xy;vec4 mv=viewMatrix*vec4(ort.xyz,1.);mv.xy+=position.xy*vec2(ort.w,ort.w*.72);mv.z+=.35;v=stark*(.86+.14*sin(zeit*.8+ort.x*1.7))*(1.-smoothstep(22.,42.,-mv.z));gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`varying vec2 q;varying float v;void main(){float d=max(0.,1.-dot(q,q));gl_FragColor=vec4(vec3(.56,.36,.012)*d*d*d*v*.15,1.);}`}));
  m.name='Neonblüten Schein';m.renderOrder=6;m.frustumCulled=false;m.userData.ohneSchatten82=true;m.userData.alle=l.length;gruppe.add(m);netze.push(m);}
 Q.scene.add(gruppe);

 const alt=new WeakMap();
 let enge=0; // Je mehr Gegner im Bild sind, desto lichter stehen die Blüten: So bleibt das Bild unter 300.000 Dreiecken
 function tick(dt,held,figuren){
  const da=dorf?held.x>100&&held.x<196:held.x>46&&held.x<146;gruppe.visible=da;if(!da)return;U.zeit.value=(U.zeit.value+dt)%3600;
  let nahe=0;for(const g of figuren)if(g.visible&&Math.abs(g.position.x-held.x)<17&&Math.abs(g.position.z-held.z)<17)nahe++;enge+=(Math.min(1,Math.max(0,nahe-1)*.22)-enge)*Math.min(1,dt*2);
  const teil=(Q.wenig?.()?.5:1)*(1-.6*enge);for(const m of netze){const s=m.geometry.boundingSphere,fern=s?Math.max(0,Math.abs(s.center.x-held.x)-s.radius-1):0;m.geometry.instanceCount=Math.ceil(m.userData.alle*teil*(dorf?.84*Math.min(1,Math.max(.5,1-(held.z-24)*.1))*Math.max(.28,1-fern*.17):Math.max(.34,1-fern*.1)));} // weit entfernte Nester etwas lichter
  let n=0;const F=U.figur.value;for(const g of figuren){if(n>=3)break;const p=g.position;if(!g.visible||Math.abs(p.x-held.x)>13||p.y<-.8||p.y>1.2)continue;F[n++].set(p.x,p.z,1,0);}for(;n<3;n++)F[n].set(0,-99,0,0);
 }
 function probe(an){gruppe.visible=an;}
 return {tick,probe,gruppe,anzahl:plaetze.length};
}
