// Seelenfalter am Aquädukt (Lore: Entwurf). Schwärme über dem Wasser, gelbgrün in einer entsättigten Umgebung.
//
// Alle Falter samt Schein und Spiegelbild sind ein einziger Zeichenaufruf. Flug, Flügelschlag und Ausweichen rechnet
// die Grafikkarte. Es kommt kein Licht dazu: Der Schimmer auf dem Wasser ist ein Wert im Wasser-Shader (wasser.js).
// Das Spiegelbild wird auf die Wasserfläche gerechnet und nur dort gezeichnet, wo wirklich Wasser liegt.
// Vergleich ohne Falter und mit der alten Farbstimmung: ?falter=aus
import {FLUSS,LACHEN} from './wasser.js';

const RINNE=.13,DECK=.034;
// x, z, Höhe über dem Wasser, Breite, Tiefe, Anzahl, Wasserspiegel
export const SCHWAERME=[
 [68.5,-3.6,1.5,1.6,.9,5,DECK],      // Vorboten, noch vor dem Aquädukt
 [77.6,-7.5,1.25,2.2,.8,18,RINNE],
 [82.0,-5.6,1.35,2.0,1.1,20,DECK],
 [89.5,-7.6,1.3,3.0,.8,24,RINNE],
 [97.0,-7.4,1.4,2.6,.9,26,RINNE],
 [103.4,-5.4,1.45,2.8,1.2,30,DECK],
 [110.6,-9.2,3.6,2.2,1.8,24,FLUSS],  // über dem Bruch, tief in der Schlucht
 [116.2,-4.0,1.35,1.9,1.1,18,DECK]
];
const SCHEUCHER=5,WEIT=34;

