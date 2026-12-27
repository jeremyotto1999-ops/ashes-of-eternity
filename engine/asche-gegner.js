// Gegner der Aschefelder (Gebiet 4, Entwurf): Werte, Plätze, Verhalten. Gefallene Soldaten, Maskenträger, Aschehunde,
// Klagender Trommler, Der Ungesehene und der freiwillige Boss Der Hohle Anführer. Ysolde steht in ysolde.js.
// Grundlage (Zustände, Treffer, Ansagen) ist totenweg-gegner.js, Zeichen am Boden kommen aus wald-gegner.js, Bewegungen aus asche-gegner-plan.js.
import {ORTE as FELD} from './asche-plan.js';
import {YSOLDE_ART,YSOLDE_ANGRIFF,YSOLDE_ORT,ysolde} from './ysolde.js';
const PI=Math.PI,{sin,cos,hypot,min,max,atan2,random,abs,floor}=Math,W0=-PI/2;
const H0=FELD.hohler;
export const ASCHE_ART={
 soldat:{name:'Gefallener Soldat',hp:340,h:2.02,v:1.55,vz:.95,steht:4,asche:150},
 maske:{name:'Maskenträger',hp:190,h:1.94,v:3.1,vz:2.7,steht:2,asche:130},
 aschehund:{name:'Aschehund',hp:160,h:1.42,v:4.6,vz:5.0,steht:1,asche:95},
 trommler:{name:'Klagender Trommler',hp:300,h:2.10,v:1.35,vz:.85,steht:3,asche:210},
 ungesehen:{name:'Der Ungesehene',hp:220,h:2.12,v:1.75,vz:1.35,steht:2,asche:190},
 hohler:{name:'Der Hohle Anführer',hp:3300,h:2.75,v:1.95,vz:1.35,steht:12,asche:1900},
 ...YSOLDE_ART,
};
export const ASCHE_BOSSE=['hohler','ysolde'];
export const ASCHE_ANGRIFF={
 soldat:{Attack:{r:3.0,w:.27,s:40,l:.5,ab:1.5,bis:3.4,k:1.5,rat:'Speerstoß · zur Seite!'},Schild:{r:1.7,w:.75,s:24,l:.5,bis:1.7,k:1.3,rat:'Schildstoß · zurückweichen!'}},
 maske:{Attack:{r:2.0,w:.85,s:26,s2:30,l:.7,bis:2.5,k:.6,rat:'Zwei Schnitte · zweimal ausweichen!'},Sprung:{r:1.5,w:.6,s:38,l:3.4,ab:2.5,bis:5.2,k:.8,rat:'Satz · seitlich ausweichen!'}},
 aschehund:{Attack:{r:1.55,w:.65,s:24,l:.6,bis:2.0,k:1.2,rat:'Biss · zurückweichen!'},Sprung:{r:1.15,w:.6,s:32,l:4.0,ab:2.2,bis:5.4,k:1.6,rat:'Sprung · zur Seite!'}},
 trommler:{Attack:{r:0,w:0,s:36,l:0,ab:2.4,bis:9,k:2.6,rat:'Trommelschlag · durch die Welle ausweichen!'},Segen:{r:0,w:0,s:0,l:0,bis:14,k:1.4,rat:'Er treibt die anderen an!',fern:true},Stoss:{r:2.2,w:1.1,s:30,l:.4,bis:2.3,k:1.4,rat:'Beide Schlägel · zurückweichen!'}},
 ungesehen:{Attack:{r:2.3,w:1.0,s:46,l:1.2,bis:3.1,k:2.0,rat:'Umklammerung · weg!'}},
 hohler:{Attack:{r:3.5,w:1.15,s:50,l:.6,bis:3.7,k:.8,rat:'Stangenhieb · zurückweichen!'},Stich:{r:2.5,w:.32,s:56,l:3.0,ab:2.8,bis:6.2,k:.9,rat:'Langer Stich · zur Seite!'},Doppel:{r:3.2,w:.75,s:42,s2:48,l:.7,bis:3.5,k:1.0,rat:'Erst oben, dann quer · zweimal ausweichen!'},
  Wurf:{r:0,w:0,s:40,l:0,ab:3.2,bis:15,k:.9,rat:'Maskenwurf · sie kommt zurück!',fern:true},Kreis:{r:3.3,w:PI,s:46,l:0,bis:3.2,k:.9,rat:'Mantelkreis · weg von ihm!'},Ruf:{r:0,w:0,s:0,l:0,k:.5,rat:'Die Masken lösen sich · erst sie zerschlagen!',fern:true},
  Umarmen:{r:3.6,w:PI,s:52,l:0,k:1.0,clip:'Ruf',rat:'Sie zieht dich zu sich · dagegen laufen!'},Schritte:{r:0,w:0,s:38,l:0,k:.8,clip:'Ruf',rat:'In Bewegung bleiben!',fern:true}},
 ...YSOLDE_ANGRIFF,
};
// Reihenfolge nie ändern, nur anhängen (Spielstände)
export const ASCHE_ORTE=[
 // Aschenrand: erst einer, dann die erste Reihe
 ['soldat',721.5,.4,{ry:W0,gr:'r0'}],
 ['soldat',737.6,-4.4,{ry:W0,gr:'r1'}],['soldat',738.4,-2.3,{ry:W0,gr:'r1'}],['soldat',739.4,-.3,{ry:W0,gr:'r1'}],
 // Kreis der Spuren, umgestürzter Wagenzug
 ['ungesehen',733.4,-25.4,{ry:0}],['aschehund',743.4,21.4,{ry:2.8,gr:'h0'}],['aschehund',740.2,22.6,{ry:2.4,gr:'h0'}],
 // Vor der Gabelung: zwei Maskenträger im selben Takt
 ['maske',754.2,-1.6,{ry:W0,gr:'m1'}],['maske',754.8,1.8,{ry:W0,gr:'m1'}],
 // Nord: Gräberfeld
 ['aschehund',775.4,-13.6,{ry:-2.4,gr:'h1'}],['aschehund',777.6,-11.8,{ry:-2.2,gr:'h1'}],
 ['soldat',788.6,-20.8,{ry:W0,gr:'r2'}],['soldat',789.2,-18.4,{ry:W0,gr:'r2'}],['trommler',794.2,-19.4,{ry:W0}],['ungesehen',806.6,-14.2,{ry:-2.2}],
 // Süd: Laufgraben
 ['soldat',780.4,15.2,{ry:-2.1,gr:'g1'}],['maske',791.4,17.6,{ry:W0,gr:'g2'}],['soldat',803.4,14.6,{ry:-1.1,gr:'g3'}],['aschehund',808.2,11.6,{ry:-1,gr:'g3'}],
 // Hinter dem Heerlager
 ['trommler',850.6,-.6,{ry:W0}],['maske',846.4,-2.6,{ry:W0,gr:'m2'}],['maske',846.8,1.2,{ry:W0,gr:'m2'}],
 ['soldat',861.2,-.4,{ry:W0,gr:'r3'}],['soldat',861.6,1.5,{ry:W0,gr:'r3'}],['soldat',861.8,3.4,{ry:W0,gr:'r3'}],
 ['aschehund',872.4,-2.2,{ry:W0,gr:'h2'}],['aschehund',872.8,2.4,{ry:W0,gr:'h2'}],
 // Feldlazarett
 ['ungesehen',838.6,-19.8,{ry:.3}],['aschehund',841.2,-24.2,{ry:.2,gr:'h3'}],
 // Straße der Masken, oben wartet der Anführer
 ['maske',851.4,12.6,{ry:-2.4,gr:'m3'}],['maske',853.4,14.8,{ry:-2.4,gr:'m3'}],
 ['hohler',H0[0],H0[1]+2.6,{ry:PI}],
 YSOLDE_ORT,
];
export const ASCHE_KLANG={soldat:['soldat',1],maske:['maske',1],aschehund:['aschehund',1],trommler:['trommler',1],ungesehen:['ungesehen',1],hohler:['hohler',1],ysolde:['ysolde',1]};
export const ASCHE_EXTRA={trommler:['trommel'],hohler:['hohler_soldat','hohler_kind','hohler_mutter','hohler_riss','trommel','hohler_wurf'],ysolde:['ysolde_glocke','ysolde_seil','ysolde_wandel','ysolde_chor'],soldat:['schild'],ungesehen:['spur']};
export const ASCHE_GROSS=['trommler',...ASCHE_BOSSE];
const LEIB={soldat:.95,maske:.85,aschehund:.95,trommler:1.15,ungesehen:.95,hohler:1.25,ysolde:1.3},STEHT=new Set(['gang','angriff','taumel','treffer','stimme']);
const REVIER={soldat:15,maske:16,aschehund:20,trommler:13,ungesehen:15,hohler:40,ysolde:40},DREH={soldat:.55,trommler:.55,maske:1.1,aschehund:1.1,ungesehen:.6,hohler:.7,ysolde:.7};
const STIMMEN=[['In die Reihe.','hohler_soldat'],['Fang mich.','hohler_kind'],['Bleib bei mir.','hohler_mutter']];

