// Truhen, Funde und Fund-Anzeige (V. 0.9.30, größer und mit Licht seit V. 0.9.36). Alles selbst gebaut, keine fremden Dateien.
// Die Bilder der Anzeige (assets/funde/*.webp) sind selbst modelliert und in Blender gerechnet.
// Die Regeln (was ein Fund bewirkt) stehen in index.html, Suche nach funde82.

// Orte. wann: welche Bedingung (index.html). held: nur für diesen Helden.
import {FUNDE_WALD} from './wald-leben.js';
import {ewigstein} from './ewigstein.js';
export const FUNDE=[
 {id:'ewig.2',art:'herz',x:-66.5,z:13.2},
 {id:'ewig.3',art:'herz',x:4,z:-4.4,wann:'garran'},
 {id:'ewig.4',art:'herz',x:47,z:30.5},
 {id:'ewig.5',art:'herz',x:108,z:-2.7},
 {id:'ewig.6',art:'herz',x:251.4,z:-17.6},
 {id:'ewig.7',art:'herz',x:292.6,z:-36.2},
 {id:'trank.salz',art:'salz',x:-120,z:-12.4},
 {id:'trank.glas',art:'flasche',x:204.4,z:15.2},
 {id:'trank.tinktur',art:'tinktur',x:231.2,z:16.6},
 {id:'seite.1',art:'seite',x:-67.5,z:-12.2},
 {id:'seite.2',art:'seite',x:40,z:-13.4},
 {id:'seite.3',art:'seite',x:155,z:18.8},
 {id:'seite.4',art:'seite',x:236,z:-19},
 {id:'amulett.kerze',art:'kerze',x:-164,z:-2.6,wann:'garran'},
 {id:'amulett.ring',art:'ring',x:98,z:6.6},
 {id:'amulett.band',art:'band',x:296,z:28},
 {id:'waffe.garran',art:'schwert',x:8,z:2,wann:'garran',held:0},
 {id:'waffe.chor',art:'stab',x:283,z:18,held:4},
 {id:'siegel.mehr',art:'glocke',x:203,z:-7.6,wann:'ilar'},
 {id:'ewig.1',art:'herz',x:-59.7,z:-12.6,wann:'traene'}   // eigener Merker im Spielstand (secret), stand bis V. 0.9.35 bei -54/4 am Weg
 ,...FUNDE_WALD,
 {id:'waffe.wache',art:'dolche',x:8,z:2,wann:'garran',held:5},
 {id:'waffe.lampen',art:'dolche',x:283,z:18,held:5},
 {id:'waffe.turm',art:'bogen',x:8,z:2,wann:'garran',held:6},
 {id:'waffe.saite',art:'bogen',x:283,z:18,held:6}
];

// Truhensorte je Versteck in Gebiet 2
export const TRUHEN={crypt:'alt',relic:'selten',camp:'eisen',hide:'alt',village:'eisen',cave:'selten',abbey:'eisen',abbey2:'eisen',terrace750:'alt',grove750:'alt',path750:'alt',water750:'alt',garden750:'alt','wald.meer':'eisen','wald.kaefig':'alt','wald.jagdbuch':'selten','wald.hain':'eisen','wald.baum':'alt','wald.faden':'selten',wall750:'eisen',records750:'alt',upper750:'alt',rest750:'alt',cloister750:'alt'};

// Spuren: ein paar matte Glutpunkte vom Weg zum Fund
const SPUREN={'ewig.1':[[-65.3,-4.2],[-64.6,-8.2],[-60.4,-8.8]],'ewig.2':[[-70,3],[-67.5,8]],'ewig.4':[[44,13],[43,22],[45,28]],'ewig.5':[[104,0]],'ewig.6':[[249,-6],[249.5,-12]],'ewig.7':[[272,-28],[283,-31.5],[289.5,-34]],'trank.glas':[[199,1],[201,9]],'trank.tinktur':[[236,6],[234,12]],'trank.salz':[[-120,-4]],'amulett.band':[[281,14],[288,22]],'waffe.chor':[[274,6],[278,13]],'waffe.lampen':[[274,6],[278,13]],'waffe.saite':[[274,6],[278,13]],'seite.3':[[150,6],[153,13]],'amulett.ring':[[96,1]]};