export function seelenfalter(T,Q){
 // Q: scene, wasser (Uniforms aus wasser.js oder null), wenig() = Stufe „Niedrig"
 let s=4711;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
 const U={zeit:{value:0},scheu:{value:Array.from({length:SCHEUCHER},()=>new T.Vector4(0,-99,0,0))},lachen:{value:LACHEN.map(q=>new T.Vector4(...q))}};
 // Ein Falter: Schein (0), zwei Flügel (1, -1), Leib (2)
 const p=[],u=[],a=[],ix=[],tafel=(ecken,art)=>{const o=a.length;for(const [x,y,z,h,v] of ecken){p.push(x,y,z);u.push(h,v);a.push(art);}ix.push(o,o+1,o+2,o+2,o+1,o+3);};
 tafel([[-1,-1,0,-1,-1],[1,-1,0,1,-1],[-1,1,0,-1,1],[1,1,0,1,1]],0);
 for(const q of [1,-1])tafel([[0,0,-1,0,-1],[1,0,-1,1,-1],[0,0,1,0,1],[1,0,1,1,1]],q);
 tafel([[-1,0,-1,-1,-1],[1,0,-1,1,-1],[-1,0,1,-1,1],[1,0,1,1,1]],2);
 const g=new T.InstancedBufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('art',new T.Float32BufferAttribute(a,1));g.setIndex(ix);
 // Bunt gemischt, damit „Niedrig" einfach die zweite Hälfte weglässt und jeder Schwarm nur dünner wird
 const alle=[];SCHWAERME.forEach(([x,z,h,b,t,n,w])=>{for(let i=0;i<n;i++)alle.push({k:r(),mitte:[x+(r()+r()-1)*b*.7,w+h*(.55+.75*r()),z+(r()+r()-1)*t*.7,w],flug:[b*(.35+.5*r()),t*(.4+.6*r()),r()*100,.55+.6*r()],wuchs:.115+.075*r()*r()});});
 alle.sort((a,b)=>a.k-b.k);
 const mitte=[],flug=[],mehr=[];for(const f of alle)for(const spiegel of [1,0]){mitte.push(...f.mitte);flug.push(...f.flug);mehr.push(f.wuchs,spiegel);}
 g.setAttribute('mitte',new T.InstancedBufferAttribute(new Float32Array(mitte),4));g.setAttribute('flug',new T.InstancedBufferAttribute(new Float32Array(flug),4));g.setAttribute('mehr',new T.InstancedBufferAttribute(new Float32Array(mehr),2));
 g.instanceCount=alle.length*2;
 const m=new T.ShaderMaterial({uniforms:U,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
  vertexShader:`attribute float art;attribute vec4 mitte,flug;attribute vec2 mehr;uniform float zeit;uniform vec4 scheu[${SCHEUCHER}];
  varying vec2 vUv,vNass;varying float vArt,vSicht,vSpiegel,vPuls,vStufe;
  // Weg eines Falters: große ruhige Schleife, darüber das typische Taumeln
  vec3 weg(float t){float o=flug.z;return mitte.xyz+vec3(sin(t*.43+o)*flug.x+sin(t*1.31+o*2.1)*.34+sin(t*4.7+o)*.06,sin(t*.61+o*1.7)*.30+sin(t*2.3+o)*.13+sin(t*7.9+o*3.)*.045,cos(t*.52+o*1.3)*flug.y+sin(t*1.57+o)*.24);}
  void main(){
   float t=zeit*flug.w+flug.z,g=mehr.x;vec3 o=weg(t),v=weg(t+.12)-o;
   // Ausweichen: zur Seite und nach oben, je näher und schneller die Figur
   float angst=0.;for(int i=0;i<${SCHEUCHER};i++){vec2 d=o.xz-scheu[i].xy;float l=length(d),w=scheu[i].z*(1.-smoothstep(.5,3.1,l));o.xz+=d/max(l,.15)*w*1.55;o.y+=w*(.75+.5*sin(flug.z*5.));angst=max(angst,w);}
   o.y=max(o.y,mitte.w+.16);
   vPuls=.72+.28*sin(zeit*1.1+flug.z*3.);vArt=art;vUv=uv;vSpiegel=mehr.y;vStufe=step(mitte.w,-1.);
   vec3 w;
   if(art<.5&&art>-.5){vec3 re=vec3(viewMatrix[0][0],viewMatrix[1][0],viewMatrix[2][0]),ho=vec3(viewMatrix[0][1],viewMatrix[1][1],viewMatrix[2][1]);w=o+(re*position.x+ho*position.y)*g*3.4;}
   else{vec2 r=normalize(v.xz+vec2(1e-4,0.));vec3 vor=vec3(r.x,.0,r.y),seit=vec3(-r.y,0.,r.x);
    // Schlagen, zwischendurch kurz gleiten
    float ruhe=smoothstep(.55,.9,sin(zeit*.7+flug.z*7.))*(1.-angst),schlag=mix(.35+1.0*sin(zeit*(15.+6.*fract(flug.z))+flug.z*9.),.28,ruhe);
    vec3 q;if(art>1.5)q=vec3(position.x*.07,.01,position.z*.62);else q=vec3(art*position.x*cos(schlag),position.x*sin(schlag),position.z*.92);
    vec3 auf=normalize(vec3(0.,1.,0.)-vor*.45);vec3 v2=normalize(vor+vec3(0.,.45,0.));w=o+(seit*q.x+auf*q.y+v2*q.z)*g;}
   if(mehr.y>.5){// an der Wasserfläche gespiegelt und entlang des Blicks auf sie gelegt
    float h=mitte.w+.012;w.y=2.*h-w.y;vec3 c=cameraPosition;float f=(c.y-h)/max(c.y-w.y,.01);w=c+(w-c)*f;w.x+=(sin(w.z*17.+zeit*2.1)+sin(w.z*31.-zeit*3.3)*.5)*.03;}
   vNass=w.xz;vec4 mv=viewMatrix*vec4(w,1.);vSicht=1.-smoothstep(19.,${WEIT}.,-mv.z);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec4 lachen[${LACHEN.length}];uniform float zeit;varying vec2 vUv,vNass;varying float vArt,vSicht,vSpiegel,vPuls,vStufe;
  void main(){
   float da=vSicht;
   if(vSpiegel>.5){float n=0.;
    if(vStufe>.5)n=step(74.2,vNass.x)*step(vNass.x,121.8);
    else{n=smoothstep(.0,.12,.70-abs(vNass.y+7.7))*step(74.7,vNass.x)*step(vNass.x,107.7);for(int i=0;i<${LACHEN.length};i++)n=max(n,1.-smoothstep(.72,.98,length((vNass-lachen[i].xy)/lachen[i].zw)));}
    da*=n*(.62+.16*sin(vNass.x*23.+vNass.y*41.+zeit*2.7));}
   if(da<.004)discard;
   if(abs(vArt)<.5){float d=length(vUv),f=pow(max(0.,1.-d),2.4);gl_FragColor=vec4(vec3(.37,.42,.035)*f*.62*vPuls*da,0.);return;}
   if(vArt>1.5){float d=length(vUv*vec2(1.,1.));float k=1.-smoothstep(.7,1.,d);gl_FragColor=vec4(vec3(.16,.17,.05)*k*da,k*da);return;}
   // Vorder- und Hinterflügel aus zwei Ellipsen, dunkler Rand, feine Adern
   vec2 q=vUv,a=(q-vec2(.50,.36))*mat2(.88,-.47,.47,.88),b=(q-vec2(.36,-.42))*mat2(.86,.5,-.5,.86);
   float e=min(length(a/vec2(.56,.36)),length(b/vec2(.42,.36))),k=1.-smoothstep(.90,1.,e);if(k<.01)discard;
   float ader=smoothstep(.80,1.,abs(sin(atan(q.y,q.x+.08)*9.)))*smoothstep(.18,.5,length(q)),rand=smoothstep(.66,.95,e);
   vec3 c=mix(vec3(.80,.85,.20),vec3(.66,.74,.075),smoothstep(.05,.55,length(q)));c=mix(c,vec3(.31,.38,.04),max(rand*.85,ader*.45));
   float s=k*da;gl_FragColor=vec4(c*(.74+.26*vPuls)*s,s*.94);}`});
 m.name='Seelenfalter';
 const netz=new T.Mesh(g,m);netz.name='Seelenfalter';netz.frustumCulled=false;netz.renderOrder=7;netz.visible=false;netz.userData.ohneSchatten82=true;Q.scene.add(netz);

 const alt=new WeakMap(),schein=Q.wasser?.schein?.value;let bei=-1,stark=0;
 function tick(dt,held,figuren){
  const da=held.x>44&&held.x<142;netz.visible=da;if(!da){if(schein)schein.z=0;stark=0;return;}
  U.zeit.value=(U.zeit.value+dt)%3600;g.instanceCount=alle.length*2*(Q.wenig?.()?.5:1)|0;
  let n=0;for(const f of figuren){if(n>=SCHEUCHER)break;const p=f.position;if(!f.visible||Math.abs(p.x-held.x)>14)continue;let a=alt.get(f);if(!a)alt.set(f,a={x:p.x,z:p.z,v:0});
   const v=Math.min(1,Math.hypot(p.x-a.x,p.z-a.z)/Math.max(dt,.004)/3);a.x=p.x;a.z=p.z;a.v+=(v-a.v)*Math.min(1,dt*(v>a.v?6:1.1));U.scheu.value[n++].set(p.x,p.z,.45+.55*a.v,0);}
  for(;n<SCHEUCHER;n++)U.scheu.value[n].set(0,-99,0,0);
  // Schimmer auf dem Wasser: immer beim nächsten Schwarm, Wechsel nur im Dunkeln
  if(schein){let b=0,d=1e9;SCHWAERME.forEach((q,i)=>{const e=Math.abs(q[0]-held.x);if(i&&e<d){d=e;b=i;}});
   if(bei!==b){stark-=dt*1.4;if(stark<=0){stark=0;bei=b;}}else stark=Math.min(1,stark+dt*.9);
   if(bei>=0){const q=SCHWAERME[bei];schein.set(q[0]+Math.sin(U.zeit.value*.4)*.5,q[1],stark*(.85+.15*Math.sin(U.zeit.value*1.7)),q[3]*1.35);}}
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