// Der Ungesehene: nur Regen auf der Haut und ein Rand aus Wasser. Ein Blitz zeigt ihn ganz
const SICHT={blitz82:{value:0},zeigt82:{value:0},zeit82:{value:0}};
export function ungesehenStoff(T,s){s.traverse(o=>{if(!o.isMesh)return;const alt=[].concat(o.material)[0],m=new T.MeshStandardMaterial({map:alt.map,normalMap:alt.normalMap,color:0x9aa4ac,roughness:.28,metalness:0,transparent:true,name:'Ungesehen'});
 m.onBeforeCompile=q=>{Object.assign(q.uniforms,SICHT);q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying vec3 ort82;').replace('#include <project_vertex>','#include <project_vertex>\nort82=(modelMatrix*vec4(transformed,1.)).xyz;');
  q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying vec3 ort82;uniform float blitz82,zeigt82,zeit82;float zu82(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}')
   .replace('#include <opaque_fragment>','{float r8=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.4);vec2 t8=vec2((ort82.x+ort82.z)*34.,ort82.y*7.+zeit82*5.5);float n8=zu82(floor(t8)),tr=step(.86,n8)*smoothstep(.5,.1,abs(fract(t8.x)-.5))*fract(-t8.y);vec3 w8=vec3(.52,.58,.64);float v8=clamp(max(zeigt82,blitz82*1.4),0.,1.);outgoingLight=mix(w8*(r8*.85+tr*.9),outgoingLight*1.25+w8*r8*.35,v8);diffuseColor.a=mix(clamp(r8*.42+tr*.40+.025,0.,.7),.96,v8);}\n#include <opaque_fragment>');};
 m.customProgramCacheKey=()=>'ungesehen82';o.material=m;o.userData.ohneSchatten82=true;o.castShadow=false;});}

