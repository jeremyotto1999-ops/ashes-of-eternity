// Haltung der einfachen Gegner (V. 0.9.43): Nur wenige stürmen, einige umkreisen den Helden, einige bleiben auf Abstand und werfen.
// Betrifft Grablose und Skelette (friedhof-gegner.js), die wandernden Verfallenen aus Gebiet 2 (index.html, tickChapterEnemies750)
// und die Spinnenbrut (wald-gegner.js). Garran, sein Torknecht, alle Bosse und die Gegner mit eigenem Verhalten bleiben unberührt.
// Leben und Schaden stehen weiter in balance.js. Vergleich ohne: ?haltung=alt
const {hypot,sin,cos,atan2,max,min,random,PI}=Math;
// Nummer in sideSites. Wer hier nicht steht, stürmt wie bisher.
export const ROLLE={
 1:'kreis',2:'fern',5:'kreis',6:'kreis',8:'fern',9:'kreis',10:'fern',                                   // Friedhof; es stürmen 3, 4, 7
 11:'kreis',12:'fern',14:'fern',15:'kreis',16:'kreis',17:'fern',18:'kreis',19:'fern',21:'fern',            // Gebiet 2; es stürmen 13, 20, 26
 22:'kreis',23:'kreis',24:'fern',25:'kreis',27:'fern',28:'kreis',29:'kreis',30:'fern',31:'kreis',
 71:'fern',74:'fern',77:'fern',92:'fern',                                                                 // Spinnenbrut, der Rest kreist ohnehin
};
export const WURF={ausholen:.80,flug:.85,radius:1.05,pause:[2.9,4.2],nah:3.4,weit:9.2,zugleich:2};
const KREIS={abstand:3.5,tempo:.62,mut:[1.9,3.7],vorstoss:3.4};

