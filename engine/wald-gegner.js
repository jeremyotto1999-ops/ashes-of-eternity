// Gegner des Roten Waldes (Gebiet 3, Entwurf): Werte, Plätze, Verhalten, Riesenspinne (webmutter), Große Spinne und Roter Jägermeister.
// Grundlage (Zustände, Treffer, Ansagen) ist totenweg-gegner.js, Bewegungen stehen in wald-plan.js, Werte in WALD.md.
// Im roten Meer wird Gefahr hell angesagt: blasses Knochenweiß mit rotem Rand.
import {KESSEL,LICHTUNG,NEST} from './wald-orte.js';
const PI=Math.PI,{sin,cos,hypot,min,max,atan2,random,abs,floor}=Math;
export const WALD_ART={
 spinnenbrut:{name:'Spinnenbrut',hp:72,h:.82,v:3.3,vz:1.9,steht:1,asche:45},
 jaegerin:{name:'Große Jägerin',hp:430,h:1.75,v:3.0,vz:3.4,steht:4,asche:230},
 seele:{name:'Verlorene Seele',hp:135,h:2.05,v:2.1,vz:1.2,steht:2,asche:95},
 wurzeltraeger:{name:'Wurzelträger',hp:540,h:3.2,v:1.15,vz:.98,steht:6,asche:240},
 dornhirsch:{name:'Dornhirsch',hp:270,h:2.6,v:2.0,vz:2.3,steht:4,asche:150},
 webmutter:{name:'Die Riesenspinne',hp:1850,h:3.1,v:2.6,vz:2.6,steht:10,asche:1200},
 jaegermeister:{name:'Der Rote Jägermeister',hp:2600,h:3.3,v:1.9,vz:1.75,steht:10,asche:1000},
 grossespinne:{name:'Die Große Spinne',hp:2400,h:4.8,v:2.3,vz:2.0,steht:15,asche:2200},
};
export const BOSSE=['webmutter','jaegermeister','grossespinne'];
export const WALD_ANGRIFF={
 spinnenbrut:{Attack:{r:1.45,w:.75,s:20,l:.5,bis:1.95,k:1.6,rat:'Biss · zurückweichen!'},Sprung:{r:1.05,w:.75,s:26,l:3.4,ab:1.9,bis:5,k:1.9,rat:'Sprung · zur Seite!'},Netz:{r:0,w:0,s:17,l:0,ab:3.4,bis:9.2,k:.4,rat:'Gespinst · aus dem Kreis!',fern:true}},
 jaegerin:{Attack:{r:2.5,w:.62,s:40,l:.7,bis:2.9,k:1.0,rat:'Biss · zur Seite!'},Sprung:{r:1.75,w:.6,s:48,l:4.4,ab:3,bis:6.6,k:1.7,rat:'Sprung · seitlich ausweichen!'},Netz:{r:0,w:0,s:14,l:0,ab:3.6,bis:11.5,k:.35,rat:'Netz · zur Seite, danach springt sie!',fern:true}},
 seele:{Attack:{r:1.9,w:.7,s:30,l:.9,bis:2.6,k:1.1,rat:'Griff · zurückweichen!'},Klage:{r:3.5,w:PI,s:34,l:0,bis:3.2,k:1.9,rat:'Klage · Kreis verlassen!'}},
 wurzeltraeger:{Attack:{r:3.2,w:1.0,s:46,l:.5,bis:3.4,k:1.3,rat:'Weiter Hieb · zurückweichen!'},Wurzeln:{r:0,w:0,s:38,l:0,ab:2.6,bis:11,k:2.3,rat:'Wurzeln unter dir · in Bewegung bleiben!',fern:true}},
 dornhirsch:{Attack:{r:2.3,w:.62,s:34,l:.5,bis:2.6,k:1.1,rat:'Geweih · zur Seite!'}},
 webmutter:{Attack:{r:4.3,w:.66,s:42,s2:42,l:.7,bis:4.5,k:.85,rat:'Zwei Klauen · zweimal ausweichen!'},Biss:{r:2.5,w:.42,s:50,l:2.9,ab:3.3,bis:6.4,k:.9,rat:'Biss · zur Seite!'},
  Sturz:{r:3.4,w:PI,s:50,l:0,bis:4.6,k:1.3,rat:'Sie bäumt sich auf · weg, dann durch die Welle ausweichen!'},Rund:{r:4.4,w:PI,s:42,l:0,bis:3.9,k:1.0,rat:'Rundschlag · weg von ihr!'},
  Netz:{r:0,w:0,s:24,l:0,ab:4.2,bis:17,k:.9,rat:'Drei Netze · dazwischen stehen!',fern:true},Stern:{r:0,w:0,s:42,l:0,k:1.4,rat:'Fadenstern · zwischen die Fäden!',fern:true}},
 jaegermeister:{Attack:{r:3.3,w:1.12,s:48,l:.7,bis:3.5,k:.85,rat:'Weiter Hieb · zurückweichen!'},Doppel:{r:3.2,w:.95,s:40,s2:46,l:.5,bis:3.2,k:1.1,rat:'Zwei Hiebe · zweimal ausweichen!'},Stich:{r:2.1,w:.42,s:54,l:2.8,ab:2.5,bis:5.4,k:1.0,rat:'Stich · zur Seite!'},
  Satz:{r:0,w:0,s:52,l:0,k:.9,rat:'Die Fährte · weg von der Spur!'},Ruf:{r:0,w:0,s:30,l:0,k:.4,rat:'Jagdruf · aus den Bahnen!',fern:true},Bluete:{r:0,w:0,s:44,l:0,k:1.3,rat:'Blütenschnitt · durch den Ring ausweichen!'}},
 grossespinne:{StossL:{r:0,w:0,s:54,l:0,nah:9.5,k:.8,rat:'Beinstoß · seitlich aus der Bahn!'},StossR:{r:0,w:0,s:54,l:0,nah:9.5,k:.8,rat:'Beinstoß · seitlich aus der Bahn!'},Sprung:{r:0,w:0,s:66,s2:34,l:0,rat:'Schatten am Boden · weg da!'},
  Netz:{r:0,w:0,s:24,l:0,k:.4,rat:'Netze · aus den Kreisen, nicht hineintreten!',fern:true},Trommel:{r:0,w:0,s:0,l:0,k:1,rat:'Sie ruft ihre Brut · schlag zu, dann bricht sie ab!',fern:true},Stampf:{r:0,w:0,s:54,l:0,nah:4.6,k:.6,rat:'Sie lässt sich fallen · weg von ihr!'}},
};
// Reihenfolge nie ändern, nur anhängen (Spielstände)
export const WALD_ORTE=[
 // Meer der Lilien: eine Seele am Weg, eine bei der weißen Lilie, eine vor den Käfigen
 ['seele',441.4,3.2],['seele',418.8,-13.6],['seele',466.4,14.6],
 // Weberschlucht
 ['spinnenbrut',484.6,-14.8,{gr:'s1',hoch:3.3}],['spinnenbrut',488.2,-18.6,{gr:'s1',hoch:3.6}],['spinnenbrut',491.6,-18.2,{gr:'s1',hoch:3.1}],
 ['jaegerin',500.8,-21.4,{ry:-1.6}],
 ['spinnenbrut',508.2,-16.8,{gr:'s2',hoch:3.4}],['spinnenbrut',510.8,-14.8,{gr:'s2',hoch:3.2}],['spinnenbrut',512.4,-11.6,{gr:'s2',hoch:3.6}],['spinnenbrut',515.4,-9.4,{gr:'s2',hoch:3.3}],
 ['webmutter',KESSEL[0],KESSEL[1]-3.4,{ry:0}],
 // ihre Jungen: erst da, wenn sie ruft
 ...[0,1,2,3,4,5].map(i=>['spinnenbrut',KESSEL[0]+cos(i*1.047)*5.2,KESSEL[1]+sin(i*1.047)*4.6,{gr:'mutter',ruf:true}]),
 // Hängender Hain
 ['wurzeltraeger',483.4,16.4,{ry:-.6}],['seele',488.8,17.4],['wurzeltraeger',497.6,15.6,{ry:-1.4}],['seele',503.8,20.8],['wurzeltraeger',509.8,13.4,{ry:-1.2}],
 // Der gerade Weg hinter dem gestürzten Stamm
 ['dornhirsch',487.6,.2,{ry:-1.6}],['spinnenbrut',505.4,1.6,{gr:'s3'}],['spinnenbrut',506.6,-1.4,{gr:'s3'}],['spinnenbrut',508,.6,{gr:'s3'}],
 // Jagdpfad, am Ende der Weiße Faden
 ['dornhirsch',533.4,4.2,{ry:-1.8}],['jaegerin',549.8,1.4,{ry:-1.7}],['dornhirsch',545.8,-15.4,{ry:-.4}],['seele',566.2,-4.6],['dornhirsch',541.4,-3.2,{ry:-1.6}],['wurzeltraeger',577.6,14.6,{ry:-2.6}],
 ['jaegermeister',LICHTUNG[0],LICHTUNG[1]-4.6,{ry:0}],
 // Seit V. 0.9.47: Ankunft, erst zwei kleine Spinnen, dann drei
 ['spinnenbrut',411.4,2.6,{gr:'a1'}],['spinnenbrut',413.2,.2,{gr:'a1'}],
 ['spinnenbrut',423.4,-.6,{gr:'a2'}],['spinnenbrut',425.4,1.8,{gr:'a2'}],['spinnenbrut',426.8,5.4,{gr:'a2'}],
 // Weißer Faden: sie hängen über dem Weg
 ['spinnenbrut',571.4,2,{gr:'v1',hoch:3.4}],['spinnenbrut',574.6,3.2,{gr:'v1',hoch:3.7}],['spinnenbrut',581.8,-1.4,{gr:'v2',hoch:3.3}],['spinnenbrut',584.4,-2.2,{gr:'v2',hoch:3.6}],
 // Das Nest und seine Brut
 ['grossespinne',NEST[0]+1.5,NEST[1]-4.4,{ry:-.9}],
 ...[0,1,2,3,4,5,6].map(i=>['spinnenbrut',NEST[0]+cos(i*.898+.4)*8.4,NEST[1]+sin(i*.898+.4)*8,{gr:'nest',ruf:true}]),
];
export const KLANGART={spinnenbrut:['spinne',1.45],jaegerin:['spinne',1],webmutter:['mutter',1],seele:['seele',1],wurzeltraeger:['baum',1],dornhirsch:['hirsch',1],jaegermeister:['jaeger',1],grossespinne:['nest',1]};
export const GROSSE=['jaegerin','wurzeltraeger','dornhirsch',...BOSSE];
const KNOCHEN=0xd9cbbb,ROT=0xff2618;