export function fundwerk(T,{scene,boden,klang,hat,bedingung,held,nimm,zustand}){
 // ---------- Stoffe ----------
 const leinwand=(w,h,malen)=>{const c=document.createElement('canvas');c.width=w;c.height=h;malen(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.wrapS=t.wrapT=T.RepeatWrapping;return t;};
 let same=1931;const zufall=()=>((same=(Math.imul(same,1664525)+1013904223)>>>0)/4294967296);
 const holzBild=leinwand(256,256,(c,w,h)=>{c.fillStyle='#5a4331';c.fillRect(0,0,w,h);for(let i=0;i<420;i++){const y=zufall()*h,a=.05+zufall()*.22;c.strokeStyle=zufall()<.5?`rgba(22,13,8,${a})`:`rgba(160,128,92,${a*.6})`;c.lineWidth=.6+zufall()*2.2;c.beginPath();c.moveTo(0,y);for(let x=0;x<=w;x+=32)c.lineTo(x,y+Math.sin(x*.03+i)*2.5);c.stroke();}for(let i=0;i<9;i++){const x=zufall()*w,y=zufall()*h,g=c.createRadialGradient(x,y,1,x,y,9);g.addColorStop(0,'rgba(20,11,6,.85)');g.addColorStop(1,'rgba(20,11,6,0)');c.fillStyle=g;c.fillRect(x-10,y-10,20,20);}});
 const rostBild=leinwand(128,128,(c,w,h)=>{c.fillStyle='#6b6762';c.fillRect(0,0,w,h);for(let i=0;i<900;i++){c.fillStyle=zufall()<.4?`rgba(120,66,36,${zufall()*.35})`:`rgba(20,20,22,${zufall()*.3})`;c.fillRect(zufall()*w,zufall()*h,1+zufall()*4,1+zufall()*4);}});
 const M=(o)=>new T.MeshStandardMaterial(o);
 // Rotes Kristallglas: dunkler Rand, glühender Kern mit wandernden Adern
 const glasUhr={value:0};
 function blutkristall(){const m=M({color:0x3a0206,roughness:.16,metalness:.12,emissive:0xffffff,emissiveIntensity:1});m.name='Blutkristall';m.onBeforeCompile=s=>{s.uniforms.uhrK=glasUhr;s.vertexShader='varying vec3 vK;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvK=position;');
  s.fragmentShader='uniform float uhrK;varying vec3 vK;\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`float kern=pow(saturate(dot(normalize(vViewPosition),normal)),1.6),ader=sin(vK.y*9.+sin(vK.x*13.+uhrK*.7)*1.6+uhrK*1.1)*sin(vK.x*11.-vK.z*9.+uhrK*.5),puls=.82+.18*sin(uhrK*2.1);
   totalEmissiveRadiance=(vec3(.62,.010,.016)*(.30+.95*kern)+vec3(1.25,.13,.035)*smoothstep(.35,.95,ader)*kern)*puls*1.35;`);};m.customProgramCacheKey=()=>'blutkristall82';return m;}
 const holz=M({map:holzBild,color:0xb6aa9c,roughness:.93,metalness:0}),holzDunkel=M({map:holzBild,color:0x77675a,roughness:.95}),
  eisen=M({map:rostBild,color:0x6d6a68,roughness:.55,metalness:.72}),bein=M({color:0xb9ad94,roughness:.8}),
  rune=M({color:0x1a0605,emissive:0x8e1410,emissiveIntensity:1.1,roughness:.6}),messing=M({color:0x8a6b35,roughness:.45,metalness:.8}),
  glas=M({color:0x9fb8b0,roughness:.12,metalness:.1,transparent:true,opacity:.55}),rotTrank=M({color:0x400608,emissive:0x8a1018,emissiveIntensity:.9,roughness:.3}),
  gruenTrank=M({color:0x0d2416,emissive:0x2f7a46,emissiveIntensity:.8,roughness:.3}),salzStoff=M({color:0xd7d2c4,emissive:0x2a2822,roughness:.55}),
  blutStoff=blutkristall(),splitterStoff=M({color:0x2a0508,emissive:0x8e1016,emissiveIntensity:1.25,roughness:.25,metalness:.3}),stoffRot=M({color:0x5a0d10,roughness:.95}),
  wachs=M({color:0xcfc3a4,roughness:.7}),flammeStoff=new T.MeshBasicMaterial({color:0xffb05a});

 // Teile gleichen Stoffs zu einem Mesh verschmelzen
 function mischen(teile){
  const nach=new Map();for(const [g,m,p=[0,0,0],r=[0,0,0],s=[1,1,1]] of teile){const k=g.index?g.toNonIndexed():g.clone();k.applyMatrix4(new T.Matrix4().compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...s)));(nach.get(m)||nach.set(m,[]).get(m)).push(k);}
  const aus=[];for(const [m,l] of nach){const g=new T.BufferGeometry();for(const a of ['position','normal','uv']){const n=l.reduce((s,x)=>s+x.attributes[a].array.length,0),f=new Float32Array(n);let i=0;for(const x of l){f.set(x.attributes[a].array,i);i+=x.attributes[a].array.length;}g.setAttribute(a,new T.BufferAttribute(f,a==='uv'?2:3));}g.computeBoundingSphere();aus.push([g,m]);l.forEach(x=>x.dispose());}
  return aus;
 }
 const kasten=(x,y,z)=>new T.BoxGeometry(x,y,z),zyl=(o,u,h,n=8)=>new T.CylinderGeometry(o,u,h,n),niet=new T.OctahedronGeometry(.018,0);

 // ---- Eine Bildtafel für die ganze Truhe: Korpus und Deckel sind damit je ein Zeichenaufruf statt sieben ----
 // Felder: Holz links, Eisen rechts oben, rechts unten glatte Stoffe (stumpf, Messing, Rune)
 const TAFEL=[[0,0,256,256],[256,0,256,128],[256,128,64,64],[320,128,64,64],[384,128,64,64]],FELD=new Map([[holz,0],[holzDunkel,0],[eisen,1],[bein,2],[stoffRot,2],[messing,3],[rune,4]]);
 const tafel=(malen,farbe)=>{const c=document.createElement('canvas');c.width=512;c.height=256;malen(c.getContext('2d'));const x=new T.CanvasTexture(c);if(farbe)x.colorSpace=T.SRGBColorSpace;x.anisotropy=4;return x;};
 const truhenStoff=M({vertexColors:true,roughness:1,metalness:1,emissive:0xffffff,emissiveIntensity:1.1,
  map:tafel(c=>{c.fillStyle='#fff';c.fillRect(0,0,512,256);c.drawImage(holzBild.image,0,0,256,256);c.drawImage(rostBild.image,256,0,256,128);},true),
  roughnessMap:tafel(c=>{for(const [f,r,m] of [[0,.93,0],[1,.52,.74],[2,.85,0],[3,.42,.82],[4,.6,0]]){c.fillStyle=`rgb(0,${r*255|0},${m*255|0})`;c.fillRect(...TAFEL[f]);}}),
  emissiveMap:tafel(c=>{c.fillStyle='#000';c.fillRect(0,0,512,256);c.fillStyle='#8e1410';c.fillRect(...TAFEL[4]);},true)});truhenStoff.metalnessMap=truhenStoff.roughnessMap;truhenStoff.name='Truhe';
 function einBogen(teile){
  const P=[],N=[],U=[],C=[],m4=new T.Matrix4(),nm=new T.Matrix3(),v=new T.Vector3();
  for(const [g0,m,p=[0,0,0],r=[0,0,0],s=[1,1,1]] of teile){const g=g0.index?g0.toNonIndexed():g0,a=g.attributes,[fx,fy,fb,fh]=TAFEL[FELD.get(m)??2];m4.compose(new T.Vector3(...p),new T.Quaternion().setFromEuler(new T.Euler(...r)),new T.Vector3(...s));nm.getNormalMatrix(m4);
   let u0=1e9,u1=-1e9,v0=1e9,v1=-1e9;for(let i=0;i<a.uv.count;i++){u0=Math.min(u0,a.uv.getX(i));u1=Math.max(u1,a.uv.getX(i));v0=Math.min(v0,a.uv.getY(i));v1=Math.max(v1,a.uv.getY(i));}
   for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(m4);P.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();N.push(v.x,v.y,v.z);
    U.push((fx+4+(a.uv.getX(i)-u0)/(u1-u0||1)*(fb-8))/512,1-(fy+4+(1-(a.uv.getY(i)-v0)/(v1-v0||1))*(fh-8))/256);C.push(m.color.r,m.color.g,m.color.b);}
   g0.dispose();}
  const g=new T.BufferGeometry();for(const [n,l,k] of [['position',P,3],['normal',N,3],['uv',U,2],['color',C,3]])g.setAttribute(n,new T.Float32BufferAttribute(l,k));g.computeBoundingSphere();return [[g,truhenStoff]];
 }
 const GROSS=1.5; // Truhen seit V. 0.9.36 anderthalbmal so groß
 // ---------- Truhen: .95 breit, .62 hoch, .58 tief (mal GROSS). Vorn ist +z. ----------
 const bauplan={};
 function plan(art){
  if(bauplan[art])return bauplan[art];
  const K=[],D=[],W=art==='selten'?holzDunkel:holz,alt=art==='alt';
  // Korpus: einzelne Bretter, leicht versetzt
  for(let i=0;i<4;i++){const y=.085+i*.092,v=alt?(zufall()-.5)*.016:0;for(const s of [1,-1])K.push([kasten(.90,.087,.04),W,[v,y,s*(.265+(alt?zufall()*.008:0))],[0,0,alt?(zufall()-.5)*.012:0]]);for(const s of [1,-1])K.push([kasten(.04,.087,.50),W,[s*.45,y,0]]);}
  K.push([kasten(.90,.03,.52),holzDunkel,[0,.05,0]]);
  for(const x of [-1,1])for(const z of [-1,1]){K.push([kasten(.09,.055,.09),holzDunkel,[x*.42,.028,z*.24]]);K.push([kasten(.055,.40,.055),eisen,[x*.452,.222,z*.267]]);for(const y of [.09,.22,.35])K.push([niet,eisen,[x*.485,y,z*.267]]);}
  // Bänder, je Sorte
  const baender=alt?[-.28,.28]:[-.31,0,.31];
  for(const x of baender){if(alt&&x>0){K.push([kasten(.07,.23,.016),eisen,[x,.30,.292],[0,0,.05]]);}else K.push([kasten(.07,.38,.016),eisen,[x,.225,.292]]);K.push([kasten(.07,.38,.016),eisen,[x,.225,-.292]]);for(const y of [.08,.2,.33])K.push([niet,eisen,[x,y,.304]]);}
  if(!alt)for(const y of [.055,.40])for(const s of [1,-1]){K.push([kasten(.92,.035,.018),eisen,[0,y,s*.293]]);K.push([kasten(.018,.035,.57),eisen,[s*.477,y,0]]);}
  // Schloss
  K.push([kasten(.13,.13,.02),art==='selten'?messing:eisen,[0,.34,.305]]);K.push([zyl(.018,.018,.02),holzDunkel,[0,.345,.317],[Math.PI/2,0,0]]);K.push([kasten(.014,.04,.02),holzDunkel,[0,.318,.317]]);
  for(const s of [1,-1])K.push([new T.TorusGeometry(.055,.012,5,10),eisen,[s*.485,.27,0],[0,Math.PI/2,0]]);
  // Deckel: Tonne aus Latten, Angel hinten (y=0, z=0 im Deckel)
  const R=.30,H=.19,N=7;
  for(let i=0;i<N;i++){const a=(i+.5)/N*Math.PI,z=.285+Math.cos(a)*.27,y=Math.sin(a)*H,w=Math.atan2(Math.cos(a)*H,Math.sin(a)*.27);
   D.push([kasten(.93,.035,alt&&i===2?.10:.128),W,[0,y+.012,z],[w,0,alt?(zufall()-.5)*.02:0]]);
   for(const x of baender)D.push([kasten(.07,.018,.135),eisen,[x,y+.034,z+(Math.cos(a)*.008)],[w,0,0]]);
   if(i%2===1)for(const x of baender)D.push([niet,eisen,[x,y+.05,z]]);}
  // Stirnseiten des Deckels
  for(const s of [1,-1]){const f=new T.Shape();f.moveTo(-.28,0);for(let i=0;i<=10;i++){const a=Math.PI-i/10*Math.PI;f.lineTo(Math.cos(a)*.27,Math.sin(a)*H);}f.lineTo(-.28,0);const g=new T.ExtrudeGeometry(f,{depth:.035,bevelEnabled:false});g.translate(0,0,-.0175);D.push([g,holzDunkel,[s*.445,.005,.285],[0,Math.PI/2,0]]);}
  D.push([kasten(.94,.035,.02),eisen,[0,.012,.565]]);D.push([kasten(.07,.09,.018),eisen,[0,-.02,.585]]);
  if(art==='selten'){
   // Knochen auf dem Deckel: Wirbelreihe und Rippen
   for(let i=0;i<9;i++){const x=-.24+i*.06;D.push([zyl(.022,.028,.038,6),bein,[x,H+.055,.285],[0,0,Math.PI/2]]);D.push([kasten(.014,.03,.014),bein,[x,H+.082,.285],[0,0,.3]]);}
   for(const x of [-.17,0,.17])for(const s of [1,-1])D.push([new T.TorusGeometry(.20,.011,4,9,Math.PI*.42),bein,[x,.015,.285],[0,s>0?-Math.PI/2:Math.PI/2,Math.PI*.08]]);
   // Schädelrest am Schloss
   K.push([new T.IcosahedronGeometry(.07,1),bein,[0,.43,.30],[0,0,0],[1,.9,.75]]);for(const s of [1,-1])K.push([new T.IcosahedronGeometry(.017,0),holzDunkel,[s*.025,.435,.353]]);K.push([kasten(.05,.028,.04),bein,[0,.372,.315]]);
   for(const x of [-.31,-.16,.16,.31]){const y=.23;K.push([kasten(.012,.09,.006),rune,[x,y,x===0?.305:.30]]);K.push([kasten(.012,.045,.006),rune,[x+.02,y+.022,.30],[0,0,-.75]]);K.push([kasten(.012,.045,.006),rune,[x-.018,y-.02,.30],[0,0,.75]]);}
  }
  // Inneres: dunkler Boden und etwas Stoff
  K.push([kasten(.86,.02,.48),stoffRot,[0,.30,0]]);
  return bauplan[art]={korpus:einBogen(K),deckel:einBogen(D)};
 }
 const truhen=[];
 // offen: Funktion, die sagt, ob die Truhe geleert ist. Der Deckel folgt ihr.
 function truhe(art,offen=()=>false){
  const P=plan(art),g=new T.Group(),deckel=new T.Group();g.name='truhe-'+art;g.scale.setScalar(GROSS);deckel.position.set(0,.405,-.285);
  for(const [l,wo] of [[P.korpus,g],[P.deckel,deckel]])for(const [geo,m] of l){const o=new T.Mesh(geo,m);o.castShadow=o.receiveShadow=true;wo.add(o);}
  g.add(deckel);const t={g,deckel,offen,k:null,ziel:0,selten:art==='selten'};truhen.push(t);return g;
 }

 // ---------- Staub beim Öffnen ----------
 const NS=46,staubG=new T.BufferGeometry(),staubP=new Float32Array(NS*3),staubV=new Float32Array(NS*3);staubG.setAttribute('position',new T.BufferAttribute(staubP,3));
 const punktBild=leinwand(64,64,(c)=>{const g=c.createRadialGradient(32,32,2,32,32,30);g.addColorStop(0,'rgba(255,255,255,.9)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,64,64);});
 const staub=new T.Points(staubG,new T.PointsMaterial({map:punktBild,color:0x9d917f,size:.16,transparent:true,opacity:0,depthWrite:false}));staub.frustumCulled=false;staub.visible=false;scene.add(staub);let staubT=9;
 const w=new T.Vector3();
 function aufstauben(g){g.getWorldPosition(w);for(let i=0;i<NS;i++){const a=Math.random()*6.283,r=.2+Math.random()*.35;staubP.set([w.x+Math.cos(a)*r,w.y+.35+Math.random()*.12,w.z+Math.sin(a)*r*.7],i*3);staubV.set([Math.cos(a)*(.25+Math.random()*.5),.15+Math.random()*.7,Math.sin(a)*(.25+Math.random()*.5)],i*3);}staubG.attributes.position.needsUpdate=true;staubT=0;staub.visible=true;}

 // ---------- Licht aus der offenen Truhe: Schein, Strahlen, Funken und ein Licht aus dem Vorrat des Spiels ----------
 const verlauf=leinwand(8,128,(c,w2,h)=>{const g=c.createLinearGradient(0,h,0,0);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.35,'rgba(255,255,255,.30)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,w2,h);});
 const strahlG=(()=>{const P=[],U=[],n=9;let s2=5;for(let i=0;i<n;i++){const a=(i+.5)/n*Math.PI*2+(i%3)*.12,b=.09+(i*37%11)/11*.13,h=.9+(i*53%17)/17*.8,x=Math.cos(a),z=Math.sin(a),l=[[-b,0,.12],[b,0,.12],[b*2.6,h,.62],[-b*2.6,h,.62]].map(([q,y,r])=>[x*r*1.25-z*q,y,z*r*.8+x*q]);for(const k of [0,1,2,0,2,3]){P.push(...l[k]);U.push(k===1||k===2?1:0,k>1?1:0);}}const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(U,2));return g;})();
 const strahlen=new T.Mesh(strahlG,new T.MeshBasicMaterial({map:verlauf,color:0xffb060,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,fog:false}));strahlen.visible=false;strahlen.frustumCulled=false;strahlen.name='Truhenlicht';scene.add(strahlen);
 const licht=new T.PointLight(0xffa850,0,9,2);let lichtT=9,lichtRot=false;const lichtOrt=new T.Vector3();
 function leuchten(t){t.g.getWorldPosition(lichtOrt);lichtOrt.y+=.62;lichtT=0;lichtRot=t.selten;strahlen.material.color.setHex(lichtRot?0xff5a34:0xffb060);strahlen.position.copy(lichtOrt);t.g.getWorldQuaternion(strahlen.quaternion);strahlen.visible=true;
  for(let i=0;i<NF;i++)funkeNeu(i,lichtOrt,.55,Math.random()*.5);}

 // ---------- Glut: steigt um Fragmente und aus Truhen auf ----------
 const NF=34,glutG=new T.BufferGeometry(),glutP=new Float32Array(NF*3),glutC=new Float32Array(NF*3),glutV=new Float32Array(NF*3),glutL=new Float32Array(NF).fill(1);glutG.setAttribute('position',new T.BufferAttribute(glutP,3));glutG.setAttribute('color',new T.BufferAttribute(glutC,3));
 const glut=new T.Points(glutG,new T.PointsMaterial({map:punktBild,vertexColors:true,size:.085,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));glut.frustumCulled=false;glut.visible=false;scene.add(glut);
 function funkeNeu(i,o,weit,ab=0){const a=Math.random()*6.283,r=weit*Math.sqrt(Math.random());glutP.set([o.x+Math.cos(a)*r,o.y+(Math.random()-.5)*.3,o.z+Math.sin(a)*r],i*3);glutV.set([Math.cos(a)*.12,.35+Math.random()*.75,Math.sin(a)*.12],i*3);glutL[i]=-ab;}

 // ---------- Die Funde in der Welt ----------
 const glimmBild=leinwand(128,128,(c)=>{const g=c.createRadialGradient(64,64,4,64,64,62);g.addColorStop(0,'rgba(255,255,255,.85)');g.addColorStop(.35,'rgba(255,255,255,.28)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,128,128);});
 const seitenBild=leinwand(128,160,(c,w2,h)=>{c.fillStyle='#b9ad8e';c.fillRect(0,0,w2,h);c.fillStyle='rgba(60,45,30,.25)';for(let i=0;i<60;i++)c.fillRect(zufall()*w2,zufall()*h,2+zufall()*9,2);c.strokeStyle='rgba(32,20,14,.8)';c.lineWidth=2;for(let y=24;y<140;y+=14){c.beginPath();c.moveTo(16,y);for(let x=16;x<108;x+=8)c.lineTo(x,y+(zufall()-.5)*5);c.stroke();if(y<120){c.beginPath();c.moveTo(14,y-1);c.lineTo(112,y-3);c.stroke();}}});
 const seiteStoff=M({map:seitenBild,roughness:.95,side:T.DoubleSide,emissive:0x1c160c});
 const sprite=(farbe,deck,s)=>{const o=new T.Sprite(new T.SpriteMaterial({map:glimmBild,color:farbe,transparent:true,opacity:deck,depthWrite:false,blending:T.AdditiveBlending}));o.scale.set(s,s,1);return o;};
 const flach=new T.PlaneGeometry(1,1);flach.rotateX(-Math.PI/2);
 const FARBE={bogen:0x5f7a48,herz:0x6a2cf0,traene:0xd0141c,salz:0x9d9684,flasche:0x8fa8a0,tinktur:0x2e7a48,seite:0x9a8a64,kerze:0xc07a32,ring:0x6f8a94,band:0x8a2a22,schwert:0x9a3a24,dolche:0x5a35a0,stab:0x7a1420,glocke:0x9a7a3a};
 // Kristall wie im Bild der Anzeige: unregelmäßige Säule mit Spitze
 function kristall(h,r,n,s,ob=.34,un=.12){let q=s*7919;const z=()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296),R=[],P=[];for(const [y,k] of [[-h/2+h*un,.72],[h/2-h*ob,1]])for(let i=0;i<n;i++){const a=(i+z()*.35)/n*6.2832,w=r*k*(.85+z()*.3);R.push([Math.cos(a)*w,y+(z()-.5)*h*.05,Math.sin(a)*w]);}
  const u=[0,-h/2,0],o=[r*.12,h/2,0];for(let i=0;i<n;i++){const j=(i+1)%n;for(const k of [u,R[i],R[j],R[i],R[n+i],R[n+j],R[i],R[n+j],R[j],R[n+i],o,R[n+j]])P.push(...k);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(P,3));g.setAttribute('uv',new T.Float32BufferAttribute(new Float32Array(P.length/3*2),2));g.computeVertexNormals();return g;}
 const EWIG=ewigstein(T);
 function form(art){
  const t=[];
  if(art==='herz')return EWIG.bauen();
  if(art==='traene'){const g=new T.LatheGeometry([[0,-.48],[.13,-.45],[.25,-.355],[.31,-.21],[.303,-.065],[.237,.105],[.145,.277],[.08,.42],[.033,.55],[0,.64]].map(a=>new T.Vector2(...a)),9).toNonIndexed();g.computeVertexNormals();t.push([g,blutStoff],[new T.TorusGeometry(.53,.034,6,30,5),eisen,[0,-.06,0],[1.25,.16,0]],[new T.TorusGeometry(.53,.034,6,16,2.3),eisen,[0,-.06,0],[1.99,-.2,1.2]]);}
  else if(art==='flasche'||art==='tinktur'){const p=[[0,0],[.085,0],[.10,.03],[.10,.15],[.04,.21],[.032,.27],[.045,.29]].map(a=>new T.Vector2(...a));t.push([new T.LatheGeometry(p,12),glas],[zyl(.082,.082,.12,10),art==='flasche'?rotTrank:gruenTrank,[0,.075,0]],[zyl(.035,.03,.045,8),holzDunkel,[0,.305,0]]);if(art==='tinktur')t.push([new T.TorusGeometry(.05,.008,4,10),messing,[0,.235,0],[Math.PI/2,0,0]]);}
  else if(art==='salz'){t.push([new T.LatheGeometry([[0,0],[.10,0],[.17,.06],[.18,.085],[.155,.085],[.10,.035],[0,.03]].map(a=>new T.Vector2(...a)),12),messing]);for(let i=0;i<9;i++){const a=i*2.4;t.push([new T.OctahedronGeometry(.035+(i%3)*.01,0),salzStoff,[Math.cos(a)*i*.012,.065+(i%2)*.02,Math.sin(a)*i*.012],[i,i*2,0],[1,1.5,1]]);}}
  else if(art==='seite'){const g=new T.PlaneGeometry(.3,.38,6,1),p=g.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,Math.sin(p.getX(i)*13)*.018);g.computeVertexNormals();t.push([g,seiteStoff,[0,.16,0],[-.35,0,.08]]);}
  else if(art==='kerze')t.push([zyl(.045,.055,.22,9),wachs,[0,.11,0]],[zyl(.014,.014,.05,5),holzDunkel,[0,.24,0]],[new T.OctahedronGeometry(.028,0),flammeStoff,[0,.29,0],[0,0,0],[1,2,1]],[new T.TorusGeometry(.07,.01,4,12),messing,[0,.03,0],[Math.PI/2,0,0]]);
  else if(art==='ring')t.push([new T.TorusGeometry(.10,.022,6,18),eisen,[0,.14,0]],[new T.OctahedronGeometry(.045,0),glas,[0,.25,0],[0,.6,0],[1,1.4,1]]);
  else if(art==='band')t.push([new T.TorusGeometry(.11,.016,4,20),stoffRot,[0,.14,0],[.5,0,0],[1,1.25,1]],[kasten(.035,.16,.006),stoffRot,[.05,0,.05],[0,0,.35]],[kasten(.09,.055,.012),messing,[0,.01,.05],[.5,0,0]]);
  else if(art==='schwert')t.push([kasten(.085,.82,.022),eisen,[0,.55,0]],[new T.ConeGeometry(.0425,.12,4),eisen,[0,1.02,0],[0,Math.PI/4,0],[1,1,.36]],[kasten(.014,.66,.028),rune,[0,.50,0]],[kasten(.34,.05,.06),eisen,[0,.135,0]],[zyl(.022,.025,.22,7),holzDunkel,[0,0,0]],[new T.OctahedronGeometry(.04,0),messing,[0,-.13,0]]);
  else if(art==='dolche')for(const s of [-1,1]){const w=s*.42,X=s*.03,ort=(x,y)=>[X+x*Math.cos(w)-y*Math.sin(w),y*Math.cos(w)+x*Math.sin(w)+.02,s*.03];t.push([kasten(.042,.40,.014),eisen,ort(0,.02),[0,0,w]],[kasten(.10,.022,.03),messing,ort(0,.23),[0,0,w]],[zyl(.013,.015,.12,7),holzDunkel,ort(0,.30),[0,0,w]],[new T.OctahedronGeometry(.02,0),messing,ort(0,.37),[0,0,w]]);}
  else if(art==='bogen'){for(const s of [-1,1]){const k=new T.CatmullRomCurve3([[0,0],[.045,.16],[.02,.36],[-.06,.50],[-.045,.58]].map(([x,y])=>new T.Vector3(x,s*y+.55,0)));t.push([new T.TubeGeometry(k,12,.017,6),holzDunkel],[new T.TorusGeometry(.021,.007,4,10),messing,[.032,.55+s*.12,0],[Math.PI/2,0,0]]);}t.push([zyl(.0035,.0035,1.15,4),bein,[-.047,.55,0]],[zyl(.024,.024,.15,8),stoffRot,[.006,.55,0]]);}
  else if(art==='stab'){t.push([zyl(.022,.028,1.15,7),holzDunkel,[0,.55,0]],[new T.TorusGeometry(.09,.014,5,14,Math.PI*1.5),bein,[0,1.17,0],[0,0,-.75]],[new T.OctahedronGeometry(.055,0),splitterStoff,[0,1.17,0],[0,0,0],[.8,1.6,.8]]);for(const y of [.35,.8])t.push([new T.TorusGeometry(.03,.009,4,10),messing,[0,y,0],[Math.PI/2,0,0]]);}
  const g=new T.Group();for(const [geo,m] of mischen(t)){const o=new T.Mesh(geo,m);g.add(o);}return g;
 }
 // Kleine Bruchstücke, die um ein Fragment kreisen
 const trabant=(()=>{const l=[];for(let i=0;i<9;i++){const a=i/9*6.2832+(i%2)*.3,r=.62+(i*31%7)/7*.26;l.push([kristall(.16+(i*17%5)*.035,.036+(i*13%4)*.008,5,30+i),blutStoff,[Math.cos(a)*r,Math.sin(a*2)*.24+(i%3-1)*.13,Math.sin(a)*r],[i,i*.7,i*1.3]]);}return mischen(l)[0][0];})();
 const gross=art=>art==='herz'||art==='traene';
 const orte=FUNDE.map((f,i)=>{
  const g=new T.Group(),kern=new T.Group(),G=gross(f.art),bodenGlimm=new T.Mesh(flach,new T.MeshBasicMaterial({map:glimmBild,color:FARBE[f.art],transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}));
  g.position.set(f.x,0,f.z);bodenGlimm.position.y=.04;bodenGlimm.scale.setScalar(G?5.2:1.9);
  let stein=null;if(f.art!=='glocke'){const q=form(f.art);kern.add(q);if(f.art==='herz')stein=q;}let kreis=null;if(G&&!stein){kreis=new T.Mesh(trabant,blutStoff);g.add(kreis);}
  const funke=sprite(FARBE[f.art],.4,G?3.4:f.art==='glocke'?1.3:.9);if(!G)funke.position.y=f.art==='glocke'?.3:.12;if(!stein)kern.add(funke);if(!G)kern.scale.setScalar(1.35);else kern.scale.setScalar(1.25);
  kern.position.y=G?1.42:f.art==='schwert'?.42:f.art==='dolche'?.22:f.art==='bogen'?.10:f.art==='stab'?.12:.6;g.add(kern,bodenGlimm);g.visible=false;g.userData.retired692=true;scene.add(g);
  return {f,g,kern,kreis,funke,boden:bodenGlimm,stein,y:kern.position.y,phase:i*1.7,summT:0,hoehe:false,gross:G};
 });

 // ---------- Spuren ----------
 const punkte=[];for(const [id,weg] of Object.entries(SPUREN)){const f=FUNDE.find(a=>a.id===id);if(!f)continue;const l=[...weg,[f.x,f.z]];for(let i=0;i<l.length-1;i++){const [ax,az]=l[i],[bx,bz]=l[i+1],n=Math.max(1,Math.round(Math.hypot(bx-ax,bz-az)/1.5));for(let k=0;k<n;k++){const t=k/n;punkte.push({id,x:ax+(bx-ax)*t+(zufall()-.5)*.5,z:az+(bz-az)*t+(zufall()-.5)*.5,s:.10+zufall()*.14,r:zufall()*6.28});}}}
 const spur=new T.InstancedMesh(flach,new T.MeshBasicMaterial({map:glimmBild,color:0x8a4a2a,transparent:true,opacity:.55,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-4}),punkte.length);spur.frustumCulled=false;scene.add(spur);
 const om=new T.Object3D();let spurAlt='';
 function spurenSetzen(){const k=Object.keys(SPUREN).map(id=>hat(id)?1:0).join('')+held();if(k===spurAlt)return;spurAlt=k;punkte.forEach((q,i)=>{const f=FUNDE.find(a=>a.id===q.id),weg=hat(q.id)||f.held!==undefined&&f.held!==held();om.position.set(q.x,boden(q.x,q.z)+.035,q.z);om.rotation.y=q.r;om.scale.setScalar(weg?0:q.s);om.updateMatrix();spur.setMatrixAt(i,om.matrix);});spur.instanceMatrix.needsUpdate=true;}

 // ---------- Fund-Anzeige ----------
 // Eine Karte für alles, was man findet. Das Spiel hält an, solange sie steht (haelt). Antippen schließt sie.
 // leise: dieselbe Karte als schmaler Streifen oben, ohne Pause. Für Beute von Gegnern mitten im Kampf.
 const css=document.createElement('style');css.textContent=`
.fund82{position:fixed;inset:0;z-index:60;display:flex;align-items:center;justify-content:center;font-family:Georgia,serif;color:#ddd0b4;opacity:0;transition:opacity .22s;background:radial-gradient(ellipse at 50% 50%,rgba(20,6,8,.58) 0,rgba(6,4,6,.86) 78%);touch-action:none;overflow:hidden}
.fund82.an{opacity:1}
.fund82 .fk{position:relative;display:flex;align-items:center;gap:clamp(12px,2.6vw,28px);width:min(620px,88vw);padding:clamp(12px,4vh,24px) clamp(18px,3.6vw,36px) clamp(12px,4vh,24px) clamp(10px,2vw,20px);background:linear-gradient(100deg,#150d0f 0,#1a1213 45%,#0e0b0d 100%);border:1px solid #8f744a;box-shadow:inset 0 0 0 4px #120d0e,inset 0 0 0 5px #5a4830,0 18px 60px #000c;transform:translateY(12px) scale(.97);transition:transform .32s cubic-bezier(.2,.9,.3,1)}
.fund82.an .fk{transform:none}
.fund82 .fk:before,.fund82 .fk:after{content:'';position:absolute;top:50%;width:13px;height:13px;margin-top:-7px;background:#1a1213;border:1px solid #b08f58;transform:rotate(45deg)}
.fund82 .fk:before{left:-7px}.fund82 .fk:after{right:-7px}
.fund82 .fb{position:relative;flex:none;width:min(40vh,190px);height:min(40vh,190px)}
.fund82 .fb:before{content:'';position:absolute;inset:-16%;border-radius:50%;background:radial-gradient(circle,rgba(200,40,24,.50) 0,rgba(130,20,16,.22) 42%,transparent 68%);animation:fundglut82 2.6s ease-in-out infinite}
.fund82 .fb:after{content:'';position:absolute;inset:-12%;border-radius:50%;background:repeating-conic-gradient(from 0deg,rgba(255,170,90,.15) 0 5deg,transparent 5deg 19deg,rgba(255,120,60,.09) 19deg 22deg,transparent 22deg 40deg);-webkit-mask:radial-gradient(circle,transparent 22%,#000 34%,transparent 69%);mask:radial-gradient(circle,transparent 22%,#000 34%,transparent 69%)}
.fund82 img{position:relative;z-index:1;width:100%;height:100%;object-fit:contain;animation:fundschweb82 3.4s ease-in-out infinite}
.fund82 .ft{position:relative;min-width:0;flex:1;text-align:left}
.fund82 small{display:block;font:clamp(10px,2.7vh,12px) Georgia,serif;letter-spacing:.2em;text-transform:uppercase;color:#c0704e}
.fund82 b{display:block;font:400 clamp(23px,8vh,38px)/1.08 "Pirata One",Georgia,serif;color:#f0dcb0;text-shadow:0 2px 8px #000;margin:3px 0 0}
.fund82 .fl{height:1px;margin:clamp(6px,2vh,11px) 0;background:linear-gradient(90deg,#b08f58,#b08f5855 60%,transparent)}
.fund82 i{display:block;font-style:normal;font-size:clamp(13px,3.9vh,17px);line-height:1.38;color:#ddd0b4}
.fund82 em{display:block;margin-top:6px;font-size:clamp(12px,3.4vh,14.5px);line-height:1.38;color:#a4977f}
.fund82 .fw{position:absolute;left:0;right:0;bottom:max(10px,env(safe-area-inset-bottom));text-align:center;font-size:12px;letter-spacing:.08em;color:#a08f72}
.fund82 u{position:absolute;bottom:-8px;width:4px;height:4px;border-radius:50%;background:radial-gradient(circle,#ffb070,#e0401a 60%,transparent);opacity:0;animation:fundfunke82 3.4s linear infinite}
@keyframes fundglut82{50%{opacity:.62;transform:scale(.94)}}@keyframes fundschweb82{0%,100%{transform:translateY(3px)}50%{transform:translateY(-5px)}}
@keyframes fundfunke82{0%{opacity:0;transform:translate(0,0)}12%{opacity:.95}70%{opacity:.5}100%{opacity:0;transform:translate(16px,-88vh)}}
.fund82 .fe{position:absolute;left:5px;top:5px;bottom:5px;height:calc(100% - 10px);aspect-ratio:1;mix-blend-mode:screen;opacity:0;transition:opacity .45s;pointer-events:none}.fund82 .fe.an{opacity:1}
.fund82.ewig{background:radial-gradient(ellipse at 50% 50%,rgba(14,8,28,.58) 0,rgba(5,4,9,.86) 78%)}.fund82.ewig .fk{background:linear-gradient(100deg,#0c0a13 0,#121019 45%,#0b0a0f 100%);border-color:#756a94;box-shadow:inset 0 0 0 4px #0c0a12,inset 0 0 0 5px #453d5e,0 18px 60px #000c}
.fund82.ewig .fk:before,.fund82.ewig .fk:after{background:#121019;border-color:#8f82b8}.fund82.ewig .fb:before,.fund82.ewig .fb:after{display:none}.fund82.ewig small{color:#a48fe0}.fund82.ewig .fl{background:linear-gradient(90deg,#8f82b8,#8f82b855 60%,transparent)}.fund82.ewig u{background:radial-gradient(circle,#cdb8ff,#7a3cff 60%,transparent)}
.fund82.leise{inset:auto;left:50%;top:max(8px,env(safe-area-inset-top));transform:translateX(-50%);background:none;overflow:visible;pointer-events:none;z-index:13}
.fund82.leise .fk{width:auto;max-width:min(520px,62vw);gap:10px;padding:2px 30px 2px 26px;border:0;box-shadow:none;background:linear-gradient(90deg,transparent,rgba(12,9,11,.86) 16%,rgba(12,9,11,.86) 84%,transparent);transform:translateY(-6px)}
.fund82.leise .fk>span{position:absolute;left:0;right:0;height:1px;background:linear-gradient(90deg,transparent,#a98a55 22%,#d9bd86 50%,#a98a55 78%,transparent);transform:scaleX(.2);transition:transform .5s cubic-bezier(.2,.8,.3,1)}.fund82.leise.an .fk>span{transform:none}.fund82.leise .fk>span:first-child{top:0}.fund82.leise .fk>span:last-child{bottom:0}
.fund82.leise .fk:before,.fund82.leise .fk:after{width:5px;height:5px;margin-top:-3px;background:#b08f58;border:0;opacity:.75}.fund82.leise .fk:before{left:12px}.fund82.leise .fk:after{right:12px}
.fund82.leise .fb{width:32px;height:32px}.fund82.leise .fb:after{display:none}.fund82.leise .fb:before,.fund82.leise img{animation:none}
.fund82.leise .ft{display:flex;align-items:baseline;gap:11px;overflow:hidden}.fund82.leise b{font-size:19px;margin:0;white-space:nowrap}.fund82.leise i{font-size:13px;line-height:1.25;white-space:nowrap;color:#cdbfa4;overflow:hidden;text-overflow:ellipsis}
@media(max-width:1100px){.fund82.leise{top:max(54px,calc(env(safe-area-inset-top) + 50px))}}
@media(prefers-reduced-motion:reduce){.fund82 *,.fund82 *:before,.fund82 *:after{animation:none!important}}`;document.head.append(css);
 const BILDER={herz:'Ewigkeitsfragment',traene:'Ewigkeitsfragment',flasche:'Heilung',tinktur:'Heilung',salz:'Heilung',seite:'Schrift',kerze:'Andenken',ring:'Ring',band:'Andenken',amulett:'Amulett',talisman:'Talisman',schwert:'Waffe',waffe:'Waffe',stab:'Waffe',glocke:'Siegelkraft',asche:'Fund',splitter:'Fund',truhe:'Truhe',schluessel:'Schlüssel',helm:'Helm',ruestung:'Rüstung',hand:'Handschuhe',bein:'Beinschutz'},vorrat={};
 // Jede Waffenart hat ihr eigenes Bild, gerendert aus dem Modell im Spiel
 for(const n of ['dolche','bogen','claymore','estoc','dagger','mace','magic','axe','ironlong740','falchion740','warhammer740'])BILDER['w-'+n]='Waffe';0;
 // Bilder früh holen, damit die Karte nie leer aufgeht
 const holen=n=>vorrat[n]??=(()=>{const i=new Image();i.src='./assets/funde/'+n+'.webp';i.decode?.().catch(()=>{});return i;})();
 setTimeout(()=>Object.keys(BILDER).forEach((n,i)=>setTimeout(()=>holen(n),i*60)),2500);
 let karte=null,uhrK=0,streifen=null,uhrS=0;const warten=[],leiser=[];
 function bauen(z,leise){
  const bild=BILDER[z.bild]?z.bild:'truhe',k=document.createElement('div'),fk=document.createElement('div'),fb=document.createElement('div'),ft=document.createElement('div'),img=holen(bild).cloneNode();
  const lebt=bild==='herz'&&!leise;k.className='fund82'+(leise?' leise':'')+(lebt?' ewig':'');k.setAttribute('role','status');fk.className='fk';fb.className='fb';ft.className='ft';img.alt='';if(lebt){const l=document.createElement('canvas');l.className='fe';fk.append(l);k.stein=l;}else fb.append(img);
  const teil=(n,t,c)=>{if(!t&&!c)return;const e=document.createElement(n);if(c)e.className=c;if(t)e.textContent=t;ft.append(e);return e;};
  if(!leise)teil('small',z.art||BILDER[bild]);const b=teil('b',z.name);if(z.farbe)b.style.color=z.farbe;if(!leise)teil('div','','fl');teil('i',z.wirkung);if(!leise)teil('em',z.text);
  if(leise)fk.append(document.createElement('span'));fk.append(fb,ft);if(leise)fk.append(document.createElement('span'));k.append(fk);
  if(!leise){for(let i=0;i<9;i++){const u=document.createElement('u');u.style.left=8+i*10.5+(i*37%7)+'%';u.style.animationDelay=-(i*1.37%3.4)+'s';u.style.animationDuration=2.8+(i*29%13)/8+'s';k.append(u);}const f=document.createElement('div');f.className='fw';f.textContent='Tippen zum Fortfahren';k.append(f);}
  document.body.append(k);requestAnimationFrame(()=>requestAnimationFrame(()=>k.classList.add('an')));return k;
 }
 // Gleich nach dem Hauptbild: der lebende Stein auf der offenen Karte. Erst wenn sie undurchsichtig steht
 function malen(renderer){EWIG.groesse(renderer);if(!karte?.stein||performance.now()-karte.dataset.seit<420)return;try{EWIG.malen(renderer,karte.firstChild,karte.stein,uhr);karte.stein.classList.add('an');}catch(e){console.warn('Ewigstein:',e);karte.stein=null;}}
 const ab=k=>{k.classList.remove('an');k.style.pointerEvents='none';setTimeout(()=>k.remove(),260);};
 function weg(alle=true){if(alle)warten.length=0;clearTimeout(uhrK);if(karte){ab(karte);karte=null;}}
 function naechste(){weg(false);const n=warten.shift();if(n)zeigen(n);}
 function zeigen(z){
  if(z.leise){if(streifen){if(leiser.length<3)leiser.push(z);return;}streifen=bauen(z,true);uhrS=setTimeout(()=>{ab(streifen);streifen=null;const n=leiser.shift();if(n)zeigen(n);},leiser.length?1300:2400);return;}
  if(karte){warten.push(z);return;}
  karte=bauen(z,false);karte.dataset.seit=performance.now();klang()?.spiel(z.gross?'fund_gross':'fund_klein');
  uhrK=setTimeout(naechste,z.gross?9000:5500);   // wer nicht tippt, spielt danach von selbst weiter
 }
 const tippen=e=>{if(!karte||performance.now()-karte.dataset.seit<350)return;if(e?.type==='keydown'&&e.repeat)return;e?.stopPropagation?.();if(e?.cancelable)e.preventDefault();naechste();};
 window.addEventListener('pointerdown',tippen,true);window.addEventListener('keydown',tippen,true);

 // ---------- Jedes Bild ----------
 let uhr=0;
 function tick(dt,pos,laeuft){
  uhr+=dt;spurenSetzen();
  for(const t of truhen){
   const g=t.g;g.getWorldPosition(w);const nah=Math.abs(w.x-pos.x)<30,auf=!!t.offen();
   if(t.k===null||!nah){t.k=auf?1:0;t.auf=auf;}
   else if(auf!==t.auf){t.auf=auf;if(auf){klang()?.spiel('truhe',{ort:{x:w.x,z:w.z}});aufstauben(g);leuchten(t);}else t.k=0;}
   if(t.auf&&t.k<1)t.k=Math.min(1,t.k+dt/1.05);
   // Der Deckel ruckt an, klemmt kurz, schwingt auf und federt nach
   const k=t.k,e=k<.16?.07*Math.sin(k/.16*1.57):k<.28?.07:k<.72?.07+1.03*((k-.28)/.44)**2:1+.10*Math.cos((k-.72)/.28*9.4)*(1-(k-.72)/.28);t.deckel.rotation.x=-1.9*e;t.g.rotation.z=k>0&&k<.28?Math.sin(k*90)*.012:0;
  }
  if(staubT<1.6){staubT+=dt;for(let i=0;i<NS*3;i+=3){staubP[i]+=staubV[i]*dt;staubP[i+1]+=staubV[i+1]*dt;staubP[i+2]+=staubV[i+2]*dt;const b=1-Math.min(1,dt*3);staubV[i]*=b;staubV[i+2]*=b;staubV[i+1]=staubV[i+1]*b-dt*.12;}staubG.attributes.position.needsUpdate=true;staub.material.opacity=.6*Math.max(0,1-staubT/1.6);}else staub.visible=false;
  // Licht der Truhe: schwillt mit dem Deckel an und verlischt langsam
  glasUhr.value=EWIG.uhr.value=uhr;let hell=0;if(lichtT<4.2){lichtT+=dt;hell=lichtT<.34?0:Math.min(1,(lichtT-.34)/.55)*(1-Math.max(0,(lichtT-2)/2.2));strahlen.material.opacity=.62*hell*(.9+.1*Math.sin(uhr*7));strahlen.scale.set(1+.1*hell,.35+.75*hell,1+.1*hell);if(lichtT>=4.2)strahlen.visible=false;}
  let nahF=null,nahD=26;
  for(const o of orte){
   const f=o.f,d=Math.hypot(pos.x-f.x,pos.z-f.z);
   const da=d<30&&!hat(f.id)&&(f.held===undefined||f.held===held())&&(!f.wann||bedingung(f.wann));
   o.g.visible=da;if(!da)continue;
   if(!o.hoehe){o.hoehe=true;o.g.position.y=boden(f.x,f.z);}
   const puls=.5+.5*Math.sin(uhr*2.1+o.phase),nah=Math.max(0,1-d/9);
   o.kern.position.y=o.y+Math.sin(uhr*1.6+o.phase)*(f.art==='schwert'||f.art==='dolche'||f.art==='bogen'||f.art==='stab'?.015:.06);
   if(f.art!=='schwert')o.kern.rotation.y=uhr*(o.gross?.42:.6)+o.phase;
   if(o.gross){o.kern.position.y=o.y+Math.sin(uhr*1.15+o.phase)*.13;o.kern.rotation.z=Math.sin(uhr*.8+o.phase)*.07;if(o.stein){o.kern.rotation.set(0,0,0);o.kern.position.y=o.y;o.stein.tick(uhr+o.phase);}else{o.kreis.position.y=o.kern.position.y+Math.sin(uhr*1.7)*.04;o.kreis.rotation.set(Math.sin(uhr*.33)*.22,-uhr*.75,Math.cos(uhr*.41)*.18);}if(d<nahD){nahD=d;nahF=o;}}
   o.funke.material.opacity=o.gross?.34+.12*puls:.18+.22*puls+.25*nah;o.boden.material.opacity=o.gross?.30+.12*puls:.28*nah*(.65+.35*puls);
   if(o.gross&&laeuft&&d<10){o.summT-=dt;if(o.summT<=0){o.summT=2.4;klang()?.spiel('fragment',{ort:{x:f.x,z:f.z},weit:11,laut:.5+nah});}}
   if(laeuft&&d<(o.gross?1.5:1.25)&&Math.abs(pos.y-o.g.position.y)<1.6&&nimm(f)!==false)o.g.visible=false;
  }
  // Ein Licht für beides: die offene Truhe geht vor, sonst das nächste Fragment
  if(hell>.02){licht.position.copy(lichtOrt);licht.position.y+=.5;licht.color.setHex(lichtRot?0xff4a26:0xffa850);licht.intensity=20*hell;}
  else if(nahF){licht.position.set(nahF.f.x,nahF.g.position.y+1.3,nahF.f.z+.35);licht.color.setHex(nahF.stein?0x7b3cff:0xff1a1c);licht.intensity=11*(.88+.12*Math.sin(uhr*2.1));}else licht.intensity=0;
  const quelle=lichtT<2.2?lichtOrt:nahF?w.set(nahF.f.x,nahF.g.position.y+.6,nahF.f.z):null;glut.visible=!!quelle||hell>0;
  if(glut.visible){const rot=lichtT>=4.2||lichtRot,lila=lichtT>=4.2&&!!nahF?.stein;for(let i=0;i<NF;i++){glutL[i]+=dt/(1.5+(i%5)*.25);if(glutL[i]>=1||glutL[i]===0){if(quelle)funkeNeu(i,quelle,lichtT<2.2?.5:.75,Math.random()*.6);else glutL[i]=1;}const l=glutL[i],a=l>0&&l<1?Math.sin(l*3.1416):0;glutP[i*3]+=(glutV[i*3]+Math.sin(uhr*2+i)*.12)*dt;if(l>0)glutP[i*3+1]+=glutV[i*3+1]*dt;glutP[i*3+2]+=glutV[i*3+2]*dt;glutC[i*3]=lila?a*.34:a;glutC[i*3+1]=lila?a*.16:a*(rot?.14:.55);glutC[i*3+2]=lila?a:a*(rot?.09:.18);}glutG.attributes.position.needsUpdate=glutG.attributes.color.needsUpdate=true;}
 }
 // Für das Vorbereiten der Shader im Ladebildschirm
 let muster=null;
 function probe(an,pos){
  if(an){if(!muster){muster=new T.Group();for(const a of ['alt','eisen','selten']){const P=plan(a);for(const [geo,m] of [...P.korpus,...P.deckel])muster.add(new T.Mesh(geo,m));}for(const art of Object.keys(FARBE))if(art!=='glocke')muster.add(form(art));}muster.position.set(pos.x,0,pos.z-2);scene.add(muster);for(const o of [staub,strahlen,glut])o.visible=true;for(const o of orte)o.g.visible=true;}
  else{muster?.removeFromParent();for(const o of [staub,strahlen,glut])o.visible=false;for(const o of orte)o.g.visible=false;}
 }
 return {truhe,tick,malen,EWIG,zeigen,weg,ueberspringen:tippen,probe,orte,licht,get haelt(){return !!karte;},objekte:[spur,staub,strahlen,glut,...orte.map(o=>o.g)],get karte(){return karte;}};
}
