// Morvan, der bleiche Hüter (Entwurf): seine Gräber, die gerufenen Namen und die geworfene Erde.
// Haltungen stehen in totenweg-gegner-plan.js (hueter), Schaden und Wahl der Angriffe in totenweg-gegner.js.
// Alles liegt vorab bereit: höchstens drei Zeichenaufrufe, keine neuen Lichter.
import {RING,imRaum,grabStoff,grabNetz} from './gruftring.js';
const {PI,sin,cos,min,max,hypot,atan2,floor}=Math;
const WARN=.95,STEHT=.95,ZU=1.5;   // Sekunden: Ansage am Boden, Stein steht, Grab schließt sich
export const GRAB={b:.80,l:1.30};

export function morvan(T,api){
 const N=6,g=new T.Group();g.name='Morvan';g.visible=false;api.scene.add(g);
 const stoff=grabStoff(T),netz=grabNetz(T,stoff,N);netz.name='Aufbrechende Graeber';netz.renderOrder=2;const A=netz.geometry.attributes;
 // Grabstein, der aus der Erde bricht
 const form=new T.Shape();form.moveTo(-.40,-1.2);form.lineTo(.40,-1.2);form.lineTo(.40,.62);form.absarc(0,.62,.40,0,PI,false);form.lineTo(-.40,-1.2);
 const sg=new T.ExtrudeGeometry(form,{depth:.17,bevelEnabled:true,bevelSize:.025,bevelThickness:.025,bevelSegments:1,curveSegments:7});sg.translate(0,0,-.085);
 const stein=new T.MeshStandardMaterial({color:0x6e716c,roughness:.95});stein.name='Morvans Stein';
 stein.onBeforeCompile=s=>{s.vertexShader='varying vec3 o8;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\no8=position;');s.fragmentShader=`varying vec3 o8;float h8(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n8(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h8(i),h8(i+vec2(1,0)),f.x),mix(h8(i+vec2(0,1)),h8(i+vec2(1,1)),f.x),f.y);}\n`+s.fragmentShader.replace('#include <color_fragment>','#include <color_fragment>\nfloat m8=n8(o8.xy*5.)*.6+n8(o8.xy*17.+o8.z*9.)*.4;diffuseColor.rgb*=.55+.8*m8;diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.08,.062),smoothstep(.35,-.15,o8.y+.3*m8));').replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{vec2 z=vec2(o8.x*13.,o8.y*8.);vec2 f=fract(z)-.5;float k=h8(floor(z)),s=step(.32,k)*step(abs(o8.x),.29)*step(-.05,o8.y)*step(o8.y,.72)*step(0.,o8.z);float l=smoothstep(.13,.05,abs(f.x+f.y*(k-.6)*1.4))*step(abs(f.y),.40);totalEmissiveRadiance+=vec3(.06,.42,.24)*l*s;}');};stein.customProgramCacheKey=()=>'morvanstein';
 const steine=new T.InstancedMesh(sg,stein,N);steine.name='Morvans Steine';steine.frustumCulled=false;steine.userData.ohneSchatten82=true;
 // Sechs Felder des Namensrings. maske: 1 = wird gerufen
 const feld=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{maske:{value:[0,0,0,0,0,0]},v:{value:0},blitz:{value:0},t:{value:0}},
  vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float maske[6];uniform float v,blitz,t;varying vec2 q;float h2(vec2 q){q=fract(q*vec2(123.34,456.21));q+=dot(q,q+45.32);return fract(q.x*q.y);}float n2(vec2 q){vec2 i=floor(q),f=fract(q);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  void main(){vec2 a=abs(q);float r=length(q),innen=min(min(9.-a.x,7.3-a.y),(12.9-a.x-a.y)*.707);if(innen<0.)discard;
   float w=atan(q.x,-q.y)/6.2831853;w=fract(w+1.)*6.;float i=floor(w),f=fract(w),an=0.;for(int k=0;k<6;k++)if(abs(float(k)-i)<.5)an=maske[k];
   float rand=min(f,1.-f)*r*1.047,kante=smoothstep(.09,.0,abs(rand-.07))*smoothstep(.0,.3,r),aussen=smoothstep(.10,.0,abs(innen-.12));float n=n2(q*1.1+t*.25),n3=n2(q*2.9-t*.4+n*2.),faden=1.-abs(2.*n3-1.);
   float lauf=smoothstep(.0,.5,v*10.5-r);vec3 c=vec3(.80,.20,.055);float s=an*(.13+.07*n+lauf*(.17+.20*v*faden));s=max(s,an*max(kante,aussen*.6)*(.55+.45*v));vec3 o=mix(c,vec3(1.,.50,.20),max(kante,faden*lauf*.4)*v)*s;
   float b=an*blitz;o=mix(o,vec3(.30,.95,.62)*(.35+.9*faden),b);s=max(s,b*(.35+.5*faden));if(s<.004)discard;gl_FragColor=vec4(o*s*1.25,s*.72);}`});
 const kreis=new T.CircleGeometry(9.2,36);kreis.rotateX(-PI/2);const namen=new T.Mesh(kreis,feld);namen.name='Gerufene Namen';namen.position.set(RING.x,.05,RING.z);namen.renderOrder=2;namen.visible=false;
 g.add(netz,steine,namen);
 // Erdklumpen mit Wurzeln und einem Rest Grablicht
 const bild=(()=>{const c=document.createElement('canvas');c.width=c.height=256;const q=c.getContext('2d');let s=77;const r=()=>(s=(s*16807)%2147483647)/2147483647;const h=q.createRadialGradient(128,128,20,128,128,122);h.addColorStop(0,'rgba(60,190,130,.42)');h.addColorStop(1,'rgba(40,160,100,0)');q.fillStyle=h;q.fillRect(0,0,256,256);
  // Wurzelfasern zuerst, dann viele kleine Krumen, jede mit Licht von links oben und Schatten unten
  q.lineCap='round';for(let i=0;i<22;i++){const w=r()*6.3,l=62+r()*36,b=(r()-.5)*1.3;q.strokeStyle=`rgba(${38+r()*30|0},${28+r()*20|0},${24+r()*14|0},.9)`;q.lineWidth=.8+r()*1.5;q.beginPath();q.moveTo(128+cos(w)*40,128+sin(w)*40);q.quadraticCurveTo(128+cos(w+b*.5)*l*.8,128+sin(w+b*.5)*l*.8,128+cos(w+b)*l,128+sin(w+b)*l);q.stroke();}
  const krume=(x,y,k,l)=>{const g=q.createRadialGradient(x-k*.4,y-k*.45,k*.1,x,y,k*1.15);g.addColorStop(0,`rgb(${l*1.25|0},${l*1.02|0},${l*.84|0})`);g.addColorStop(.55,`rgb(${l*.62|0},${l*.48|0},${l*.40|0})`);g.addColorStop(1,`rgb(${l*.20|0},${l*.15|0},${l*.14|0})`);q.fillStyle=g;q.beginPath();const n=9,o=r()*6;for(let j=0;j<n;j++){const a=o+j/n*6.283,m=k*(.74+r()*.42);q[j?'lineTo':'moveTo'](x+cos(a)*m,y+sin(a)*m);}q.closePath();q.fill();};
  for(let i=0;i<260;i++){const w=r()*6.3,d=Math.sqrt(r())*(74-i*.10),x=128+cos(w)*d*(1+.12*sin(w*3)),y=128+sin(w)*d*.92,k=(4+r()*r()*15)*(1-d/150);krume(x,y,k,(92-26*(y-128)/74-16*(x-128)/74)*(.7+.5*r()));}
  for(let i=0;i<44;i++){const w=r()*6.3,d=78+r()*30;krume(128+cos(w)*d,128+sin(w)*d,1+r()*3.2,70+r()*30);}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;})();
 const erde=new T.SpriteMaterial({map:bild,color:0xffffff,transparent:true,depthWrite:false});erde.name='Graberde';

 const gr=Array.from({length:N},()=>({t:-1,z:0,x:0,zz:0,ry:0,phase:'',an:0})),offen=[];let ruf=null;const O=new T.Object3D(),q=new T.Vector3();
 const besetzt=()=>gr.some(k=>k.phase)||offen.length||ruf;
 const schreibe=()=>{let n=0;gr.forEach((k,i)=>{const v=k.phase;let auf=0,warn=0,hoch=-1.4;if(v==='warn')warn=max(.002,min(.999,k.t/WARN));else if(v==='steht'){auf=min(1,k.t/.12);hoch=-1.4+1.62*(1-(1-min(1,k.t/.16))**3);if(k.t>STEHT-.3)hoch-=((k.t-STEHT+.3)/.3)**2*1.7;}else if(v==='zu')auf=1-min(1,k.t/ZU);
   A.ort.setXYZW(i,k.x,v?0:-50,k.zz,k.ry);A.mass.setXYZW(i,GRAB.b,GRAB.l,auf,warn);A.art.setXYZW(i,k.an,v==='steht'?1.4:.5*auf,0,0);O.position.set(k.x,v==='steht'?hoch-.62+.62:-50,k.zz);O.rotation.set(-.10,k.ry+(k.an-.5)*.5,(k.an-.5)*.16);O.updateMatrix();steine.setMatrixAt(i,O.matrix);if(v)n++;});
  for(const k of ['ort','mass','art'])A[k].needsUpdate=true;steine.instanceMatrix.needsUpdate=true;netz.visible=n>0;steine.visible=gr.some(k=>k.phase==='steht');};
 schreibe();
 // Ein Grab genau dort, wo der Held in diesem Augenblick steht. an ist die Verzögerung in Sekunden.
 function graben(e,n,s){for(let i=0;i<n;i++)offen.push({in:.02+i*.52,e,s});g.visible=true;}
 function auf({e,s}){const k=gr.find(k=>!k.phase);if(!k)return;const h=api.held().position;let x=h.x,z=h.z;const a=e.g.position;Object.assign(k,{phase:'warn',t:0,x,zz:z,ry:atan2(x-a.x,z-a.z),an:Math.random(),e,s});api.klang(e,'landung',.20,.62);}
 const imGrab=(k,h,mehr=0)=>{const dx=h.x-k.x,dz=h.z-k.zz,c=cos(k.ry),s=sin(k.ry);return Math.abs(c*dx-s*dz)<GRAB.b+mehr&&Math.abs(s*dx+c*dz)<GRAB.l+mehr;};
 const imFeld=(m,x,z)=>{const dx=x-RING.x,dz=z-RING.z;if(dz>7.2)return false;let w=atan2(dx,-dz)/(2*PI);w=((w%1)+1)%1*6;return !!m[floor(w)%6];};
 // Er ruft Namen aus: erst jedes zweite Feld, dann die übrigen. Dazwischen bleibt Zeit, hinüberzugehen.
 function rufen(e,s,wild){const v=Math.random()<.5?0:1;ruf={e,s,t:0,nr:0,runden:wild?3:2,maske:[0,1,2,3,4,5].map(i=>(i+v)%2),dauer:1.55};namen.visible=g.visible=true;feld.uniforms.maske.value=ruf.maske;api.klang(e,'segen',.4,.7);api.glut?.(1);}
 const staub=(x,z,n=1)=>{q.set(x,.15,z);api.staub?.(q,n);};
 function tick(dt){
  if(!g.visible)return;const h=api.held().position;feld.uniforms.t.value+=dt;stoff.uniforms.t.value+=dt;const L=api.licht?.();if(L)stoff.uniforms.licht.value.copy(L);
  for(let i=offen.length-1;i>=0;i--){const o=offen[i];o.in-=dt;if(!(o.e.life>0)){offen.splice(i,1);continue;}if(o.in<=0){offen.splice(i,1);auf(o);}}
  for(const k of gr){if(!k.phase)continue;k.t+=dt;
   if(k.phase==='warn'&&!(k.e.life>0))k.phase='';
   else if(k.phase==='warn'&&k.t>=WARN){k.phase='steht';k.t=0;api.klang(k.e,'schlag',.34,1.25);api.beben(.12);staub(k.x,k.zz,1);if(imGrab(k,h,.12)&&api.treffbar())api.schaden(k.s,q.set(k.x,0,k.zz));}
   else if(k.phase==='steht'&&k.t>=STEHT){k.phase='zu';k.t=0;}
   else if(k.phase==='zu'&&k.t>=ZU)k.phase='';}
  if(ruf){const e=ruf.e;ruf.t+=dt;const v=min(1,ruf.t/ruf.dauer);feld.uniforms.v.value=v;feld.uniforms.blitz.value=max(0,feld.uniforms.blitz.value-dt*3.2);
   if(!(e.life>0)){ruf=null;namen.visible=false;}
   else if(ruf.t>=ruf.dauer&&!ruf.hat){ruf.hat=true;feld.uniforms.blitz.value=1;api.klang(e,'schlag',.5,.85);api.beben(.2);api.glut?.(1);if(imFeld(ruf.maske,h.x,h.z)&&api.treffbar())api.schaden(ruf.s,q.set(RING.x,0,RING.z));for(let i=0;i<6;i++)if(ruf.maske[i])for(const r of [2.6,5.2]){const w=(i+.5+(Math.random()-.5)*.5)/6*2*PI;api.licht2?.(q.set(RING.x+sin(w)*r,.2,RING.z-cos(w)*r));}}
   else if(ruf.hat&&ruf.t>=ruf.dauer+.34){ruf.nr++;if(ruf.nr>=ruf.runden){ruf=null;namen.visible=false;}else{ruf.t=0;ruf.hat=false;ruf.dauer=1.35;ruf.maske=ruf.maske.map(m=>1-m);feld.uniforms.maske.value=ruf.maske;api.klang(e,'segen',.28,.8);}}}
  schreibe();if(!besetzt())g.visible=false;
 }
 function leer(){for(const k of gr)k.phase='';offen.length=0;ruf=null;namen.visible=false;feld.uniforms.blitz.value=0;schreibe();g.visible=false;}
 // Steht der Held gleich im Schaden? Zählt für gutes Ausweichen.
 const droht=h=>gr.some(k=>k.phase==='warn'&&WARN-k.t<.42&&imGrab(k,h,.12))||!!ruf&&!ruf.hat&&ruf.dauer-ruf.t<.42&&imFeld(ruf.maske,h.x,h.z);
 function probe(an,o){if(an){g.visible=netz.visible=steine.visible=namen.visible=true;namen.userData.ort=namen.position.clone();namen.position.set(o.x,o.y+.1,o.z);O.position.set(o.x,o.y+1,o.z);O.updateMatrix();steine.setMatrixAt(0,O.matrix);A.ort.setXYZW(0,o.x,o.y,o.z,0);A.mass.setXYZW(0,1,1,.5,.5);for(const k in A)A[k].needsUpdate=true;}else{if(namen.userData.ort)namen.position.copy(namen.userData.ort);leer();}}
 return {graben,rufen,tick,leer,droht,probe,erde,get ruft(){return !!ruf;},imFeld,imGrab,get stand(){return {gr,ruf};}};
}