export function waldVerhalten(T,H){
 const {api,setze,geh,lauf,schritt,beginne,trifft,klang,zu,still,daten,dauer}=H,V=T.Vector3,A=WALD_ANGRIFF;
 const g=new T.Group();g.name='Wald-Kampf';let gebaut=false,uhr=0;
 const saren=()=>api.saren?.(),held=()=>api.held().position,bod=(x,z)=>api.boden(x,z);
 const treffe=(x,z,r,s,von)=>{const q=held();if(hypot(q.x-x,q.z-z)>r||!api.treffbar())return false;return api.schaden(s,von||new V(x,q.y,z));};
 const glatt=t=>{t=max(0,min(1,t));return t*t*(3-2*t);};

 // ---------- Zeichen und Geschosse: ein fester Vorrat, einmal gebaut ----------
 const P={kreise:[],bahnen:[],wurzeln:[],netze:[],hunde:[],gluten:[],ringe:[],faeden:[],lichter:[],umrisse:[],seide:[],felder:[],wuerfe:[],spur:null,schatten:null,fessel:null,rand:null};
 const bild=(b,h,z)=>{const c=document.createElement('canvas');c.width=b;c.height=h;z(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 const flach=(farbe,o={})=>new T.MeshBasicMaterial({color:farbe,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-6,fog:false,...o});
 function bauen(){
  if(gebaut)return;gebaut=true;api.scene.add(g);
  const scheibe=new T.CircleGeometry(1,40);scheibe.rotateX(-PI/2);const rand=new T.RingGeometry(.94,1,48);rand.rotateX(-PI/2);
  const WA=api.warnung;for(let i=0;i<12;i++){const k=new T.Group();if(!WA)k.add(new T.Mesh(scheibe,flach(KNOCHEN)),new T.Mesh(scheibe,flach(KNOCHEN)),new T.Mesh(rand,flach(ROT)));P.kreise.push(k);}
  const streif=new T.PlaneGeometry(1,1);streif.rotateX(-PI/2);streif.translate(0,0,.5);const kante=new T.BufferGeometry();{const p=[],ix=[];for(const s of [-1,1]){const n=p.length/3;p.push(s*.5,0,0,s*.44,0,0,s*.5,0,1,s*.44,0,1);ix.push(n,n+2,n+1,n+1,n+2,n+3);}kante.setAttribute('position',new T.Float32BufferAttribute(p,3));kante.setIndex(ix);}
  for(let i=0;i<12;i++){const k=new T.Group();if(!WA)k.add(new T.Mesh(streif,flach(KNOCHEN)),new T.Mesh(streif,flach(KNOCHEN)),new T.Mesh(kante,flach(ROT)));P.bahnen.push(k);}
  P.spur=new T.Mesh(streif,flach(0xc40d0d,{map:bild(64,256,(q,b,h)=>{for(let i=0;i<7;i++){const y=h*(i+.5)/7,x=b*(i%2?.66:.34);q.fillStyle='#fff';q.beginPath();q.ellipse(x,y,b*.13,h*.042,i%2?.2:-.2,0,7);q.fill();q.beginPath();q.ellipse(x,y+h*.045,b*.085,h*.018,0,0,7);q.fill();}})}));
  // Wurzeln, die aus dem Boden brechen
  {const p=[],ix=[];let s=7;const r=()=>(s=(s*16807)%2147483647)/2147483647;for(let k=0;k<8;k++){const w=k/8*6.283+r()*.5,d=.15+r()*.75,hh=1.1+r()*1.1,n=p.length/3,x=cos(w)*d,z=sin(w)*d,R=.10+.06*r(),nx=(r()-.5)*.8-cos(w)*.35,nz=(r()-.5)*.8-sin(w)*.35;for(const [y,f] of [[-.2,1],[hh*.45,.7],[hh*.8,.36]])for(let j=0;j<5;j++){const a=j/5*6.283,b=y/hh;p.push(x+nx*b*b+cos(a)*R*f,y,z+nz*b*b+sin(a)*R*f);}p.push(x+nx,hh,z+nz);for(let i=0;i<2;i++)for(let j=0;j<5;j++){const a=n+i*5+j,b=n+i*5+(j+1)%5;ix.push(a,a+5,b,b,a+5,b+5);}for(let j=0;j<5;j++)ix.push(n+10+j,n+15,n+10+(j+1)%5);}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setIndex(ix);q.computeVertexNormals();const m=new T.MeshStandardMaterial({color:0x1b1418,roughness:.9,emissive:0x7a0d0d,emissiveIntensity:.55,name:'Wurzelspieß'});for(let i=0;i<8;i++){const o=new T.Mesh(q,m);o.castShadow=true;P.wurzeln.push(o);}}
  // Geworfenes und liegendes Netz (V. 0.9.74): ungleiche Speichen, durchhängende und gerissene Fangfäden, verklebte Stellen, lose Enden
  const gespinst=saat=>bild(384,384,(q,n)=>{let z=saat;const r=()=>(z=(z*16807)%2147483647)/2147483647,ton=(h,a)=>{const v=h*255|0;return 'rgba('+v+','+(v*.95|0)+','+(v*.93|0)+','+a+')';};q.translate(n/2,n/2);q.lineCap='round';
   const S=15,w=[],l=[],kr=[];for(let i=0;i<S;i++){w.push((i+(r()-.5)*.75)/S*6.283);l.push(n*(.33+.15*r()));kr.push((r()-.5)*.35);}const punkt=(i,u)=>{const k=(i+S)%S,a=w[k]+kr[k]*u*u,d=l[k]*u;return [cos(a)*d,sin(a)*d*.94];};
   for(let i=0;i<13;i++){const p=punkt(r()*S|0,.10+.6*r()),d=n*(.05+.09*r()),v=q.createRadialGradient(p[0],p[1],0,p[0],p[1],d);v.addColorStop(0,ton(.70,.62));v.addColorStop(1,ton(.55,0));q.fillStyle=v;q.beginPath();q.arc(p[0],p[1],d,0,7);q.fill();}
   for(let i=0;i<S;i++)for(let k=0;k<(i%3?1:2);k++){q.strokeStyle=ton(.62+.35*r(),.85);let p=punkt(i,.02);for(let j=1;j<=9;j++){const u=j/9,m=punkt(i,u);m[0]+=(r()-.5)*4+k*3;m[1]+=(r()-.5)*4;q.lineWidth=(7.5-4.6*u)*(k?.45:1);q.beginPath();q.moveTo(...p);q.lineTo(...m);q.stroke();p=m;}}
   const ver=w.map(()=>r()*.05);for(let k=0;k<13;k++){const u=.07+k*.071;for(let i=0;i<S;i++){if(r()<.10+.32*u)continue;const a=punkt(i,u+ver[i]+(r()-.5)*.03),b=punkt(i+1,u+ver[(i+1)%S]+(r()-.5)*.03),sag=.80-.10*r();q.strokeStyle=ton(.50+.42*r(),.45+.4*r());q.lineWidth=1.8+r()*2.6;q.beginPath();q.moveTo(...a);q.quadraticCurveTo((a[0]+b[0])/2*sag,(a[1]+b[1])/2*sag,...b);q.stroke();if(r()<.16){q.fillStyle=ton(.85,.8);q.beginPath();q.ellipse(a[0],a[1],2.4+r()*3,2+r()*2,r()*6,0,7);q.fill();}}}
   for(let i=0;i<34;i++){const p=punkt(r()*S|0,.25+.75*r()),a=r()*6.283,d=n*(.04+.09*r());q.strokeStyle=ton(.45+.4*r(),.5);q.lineWidth=1.4+r()*1.6;q.beginPath();q.moveTo(...p);q.quadraticCurveTo(p[0]+cos(a)*d*.6+(r()-.5)*16,p[1]+sin(a)*d*.6+(r()-.5)*16,p[0]+cos(a)*d,p[1]+sin(a)*d);q.stroke();}
   for(let i=0;i<26;i++){const a=r()*6.283,d=n*.05*r();q.strokeStyle=ton(.55+.4*r(),.6);q.lineWidth=2+r()*2.4;q.beginPath();q.moveTo(cos(a)*d,sin(a)*d);q.quadraticCurveTo((r()-.5)*26,(r()-.5)*26,cos(a+2)*d*1.4,sin(a+2.3)*d*1.4);q.stroke();}}),netzStoff=b=>new T.SpriteMaterial({map:b,color:0xcfc4c0,transparent:true,opacity:.92,depthWrite:false}),knaeuel=netzStoff(gespinst(4711)),knaeuel2=netzStoff(gespinst(90210));
  for(let i=0;i<8;i++){const o=new T.Sprite(i%2?knaeuel:knaeuel2);o.userData.links=i%2;o.scale.setScalar(1.25);P.netze.push(o);}
  // Liegende Netze, Würfe im Bogen und das Netz am Rand des Nests
  for(let i=0;i<10;i++){const o=new T.Mesh(scheibe,flach(0xcfc4c0,{map:(i%2?knaeuel:knaeuel2).map}));P.felder.push(o);const w=new T.Sprite(i%2?knaeuel:knaeuel2);P.wuerfe.push(w);}
  {const rg=new T.RingGeometry(9.3,14.6,72,3);rg.rotateX(-PI/2);const m=bild(256,256,(q,n)=>{q.strokeStyle='#fff';q.shadowColor='#fff';q.shadowBlur=3;for(let i=0;i<9;i++){q.lineWidth=1+i%3;const x=n*i/8;q.beginPath();q.moveTo(x,0);q.quadraticCurveTo(x+(i%2?16:-16),n/2,x,n);q.stroke();}for(let k=0;k<7;k++){q.lineWidth=1.3;q.beginPath();for(let i=0;i<=8;i++){const x=n*i/8,y=n*k/7;i?q.quadraticCurveTo(x-n/16,y+15,x,y):q.moveTo(x,y);}q.stroke();}});m.wrapS=m.wrapT=T.RepeatWrapping;const u=rg.attributes.uv,p=rg.attributes.position;for(let i=0;i<p.count;i++)u.setXY(i,atan2(p.getZ(i),p.getX(i))/(2*PI)*18,(hypot(p.getX(i),p.getZ(i))-9.3)/2.65);/* Naht */for(let i=0;i<p.count;i++)if(i%73===72)u.setX(i,u.getX(i-72)+(u.getX(i-71)>u.getX(i-72)?18:-18));P.rand=new T.Mesh(rg,flach(0xe9e2e2,{map:m}));}
  P.fessel=new T.Mesh(scheibe,flach(0xcfc4c0,{map:knaeuel.map}));
  // Seelenhunde: ein Körper aus Nebel, gerechnet aus Kugeln
  {const teile=[[0,.62,0,.30,.30,.66],[0,.70,.52,.24,.27,.30],[0,.92,.82,.17,.19,.24],[0,.88,1.08,.09,.09,.20],[.09,1.12,.76,.035,.13,.05],[-.09,1.12,.76,.035,.13,.05],[0,.78,-.80,.05,.05,.34]];const geo=[];const kugel=(x,y,z,a,b,c,bein=0)=>{const q=new T.SphereGeometry(1,10,7);q.scale(a,b,c);q.translate(x,y,z);const n=q.attributes.position.count;q.setAttribute('bein',new T.Float32BufferAttribute(new Float32Array(n).fill(bein),1));geo.push(q);};for(const t of teile)kugel(...t);[[.15,.5,1],[-.15,.5,2],[.15,-.5,2.6],[-.15,-.5,1.6]].forEach(([x,z,b])=>kugel(x,.30,z,.055,.34,.075,b));
   const p=[],n=[],b=[],ix=[];for(const q of geo){const o=p.length/3;p.push(...q.attributes.position.array);n.push(...q.attributes.normal.array);b.push(...q.attributes.bein.array);for(const i of q.index.array)ix.push(o+i);q.dispose();}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('bein',new T.Float32BufferAttribute(b,1));q.setIndex(ix);
   for(let i=0;i<4;i++)P.hunde.push(new T.Mesh(q,new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:1}},vertexShader:'attribute float bein;uniform float t;varying float f;varying vec3 o;void main(){vec3 p=position;float s=sin(t*15.+bein*1.7);p.z+=step(.1,bein)*s*(.65-p.y)*1.1;p.y+=.07*sin(t*15.+p.z*2.);o=p;vec4 m=modelViewMatrix*vec4(p,1.);f=1.-abs(dot(normalize(normalMatrix*normal),normalize(-m.xyz)));gl_Position=projectionMatrix*m;}',
    fragmentShader:'uniform float t,k;varying float f;varying vec3 o;void main(){float n=.6+.4*sin(o.z*9.-t*11.)*sin(o.y*13.+t*5.);float auge=smoothstep(.075,.03,length(vec2(abs(o.x)-.10,o.y-.96)))*step(.9,o.z);gl_FragColor=vec4((vec3(.95,.62,.64)*(.16+f*f*.9)*n+vec3(1.,.12,.06)*auge*3.)*k,1.);}'})));}
  const glutB=bild(64,256,(q,b,h)=>{const v=q.createLinearGradient(0,0,b,0);v.addColorStop(0,'rgba(255,40,10,0)');v.addColorStop(.35,'rgba(255,70,20,.8)');v.addColorStop(.5,'rgba(255,205,140,1)');v.addColorStop(.65,'rgba(255,70,20,.8)');v.addColorStop(1,'rgba(255,40,10,0)');q.fillStyle=v;q.fillRect(0,0,b,h);q.globalCompositeOperation='destination-out';for(let i=0;i<60;i++){q.fillStyle=`rgba(0,0,0,${random()*.6})`;q.beginPath();q.ellipse(random()*b,random()*h,3+random()*8,6+random()*16,0,0,7);q.fill();}});
  for(let i=0;i<4;i++)P.gluten.push(new T.Mesh(streif,flach(0xffffff,{map:glutB,blending:T.AdditiveBlending})));
  const welle=new T.RingGeometry(.86,1,64);welle.rotateX(-PI/2);for(let i=0;i<3;i++){const k=new T.Group();if(!WA)k.add(new T.Mesh(welle,flach(KNOCHEN)),new T.Mesh(rand,flach(ROT)));P.ringe.push(k);}
  const faden=new T.BoxGeometry(.018,1,.018);faden.translate(0,.5,0);for(let i=0;i<8;i++)P.faeden.push(new T.Mesh(faden,new T.MeshBasicMaterial({color:0x8d8689})));
  // Gespannte Seide (seit V. 0.9.74 Stränge mit Schleiern statt Drähten): drei Stränge drehen sich zu einem Seil, daran hängen zerrissene Schleier,
  // einzelne Fäden halten es am Boden. art 0: Band, das sich zur Kamera dreht, art 1: Schleier. z: 0 bei der Spinne, 1 am Ende
  {const M=26,o=[],r=[],d=[],a=[],x=[];let z=0;const seil=(s,w=0,R=0)=>{const tr=max(0,s-.84)/.16;return [.05*sin(s*9.)+cos(w)*R,.16*sin(s*PI)-tr*tr*.60+sin(w)*R,s];};
   const band=(l,seed,dicke,f=()=>1)=>{l.forEach((p,j)=>{const t=l[min(j+1,l.length-1)],v=l[max(0,j-1)];for(const q of [-1,1]){o.push(...p);r.push(t[0]-v[0],t[1]-v[1],t[2]-v[2]);d.push(q,seed,dicke*f(j/(l.length-1)));a.push(0);}if(j){const k=z+j*2;x.push(k-2,k-1,k,k-1,k+1,k);}});z+=l.length*2;};
   for(let i=0;i<3;i++)band([...Array(M+1)].map((_,j)=>seil(j/M,i*2.094+j/M*17,.055+.03*sin(j*1.7))),i*.31+.1,5.2,u=>1.25-.55*u+.35*sin(u*23+i*2));
   // Haltefäden: vom Seil in den Boden, leicht durchhängend
   for(let i=0;i<13;i++){const s=.07+.86*(i+.35*sin(i*5.3))/13,p=seil(s),w=(i%2?1:-1)*(.34+.30*abs(sin(i*2.7))),e=[p[0]+w,-.60,s+.018*sin(i*3.1)];band([0,.25,.5,.75,1].map(u=>[p[0]+(e[0]-p[0])*u,p[1]+(e[1]-p[1])*u-.10*sin(u*PI),p[2]+(e[2]-p[2])*u]),.5+i*.037,1.15,u=>1+1.6*Math.pow(1-u,4)+2.2*Math.pow(u,6));}
   // Schleier: hängen links und rechts am Seil, unten ausgefranst
   for(const h of [-1,1]){const Q=5;for(let j=0;j<=M;j++)for(let k=0;k<=Q;k++){const s=j/M,q=k/Q,p=seil(s),tief=(.50+.12*sin(s*17.+h*2)+.06*sin(s*41.));o.push(p[0]+h*q*(.62+.22*sin(s*13.+h)),p[1]-tief*Math.pow(q,1.35)*(1-.5*max(0,s-.84)/.16),s);r.push(h,0,0);d.push(q,.2+h*.13,0);a.push(1);if(j&&k){const n=z+j*(Q+1)+k;x.push(n-Q-2,n-Q-1,n-1,n-1,n-Q-1,n);}}z+=(M+1)*(Q+1);}
   const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(o,3));q.setAttribute('richtung',new T.Float32BufferAttribute(r,3));q.setAttribute('daten',new T.Float32BufferAttribute(d,3));q.setAttribute('art',new T.Float32BufferAttribute(a,1));q.setIndex(x);
   for(let i=0;i<12;i++){const m=new T.ShaderMaterial({uniforms:{k:{value:new T.Vector3()}},transparent:true,depthWrite:false,side:T.DoubleSide,name:'Seide',blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,
     vertexShader:`uniform vec3 k;attribute vec3 richtung,daten;attribute float art;varying vec3 v,ort;varying float vA,vB;
      void main(){vec3 p=position;float s=p.z,ab=k.y,mitte=sin(s*3.1416),zit=exp(-k.z*7.)*(1.-ab);p.y-=ab*ab*.55*mitte*(.6+daten.y);p.xy+=vec2(sin(s*29.+k.z*70.),cos(s*21.-k.z*58.))*.055*zit*mitte;
       if(art>.5){p.x+=sin(s*31.-k.z*5.+daten.y*30.)*.07*daten.x;p.y=mix(p.y,-.58,ab*.6*daten.x);}p.z*=min(1.,k.x);
       vec4 w=modelMatrix*vec4(p,1.);vA=art;vB=1.;if(art<.5){vec3 t=normalize(mat3(modelMatrix)*richtung),b=cameraPosition-w.xyz;float weit=length(b),breit=.0075*daten.z,mind=weit*.0011;vB=min(1.,breit/mind);w.xyz+=normalize(cross(t,b))*daten.x*max(breit,mind);}
       v=vec3(daten.x,s,daten.y);ort=w.xyz;gl_Position=projectionMatrix*viewMatrix*w;}`,
     fragmentShader:`uniform vec3 k;varying vec3 v,ort;varying float vA,vB;
      float z2(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}float ra(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(z2(i),z2(i+vec2(1,0)),f.x),mix(z2(i+vec2(0,1)),z2(i+vec2(1,1)),f.x),f.y);}
      float faser(vec2 p,float b){float n=ra(p)*.68+ra(p*2.3+7.)*.32;return smoothstep(b,b*.15,abs(n-.5));}
      void main(){float s=v.y,L=s*13.5,al;vec3 c;vec3 hell=vec3(.37,.335,.325),dunkel=vec3(.070,.055,.060);
       if(vA<.5){float q=v.x,rund=sqrt(max(0.,1.-q*q)),dreh=ra(vec2(L*3.2+q*2.4+v.z*40.,q*2.2+v.z*9.)),fein=ra(vec2(L*7.+q*6.,q*7.+v.z*31.)),rand=1.-smoothstep(.45,1.,abs(q)+(fein-.5)*.9);
        al=rand*(.62+.38*dreh)*vB;c=mix(dunkel,hell,smoothstep(.25,.85,dreh*.55+fein*.35+rund*.25-.10*q))*(.55+.45*rund);
        float tr=smoothstep(.80,.93,ra(vec2(L*5.5+v.z*17.,v.z*50.)))*rund;c+=vec3(.42,.40,.42)*tr*tr;}
       else{float q=v.x;vec2 u=vec2(L,q*1.5);float f1=faser(vec2(u.x*1.3+u.y*1.1,u.y*5.2+u.x*.35),.13),f2=faser(vec2(u.x*.9-u.y*2.1+9.,u.y*4.1-u.x*.45),.11),f3=faser(u*vec2(3.1,1.4)+20.,.08),haut=smoothstep(.42,.72,ra(u*vec2(.85,1.9)+v.z*30.)*.7+ra(u*vec2(2.6,4.7))*.3);
        float loch=smoothstep(.24,.40,ra(u*vec2(1.1,2.1)+v.z*70.)+.22*(1.-q)),saum=1.-smoothstep(.62,1.,q+(ra(vec2(L*2.7,v.z*20.))-.5)*.75+(ra(vec2(L*9.,3.))-.5)*.25);
        float fa=max(f1,max(f2*.8,f3*.45));al=(fa*.80+haut*.42)*loch*saum*(1.-.35*q);c=mix(dunkel*1.6,hell,fa*.75+haut*.25)*(.60+.40*ra(u*1.7));}
       // Reißt: Löcher wachsen entlang der Fasern
       float n=ra(vec2(L*1.9+v.z*13.,v.x*1.7))*.6+ra(vec2(L*6.3,v.x*3.+v.z*7.))*.4;al*=smoothstep(k.y*1.35-.18,k.y*1.35+.04,n+.12);al*=1.-k.y*k.y*.6;al*=smoothstep(1.,.97,s);if(al<.01)discard;gl_FragColor=vec4(c,1.);
       #include <tonemapping_fragment>
       #include <colorspace_fragment>
       gl_FragColor=vec4(gl_FragColor.rgb*al,al);
      }`});const g=new T.Mesh(q,m);g.frustumCulled=false;P.seide.push(g);}}
  const schein=new T.SpriteMaterial({map:api.glanz(),color:0xffd9d6,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending});for(let i=0;i<6;i++){const o=new T.Sprite(schein);o.scale.setScalar(.55);P.lichter.push(o);}
  const gestalt=[0,1].map(v=>new T.SpriteMaterial({map:bild(128,256,(q,b,h)=>{q.filter='blur(3px)';const f=q.createLinearGradient(0,0,0,h);f.addColorStop(0,'rgba(255,255,255,.95)');f.addColorStop(.55,'rgba(255,255,255,.55)');f.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=f;q.beginPath();q.ellipse(b/2,h*.115,b*.095,h*.062,0,0,7);q.fill();q.beginPath();q.moveTo(b*.5,h*.06);q.bezierCurveTo(b*.60,h*.10,b*.60,h*.16,b*.70,h*.20);q.bezierCurveTo(b*.74,h*.22,b*.75,h*.30,b*(v?.80:.72),h*.55);q.lineTo(b*.66,h*.54);q.lineTo(b*.74,h);q.lineTo(b*.26,h);q.lineTo(b*.34,h*.54);q.lineTo(b*(v?.24:.28),h*.55);q.bezierCurveTo(b*.25,h*.30,b*.28,h*.21,b*.30,h*.20);q.bezierCurveTo(b*.40,h*.16,b*.40,h*.10,b*.5,h*.06);q.fill();}),color:0xffc9c4,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending}));
  for(let i=0;i<14;i++){const o=new T.Sprite(gestalt[i%2]);o.center.set(.5,0);o.scale.set(.95,1.95,1);P.umrisse.push(o);}
  P.schatten=new T.Mesh(scheibe,flach(0x000000,{map:bild(128,128,(q,n)=>{const v=q.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);v.addColorStop(0,'#fff');v.addColorStop(.6,'rgba(255,255,255,.8)');v.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=v;q.fillRect(0,0,n,n);})}));
  for(const l of Object.values(P))for(const o of [].concat(l)){o.visible=false;o.renderOrder=o.isSprite?7:4;o.userData.t=-1;o.traverse(m=>{m.userData.ohneSchatten82=true;m.frustumCulled=false;});g.add(o);}
 }
 const frei=l=>l.find(o=>o.userData.t<0);
 const aus=o=>{o.visible=false;const u=o.userData;u.t=-1;if(u.ws){api.warnung.weg(u.ws,u.ws.v>.9);u.ws=null;}if(u.wo){u.wo.ende=true;u.wo=null;}};
 function leer(){if(!gebaut)return;for(const l of Object.values(P))for(const o of [].concat(l))aus(o);jagd.modus=0;kino=null;}
 function probe(an,o){if(!gebaut)bauen();for(const l of Object.values(P))for(const m of [].concat(l)){m.visible=an;if(an)m.position.set(o.x,o.y+.1,o.z);}if(!an)leer();}
 // Kreis am Boden, nach T Sekunden geschieht tat()
 function kreis(x,z,r,T0,tat,wie=['bruch','bein']){const o=frei(P.kreise);if(!o){return null;}Object.assign(o.userData,{t:0,T:T0,tat,r});o.position.set(x,bod(x,z)+.38,z);o.scale.setScalar(r);o.visible=true;o.userData.ws=api.warnung?.neu({an:o,r,wie});return o;}
 function bahn(x,z,w,L,B,T0,tat,wie=['stoss','bein']){const o=frei(P.bahnen);if(!o)return null;Object.assign(o.userData,{t:0,T:T0,tat,w,L});o.position.set(x,bod(x,z)+.39,z);o.rotation.y=w;o.scale.set(B,1,L);o.visible=true;o.userData.ws=api.warnung?.neu({an:o,bahn:true,r:L,breite:B,wie});return o;}
 function ring(x,z,s,r1,v,e,wie=x>=660?['glut','glut']:['dornen','bein']){const o=frei(P.ringe);if(!o)return;Object.assign(o.userData,{t:0,s,r1,v,hat:false,e,w:0});o.position.set(x,bod(x,z)+.42,z);o.visible=true;o.userData.wo=api.warnung?.woge(x,z,{r0:.6,r1,hoch:s?1.05:.75,art:wie[0],farbe:wie[1],kraft:s?1:.7});}
 function netz(von,w,s,v=8.5,weit=13){const o=frei(P.netze);if(!o)return;Object.assign(o.userData,{t:0,w,s,v,weit,von:von.clone()});o.position.set(von.x+sin(w)*.9,von.y+1.1,von.z+cos(w)*.9);o.visible=true;}
 function wurzel(x,z,k=1){const o=frei(P.wurzeln);if(!o)return;o.userData.t=0;o.userData.k=k;o.position.set(x,bod(x,z),z);o.rotation.y=random()*6.28;o.visible=true;api.wirbel?.(x,bod(x,z),z,9,.8);}
 // Wirft Seide im Bogen: Kreis am Boden, dann liegt dort ein Netz, das neun Sekunden lang bremst
 function wurf(von,x,z,T0,s){const o=frei(P.wuerfe);if(!o)return;Object.assign(o.userData,{t:0,T:T0,x,z});(o.userData.von??=new V()).copy(von);o.visible=true;kreis(x,z,1.9,T0,()=>{const n=treffe(x,z,1.9,s);if(n)api.netz(1.4);api.klang2('netz',.4,x,z);api.wirbel?.(x,bod(x,z),z,8,.8);const f=frei(P.felder)||P.felder.reduce((a,b)=>a.userData.t>b.userData.t?a:b);Object.assign(f.userData,{t:0,r:2.1});f.position.set(x,bod(x,z)+.36+random()*.02,z);f.rotation.y=random()*6.28;f.visible=true;},['netz','seide']);}
 function seide(x,z,w,L){const o=frei(P.seide);if(!o)return;Object.assign(o.userData,{t:0});o.position.set(x,bod(x,z)+.62,z);o.rotation.y=w;o.scale.set(1.0,1,L);o.visible=true;}
 // Fadenstern: sechs Bahnen rund um die Webmutter, eine davon auf den Helden. Dann schnellen die Fäden hoch
 function stern(e,z,w,T0,noch){const a=e.g.position.clone(),L=13.5,B=1.35,id=z.runde;api.klang2('mutter_spann',.5,a.x,a.z);
  for(let i=0;i<6;i++){const k=w+i*PI/3;bahn(a.x+sin(k)*1.2,a.z+cos(k)*1.2,k,L,B,T0,()=>{if(e.life<=0||z.z==='taumel'||z.runde!==id)return;seide(a.x+sin(k)*.8,a.z+cos(k)*.8,k,L);
    const q=held(),dx=q.x-a.x,dz=q.z-a.z,l=dx*sin(k)+dz*cos(k),b=abs(dx*cos(k)-dz*sin(k));if(l>0&&l<L+1&&b<B*.5+.22&&api.treffbar()&&!(z.gestochen>uhr)){z.gestochen=uhr+.5;if(api.schaden(A.webmutter.Stern.s,a))api.netz(1.2);}
    for(let j=2;j<12;j+=3)api.wirbel?.(a.x+sin(k)*j,a.y,a.z+cos(k)*j,2,.9);
    if(!i){api.klang2('mutter_faden',.75,a.x,a.z);api.beben(.2);if(noch)stern(e,z,w+PI/6,.95,noch-1);}},['netz','seide']);}}
 function hund(x,z,w,L,s){const o=frei(P.hunde);if(!o)return;Object.assign(o.userData,{t:0,w,L,s,hat:false,x,z});o.rotation.y=w;o.scale.setScalar(1.25);o.visible=true;api.klang2('hund',.42,x,z);}
 function glutbahn(x,z,w,L){const o=frei(P.gluten);if(!o)return;Object.assign(o.userData,{t:0,w,L,x,z,tick:.25});o.position.set(x,bod(x,z)+.40,z);o.rotation.y=w;o.scale.set(1.5,1,L);o.visible=true;}

 // Die Gejagten: 0 fort, 1 stehen im Kreis, 2 halten ihn, 3 steigen auf
 const jagd={modus:0,t:0,mitte:new V(...[LICHTUNG[0],0,LICHTUNG[1]]),k:0};
 const setzeJagd=(m,wo)=>{jagd.modus=m;jagd.t=0;if(wo)jagd.mitte.copy(wo);};
 let kino=null;

 function weltTick(dt){
  if(!gebaut)return;uhr+=dt;const q=held();g.visible=q.x>380;if(!g.visible)return;
  {const v=api.vernetzt();P.fessel.visible=v>0&&q.x<660;if(v>0){P.fessel.position.set(q.x,q.y+.09,q.z);P.fessel.scale.setScalar(1.15);P.fessel.material.opacity=min(.85,v*1.5);}}
  for(const o of P.kreise){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=min(1,u.t/u.T);if(u.ws)u.ws.v=v;else if(o.children.length){o.children[1].scale.setScalar(.1+.9*v);o.children[0].material.opacity=.26;o.children[1].material.opacity=.22+.36*v;o.children[2].material.opacity=.55+.45*v;}if(v>=1){const f=u.tat;aus(o);f?.(o.position.x,o.position.z);}}
  for(const o of P.bahnen){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=min(1,u.t/u.T);if(u.ws)u.ws.v=v;else if(o.children.length){o.children[1].scale.z=.02+.98*v;o.children[0].material.opacity=.22;o.children[1].material.opacity=.20+.34*v;o.children[2].material.opacity=.5+.5*v;}if(v>=1){const f=u.tat;aus(o);f?.();}}
  for(const o of P.ringe){const u=o.userData;if(u.t<0)continue;u.t+=dt;const r=.6+u.t*u.v,v=r/u.r1;o.scale.setScalar(r);if(u.wo){u.wo.r=min(r,u.r1);if(v>=1){u.wo.ende=true;u.wo=null;}}else if(o.children.length){o.children[0].material.opacity=.7*(1-v*v);o.children[1].material.opacity=1-v*v;}const d=hypot(q.x-o.position.x,q.z-o.position.z);
   if((u.w-=dt)<=0){u.w=.07;for(let i=0;i<2;i++){const a=random()*6.283;api.wirbel?.(o.position.x+cos(a)*r,o.position.y,o.position.z+sin(a)*r,3,.7);}}
   if(!u.hat&&abs(d-r)<.5&&api.treffbar()&&!(u.e?.life<=0)){u.hat=true;api.schaden(u.s,o.position);}if(v>=1)aus(o);}
  for(const o of P.netze){const u=o.userData;if(u.t<0)continue;u.t+=dt;const s=u.v*dt;o.position.x+=sin(u.w)*s;o.position.z+=cos(u.w)*s;o.position.y+=(bod(o.position.x,o.position.z)+.95-o.position.y)*min(1,dt*3);o.material.rotation=uhr*(o.userData.links?1.7:-1.3);{const m=.9+min(1.05,u.t*2.4),y=.12*sin(uhr*11+u.w*9);o.scale.set(m*(1+y),m*(1-y),1);}
   const nah=hypot(o.position.x-q.x,o.position.z-q.z)<.85;if(nah&&api.treffbar()){if(api.schaden(u.s,u.von)){api.netz(2);api.klang2('netz',.4,q.x,q.z);}aus(o);}else if(u.t*u.v>u.weit||api.versperrt(o.position.x,o.position.z)&&!nah){api.funken(o.position.clone().setY(o.position.y-.8),0xbdb4b6,6);aus(o);}}
  for(const o of P.wuerfe){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=u.t/u.T;if(v>=1){aus(o);continue;}o.position.set(u.von.x+(u.x-u.von.x)*v,u.von.y+(bod(u.x,u.z)+.4-u.von.y)*v+4.4*v*(1-v)*2,u.von.z+(u.z-u.von.z)*v);o.scale.setScalar(.9+.9*v);}
  for(const o of P.felder){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=min(1,u.t*7)*(1-glatt((u.t-8)/1.2));if(u.t>9.2){aus(o);continue;}o.scale.setScalar(u.r*(.6+.4*min(1,u.t*7)));o.material.opacity=.85*v;if(v>.4&&hypot(o.position.x-q.x,o.position.z-q.z)<u.r*.86&&api.treffbar())api.netz(.3);}
  for(const o of P.wurzeln){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=u.t<.12?u.t/.12:u.t<.95?1:1-(u.t-.95)/.45;if(v<=0){aus(o);continue;}o.scale.set(u.k,u.k*max(.01,v),u.k);}
  for(const o of P.hunde){const u=o.userData;if(u.t<0)continue;u.t+=dt;const l=u.t*12.5,x=u.x+sin(u.w)*l,z=u.z+cos(u.w)*l;o.position.set(x,bod(x,z),z);o.material.uniforms.t.value=uhr;o.material.uniforms.k.value=min(1,u.t*5)*min(1,(u.L-l)/2.5);if(random()<dt*26)api.wirbel?.(x,bod(x,z),z,2,.6);
   if(!u.hat&&hypot(x-q.x,z-q.z)<1.0&&api.treffbar()){u.hat=true;api.schaden(u.s,o.position);}if(l>=u.L)aus(o);}
  for(const o of P.gluten){const u=o.userData;if(u.t<0)continue;u.t+=dt;o.material.opacity=min(1,u.t*5)*(1-glatt((u.t-2.6)/.8))*(.8+.2*sin(uhr*17));if(u.t>3.4){aus(o);continue;}const dx=q.x-u.x,dz=q.z-u.z,l=dx*sin(u.w)+dz*cos(u.w),b=abs(dx*cos(u.w)-dz*sin(u.w));if((u.tick-=dt)<=0&&u.t<2.8&&l>0&&l<u.L&&b<.55&&api.treffbar()){u.tick=.6;api.schaden(12,o.position);}}
  for(const o of P.seide){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=max(0,u.t-.42)/.95;o.material.uniforms.k.value.set(min(1,u.t/.07),min(1,v),u.t);if(v>=1)aus(o);}
  {const j=jagd,ziel=[0,.75,1,1,1][j.modus];j.t+=dt;j.k+=(ziel-j.k)*min(1,dt*(j.modus===3?3:1.6));const an=j.k>.02;if(an||P.umrisse[0].visible){P.umrisse[0].material.opacity=P.umrisse[1].material.opacity=j.k*(j.modus>1?.34:.5)*(1+.18*sin(uhr*1.7))*(j.modus>2?max(0,1-max(0,j.t-6)/3):1);
    P.umrisse.forEach((o,i)=>{o.visible=an;const w=i/14*6.283+.2*sin(i*7.1),R=j.modus===4?.8+1.5*abs(sin(i*2.3)):j.modus===2?1.55+.25*sin(i*3.7):j.modus===3?2.4+.5*sin(i*5):9.6+1.5*sin(i*4.3),x=j.mitte.x+cos(w)*R*1.05,z=j.mitte.z+sin(w)*R,steig=j.modus===4?1.9+max(0,j.t-.3-i*.26):j.modus===3?max(0,j.t-3-i*.22):0;if(j.modus===4&&j.t<.3+i*.26)o.visible=false;const f=min(1,dt*(j.modus===2?4:2));if(j.k<.06&&j.modus){o.position.x=x;o.position.z=z;}o.position.x+=(x-o.position.x)*f;o.position.z+=(z-o.position.z)*f;o.position.y=bod(o.position.x,o.position.z)-.1+.06*sin(uhr*1.3+i)+steig*steig*.5;});}}
  if(kino)kinoTick(dt);
 }
 // Ablauf nach dem Tod des Jägermeisters und beim Auftritt: Sätze zur rechten Zeit
 function kinoTick(dt){const k=kino;k.t+=dt;while(k.l.length&&k.t>=k.l[0][0])k.l.shift()[1]();if(!k.l.length)kino=null;}
 const ablauf=l=>{kino={t:0,l};};

 // ---------- Aufmerken ----------
 function bemerkt(e,z,d,aggro){
  const o=e.o82||{},q=held(),a=e.g.position,art=e.art82;if(api.amFeuer())return false;
  if(o.ruf)return !!z.gerufen;
  if(art==='webmutter')return hypot(q.x-KESSEL[0],q.z-KESSEL[1])<7.2;
  if(art==='grossespinne')return hypot(q.x-NEST[0],q.z-NEST[1])<8.6;
  if(art==='jaegermeister')return hypot(q.x-LICHTUNG[0],q.z-LICHTUNG[1])<8.2;
  if(art==='spinnenbrut')return d<(o.hoch?5.6:8);
  if(art==='wurzeltraeger')return aggro&&(d<2.5||d<5.4&&(q.x>a.x+.6||z.wach>0&&z.wach<uhr));
  if(art==='seele')return d<(saren()?5.4:4.6);
  return aggro&&d<({jaegerin:9.6,dornhirsch:11}[art]||8);
 }
 function wecken(e,z){
  const art=e.art82,a=e.g.position,q=held();z.gier=4;
  const gr=e.o82?.gr;if(gr&&!e.o82.ruf)for(const o of api.gegner())if(o!==e&&o.o82?.gr===gr&&o.life>0&&still(o))zu(o).warte=.15+random()*.7;
  if(art==='spinnenbrut'&&(e.o82.hoch||e.o82.ruf)){setze(z,'fall','Lauer');const w=random()*6.28,r=1.5+random()*1.4;let x=q.x+cos(w)*r,zz=q.z+sin(w)*r;if(e.o82.hoch&&hypot(q.x-e.x,q.z-e.z)>3.4){x=e.x+(q.x-e.x)*.35;zz=e.z+(q.z-e.z)*.35;}for(let i=0;i<8&&api.versperrt(x,zz);i++){x+=(e.x-x)*.25;zz+=(e.z-zz)*.25;}z.ziel=[x,zz];z.von=[a.x,a.z,(e.o82.hoch||6)];kreis(x,zz,1.1,.78,()=>treffe(x,zz,1.1,12),['netz','seide']);klang(e,'ruf',.3);return;}
  if(art==='seele'){lichtAus(z);setze(z,'weg','Lauer');z.dauer=.55;z.erst=true;api.klang2('fluestern',.4,q.x,q.z);return;}
  if(art==='webmutter'||art==='grossespinne'){setze(z,'kino','Lauer');return;}
  if(art==='jaegermeister'){setze(z,'kino','Lauer');return;}
  setze(z,'auftritt','Auftritt');klang(e,'ruf',.42);if(art==='wurzeltraeger'){api.beben(.12);api.wirbel?.(a.x,a.y,a.z,16,1);}
 }
 const lichtAus=z=>{if(z.licht){aus(z.licht);z.licht=null;}if(z.faden){aus(z.faden);z.faden=null;}};
 function ruhe(e){const z=e.n82;if(!z)return;lichtAus(z);if(e.art82==='jaegermeister'){setzeJagd(0);api.kampf?.('jaegermeister',false);}if(e.art82==='grossespinne'){nestWeg(z);aus(P.rand);}if(e.art82==='webmutter'||e.art82==='grossespinne'){api.kampf?.(e.art82,false);if(P.schatten)aus(P.schatten);if(e.life>0)for(const o of e.art82==='webmutter'?JUNGE():NBRUT()){if(o.life<=0)api.beleben(o);else if(o.n82)H.abbruch(o),o.n82.gerufen=false,setze(o.n82,'lauer','Lauer');}}if(P.spur&&z.spur)aus(P.spur);e.g.visible=false;}

 // ---------- Eigene Zustände. Gibt undefined zurück, wenn die gemeinsame Maschine weitermachen soll ----------
 const JUNGE=()=>api.gegner().filter(o=>o.o82?.gr==='mutter');
 // Niemand steht im Helden: große Körper weichen zurück und schieben ihn notfalls fort
 const LEIB={spinnenbrut:.8,jaegerin:1.55,seele:.85,wurzeltraeger:1.35,dornhirsch:1.35,webmutter:2.0,jaegermeister:1.35,grossespinne:2.6},STEHT=new Set(['gang','angriff','taumel','treffer','halt']);
 // Der nächste freie Platz im Abstand r um den Helden, möglichst in Richtung w
 // Freie Bahn vom Helden weg: der Hirsch steht sonst zwischen Baum und Held fest
 function ausweg(a){const q=held();let best=null,bw=1;for(let i=0;i<16;i++){const w=i*PI/8,vx=sin(w),vz=cos(w);let l=0;for(let k=.4;k<=6.4;k+=.5){if(api.versperrt(a.x+vx*k,a.z+vz*k)||k<1.6&&hypot(a.x+vx*k-q.x,a.z+vz*k-q.z)<min(1.2,hypot(a.x-q.x,a.z-q.z))-.05)break;l=k;}const d=hypot(a.x+vx*l-q.x,a.z+vz*l-q.z)+l*.3;if(l>1.5&&d>bw){bw=d;best=[a.x+vx*l,a.z+vz*l];}}return best;}
 function platz(e,w,r){const q=held();for(const o of [0,.45,-.45,.9,-.9,1.4,-1.4,2,-2,2.7,-2.7]){const x=q.x+sin(w+o)*r,z=q.z+cos(w+o)*r;if(api.wegFrei(e,x,z))return [x,z];}return null;}
 function vor(e,z,dt,busy,aggro,d){
  const art=e.art82,a=e.g.position,q=held();if(!gebaut)bauen();
  if(d<LEIB[art]&&STEHT.has(z.z)&&!(z.fort>0&&d>.6)&&!(z.name==='Satz'&&z.z==='angriff')&&!z.luft){const w=d>.05?atan2(a.x-q.x,a.z-q.z):e.g.rotation.y+PI,s=min(LEIB[art]-d,dt*2.4);if(!schritt(e,a.x+sin(w)*s,a.z+cos(w)*s)||d<LEIB[art]*.6)api.stoss(d>.05?a:new V(q.x-sin(e.g.rotation.y),0,q.z-cos(e.g.rotation.y)),.1);}
  if(z.z==='lauer'){
   if(e.o82?.ruf&&!z.gerufen){e.g.visible=false;return busy;}
   // Die Große Spinne steht von Anfang an da und sieht aus wie ein toter Baum
   if(art==='grossespinne'){e.g.visible=hypot(q.x-NEST[0],q.z-NEST[1])<34;return undefined;}
   if(BOSSE.includes(art)&&!z.gier)e.g.visible=false;
   if(art==='spinnenbrut'&&e.o82.hoch){const h=e.o82.hoch+.12*sin(uhr*.9+e.i);a.y=bod(e.x,e.z)+h;e.g.rotation.x=0;if(!z.faden){z.faden=frei(P.faeden);if(z.faden)z.faden.userData.t=0;}if(z.faden){z.faden.visible=true;z.faden.position.set(a.x,a.y+.3,a.z);z.faden.scale.y=6;}}
   // Sieht aus wie ein Seelenlicht. Wer nicht hinsieht, dem kommt es näher
   if(art==='seele'){e.g.visible=false;if(!z.licht){z.licht=frei(P.lichter);if(z.licht)z.licht.userData.t=0;}const blick=api.held().rotation.y,sieht=d<.1?1:((a.x-q.x)*sin(blick)+(a.z-q.z)*cos(blick))/d;if(d<13&&sieht<.35&&!api.amFeuer()&&hypot(a.x-e.x,a.z-e.z)<7)lauf(e,q.x,q.z,1.15,dt);if(z.licht){z.licht.visible=true;z.licht.position.set(a.x+.25*sin(uhr*.5+e.i),bod(a.x,a.z)+1.25+.18*sin(uhr*.8+e.i),a.z);}}
   return undefined;}
  if(z.faden&&z.z!=='fall')lichtAus(z);
  if(z.z==='fall'){const v=min(1,z.t/.78),f=v*v;a.x=z.von[0]+(z.ziel[0]-z.von[0])*v;a.z=z.von[1]+(z.ziel[1]-z.von[1])*v;a.y=bod(a.x,a.z)+z.von[2]*(1-f);if(v>=1){api.aufBoden(e.g);lichtAus(z);api.welle(a,0xb7a9a8,1.1);api.wirbel?.(a.x,a.y,a.z,8,.7);klang(e,'hieb',.25,1.3);z.kalt=.5+random();z.hx=a.x;z.hz=a.z;setze(z,'gang','Idle');}return busy;}
  if(z.z==='weg'){ // Verlorene Seele: fort, dann im Rücken des Helden
   e.g.visible=false;if(z.t>=z.dauer){const w=api.held().rotation.y+PI+(random()-.5)*.7;let x=0,zz=0,ok=false;for(const r of [2.3,1.8,1.4,2.8])for(const o of [0,.6,-.6,1.2,-1.2]){x=q.x+sin(w+o)*r;zz=q.z+cos(w+o)*r;if(!api.versperrt(x,zz)){ok=true;break;}if(ok)break;}if(!ok){x=e.x;zz=e.z;}
     a.set(x,bod(x,zz),zz);e.g.rotation.y=atan2(q.x-x,q.z-zz);e.g.visible=true;setze(z,'auftritt','Auftritt',1);z.eil=z.erst?1:1.5;z.erst=false;klang(e,'ruf',.42);api.wirbel?.(x,a.y,zz,14,.9);api.welle(a,0xe3c3c3,1.3);}
   return busy;}
  if(z.z==='auftritt'&&art==='seele'&&z.t>=dauer(e,'Auftritt')-.05)z.eil=1;
  if(z.z==='sturm'){return sturm(e,z,dt,busy,d);}
  if(art==='webmutter')return mutter(e,z,dt,busy,d);
  if(art==='jaegermeister')return jaeger(e,z,dt,busy,d);
  if(art==='grossespinne')return nest(e,z,dt,busy,d);
  return undefined;
 }
 // Dornhirsch: scharrt, senkt den Kopf, stürmt geradeaus. Bäume halten ihn auf, und zwar unsanft
 const WEIT=13.5;
 function sturm(e,z,dt,busy,d){
  const a=e.g.position,q=held();
  if(!z.los){if(z.t<.72){api.dreh(e.g,q.x,q.z,dt*.9);z.winkel=e.g.rotation.y;if(z.bahn)z.bahn.rotation.y=z.winkel;}e.wind=true;e.strike760={hint:'Sturm · zur Seite! Ein Baum hält ihn auf'};if(z.t>=1.15){z.los=true;z.weg=0;z.hat=false;setze(z,'sturm','Sturm');z.los=true;klang(e,'hieb',.45);}return true;}
  let s=10.5*dt;e.wind=!z.hat;e.strike760={hint:'Sturm · zur Seite!'};while(s>0){const w=min(.2,s);s-=w;const nx=a.x+sin(z.winkel)*w,nz=a.z+cos(z.winkel)*w;if(!api.versperrt(nx,nz)){a.x=nx;a.z=nz;}else{api.aufBoden(e.g);api.beben(.22);api.funken(a.clone(),0x5a4a48,16);api.wirbel?.(a.x+sin(z.winkel),a.y,a.z+cos(z.winkel),20,1.2);klang(e,'weh',.5);z.los=false;z.kalt=1.4;setze(z,'taumel','Taumel');return true;}z.weg+=w;
   if(!z.hat&&hypot(a.x-q.x,a.z-q.z)<1.25&&api.treffbar()){z.hat=true;if(api.schaden(44,a))api.stoss(a,1.8);}}
  api.aufBoden(e.g);if(random()<dt*30)api.wirbel?.(a.x,a.y,a.z,3,.8);if(z.weg>=WEIT){z.los=false;z.kalt=1.5+random();setze(z,'gang','Idle');}return true;
 }

 // ---------- Die Webmutter ----------
 function mutter(e,z,dt,busy,d){
  const a=e.g.position,q=held(),zwei=!!z.zwei;
  if(z.z==='kino'){z.fest=true;if(z.k<2)geh(z,'Haengt',1);
   if(!z.k){z.k=1;api.kokons?.('zittern');api.stille?.();api.blick?.(new V(KESSEL[0],1.6,KESSEL[1]-6),5.4,.55);klang(e,'weh',.4,.7);a.set(KESSEL[0],bod(KESSEL[0],KESSEL[1]-4)+9,KESSEL[1]-4);}
   e.g.visible=z.t>2.2;const v=glatt((z.t-2.2)/1.25);if(z.t>2.2&&z.t<3.5)a.y=bod(a.x,a.z)+9*(1-v*v);
   if(!z.faden&&z.t>2.2){z.faden=frei(P.faeden);if(z.faden)z.faden.userData.t=0;}if(z.faden){z.faden.visible=z.t<3.5;z.faden.position.set(a.x,a.y+1.4,a.z);z.faden.scale.y=9;}
   if(z.k<2&&z.t>=3.45){z.k=2;geh(z,'Auftritt',1);api.klang2('mutter_sturz',.7,a.x,a.z);api.aufBoden(e.g);api.beben(.42);api.einschlag?.(a.x,a.y,a.z,4.2);api.wirbel?.(a.x,a.y,a.z,22,1.6);klang(e,'ruf',.75);api.titel?.('DIE RIESENSPINNE','Sie lässt niemanden gehen');api.kampf?.('webmutter',true);}
   if(z.t>5.8){lichtAus(z);z.fest=false;z.kalt=.3;z.hx=KESSEL[0];z.hz=KESSEL[1]-1;z.jungen=0;setze(z,'gang','Idle');}return true;}
  // Zweite Phase: bricht ein, bäumt sich auf, der Hinterleib glüht, Kokons beben
  if(z.z==='phase'){z.fest=true;a.y=bod(a.x,a.z);
   if(!z.p1){z.p1=true;klang(e,'weh',.6,.8);api.blick?.(new V(a.x,1.4,a.z),4.8,.5);api.kokons?.('zittern');}
   if(!z.p2&&z.t>1.75){z.p2=true;api.klang2('mutter_wandel',.85,a.x,a.z);}
   if(!z.p3&&z.t>2.25){z.p3=true;api.beben(.35);api.gluehen?.(KESSEL[0],KESSEL[1],13);api.wirbel?.(a.x,a.y,a.z,22,1.8);api.titel?.('DIE FÄDEN REISSEN','Was sie hielt, will fort');}
   if(z.p3&&z.t<4&&random()<dt*14)api.wirbel?.(a.x+(random()-.5)*3,a.y,a.z+(random()-.5)*3,3,1.2);
   if(!z.p4&&z.t>4.15){z.p4=true;api.beben(.45);api.klang2('mutter_sturz',.8,a.x,a.z);api.einschlag?.(a.x,a.y,a.z,4);ring(a.x,a.z,0,10,9,{life:0});}
   if(z.t>=dauer(e,'Phase')-.05){z.fest=false;z.zwei=true;z.eil=1.12;z.kalt=.3;z.sn=z.runde;z.dn=z.runde+3;setze(z,'gang','Idle');}return true;}
  if(z.z==='gang'&&!zwei&&e.life<e.hp*.55){setze(z,'phase','Phase');return true;}
  // Deckensprung: fort, ein Schatten folgt, bleibt stehen, dann fällt sie
  if(z.z==='decke'){z.fest=z.t>.95;const S=P.schatten;
   if(z.t<1.05){e.g.visible=true;if(z.t>.62)a.y=bod(a.x,a.z)+11*((z.t-.62)/.43)**2;if(!z.faden&&z.t>.55){z.faden=frei(P.faeden);if(z.faden)z.faden.userData.t=0;api.klang2('mutter_faden',.5,a.x,a.z);}if(z.faden){z.faden.visible=true;z.faden.position.set(a.x,a.y+1.4,a.z);z.faden.scale.y=11;}}else if(!z.tat){e.g.visible=false;if(!z.zk){z.zk=true;lichtAus(z);z.sx=a.x;z.sz=a.z;api.klang2('netz',.4,a.x,a.z);}}
   if(z.t>1.05&&!z.tat){const f=z.t<2.7?min(1,dt*3.6):0;z.sx+=(q.x-z.sx)*f;z.sz+=(q.z-z.sz)*f;S.visible=true;S.userData.t=0;S.position.set(z.sx,bod(z.sx,z.sz)+.37,z.sz);S.scale.setScalar(1.6+1.5*min(1,(z.t-1.05)/1.6));S.material.opacity=.35+.35*min(1,(z.t-1.05)/1.6);e.wind=true;e.strike760={hint:'Schatten am Boden · weg da, sobald er steht!'};
    if(z.t>=2.7&&!z.mk){z.mk=true;kreis(z.sx,z.sz,3.1,.62,()=>{});}
    if(z.t>=3.1){a.set(z.sx,bod(z.sx,z.sz)+8*(1-glatt((z.t-3.1)/.22)),z.sz);e.g.visible=true;geh(z,'Haengt',1);}
    if(z.t>=3.32){z.tat=1;aus(S);if(api.versperrt(a.x,a.z)){for(let i=0;i<20&&api.versperrt(a.x,a.z);i++){a.x+=(KESSEL[0]-a.x)*.15;a.z+=(KESSEL[1]-a.z)*.15;}}api.aufBoden(e.g);api.beben(.4);api.einschlag?.(a.x,a.y,a.z,3.6);api.wirbel?.(a.x,a.y,a.z,22,1.5);api.klang2('mutter_sturz',.85,a.x,a.z);geh(z,'Auftritt',1);treffe(a.x,a.z,3.1,58,a);z.t0=z.t;if(zwei)ring(a.x,a.z,38,10,7.4,e);}}
   if(z.tat)e.recover541=true;
   if(z.tat){z.fest=false;}if(z.tat&&z.t>z.t0+2.3){z.fest=false;z.zk=z.mk=false;z.tat=0;z.kalt=.5;setze(z,'gang','Idle');}return true;}
  // Ruft ihre Jungen und zieht sich an Fäden hoch, bis sie gefallen sind
  if(z.z==='faden'){const junge=JUNGE().filter(o=>o.life>0&&zu(o).gerufen);z.schutz=true;const h=glatt(z.t/1.2)*2.7*(z.ab?1-glatt((z.t-z.ab)/.6):1);if(!z.faden){z.faden=frei(P.faeden);if(z.faden)z.faden.userData.t=0;}
   const zx=KESSEL[0],zz=KESSEL[1]-5.4;a.x+=(zx-a.x)*min(1,dt*1.5);a.z+=(zz-a.z)*min(1,dt*1.5);a.y=bod(a.x,a.z)+h+.10*sin(uhr*1.4);if(z.faden){z.faden.visible=true;z.faden.position.set(a.x,a.y+1.3,a.z);z.faden.scale.y=8;}api.dreh(e.g,q.x,q.z,dt*.8);if(!z.ab||z.t<z.ab+.45)geh(z,'Haengt',1);else geh(z,'Idle',1);
   if(!z.rief&&z.t>.7){z.rief=true;klang(e,'ruf',.7,1.15);let n=0;for(const o of JUNGE()){if(n>=3)break;let j=o;if(j.life<=0)j=api.beleben?.(j)||j;if(j.life<=0||zu(j).gerufen)continue;zu(j).gerufen=true;n++;}}
   if((z.spuck=(z.spuck??2.4)-dt)<=0&&!z.ab){z.spuck=3.1;const w=atan2(q.x-a.x,q.z-a.z);bahn(a.x+sin(w)*2,a.z+cos(w)*2,w,12,1.3,.85,()=>{if(e.life>0)netz(new V(a.x,bod(a.x,a.z),a.z),w,26,10,14);},['netz','seide']);klang(e,'hieb',.3,1.2);}
   if(!z.ab&&(z.t>3&&!junge.length||z.t>17))z.ab=z.t;if(z.ab&&z.t>z.ab+.7){z.ab=0;z.rief=false;z.spuck=undefined;z.schutz=false;lichtAus(z);api.aufBoden(e.g);api.beben(.2);api.wirbel?.(a.x,a.y,a.z,18,1.2);z.kalt=.5;setze(z,'gang','Idle');}
   return false;}
  if(z.z==='gang'&&zwei&&(z.jungen||0)<(e.life<e.hp*.18?2:e.life<e.hp*.40?1:0)){z.jungen=(z.jungen||0)+1;setze(z,'faden','Idle');return false;}
  return undefined;
 }

 // ---------- Die Große Spinne ----------
 // Vier Angriffe mit eigener Ansage: Beinstoß (Bahn), Sprung mit Bodenwelle (Schatten), Netz (Kreise), Brut rufen (unterbrechbar).
 // Wer nur unter ihr steht, bekommt den ganzen Leib ab (Stampf). Zweite Phase ab halbem Leben: Das Netz schließt den Platz enger,
 // drei Stöße hintereinander, zwei Sprünge hintereinander.
 const NBRUT=()=>api.gegner().filter(o=>o.o82?.gr==='nest'),NX=NEST[0],NZ=NEST[1],PLATZ=[NX+1.5,NZ-4.4];
 const imNest=(o,r)=>{const d=hypot(o.x-NX,o.z-NZ);if(d>r){o.x=NX+(o.x-NX)*r/d;o.z=NZ+(o.z-NZ)*r/d;}return o;};
 const naechstes=(z,k)=>{z.eil=z.zwei?1.12:1;z.kalt=k;setze(z,'gang','Idle');};
 function nestWeg(z){if(z.bahn82){if(z.bahn82.userData.id===z.bid)aus(z.bahn82);z.bahn82=null;}if(z.kreis82){aus(z.kreis82);z.kreis82=null;}if(P.schatten?.visible)aus(P.schatten);z.luft=false;}
 function stoss(e,z,n){ // n: wie viele Stöße noch folgen
  z.seite=-(z.seite||1);z.noch=n;z.eil=(z.zwei?1.12:1)*(z.folge?1.28:1);beginne(e,z,z.seite>0?'StossL':'StossR',!z.folge);z.folge=false;
  const a=e.g.position,w=e.g.rotation.y;z.bahn82=bahn(a.x+sin(w)*2,a.z+cos(w)*2,w,8.9,2.1,daten(e,'StossL').schlag/z.eil,null);if(z.bahn82){z.bid=++zaehl;z.bahn82.userData.id=z.bid;}
  api.klang2('nest_heben',.45,a.x,a.z);}
 let zaehl=0;
 function nest(e,z,dt,busy,d){
  const a=e.g.position,q=held(),zwei=!!z.zwei,X=A.grossespinne;
  if(z.enge>0){ // Das Netz am Rand: wer hineintritt, klebt fest
   z.enge=min(1,z.enge+dt*.55);P.rand.visible=true;P.rand.userData.t=0;P.rand.position.set(NX,bod(NX,NZ)+.40,NZ);P.rand.scale.setScalar(1.35-.35*glatt(z.enge));P.rand.material.opacity=.62*glatt(z.enge);
   const r=hypot(q.x-NX,q.z-NZ);if(z.enge>=1&&r>9.3&&r<14.5&&api.treffbar()){api.netz(.35);if((z.klebt=(z.klebt||0)-dt)<=0){z.klebt=1.5;api.schaden(7,new V(NX,q.y,NZ));api.klang2('netz',.35,q.x,q.z);}}}
  if(z.z==='taumel'||z.z==='treffer')nestWeg(z);
  if(z.z==='kino'){z.fest=true;
   if(!z.k){z.k=1;a.set(PLATZ[0],bod(...PLATZ),PLATZ[1]);api.kokons?.('zittern',3);api.stille?.();api.blick?.(new V(PLATZ[0]-1,2.6,PLATZ[1]+.6),7.4,.72);api.kampf?.('grossespinne',true,true);api.klang2('nest_knarren',.8,a.x,a.z);}
   e.g.visible=true;api.dreh(e.g,q.x,q.z,dt*.16);
   if(z.k<2&&z.t>.9){z.k=2;geh(z,'Auftritt',1);z.a0=z.t;}
   const t=z.k>1?z.t-z.a0:-1;if(z.k<3&&t>2.83){z.k=3;api.beben(.30);api.klang2('nest_tritt',.9,a.x,a.z);const w=e.g.rotation.y;api.einschlag?.(a.x+sin(w+.3)*5.6,a.y,a.z+cos(w+.3)*5.6,2.2);api.wirbel?.(a.x+sin(w+.3)*5.6,a.y,a.z+cos(w+.3)*5.6,18,1.4);}
   if(z.k<4&&t>4.0){z.k=4;api.klang2('nest_schrei',.95,a.x,a.z);api.beben(.34);api.kokons?.('zittern',3);api.titel?.('DIE GROSSE SPINNE','Der Wald hing die ganze Zeit an ihr');api.kampf?.('grossespinne',true);}
   if(z.k<5&&t>5.6){z.k=5;api.beben(.40);api.klang2('nest_tritt',1,a.x,a.z);api.wirbel?.(a.x,a.y,a.z,22,1.8);}
   if(t>6.3){z.fest=false;z.hx=NX;z.hz=NZ-2;z.sprungIn=9;z.netzIn=5;z.brutIn=20;naechstes(z,.2);}return true;}
  if(z.z==='phase'){z.fest=true;a.y=bod(a.x,a.z);nestWegEinmal(z);
   if(!z.p1){z.p1=true;api.klang2('nest_weh',.8,a.x,a.z);api.beben(.2);api.blick?.(new V(a.x,2.4,a.z),5.6,.6);api.kokons?.('zittern',3);}
   if(!z.p2&&z.t>2.5){z.p2=true;api.klang2('nest_schrei',1,a.x,a.z);api.beben(.4);api.gluehen?.(NX,NZ,16);api.titel?.('DAS NETZ REISST','Der Platz wird enger');z.enge=.001;}
   if(z.p2&&z.t<4.6&&random()<dt*16)api.wirbel?.(a.x+(random()-.5)*5,a.y,a.z+(random()-.5)*5,3,1.3);
   if(!z.p3&&z.t>4.75){z.p3=true;api.beben(.5);api.klang2('nest_sturz',.95,a.x,a.z);api.einschlag?.(a.x,a.y,a.z,4.4);ring(a.x,a.z,0,10,9,{life:0});}
   if(z.t>=dauer(e,'Phase')-.05){z.fest=false;z.zwei=true;z.sprungIn=3;z.netzIn=8;z.brutIn=12;z.eil=1.12;naechstes(z,.25);}return true;}
  if(z.z==='gang'||z.z==='angriff'||z.z==='sprung')for(const k of ['sprungIn','netzIn','brutIn'])z[k]=(z[k]??9)-dt;
  if(z.z==='gang'){z.unter=d<4.4?(z.unter||0)+dt:max(0,(z.unter||0)-dt*2);
   if(!zwei&&e.life<e.hp*.5){nestWeg(z);setze(z,'phase','Phase');return true;}}
  // Sprung: duckt sich, fort, der Schatten sucht den Helden, bleibt stehen, dann schlägt sie auf und der Boden wirft eine Welle
  if(z.z==='sprung'){const S=P.schatten,kurz=z.zweiter?.62:1,T1=1.15,T2=T1+1.75*kurz,T3=T2+.72;e.strike760={hint:z.tat?'Durch die Welle ausweichen!':'Schatten am Boden · weg da, sobald er steht!'};
   if(z.t<T1){z.fest=false;geh(z,'Duck',1);if(z.t>.95&&!z.ab){z.ab=true;api.klang2('nest_sprung',.8,a.x,a.z);api.beben(.24);api.wirbel?.(a.x,a.y,a.z,22,1.7);}e.wind=true;}
   else if(!z.tat){z.fest=true;z.luft=true;geh(z,'Flug',1);
    if(z.t<T1+.42)a.y=bod(a.x,a.z)+17*((z.t-T1)/.42);else e.g.visible=z.t>T3-.30;
    if(!z.sucht){z.sucht=true;z.sx=a.x;z.sz=a.z;}const f=z.t<T2?min(1,dt*3.4):0;z.sx+=(q.x-z.sx)*f;z.sz+=(q.z-z.sz)*f;{const o=imNest({x:z.sx,z:z.sz},zwei?6.6:8.4);z.sx=o.x;z.sz=o.z;}
    const v=min(1,(z.t-T1)/(T2-T1));S.visible=true;S.userData.t=0;S.position.set(z.sx,bod(z.sx,z.sz)+.37,z.sz);S.scale.setScalar(2.4+2.6*v);S.material.opacity=.30+.42*v;e.wind=true;
    if(z.t>=T2&&!z.mk){z.mk=true;z.kreis82=kreis(z.sx,z.sz,4.3,T3-T2,()=>{z.kreis82=null;});}
    if(z.t>=T3-.30){a.set(z.sx,bod(z.sx,z.sz)+17*max(0,(T3-z.t)/.30),z.sz);}
    if(z.t>=T3){z.tat=1;z.luft=false;z.fest=false;aus(S);a.set(z.sx,bod(z.sx,z.sz),z.sz);api.aufBoden(e.g);e.g.visible=true;setzeClip(z,'Landung');z.t0=z.t;api.beben(.55);api.einschlag?.(a.x,a.y,a.z,4.6);api.wirbel?.(a.x,a.y,a.z,22,2);api.klang2('nest_sturz',1,a.x,a.z);treffe(a.x,a.z,4.3,X.Sprung.s,a);ring(a.x,a.z,X.Sprung.s2,13,8.2,e);if(zwei&&z.zweiter)setTimeout(()=>{if(e.life>0&&z.zwei)ring(a.x,a.z,X.Sprung.s2,13,8.2,e);},420);}}
   if(z.tat){e.wind=false;e.recover541=true;const l=z.t-z.t0;if(zwei&&!z.zweiter&&l>1.0){sprung(e,z,true);return true;}if(l>1.85){z.zweiter=false;naechstes(z,.35);}}
   return true;}
  if(z.z==='angriff'){const n=z.name,s=daten(e,n).schlag,A0=z.a;e.strike760=z.t<s?{hint:A0.rat}:null;
   if(n==='StossL'||n==='StossR'){
    if(z.t<s*.62){api.dreh(e.g,q.x,q.z,dt*(z.eil>1.2?2.1:1.15));z.winkel=e.g.rotation.y;const b=z.bahn82;if(b&&b.userData.id===z.bid&&b.visible){b.rotation.y=z.winkel;b.position.set(a.x+sin(z.winkel)*2,bod(a.x,a.z)+.39,a.z+cos(z.winkel)*2);}}
    if(z.t<s)e.wind=true;else{e.recover541=true;
     if(!z.tat){z.tat=1;z.bahn82=null;const w=z.winkel,tx=a.x+sin(w)*8.6,tz=a.z+cos(w)*8.6,dx=q.x-a.x,dz=q.z-a.z,l=dx*sin(w)+dz*cos(w),b=abs(dx*cos(w)-dz*sin(w));api.klang2('nest_stoss',.9,tx,tz);api.beben(.26);api.einschlag?.(tx,bod(tx,tz),tz,2.0);api.wirbel?.(tx,bod(tx,tz),tz,18,1.3);if(l>0&&l<10.9&&b<1.27&&api.treffbar()&&api.schaden(A0.s,a))api.stoss(a,1.4);api.pause(.3);}
     if(z.noch>0&&z.t>s+.52){const m=z.noch-1;z.folge=true;stoss(e,z,m);return true;}
     if(z.t>=dauer(e,n)-.05)naechstes(z,zwei?.55:.85);}
    return true;}
   if(n==='Netz'){if(z.t<s*.7)api.dreh(e.g,q.x,q.z,dt*.7);
    if(!z.tat&&z.t>=s){z.tat=1;api.klang2('nest_netz',.8,a.x,a.z);const w=atan2(q.x-a.x,q.z-a.z),m=zwei?5:3,von=new V(a.x+sin(w)*2.6,a.y+1.7,a.z+cos(w)*2.6),h=api.held(),vx=(q.x-(z.qx??q.x))*2.2,vz=(q.z-(z.qz??q.z))*2.2;
     for(let i=0;i<m;i++){const o=i===0?{x:q.x,z:q.z}:i===1?{x:q.x+vx+(random()-.5),z:q.z+vz+(random()-.5)}:{x:q.x+sin(w+(i%2?1.5:-1.5))*(2.9+random()*1.4),z:q.z+cos(w+(i%2?1.5:-1.5))*(2.9+random()*1.4)};imNest(o,11.5);wurf(von,o.x,o.z,.80+i*.13,X.Netz.s);}}
    if(z.t<s)z.qx=q.x,z.qz=q.z;if(z.t>=s)e.recover541=true;if(z.t>=dauer(e,n)-.05){z.netzIn=zwei?9:11;naechstes(z,.35);}return busy;}
   if(n==='Trommel'){if(!z.leben0){z.leben0=e.life;z.schlaege=0;}const i=floor((z.t-.62)/.29);if(z.t>.62&&i<8&&i>=z.schlaege){z.schlaege=i+1;api.klang2('nest_trommel',.55+.05*i,a.x,a.z);api.beben(.07+.012*i);api.kokons?.('zittern',3);}
    e.recover541=true;if(!z.tat&&z.leben0-e.life>e.hp*.028){z.leben0=0;z.brutIn=17;api.klang2('nest_weh',.8,a.x,a.z);z.haltung=0;setze(z,'taumel','Taumel');api.pause(.8);return true;}
    if(!z.tat&&z.t>=s){z.tat=1;z.leben0=0;api.klang2('nest_schrei',.8,a.x,a.z);api.beben(.25);let k=0;for(const o of NBRUT()){if(k>=(zwei?4:3))break;let j=o;if(j.life<=0)j=api.beleben?.(j)||j;if(j.life<=0||zu(j).gerufen)continue;zu(j).gerufen=true;k++;}}
    if(z.t>=dauer(e,n)-.05){z.brutIn=zwei?27:32;naechstes(z,1.0);}return busy;}
   if(n==='Stampf'){if(z.t<s){e.wind=true;if(!z.kreis82&&!z.tat){z.kreis82=kreis(a.x,a.z,4.6,s/(z.eil||1),()=>{z.kreis82=null;});}}
    if(!z.tat&&z.t>=s){z.tat=1;z.unter=0;api.klang2('nest_sturz',.85,a.x,a.z);api.beben(.42);api.einschlag?.(a.x,a.y,a.z,3.8);api.wirbel?.(a.x,a.y,a.z,22,1.6);if(treffe(a.x,a.z,4.6,A0.s,a))api.stoss(a,2.2);}
    if(z.t>=s)e.recover541=true;if(z.t>=dauer(e,n)-.05)naechstes(z,.6);return true;}
  }
  return undefined;
 }
 const setzeClip=(z,c)=>{z.clip=c;z.id++;z.tempo=1;};
 const nestWegEinmal=z=>{if(!z.pw){z.pw=true;nestWeg(z);}};
 function sprung(e,z,zweiter){nestWeg(z);setze(z,'sprung','Duck');z.tat=0;z.ab=z.sucht=z.mk=false;z.zweiter=zweiter;z.runde++;if(!zweiter)api.klang2('nest_heben',.5,e.g.position.x,e.g.position.z);}
 function nestWahl(e,z,d){
  if(z.kalt>0)return null;const lebt=NBRUT().filter(o=>o.life>0&&zu(o).gerufen).length;
  if(z.unter>1.5&&d<4.6)return 'Stampf';
  if(z.brutIn<=0&&lebt<2)return 'Trommel';
  if(z.sprungIn<=0||d>11.5){z.sprungIn=z.zwei?14:15;return 'sprung';}
  if(z.netzIn<=0&&d>3.6)return 'Netz';
  if(d<10.2)return d<2.9&&z.runde%3===2?'Stampf':'stoss';
  return null;}

 // ---------- Der Rote Jägermeister ----------
 const wanderer={position:new V(0,0,-99),visible:false};   // Der Unsichtbare, vor dem sich die Blüten neigen
 function jaeger(e,z,dt,busy,d){
  const a=e.g.position,q=held(),zwei=!!z.zwei;z.ruft=(z.ruft??11)-dt;if(zwei){z.bl-=dt;z.horn-=dt;}
  if(z.z==='kino'){z.fest=true;
   if(!z.k){z.k=1;api.stille?.();api.blick?.(new V(LICHTUNG[0],1.4,LICHTUNG[1]-3.4),6.6,.62);api.kampf?.('jaegermeister',true,true);}
   const v=glatt((z.t-.4)/2.6);wanderer.visible=z.t<3.1;wanderer.position.set(LICHTUNG[0]+10-10*v,0,LICHTUNG[1]-6.5+2*v);if(z.t<3.1){e.g.visible=false;if(random()<dt*16)api.wirbel?.(wanderer.position.x,bod(wanderer.position.x,wanderer.position.z),wanderer.position.z,3,.8);}
   if(z.k<2&&z.t>1.5){z.k=2;api.klang2('horn',.8,LICHTUNG[0],LICHTUNG[1]-4);}
   if(z.k<3&&z.t>3.1){z.k=3;a.set(LICHTUNG[0],bod(LICHTUNG[0],LICHTUNG[1]-4.6),LICHTUNG[1]-4.6);e.g.rotation.y=0;e.g.visible=true;api.wirbel?.(a.x,a.y,a.z,22,1.7);api.wirbel?.(a.x,a.y,a.z,22,1.1);geh(z,'Auftritt',1);z.k0=z.t;}
   if(z.k>=3)e.g.visible=true;
   if(z.k<4&&z.t>5){z.k=4;api.titel?.('DER ROTE JÄGERMEISTER','Einer fehlt noch');api.kampf?.('jaegermeister',true);klang(e,'ruf',.6);}
   if(z.t>7.2){z.fest=false;z.kalt=.25;z.hx=LICHTUNG[0];z.hz=LICHTUNG[1]-2;setze(z,'gang','Idle');}return true;}
  if(z.z==='phase'){z.fest=true;a.y=bod(a.x,a.z);
   if(!z.p1&&z.t>1){z.p1=true;api.gluehen?.(LICHTUNG[0],LICHTUNG[1],15);setzeJagd(1,new V(LICHTUNG[0],0,LICHTUNG[1]));api.klang2('fluestern',.8,a.x,a.z);api.blick?.(new V(a.x,1.2,a.z),4.4,.5);}
   if(!z.p2&&z.t>3.6){z.p2=true;klang(e,'ruf',.75,.9);api.beben(.3);api.wirbel?.(a.x,a.y,a.z,22,1.8);ring(a.x,a.z,0,9,9,{life:0},['seele','seele']);api.titel?.('DIE GEJAGTEN','Sie sehen zu');}
   if(z.t>=dauer(e,'Phase')-.05){z.fest=false;z.zwei=true;z.eil=1.14;z.kalt=.2;z.bl=5;z.horn=16;z.ruft=9;setze(z,'gang','Idle');}return true;}
  if(z.z==='halt'){e.recover541=true;if(z.t<.1)z.eil=api.halt?.()||1;if(z.t>=dauer(e,'Halt')-.05){setzeJagd(1,new V(LICHTUNG[0],0,LICHTUNG[1]));z.kalt=.3;setze(z,'gang','Idle');z.eil=1.14;}return busy;}
  if(z.z==='angriff'&&z.name==='Satz')return satz(e,z,dt);
  if(z.z==='gang'&&!zwei&&e.life<e.hp*.5){if(P.spur)aus(P.spur);z.kette=0;setze(z,'phase','Phase');return true;}
  if(z.z==='gang'){z.weit82=d>6.2?(z.weit82||0)+dt:max(0,(z.weit82||0)-dt*2);if(zwei){z.kalt=max(0,z.kalt-dt*.55);}}
  return undefined;
 }
 function satz(e,z,dt){ // Er folgt der Fährte: Spur unter den Füßen, dann ein einziger Satz
  const a=e.g.position,q=held();e.wind=true;e.strike760={hint:A.jaegermeister.Satz.rat};
  if(z.t<.86){const w=atan2(q.x-a.x,q.z-a.z),l=max(1.5,min(15,hypot(q.x-a.x,q.z-a.z)));z.sx=q.x;z.sz=q.z;api.dreh(e.g,q.x,q.z,dt*1.5);const s=P.spur;s.visible=true;s.userData.t=0;s.position.set(a.x,a.y+.41,a.z);s.rotation.y=w;s.scale.set(1.0,1,l);s.material.opacity=.35+.6*min(1,z.t/.5);z.spur=true;z.von=a.clone();return true;}
  if(!z.los){z.los=true;let x=z.sx,zz=z.sz;const l=hypot(x-a.x,zz-a.z);if(l>1.2){x-=(x-a.x)/l*.9;zz-=(zz-a.z)/l*.9;}for(let i=0;i<14&&api.versperrt(x,zz);i++){x+=(a.x-x)*.15;zz+=(a.z-zz)*.15;}z.ziel=new V(x,bod(x,zz),zz);kreis(z.sx,z.sz,2.3,.5/(z.eil||1),()=>{},['wurzel','bein']);}
  if(z.t<1.36){const v=max(0,min(1,(z.t-.90)/.44));a.lerpVectors(z.von,z.ziel,v);return true;}
  if(!z.tat){z.tat=1;aus(P.spur);z.spur=false;a.copy(z.ziel);api.aufBoden(e.g);klang(e,'hieb',.6,.85);api.beben(.34);api.einschlag?.(z.sx,a.y,z.sz,2.6);api.wirbel?.(z.sx,a.y,z.sz,22,1.4);treffe(z.sx,z.sz,2.3,A.jaegermeister.Satz.s,a);}
  e.wind=false;e.recover541=true;
  if(z.kette>1&&z.t>1.86){z.kette--;beginne(e,z,'Satz');return true;}
  if(z.t>=dauer(e,'Satz')-.05||z.kette===1&&z.t>1.9){if(z.kette===1){z.kette=0;z.horn=34;z.eil=1;setzeJagd(2,a);api.klang2('fluestern',.8,a.x,a.z);setze(z,'halt','Halt');}else{z.kalt=.9;setze(z,'gang','Idle');}}
  return true;
 }

 // ---------- Welcher Angriff? ----------
 function waehle(e,z,d,busy){
  if(e.art82==='grossespinne')return nestWahl(e,z,d);
  const art=e.art82,X=A[art],geht=n=>d<X[n].bis&&d>=(X[n].ab||0);if(z.kalt>0)return null;
  if(art==='jaegermeister'){
   if(z.zwei&&z.horn<=0){z.kette=3;z.horn=99;api.klang2('horn',.8,e.g.position.x,e.g.position.z);return 'Satz';}
   if(z.zwei&&z.bl<=0&&d<7.5){z.bl=15;return 'Bluete';}
   if(z.weit82>(saren()?1.0:1.7)||d>8.5){z.weit82=0;return 'Satz';}
   if(z.ruft<=0){z.ruft=z.zwei?14:17;return 'Ruf';}
   if(geht('Stich')&&(d>3.3||z.runde%4===3))return 'Stich';
   return geht('Attack')?z.runde%3===2?'Doppel':'Attack':null;}
  if(art==='webmutter'){
   const r=z.runde,zwei=z.zwei;if(zwei&&r>=z.sn){z.sn=r+(e.life<e.hp*.25?4:5);return 'Stern';}
   if(r>=(z.dn??=4)){z.dn=r+(zwei?6:5);return 'decke';}
   if(d<3.9)return zwei?['Rund','Attack','Sturz','Attack'][r%4]:['Attack','Sturz','Attack'][r%3];
   if(geht('Biss')&&(d>4.5||r%2))return 'Biss';return geht('Attack')?'Attack':geht('Netz')?'Netz':null;}
  const fern=art==='spinnenbrut'&&api.haltung?.rolle(e)==='fern';if(fern&&z.plan82)return z.plan82.wurf?'Netz':null;
  if(busy)return null;if(fern)return geht('Attack')?'Attack':null;
  if(art==='jaegerin'){const F=saren()?1.5:0;if(!(z.netz>0)&&d>=3.4&&d<X.Netz.bis+F){z.netz=saren()?5:6.5;return 'Netz';}return geht('Attack')?'Attack':geht('Sprung')?'Sprung':null;}
  if(art==='seele')return d<X.Klage.bis&&z.runde%3===2?'Klage':geht('Attack')?'Attack':null;
  if(art==='wurzeltraeger')return geht('Attack')?'Attack':geht('Wurzeln')?'Wurzeln':null;
  if(art==='dornhirsch')return z.fort>0?null:d>3.6&&d<12.5?'sturm':geht('Attack')?'Attack':null;
  return geht('Attack')?'Attack':geht('Sprung')?'Sprung':null;
 }
 const REVIER={spinnenbrut:17,jaegerin:17,seele:15,wurzeltraeger:11,dornhirsch:19,webmutter:40,jaegermeister:40,grossespinne:40},DREH={wurzeltraeger:.38,dornhirsch:.55,jaegerin:.7,webmutter:.62,jaegermeister:.75,grossespinne:.46};
 const gruppen=new Map();
 function gang(e,z,dt,busy,aggro,d,heim){
  const g0=e.g,a=g0.position,q=held(),art=e.art82,W=WALD_ART[art],boss=BOSSE.includes(art),jagd=(z.gier>0||boss)&&heim<REVIER[art]&&!api.amFeuer();
  if(z.netz>0)z.netz-=dt;
  const mitte=art==='webmutter'?KESSEL:art==='grossespinne'?NEST:LICHTUNG;if(boss&&hypot(q.x-mitte[0],q.z-mitte[1])>(art==='jaegermeister'?16:art==='grossespinne'?18:15.2)){z.gier=0;}
  if(!jagd){const l=hypot(z.hx-a.x,z.hz-a.z);if(l>.5){api.dreh(g0,z.hx,z.hz,dt*.7);const s=lauf(e,z.hx,z.hz,W.v*.7,dt);geh(z,s>.1?'Walk':'Idle',s>.1?s/W.vz:1);}else geh(z,'Idle',1);return busy;}
  if(!(z.fort>0))api.dreh(g0,q.x,q.z,dt*(DREH[art]||.95));
  const vorn=d<.45?1:((q.x-a.x)*sin(g0.rotation.y)+(q.z-a.z)*cos(g0.rotation.y))/d;
  if(art==='spinnenbrut')z.plan82=api.haltung?.rolle(e)==='fern'?api.haltung.plan(e,dt,d,false,!busy,aggro&&vorn>.88&&!(z.kalt>0)):null;
  const w=(aggro||boss)&&vorn>.88?waehle(e,z,d,busy):null;
  if(w==='sturm'){setze(z,'sturm','Scharren');z.los=false;z.winkel=g0.rotation.y;z.runde++;klang(e,'ruf',.42);z.bahn=bahn(a.x,a.z,z.winkel,WEIT,1.9,1.15,()=>{},['sturm','bein']);return true;}
  if(w==='sprung'){sprung(e,z,false);return true;}
  if(w==='stoss'){z.folge=false;stoss(e,z,z.zwei?2:0);return true;}
  if(w==='decke'){setze(z,'decke','Hoch');z.tat=0;z.runde++;klang(e,'ruf',.5,1.2);return true;}
  if(w){beginne(e,z,w);if(w==='Stern')stern(e,z,atan2(q.x-a.x,q.z-a.z),daten(e,'Stern').schlag/(z.eil||1),e.life<e.hp*.25?2:1);
   if(art==='webmutter'&&w==='Netz')for(const o of [-.42,0,.42])bahn(a.x,a.z,atan2(q.x-a.x,q.z-a.z)+o,14,1.5,1.1,null,['netz','seide'])&&(z.nw=atan2(q.x-a.x,q.z-a.z));
   return !z.a.fern||busy;}
  let x=q.x,zz=q.z,s=e.hetze82>0?W.v*1.25:W.v,nah=1.35;if(e.hetze82>0)e.hetze82-=dt;
  if(z.plan82&&!z.plan82.wurf&&art==='spinnenbrut'){x=z.plan82.x;zz=z.plan82.z;s=W.v*z.plan82.tempo;nah=0;if(!api.wegFrei(e,x,zz)){api.haltung.fest(e);x=a.x;zz=a.z;}}
  else if(art==='spinnenbrut'){const k=e.o82?.gr||e.i;let G=gruppen.get(k);if(!G)gruppen.set(k,G={w:random()*6,r:1,t:0});const l=api.gegner().filter(o=>o.o82?.gr===e.o82?.gr&&o.art82===art&&o.life>0&&o.g.visible&&!still(o)),i=max(0,l.indexOf(e));if(i===0){G.w+=dt*G.r*.8;G.t-=dt;if(G.t<=0){G.t=2+random()*3;if(random()<.5)G.r*=-1;}}
   const r=z.kalt>.6?3.4:2.2,wk=G.w+i*2*PI/max(1,l.length);x=q.x+sin(wk)*r;zz=q.z+cos(wk)*r;nah=0;if(!api.wegFrei(e,x,zz)){x=q.x;zz=q.z;nah=1.6;}}
  else if(art==='jaegerin'){if(z.kalt>.3||z.netz>0&&d>3.2&&d<6.4){const wk=atan2(a.x-q.x,a.z-q.z)+(e.i%2?.55:-.55)*(sin(uhr*.37+e.i)>0?1:-1);const F=platz(e,wk,5.2);if(F){[x,zz]=F;nah=0;}else nah=2.4;}else nah=2.1;}
  else if(art==='seele'){ // Wer flieht, hat sie wieder im Rücken
   nah=1.6;z.fern=d>4.6?(z.fern||0)+dt:0;if(z.fern>(saren()?.9:1.5)||z.runde>0&&z.verweht!==z.runde&&z.kalt>.5){z.fern=0;z.verweht=z.runde;setze(z,'weg','Idle');z.dauer=.8+random()*.5;api.funken(a.clone(),0xf0c8c6,14);api.klang2('fluestern',.35,a.x,a.z);return busy;}}
  else if(art==='wurzeltraeger')nah=2.3;
  else if(art==='dornhirsch'){ // nach jedem Stoß trabt er fort und sucht neuen Anlauf
   if(z.runde!==z.gelaufen&&z.runde>0){z.gelaufen=z.runde;z.fort=2.8;z.frei=ausweg(a);}if(z.fort>0){z.fort=d>6?0:z.fort-dt;s=3.6;const F=z.frei;if(F){[x,zz]=F;nah=0;if(hypot(x-a.x,zz-a.z)<.5)z.fort=0;}else nah=1.8;}else nah=4;}
  else if(art==='webmutter')nah=3.0;else if(art==='grossespinne')nah=5.4;else if(art==='jaegermeister'){nah=2.5;s=z.zwei?2.5:d>5?2.3:1.9;}
  const l=hypot(x-a.x,zz-a.z);let tempo=0;if(l>max(.25,nah)&&(nah===0||d>nah))tempo=lauf(e,x,zz,s,dt);z.v=(z.v||0)+(tempo-(z.v||0))*min(1,dt*8);
  if(z.fort>0&&art==='dornhirsch'&&tempo)api.dreh(g0,x,zz,dt*1.2);
  if(z.v>.2)geh(z,'Walk',max(.5,min(1.8,z.v/W.vz)));else geh(z,'Idle',1);return busy;
 }

 // ---------- Der Augenblick des Treffers ----------
 function schlag(e,z,zweiter){
  const a=e.g.position,q=held(),art=e.art82,n=z.name,v=z.a,w=z.winkel;
  if(n==='Netz'&&art==='spinnenbrut'){klang(e,'hieb',.28,1.5);api.haltung?.wurf(e,v.s);return;}
  if(n==='Netz'){klang(e,'hieb',.4,1.2);const W=art==='webmutter'?z.nw??atan2(q.x-a.x,q.z-a.z):atan2(q.x-a.x,q.z-a.z);for(const o of art==='webmutter'?[-.42,0,.42]:[0])netz(a,W+o,v.s,art==='webmutter'?10.5:9);if(art==='jaegerin')z.kalt=.15;return;}
  if(n==='Wurzeln'){klang(e,'hieb',.5,.8);api.beben(.14);for(const [o,k] of [[0,.62],[.42,.62],[.84,.62]].slice(0,e.life<e.hp*.5?3:2))setTimeout(()=>{if(e.life<=0||z.z==='taumel')return;const h=held(),x=h.x,y=h.z;if(hypot(x-a.x,y-a.z)>13||h.x<380)return;kreis(x,y,1.35,k,()=>{wurzel(x,y);api.klang2('wurzel',.5,x,y);treffe(x,y,1.35,v.s);},['wurzel','wurzel']);},o*1000);return;}
  if(n==='Ruf'){const m=z.zwei?3:2,L=22;api.klang2('horn',.55,a.x,a.z);for(let i=0;i<m;i++){const wk=atan2(q.x-a.x,q.z-a.z)+PI/2*(i%2?1:-1)+(random()-.5)*.8,x=q.x-sin(wk)*L*.5,y=q.z-cos(wk)*L*.5;bahn(x,y,wk,L,1.7,1.05+i*.35,()=>{if(e.life>0)hund(x,y,wk,L,v.s);},['rauch','seele']);}return;}
  if(n==='Bluete'){klang(e,'hieb',.7,.75);api.beben(.32);api.einschlag?.(a.x,a.y,a.z,2.4);api.gluehen?.(a.x,a.z,9);ring(a.x,a.z,v.s,12,6.6,e);return;}
  if(n==='Stern')return;
  if(n==='Sturz'){api.klang2('mutter_sturz',.85,a.x,a.z);api.beben(.4);api.einschlag?.(a.x+sin(w)*.8,a.y,a.z+cos(w)*.8,3.4);api.wirbel?.(a.x+sin(w),a.y,a.z+cos(w),22,1.6);trifft(e,v.r,v.w,v.s,w);ring(a.x,a.z,40,10,7.2,e);return;}
  if(n==='Biss')api.klang2('mutter_biss',.6,a.x,a.z);else
  klang(e,'hieb',art==='spinnenbrut'?.26:.5,zweiter?1.1:1);
  const traf=trifft(e,v.r,v.w,zweiter&&v.s2||v.s,w),sx=a.x+sin(w)*v.r*.6,sz=a.z+cos(w)*v.r*.6;
  api.wirbel?.(sx,a.y,sz,art==='spinnenbrut'?5:12,art==='spinnenbrut'?.6:1.1);
  if(n==='Klage'){api.welle(a,0xf1cfcc,3.5);if(traf)api.stoss(a,1.6);}
  if(art==='wurzeltraeger'||art==='webmutter')api.beben(.16);
  if(n==='Rund')api.welle(a,0xcdbfbf,4.4);
  if(art==='jaegermeister'){api.beben(.12);if(z.zwei&&!zweiter&&(z.hiebe=(z.hiebe||0)+1)%3===0)glutbahn(a.x+sin(w)*.8,a.z+cos(w)*.8,w,7.5);}
 }
 function gefallen(art,ort){ // aus sterben()
  if(!BOSSE.includes(art))return;api.kampf?.(art,false);api.kinotod?.(art,ort.clone());const P0=ort.clone();leer();
  if(art==='webmutter'){api.kokons?.('reissen');for(const o of JUNGE())if(o.life>0&&zu(o).gerufen){H.abbruch(o);zu(o).gerufen=false;setze(zu(o),'lauer','Lauer');o.g.visible=false;}api.gluehen?.(KESSEL[0],KESSEL[1],12);ablauf([[.2,()=>api.stille?.()],[2.4,()=>api.beben(.3)],[4.8,()=>api.sieg?.('webmutter',P0)]]);return;}
  if(art==='grossespinne'){ // Die Beine geben eins nach dem anderen nach, die Kokons gehen auf, die Seelen steigen, die Blüten werden wieder rot
   for(const o of NBRUT())if(o.life>0&&zu(o).gerufen){H.abbruch(o);zu(o).gerufen=false;setze(zu(o),'lauer','Lauer');o.g.visible=false;}
   const tritt=v=>()=>{api.klang2('nest_tritt',v,P0.x,P0.z);api.beben(.10+.14*v);api.wirbel?.(P0.x+(random()-.5)*6,P0.y,P0.z+(random()-.5)*6,10,1);};
   ablauf([[.1,()=>{api.stille?.();api.klang2('nest_tod',1,P0.x,P0.z);}],[1.75,tritt(.4)],[2.4,tritt(.5)],[3.0,tritt(.55)],[3.6,tritt(.6)],[4.1,tritt(.7)],[4.62,()=>{api.klang2('nest_sturz',1,P0.x,P0.z);api.beben(.5);api.einschlag?.(P0.x,P0.y,P0.z,4.6);api.wirbel?.(P0.x,P0.y,P0.z,22,1.9);api.kokons?.('reissen',3);}],
    [5.6,()=>{setzeJagd(4,P0);jagd.k=.3;api.klang2('fluestern',.9,P0.x,P0.z);api.gluehen?.(P0.x,P0.z,14);api.heil?.();}],[7.4,()=>api.untertitel?.('Hörst du? Es ist ganz still.')],[9.6,()=>api.sieg?.('grossespinne',P0)],[15.5,()=>setzeJagd(0)]]);return;}
  setzeJagd(1,P0);jagd.k=.5;api.gluehen?.(LICHTUNG[0],LICHTUNG[1],15);
  ablauf([[1.2,()=>setzeJagd(2,P0)],[4.6,()=>api.untertitel?.('Alle da.')],[7.0,()=>api.untertitel?.('Warum wartet ihr dann noch?')],[8.4,()=>setzeJagd(3,P0)],[11.5,()=>api.wirbel?.(P0.x,P0.y,P0.z,22,1.6)],[13.5,()=>{setzeJagd(0);api.sieg?.('jaegermeister',P0);}]]);
 }
 // Schutz: während Auftritt, Wechsel und Deckensprung trifft nichts, an den Fäden nur wenig
 const schutz=e=>{const z=e.n82;if(e.art82==='grossespinne'&&z?.z==='angriff'&&z.tat&&/^Stoss/.test(z.name))return 1.2; /* Das Bein steckt fest */return z?.fest?0:z?.schutz?.35:1;};
 return {bauen,leer,probe,weltTick,bemerkt,wecken,vor,waehle,gang,schlag,ruhe,gefallen,schutz,wanderer,kreis,bahn,ring,platz,ablauf,treffe,glatt,gruppe:g,P,jagd,get kino(){return kino;}};
}
