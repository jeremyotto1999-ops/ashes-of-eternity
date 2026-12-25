// Seelenfalter am Aquädukt (Lore: Entwurf). Wenige kleine Falter in lockeren Schwärmen über Wasser und Blüten.
//
// Alle Falter sind ein einziger Zeichenaufruf. Umriss, Flug, Flügelschlag und Ausweichen rechnet die Grafikkarte.
// Vorder- und Hinterflügel sind echte Umrisse aus Dreiecken, dazu Leib und Fühler. Sie tragen das Gelb der Blüten,
// nur gedämpft, und werfen weder Licht noch Punkte aufs Wasser. Ohne Falter und mit alter Farbstimmung: ?falter=aus
import {FLUSS,RINNE} from './wasser-orte.js';

const DECK=.034;
// x, z, Höhe über dem Boden, Breite, Tiefe, Anzahl, Boden
export const SCHWAERME=[
 [68.5,-3.6,1.3,1.6,.9,2,DECK],      // Vorboten, noch vor dem Aquädukt
 [79.8,-6.2,1.1,2.4,1.0,5,RINNE.y],
 [89.5,-7.2,1.15,2.8,.9,7,RINNE.y],
 [97.2,-6.2,1.2,2.9,1.2,12,RINNE.y],
 [103.4,-5.2,1.25,2.8,1.3,12,DECK],
 [100.6,7.4,.9,2.6,.8,6,DECK],
 [110.6,-9.2,3.6,2.2,1.8,5,FLUSS],   // über dem Bruch, tief in der Schlucht
 [116.2,-4.0,1.1,1.9,1.1,5,DECK],
 // Pilgerdorf: weniger, sie folgen den Blüten
 [128.4,-5.6,1.0,2.2,1.0,4,DECK],[146.0,-4.2,1.2,2.4,1.3,8,DECK],[151.5,-7.0,1.0,2.2,1.1,5,DECK],[137.5,8.4,1.0,1.9,1.8,5,DECK],[148.0,10.6,1.0,2.6,1.0,5,DECK],[152.5,19.2,1.1,2.6,1.4,6,DECK],[161.0,8.4,1.0,2.2,1.5,5,DECK],[164.0,-12.0,1.0,1.5,2.4,4,DECK]
];
const SCHEUCHER=5,WEIT=34;
// Umrisse eines Flügels: x von der Wurzel nach außen, y nach vorn. Der Vorderflügel läuft spitz aus, der hintere ist rund.
const VORN=[[.02,.10],[.20,.40],[.48,.70],[.80,.90],[1.0,.88],[.97,.66],[.84,.42],[.66,.20],[.36,.03],[.04,-.04]];
const HINTEN=[[.03,.06],[.34,.04],[.60,.02],[.76,-.14],[.78,-.36],[.66,-.58],[.50,-.70],[.42,-.94],[.33,-.70],[.16,-.44],[.04,-.14]];

