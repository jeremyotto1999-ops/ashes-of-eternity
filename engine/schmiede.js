// Schmieden bis +10 (V. 0.9.33): Werte, Kosten und das Glühen der Waffe. Zahlen stehen auch in BALANCE.md.
// Verbesserungen gelingen immer. Bis +6 genügt jedes Aschenfeuer, darüber hinaus braucht es die Glut des Schmieds in den Gewölben.
export const HOECHSTE=10,FEUERGRENZE=6;
// Obergrenze je Gebiet (V. 0.9.43), es zählt das weiteste erreichte: Totenwacht +3, Gebiet 2 +5, Roter Wald +6 (seit V. 0.9.47, vorher +7), Aschefelder +7 (seit V. 0.9.50), danach je Gebiet eine Stufe mehr bis +10, wie im MASTERPLAN.
export const GRENZEN=[3,5,6,7,8,9,10];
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
 const zeit={value:0},hoehe={value:0},WARM=[[.34,.020,.002],[1.,.21,.022],[1.,.66,.30]],BLUT=[[.30,.004,.016],[1.,.055,.050],[1.,.46,.34]],SCHATTEN=[[.060,.006,.26],[.27,.050,1.],[.50,.24,1.]];
 const v3=a=>new T.Vector3(...a);
 const stoff=(paar=false)=>new T.ShaderMaterial({defines:paar?{PAAR:1}:{},uniforms:{zeit,knochen:{value:[new T.Matrix4(),new T.Matrix4(),new T.Matrix4()]},staerke:hoehe,zu:{value:new T.Matrix4()},spanne:{value:new T.Vector4()},f0:{value:v3(WARM[0])},f1:{value:v3(WARM[1])},f2:{value:v3(WARM[2])}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
  vertexShader:`uniform mat4 zu;varying vec3 vP,vN,vS;
#ifdef PAAR
uniform mat4 knochen[3];attribute float seite,lauf;varying float vL;
#endif
void main(){vP=(zu*vec4(position,1.)).xyz;
#ifdef PAAR
vL=lauf;mat4 k=viewMatrix*(seite<.5?knochen[0]:seite<1.5?knochen[1]:knochen[2]);vN=normalize(mat3(k)*normal);vec4 mv=k*vec4(position,1.);
#else
vN=normalize(normalMatrix*normal);vec4 mv=modelViewMatrix*vec4(position,1.);
#endif
vS=normalize(-mv.xyz);gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float zeit,staerke;uniform vec4 spanne;uniform vec3 f0,f1,f2;varying vec3 vP,vN,vS;
#ifdef PAAR
varying float vL;
#endif
  float h3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float n3(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h3(i),h3(i+vec3(1,0,0)),f.x),mix(h3(i+vec3(0,1,0)),h3(i+vec3(1,1,0)),f.x),f.y),mix(mix(h3(i+vec3(0,0,1)),h3(i+vec3(1,0,1)),f.x),mix(h3(i+vec3(0,1,1)),h3(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){
   
#ifdef PAAR
float l=vL;
#else
float l=(vP.y-spanne.x)/(spanne.y-spanne.x);
#endif
float maske=smoothstep(spanne.z,spanne.w,l);if(maske<.01)discard;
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
 const scheinU={zeit,staerke:{value:0},breit:{value:1},a:{value:[new T.Vector3(),new T.Vector3()]},b:{value:[new T.Vector3(),new T.Vector3()]},f:{value:v3(WARM[1])}};
 const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,-1,1,0,1,1,0,-1,0,1,1,0,1,-1,1,1,1,1,1],3));sg.setIndex([0,1,2,2,1,3,4,5,6,6,5,7]);
 const schein=new T.Mesh(sg,new T.ShaderMaterial({uniforms:scheinU,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,
  vertexShader:`uniform vec3 a[2],b[2];uniform float staerke,breit;varying vec4 q;void main(){vec4 A=viewMatrix*vec4(position.z<.5?a[0]:a[1],1.),B=viewMatrix*vec4(position.z<.5?b[0]:b[1],1.);vec2 r=B.xy-A.xy;float L=length(r),w=(.20+.22*staerke)*breit;vec2 d=L>1e-4?r/L:vec2(0.,1.),n=vec2(-d.y,d.x);vec4 m=mix(A,B,position.y);float e=position.y*2.-1.;m.xy+=d*e*w+n*position.x*w;m.z+=.04;q=vec4(position.x,position.y*(L+2.*w)-w,L,w);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`uniform float zeit,staerke;uniform vec3 f;varying vec4 q;void main(){float y=q.y<0.?-q.y:max(0.,q.y-q.z),d=min(1.,length(vec2(q.x,y/q.w))),k=1.-d;k=k*k*(.35+.65*k);gl_FragColor=vec4(f*k*smoothstep(-q.w,q.w*1.2,q.y)*min(1.,staerke)*(.62+.06*sin(zeit*9.+q.y*7.)),1.);
  }`}));schein.frustumCulled=false;schein.visible=false;schein.renderOrder=8;schein.name='Waffenschein';schein.userData.ohneSchatten82=true;halter.add(schein);
 const N=26,fg=new T.InstancedBufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));fg.setIndex([0,1,2,2,1,3]);
 const ort=new T.InstancedBufferAttribute(new Float32Array(N*4),4);ort.setUsage(T.DynamicDrawUsage);fg.setAttribute('ort',ort);
 const funken=new T.Mesh(fg,new T.ShaderMaterial({uniforms:{f1:scheinU.f,f2:{value:v3(WARM[2])}},transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 ort;varying vec2 q;varying float v;void main(){q=position.xy;v=ort.w;vec4 mv=viewMatrix*vec4(ort.xyz,1.);mv.xy+=position.xy*vec2(.0065+.0085*v,.022+.052*v)*step(.001,v);gl_Position=projectionMatrix*mv;}`,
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
 let waffe=null,stufe=0,huellen=[],lo=0,hi=1,von=.2,blut=false,paar=null,sicht=1;
 // Die Stoffe bleiben bestehen, sonst müsste das Handy den Shader bei jedem Waffenwechsel neu übersetzen
 const stoffe=[stoff(),stoff()];
 function weg(){for(const h of huellen)if(!h.userData.paar82)h.removeFromParent();else h.visible=false;huellen=[];waffe=null;paar=null;}
 const inv=new T.Matrix4(),kasten=new T.Box3(),teil=new T.Box3(),m4=new T.Matrix4();
 // Zwei Waffen an den Handknochen einer Figur (Assassine): aus dem Netz werden nur die Klingen herausgelöst, beide in einem Zeichenaufruf
 const paare=new WeakMap();let paarNetz=null;
 function paarForm(netz,knochen,lauf){
  let g=paare.get(netz);if(g)return g;const q=netz.geometry,{position:P,normal:N,skinIndex:I,skinWeight:W}=q.attributes,namen=netz.skeleton.bones,nr=knochen.map(k=>namen.indexOf(k)),ins=nr.map(i=>netz.skeleton.boneInverses[i].clone().multiply(netz.bindMatrix)),ax='XYZW';
  const zu=new Int32Array(P.count).fill(-1),L=[],p=[],n=[],s=[],idx=[],v=new T.Vector3(),lang=[1e9,-1e9];
  for(let i=0;i<P.count;i++)for(let j=0;j<knochen.length;j++){let w=0;for(let k=0;k<4;k++)if(I['get'+ax[k]](i)===nr[j])w+=W['get'+ax[k]](i);if(w<.5)continue;zu[i]=s.length;v.fromBufferAttribute(P,i).applyMatrix4(ins[j]);L.push(lauf?lauf(j,v):v.z);p.push(v.x,v.y,v.z);lang[0]=Math.min(lang[0],v.z);lang[1]=Math.max(lang[1],v.z);v.fromBufferAttribute(N,i).transformDirection(ins[j]);n.push(v.x,v.y,v.z);s.push(j);}
  const z=q.index,m=z?z.count:P.count;for(let i=0;i<m;i+=3){const a=[0,1,2].map(k=>zu[z?z.getX(i+k):i+k]);if(a.every(x=>x>=0))idx.push(...a);}
  g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('seite',new T.Float32BufferAttribute(s,1));g.setAttribute('lauf',new T.Float32BufferAttribute(lauf?L:L.map(z=>(z-lang[0])/(lang[1]-lang[0])),1));g.setIndex(idx);g.userData.lang=lang;paare.set(netz,g);return g;
 }
 function setzePaar(w,u){
  const netz=w.netz;stufe=u;sicht=w.sicht??1;hoehe.value=(STAERKE[u]||0)*sicht*1.12;if(!STAERKE[u]){if(huellen.length)weg();return;}
  if(paar===w&&waffe===netz&&huellen.length)return;weg();da();
  const g=paarForm(netz,w.knochen,w.lauf),F3=w.farbe==='warm'?WARM:w.farbe==='blut'?BLUT:SCHATTEN;if(!paarNetz){const s=stoff(true);s.uniforms.zu.value.set(1,0,0,0, 0,0,1,0, 0,-1,0,0, 0,0,0,1);
   paarNetz=new T.Mesh(g,s);paarNetz.name='Waffenglut Paar';paarNetz.frustumCulled=false;paarNetz.renderOrder=3;paarNetz.userData.paar82=paarNetz.userData.glut82=paarNetz.userData.ohneSchatten82=true;halter.add(paarNetz);
   paarNetz.onBeforeRender=()=>{if(paar)for(let i=0;i<paar.knochen.length;i++)s.uniforms.knochen.value[i].copy(paar.knochen[i].matrixWorld);s.uniformsNeedUpdate=true;};}
  paarNetz.geometry=g;paarNetz.visible=true;[lo,hi]=g.userData.lang;von=w.von??.22;['f0','f1','f2'].forEach((f,i)=>paarNetz.material.uniforms[f].value.set(...F3[i]));paarNetz.material.uniforms.spanne.value.set(lo,hi,von,von+.14);scheinU.f.value.set(...F3[1]);funken.material.uniforms.f2.value.set(...F3[2]);
  huellen=[paarNetz];waffe=netz;paar=w;
 }
 // w: Gruppe der Waffe, Klinge zeigt nach +y. griff: Anteil der Länge, der nicht glüht
 function setze(w,u,{saren=false}={}){
  if(w?.netz)return setzePaar(w,u);sicht=1;
  if(w===waffe&&huellen.length&&blut===saren&&huellen[0].parent){stufe=u;hoehe.value=STAERKE[u]||0;return;}
  weg();stufe=u;hoehe.value=STAERKE[u]||0;blut=saren;if(!w||!hoehe.value)return;
  da();waffe=w;w.updateWorldMatrix(true,true);inv.copy(w.matrixWorld).invert();kasten.makeEmpty();const netze=[];
  w.traverse(o=>{if(!o.isMesh||!o.visible||o.userData.glut82||o.isSkinnedMesh||o.isInstancedMesh)return;const g=o.geometry;if(!g?.attributes?.position||!g.attributes.normal)return;g.computeBoundingBox();m4.multiplyMatrices(inv,o.matrixWorld);teil.copy(g.boundingBox).applyMatrix4(m4);kasten.union(teil);netze.push([o,m4.clone(),(g.index?.count||g.attributes.position.count)]);});
  if(!netze.length)return;lo=kasten.min.y;hi=kasten.max.y;von=saren?.66:.24;const F3=saren?BLUT:WARM;scheinU.f.value.set(...F3[1]);funken.material.uniforms.f2.value.set(...F3[2]);
  for(const [o,m] of netze.sort((a,b)=>b[2]-a[2]).slice(0,2)){const s=stoffe[huellen.length];s.uniforms.zu.value.copy(m);s.uniforms.spanne.value.set(lo,hi,von,von+.12);s.uniforms.f0.value.set(...F3[0]);s.uniforms.f1.value.set(...F3[1]);s.uniforms.f2.value.set(...F3[2]);
   const h=new T.Mesh(o.geometry,s);h.userData.glut82=h.userData.ohneSchatten82=true;h.castShadow=false;h.frustumCulled=false;h.renderOrder=3;h.name='Waffenglut';o.add(h);huellen.push(h);}
 }
 const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3(),ENDEN=[0,1].map(()=>[new T.Vector3(),new T.Vector3()]);
 function tick(dt,sichtbar=true){
  zeit.value=(zeit.value+dt)%3600;const an=sichtbar&&huellen.length&&hoehe.value>0;for(const h of huellen)h.visible=!!an;
  schein.visible=!!an&&stufe>=6;funken.visible=!!an&&stufe>=6;if(!an){spur.visible=false;bahn.length=0;return;}
  const zwei=!!paar;sg.setDrawRange(0,zwei?12:6);
  if(zwei){for(const k of paar.knochen)k.updateWorldMatrix(true,false);for(let i=0;i<2;i++)paar.enden(i,ENDEN[i]);spur.visible=false;}
  else{const x=(kasten.min.x+kasten.max.x)/2,z=(kasten.min.z+kasten.max.z)/2;waffe.updateWorldMatrix(true,false);
   A.set(x,lo+(hi-lo)*(von+.04),z).applyMatrix4(waffe.matrixWorld);B.set(x,hi,z).applyMatrix4(waffe.matrixWorld);if(dt>0)ziehen(dt,A,B);}
  if(stufe<6)return;for(let i=0;i<2;i++){scheinU.a.value[i].copy(zwei?ENDEN[i][0]:A);scheinU.b.value[i].copy(zwei?ENDEN[i][1]:B);}scheinU.breit.value=zwei?.78:1;scheinU.staerke.value=(stufe>=10?1.35:.55+.1*(stufe-6))*sicht;
  naechster-=dt;const rate=(stufe>=10?.045:.17-.02*(stufe-6))/(zwei?1.35:1)/Math.max(.15,sicht);
  while(naechster<=0){naechster+=rate;const f=F.find(q=>q.t<=0);if(!f)break;f.t=f.d=.5+Math.random()*.7;const e=zwei?ENDEN[Math.random()<.5?0:1]:null;f.p.lerpVectors(e?e[0]:A,e?e[1]:B,Math.random());f.v.set((Math.random()-.5)*.35,.22+Math.random()*.5,(Math.random()-.5)*.35);}
  const o=ort.array;for(let i=0;i<N;i++){const f=F[i];if(f.t>0){f.t-=dt;f.v.y+=dt*.25;f.p.addScaledVector(f.v,dt);o[i*4]=f.p.x;o[i*4+1]=f.p.y;o[i*4+2]=f.p.z;o[i*4+3]=Math.max(0,f.t/f.d);}else o[i*4+3]=0;}ort.needsUpdate=true;
 }
 // Im Ladebildschirm einmal alles zeigen, damit die Shader fertig sind
 function probe(an,w,saren){da();if(an&&w){setze(w,10,{saren});for(const h of huellen)h.visible=true;}schein.visible=funken.visible=spur.visible=!!an;if(!an)weg();}
 return {setze,tick,probe,weg,get stufe(){return stufe},get anzahl(){return huellen.length}};
}
