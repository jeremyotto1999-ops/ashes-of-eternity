// Schmieden bis +10 (V. 0.9.33): Werte, Kosten und das Glühen der Waffe. Zahlen stehen auch in BALANCE.md.
// Verbesserungen gelingen immer. Bis +6 genügt jedes Aschenfeuer, darüber hinaus braucht es die Glut des Schmieds in den Gewölben.
export const HOECHSTE=10,FEUERGRENZE=6;
// Obergrenze je Gebiet (V. 0.9.43), es zählt das weiteste erreichte: Totenwacht +3, Gebiet 2 +5, Roter Wald +6 (seit V. 0.9.47, vorher +7), Aschefelder +9, danach +10.
export const GRENZEN=[3,5,6,9,10];
export const grenzeIn=gebiet=>GRENZEN[Math.max(0,Math.min(GRENZEN.length-1,(gebiet|0)-1))];
// Was die Stufen von auf bis nach gekostet haben (ohne Nachlass des Zwergenschmieds), für alte Spielstände
export function erstattung(slot,von,nach){let splitter=0,asche=0;for(let u=nach;u<von;u++){const k=kosten({slot,up:u});if(k){splitter+=k.splitter;asche+=k.asche;}}return {splitter,asche};}
export const KRAFT=[0,.05,.10,.18,.24,.30,.40,.48,.56,.66,.85];                 // Faktor auf den gesamten Schaden
export const LEBEN=[0,4,8,13,18,24,31,38,46,55,70];                              // Rüstungsteile, Brustpanzer voll, sonst halb
export const SPLITTER=[1,1,2,2,3,3,4,5,6,8];                                     // Schritt von +n auf +n+1
export const ASCHE=[45,70,110,160,230,320,440,600,800,1100];
export const NACHGLUT=u=>u>=10?.30:u>=6?.18:u>=3?.08:0;                          // Anteil des Treffers, der kurz darauf nachbrennt
export const schmiedeKraft=u=>KRAFT[Math.max(0,Math.min(10,u|0))];
export const schmiedeLeben=(u,slot)=>Math.round(LEBEN[Math.max(0,Math.min(10,u|0))]*(slot==='Rüstung'?1:.5));
export function kosten(item,beimSchmied=false){const u=item.up||0,w=item.slot==='Waffe';if(u>=HOECHSTE)return null;return {splitter:Math.max(1,Math.round(SPLITTER[u]*(w?1:.6))),asche:Math.round(ASCHE[u]*(w?1:.55)*(beimSchmied?.8:1)/5)*5};}
export const stufenName=u=>u>=10?'Letzte Glut':u>=6?'Brennende Schneide':u>=3?'Erste Glut':u>0?'Geschärft':'Ungeschmiedet';