export function seelenfalter(T,Q){
 // Q: scene, wenig() = Stufe „Niedrig"
 let s=4711;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const U={zeit:{value:0},scheu:{value:Array.from({length:SCHEUCHER},()=>new T.Vector4(0,-99,0,0))}};
 // art: Flügelseite 1/-1, Leib 0. rand: 0 innen, 1 am Saum
 const p=[],a=[],ix=[],punkt=(x,y,z,art,rand)=>{p.push(x,y,z);a.push(art,rand);return a.length/2-1;};
 for(const seite of [1,-1])for(const [u,hoch] of [[HINTEN,-.03],[VORN,.02]]){
  const mx=u.reduce((q,v)=>q+v[0],0)/u.length,my=u.reduce((q,v)=>q+v[1],0)/u.length,innen=u.map(([x,y])=>punkt(mx+(x-mx)*.70,hoch,my+(y-my)*.70,seite,.25+.2*x)),aussen=u.map(([x,y])=>punkt(x,hoch,y,seite,1)),m=punkt(mx*.8,hoch,my*.8,seite,0),n=u.length;
  for(let i=0;i<n;i++){const j=(i+1)%n;ix.push(m,innen[i],innen[j],innen[i],aussen[i],aussen[j],innen[i],aussen[j],innen[j]);}}
 {const l=[[0,.34],[.045,.20],[.05,0],[.035,-.30],[0,-.44],[-.035,-.30],[-.05,0],[-.045,.20]].map(([x,z])=>punkt(x,.05,z,0,0));for(let i=1;i<l.length-1;i++)ix.push(l[0],l[i],l[i+1]);
  for(const v of [1,-1]){const A=punkt(v*.01,.05,.32,0,0),B=punkt(v*.03,.05,.32,0,0),C=punkt(v*.20,.12,.66,0,0);ix.push(A,B,C);}}
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('art',new T.Float32BufferAttribute(a,2));g.setIndex(ix);
 // Bunt gemischt, damit „Niedrig" einfach die zweite Hälfte weglässt und jeder Schwarm nur dünner wird
 const alle=[];SCHWAERME.forEach(([x,z,h,b,t,n,w],k)=>{for(let i=0;i<n;i++)alle.push({k:r(),mitte:[x+(r()+r()-1)*b*.8,w+h*(.45+.75*r()),z+(r()+r()-1)*t*.8,w],flug:[b*(.30+.45*r()),t*(.4+.6*r()),r()*100,.42+.34*r()],mehr:[.172+.062*r(),k]});});
 alle.sort((a,b)=>a.k-b.k);const feld=(n,k)=>g.setAttribute(n,new T.InstancedBufferAttribute(new Float32Array(alle.flatMap(f=>f[n])),k));feld('mitte',4);feld('flug',4);feld('mehr',2);g.instanceCount=alle.length;
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,side:T.DoubleSide,forceSinglePass:true,
  vertexShader:`attribute vec2 art,mehr;attribute vec4 mitte,flug;uniform float zeit;uniform vec4 scheu[${SCHEUCHER}];varying float vRand,vSicht,vLeib,vHell;varying vec2 vFl;
  // Weg eines Falters: der Schwarm treibt gemeinsam, jeder zieht darin seine Schleife und taumelt ein wenig
  vec3 weg(float t){float o=flug.z,k=mehr.y*1.9;return mitte.xyz+vec3(sin(zeit*.11+k)*1.1+sin(t*.43+o)*flug.x+sin(t*1.31+o*2.1)*.26,sin(t*.61+o*1.7)*.24+sin(t*2.3+o)*.10+sin(t*6.1+o*3.)*.022,sin(zeit*.09+k*2.)*.45+cos(t*.52+o*1.3)*flug.y+sin(t*1.57+o)*.20);}
  void main(){
   float t=zeit*flug.w+flug.z,g=mehr.x;vec3 o=weg(t),v=weg(t+.10)-o;
   // Ausweichen: zur Seite und nach oben, je näher und schneller die Figur
   float angst=0.;for(int i=0;i<${SCHEUCHER};i++){vec2 d=o.xz-scheu[i].xy;float l=length(d),w=scheu[i].z*(1.-smoothstep(.5,3.1,l));o.xz+=d/max(l,.15)*w*1.55;o.y+=w*(.75+.5*sin(flug.z*5.));angst=max(angst,w);}
   o.y=max(o.y,mitte.w+.16);
   vec2 r=normalize(v.xz+vec2(1e-4,0.));vec3 vor=normalize(vec3(r.x,.22,r.y)),seit=vec3(-r.y,0.,r.x),auf=normalize(cross(vor,seit));auf*=sign(auf.y);auf=normalize(auf+vec3(0.,0.,.28));
   // Flügelschlag: schnell nach unten, weich nach oben, zwischendurch kurz gleiten. Der Leib wippt dagegen.
   float ph=zeit*(7.6+3.4*fract(flug.z))*(1.+.5*angst)+flug.z*9.,ruhe=smoothstep(.45,.85,sin(zeit*.6+flug.z*7.))*(1.-angst),schlag=mix(.42+.88*sin(ph+.45*sin(ph)),.20+.08*sin(zeit*2.+flug.z),ruhe);
   vec3 q=position;float seite=art.x;if(abs(seite)>.5){float x=q.x;q.z*=.92;q.x=seite*x*cos(schlag);q.y+=x*sin(schlag);}
   vec3 w=o+(seit*q.x+auf*q.y+vor*q.z)*g;w.y-=sin(ph+.45*sin(ph))*g*.16*(1.-ruhe);
   vFl=vec2(abs(position.x),position.z);vRand=art.y;vLeib=1.-abs(seite);vHell=.80+.20*cos(schlag);vec4 mv=viewMatrix*vec4(w,1.);vSicht=1.-smoothstep(21.,${WEIT}.,-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`varying float vRand,vSicht,vLeib,vHell;varying vec2 vFl;
  void main(){
   // Flügel: helles Gelb an der Wurzel, tiefes Gold außen, dunkle Adern und ein breiter dunkler Saum mit hellen Flecken.
   float win=atan(vFl.y,vFl.x+.02),weit=length(vFl),ader=smoothstep(.80,.97,abs(sin(win*5.2+.4)))*smoothstep(.22,.42,weit);
   vec3 c=mix(vec3(.88,.64,.10),vec3(.62,.35,.006),smoothstep(.05,.95,weit));c*=1.-.72*ader;float saum=smoothstep(.58,.80,vRand);c=mix(c,vec3(.016,.013,.008),saum);c+=vec3(.50,.34,.05)*saum*smoothstep(.55,.95,sin(win*15.))*(1.-smoothstep(.80,.93,vRand));c=mix(c*vHell,vec3(.012,.011,.008),vLeib);
   if(vSicht<.01)discard;gl_FragColor=vec4(c,vSicht);
   #include <colorspace_fragment>
  }`});
 m.name='Seelenfalter';
 const netz=new T.Mesh(g,m);netz.name='Seelenfalter';netz.frustumCulled=false;netz.renderOrder=7;netz.visible=false;netz.userData.ohneSchatten82=true;Q.scene.add(netz);

 const alt=new WeakMap();
 let enge=0; // Kämpfen viele, verziehen sich die Falter
 function tick(dt,held,figuren){
  const da=held.x>44&&held.x<194;netz.visible=da;if(!da)return;
  U.zeit.value=(U.zeit.value+dt)%3600;let nahe=0;for(const f of figuren)if(f.visible&&Math.abs(f.position.x-held.x)<17&&Math.abs(f.position.z-held.z)<17)nahe++;enge+=(Math.min(1,Math.max(0,nahe-1)*.22)-enge)*Math.min(1,dt*2);g.instanceCount=Math.ceil(alle.length*(Q.wenig?.()?.5:1)*(1-.55*enge));
  let n=0;for(const f of figuren){if(n>=SCHEUCHER)break;const p=f.position;if(!f.visible||Math.abs(p.x-held.x)>14)continue;let a=alt.get(f);if(!a)alt.set(f,a={x:p.x,z:p.z,v:0});
   const v=Math.min(1,Math.hypot(p.x-a.x,p.z-a.z)/Math.max(dt,.004)/3);a.x=p.x;a.z=p.z;a.v+=(v-a.v)*Math.min(1,dt*(v>a.v?6:1.1));U.scheu.value[n++].set(p.x,p.z,.45+.55*a.v,0);}
  for(;n<SCHEUCHER;n++)U.scheu.value[n].set(0,-99,0,0);
 }

 // ---- Leises Flüstern, gerechnet: Hauch in Silben, ohne verständliche Worte. Endgültiger Klang mit Block 4 ----
 let schleife=null;
 function fluestern(ctx,ziel,ort,an,rohr=null){
  if(!an){if(schleife){try{schleife.o.stop();}catch{}schleife.g.disconnect();schleife=null;}return;}
  let laut=0,seite=0;for(const [x,z,,b] of SCHWAERME){const d=Math.max(0,Math.hypot(x-ort.x,z-ort.z)-b*.5),v=Math.pow(Math.max(0,1-d/9),1.6);if(v>laut){laut=v;seite=Math.max(-.75,Math.min(.75,(x-ort.x)/7));}}
  if(schleife&&rohr&&!schleife.rohr){try{schleife.o.stop();}catch{}schleife.g.disconnect();schleife=null;}
  if(!schleife&&rohr){if(laut<.01)return;const o=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?.();o.buffer=rohr.b;o.loop=true;o.loopStart=rohr.von;o.loopEnd=rohr.bis;g.gain.value=0;o.connect(g);p?g.connect(p).connect(ziel):g.connect(ziel);o.start(0,rohr.von);schleife={o,g,p,rohr:true};}
  if(!schleife){if(laut<.01)return;
   const lang=11,sr=ctx.sampleRate,n=lang*sr|0,b=ctx.createBuffer(2,n,sr);
   for(let c=0;c<2;c++){const d=b.getChannelData(c);
    for(let stimme=0;stimme<3;stimme++){let i=(.2+Math.random()*1.4)*sr|0;
     while(i<n-sr*.9){const silben=2+Math.random()*5|0;for(let k=0;k<silben&&i<n-sr*.5;k++){const l=(.07+.13*Math.random())*sr|0,f=[620,880,1250,1700,2300][Math.random()*5|0]*(.9+.2*Math.random()),R=Math.exp(-Math.PI*340/sr),k1=2*R*Math.cos(6.2832*f/sr),k2=-R*R,v=.05+.05*Math.random(),zisch=Math.random()<.3;let y1=0,y2=0,h=0;
       for(let j=0;j<l;j++){const w=Math.random()*2-1,y=w*.12+k1*y1+k2*y2;y2=y1;y1=y;h=w-h*.2;const e=Math.sin(Math.PI*j/l);d[i+j]+=(y+(zisch?h*.35:0))*e*e*v;}i+=l*(.8+.5*Math.random())|0;}
      i+=(.5+Math.random()*1.9)*sr|0;}}}
   const o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner?.();o.buffer=b;o.loop=true;f.type='lowpass';f.frequency.value=3200;g.gain.value=0;o.connect(f).connect(g);p?g.connect(p).connect(ziel):g.connect(ziel);o.start();schleife={o,g,p};}
  const t=ctx.currentTime;schleife.g.gain.setTargetAtTime(laut*(schleife.rohr?.8:.36),t,.6);schleife.p?.pan.setTargetAtTime(seite,t,.4);
 }
 // Beim Laden einmal zeigen, damit der Shader fertig ist
 function probe(an){netz.visible=an;}
 return {tick,fluestern,probe,netz,uniforms:U,anzahl:alle.length};
}