export function haltung(T,api){
 const g=new T.Group();g.name='Wuerfe';api.scene.add(g);
 // Brocken: ein kantiger Klumpen aus Erde und Knochen mit Glut in den Fugen, Farben fest in den Ecken
 const klumpen=new T.IcosahedronGeometry(.17,1);{const p=klumpen.attributes.position,c=[];for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),h=sin(x*61+y*37)*cos(z*53-y*29),k=1+.24*h;p.setXYZ(i,x*k,y*k*.8,z*k);const l=.42+.5*max(0,y/.17)+.25*h;if(h<-.62)c.push(.75,.20,.05);else c.push(.34*l,.30*l,.27*l);}klumpen.setAttribute('color',new T.Float32BufferAttribute(c,3));}
 const stoff=new T.MeshBasicMaterial({vertexColors:true});
 const schweif=new T.SpriteMaterial({map:api.glanz(),color:0xff7a30,transparent:true,opacity:.42,depthWrite:false,blending:T.AdditiveBlending});
 const blass=schweif.clone();blass.color.setHex(0xe9e2e2);
 const flach=new T.PlaneGeometry(2,2);flach.rotateX(-PI/2);
 const mal=new T.ShaderMaterial({transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,uniforms:{v:{value:0},innen:{value:new T.Color()},rand:{value:new T.Color()}},
  vertexShader:'varying vec2 q;void main(){q=position.xz;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:`uniform float v;uniform vec3 innen,rand;varying vec2 q;void main(){float r=length(q);if(r>1.)discard;float k=smoothstep(.90,.95,r)*smoothstep(1.,.975,r),f=smoothstep(v+.02,v-.04,r);gl_FragColor=vec4(mix(innen,rand,k),max(k*(.4+.5*v),.16+.30*f*(.4+.6*r)));
  #include <colorspace_fragment>
  }`});
 const w=Array.from({length:4},()=>{const o={t:-1,m:new T.Mesh(klumpen,stoff),s:new T.Sprite(schweif),k:new T.Mesh(flach,mal.clone()),von:new T.Vector3(),zu:new T.Vector3()};o.k.renderOrder=2;for(const x of [o.m,o.s,o.k]){x.visible=false;x.frustumCulled=false;x.userData.ohneSchatten82=true;g.add(x);}return o;});
 const aus=o=>{o.t=-1;o.m.visible=o.s.visible=o.k.visible=false;};
 const rolle=e=>ROLLE[e.i]||'sturm';
 const zufall=([a,b])=>a+(b-a)*random();

 // Was tut dieser Gegner gerade? null: wie bisher auf den Helden zu und angreifen.
 // Sonst {x,z,tempo,blick,wurf}: dorthin gehen, blick 'held' oder 'weg', wurf: jetzt ausholen
 function plan(e,dt,d,allein,frei,sicht=true){
  const r=rolle(e);if(r==='sturm')return null;
  const a=e.g.position,q=api.held().position,z=e.haltung82||={dreh:random()<.5?-1:1,mut:zufall(KREIS.mut)*.7,wurf:.5+random(),vor:0,kraft:1.8,wende:2+random()*3};
  const w0=atan2(a.x-q.x,a.z-q.z);
  if((z.wende-=dt)<=0){z.wende=2.2+random()*3.4;z.dreh*=-1;}
  if(r==='kreis'){
   if(z.vor>0){z.vor-=dt;if(z.vor<=0)z.mut=zufall(KREIS.mut);return null;}
   z.mut-=dt*(allein?1.8:1);if(d<1.7&&(z.nah=(z.nah||0)+dt)>1.1){z.nah=0;z.mut=min(z.mut,.2);}
   if(z.mut<=0&&frei){z.vor=KREIS.vorstoss;return null;}
   if(d>6.4)return {x:q.x,z:q.z,tempo:.8,blick:'held'};
   const R=KREIS.abstand+(e.i%3)*.3,k=w0+z.dreh*.42;return {x:q.x+sin(k)*R,z:q.z+cos(k)*R,tempo:d<2.2?.95:KREIS.tempo,blick:'held'};
  }
  z.wurf-=dt;
  if(z.vor>0){z.vor-=dt;return null;}
  if(d<2.1&&z.kraft<=0){z.vor=2.6;z.kraft=2.2;return null;}   // in die Enge getrieben wehrt er sich
  if(z.wurf<=0&&sicht&&d>=WURF.nah&&d<=WURF.weit&&w.filter(o=>o.t>=0).length+ausholend()<WURF.zugleich){z.wurf=zufall(WURF.pause);return {wurf:true};}
  if(d<4.3&&z.kraft>0){z.kraft-=dt;return {x:a.x+(a.x-q.x)/max(.1,d)*2,z:a.z+(a.z-q.z)/max(.1,d)*2,tempo:.85,blick:'weg'};}
  if(d>=4.3)z.kraft=min(1.8,z.kraft+dt*.45);else if(d<3.4&&z.kraft<=0){z.vor=2.6;z.kraft=1.8;return null;}
  if(d>7.4)return {x:q.x,z:q.z,tempo:.8,blick:'held'};
  const k=w0+z.dreh*.3;return {x:q.x+sin(k)*6.2,z:q.z+cos(k)*6.2,tempo:.38,blick:'held'};
 }
 // Nach jedem eigenen Hieb zurück auf den Kreis oder auf Abstand
 function nach(e){const z=e.haltung82;if(!z)return;z.vor=0;z.mut=zufall(KREIS.mut);}
 // Kam er nicht vom Fleck: andersherum
 function fest(e){const z=e.haltung82;if(z){z.dreh*=-1;z.wende=2.5;z.kraft-=.25;}}
 let holend=0,holt=0;const ausholend=()=>holend;
 const zaehl=n=>{holt+=n;};

 // Wirft dorthin, wo der Held gerade steht. Wer weitergeht, wird nicht getroffen.
 function wurf(e,schaden){
  const o=w.find(o=>o.t<0);if(!o)return;const a=e.g.position,q=api.held().position,wald=a.x>380&&a.x<660;o.t=0;o.n=schaden;o.e=e;
  o.von.set(a.x+sin(e.g.rotation.y)*.45,a.y+1.45,a.z+cos(e.g.rotation.y)*.45);o.zu.set(q.x,api.boden(q.x,q.z),q.z);
  o.s.material=wald?blass:schweif;o.k.material.uniforms.innen.value.setHex(wald?0xd9cbbb:0x82210f);o.k.material.uniforms.rand.value.setHex(wald?0xff2618:0xbd4720);
  o.k.position.set(o.zu.x,o.zu.y+(wald?.40:.08),o.zu.z);o.k.scale.setScalar(WURF.radius);o.m.position.copy(o.von);o.m.visible=o.s.visible=true;o.k.visible=!api.warnung;o.wo=api.warnung?.neu({x:o.zu.x,z:o.zu.z,y:o.zu.x<14?o.zu.y:undefined,r:WURF.radius,wie:wald?['netz','seide']:['glut',o.zu.x<14?'grab':'glut'],dauer:WURF.flug,ausklang:.6});o.s.scale.setScalar(.75);
 }
 function tick(dt){
  holend=holt;holt=0;const q=api.held().position;
  for(const o of w){if(o.t<0)continue;o.t+=dt;const v=min(1,o.t/WURF.flug);o.m.position.lerpVectors(o.von,o.zu,v);o.m.position.y+=4*1.7*v*(1-v);o.m.rotation.set(o.t*7,o.t*5,0);o.s.position.copy(o.m.position);o.k.material.uniforms.v.value=v;
   if(v<1)continue;
   if(hypot(q.x-o.zu.x,q.z-o.zu.z)<WURF.radius&&Math.abs(q.y-o.zu.y)<1.2&&api.treffbar())api.schaden(o.n,o.zu);
   api.funken(o.zu.clone().setY(o.zu.y+.1),o.zu.x>380&&o.zu.x<660?0xcfc4bf:0x8a7a68,9);api.klang(o.zu);api.warnung?.woge(o.zu.x,o.zu.z,{r0:.3,r1:1.5,dauer:.34,hoch:.30,art:'staub',farbe:'grab',kraft:.7,y:o.zu.x<14?o.zu.y:undefined});aus(o);}
 }
 // Kurz vor dem Aufschlag und im Kreis? Zählt für gutes Ausweichen
 const droht=q=>w.some(o=>o.t>=0&&WURF.flug-o.t<.42&&hypot(q.x-o.zu.x,q.z-o.zu.z)<WURF.radius+.3);
 function leer(){for(const o of w){if(o.t>=0&&o.wo)api.warnung.weg(o.wo);aus(o);}holend=holt=0;}
 function probe(an,ort){for(const o of w)for(const x of [o.m,o.s,o.k]){x.visible=an;if(an)x.position.set(ort.x,ort.y+.1,ort.z);}w[1].s.material=an?blass:schweif;if(!an)leer();}
 return {rolle,plan,nach,fest,wurf,tick,droht,leer,probe,zaehl,wuerfe:w,gruppe:g};
}
