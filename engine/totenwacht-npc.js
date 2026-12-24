// Story-Figuren vom ersten Aschenfeuer bis zu Garran: Kerzenfrau, Oren, Küster, letzter Wachmann.
// Je Figur ein Netz mit wenigen Gelenken. Ruhebewegung, Blick zum Spieler und kleine Gesten werden hier gerechnet.
export const NPC={
 kerzenfrau:{datei:'assets/figuren/kerzenfrau.glb',atem:[.020,2.1],wiegen:.012,blick:[.75,.30],licht:[0xffa050,6,5]},
 oren:{datei:'assets/figuren/oren.glb',atem:[.022,1.55],wiegen:.010,blick:[.70,.28],licht:[0xff9a45,9,6]},
 kuester:{datei:'assets/figuren/kuester.glb',atem:[.014,1.1],wiegen:.016,blick:[.6,.25],licht:[0xa9b4c4,4,5]},
 jorin:{datei:'assets/figuren/jorin.glb',atem:[.020,1.45],wiegen:.018,blick:[.70,.26],licht:[0xff9a45,7,5]},
 wachmann:{datei:'assets/figuren/wachmann.glb',atem:[.018,1.35],wiegen:.008,blick:[.65,.25],licht:[0xff9a45,5,5]}
};
export async function npcBauen(T,name,laden,klon){
 const d=NPC[name],a=await laden(d.datei),modell=klon?klon(a.scene):a.scene,gruppe=new T.Group();gruppe.name='NPC_'+name;gruppe.add(modell);const stoffe=[],netze=[];
 modell.traverse(o=>{if(o.isMesh){o.castShadow=true;o.receiveShadow=false;o.frustumCulled=true;o.material=o.material.clone();stoffe.push(o.material);netze.push(o);}});
 modell.updateMatrixWorld(true);for(const n of netze)if(n.isSkinnedMesh){n.computeBoundingSphere();n.boundingSphere.radius*=1.15;}
 const g={},ruhe={};modell.traverse(o=>{if(o.isBone){g[o.name]=o;ruhe[o.name]=o.quaternion.clone();}});
 const e=new T.Euler(),q=new T.Quaternion(),v=new T.Vector3(),w=new T.Vector3();let uhr=Math.random()*9,yaw=0,pitch=0,naechste=6+Math.random()*5,geste=0,rede=0;
 const setze=(n,x,y,z)=>{if(!g[n])return;g[n].quaternion.copy(ruhe[n]).multiply(q.setFromEuler(e.set(x,y,z,'YXZ')));};
 const f={name,gruppe,modell,netze,stoffe,gelenke:g,licht:d.licht,rede(an=1.6){rede=an;},
  schritt(dt,{blick=null}={}){
   uhr+=dt;const at=Math.sin(uhr*d.atem[1]),wg=Math.sin(uhr*.47)+.5*Math.sin(uhr*.81+1);let zy=Math.sin(uhr*.31)*.10,zp=0;
   if(blick&&g.kopf){g.kopf.getWorldPosition(v);w.copy(blick).sub(v);gruppe.updateWorldMatrix(true,false);const me=gruppe.matrixWorld.elements,r=Math.atan2(me[8],me[10]),ab=Math.atan2(w.x,w.z)-r,win=Math.atan2(Math.sin(ab),Math.cos(ab)),l=Math.hypot(w.x,w.z);if(l<6&&Math.abs(win)<1.9){zy=Math.max(-d.blick[0],Math.min(d.blick[0],win));zp=Math.max(-d.blick[1],Math.min(d.blick[1],-Math.atan2(w.y,l)));}}
   const k=1-Math.exp(-dt*3.2);yaw+=(zy-yaw)*k;pitch+=(zp-pitch)*k;rede=Math.max(0,rede-dt);
   naechste-=dt;if(naechste<0){naechste=7+Math.random()*7;geste=1;}geste=Math.max(0,geste-dt*.42);const s=Math.sin(Math.PI*geste),nick=rede>0?Math.sin(uhr*7.3)*.022+Math.sin(uhr*3.1)*.03:0;
   setze('brust',at*d.atem[0]+s*.02,yaw*.18+wg*d.wiegen,wg*d.wiegen*.9);setze('kopf',pitch*.9-at*d.atem[0]*.6+nick+s*(f.kopfGeste?.[0]??.05),yaw*.80+s*(f.kopfGeste?.[1]??0),-yaw*.06+wg*.006);
   f.eigen?.(dt,{uhr,at,wg,s,rede,setze});
  }};
 EIGEN[name]?.(T,f,d);return f;
}
const EIGEN={
 // Zählt mit der linken Hand, Kerze für Kerze. Die Flamme sitzt am Gelenk "flamme".
 kerzenfrau(T,f){f.kopfGeste=[.12,.10];const fl=flammenNetz(T,1,'NPC_Handflamme');f.gruppe.add(fl);f.netze.push(fl);f.stoffe.push(fl.material);const o=new T.Object3D(),v=new T.Vector3();let zahl=0;
  f.eigen=(dt,{uhr,wg,s,rede,setze})=>{const takt=rede>0?.25:1;zahl+=dt*.55*takt;const t=zahl%1,tipp=Math.sin(Math.PI*Math.min(1,t*2.2))**2,fern=Math.floor(zahl)%7-3;setze('arm_l',.05-tipp*.13,fern*.055+wg*.01,0);setze('arm_r',Math.sin(uhr*1.3)*.012,0,wg*.008);
   if(f.gelenke.flamme){f.gelenke.flamme.updateWorldMatrix(true,false);v.setFromMatrixPosition(f.gelenke.flamme.matrixWorld);f.gruppe.worldToLocal(v);flammeSetzen(o,fl,0,v,1.05,uhr,3);fl.instanceMatrix.needsUpdate=true;}
   f.stoffe[0].emissiveIntensity=1.5+.3*Math.sin(uhr*11)+.2*Math.sin(uhr*17.3);};},
 oren(T,f){f.kopfGeste=[.10,0];let schwung=0,tempo=0;f.eigen=(dt,{uhr,wg,s,setze})=>{const zug=wg*.010+s*.10;tempo+=(-schwung*22+zug*6)*dt;tempo*=1-1.1*dt;schwung+=tempo*dt;setze('arm_l',-s*.05,0,wg*.006);setze('laterne',schwung+s*.05,Math.sin(uhr*.6)*.10,Math.sin(uhr*1.9)*.02-wg*.006);
  const fl=.85+.10*Math.sin(uhr*9.1)+.08*Math.sin(uhr*14.7+2);f.stoffe.forEach(m=>m.emissiveIntensity=2.1*fl);};
  // Das Andenken ist das zweite Teilnetz: nach der Lysa-Aufgabe trägt es der Held.
  f.andenken=an=>{const n=f.netze.find(n=>/_Haende/.test(n.material.name));if(n)n.visible=an;};},
 // Jorin wiegt sich wie im Boot, die Laterne schwingt nach.
 jorin(T,f){f.kopfGeste=[.04,.22];let schwung=0,tempo=0;f.eigen=(dt,{uhr,wg,s,rede,setze})=>{const zug=wg*.02+s*.08+(rede>0?Math.sin(uhr*2.1)*.02:0);tempo+=(-schwung*18+zug*6)*dt;tempo*=1-.9*dt;schwung+=tempo*dt;setze('arm_l',-s*.09-(rede>0?.05+.03*Math.sin(uhr*2.4):0),0,wg*.008);setze('laterne',schwung+s*.09,Math.sin(uhr*.5)*.12,Math.sin(uhr*1.6)*.03-wg*.008);const fl=.85+.10*Math.sin(uhr*8.3)+.08*Math.sin(uhr*13.9+1);f.stoffe.forEach(m=>m.emissiveIntensity=2.1*fl);};},
 // Gestalt aus Asche. zerfall(0) = ganz, zerfall(1) = fort. Von oben nach unten, mit Glutsaum und treibenden Flocken.
 kuester(T,f){const z={value:0},boden={value:0},zeit={value:0};
  for(const m of f.stoffe){m.customProgramCacheKey=()=>'npc-zerfall';m.onBeforeCompile=s=>{s.uniforms.uZ=z;s.uniforms.uBoden=boden;s.vertexShader=s.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 vAsche;').replace('#include <project_vertex>','#include <project_vertex>\nvAsche=(modelMatrix*vec4(transformed,1.)).xyz;');
   s.fragmentShader=s.fragmentShader.replace('#include <common>',`#include <common>
varying vec3 vAsche;uniform float uZ,uBoden;
float aH(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float aN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(aH(i),aH(i+vec3(1,0,0)),f.x),mix(aH(i+vec3(0,1,0)),aH(i+vec3(1,1,0)),f.x),f.y),mix(mix(aH(i+vec3(0,0,1)),aH(i+vec3(1,0,1)),f.x),mix(aH(i+vec3(0,1,1)),aH(i+vec3(1,1,1)),f.x),f.y),f.z);}`).replace('#include <map_fragment>',`#include <map_fragment>
float aK=uZ*1.62-(1.-clamp((vAsche.y-uBoden)/1.9,0.,1.))-(aN(vAsche*9.)*.65+aN(vAsche*31.)*.35)*.6;if(uZ>.001&&aK>0.)discard;float aS=uZ>.001?smoothstep(-.075,-.004,aK):0.;diffuseColor.rgb*=1.-.75*aS;`).replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\ntotalEmissiveRadiance+=vec3(1.,.30,.06)*aS*aS*1.6;');};}
  // Flocken: Startpunkte auf der Oberfläche, alles Weitere im Shader (ein Zeichenaufruf).
  const N=420,pos=new Float32Array(N*3),same=new Float32Array(N),v=new T.Vector3(),netz=f.netze[0],zahl=netz.geometry.attributes.position.count;f.gruppe.updateMatrixWorld(true);const inv=new T.Matrix4().copy(f.gruppe.matrixWorld).invert();
  for(let i=0;i<N;i++){netz.getVertexPosition(Math.floor((i+.5)/N*zahl),v);netz.localToWorld(v).applyMatrix4(inv);v.toArray(pos,i*3);same[i]=(i*.61803)%1;}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('same',new T.BufferAttribute(same,1));
  const st=new T.ShaderMaterial({transparent:true,depthWrite:false,uniforms:{uZ:z,uT:zeit,uG:{value:500}},vertexShader:`attribute float same;uniform float uZ,uT,uG;varying float vA,vG;void main(){float k=uZ*1.62-(1.-clamp(position.y/1.9,0.,1.))-same*.6;float t=clamp(k*2.1,0.,1.);float w=same*37.;vec3 p=position+vec3(.95*t+.16*sin(w+uT*1.7+t*4.),.42*sin(3.1*t)*(.4+same)-.55*t*t*position.y,.35*t*sin(w*1.7)+.10*cos(w+uT));p.y=max(p.y,.015);vA=step(.0001,k)*(1.-smoothstep(.55,1.,t));vG=1.-smoothstep(0.,.35,t);vec4 q=modelViewMatrix*vec4(p,1.);gl_Position=projectionMatrix*q;gl_PointSize=uG*(.012+.022*fract(same*7.3))/max(.2,-q.z);}`,
   fragmentShader:`varying float vA,vG;void main(){vec2 c=gl_PointCoord-.5;float r=length(c*vec2(1.,1.35));float a=vA*smoothstep(.5,.28,r);if(a<.02)discard;gl_FragColor=vec4(mix(vec3(.115,.112,.115),vec3(.95,.30,.07),vG*vG),a*.9);}`});st.name='NPC_Ascheflocken';
  const punkte=new T.Points(geo,st);punkte.name='NPC_Ascheflocken';punkte.frustumCulled=false;f.gruppe.add(punkte);f.netze.push(punkte);f.stoffe.push(st);
  let ziel=null,wert=0,dauer=2.6;f.zerfall=x=>{ziel=null;wert=z.value=x;};f.zerfalle=(sek=2.6)=>{ziel=1;dauer=sek;wert=0;};f.fort=()=>z.value>=1;f.kopfGeste=[.06,.08];
  f.eigen=(dt,{uhr,wg,setze})=>{zeit.value=uhr;boden.value=f.gruppe.getWorldPosition(v).y;if(ziel!==null){wert=Math.min(1,wert+dt/dauer);z.value=wert*wert*(3-2*wert);if(wert>=1)ziel=null;}setze('arm_r',wg*.010+Math.sin(uhr*2.3)*.006,0,wg*.006);netz.castShadow=z.value<.55;netz.material.emissiveIntensity=.55+.25*Math.sin(uhr*2.7);};},
 // Lehnt schwer am Speer. wache(true) nach Garrans Tod: Kopf oben, Rücken gerade.
 wachmann(T,f){f.kopfGeste=[.12,-.10];let gerade=0,soll=0;f.wache=an=>{soll=an?1:0;};f.eigen=(dt,{uhr,at,wg,s,setze})=>{gerade+=(soll-gerade)*(1-Math.exp(-dt*1.6));if(gerade>.001){const b=f.gelenke.brust,k=f.gelenke.kopf;b.rotateX(-.085*gerade);k.rotateX(-.20*gerade);}};}
};
// ---------- Kerzen ----------
function flammenNetz(T,n,name){const pr=[[0,-.004],[.0075,.004],[.0105,.013],[.0085,.025],[.0045,.039],[0,.054]].map(a=>new T.Vector2(...a)),g=new T.LatheGeometry(pr,6),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const h=Math.max(0,Math.min(1,(p.getY(i)+.004)/.058)),w=Math.sin(Math.min(1,h*1.35)*Math.PI);c[i*3]=1.0+.9*w;c[i*3+1]=.26+.85*w;c[i*3+2]=.05+.30*w;}g.setAttribute('color',new T.BufferAttribute(c,3));
 const m=new T.MeshBasicMaterial({vertexColors:true,transparent:true,opacity:.92,depthWrite:false});m.name=name;const o=new T.InstancedMesh(g,m,n);o.name=name;o.instanceMatrix.setUsage(T.DynamicDrawUsage);o.frustumCulled=false;o.castShadow=false;return o;}
function flammeSetzen(o,netz,i,v,gr,uhr,s){const f=1+.13*Math.sin(uhr*(9.3+s*.7)+s*3)+.08*Math.sin(uhr*17.1+s*5);o.position.copy(v);o.rotation.set(Math.sin(uhr*2.1+s)*.09,0,Math.sin(uhr*1.7+s*2.3)*.11);o.scale.set(gr*(1.06-.06*f),gr*f,gr*(1.06-.06*f));o.updateMatrix();netz.setMatrixAt(i,o.matrix);}
// Dreizehn Kerzen für zwölf Tote. Die letzte steht abseits. loesche(i) nimmt eine Flamme fort. Zwei Zeichenaufrufe.
export function kerzenBauen(T,anzahl=13){const gruppe=new T.Group();gruppe.name='NPC_Kerzenkreis';let sa=7;const zu=()=>(sa=(sa*16807)%2147483647)/2147483647,orte=[];
 for(let i=0;i<anzahl-1;i++){const w=-2.25+4.5*i/(anzahl-2)+(zu()-.5)*.16,r=.86+.30*zu();orte.push([Math.sin(w)*r,Math.cos(w)*r*.82+.05,.09+.17*zu(),.021+.011*zu()]);}orte.push([1.30,1.02,.235,.024]);
 const pr=[[0,0],[1.75,0],[1.45,.05],[1.08,.13],[1,.45],[1.03,.90],[.90,1],[.45,.965],[0,.955]].map(a=>new T.Vector2(...a)),g=new T.LatheGeometry(pr,9),p=g.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){const h=p.getY(i),a=Math.atan2(p.getZ(i),p.getX(i)),b=1+.13*Math.sin(a*3+h*2)*(1-h);p.setX(i,p.getX(i)*b);p.setZ(i,p.getZ(i)*b);const l=.50+.50*h;c[i*3]=l;c[i*3+1]=l*.92;c[i*3+2]=l*.76;}g.computeVertexNormals();g.setAttribute('color',new T.BufferAttribute(c,3));
 const ws=new T.MeshStandardMaterial({color:0xcfc2a2,vertexColors:true,roughness:.5,emissive:0x5a2a0c,emissiveIntensity:.55});ws.name='NPC_Kerzenwachs';const wachs=new T.InstancedMesh(g,ws,anzahl);wachs.name='NPC_Kerzenwachs';wachs.receiveShadow=true;const o=new T.Object3D();
 orte.forEach(([x,z,h,r],i)=>{o.position.set(x,0,z);o.rotation.set((zu()-.5)*.07,zu()*6,(zu()-.5)*.07);o.scale.set(r,h,r);o.updateMatrix();wachs.setMatrixAt(i,o.matrix);});
 const fl=flammenNetz(T,anzahl,'NPC_Kerzenflammen'),leben=orte.map(()=>1),aus=new Set(),v=new T.Vector3();gruppe.add(wachs,fl);let uhr=0;
 return {gruppe,netze:[wachs,fl],stoffe:[ws,fl.material],anzahl,orte,loesche(i=0){aus.add(i);},entzuende(){aus.clear();},schritt(dt){uhr+=dt;orte.forEach(([x,z,h],i)=>{leben[i]+=((aus.has(i)?0:1)-leben[i])*(1-Math.exp(-dt*5));flammeSetzen(o,fl,i,v.set(x,h+.003,z),Math.max(.0001,leben[i])*(i===anzahl-1?1.35:1),uhr,i*1.7);});fl.instanceMatrix.needsUpdate=true;}};}