// ---- Glühen: Adern in der Klinge, ab +6 ein Schein und Funken, bei +10 Weißglut. Kein Licht kommt in die Szene. ----
const STAERKE=[0,0,0,.30,.36,.43,.72,.82,.92,1.04,1.75];
export function waffenglut(T,{scene,camera}){
 const zeit={value:0},hoehe={value:0},WARM=[[.34,.020,.002],[1.,.21,.022],[1.,.66,.30]],BLUT=[[.30,.004,.016],[1.,.055,.050],[1.,.46,.34]];
 const v3=a=>new T.Vector3(...a);
 const stoff=()=>new T.ShaderMaterial({uniforms:{zeit,staerke:hoehe,zu:{value:new T.Matrix4()},spanne:{value:new T.Vector4()},f0:{value:v3(WARM[0])},f1:{value:v3(WARM[1])},f2:{value:v3(WARM[2])}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`uniform mat4 zu;varying vec3 vP,vN,vS;void main(){vP=(zu*vec4(position,1.)).xyz;vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);vS=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float zeit,staerke;uniform vec4 spanne;uniform vec3 f0,f1,f2;varying vec3 vP,vN,vS;
  float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){
   float l=(vP.y-spanne.x)/(spanne.y-spanne.x),maske=smoothstep(spanne.z,spanne.w,l);if(maske<.01)discard;
   vec3 q=vP*vec3(26.,15.,26.);float a=n3(q+vec3(0.,-zeit*.55,0.)),b=n3(q*2.3+vec3(3.,-zeit*.9,7.));
   float ader=pow(1.-abs(a*2.-1.),7.)+.55*pow(1.-abs(b*2.-1.),9.);
   float rand=pow(1.-abs(dot(normalize(vN),normalize(vS))),1.8),puls=.86+.14*sin(zeit*2.3-l*5.);
   float g=(ader*(.75+.45*staerke)+rand*.55*staerke+.26*staerke*staerke*(.6+.6*a))*maske*puls*min(1.,staerke*1.4);
   vec3 c=mix(f0,f1,smoothstep(.05,.55,g));c=mix(c,f2,smoothstep(.75,1.7,g));
   gl_FragColor=vec4(c*g*1.25,1.);
   #include <colorspace_fragment>
  }`});
 // Erst nach dem Weltaufbau einhängen: engine/totenwacht-welt.js fasst sonst alles zusammen, was in der Szene liegt
 const halter=new T.Group();halter.name='Waffenglut';halter.userData.ohneSchatten82=true;const da=()=>{if(halter.parent!==scene)scene.add(halter);};
 // Schein entlang der Klinge und Funken, zusammen höchstens zwei Zeichenaufrufe
 const scheinU={zeit,staerke:{value:0},a:{value:new T.Vector3()},b:{value:new T.Vector3()},f:{value:v3(WARM[1])}};
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0],3));sg.setIndex([0,1,2,2,1,3]);
 const schein=new T.Mesh(sg,new T.ShaderMaterial({uniforms:scheinU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`uniform vec3 a,b;uniform float staerke;varying vec4 q;void main(){vec4 A=viewMatrix*vec4(a,1.),B=viewMatrix*vec4(b,1.);vec2 r=B.xy-A.xy;float L=length(r),w=.20+.22*staerke;vec2 d=L>1e-4?r/L:vec2(0.,1.),n=vec2(-d.y,d.x);vec4 m=mix(A,B,position.y);float e=position.y*2.-1.;m.xy+=d*e*w+n*position.x*w;m.z+=.04;q=vec4(position.x,position.y*(L+2.*w)-w,L,w);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float zeit,staerke;uniform vec3 f;varying vec4 q;void main(){float y=q.y<0.?-q.y:max(0.,q.y-q.z),d=min(1.,length(vec2(q.x,y/q.w))),k=1.-d;k=k*k*(.35+.65*k);gl_FragColor=vec4(f*k*smoothstep(-q.w,q.w*1.2,q.y)*min(1.,staerke)*(.62+.06*sin(zeit*9.+q.y*7.)),1.);
  }`}));schein.frustumCulled=false;schein.visible=false;schein.renderOrder=8;schein.name='Waffenschein';schein.userData.ohneSchatten82=true;halter.add(schein);
 const N=26,fg=new T.InstancedBufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));fg.setIndex([0,1,2,2,1,3]);
 const ort=new T.InstancedBufferAttribute(new Float32Array(N*4),4);ort.setUsage(T.DynamicDrawUsage);fg.setAttribute('ort',ort);
 const funken=new T.Mesh(fg,new T.ShaderMaterial({uniforms:{f1:scheinU.f,f2:{value:v3(WARM[2])}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 ort;varying vec2 q;varying float v;void main(){q=position.xy;v=ort.w;vec4 mv=viewMatrix*vec4(ort.xyz,1.);mv.xy+=position.xy*(.013+.021*v)*step(.001,v);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform vec3 f1,f2;varying vec2 q;varying float v;void main(){float d=max(0.,1.-dot(q,q));gl_FragColor=vec4(mix(f1,f2,v*.7)*d*min(1.,v*2.2),1.);
  }`}));funken.frustumCulled=false;funken.visible=false;funken.renderOrder=8;funken.name='Waffenfunken';funken.userData.ohneSchatten82=true;halter.add(funken);
 // Glutspur: zieht der Klinge nur bei schneller Bewegung nach
 const K=14,bg=new T.BufferGeometry(),bp=new T.BufferAttribute(new Float32Array(K*6),3),bq=new T.BufferAttribute(new Float32Array(K*4),2);bp.setUsage(T.DynamicDrawUsage);bq.setUsage(T.DynamicDrawUsage);bg.setAttribute('position',bp);bg.setAttribute('q',bq);bg.setIndex(Array.from({length:K-1},(_,i)=>[i*2,i*2+1,i*2+2,i*2+2,i*2+1,i*2+3]).flat());
 const spur=new T.Mesh(bg,new T.ShaderMaterial({uniforms:{f1:scheinU.f,f2:funken.material.uniforms.f2},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`attribute vec2 q;varying vec2 w;void main(){w=q;gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform vec3 f1,f2;varying vec2 w;void main(){float k=w.x*w.x*smoothstep(0.,.75,w.y);gl_FragColor=vec4(mix(f1,f2,smoothstep(.6,1.,w.y)*w.x*w.x*w.x)*k,1.);
  }`}));spur.frustumCulled=false;spur.visible=false;spur.renderOrder=7;spur.name='Glutspur';spur.userData.ohneSchatten82=true;halter.add(spur);
 const bahn=[];let schnell=0;
 function ziehen(dt,A,B){
  const l=bahn[0];if(l&&(l.b.distanceTo(B)>2.5)){bahn.length=0;}const v=bahn[0]&&dt>0?bahn[0].b.distanceTo(B)/dt:0;schnell+=(v-schnell)*(1-Math.exp(-dt*22));for(const q of bahn)q.t+=dt;
  const n=bahn.length>K+2?bahn.pop():{a:new T.Vector3(),b:new T.Vector3()};n.a.copy(A);n.b.copy(B);n.t=0;n.s=Math.min(1,Math.max(0,(schnell-5)/7));bahn.unshift(n);
  let an=0;for(let i=0;i<K;i++){const q=bahn[Math.min(i,bahn.length-1)],k=i<bahn.length?Math.max(0,1-q.t/.2)*q.s*(stufe>=10?1:stufe>=6?.72:.42):0;an=Math.max(an,k);bp.setXYZ(i*2,q.a.x,q.a.y,q.a.z);bp.setXYZ(i*2+1,q.b.x,q.b.y,q.b.z);bq.setXY(i*2,k,0);bq.setXY(i*2+1,k,1);}
  bp.needsUpdate=bq.needsUpdate=true;spur.visible=an>.01;
 }
 const F=Array.from({length:N},()=>({t:0,d:1,p:new T.Vector3(),v:new T.Vector3()}));let naechster=0;
 let waffe=null,stufe=0,huellen=[],lo=0,hi=1,von=.2,blut=false;
 function weg(){for(const h of huellen){h.removeFromParent();h.material.dispose();}huellen=[];waffe=null;}
 const inv=new T.Matrix4(),kasten=new T.Box3(),teil=new T.Box3(),m4=new T.Matrix4();
 // w: Gruppe der Waffe, Klinge zeigt nach +y. griff: Anteil der Länge, der nicht glüht
 function setze(w,u,{saren=false}={}){
  if(w===waffe&&huellen.length&&blut===saren&&huellen[0].parent){stufe=u;hoehe.value=STAERKE[u]||0;return;}
  weg();stufe=u;hoehe.value=STAERKE[u]||0;blut=saren;if(!w||!hoehe.value)return;
  da();waffe=w;w.updateWorldMatrix(true,true);inv.copy(w.matrixWorld).invert();kasten.makeEmpty();const netze=[];
  w.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.glut82||o.isSkinnedMesh||o.isInstancedMesh)return;const g=o.geometry;if(!g?.attributes?.position||!g.attributes.normal)return;g.computeBoundingBox();m4.multiplyMatrices(inv,o.matrixWorld);teil.copy(g.boundingBox).applyMatrix4(m4);kasten.union(teil);netze.push([o,m4.clone(),(g.index?.count||g.attributes.position.count)]);});
  if(!netze.length)return;lo=kasten.min.y;hi=kasten.max.y;von=saren?.66:.24;const F3=saren?BLUT:WARM;scheinU.f.value.set(...F3[1]);funken.material.uniforms.f2.value.set(...F3[2]);
  for(const [o,m] of netze.sort((a,b)=>b[2]-a[2]).slice(0,2)){const s=stoff();s.uniforms.zu.value.copy(m);s.uniforms.spanne.value.set(lo,hi,von,von+.12);s.uniforms.f0.value.set(...F3[0]);s.uniforms.f1.value.set(...F3[1]);s.uniforms.f2.value.set(...F3[2]);
   const h=new T.Mesh(o.geometry,s);h.userData.glut82=h.userData.ohneSchatten82=true;h.castShadow=false;h.frustumCulled=false;h.renderOrder=3;h.name='Waffenglut';o.add(h);huellen.push(h);}
 }
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
 function tick(dt,sichtbar=true){
  zeit.value=(zeit.value+dt)%3600;const an=sichtbar&&huellen.length&&hoehe.value>0;for(const h of huellen)h.visible=!!an;
  schein.visible=!!an&&stufe>=6;funken.visible=!!an&&stufe>=6;if(!an){spur.visible=false;bahn.length=0;return;}
  const x=(kasten.min.x+kasten.max.x)/2,z=(kasten.min.z+kasten.max.z)/2;waffe.updateWorldMatrix(true,false);
  A.set(x,lo+(hi-lo)*(von+.04),z).applyMatrix4(waffe.matrixWorld);B.set(x,hi,z).applyMatrix4(waffe.matrixWorld);if(dt>0)ziehen(dt,A,B);if(stufe<6)return;scheinU.a.value.copy(A);scheinU.b.value.copy(B);scheinU.staerke.value=stufe>=10?1.35:.55+.1*(stufe-6);
  naechster-=dt;const rate=stufe>=10?.045:.17-.02*(stufe-6);
  while(naechster<=0){naechster+=rate;const f=F.find(q=>q.t<=0);if(!f)break;f.t=f.d=.5+Math.random()*.7;f.p.lerpVectors(A,B,Math.random());f.v.set((Math.random()-.5)*.35,.22+Math.random()*.5,(Math.random()-.5)*.35);}
  const o=ort.array;for(let i=0;i<N;i++){const f=F[i];if(f.t>0){f.t-=dt;f.v.y+=dt*.25;f.p.addScaledVector(f.v,dt);o[i*4]=f.p.x;o[i*4+1]=f.p.y;o[i*4+2]=f.p.z;o[i*4+3]=Math.max(0,f.t/f.d);}else o[i*4+3]=0;}ort.needsUpdate=true;
 }
 // Im Ladebildschirm einmal alles zeigen, damit die Shader fertig sind
 function probe(an,w,saren){da();if(an&&w){setze(w,10,{saren});for(const h of huellen)h.visible=true;}schein.visible=funken.visible=spur.visible=!!an;if(!an)weg();}
 return {setze,tick,probe,weg,get stufe(){return stufe},get anzahl(){return huellen.length}};
}