export function ascheVerhalten(T,H){
 const {api,setze,geh,lauf,schritt,beginne,trifft,klang,zu,still,daten,dauer,wald}=H,V=T.Vector3,A=ASCHE_ANGRIFF,{kreis,bahn,ring,platz,ablauf,treffe,glatt}=wald;
 const g=new T.Group();g.name='Asche-Kampf';let gebaut=false,uhr=0,ohr=0;const held=()=>api.held().position,bod=(x,z)=>api.boden(x,z),drin=()=>held().x>660;
 const P={spuren:[],masken:[]};let spurN=0;
 const bild=(b,h,z)=>{const c=document.createElement('canvas');c.width=b;c.height=h;z(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 // Holzmaske: gewölbt, aufgemalte Tränen, Riss
 function maskenForm(){const N=8,M=11,p=[],u=[],ix=[],f=(a,b)=>{const x=(a-.5)*2,y=(b-.5)*2,r=Math.sqrt(max(0,1-(abs(y)**2.6)*(y>0?.96:.86))),w=x*r*(y>0?1-.2*y:1);return [w*.17,-y*.24,-.10*w*w-.05*y*y+.045*Math.exp(-((x/.16)**2))*max(0,min(1,(y+.35)/.55))*(y<.22?1:max(0,1-(y-.22)*7))];};
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){p.push(...f(i/N,j/M));u.push(i/N,1-j/M);}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(ix);q.computeVertexNormals();return q;}
 const maskenBild=()=>bild(128,192,(q,b,h)=>{q.fillStyle='#a08f74';q.fillRect(0,0,b,h);for(let i=0;i<260;i++){q.fillStyle=`rgba(${i%3?'60,44,30':'205,190,160'},${.05+.10*random()})`;q.fillRect(random()*b,random()*h,1+random()*2,10+random()*50);}for(const s of [-1,1]){q.fillStyle='rgba(150,56,18,.8)';q.fillRect(b/2+s*b*.19-3,h*.46,6,h*.34);q.fillRect(b/2+s*b*.30-2,h*.46,4,h*.26);q.fillStyle='#080605';q.beginPath();q.ellipse(b/2+s*b*.20,h*.40,b*.10,h*.042,s*.2,0,7);q.fill();}q.beginPath();q.ellipse(b/2,h*.75,b*.18,h*.027,0,0,7);q.fill();q.strokeStyle='#17100b';q.lineWidth=1.6;q.beginPath();q.moveTo(b*.62,0);q.lineTo(b*.68,h*.14);q.lineTo(b*.61,h*.28);q.lineTo(b*.66,h*.42);q.stroke();});
 function bauen(){if(gebaut)return;gebaut=true;api.scene.add(g);
  const sohle=new T.PlaneGeometry(.30,.52);sohle.rotateX(-PI/2);const m0=bild(64,112,(q,b,h)=>{q.filter='blur(2px)';q.fillStyle='#fff';q.beginPath();q.ellipse(b*.5,h*.66,b*.20,h*.20,0,0,7);q.fill();q.beginPath();q.ellipse(b*.5,h*.38,b*.26,h*.15,0,0,7);q.fill();for(let i=0;i<5;i++){q.beginPath();q.ellipse(b*(.27+i*.115),h*(.20-.03*sin(i*.8)),b*.055,h*.05,0,0,7);q.fill();}});
  for(let i=0;i<20;i++){const o=new T.Mesh(sohle,new T.MeshBasicMaterial({color:0x040506,map:m0,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}));P.spuren.push(o);}
  const mf=maskenForm(),mm=new T.MeshStandardMaterial({map:maskenBild(),roughness:.75,side:T.DoubleSide,name:'Maske'});api.stoff82?.(mm);for(let i=0;i<8;i++){const o=new T.Mesh(mf,mm);P.masken.push(o);}
  for(const l of Object.values(P))for(const o of l){o.visible=false;o.userData.t=-1;o.userData.ohneSchatten82=true;o.renderOrder=l===P.spuren?1:0;g.add(o);}
  Y.bauen(g);}
 const frei=l=>l.find(o=>o.userData.t<0),aus=o=>{o.visible=false;o.userData.t=-1;};
 function leer(){if(!gebaut)return;for(const l of Object.values(P))for(const o of l)aus(o);SICHT.zeigt82.value=0;Y.leer();}
 function probe(an,o){if(!gebaut)bauen();for(const l of Object.values(P))for(const m of l){m.visible=an;if(an)m.position.set(o.x,o.y+.1,o.z);}Y.probe(an,o);if(!an)leer();}
 function spur(x,z,w,s){const o=P.spuren[spurN++%P.spuren.length];Object.assign(o.userData,{t:0});o.position.set(x+cos(w)*.12*s,bod(x,z)+.035,z-sin(w)*.12*s);o.rotation.y=w+PI;o.visible=true;api.klang2('spur',.16,x,z);api.wirbel?.(x,bod(x,z),z,2,.4);}
 // Geworfene Maske: fliegt aus, bleibt stehen, kommt zurück und trifft auch dann
 function werfen(e,w,s,weit=9){const o=frei(P.masken);if(!o)return;const a=e.g.position;Object.assign(o.userData,{t:0,art:'wurf',w,s,weit,x:a.x+sin(w)*.8,z:a.z+cos(w)*.8,hat:-1,e});o.scale.setScalar(1.7);o.visible=true;api.klang2('hohler_wurf',.45,a.x,a.z);}

 function weltTick(dt){
  if(!gebaut)return;uhr+=dt;g.visible=drin();if(!g.visible)return;const q=held();SICHT.zeit82.value=uhr;SICHT.blitz82.value=api.blitz?.()||0;
  let zeig=0;for(const e of api.gegner()){if(e.art82!=='ungesehen'||e.life<=0||!e.g.visible)continue;const z=zu(e);zeig=max(zeig,z.zeigt||0);}SICHT.zeigt82.value+=(zeig-SICHT.zeigt82.value)*min(1,dt*(zeig>SICHT.zeigt82.value?7:2.4));
  for(const o of P.spuren){const u=o.userData;if(u.t<0)continue;u.t+=dt;o.material.opacity=.8*min(1,u.t*6)*(1-glatt((u.t-4.5)/3.5));if(u.t>8)aus(o);}
  for(const o of P.masken){const u=o.userData;if(u.t<0)continue;u.t+=dt;
   if(u.art==='wurf'){const T1=u.weit/9.5,T2=T1+.42,T3=T2+u.weit/11.5,l=u.t<T1?u.weit*(1-(1-u.t/T1)**1.7):u.t<T2?u.weit:u.weit*(1-(u.t-T2)/(T3-T2)),x=u.x+sin(u.w)*l,z=u.z+cos(u.w)*l;o.position.set(x,bod(x,z)+1.15,z);o.rotation.set(.25,uhr*16,0);const gang=u.t<T2?0:1;
    if(u.hat<gang&&hypot(x-q.x,z-q.z)<.85&&api.treffbar()){u.hat=gang;api.schaden(u.s,new V(u.x,q.y,u.z));}if(u.t>=T3)aus(o);}
   else if(u.art==='schutz'){const e=u.e,z=e.n82,a=e.g.position;if(e.life<=0||!(z?.masken?.includes(o))){splittern(o);continue;}const w=uhr*1.5+u.i*2*PI/3,R=1.35+.08*sin(uhr*2+u.i),k=min(1,u.t*1.4);o.position.set(a.x+sin(w)*R*k,a.y+1.55+.16*sin(uhr*1.9+u.i*2),a.z+cos(w)*R*k);o.rotation.set(0,w,.12*sin(uhr*3+u.i));o.scale.setScalar(1.5*(1+.25*max(0,1-(uhr-(u.hieb||-9))*5)));}
   else if(u.art==='splitter'){o.position.addScaledVector(u.v,dt);u.v.y-=9*dt;o.rotation.x+=dt*7;o.rotation.z+=dt*5;const b=bod(o.position.x,o.position.z);if(o.position.y<b+.05){o.position.y=b+.05;u.v.set(0,0,0);}if(u.t>1.4)aus(o);}}
  Y.tick(dt,uhr);
 }
 function splittern(o){const p=o.position;api.funken(p.clone().setY(p.y-.9),0x8d7a5c,14);api.klang2('hohler_riss',.4,p.x,p.z);Object.assign(o.userData,{t:0,art:'splitter',v:new V((random()-.5)*3,2.4,(random()-.5)*3)});}

 // ---------- Aufmerken ----------
 const imKampf=e=>e.art82&&e.life>0&&e.g.visible&&!still(e);
 function bemerkt(e,z,d,aggro){const q=held(),art=e.art82;if(api.amFeuer())return false;if(e.o82?.ruf)return !!z.gerufen;
  if(art==='ysolde')return Y.bemerkt(e);if(art==='hohler')return hypot(q.x-H0[0],q.z-H0[1])<7.6;
  if(art==='ungesehen')return d<9;if(art==='trommler')return d<10.5||d<15&&api.gegner().some(o=>o!==e&&IM.has(o.art82)&&imKampf(o)&&hypot(o.g.position.x-e.x,o.g.position.z-e.z)<11);
  return aggro&&d<({aschehund:10,maske:8.2}[art]||8);}
 const IM=new Set(Object.keys(ASCHE_ART));
 function wecken(e,z){const art=e.art82,a=e.g.position;z.gier=4;const gr=e.o82?.gr;if(gr)for(const o of api.gegner())if(o!==e&&o.o82?.gr===gr&&IM.has(o.art82)&&o.life>0&&still(o))zu(o).warte=.12+random()*.5;
  if(art==='hohler'){setze(z,'kino','Lauer');return;}if(art==='ysolde'){Y.wecken(e,z);return;}
  setze(z,'auftritt','Auftritt');if(art==='ungesehen')api.klang2('spur',.3,a.x,a.z);else klang(e,'ruf',.40);}
 function maskenWeg(z){for(const o of z.masken||[])if(o.userData.t>=0&&o.userData.art==='schutz')splittern(o);z.masken=null;}
 function ruhe(e){const z=e.n82;if(!z)return;if(e.art82==='hohler'){maskenWeg(z);api.kampf?.('hohler',false);e.g.visible=true;}if(e.art82==='ysolde')Y.ruhe(e,z);}

 // ---------- Eigene Zustände ----------
 function vor(e,z,dt,busy,aggro,d){
  const art=e.art82,a=e.g.position,q=held();if(!gebaut)bauen();
  if(z.zeigt>0)z.zeigt=max(0,z.zeigt-dt*.9);
  if(d<LEIB[art]&&STEHT.has(z.z)){const w=d>.05?atan2(a.x-q.x,a.z-q.z):e.g.rotation.y+PI,s=min(LEIB[art]-d,dt*2.4);if(!schritt(e,a.x+sin(w)*s,a.z+cos(w)*s)||d<LEIB[art]*.6)api.stoss(d>.05?a:new V(q.x-sin(e.g.rotation.y),0,q.z-cos(e.g.rotation.y)),.1);}
  if(art==='ysolde')return Y.vor(e,z,dt,busy,d);
  if(z.z==='lauer'){
   // Man hört ihn, bevor man ihn sieht
   if(art==='trommler'&&d<26){const s=floor((uhr+e.i*.7)/2);if(s!==z.takt){z.takt=s;api.klang2('trommel',.12+.22*max(0,1-d/26),a.x,a.z);}}
   if(art==='ungesehen'&&d<16){ // zieht seinen Kreis, nur die Spuren verraten ihn
    z.w0=(z.w0??random()*6)+dt*.36;const x=e.x+cos(z.w0)*2.6,zz=e.z+sin(z.w0)*2.6;const s=lauf(e,x,zz,1.1,dt);if(s>.1){e.g.rotation.y=atan2(-sin(z.w0),cos(z.w0));geh(z,'Walk',.7);}spuren(e,z);}
   return undefined;}
  if(art==='ungesehen'){spuren(e,z);if(z.z==='angriff')z.zeigt=z.t<z.schlag?.25+.75*min(1,z.t/.6):1;if(z.z==='treffer'||z.z==='taumel')z.zeigt=1.2;}
  if(art==='hohler')return anfuehrer(e,z,dt,busy,d);
  return undefined;}
 function spuren(e,z){const a=e.g.position;if(!z.sp){z.sp=a.clone();z.fuss=1;return;}if(hypot(a.x-z.sp.x,a.z-z.sp.z)>.72){z.fuss=-z.fuss;spur(a.x,a.z,atan2(a.x-z.sp.x,a.z-z.sp.z),z.fuss);z.sp.copy(a);}}

 // ---------- Der Hohle Anführer ----------
 // Erst eine Maske, die kämpft wie ein Fremder. Dann reißt sie, und drei Stimmen streiten sich um die Rüstung
 function anfuehrer(e,z,dt,busy,d){
  const a=e.g.position,q=held();
  if(z.z==='kino'){z.fest=true;
   if(!z.k){z.k=1;api.stille?.();api.blick?.(new V(H0[0],2.2,H0[1]+2.4),5.6,.6);api.kampf?.('hohler',true,true);geh(z,'Auftritt',1);}
   if(z.k<2&&z.t>1){z.k=2;klang(e,'weh',.35,.7);}if(z.k<3&&z.t>2.9){z.k=3;api.beben(.22);api.klang2('trommel',.7,a.x,a.z);api.wirbel?.(a.x,a.y,a.z,14,1.1);api.titel?.('DER HOHLE ANFÜHRER','Hinter der Maske steht niemand');api.kampf?.('hohler',true);klang(e,'ruf',.55);}
   if(z.t>4.5){z.fest=false;z.kalt=.3;z.hx=H0[0];z.hz=H0[1];z.mn=2;setze(z,'gang','Idle');}return true;}
  if(z.z==='phase'){z.fest=true;
   if(!z.p1&&z.t>.4){z.p1=true;maskenWeg(z);klang(e,'weh',.6,.8);api.blick?.(new V(a.x,1.3,a.z),4.6,.5);}
   if(!z.p2&&z.t>1.5){z.p2=true;api.klang2('hohler_riss',.8,a.x,a.z);api.funken(a.clone().setY(a.y+.7),0x9a8765,18);}
   for(const [i,t] of [[0,2.0],[1,2.6],[2,3.15]])if(!(z.pst>i)&&z.t>t){z.pst=i+1;api.klang2(STIMMEN[i][1],.8,a.x,a.z);api.untertitel?.(STIMMEN[i][0]);}
   if(!z.p3&&z.t>3.6){z.p3=true;api.beben(.35);api.wirbel?.(a.x,a.y,a.z,22,1.7);api.titel?.('DER CHOR DER STIMMEN','Jede will ihn für sich');ring(a.x,a.z,0,9,9,{life:0});}
   if(z.t>=dauer(e,'Phase')-.05){z.fest=false;z.zwei=true;z.eil=1.08;z.kalt=.3;z.st=0;z.sn=0;z.uhr=11;api.untertitel?.(STIMMEN[0][0]);setze(z,'gang','Idle');}return true;}
  if(z.z==='stimme'){e.recover541=true;const n=z.st;if(!z.neu&&z.t>1.3){z.neu=true;z.st=(n+1)%3;api.klang2(STIMMEN[z.st][1],.85,a.x,a.z);api.untertitel?.(STIMMEN[z.st][0]);}
   if(z.t>=dauer(e,'Stimme')-.05){z.neu=false;z.uhr=10+random()*3;z.kalt=.2;z.sn=0;setze(z,'gang','Idle');}return busy;}
  if(z.z==='angriff'&&z.name==='Umarmen'&&z.t<z.zieh&&d>1.4&&api.treffbar()){api.stoss(new V(2*q.x-a.x,q.y,2*q.z-a.z),1.55*dt*5*.2);}
  if(z.z==='gang'&&!z.zwei&&e.life<e.hp*.55){setze(z,'phase','Phase');return true;}
  if(z.zwei&&z.z==='angriff')z.uhr-=dt;
  if(z.z==='gang'&&z.zwei){z.uhr-=dt;if(z.uhr<=0){setze(z,'stimme','Stimme');klang(e,'weh',.4,1.1);return busy;}}
  return undefined;}
 function hohlerWahl(e,z,d){const X=A.hohler,geht=n=>d<X[n].bis&&d>=(X[n].ab||0),r=z.runde;
  if(!z.zwei){if(z.mn>0&&e.life<e.hp*(z.mn===2?.90:.72)){z.mn--;return 'Ruf';}
   if(geht('Stich')&&(d>4||r%3===1))return 'Stich';if(geht('Wurf')&&(d>6||r%4===3))return 'Wurf';if(d<3.0&&r%4===2)return 'Kreis';return geht('Attack')?r%2?'Doppel':'Attack':null;}
  if(z.st===0){const F=['Attack','Stich','Doppel'][z.sn%3],n=F==='Stich'?geht('Stich')||d<2.8:geht(F);if(!n)return d>6?'Stich':null;z.sn++;return F;}       // der Soldat: immer dieselbe Folge
  if(z.st===1){z.sn++;return d<2.8?'Kreis':z.sn%2?'Wurf':geht('Stich')?'Stich':'Wurf';}                                              // das Kind: läuft, wirft, lacht
  z.sn++;return z.sn%2?'Umarmen':'Schritte';}                                                                                                             // die Mutter: zieht zu sich

 // ---------- Welcher Angriff? ----------
 // Maskenträger schlagen nur auf den Takt. Wer ihn hört, weicht jedem Schlag aus
 const TAKT=2.9;
 function waehle(e,z,d,busy){const art=e.art82,X=A[art],geht=n=>d<X[n].bis&&d>=(X[n].ab||0);if(z.kalt>0)return null;
  if(art==='ysolde')return Y.waehle(e,z,d);if(art==='hohler')return hohlerWahl(e,z,d);
  if(art==='trommler'){if(d<2.2)return 'Stoss';if(!(z.gebet>0)&&api.gegner().some(o=>o!==e&&IM.has(o.art82)&&o.art82!=='trommler'&&imKampf(o)&&!(o.segen82>2)&&o.g.position.distanceTo(e.g.position)<11)){z.gebet=11;return 'Segen';}return !busy&&geht('Attack')?'Attack':null;}
  if(busy)return null;
  if(art==='soldat'){const l=reihe(e),i=l.indexOf(e);if(d<1.6)return 'Schild';if(!geht('Attack'))return null;if(l.length>1){const n=floor(uhr/1.15)%l.length;if(n!==i)return null;}return 'Attack';}
  if(art==='maske'){const l=reihe(e),i=max(0,l.indexOf(e)),p=((uhr+i*TAKT/max(1,l.length))%TAKT)/TAKT;return p<.12?(geht('Attack')?'Attack':geht('Sprung')?'Sprung':null):null;}
  if(art==='aschehund'){if(api.trinkt?.()&&d<7&&d>1.8){z.gelegt=uhr;return 'Sprung';}return geht('Attack')?'Attack':geht('Sprung')&&(hinter(e)||z.runde%3===2)?'Sprung':null;}
  return geht('Attack')?'Attack':null;}
 const reihe=e=>{const gr=e.o82?.gr;return gr?api.gegner().filter(o=>o.o82?.gr===gr&&o.art82===e.art82&&o.life>0&&o.g.visible&&!still(o)):[e];};
 const hinter=e=>{const h=api.held(),a=e.g.position,q=h.position,l=hypot(a.x-q.x,a.z-q.z)||1;return ((a.x-q.x)*sin(h.rotation.y)+(a.z-q.z)*cos(h.rotation.y))/l<-.2;};

 function gang(e,z,dt,busy,aggro,d,heim){
  const g0=e.g,a=g0.position,q=held(),art=e.art82,W=ASCHE_ART[art],boss=ASCHE_BOSSE.includes(art),M=art==='ysolde'?FELD.ysolde:H0;
  if(boss&&hypot(q.x-M[0],q.z-M[1])>M[2]+4)z.gier=0;else if(boss)z.gier=4;
  if(art==='ungesehen'&&d<14)z.gier=max(z.gier,1);if(art==='trommler'&&d<16)z.gier=max(z.gier,1);
  const jagd=z.gier>0&&heim<REVIER[art]&&!api.amFeuer();
  if(!jagd){const l=hypot(z.hx-a.x,z.hz-a.z);if(l>.5){api.dreh(g0,z.hx,z.hz,dt*.7);const s=lauf(e,z.hx,z.hz,W.v*.7,dt);geh(z,s>.1?'Walk':'Idle',s>.1?s/W.vz:1);}else geh(z,'Idle',1);return busy;}
  const vorn=d<.45?1:((q.x-a.x)*sin(g0.rotation.y)+(q.z-a.z)*cos(g0.rotation.y))/d;
  // Solange man ihn ansieht, steht er still
  if(art==='ungesehen'){const h=api.held(),sieht=((a.x-q.x)*sin(h.rotation.y)+(a.z-q.z)*cos(h.rotation.y))/max(.1,d);if(sieht>.55&&d>2.4&&!(z.wut>0)){z.starr=(z.starr||0)+dt;if(z.starr>5)z.wut=3;geh(z,'Idle',.25);api.dreh(g0,q.x,q.z,dt*.5);return busy;}z.starr=0;if(z.wut>0)z.wut-=dt;}
  api.dreh(g0,q.x,q.z,dt*(DREH[art]||.9));
  const w=(aggro||boss||art==='trommler'||art==='ungesehen')&&vorn>.88?waehle(e,z,d,busy):null;
  if(w){beginne(e,z,w);if(z.a.clip){z.clip=z.a.clip;}if(w==='Umarmen'){z.zieh=daten(e,'Ruf').schlag;z.schlag=z.zieh;api.klang2('hohler_mutter',.8,a.x,a.z);api.untertitel?.(STIMMEN[2][0]);}return !z.a.fern||busy;}
  let x=q.x,zz=q.z,s=e.hetze82>0?W.v*1.25:W.v,nah=1.4,clip='Walk';if(e.hetze82>0)e.hetze82-=dt;
  if(art==='soldat'){ // Schulter an Schulter: die Reihe rückt gemeinsam vor
   const l=reihe(e);nah=2.5;if(l.length>1){let mx=0,mz=0;for(const o of l){mx+=o.g.position.x;mz+=o.g.position.z;}mx/=l.length;mz/=l.length;const w2=atan2(q.x-mx,q.z-mz),i=l.indexOf(e)-(l.length-1)/2,R=2.6;x=q.x-sin(w2)*R+cos(w2)*i*1.85;zz=q.z-cos(w2)*R-sin(w2)*i*1.85;nah=0;if(!api.wegFrei(e,x,zz)){x=q.x;zz=q.z;nah=2.4;}}}
  else if(art==='maske'){ // tänzelt im Kreis, nach jedem Schlag ein Satz zurück
   const l=reihe(e),i=max(0,l.indexOf(e)),r=z.kalt>0?4.0:(z.runde||0)%2?2.0:3.1,wk=atan2(a.x-q.x,a.z-q.z)+(floor(uhr/TAKT/2)%2?.5:-.5)*(i%2?-1:1),F=platz(e,wk,r);if(F){[x,zz]=F;nah=0;}s=z.kalt>0?3.4:2.4;if(d<5&&!(z.kalt>0))clip='Kreis';}
  else if(art==='aschehund'){ // einer lenkt ab, der andere kommt von hinten
   const l=reihe(e),i=max(0,l.indexOf(e)),h=api.held().rotation.y,wk=i%2||l.length<2&&z.runde%2?h+PI+.4*sin(uhr*.8):h+.75*sin(uhr*.55+e.i),F=platz(e,wk,z.kalt>0?4.6:2.6);if(F){[x,zz]=F;nah=0;}s=z.kalt>.2||d>5?W.v:3.0;if(s<3.2)clip='Kreis';}
  else if(art==='trommler'){nah=0;if(d<5.5){x=a.x-(q.x-a.x)/d*2;zz=a.z-(q.z-a.z)/d*2;}else if(d<8.5){x=a.x;zz=a.z;}s=W.v;}
  else if(art==='ungesehen'){nah=1.7;s=z.wut>0||hinter(e)?W.v*1.35:W.v;}
  else if(art==='ysolde'){[x,zz,s,nah]=Y.weg(e,z,d);}
  else if(z.zwei&&z.st===1){const F=platz(e,atan2(a.x-q.x,a.z-q.z)+.7,5.2);if(F){[x,zz]=F;nah=0;}s=3.6;}       // Kind
  else if(z.zwei&&z.st===2){nah=5;s=1.2;}else{nah=2.6;s=d>5.5?2.7:2.0;}
  if(boss&&d<1.75){x=a.x-(q.x-a.x)/max(.1,d)*2;zz=a.z-(q.z-a.z)/max(.1,d)*2;nah=0;s=1.7;}   // nicht in den Helden hineinlaufen
  const l=hypot(x-a.x,zz-a.z);let tempo=0;if(l>max(.25,nah)&&(nah===0||d>nah))tempo=lauf(e,x,zz,s,dt);z.v=(z.v||0)+(tempo-(z.v||0))*min(1,dt*8);
  if(z.v>.2)geh(z,clip,max(.5,min(1.8,z.v/(clip==='Kreis'?(art==='aschehund'?1.7:1.9):W.vz))));else geh(z,'Idle',1);return busy;}

 // ---------- Der Augenblick des Treffers ----------
 function schlag(e,z,zweiter){const a=e.g.position,q=held(),art=e.art82,n=z.name,v=z.a,w=z.winkel;
  if(art==='ysolde')return Y.schlag(e,z,zweiter);
  if(n==='Segen'){let k=0;api.klang2('trommel',.6,a.x,a.z);for(const o of api.gegner())if(o!==e&&IM.has(o.art82)&&imKampf(o)&&o.art82!=='trommler'&&hypot(o.g.position.x-a.x,o.g.position.z-a.z)<12&&k<5){o.segen82=10;o.hetze82=4;k++;}api.welle(a,0xc07a3a,3);return;}
  if(art==='trommler'&&n==='Attack'){api.klang2('trommel',.85,a.x,a.z);api.beben(.18);ring(a.x,a.z,round(v.s*(e.segen82>0?1.25:1)),9.5,6.2,e);api.wirbel?.(a.x,a.y,a.z,10,.9);return;}
  if(n==='Wurf'){const w0=atan2(q.x-a.x,q.z-a.z),k=z.zwei&&z.st===1?[-.38,0,.38]:z.zwei||e.life<e.hp*.75?[-.2,.2]:[0];for(const o of k)werfen(e,w0+o,v.s,min(12,max(6,hypot(q.x-a.x,q.z-a.z)+2.6)));return;}
  if(n==='Ruf'){maskenWeg(z);z.masken=[];z.mlp=[];for(let i=0;i<3;i++){const o=frei(P.masken);if(!o)break;Object.assign(o.userData,{t:0,art:'schutz',i,e,hieb:-9});o.visible=true;z.masken.push(o);z.mlp.push(160);}api.beben(.15);api.klang2('trommel',.7,a.x,a.z);api.welle(a,0xb08a5a,2.4);return;}
  if(n==='Schritte'){klang(e,'hieb',.4,.8);for(let i=0;i<5;i++)setTimeout(()=>{if(e.life<=0||z.z==='taumel'||!drin())return;const h=held(),x=h.x,y=h.z;if(hypot(x-a.x,y-a.z)>16)return;kreis(x,y,1.5,.72,()=>{treffe(x,y,1.5,v.s,a);api.wirbel?.(x,bod(x,y),y,12,1.1);api.klang2('trommel',.4,x,y);});},i*470);return;}
  if(n==='Umarmen'){klang(e,'hieb',.6,.8);api.beben(.25);api.welle(a,0xb08a5a,3.6);api.wirbel?.(a.x,a.y,a.z,18,1.2);if(trifft(e,v.r,v.w,v.s))api.stoss(a,2);return;}
  klang(e,'hieb',art==='hohler'?.5:.34,zweiter?1.1:1);
  const traf=trifft(e,v.r,v.w,zweiter&&v.s2||v.s,w),k=min(2.4,v.r*.65),sx=a.x+sin(w)*k,sz=a.z+cos(w)*k;
  if(art!=='ungesehen')api.wirbel?.(sx,bod(sx,sz),sz,art==='hohler'?12:5,art==='hohler'?1:.6);
  if(n==='Schild'&&traf)api.stoss(a,1.5);if(n==='Stoss'&&traf)api.stoss(a,2);if(art==='ungesehen'&&traf)api.netz(1.1);
  if(art==='hohler'){api.beben(n==='Kreis'?.2:.12);if(n==='Kreis')api.welle(a,0xa8977f,3.3);}
  if(art==='maske'&&n==='Sprung')api.welle(a,0x7d756a,1.2);}
 const round=Math.round;
 function gefallen(art,ort){const P0=ort.clone();if(art==='ysolde')return Y.gefallen(P0);if(art!=='hohler')return;api.kampf?.('hohler',false);api.kinotod?.('hohler',P0);leer();
  // Die Maske zerfällt, die Stimmen gehen eine nach der anderen. Zuletzt ein Name
  ablauf([[.3,()=>api.stille?.()],[1.6,()=>api.klang2('hohler_soldat',.5,P0.x,P0.z)],[2.5,()=>api.klang2('hohler_kind',.45,P0.x,P0.z)],[3.6,()=>{api.klang2('hohler_riss',.9,P0.x,P0.z);api.funken(P0.clone().setY(P0.y+.6),0x9a8765,18);api.wirbel?.(P0.x,P0.y,P0.z,12,1);}],[4.4,()=>{api.untertitel?.('… Runa …');api.klang2('hohler_mutter',.4,P0.x,P0.z);}],[7.0,()=>{api.beben(.2);api.wirbel?.(P0.x,P0.y,P0.z,20,1.3);}],[8.2,()=>api.sieg?.('hohler',P0)]]);}
 // Schutz. Der Schild hält von vorn, schwere Hiebe schlagen ihn auf. Masken fangen Treffer ab
 function schutz(e,schwer){const z=e.n82,art=e.art82;if(art==='ysolde')return Y.schutz(e,z);if(z?.fest)return 0;if(z?.z==='stimme')return 1.25;
  if(art==='soldat'&&(z?.z==='gang'||z?.z==='auftritt'||z?.z==='treffer')){const q=held(),a=e.g.position,d=hypot(q.x-a.x,q.z-a.z)||1,v=((q.x-a.x)*sin(e.g.rotation.y)+(q.z-a.z)*cos(e.g.rotation.y))/d;if(v>.45){api.klang2('schild',.4,a.x,a.z);api.funken(a.clone().add(new V(sin(e.g.rotation.y)*.5,0,cos(e.g.rotation.y)*.5)),0xe0b070,schwer?10:5);return schwer?.8:.35;}}
  if(art==='ungesehen'&&z)z.zeigt=1.4;return 1;}
 function abfangen(e,n){const z=e.n82;if(!z?.masken?.length)return n;let i=z.mlp.length-1;if(i<0)return n;z.mlp[i]-=n;const o=z.masken[i];o.userData.hieb=uhr;api.funken(o.position.clone().setY(o.position.y-.9),0xb79a6c,8);if(z.mlp[i]<=0){z.mlp.pop();z.masken.pop();splittern(o);if(!z.masken.length){z.haltung=0;setze(z,'taumel','Taumel');}}return Math.round(n*.12);}
 const Y=ysolde(T,{...H,H0,P,IM,kreis,bahn,ring,platz,ablauf,treffe,glatt,frei,leer:()=>leer(),uhr:()=>uhr,drin});
 return {bauen,leer,probe,weltTick,bemerkt,wecken,vor,waehle,gang,schlag,ruhe,gefallen,schutz,abfangen,gruppe:g,P,Y};
}