// ---------- Totenliste ----------
// Unleserliche, durchgestrichene Zeilen; nur der letzte Name steht in frischer Tinte. Niemand sonst wird genannt.
export function listeMalen(leinwand,name,schrift='"Pirata One",Georgia,serif'){const b=leinwand.width=720,h=leinwand.height=1000,c=leinwand.getContext('2d');let s=11;const z=()=>(s=(s*16807)%2147483647)/2147483647;
 c.fillStyle='#b7a27c';c.fillRect(0,0,b,h);for(let i=0;i<260;i++){const x=z()*b,y=z()*h,r=8+z()*90,g=c.createRadialGradient(x,y,0,x,y,r);g.addColorStop(0,z()<.6?'rgba(70,46,24,.10)':'rgba(214,196,160,.10)');g.addColorStop(1,'rgba(0,0,0,0)');c.fillStyle=g;c.fillRect(x-r,y-r,r*2,r*2);}
 const rand=c.createRadialGradient(b/2,h/2,h*.30,b/2,h/2,h*.66);rand.addColorStop(0,'rgba(0,0,0,0)');rand.addColorStop(1,'rgba(38,22,10,.72)');c.fillStyle=rand;c.fillRect(0,0,b,h);
 c.lineCap='round';for(let r=0;r<14;r++){const y=110+r*52;let x=96+z()*14;const ende=360+z()*230;c.strokeStyle='rgba(62,44,30,'+(.42+.22*z())+')';c.lineWidth=2.2;c.beginPath();c.moveTo(x,y);while(x<ende){const w=9+z()*13,hh=(z()<.24?-30:-13)*(.7+.5*z());c.bezierCurveTo(x+w*.2,y+hh,x+w*.8,y+hh*.9,x+w*.7,y+(z()<.15?16:2));x+=w;if(z()<.13){x+=12;c.moveTo(x,y);}else c.lineTo(x,y-2*z());}c.stroke();c.strokeStyle='rgba(48,30,20,.62)';c.lineWidth=2.6;c.beginPath();c.moveTo(84,y-8+z()*5);c.quadraticCurveTo(b*.4,y-14+z()*12,ende+14,y-9+z()*7);c.stroke();}
 let gr=78;c.font=gr+'px '+schrift;while(c.measureText(name).width>b-190&&gr>30){gr-=2;c.font=gr+'px '+schrift;}c.fillStyle='rgba(10,7,9,.35)';c.fillText(name,98,900);c.fillStyle='#0b090c';c.fillText(name,96,896);const m=c.measureText(name).width;
 for(const [dx,l] of [[.16,34],[.52,62],[.83,24]]){const x=96+m*dx;c.lineWidth=5;c.strokeStyle='#0b090c';c.beginPath();c.moveTo(x,892);c.lineTo(x+1,892+l);c.stroke();c.beginPath();c.arc(x+1,892+l,4.6,0,7);c.fill();}c.fillStyle='rgba(210,222,240,.30)';for(const dx of [.1,.35,.6,.9])c.fillRect(96+m*dx,896-gr*.45,3,9);return leinwand;}
