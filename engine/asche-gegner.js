// Gegner der Aschefelder (Gebiet 4, Entwurf): Werte, Plätze, Verhalten. Gefallene Soldaten, Maskenträger, Aschehunde,
// Klagender Trommler, Der Ungesehene, Streitross und Aschenkrähen (Bild und Stoff: ross-schwarm.js) und der freiwillige Boss Der Hohle Anführer. Ysolde steht in ysolde.js.
// Grundlage (Zustände, Treffer, Ansagen) ist totenweg-gegner.js, Zeichen am Boden kommen aus wald-gegner.js, Bewegungen aus asche-gegner-plan.js.
import {ORTE as FELD} from './asche-plan.js';
import {YSOLDE_ART,YSOLDE_ANGRIFF,YSOLDE_ORT,ysolde} from './ysolde.js';
import {hohlerTick} from './hohler-stoff.js';
import {STURM,schwaermeBauen} from './ross-schwarm.js';
import {feuerBauen} from './ross-feuer.js';
import {YSOLDE3_ART,YSOLDE3_ANGRIFF,YSOLDE3_ORT,ysolde3} from './ysolde3.js';
const PI=Math.PI,{sin,cos,hypot,min,max,atan2,random,abs,floor}=Math,W0=-PI/2;
const H0=FELD.hohler;
export const ASCHE_ART={
 soldat:{name:'Gefallener Soldat',hp:340,h:2.02,v:1.55,vz:.95,steht:4,asche:150},
 maske:{name:'Maskenträger',hp:190,h:1.94,v:3.1,vz:2.7,steht:2,asche:130},
 aschehund:{name:'Aschehund',hp:160,h:1.42,v:4.6,vz:5.0,steht:1,asche:95},
 trommler:{name:'Klagender Trommler',hp:300,h:2.10,v:1.35,vz:.85,steht:3,asche:210},
 ungesehen:{name:'Der Ungesehene',hp:220,h:2.12,v:1.75,vz:1.35,steht:2,asche:190},
 hohler:{name:'Der Hohle Anführer',hp:3300,h:5.7,v:1.95,vz:1.35,steht:12,asche:1900},
 versunken:{name:'Versunkener',hp:130,h:1.86,v:1.35,vz:.95,steht:1,asche:55},
 schuetze:{name:'Gefallener Schütze',hp:175,h:1.94,v:1.9,vz:1.28,steht:1,asche:150},
 fahne:{name:'Fahnenträger',hp:640,h:2.26,v:1.35,vz:1.15,steht:4,asche:420},
 // [V. 0.9.64] Zwei Gestalten, die keine Männer in Rüstung sind (Namen Entwurf)
 streitross:{name:'Herrenloses Streitross',hp:620,h:2.72,v:4.6,vz:.80,steht:5,asche:380},
 kraehen:{name:'Aschenkrähen',hp:230,h:1.9,v:3.6,vz:3,steht:2.4,asche:120},
 ...YSOLDE_ART,...YSOLDE3_ART,
};
export const ASCHE_BOSSE=['hohler','ysolde','ysolde3'];
export const ASCHE_ANGRIFF={
 soldat:{Attack:{r:3.0,w:.27,s:40,l:.5,ab:1.5,bis:3.4,k:1.5,rat:'Speerstoß · zur Seite!'},Schild:{r:1.7,w:.75,s:24,l:.5,bis:1.7,k:1.3,rat:'Schildstoß · zurückweichen!'}},
 maske:{Attack:{r:2.0,w:.85,s:26,s2:30,l:.7,bis:2.5,k:.6,rat:'Zwei Schnitte · zweimal ausweichen!'},Sprung:{r:1.5,w:.6,s:38,l:3.4,ab:2.5,bis:5.2,k:.8,rat:'Satz · seitlich ausweichen!'}},
 aschehund:{Attack:{r:1.55,w:.65,s:24,l:.6,bis:2.0,k:1.2,rat:'Biss · zurückweichen!'},Sprung:{r:1.15,w:.6,s:32,l:4.0,ab:2.2,bis:5.4,k:1.6,rat:'Sprung · zur Seite!'}},
 trommler:{Attack:{r:0,w:0,s:36,l:0,ab:2.4,bis:9,k:2.6,rat:'Trommelschlag · durch die Welle ausweichen!'},Segen:{r:0,w:0,s:0,l:0,bis:14,k:1.4,rat:'Er treibt die anderen an!',fern:true},Stoss:{r:2.2,w:1.1,s:30,l:.4,bis:2.3,k:1.4,rat:'Beide Schlägel · zurückweichen!'}},
 ungesehen:{Attack:{r:2.3,w:1.0,s:46,l:1.2,bis:3.1,k:2.0,rat:'Umklammerung · weg!'}},
 hohler:{Attack:{r:4.0,w:1.15,s:50,l:.7,bis:4.2,k:.8,rat:'Stangenhieb · zurückweichen!'},Stich:{r:2.9,w:.32,s:56,l:3.5,ab:3.2,bis:6.9,k:.9,rat:'Langer Stich · zur Seite!'},Doppel:{r:3.7,w:.75,s:42,s2:48,l:.8,bis:4.0,k:1.0,rat:'Erst oben, dann quer · zweimal ausweichen!'},
  Wurf:{r:0,w:0,s:40,l:0,ab:3.2,bis:15,k:.9,rat:'Maskenwurf · sie kommt zurück!',fern:true},Kreis:{r:3.8,w:PI,s:46,l:0,bis:3.7,k:.9,rat:'Mantelkreis · weg von ihm!'},Ruf:{r:0,w:0,s:0,l:0,k:.5,rat:'Die Masken lösen sich · erst sie zerschlagen!',fern:true},
  Umarmen:{r:3.6,w:PI,s:52,l:0,k:1.0,clip:'Ruf',rat:'Sie zieht dich zu sich · dagegen laufen!'},Schritte:{r:0,w:0,s:38,l:0,k:.8,clip:'Ruf',rat:'In Bewegung bleiben!',fern:true}},
 versunken:{Attack:{r:1.55,w:.75,s:20,l:.4,bis:1.8,k:1.3,rat:'Griff nach den Beinen · zurückweichen!'},Sturz:{r:1.0,w:.6,s:28,l:2.3,ab:1.7,bis:3.7,k:1.8,rat:'Er wirft sich nach vorn · zur Seite!'}},
 schuetze:{Attack:{r:0,w:0,s:38,l:0,ab:2.3,bis:14,k:.2,rat:'Bolzen · aus der Linie!',fern:true},Kolben:{r:1.7,w:.7,s:22,l:.4,bis:1.9,k:1.4,rat:'Kolbenstoß · zurückweichen!'}},
 fahne:{Attack:{r:3.4,w:1.0,s:44,l:.5,bis:3.5,k:1.4,rat:'Das Banner schwingt · zurückweichen!'},Stich:{r:2.7,w:.30,s:50,l:1.5,ab:2.6,bis:4.6,k:1.5,rat:'Stoß mit der Spitze · zur Seite!'},Ruf:{r:0,w:0,s:0,l:0,bis:99,k:1.6,rat:'Er ruft die Gefallenen zurück · unterbrich ihn!',fern:true}},
 streitross:{Attack:{r:2.9,w:.80,s:46,l:.5,bis:3.3,k:1.5,rat:'Es bäumt sich auf · weg von den Hufen!'},Tritt:{r:2.8,w:.62,s:40,l:0,bis:2.7,k:1.1,rat:'Es schlägt nach hinten aus!'}},
 kraehen:{Attack:{r:2.25,w:PI,s:15,s2:17,l:0,bis:2.3,k:1.7,rat:'Schnäbel und Krallen · heraus aus dem Schwarm!'}},
 ...YSOLDE_ANGRIFF,...YSOLDE3_ANGRIFF,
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
 // [V. 0.9.55] Mehr Gegner in Gruppen. Versunkene liegen im Schlamm, Schützen stehen hinter den Reihen, Fahnenträger halten sie zusammen
 // Aschenrand
 ['versunken',728.4,6.2,{ry:-2,gr:'v0'}],['versunken',730.6,7.8,{ry:2.6,gr:'v0'}],['versunken',726,6.3,{ry:.6,gr:'v0'}],['versunken',732.4,5.6,{ry:-.9,gr:'v0'}],
 ['schuetze',745.2,-3.8,{ry:W0,gr:'r1'}],['schuetze',745.8,.6,{ry:W0,gr:'r1'}],
 // Weg zum Kreis der Spuren, Weg zum Wagenzug
 ['versunken',720.4,-11.5,{ry:.4,gr:'v1'}],['versunken',722.4,-16.6,{ry:-1.2,gr:'v1'}],['versunken',723.4,-18.4,{ry:2.2,gr:'v1'}],
 ['aschehund',734,11,{ry:-2.4,gr:'h4'}],['aschehund',738.2,13,{ry:-2.4,gr:'h4'}],['aschehund',736.5,12,{ry:-2.2,gr:'h4'}],
 // Gabelung Nord: das erste Banner
 ['fahne',770.4,-7.6,{ry:-2.0,gr:'f1'}],['soldat',766.8,-7.2,{ry:-2.0,gr:'f1'}],['soldat',767.8,-9.2,{ry:-2.0,gr:'f1'}],['soldat',768.8,-11.0,{ry:-2.0,gr:'f1'}],['schuetze',774.0,-7.8,{ry:-2.0,gr:'f1'}],
 // Gräberfeld
 ['aschehund',773.3,-31.1,{ry:.6,gr:'h5'}],['aschehund',775.6,-29.8,{ry:.4,gr:'h5'}],['aschehund',771.1,-32.5,{ry:.6,gr:'h5'}],
 ['versunken',782.6,-24.6,{ry:.5,gr:'v2'}],['versunken',785.0,-26.0,{ry:-1.4,gr:'v2'}],['versunken',783.4,-28.0,{ry:2.8,gr:'v2'}],['versunken',787.0,-24.2,{ry:1.7,gr:'v2'}],['versunken',780.4,-26.8,{ry:-.4,gr:'v2'}],
 ['schuetze',796.8,-22.4,{ry:W0,gr:'r2'}],['schuetze',797.4,-16.6,{ry:W0,gr:'r2'}],
 ['maske',800.6,-9.4,{ry:W0,gr:'m4'}],['maske',801.4,-7.0,{ry:W0,gr:'m4'}],['maske',803.6,-9.6,{ry:W0,gr:'m4'}],
 // Laufgraben
 ['versunken',769.6,11.0,{ry:-1,gr:'v3'}],['versunken',772.2,11.8,{ry:2,gr:'v3'}],['versunken',774.4,10.8,{ry:.4,gr:'v3'}],['schuetze',785.2,16.4,{ry:-1.9,gr:'g1'}],['schuetze',796.6,17.4,{ry:W0,gr:'g2'}],
 // Hinter dem Heerlager
 ['versunken',837.4,4.2,{ry:-2,gr:'v4'}],['versunken',840.0,6.0,{ry:.8,gr:'v4'}],['versunken',835.8,6.6,{ry:2.4,gr:'v4'}],['versunken',841.4,3.6,{ry:-.6,gr:'v4'}],
 ['fahne',865.8,1.4,{ry:W0,gr:'r3'}],['schuetze',866.6,-2.0,{ry:W0,gr:'r3'}],['schuetze',867.0,4.8,{ry:W0,gr:'r3'}],
 // Am Lazarett
 ['versunken',842.2,-8.6,{ry:.2,gr:'v5'}],['versunken',844.4,-8.2,{ry:-1.2,gr:'v5'}],['versunken',841.1,-13.4,{ry:2.6,gr:'v5'}],['versunken',842.8,-15.9,{ry:.9,gr:'v5'}],
 // Straße der Masken: das letzte Aufgebot
 ['versunken',855.8,19.2,{ry:-2,gr:'v6'}],['versunken',858.2,20.6,{ry:1.2,gr:'v6'}],['versunken',856.6,22.4,{ry:-.3,gr:'v6'}],
 ['fahne',866.4,26.4,{ry:-2.4,gr:'f2'}],['soldat',862.6,24.2,{ry:-2.4,gr:'f2'}],['soldat',864.6,23.0,{ry:-2.4,gr:'f2'}],['schuetze',868.8,25.0,{ry:-2.4,gr:'f2'}],['schuetze',865.4,28.8,{ry:-2.4,gr:'f2'}],
 // Dritte Gestalt von Ysolde: kommt erst, wenn sie gerufen wird (steht ganz hinten, damit alte Spielstände ihre Nummern behalten)
 YSOLDE3_ORT,
 // [V. 0.9.64] Streitrösser und Krähen
 ['streitross',764.4,1.2,{ry:-1.2}],['streitross',826.5,.4,{ry:-1.9}],
 ['kraehen',728.6,-9.4,{ry:0,gr:'k0'}],['kraehen',745.4,10.4,{ry:0,gr:'k1'}],['kraehen',803.2,-19.2,{ry:0,gr:'k2'}],['kraehen',857.2,8.2,{ry:0,gr:'k3'}],
];
export const ASCHE_KLANG={soldat:['soldat',1],maske:['maske',1],aschehund:['aschehund',1],trommler:['trommler',1],ungesehen:['ungesehen',1],hohler:['hohler',1],ysolde:['ysolde',1],ysolde3:['ysolde3',1],versunken:['versunken',1],schuetze:['schuetze',1],fahne:['fahne',1],streitross:['streitross',1],kraehen:['kraehen',1]};
export const ASCHE_EXTRA={streitross:['huf'],kraehen:['kraehen_fluegel'],trommler:['trommel'],hohler:['hohler_soldat','hohler_kind','hohler_mutter','hohler_riss','trommel','hohler_wurf'],ysolde:['ysolde_glocke','ysolde_seil','ysolde_wandel','ysolde3_schwingen','ysolde_chor'],ysolde3:['ysolde3_laeuten','ysolde3_schrei','ysolde3_schwingen','ysolde3_schwung','ysolde3_wucht','ysolde3_sturz','ysolde3_feder','ysolde3_aufstieg','ysolde_chor'],soldat:['schild'],ungesehen:['spur'],versunken:['schlamm'],schuetze:['bolzen','spannen'],fahne:['banner']};
export const ASCHE_GROSS=['trommler','fahne','streitross',...ASCHE_BOSSE];
const LEIB={soldat:.95,maske:.85,aschehund:.95,trommler:1.15,ungesehen:.95,hohler:1.25,ysolde:1.75,ysolde3:2.0,versunken:.8,schuetze:.9,fahne:1.1,streitross:1.25,kraehen:0},STEHT=new Set(['gang','angriff','taumel','treffer','stimme','laden']);
const REVIER={soldat:15,maske:16,aschehund:20,trommler:13,ungesehen:15,hohler:40,ysolde:40,ysolde3:60,versunken:13,schuetze:17,fahne:18,streitross:26,kraehen:20},DREH={versunken:.55,schuetze:.9,fahne:.6,soldat:.55,trommler:.55,maske:1.1,aschehund:1.1,ungesehen:.6,hohler:.7,ysolde:.7,ysolde3:1.1};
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
 const g=new T.Group();g.name='Asche-Kampf';let gebaut=false,uhr=0,ohr=0,wiederT=1;const held=()=>api.held().position,bod=(x,z)=>api.boden(x,z),drin=()=>held().x>660;
 const P={spuren:[],masken:[],bolzen:[]};let spurN=0,S=null,F=null;
 const bild=(b,h,z)=>{const c=document.createElement('canvas');c.width=b;c.height=h;z(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 // Holzmaske: gewölbt, aufgemalte Tränen, Riss
 function maskenForm(){const N=8,M=11,p=[],u=[],ix=[],f=(a,b)=>{const x=(a-.5)*2,y=(b-.5)*2,r=Math.sqrt(max(0,1-(abs(y)**2.6)*(y>0?.96:.86))),w=x*r*(y>0?1-.2*y:1);return [w*.17,-y*.24,-.10*w*w-.05*y*y+.045*Math.exp(-((x/.16)**2))*max(0,min(1,(y+.35)/.55))*(y<.22?1:max(0,1-(y-.22)*7))];};
  for(let j=0;j<=M;j++)for(let i=0;i<=N;i++){p.push(...f(i/N,j/M));u.push(i/N,1-j/M);}for(let j=0;j<M;j++)for(let i=0;i<N;i++){const a=j*(N+1)+i;ix.push(a,a+N+1,a+1,a+1,a+N+1,a+N+2);}const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(ix);q.computeVertexNormals();return q;}
 const maskenBild=()=>bild(128,192,(q,b,h)=>{q.fillStyle='#a08f74';q.fillRect(0,0,b,h);for(let i=0;i<260;i++){q.fillStyle=`rgba(${i%3?'60,44,30':'205,190,160'},${.05+.10*random()})`;q.fillRect(random()*b,random()*h,1+random()*2,10+random()*50);}for(const s of [-1,1]){q.fillStyle='rgba(150,56,18,.8)';q.fillRect(b/2+s*b*.19-3,h*.46,6,h*.34);q.fillRect(b/2+s*b*.30-2,h*.46,4,h*.26);q.fillStyle='#080605';q.beginPath();q.ellipse(b/2+s*b*.20,h*.40,b*.10,h*.042,s*.2,0,7);q.fill();}q.beginPath();q.ellipse(b/2,h*.75,b*.18,h*.027,0,0,7);q.fill();q.strokeStyle='#17100b';q.lineWidth=1.6;q.beginPath();q.moveTo(b*.62,0);q.lineTo(b*.68,h*.14);q.lineTo(b*.61,h*.28);q.lineTo(b*.66,h*.42);q.stroke();});
 function bauen(){if(gebaut)return;gebaut=true;api.scene.add(g);
  const sohle=new T.PlaneGeometry(.30,.52);sohle.rotateX(-PI/2);const m0=bild(64,112,(q,b,h)=>{q.filter='blur(2px)';q.fillStyle='#fff';q.beginPath();q.ellipse(b*.5,h*.66,b*.20,h*.20,0,0,7);q.fill();q.beginPath();q.ellipse(b*.5,h*.38,b*.26,h*.15,0,0,7);q.fill();for(let i=0;i<5;i++){q.beginPath();q.ellipse(b*(.27+i*.115),h*(.20-.03*sin(i*.8)),b*.055,h*.05,0,0,7);q.fill();}});
  for(let i=0;i<20;i++){const o=new T.Mesh(sohle,new T.MeshBasicMaterial({color:0x040506,map:m0,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}));P.spuren.push(o);}
  const mf=maskenForm(),mm=new T.MeshStandardMaterial({map:maskenBild(),roughness:.75,side:T.DoubleSide,name:'Maske'});api.stoff82?.(mm);for(let i=0;i<8;i++){const o=new T.Mesh(mf,mm);P.masken.push(o);}
  // Bolzen: Schaft, Spitze, ein kurzer Glutfaden dahinter
  {const b=new T.BoxGeometry(.035,.035,.62),c=[],n=b.attributes.position.count;for(let i=0;i<n;i++)c.push(...(b.attributes.position.getZ(i)>0?[.55,.5,.46]:[.10,.07,.05]));b.setAttribute('color',new T.Float32BufferAttribute(c,3));const bm=new T.MeshStandardMaterial({vertexColors:true,roughness:.6,name:'Bolzen'}),f=new T.PlaneGeometry(.10,2.6);f.rotateX(-PI/2);f.translate(0,0,-1.55);const fm=new T.MeshBasicMaterial({map:bild(16,128,(q,b,h)=>{const v=q.createLinearGradient(0,h,0,0);v.addColorStop(0,'rgba(255,150,70,.9)');v.addColorStop(.35,'rgba(210,80,26,.35)');v.addColorStop(1,'rgba(120,30,8,0)');q.fillStyle=v;q.fillRect(b*.3,0,b*.4,h);}),transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,name:'Bolzenspur'});for(let i=0;i<8;i++){const o=new T.Mesh(b,bm);o.add(new T.Mesh(f,fm));P.bolzen.push(o);}}
  for(const l of Object.values(P))for(const o of l){o.visible=false;o.userData.t=-1;o.userData.ohneSchatten82=true;o.renderOrder=l===P.spuren?1:0;g.add(o);}
  S=schwaermeBauen(T,{scene:g,boden:bod,wirbel:(...a)=>api.wirbel?.(...a)});
  F=feuerBauen(T,{scene:g,figur:k=>api.figur?.(k)});Y.bauen(g);Y3.bauen(g);}
 const frei=l=>l.find(o=>o.userData.t<0),aus=o=>{o.visible=false;o.userData.t=-1;};
 function leer(){wache.length=0;if(!gebaut)return;for(const l of Object.values(P))for(const o of l)aus(o);SICHT.zeigt82.value=0;S?.leer();Y.leer();Y3.leer();}
 function probe(an,o){if(!gebaut)bauen();for(const l of Object.values(P))for(const m of l){m.visible=an;if(an)m.position.set(o.x,o.y+.1,o.z);}S.probe(an,o);F.probe(an,o);Y.probe(an,o);Y3.probe(an,o);if(!an)leer();}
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
  for(const o of P.bolzen){const u=o.userData;if(u.t<0)continue;u.t+=dt;if(u.steckt){if(u.t>2.2)aus(o);continue;}
   let l=min(.6,28*dt);const x0=o.position.x,z0=o.position.z;u.l+=28*dt;const x=u.x+sin(u.w)*u.l,z=u.z+cos(u.w)*u.l,b=bod(x,z);o.position.set(x,o.position.y+(b+1.12-o.position.y)*min(1,dt*9),z);o.rotation.y=u.w;
   const vor=(q.x-u.x)*sin(u.w)+(q.z-u.z)*cos(u.w),seite=abs((q.x-u.x)*cos(u.w)-(q.z-u.z)*sin(u.w));
   if(!u.hat&&seite<.46&&vor>u.l-28*dt-.35&&vor<u.l+.35&&api.treffbar()){u.hat=true;api.schaden(u.s,new V(u.x,q.y,u.z));aus(o);continue;}
   if(u.l>u.weit||api.versperrt(x,z)){u.steckt=true;u.t=0;o.children[0].visible=false;o.position.set(x0,bod(x0,z0)+.16,z0);o.rotation.x=.5;api.wirbel?.(x0,bod(x0,z0),z0,3,.5);}}
  for(let i=wache.length-1;i>=0;i--){const w=wache[i];w.t-=dt;if(w.t>0)continue;wache.splice(i,1);auferstehen(w.e,w.von);}
  F.tick(dt,uhr,api.gegner().filter(e=>e.art82==='streitross'||e.art82==='hohler'),q);schwarmTick(dt,q);Y.tick(dt,uhr);Y3.tick(dt,q);
  // Floh der Held oder fiel er vor dem wahren Ende, beginnt der Kampf wieder bei der ersten Gestalt
  if((wiederT-=dt)<=0){wiederT=1;const l=api.gegner(),e1=l.find(o=>o.art82==='ysolde');if(e1&&e1.life<=0&&!api.hat?.('asche.ysolde')&&Y3.ruhig()&&!(l.find(o=>o.art82==='ysolde3')?.life<=0))api.beleben?.(e1);}
 }
 function schuss(e,w,s){const o=frei(P.bolzen);if(!o)return;const a=e.g.position;Object.assign(o.userData,{t:0,l:.7,w,s,weit:15,x:a.x,z:a.z,hat:false,steckt:false});o.children[0].visible=true;o.rotation.set(0,w,0,'YXZ');o.position.set(a.x+sin(w)*.7,a.y+1.42,a.z+cos(w)*.7);o.visible=true;}
 // ---------- Das Banner ruft ----------
 // Jeder Gefallene seiner Gruppe steht genau einmal wieder auf. Fällt der Träger, fallen sie mit ihm
 const wache=[],HOCH=new Set(['soldat','schuetze','maske','versunken']);
 const tote=e=>api.gegner().filter(o=>o!==e&&o.o82?.gr===e.o82?.gr&&HOCH.has(o.art82)&&o.life<=0&&!o.auf82&&!o.ruft82&&hypot(o.g.position.x-e.g.position.x,o.g.position.z-e.g.position.z)<16);
 function auferstehen(o,von){o.ruft82=false;if(!von||von.life<=0||o.life>0||!drin())return;const x=o.g.position.x,z=o.g.position.z,n=api.beleben(o);if(!n)return;n.auf82=true;n.life=Math.round(n.hp*.6);n.g.position.set(x,bod(x,z),z);const q=held();n.g.rotation.y=atan2(q.x-x,q.z-z);n.n82=null;const y=zu(n);y.gier=5;setze(y,'auftritt',daten(n,'Aufstehen').d||n.art82==='versunken'?(n.art82==='versunken'?'Auftritt':'Aufstehen'):'Auftritt');y.auf=y.clip;n.g.visible=true;
  klang(n,'ruf',.3,.86);api.klang2('schlamm',.45,x,z);api.wirbel?.(x,bod(x,z),z,12,1);api.funken(new V(x,bod(x,z)-.4,z),0xc0561f,10);}
 function splittern(o){const p=o.position;api.funken(p.clone().setY(p.y-.9),0x8d7a5c,14);api.klang2('hohler_riss',.4,p.x,p.z);Object.assign(o.userData,{t:0,art:'splitter',v:new V((random()-.5)*3,2.4,(random()-.5)*3)});}

 // ---------- Sturm auf einer Bahn: Streitross und Aschenkrähen ----------
 const LINIEN=new Set();
 const bahnLang=(e,w,weit)=>{const a=e.g.position;let s=0;for(let i=.4;i<=weit;i+=.4){if(!api.wegFrei(e,a.x+sin(w)*i,a.z+cos(w)*i))break;s=i;}return s;};
 function sturmAn(e,z){const X=STURM[e.art82],a=e.g.position,q=held(),w=atan2(q.x-a.x,q.z-a.z);z.winkel=w;z.runde++;z.weit=min(X.weit,hypot(q.x-a.x,q.z-a.z)+5.5);setze(z,'anlauf',e.art82==='streitross'?'Scharren':'Anlauf');klang(e,'ruf',e.art82==='streitross'?.5:.34);
  z.linie=api.warnung?.neu({x:a.x,z:a.z,w,bahn:true,r:z.weit,breite:X.breite,wie:X.wie,kraft:1});LINIEN.add(e);}
 function sturmVor(e,z,dt,busy,d){const art=e.art82,X=STURM[art],a=e.g.position,q=held(),ross=art==='streitross';
  if(z.linie&&z.z!=='anlauf'){api.warnung?.weg(z.linie,z.z==='sturm');z.linie=null;}
  if(z.z==='anlauf'){if(z.t<X.ansage*.6){const w=atan2(q.x-a.x,q.z-a.z);let k=w-z.winkel;k=atan2(sin(k),cos(k));z.winkel+=k*min(1,dt*5);}
   let k=z.winkel-e.g.rotation.y;k=atan2(sin(k),cos(k));e.g.rotation.y+=k*min(1,dt*9);if(z.linie){z.linie.x=a.x;z.linie.z=a.z;z.linie.w=z.winkel;z.linie.v=min(1,z.t/X.ansage);}
   if(ross&&z.t>.18+(z.scharr||0)*.42&&(z.scharr||0)<2){z.scharr=(z.scharr||0)+1;api.klang2('huf',.4,a.x,a.z);api.wirbel?.(a.x+sin(z.winkel)*.9,a.y,a.z+cos(z.winkel)*.9,6,.7);}
   e.wind=true;e.strike760={hint:X.rat};if(z.t>=X.ansage){z.scharr=0;setze(z,'sturm',ross?'Galopp':'Sturm',1.55);z.weg=0;z.hat=false;z.huf=0;e.g.rotation.y=z.winkel;klang(e,'hieb',ross?.5:.36);if(ross)api.beben(.10);}return true;}
  if(z.z==='sturm'){let s=X.v*min(1,.45+z.t*3)*dt;e.wind=!z.hat;e.strike760={hint:X.rat};
   while(s>0){const w=min(.2,s);s-=w;if(!schritt(e,a.x+sin(z.winkel)*w,a.z+cos(z.winkel)*w)){api.aufBoden(e.g);if(ross&&z.weg>1.5){api.beben(.26);api.wirbel?.(a.x+sin(z.winkel),a.y,a.z+cos(z.winkel),20,1.3);klang(e,'weh',.5,.9);z.kalt=1.2;setze(z,'taumel','Taumel');}else setze(z,'auslauf',ross?'Galopp':'Idle');return true;}z.weg+=w;
    const x=q.x-a.x,y=q.z-a.z,vor=x*sin(z.winkel)+y*cos(z.winkel),quer=abs(x*cos(z.winkel)-y*sin(z.winkel));if(!z.hat&&quer<X.breite*.5+.12&&vor>-X.treffer&&vor<X.treffer+(ross?.45:0)&&api.treffbar()&&api.sicht(a.x,a.z,q.x,q.z)){z.hat=true;if(api.schaden(round(X.s*(e.segen82>0?1.25:1)),a))api.stoss(new V(q.x-sin(z.winkel),q.y,q.z-cos(z.winkel)),X.stoss);}}
   api.aufBoden(e.g);if(ross&&(z.huf-=dt)<=0){z.huf=.155;api.klang2('huf',.42,a.x,a.z);api.wirbel?.(a.x-sin(z.winkel)*.8,a.y,a.z-cos(z.winkel)*.8,5,.8);api.beben(.035*max(0,1-d/12));}
   if(z.weg>=z.weit)setze(z,'auslauf',ross?'Galopp':'Idle',1.1);return true;}
  if(z.z==='auslauf'){e.recover541=true;const v=X.v*.62*max(0,1-z.t/X.brems);if(ross&&v<2.2)geh(z,v>.2?'Walk':'Idle',1.6);else z.tempo=ross?max(.45,1.2*(1-z.t/X.brems)):1;if(v>.2&&schritt(e,a.x+sin(z.winkel)*v*dt,a.z+cos(z.winkel)*v*dt))api.aufBoden(e.g);if(z.t>=X.aus){z.kalt=X.k*(.8+random()*.5);setze(z,'gang',ross?'Walk':'Idle');}return busy;}
  return undefined;}
 // Das Ross läuft Bögen um den Helden und schaut dabei nach vorn, nie seitwärts. Dann dreht es sich ein und greift an
 function rossGang(e,z,dt,busy,d,vorn){const g0=e.g,a=g0.position,q=held();
  if(!busy&&z.kalt<.5&&d<2.5&&vorn<-.35){beginne(e,z,'Tritt');z.los=true;z.winkel=g0.rotation.y+PI;return true;}
  let x,y,v,dreh;const bereit=!(z.kalt>0)&&!busy;
  if(bereit&&d<13.5){x=q.x;y=q.z;v=d>3.1?1.5:0;dreh=1.7;
   if(vorn>.93&&d<3.1){beginne(e,z,'Attack');return true;}
   if(vorn>.96&&d>4.2&&api.sicht(a.x,a.z,q.x,q.z)&&bahnLang(e,atan2(q.x-a.x,q.z-a.z),d+1.5)>=d-.6){sturmAn(e,z);return true;}}
  else{const wk=atan2(a.x-q.x,a.z-q.z),F=platz(e,wk+(z.runde%2?.62:-.62),d>13?5.4:5.7)||platz(e,wk+(z.runde%2?-.62:.62),5.2);[x,y]=F||[q.x,q.z];v=ASCHE_ART.streitross.v*(e.hetze82>0?1.2:1);dreh=1.15;}
  let k=atan2(x-a.x,y-a.z)-g0.rotation.y;k=atan2(sin(k),cos(k));g0.rotation.y+=max(-dt*dreh*2.4,min(dt*dreh*2.4,k));z.kurve=(z.kurve||0)+(k-(z.kurve||0))*min(1,dt*4);
  let tempo=0;if(v>0){const s=v*max(.35,1-abs(k)*.45),w=g0.rotation.y;if(schritt(e,a.x+sin(w)*s*dt,a.z+cos(w)*s*dt)){api.aufBoden(g0);tempo=s;}else tempo=lauf(e,x,y,s*.8,dt);}
  z.v=(z.v||0)+(tempo-(z.v||0))*min(1,dt*6);if(z.v>2.3){geh(z,'Galopp',max(.62,min(1.3,z.v/6.7)));if((z.huf=(z.huf||0)-dt)<=0){z.huf=.26;api.klang2('huf',.16*max(.2,1-d/18),a.x,a.z);}}else if(z.v>.25||abs(k)>.3)geh(z,'Walk',max(.9,min(2.2,z.v/ASCHE_ART.streitross.vz)));else geh(z,'Idle',1);
  return busy;}
 // Der Schwarm: Was der Gegner tut, bestimmt, wie die Krähen fliegen. Je weniger Leben, desto weniger Krähen
 function schwarmTick(dt,q){if(!S)return;const l=api.gegner();for(const e of S.traeger())if(!l.includes(e))e.life<=0?S.verlieren(e):S.los(e);
  for(const e of LINIEN)if(!e.n82?.linie||e.life<=0||!l.includes(e)){if(e.n82?.linie){api.warnung?.weg(e.n82.linie);e.n82.linie=null;}LINIEN.delete(e);}
  for(const e of l){if(e.art82!=='kraehen')continue;
   if(e.life<=0){S.verlieren(e);continue;}if(!e.g.visible){S.los(e);continue;}const z=zu(e),a=e.g.position,d=hypot(a.x-q.x,a.z-q.z);if(d>34){S.los(e);continue;}
   const art=z.z==='lauer'?'lauer':z.z==='anlauf'?'anlauf':z.z==='sturm'?'sturm':z.z==='angriff'?'hacken':z.z==='taumel'||z.z==='treffer'?'streu':z.z==='auftritt'?'auftritt':'kreis';
   S.fliegen(e,art,z.winkel||0,dt,e.life/e.hp,uhr);if(art!=='lauer'&&(z.fl=(z.fl||0)-dt)<=0){z.fl=.7+random()*.5;api.klang2('kraehen_fluegel',.22*max(.1,1-d/20),a.x,a.z);}if(art==='lauer'&&d<18&&(z.kr=(z.kr??2+random()*5)-dt)<=0){z.kr=5+random()*7;klang(e,'ruf',.12*max(.2,1-d/20),.96);}}
  S.tick(dt,uhr);}

 // ---------- Aufmerken ----------
 const imKampf=e=>e.art82&&e.life>0&&e.g.visible&&!still(e);
 function bemerkt(e,z,d,aggro){const q=held(),art=e.art82;if(api.amFeuer())return false;if(e.o82?.ruf)return !!z.gerufen;
  if(art==='ysolde')return Y.bemerkt(e);if(art==='hohler')return hypot(q.x-H0[0],q.z-H0[1])<7.6;
  if(art==='versunken')return d<4.4&&api.sicht(e.g.position.x,e.g.position.z,q.x,q.z);if(art==='kraehen')return d<7.2;if(art==='streitross')return aggro&&d<13;if(art==='schuetze')return aggro&&d<11;if(art==='fahne')return d<11&&api.sicht(e.g.position.x,e.g.position.z,q.x,q.z)||d<16&&api.gegner().some(o=>o!==e&&o.o82?.gr===e.o82?.gr&&imKampf(o));
  if(art==='ungesehen')return d<9;if(art==='trommler')return d<10.5||d<15&&api.gegner().some(o=>o!==e&&IM.has(o.art82)&&imKampf(o)&&hypot(o.g.position.x-e.x,o.g.position.z-e.z)<11);
  return aggro&&d<({aschehund:10,maske:8.2}[art]||8);}
 const IM=new Set(Object.keys(ASCHE_ART));
 function wecken(e,z){const art=e.art82,a=e.g.position;z.gier=4;const gr=e.o82?.gr;if(gr)for(const o of api.gegner())if(o!==e&&o.o82?.gr===gr&&IM.has(o.art82)&&o.life>0&&still(o))zu(o).warte=art==='versunken'?.25+random()*1.3:.12+random()*.5;
  if(art==='hohler'){setze(z,'kino','Lauer');return;}if(art==='ysolde'){Y.wecken(e,z);return;}if(art==='ysolde3'){Y3.wecken(e,z);return;}
  setze(z,'auftritt','Auftritt');if(art==='ungesehen')api.klang2('spur',.3,a.x,a.z);else klang(e,'ruf',.40);
  if(art==='versunken'){api.klang2('schlamm',.5,a.x,a.z);api.wirbel?.(a.x,a.y,a.z,7,.7);}if(art==='fahne'){z.gebet=6;api.titel?.('FAHNENTRÄGER','Solange das Banner steht, stehen sie wieder auf');}}
 function maskenWeg(z){for(const o of z.masken||[])if(o.userData.t>=0&&o.userData.art==='schutz')splittern(o);z.masken=null;}
 function ruhe(e){const z=e.n82;if(!z)return;if(e.art82==='hohler'){maskenWeg(z);api.kampf?.('hohler',false);e.g.visible=true;}if(e.art82==='ysolde')Y.ruhe(e,z);if(e.art82==='ysolde3')Y3.ruhe(e,z);}

 // ---------- Eigene Zustände ----------
 function vor(e,z,dt,busy,aggro,d){
  const art=e.art82,a=e.g.position,q=held();if(!gebaut)bauen();
  if(z.zeigt>0)z.zeigt=max(0,z.zeigt-dt*.9);
  if(STURM[art]){const v=sturmVor(e,z,dt,busy,d);if(v!==undefined)return v;}
  if(d<LEIB[art]&&STEHT.has(z.z)){const w=d>.05?atan2(a.x-q.x,a.z-q.z):e.g.rotation.y+PI,s=min(LEIB[art]-d,dt*2.4);if(!schritt(e,a.x+sin(w)*s,a.z+cos(w)*s)||d<LEIB[art]*.6)api.stoss(d>.05?a:new V(q.x-sin(e.g.rotation.y),0,q.z-cos(e.g.rotation.y)),.1);}
  if(art==='ysolde')return Y.vor(e,z,dt,busy,d);if(art==='ysolde3'){const v=Y3.vor(e,z,dt,busy,d);if(v!==undefined)return v;}
  if(z.z==='lauer'){
   // Man hört ihn, bevor man ihn sieht
   if(art==='trommler'&&d<26){const s=floor((uhr+e.i*.7)/2);if(s!==z.takt){z.takt=s;api.klang2('trommel',.12+.22*max(0,1-d/26),a.x,a.z);}}
   if(art==='ungesehen'&&d<16){ // zieht seinen Kreis, nur die Spuren verraten ihn
    z.w0=(z.w0??random()*6)+dt*.36;const x=e.x+cos(z.w0)*2.6,zz=e.z+sin(z.w0)*2.6;const s=lauf(e,x,zz,1.1,dt);if(s>.1){e.g.rotation.y=atan2(-sin(z.w0),cos(z.w0));geh(z,'Walk',.7);}spuren(e,z);}
   return undefined;}
  if(art==='ungesehen'){spuren(e,z);if(z.z==='angriff')z.zeigt=z.t<z.schlag?.25+.75*min(1,z.t/.6):1;if(z.z==='treffer'||z.z==='taumel')z.zeigt=1.2;}
  if(art==='hohler')return anfuehrer(e,z,dt,busy,d);
  if(z.auf&&z.z==='auftritt'){if(z.t>=dauer(e,z.auf)-.04){z.auf=null;z.kalt=.5;setze(z,'gang','Idle');}return busy;}
  // Die Schusslinie wandert mit, bis er die Luft anhält. Danach gilt sie
  if(art==='schuetze'&&z.z==='angriff'&&z.name==='Attack'){if(z.linie&&!z.tat){z.linie.v=min(1,z.t/z.schlagT);if(!z.los){z.linie.x=a.x;z.linie.z=a.z;z.linie.w=z.winkel;}else if(!z.fertig){z.fertig=true;api.klang2('spannen',.22,a.x,a.z);}}e.recover541=z.tat>0;}
  else if(z.linie){api.warnung?.weg(z.linie);z.linie=null;}
  if(z.z==='laden'){e.recover541=true;api.dreh(e.g,q.x,q.z,dt*.35);if(!z.neu&&z.t>.5){z.neu=true;api.klang2('spannen',.42,a.x,a.z);}if(z.t>=dauer(e,'Laden')-.05){z.neu=false;z.kalt=.25+random()*.5;setze(z,'gang','Idle');}return busy;}
  if(art==='fahne'&&z.z==='angriff'&&z.name==='Ruf'&&!z.gruft&&z.t>.35){z.gruft=true;for(const o of (z.wahl||[]))if(o.life<=0){const s=api.warnung?.neu({x:o.g.position.x,z:o.g.position.z,r:1.0,wie:['zeichen','glut'],dauer:3.2,held:true,kraft:.9});z.zeichen=[...(z.zeichen||[]),s];}}
  if(art==='fahne'&&z.z==='taumel'&&z.zeichen){for(const s of z.zeichen)api.warnung?.weg(s);z.zeichen=null;}
  return undefined;}
 function spuren(e,z){const a=e.g.position;if(!z.sp){z.sp=a.clone();z.fuss=1;return;}if(hypot(a.x-z.sp.x,a.z-z.sp.z)>.72){z.fuss=-z.fuss;spur(a.x,a.z,atan2(a.x-z.sp.x,a.z-z.sp.z),z.fuss);z.sp.copy(a);}}

 // ---------- Der Hohle Anführer ----------
 // Erst eine Maske, die kämpft wie ein Fremder. Dann reißt sie, und drei Stimmen streiten sich um die Rüstung
 function anfuehrer(e,z,dt,busy,d){
  const a=e.g.position,q=held();hohlerTick(dt,{wo:e.g,in:P.masken[0]?.parent,riss:z.zwei||z.z==='phase'&&z.p2?1:0,stimme:z.zwei?z.st:z.z==='phase'?(z.pst||0)-1:-1,schlag:z.z==='angriff'&&!z.tat?1:z.z==='phase'||z.z==='stimme'?.8:0});
  if(z.z==='kino'){z.fest=true;
   if(!z.k){z.k=1;api.stille?.();api.blick?.(new V(H0[0],2.2,H0[1]+2.4),5.6,.6);api.kampf?.('hohler',true,true);geh(z,'Auftritt',1);}
   if(z.k<2&&z.t>1){z.k=2;klang(e,'weh',.35,.7);}if(z.k<3&&z.t>2.9){z.k=3;api.beben(.22);api.klang2('trommel',.7,a.x,a.z);api.wirbel?.(a.x,a.y,a.z,14,1.1);api.titel?.('DER HOHLE ANFÜHRER','Hinter der Maske steht niemand');api.kampf?.('hohler',true);klang(e,'ruf',.55);}
   if(z.t>4.5){z.fest=false;z.kalt=.3;z.hx=H0[0];z.hz=H0[1];z.mn=2;setze(z,'gang','Idle');}return true;}
  if(z.z==='phase'){z.fest=true;
   if(!z.p1&&z.t>.4){z.p1=true;maskenWeg(z);klang(e,'weh',.6,.8);api.blick?.(new V(a.x,1.3,a.z),4.6,.5);}
   if(!z.p2&&z.t>1.5){z.p2=true;api.klang2('hohler_riss',.8,a.x,a.z);api.funken(a.clone().setY(a.y+.7),0x9a8765,18);}
   for(const [i,t] of [[0,2.0],[1,2.6],[2,3.15]])if(!(z.pst>i)&&z.t>t){z.pst=i+1;api.klang2(STIMMEN[i][1],.8,a.x,a.z);api.untertitel?.(STIMMEN[i][0]);}
   if(!z.p3&&z.t>3.6){z.p3=true;api.beben(.35);api.wirbel?.(a.x,a.y,a.z,22,1.7);api.titel?.('DER CHOR DER STIMMEN','Jede will ihn für sich');ring(a.x,a.z,0,9,9,{life:0},['seele','seele']);}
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
 const TAKT=2.9;let salve=0;
 function waehle(e,z,d,busy){const art=e.art82,X=A[art],geht=n=>d<X[n].bis&&d>=(X[n].ab||0);if(z.kalt>0)return null;
  if(art==='ysolde')return Y.waehle(e,z,d);if(art==='ysolde3')return Y3.waehle(e,z,d);if(art==='hohler')return hohlerWahl(e,z,d);
  if(art==='trommler'){if(d<2.2)return 'Stoss';if(!(z.gebet>0)&&api.gegner().some(o=>o!==e&&IM.has(o.art82)&&o.art82!=='trommler'&&imKampf(o)&&!(o.segen82>2)&&o.g.position.distanceTo(e.g.position)<11)){z.gebet=11;return 'Segen';}return !busy&&geht('Attack')?'Attack':null;}
  if(art==='fahne'){if(!(z.gebet>0)){const l=tote(e).slice(0,3);if(l.length){z.gebet=12;z.wahl=l;z.gruft=false;z.zeichen=null;return 'Ruf';}}return busy?null:geht('Attack')&&(d<2.6||z.runde%3!==1)?'Attack':geht('Stich')?'Stich':null;}
  if(art==='schuetze'){if(d<1.9)return busy?null:'Kolben';if(!geht('Attack')||uhr<salve||!api.sicht(e.g.position.x,e.g.position.z,held().x,held().z))return null;salve=uhr+.42;return 'Attack';}
  // Die Versunkenen kommen zu zweit gleichzeitig
  if(art==='versunken'){if(busy&&api.gegner().filter(o=>o!==e&&o.life>0&&o.wind).some(o=>o.art82!=='versunken')||api.gegner().filter(o=>o.art82==='versunken'&&o.life>0&&o.n82?.z==='angriff').length>1)return null;return geht('Attack')?'Attack':geht('Sturz')&&(z.runde+e.i)%2?'Sturz':null;}
  if(busy)return null;
  if(art==='kraehen'){const q=held(),a=e.g.position;return geht('Attack')?'Attack':d>3&&d<8.5&&bahnLang(e,atan2(q.x-a.x,q.z-a.z),d+1.5)>=d-.4?'Sturm':null;}
  if(art==='soldat'){const l=reihe(e),i=l.indexOf(e);if(d<1.6)return 'Schild';if(!geht('Attack'))return null;if(l.length>1){const n=floor(uhr/1.15)%l.length;if(n!==i)return null;}return 'Attack';}
  if(art==='maske'){const l=reihe(e),i=max(0,l.indexOf(e)),p=((uhr+i*TAKT/max(1,l.length))%TAKT)/TAKT;return p<.12?(geht('Attack')?'Attack':geht('Sprung')?'Sprung':null):null;}
  if(art==='aschehund'){if(api.trinkt?.()&&d<7&&d>1.8){z.gelegt=uhr;return 'Sprung';}return geht('Attack')?'Attack':geht('Sprung')&&(hinter(e)||z.runde%3===2)?'Sprung':null;}
  return geht('Attack')?'Attack':null;}
 const reihe=e=>{const gr=e.o82?.gr;return gr?api.gegner().filter(o=>o.o82?.gr===gr&&o.art82===e.art82&&o.life>0&&o.g.visible&&!still(o)):[e];};
 const hinter=e=>{const h=api.held(),a=e.g.position,q=h.position,l=hypot(a.x-q.x,a.z-q.z)||1;return ((a.x-q.x)*sin(h.rotation.y)+(a.z-q.z)*cos(h.rotation.y))/l<-.2;};

 function gang(e,z,dt,busy,aggro,d,heim){
  const g0=e.g,a=g0.position,q=held(),art=e.art82,W=ASCHE_ART[art],boss=ASCHE_BOSSE.includes(art),M=art==='ysolde'||art==='ysolde3'?FELD.ysolde:H0;
  if(boss&&hypot(q.x-M[0],q.z-M[1])>M[2]+4)z.gier=0;else if(boss)z.gier=4;
  if(art==='ungesehen'&&d<14)z.gier=max(z.gier,1);if(art==='trommler'&&d<16)z.gier=max(z.gier,1);
  const jagd=z.gier>0&&heim<REVIER[art]&&!api.amFeuer();
  if(!jagd){const l=hypot(z.hx-a.x,z.hz-a.z);if(l>.5){api.dreh(g0,z.hx,z.hz,dt*.7);const s=lauf(e,z.hx,z.hz,W.v*.7,dt);geh(z,s>.1?'Walk':'Idle',s>.1?s/W.vz:1);}else geh(z,'Idle',1);return busy;}
  const vorn=d<.45?1:((q.x-a.x)*sin(g0.rotation.y)+(q.z-a.z)*cos(g0.rotation.y))/d;
  if(art==='streitross')return rossGang(e,z,dt,busy,d,vorn);
  // Solange man ihn ansieht, steht er still
  if(art==='ungesehen'){const h=api.held(),sieht=((a.x-q.x)*sin(h.rotation.y)+(a.z-q.z)*cos(h.rotation.y))/max(.1,d);if(sieht>.55&&d>2.4&&!(z.wut>0)){z.starr=(z.starr||0)+dt;if(z.starr>5)z.wut=3;geh(z,'Idle',.25);api.dreh(g0,q.x,q.z,dt*.5);return busy;}z.starr=0;if(z.wut>0)z.wut-=dt;}
  api.dreh(g0,q.x,q.z,dt*(DREH[art]||.9));
  const w=(aggro||boss||art==='trommler'||art==='ungesehen')&&vorn>.88?waehle(e,z,d,busy):null;
  if(w==='Sturm'){sturmAn(e,z);return true;}
  if(w){beginne(e,z,w);if(w==='Attack'&&art==='schuetze'){z.schlagT=daten(e,'Attack').schlag;z.fertig=false;z.linie=api.warnung?.neu({x:a.x,z:a.z,w:z.winkel,bahn:true,r:13,breite:.92,wie:['bolzen','glut'],kraft:.95});}if(z.a.clip){z.clip=z.a.clip;}if(w==='Umarmen'){z.zieh=daten(e,'Ruf').schlag;z.schlag=z.zieh;api.klang2('hohler_mutter',.8,a.x,a.z);api.untertitel?.(STIMMEN[2][0]);}return !z.a.fern||busy;}
  let x=q.x,zz=q.z,s=e.hetze82>0?W.v*1.25:W.v,nah=1.4,clip='Walk',rueck=1;if(e.hetze82>0)e.hetze82-=dt;
  if(art==='soldat'){ // Schulter an Schulter: die Reihe rückt gemeinsam vor
   const l=reihe(e);nah=2.5;if(l.length>1){let mx=0,mz=0;for(const o of l){mx+=o.g.position.x;mz+=o.g.position.z;}mx/=l.length;mz/=l.length;const w2=atan2(q.x-mx,q.z-mz),i=l.indexOf(e)-(l.length-1)/2,R=2.6;x=q.x-sin(w2)*R+cos(w2)*i*1.85;zz=q.z-cos(w2)*R-sin(w2)*i*1.85;nah=0;if(!api.wegFrei(e,x,zz)){x=q.x;zz=q.z;nah=2.4;}}}
  else if(art==='maske'){ // tänzelt im Kreis, nach jedem Schlag ein Satz zurück
   const l=reihe(e),i=max(0,l.indexOf(e)),r=z.kalt>0?4.0:(z.runde||0)%2?2.0:3.1,wk=atan2(a.x-q.x,a.z-q.z)+(floor(uhr/TAKT/2)%2?.5:-.5)*(i%2?-1:1),F=platz(e,wk,r);if(F){[x,zz]=F;nah=0;}s=z.kalt>0?3.4:2.4;if(d<5&&!(z.kalt>0))clip='Kreis';}
  else if(art==='aschehund'){ // einer lenkt ab, der andere kommt von hinten
   const l=reihe(e),i=max(0,l.indexOf(e)),h=api.held().rotation.y,wk=i%2||l.length<2&&z.runde%2?h+PI+.4*sin(uhr*.8):h+.75*sin(uhr*.55+e.i),F=platz(e,wk,z.kalt>0?4.6:2.6);if(F){[x,zz]=F;nah=0;}s=z.kalt>.2||d>5?W.v:3.0;if(s<3.2)clip='Kreis';}
  else if(art==='trommler'){nah=0;if(d<5.5){x=a.x-(q.x-a.x)/d*2;zz=a.z-(q.z-a.z)/d*2;}else if(d<8.5){x=a.x;zz=a.z;}s=W.v;}
  else if(art==='versunken'){const l=api.gegner().filter(o=>o.art82===art&&o.life>0&&imKampf(o)&&hypot(o.g.position.x-q.x,o.g.position.z-q.z)<9),i=l.indexOf(e);nah=1.25;if(l.length>1&&d<6){const wk=atan2(a.x-q.x,a.z-q.z)+(i-(l.length-1)/2)*.42,F=platz(e,wk,z.kalt>.4?1.9:1.25);if(F){[x,zz]=F;nah=0;}}}
  else if(art==='schuetze'){ // hält Abstand, weicht rückwärts, sucht freie Sicht
   const l=reihe(e),i=max(0,l.indexOf(e)),frei_=api.sicht(a.x,a.z,q.x,q.z);nah=0;if(d<5.2){const wk=atan2(a.x-q.x,a.z-q.z);x=a.x+sin(wk)*2;zz=a.z+cos(wk)*2;rueck=-1;s=W.v*.8;if(!api.wegFrei(e,a.x+sin(wk)*.7,a.z+cos(wk)*.7)){const F=platz(e,wk+(i%2?.9:-.9),6);if(F)[x,zz]=F;rueck=1;}}
   else if(d>10||!frei_){x=q.x;zz=q.z;nah=frei_?8:2.5;}else{const wk=atan2(a.x-q.x,a.z-q.z)+.30*sin(uhr*.4+i*2.6),F=platz(e,wk,8);if(F){[x,zz]=F;s=1.1;}else{x=a.x;zz=a.z;}}}
  else if(art==='fahne'){ // bleibt hinter der Reihe, bis niemand mehr vor ihm steht
   const vorne=api.gegner().some(o=>o!==e&&o.o82?.gr===e.o82?.gr&&o.art82!=='schuetze'&&imKampf(o));if(vorne&&d<6&&d>2.6){x=a.x;zz=a.z;nah=0;}else nah=vorne?6.4:2.5;}
  else if(art==='kraehen'){nah=z.kalt>.3?0:1.5;if(z.kalt>.3){const wk=atan2(a.x-q.x,a.z-q.z)+.5,F=platz(e,wk,4.6);if(F)[x,zz]=F;}}
  else if(art==='ungesehen'){nah=1.7;s=z.wut>0||hinter(e)?W.v*1.35:W.v;}
  else if(art==='ysolde'){[x,zz,s,nah]=Y.weg(e,z,d);}else if(art==='ysolde3'){[x,zz,s,nah]=Y3.weg(e,z,d);}
  else if(z.zwei&&z.st===1){const F=platz(e,atan2(a.x-q.x,a.z-q.z)+.7,5.2);if(F){[x,zz]=F;nah=0;}s=3.6;}       // Kind
  else if(z.zwei&&z.st===2){nah=5;s=1.2;}else{nah=2.6;s=d>5.5?2.7:2.0;}
  if(boss&&d<(art==='ysolde3'?2.4:art==='ysolde'?2.0:1.75)){x=a.x-(q.x-a.x)/max(.1,d)*2;zz=a.z-(q.z-a.z)/max(.1,d)*2;nah=0;s=1.7;}   // nicht in den Helden hineinlaufen
  const l=hypot(x-a.x,zz-a.z);let tempo=0;if(l>max(.25,nah)&&(nah===0||d>nah))tempo=lauf(e,x,zz,s,dt);z.v=(z.v||0)+(tempo-(z.v||0))*min(1,dt*8);
  if(z.v>.2)geh(z,clip,max(.5,min(1.8,z.v/(clip==='Kreis'?(art==='aschehund'?1.7:1.9):W.vz)))*rueck);else geh(z,'Idle',1);return busy;}

 // ---------- Der Augenblick des Treffers ----------
 function schlag(e,z,zweiter){const a=e.g.position,q=held(),art=e.art82,n=z.name,v=z.a,w=z.winkel;
  if(art==='ysolde')return Y.schlag(e,z,zweiter);if(art==='ysolde3')return Y3.schlag(e,z,zweiter);
  if(n==='Segen'){let k=0;api.klang2('trommel',.6,a.x,a.z);for(const o of api.gegner())if(o!==e&&IM.has(o.art82)&&imKampf(o)&&o.art82!=='trommler'&&hypot(o.g.position.x-a.x,o.g.position.z-a.z)<12&&k<5){o.segen82=10;o.hetze82=4;k++;}api.welle(a,0xc07a3a,3);return;}
  if(art==='trommler'&&n==='Attack'){api.klang2('trommel',.85,a.x,a.z);api.beben(.18);ring(a.x,a.z,round(v.s*(e.segen82>0?1.25:1)),9.5,6.2,e);api.wirbel?.(a.x,a.y,a.z,10,.9);return;}
  if(art==='schuetze'&&n==='Attack'){if(z.linie){api.warnung?.weg(z.linie,true);z.linie=null;}schuss(e,w,Math.round(v.s*(e.segen82>0?1.25:1)));api.klang2('bolzen',.55,a.x,a.z);api.funken(new V(a.x+sin(w)*.8,a.y+.5,a.z+cos(w)*.8),0xd08a4a,3);setTimeout(()=>{if(e.life>0&&z.z==='angriff'){z.neu=false;setze(z,'laden','Laden');}},360);return;}
  if(art==='fahne'&&n==='Ruf'){api.klang2('banner',.8,a.x,a.z);api.beben(.24);api.welle(a,0xc0561f,5);api.wirbel?.(a.x,a.y,a.z,14,1.1);klang(e,'ruf',.6,.9);(z.wahl||[]).forEach((o,i)=>{if(o.life<=0){o.ruft82=true;wache.push({e:o,von:e,t:.45+i*.55});}});for(const o of api.gegner())if(o!==e&&o.o82?.gr===e.o82?.gr&&imKampf(o))o.segen82=6;return;}
  if(n==='Wurf'){const w0=atan2(q.x-a.x,q.z-a.z),k=z.zwei&&z.st===1?[-.38,0,.38]:z.zwei||e.life<e.hp*.75?[-.2,.2]:[0];for(const o of k)werfen(e,w0+o,v.s,min(12,max(6,hypot(q.x-a.x,q.z-a.z)+2.6)));return;}
  if(n==='Ruf'){maskenWeg(z);z.masken=[];z.mlp=[];for(let i=0;i<3;i++){const o=frei(P.masken);if(!o)break;Object.assign(o.userData,{t:0,art:'schutz',i,e,hieb:-9});o.visible=true;z.masken.push(o);z.mlp.push(160);}api.beben(.15);api.klang2('trommel',.7,a.x,a.z);api.welle(a,0xb08a5a,2.4);return;}
  if(n==='Schritte'){klang(e,'hieb',.4,.8);for(let i=0;i<5;i++)setTimeout(()=>{if(e.life<=0||z.z==='taumel'||!drin())return;const h=held(),x=h.x,y=h.z;if(hypot(x-a.x,y-a.z)>16)return;kreis(x,y,1.5,.72,()=>{treffe(x,y,1.5,v.s,a);api.wirbel?.(x,bod(x,y),y,12,1.1);api.klang2('trommel',.4,x,y);},['glut','gold']);},i*470);return;}
  if(n==='Umarmen'){klang(e,'hieb',.6,.8);api.beben(.25);api.welle(a,0xb08a5a,3.6);api.wirbel?.(a.x,a.y,a.z,18,1.2);if(trifft(e,v.r,v.w,v.s))api.stoss(a,2);return;}
  klang(e,'hieb',art==='hohler'?.5:.34,zweiter?1.1:1);
  const traf=trifft(e,v.r,v.w,zweiter&&v.s2||v.s,w),k=min(2.4,v.r*.65),sx=a.x+sin(w)*k,sz=a.z+cos(w)*k;
  if(art!=='ungesehen')api.wirbel?.(sx,bod(sx,sz),sz,art==='hohler'?12:5,art==='hohler'?1:.6);
  if(n==='Schild'&&traf)api.stoss(a,1.5);if(n==='Stoss'&&traf)api.stoss(a,2);if(art==='ungesehen'&&traf)api.netz(1.1);
  if(art==='hohler'){api.beben(n==='Kreis'?.2:.12);if(n==='Kreis')api.welle(a,0xa8977f,3.8);}
  if(art==='versunken'){api.klang2('schlamm',.35,a.x,a.z);if(traf)api.netz(n==='Sturz'?1.3:.7);}if(art==='fahne'){api.beben(.10);api.klang2('banner',.4,a.x,a.z);if(traf&&n==='Attack')api.stoss(a,1.6);}
  if(art==='maske'&&n==='Sprung')api.welle(a,0x7d756a,1.2);
  if(art==='streitross'){api.klang2('huf',.75,a.x,a.z);api.beben(n==='Attack'?.22:.10);api.wirbel?.(sx,bod(sx,sz),sz,n==='Attack'?16:6,1.1);if(traf)api.stoss(n==='Attack'?a:a,n==='Attack'?1.8:2.6);}}
 const round=Math.round;
 function gefallen(art,ort){const P0=ort.clone();if(art==='ysolde')return Y.gefallen(P0);if(art==='ysolde3')return Y3.gefallen(P0);
  if(art==='fahne'){api.klang2('banner',.7,P0.x,P0.z);const l=api.gegner().filter(o=>o.auf82&&o.life>0&&hypot(o.g.position.x-P0.x,o.g.position.z-P0.z)<24);ablauf(l.map((o,i)=>[.9+i*.28,()=>{if(o.life>0)api.umfallen?.(o);}]));return;}
  if(art!=='hohler')return;api.kampf?.('hohler',false);api.kinotod?.('hohler',P0);leer();
  // Die Maske zerfällt, die Stimmen gehen eine nach der anderen. Zuletzt ein Name
  ablauf([[.3,()=>api.stille?.()],[1.6,()=>api.klang2('hohler_soldat',.5,P0.x,P0.z)],[2.5,()=>api.klang2('hohler_kind',.45,P0.x,P0.z)],[3.6,()=>{api.klang2('hohler_riss',.9,P0.x,P0.z);api.funken(P0.clone().setY(P0.y+.6),0x9a8765,18);api.wirbel?.(P0.x,P0.y,P0.z,12,1);}],[4.4,()=>{api.untertitel?.('… Runa …');api.klang2('hohler_mutter',.4,P0.x,P0.z);}],[7.0,()=>{api.beben(.2);api.wirbel?.(P0.x,P0.y,P0.z,20,1.3);}],[8.2,()=>api.sieg?.('hohler',P0)]]);}
 // Schutz. Der Schild hält von vorn, schwere Hiebe schlagen ihn auf. Masken fangen Treffer ab
 function schutz(e,schwer){const z=e.n82,art=e.art82;if(art==='ysolde')return Y.schutz(e,z);if(art==='ysolde3')return Y3.schutz(e,z);if(z?.fest)return 0;if(z?.z==='stimme')return 1.25;
  if(art==='soldat'&&(z?.z==='gang'||z?.z==='auftritt'||z?.z==='treffer')){const q=held(),a=e.g.position,d=hypot(q.x-a.x,q.z-a.z)||1,v=((q.x-a.x)*sin(e.g.rotation.y)+(q.z-a.z)*cos(e.g.rotation.y))/d;if(v>.45){api.klang2('schild',.4,a.x,a.z);api.funken(a.clone().add(new V(sin(e.g.rotation.y)*.5,0,cos(e.g.rotation.y)*.5)),0xe0b070,schwer?10:5);return schwer?.8:.35;}}
  if(art==='ungesehen'&&z)z.zeigt=1.4;return 1;}
 function abfangen(e,n){const z=e.n82;if(!z?.masken?.length)return n;let i=z.mlp.length-1;if(i<0)return n;z.mlp[i]-=n;const o=z.masken[i];o.userData.hieb=uhr;api.funken(o.position.clone().setY(o.position.y-.9),0xb79a6c,8);if(z.mlp[i]<=0){z.mlp.pop();z.masken.pop();splittern(o);if(!z.masken.length){z.haltung=0;setze(z,'taumel','Taumel');}}return Math.round(n*.12);}
 const Y3k={...H,H0,P,IM,kreis,bahn,ring,platz,ablauf,treffe,glatt,frei,uhr:()=>uhr,drin},Y3=ysolde3(T,Y3k),Y=ysolde(T,{...H,Y3,Y3k,H0,P,IM,kreis,bahn,ring,platz,ablauf,treffe,glatt,frei,leer:()=>leer(),uhr:()=>uhr,drin});
 return {bauen,leer,probe,weltTick,bemerkt,wecken,vor,waehle,gang,schlag,ruhe,gefallen,schutz,abfangen,gruppe:g,P,Y,Y3};
}