// ---------- Geräusche ----------
// Selbst erzeugt, keine fremden Aufnahmen. ziel = Lautstärkeknoten des Spiels.
export function npcLaut(ctx,ziel,art,laut=1){const t=ctx.currentTime+.02,aus=ctx.createGain();aus.gain.value=laut;aus.connect(ziel);
 const huell=(g,a,d,sp,at=.01)=>{g.gain.setValueAtTime(0,a);g.gain.linearRampToValueAtTime(sp,a+at);g.gain.exponentialRampToValueAtTime(.0001,a+d);};
 const ton=(f0,f1,a,d,sp,form='sine',at)=>{const o=ctx.createOscillator(),g=ctx.createGain();o.type=form;o.frequency.setValueAtTime(f0,a);o.frequency.exponentialRampToValueAtTime(f1,a+d);huell(g,a,d,sp,at);o.connect(g).connect(aus);o.start(a);o.stop(a+d+.05);};
 if(!ctx._npcRauschen){const b=ctx.createBuffer(1,ctx.sampleRate*2,ctx.sampleRate),k=b.getChannelData(0);for(let i=0;i<k.length;i++)k[i]=Math.random()*2-1;ctx._npcRauschen=b;}
 const rausch=(f0,f1,q,a,d,sp,typ='bandpass',at=.03)=>{const n=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();n.buffer=ctx._npcRauschen;n.loop=true;f.type=typ;f.Q.value=q;f.frequency.setValueAtTime(f0,a);f.frequency.exponentialRampToValueAtTime(f1,a+d);huell(g,a,d,sp,at);n.connect(f).connect(g).connect(aus);n.start(a,Math.random());n.stop(a+d+.05);};
 const L={
  kerzenfrau(){for(let i=0;i<5;i++)rausch(2600+Math.random()*2500,1800,3,t+i*.13+Math.random()*.06,.05,.16,'bandpass',.003);[0,.24,.43,.70].forEach((a,i)=>{ton(196-i*9,176-i*9,t+a,.20,.045,'triangle',.04);rausch(620+i*90,480,6,t+a,.20,.13);});},
  oren(){ton(910,690,t,.34,.035,'triangle',.08);ton(1370,1090,t+.02,.30,.014,'sawtooth',.08);rausch(520,900,1.4,t+.36,.42,.16);ton(92,78,t+.12,.6,.10,'triangle',.12);},
  kuester(){[0,.17,.30,.52,.66,.88].forEach((a,i)=>rausch(1900+(i%3)*700,1300+(i%2)*600,2.2,t+a,.17,.15,'bandpass',.05));for(let i=0;i<6;i++)ton(2300+Math.random()*2600,2200+Math.random()*2000,t+.35+i*.07+Math.random()*.03,.22,.022,'sine',.002);},
  jorin(){ton(118,104,t,.7,.09,'triangle',.14);ton(236,205,t+.03,.6,.022,'sawtooth',.14);for(let i=0;i<4;i++)rausch(340+i*70,260,9,t+.30+i*.09,.11,.16,'bandpass',.02);[.75,1.02].forEach((a,i)=>ton(820+i*260,1500+i*300,t+a,.07,.05,'sine',.003));},
  wachmann(){rausch(700,380,1.2,t,.62,.12,'bandpass',.22);ton(310,205,t+.12,.30,.030,'sawtooth',.09);for(let i=0;i<3;i++)ton(1250+i*410,1180+i*400,t+.44+i*.05,.18,.022,'triangle',.002);ton(74,60,t+.5,.24,.16,'sine',.004);},
  // Dumpf und gesprungen: der erste reine Glockenschlag bleibt für das Ende aufgehoben.
  glocke(){[[98,.30,3.6],[117,.20,2.8],[163,.13,2.0],[211,.10,1.5],[287,.06,.9],[402,.04,.5]].forEach(([f,g,d])=>{ton(f,f*.988,t,d,g,'sine',.004);ton(f*1.021,f*1.004,t+.01,d*.8,g*.6,'sine',.004);});rausch(420,170,.9,t,.45,.30,'bandpass',.003);for(let i=0;i<9;i++)rausch(300,240,5,t+.05+i*.045,.05,.09*(1-i/9),'bandpass',.004);},
  kerzeaus(){rausch(1500,420,.8,t,.34,.18,'bandpass',.02);},zerfall(){rausch(2600,320,.6,t,2.4,.22,'bandpass',.35);rausch(6200,2600,1.2,t+.2,1.8,.06,'bandpass',.5);},grab(){ton(66,46,t+.10,.7,.32,'sine',.01);rausch(240,130,.8,t,.9,.40,'lowpass',.06);for(let i=0;i<5;i++)rausch(900,500,1.5,t+.35+i*.11,.10,.10);},papier(){for(let i=0;i<4;i++)rausch(3200+i*500,2100,1.1,t+i*.09,.12,.10,'bandpass',.02);}
 };L[art]?.();setTimeout(()=>aus.disconnect(),5200);}
