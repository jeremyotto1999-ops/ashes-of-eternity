// Kapitel II, "Der Weg zur Abtei": Aufbau von Pilgerweg, Aquädukt, Siedlung, Abteihof, Gewölbe und Heiligtum (x 14 bis 312).
//
// Dieselben Bauteile und dieselbe Oberfläche wie im ersten Gebiet. Alles Gemauerte wird je 12 m zu einem Objekt.
// Die Kamera blickt immer nach Norden: Hohes steht nördlich vom Weg, südlich bleibt alles niedrig.
// Mit ?kapitel2=alt zeigt das Spiel den Aufbau bis V. 0.9.12. Begründungen: MAP_PRUEFUNG.md

import {WAND,KERZEN,zurWand} from './gruftring.js';
const PI=Math.PI;
const TIEF=3.2;                       // Gewölbe liegt so viele Meter unter dem Abteihof
const AUF=[219,227],AB=[256,264];     // Treppe hinab, Treppe hinauf
const HALB=3.8;                       // halbe Breite des Treppenschachts
export const KRYPTA=232;              // Aufgang im Norden der Gewölbe zur Kryptenpassage

// Bodenhöhe im Gewölbe. Gilt für Figuren und für das Gelände.
export function tiefe(x,z){
 if(x<AUF[0]||x>AB[1])return 0;const a=Math.abs(z);let t;
 if(a<HALB)t=Math.min(1,(x-AUF[0])/(AUF[1]-AUF[0]),(AB[1]-x)/(AB[1]-AB[0]));
 else t=x>=226.5&&x<=256.5&&a<22.9?1:0;
 if(z<-17&&a<24&&Math.abs(x-KRYPTA)<3)t=Math.max(0,Math.min(1,(24-a)/6.5));
 return -TIEF*t;
}
// Halbe Breite des begehbaren Streifens. Das Aquädukt ist schmal, sonst wie bisher.
export function rand(x){if(x<22)return 3+Math.max(0,x-14)*2.625;if(x<74||x>=122)return 24;return 9.4;}
// Abkürzungen: a ist das Tor, b das offene Ende. Zwei führen kürzer als früher ans Ziel.
export const GAENGE=[{id:'pilger',a:65,b:128,z:-32,name:'Pilgertor'},{id:'wasser',a:106,b:140,z:32,name:'Wartungsgang'},{id:'krypta',a:180,b:KRYPTA,z:-32,name:'Kryptenpassage'},{id:'chor',a:207,b:280,z:32,name:'Chorgang'}];
// Löcher im Aquädukt: x, z, Breite, Tiefe
const BRUCH=[[89.2,6.6,7.6,6.4],[111.6,-6.5,7.4,6.6]];
// Wege: Breite, Punkte. Der Hauptweg kommt aus dem Spiel dazu.
export const WEGE=[
 [1.7,[[33,0],[33.5,-6],[38,-9],[40,-11.4]]],[1.5,[[40,-11.4],[46.5,-13],[52.5,-13.5],[57,-15.4]]],[1.7,[[63,0],[62.5,-7],[59,-12],[57,-15.4]]],
 [1.4,[[35,-9],[32.6,-16],[34,-25],[36,-30],[41,-33.6],[47,-34],[52,-33.2],[57,-30.4]]],[1.4,[[57,-15.4],[62.6,-18],[62.6,-23],[57,-30.4]]],
 [1.7,[[36,0],[37,7],[43,12],[48,13.4]]],[1.7,[[63,0],[63.5,7],[60,13],[57,15.4]]],[1.4,[[48,13.4],[52.5,12],[57,15.4]]],[1.3,[[43,12],[42,22],[45,30],[49,33.4]]],[1.3,[[63.5,9],[65.4,22],[58,33],[49,33.4]]],
 [1.8,[[126,0],[125.4,-8],[128,-15.6],[137,-16.6],[147,-16.4],[150,-15]]],[1.8,[[147.4,0],[146.6,-8],[147,-16.4]]],[1.8,[[166,0],[166.6,-8],[163,-16],[150,-15]]],
 [1.7,[[138,0],[139,8],[140,15],[140,24]]],[1.7,[[140,15],[146.5,15.4],[153,14.2]]],[1.7,[[158,0],[158.6,8],[153,14.2]]],[1.3,[[153,14.2],[158.6,17],[157,22],[151,22.6]]],
 [2,[[188.4,0],[188.4,-9],[188,-18]]],[1.6,[[180,-24],[181,-14],[188.4,-12]]],[1.8,[[188.4,-12],[199,-14.6],[205,-13]]],[2,[[209.4,0],[209,-9],[205,-13]]],
 [2,[[184,0],[184,9],[190,14]]],[1.8,[[190,14],[202,13.6],[207,20],[207,24]]],[2,[[210,0],[210.4,9],[202,13.6]]],
 [2.2,[[268.8,0],[268.8,-11],[270,-20]]],[1.6,[[270,-20],[274,-30],[281,-33],[288,-34],[295,-31],[300,-27]]],[2.2,[[268.8,0],[268.8,11],[274,18],[280,24]]],[1.6,[[274,18],[286,20],[296,28]]]
];

// Gelände an Schacht und Treppen anpassen: Kanten schließen dicht an die Mauern, unter den Stufen liegt der Boden tiefer.
function formen(o){
 const v=o.geometry.attributes.position,X=o.position.x;let neu=false;
 for(let i=0;i<v.count;i++){const x=v.getX(i)+X,z=v.getZ(i),a=Math.abs(z);if(x<218||x>265||a>25)continue;neu=true;let nx=x,na=a;const t=-tiefe(x,z)/TIEF,krypta=Math.abs(x-KRYPTA)<3&&z<-17;
  if(a<3.9){if(t>0&&t<1&&(x<227||x>256))v.setY(i,v.getY(i)-.5);}
  else if(Math.abs(x-226)<.1)nx=226.45;else if(Math.abs(x-227)<.1)nx=226.65;else if(Math.abs(x-256)<.1)nx=256.35;else if(Math.abs(x-257)<.1)nx=256.55;
  if(krypta&&t>0&&t<1)v.setY(i,v.getY(i)-.55);
  if(Math.abs(a-3.056)<.1)na=3.86;else if(Math.abs(a-4.583)<.1)na=4;else if(!krypta&&Math.abs(a-21.39)<.1)na=22.5;else if(!krypta&&Math.abs(a-22.917)<.1)na=22.7;
  v.setX(i,nx-X);v.setZ(i,Math.sign(z)*na);}
 if(neu){v.needsUpdate=true;o.geometry.computeVertexNormals();o.geometry.computeBoundingSphere();}
}

function zufall(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}

export function totenweg(T,Q){
 const D=new T.Quaternion(),V=new T.Vector3(),S=new T.Vector3(),M=new T.Matrix4(),E=new T.Euler();
 let dorf=null,holzMat=null,brunnen=null,glocke=null,felsen=null,fertig=false;const r=zufall(1412);
 const nah=(a,b)=>a+(b-a)*r();

 async function vorab(){
  if(dorf)return;
  const [d,h,b,g,f]=await Promise.all([Q.laden('./assets/totenweg/dorf.glb'),Q.laden('./assets/totenwacht/huette.glb'),Q.laden('./assets/neubau/brunnen.glb'),Q.laden('./assets/800/Bell.glb'),Q.fels()]);
  const mats=new Map();h.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))mats.set(m.name,m);});
  const kopie=new Map();const mat=n=>{if(!kopie.has(n)){const m=(mats.get(n)||mats.get('MI_WoodTrim')).clone();m.name='weg:'+n;m.roughness=1;m.metalness=0;m.side=T.FrontSide;
    m.color.setHex({MI_RoundTiles:0x4b5058,MI_WoodTrim:0x6d6258,MI_Plaster:0x6f6b64,MI_WindowGlass:0x090c11}[n]??0x8f8c86);
    if(n==='MI_WindowGlass'){m.transparent=false;m.opacity=1;}
    if(n==='MI_RoundTiles'){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float grau=dot(diffuseColor.rgb,vec3(.6,.3,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(grau)*vec3(.92,1.02,1.12),.86);');};m.customProgramCacheKey=()=>'dachziegel';}
    if(n!=='MI_WindowGlass')Q.flaeche(m,'stein2');kopie.set(n,m);}return kopie.get(n);};
  dorf=new Map();d.scene.updateMatrixWorld(true);
  for(const n of d.scene.children){const l=[];n.traverse(o=>{if(o.isMesh)l.push({g:o.geometry,m:mat(o.material.name)});});dorf.set(n.name,l);}
  holzMat=mat('MI_WoodTrim');brunnen=b.scene;glocke=g.scene;felsen=f;
 }

 // ---- Bau ----
 function bauen(K){
  // K: root, sektoren, gelaende(x,z), hindernis, tor, truhe, feuer, verdecker
  const {root,sektoren}=K,y0=K.gelaende,W=Q.welt;for(const s of sektoren)for(const o of s.g.children)formen(o);
  const sektor=x=>sektoren.reduce((a,b)=>Math.abs(b.mid-x)<Math.abs(a.mid-x)?b:a).g;
  const fest=(x,z,w,d)=>K.hindernis({x,z,w,d,chapter692:true});
  const setze=(n,x,z,o={})=>W.setze(n,x,z,{...o,y:(o.boden??y0(x,z))+(o.y||0),fuss:o.boden??y0(x,z)});
  // Mauerzug. blick: s, o oder w = Seite, die zu sehen ist. h = Höhe, wild = Anteil zerfallener Stücke, hoch = zusätzliche Reihe ab 2,3 m
  function mauer(ax,az,bx,bz,{h=1.4,blick='s',wild=.3,ton=.95,boden,sperre=true,dick=1.5,stufe=.35}={}){
   const quer=ax===bx,l=quer?Math.abs(bz-az):Math.abs(bx-ax),n=Math.max(1,Math.round(l/1.62)),b=l/n,x0=Math.min(ax,bx),z0=Math.min(az,bz),ry0=blick==='o'?Math.PI/2:blick==='w'?-Math.PI/2:0;
   for(let i=0;i<n;i++){const v=(i+.5)*b,x=quer?ax:x0+v,z=quer?z0+v:az,w=r(),u=r(),g=boden??y0(x,z)-.06,ry=ry0+(r()-.5)*.04,t=ton*(.92+.2*r());
    let hh=h*(1-stufe*.5+stufe*(.5+.5*Math.sin(x*.41+z*.33)))*(1+(u-.5)*.12);const s=Math.sin(ry),c=Math.cos(ry),px=x+s*.18,pz=z+c*.18,kaputt=w<wild*.45;
    if(kaputt)hh*=.55+u*.25;
    const reihen=hh>2.3?2:1,rh=hh/reihen;
    for(let k=0;k<reihen;k++)setze(k===reihen-1&&kaputt?'wall_broken':r()<.25?'wall_cracked':'wall',px,pz,{boden:g,y:k*rh*.99,s:[b*1.02,rh,dick],ry,ton:t,krumm:boden===undefined?1:0});
    if(kaputt)setze('rubble',px+s*.55,pz+c*.55,{boden:g+.03,ry:u*6,s:.8+u*.8,ton:t});}
   if(sperre)fest((ax+bx)/2,(az+bz)/2,quer?.75:l+.1,quer?l+.1:.75);
  }
  // Säulenreihe mit Bögen, quer zum Blick
  function bogengang(x0,x1,z,{s=1.5,ton=.9,aus=[]}={}){const n=Math.round((x1-x0)/(2*s)),b=(x1-x0)/n;for(let i=0;i<n;i++){const x=x0+(i+.5)*b;if(aus.some(([a,c])=>x>a&&x<c))continue;const w=r();setze(w<.28?'wall_arch_broken':'wall_arch',x,z,{s:[b/2*1.01,s*(1+.04*r()),1.5],ton:ton*(.95+.12*r())});for(const v of [-1,1])fest(x+v*b/2,z-.1,.7,.6);
    if(w<.28)setze('rubble',x+nah(-.8,.8),z+.8,{ry:w*20,s:1.2+w,ton:.8});}}
  const kerzen=(x,z,s=.5,o={})=>setze('candles',x,z,{s,ry:x*3+z,...o});
  const sarg=(n,x,z,ry=0,o={})=>{setze(n,x,z,{ry,s:.92,ton:n.startsWith('coffin')?.55:.85,...o});if(o.frei)return;const q=Math.abs(Math.sin(ry)),w=.9+q*.9,d=1.75-q*.85;fest(x,z,w,d);};
  const schutt=(x,z,s=1.3,o={})=>setze('rubble',x,z,{ry:x*2+z,s,ton:.8,...o});
  const laterne=(x,z,ry=0,licht=true,o={})=>{setze('lantern_post',x,z,{ry,s:1.25,ton:1.1,...o});fest(x,z,.26,.26);if(licht)lampen.push([x+Math.sin(ry)*.47,(o.boden??y0(x,z))+1.95,z+Math.cos(ry)*.47]);};
  const schale=(x,z,h=.95)=>{const g=y0(x,z);setze('railing_stone_post',x,z,{s:[1.5,h,1.5],ton:.95});fest(x,z,.55,.55);K.schale(x,g+h*.88,z,.75);};
  const lampen=[];

  // ---- Holz- und Hausbauten: je Sektor und Material ein Objekt ----
  const haufen=new Map();
  function haus(name,x,z,{ry=0,s=[1,1,1],y=0,k=2,boden}={}){
   M.compose(V.set(x,(boden??y0(x,z))+y,z),D.setFromEuler(E.set(0,ry,0)),Array.isArray(s)?S.set(...s):S.setScalar(s));const g=sektor(x),fuss=boden??y0(x,z);
   for(const t of dorf.get(name)){const key=g.uuid+t.m.uuid+Math.floor(x/16);if(!haufen.has(key))haufen.set(key,{g,m:t.m,l:[]});haufen.get(key).l.push({g:t.g,m:M.clone(),fuss});}
  }
  function haeuserBuendeln(){
   const nm=new T.Matrix3();
   for(const {g,m,l} of haufen.values()){const p=[],n=[],u=[],f=[],ix=[];for(const q of l){const a=q.g.attributes,o=p.length/3;nm.getNormalMatrix(q.m);const um=q.m.determinant()<0;
     for(let i=0;i<a.position.count;i++){V.fromBufferAttribute(a.position,i).applyMatrix4(q.m);p.push(V.x,V.y,V.z);f.push(V.y-q.fuss);V.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();n.push(V.x,V.y,V.z);u.push(a.uv.getX(i),a.uv.getY(i));}
     const I=q.g.index;for(let i=0;i<I.count;i+=3){const [a0,b0,c0]=[0,1,2].map(k=>I.getX(i+k)+o);ix.push(a0,um?c0:b0,um?b0:c0);}}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setAttribute('fuss82',new T.Float32BufferAttribute(f,1));q.setIndex(ix);q.computeBoundingSphere();
    const o=new T.Mesh(q,m);o.receiveShadow=true;o.name='Siedlung';g.add(o);K.verdecker(o);}
   haufen.clear();
  }
  function kopie(quelle,x,z,h,{ry=0,rz=0,rx=0,y=0,farbe=1}={}){const o=quelle.clone(true),b=new T.Box3().setFromObject(o),s=b.getSize(new T.Vector3()),c=b.getCenter(new T.Vector3()),k=h/s.y,w=new T.Group();o.position.sub(new T.Vector3(c.x,b.min.y,c.z));w.add(o);w.scale.setScalar(k);w.rotation.set(rx,ry,rz);w.position.set(x,y0(x,z)+y,z);w.traverse(n=>{if(n.isMesh){n.material=n.material.clone();n.material.color.multiplyScalar(farbe);n.material.roughness=Math.max(.7,n.material.roughness);n.receiveShadow=true;Q.flaeche(n.material,'fels2');}});sektor(x).add(w);return w;}

  // ---- 1 · Torweg und Pilgerweg: Stationen der Pilger, wer es nicht schaffte, liegt am Rand ----
  function pilgerweg(){
   mauer(15,-5.2,25.4,-5.2,{h:1.9,wild:.5});mauer(15,5.6,25.4,5.6,{h:.75,wild:.6});
   setze('pillar',25.9,-5,{s:[1.4,1.35,1.4]});setze('pillar_broken',25.8,5.4,{s:1.1,ry:1});fest(25.9,-5,.8,.8);
   // Der letzte Leichenzug kam nur bis vor das Tor
   haus('wagen',21.4,-3.4,{ry:1.75,s:.95});fest(21.6,-3.4,3.2,1.5);sarg('coffin',17.6,-3.7,.35);sarg('coffin_open',18.6,3.9,1.3);setze('skeleton',19.6,-2,{ry:2.4,s:.9,ton:.7});schutt(16.4,4.4,1.4);
   // Stationen: Bogen, Nische, Kerzen. Drei stehen am Weg und führen von Licht zu Licht.
   for(const [x,z,art] of [[45.5,-5.6,0],[54.5,-5.2,1],[70.6,-5.4,2]]){
    setze(art===1?'wall_arch_broken':'wall_arch',x,z,{s:[1.15,1.3,1.6],ton:1});setze('wall_niche',x,z-.5,{s:[1.02,1.5,.5],ton:.8});setze('stairs_low',x,z+.75,{s:[2.1,.35,.7],ry:Math.PI,ton:.85});fest(x,z-.35,2.6,1.5);
    if(art<2){kerzen(x-.55,z+.55,.6);kerzen(x+.42,z+.7,.42);lampen.push([x,.9+y0(x,z),z+.8]);}else{setze('bone_pile',x+.3,z+.9,{s:.7,ton:.65});schutt(x-.8,z+1,1);}}
   laterne(30.6,-3.4,.5);laterne(63.4,3.9,2.9,false,{rz:.22});
   // Betende: vor der zweiten Station knieten sie, bis sie starben. Hier wartet auch der Kniende Pilger.
   for(const [x,z,ry] of [[53.1,-3.2,2.9],[56.3,-2.9,3.5]])setze('skeleton',x,z,{ry,s:.9,ton:.7});kerzen(54.2,-3.1,.34);kerzen(55.3,-2.7,.28);kerzen(48.6,3.4,.36);setze('bone_pile',49.3,3.9,{s:.5,ry:2,ton:.65});
   // Abseits: Gruft der Pilger, dahinter der Hang
   mauer(35.9,-18.4,44.1,-18.4,{h:2.1,wild:.35});mauer(36,-18.4,36,-12.8,{h:1.5,blick:'o'});mauer(44,-18.4,44,-12.8,{h:1.5,blick:'w'});
   setze('wall_arch',40,-12.5,{s:[1.75,1.5,1.7],ton:.95});for(const v of [-1.75,1.75])fest(40+v,-12.6,.6,.6);
   sarg('sarcophagus',37.7,-15.8,0);sarg('sarcophagus_open',42.3,-15.7,0);kerzen(38.8,-17.6,.6);kerzen(41.4,-17.7,.45);lampen.push([40,.9,-17]);
   // Zerfallene Kapelle mit der Opfergabe
   mauer(53.4,-22.4,60.6,-22.4,{h:2.3,wild:.5});mauer(53.5,-22.4,53.5,-17,{h:1.3,blick:'o',wild:.6});mauer(60.5,-22.4,60.5,-16.4,{h:1.7,blick:'w',wild:.5});
   setze('pillar_broken',55.2,-20.4,{s:1.2,ry:2});fest(55.4,-20.2,1,1);setze('slab_broken',58.8,-17.6,{s:1.6,ry:1});schutt(54.6,-17.4,1.6);
   // Lager der Pilger: verlassen, die Decken liegen noch
   haus('wagen',44.6,17.2,{ry:2.6});fest(45,16.6,2.8,2.6);haus('kiste',50.6,17.8,{ry:.3,s:.8});haus('kiste',51.5,17.2,{ry:1.1,s:.62});fest(51,17.5,1.7,1.2);setze('plank_stack',47.2,18.9,{ry:1.2,s:1.1,ton:.55});setze('skeleton',49.8,14.6,{ry:1,s:.9,ton:.7});laterne(50.4,13.2,2.2,false);
   // Dornkrones Hain: gebrochener Kreis, der Hirsch steht in der Mitte
   for(const [n,x,z,ry,s] of [['pillar_broken',52.8,18.6,.4,1.3],['pillar_broken',63,18.4,2.4,1.2],['slab_broken',54.4,21.2,1,1.7],['pillar_broken',61.6,21.6,4,1],['rubble',58.6,21.8,0,1.7]]){setze(n,x,z,{ry,s,ton:.8});if(n==='pillar_broken')fest(x,z,.9,.9);}
   setze('bone_pile',55.6,19.8,{s:1.1,ry:1,ton:.7});setze('bone_pile',60.4,19.9,{s:.9,ry:3,ton:.7});
   // Terrassen im Norden, Grab im Süden
   mauer(33.4,-36.6,39,-36.6,{h:1.5,wild:.5});setze('pillar_broken',33.6,-33.4,{s:1.2,ry:1});fest(33.6,-33.4,.8,.8);
   mauer(54.6,-34.4,60,-34.4,{h:1.6,wild:.4});setze('coffin_open',60.4,-30.6,{ry:.3,s:.9,ton:.55});fest(60.4,-30.6,1,1.7);
   setze('wall_arch',49,38.7,{s:[1.6,1.7,1.6]});for(const v of [-1.6,1.6])fest(49+v,38.6,.6,.6);sarg('sarcophagus',46.6,36.6,.2);kerzen(50.4,37.6,.5);
   setze('sarcophagus_open',35,22.4,{ry:.4,s:.9,ton:.8});fest(35,22.4,1.2,1.7);sarg('sarcophagus',68.6,14,-.3);
   // Grabsteine der namenlosen Pilger
   for(const [x,z] of [[28.6,-7.6],[30.8,-8.8],[29,-11.2],[49.8,-8.4],[51.2,-9.8],[66.8,-8.2],[69,-10.6],[27.8,7.6],[30.4,9.2],[53,9],[69.6,8.4],[31,-20.6],[48.6,-26.4],[39.6,25.4],[53.4,26.2],[59.6,27.4]])setze(r()<.5?'slab_broken':'block_cracked',x,z,{ry:nah(-.3,.3),rz:nah(-.12,.12),rx:nah(-.1,.05),s:[.62,nah(.75,1.15),.22],ton:.85});
   // Zugang zum Aquädukt
   setze('pillar',73.4,-4.6,{s:[1.5,1.5,1.5]});setze('pillar_broken',73.4,4.9,{s:1.35,ry:.7});fest(73.4,-4.6,.9,.9);fest(73.4,4.9,.9,.9);mauer(72.2,-9.6,72.2,-5.4,{h:1.5,blick:'w'});mauer(72.2,5.6,72.2,9.6,{h:.8,blick:'w'});
  }

  // ---- 2 · Aquädukt: schmal, hoch, zweimal gebrochen ----
  function aquaedukt(){
   const deck=K.pflaster,stuecke=[],a=74,b=122,n=-9.7,s=9.7;
   // Decke aus Streifen, damit die Brüche wirklich offen sind
   const xs=[a,...BRUCH.flatMap(([x,,w])=>[x-w/2,x+w/2]),b];for(let i=0;i<xs.length-1;i++){const m=(xs[i]+xs[i+1])/2,l=BRUCH.find(([x,,w])=>Math.abs(m-x)<w/2);let z0=n,z1=s;if(l){if(l[1]>0)z1=l[1]-l[3]/2;else z0=l[1]+l[3]/2;}stuecke.push([xs[i],xs[i+1],z0,z1]);}
   const p=[],nn=[],u=[],ix=[];for(const [x0,x1,z0,z1] of stuecke){const o=p.length/3;for(const [x,z] of [[x0,z0],[x0,z1],[x1,z0],[x1,z1]]){p.push(x,.0,z);nn.push(0,1,0);u.push(x/3.5,z/3.5);}ix.push(o,o+1,o+2,o+2,o+1,o+3);
    // Stirnseite nach Süden
    const q=p.length/3;for(const [x,y] of [[x0,0],[x0,-1.1],[x1,0],[x1,-1.1]]){p.push(x,y,z1);nn.push(0,0,1);u.push(x/3.5,y/3.5);}ix.push(q,q+1,q+2,q+2,q+1,q+3);}
   const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(nn,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setIndex(ix);const m=new T.Mesh(g,deck);m.receiveShadow=true;m.name='Aquädukt';sektor(98).add(m);
   for(const [x,z,w,d] of BRUCH){fest(x,z,w-.3,d-.1);const nord=z<0,zk=nord?z+d/2:z-d/2;
    for(let i=0;i<5;i++)schutt(x-w/2+(i+.5)*w/5,zk+(nord?.25:-.25),nah(.7,1.3),{boden:0});
    for(const v of [-1,1])for(let i=0;i<3;i++)schutt(x+v*(w/2+.2),z-d/2+(i+.5)*d/3,nah(.8,1.4),{boden:0});
    setze('slab_broken',x-1,z,{boden:-3.4,s:3,ry:1,rx:.4,ton:.6});setze('pillar_broken',x+1.6,z-.6,{boden:-5,s:2.4,rz:.5,ton:.55});}
   // Brüstung: im Norden hüfthoch mit Pfeilern, im Süden nur ein Rest
   const frei=(x,z)=>!BRUCH.some(q=>Math.abs(q[0]-x)<q[2]/2&&Math.sign(q[1])===Math.sign(z));
   for(let x=75;x<122;x+=2){const o={boden:0,s:[2.02,.95,1.7],ton:nah(.85,1.05)};if(frei(x,-1))setze(r()<.2?'wall_broken':'wall_half',x,-9.35,{...o,s:[2.02,1.7*(r()<.2?.5:1),1.7]});
    if(frei(x,1)&&Math.abs(x-106)>3.2)setze(r()<.35?'railing_stone_broken':'wall_half',x,9.5,{...o,s:[2.02,.9,1.7]});}
   for(let x=76;x<122;x+=8)if(frei(x,-1)){setze('pillar',x,-9.2,{boden:0,s:[1.3,.95,1.3]});fest(x,-9.2,.8,.8);}
   fest(98,-9.5,48,.6);fest(88.4,9.6,29,.5);fest(115.6,9.6,12.8,.5);
   // Rinne: das Wasser läuft nur noch bis zum zweiten Bruch und stürzt dort ab
   if(!K.wasserNeu)for(const [x0,x1] of [[74.6,107.8]]){const w=new T.Mesh(new T.PlaneGeometry(x1-x0,1.3),K.wasser);w.rotation.x=-Math.PI/2;w.position.set((x0+x1)/2,.1,-7.7);w.renderOrder=1;sektor(98).add(w);}
   for(let x=75.4;x<121.4;x+=1.9)if(frei(x,-1))for(const z of [-8.55,-6.75])if(z>-7||r()<.8)setze('wall_half',x,z+.2,{boden:0,s:[1.92,.62,1.2],ton:nah(.75,.95)});
   fest(91,-6.8,33.4,.3);fest(118.6,-6.8,6,.3);
   const fall=new T.Mesh(new T.PlaneGeometry(1.25,7.4),K.wasser);fall.rotation.set(-.12,.9,0);fall.position.set(108.5,-3.5,-7.6);if(!K.wasserNeu)sektor(98).add(fall);
   // Pfeiler und Bögen darunter, dahinter die zweite Brücke mit dem Pilgergang
   for(let x=78;x<122;x+=8)for(const z of [-7,7])setze('pillar',x,z,{boden:-8.4,s:[4.2,3.8,4.2],ton:.7});
   for(let x=76;x<124;x+=6)setze('wall_arch',x,-29.2,{boden:-8.4,s:[3.02,4,3],ton:.62});
   // Opfer am Rand: Werkzeug der Wasserwarte, Laterne, letzte Wache
   haus('kiste',99.6,6.8,{ry:.4,s:.8,boden:0});fest(99.6,6.8,.9,.9);setze('plank_stack',96,7,{boden:0,ry:1.4,s:1,ton:.55});fest(96,7,1.6,1);laterne(94.4,-5.4,2.6,true,{boden:0});laterne(117.6,5.4,.4,false,{boden:0,rz:-.3});
   setze('skeleton',86.2,-4.9,{boden:0,ry:1.7,s:.95,ton:.75});setze('bone_pile',103.4,-5.4,{boden:0,s:.8,ton:.7});setze('pillar_broken',82,7.6,{boden:0,s:1.2,ry:2});fest(82,7.6,.8,.8);setze('coffin',112.9,1.9,{boden:0,ry:.9,s:.92,ton:.5});fest(112.9,1.9,1.5,1.5);
   setze('slab_broken',101.8,-2.6,{boden:0,s:1.3,ry:2,ton:.85});schutt(84.6,2.3,1.2,{boden:0});
  }

  // ---- 3 · Siedlung: vor kurzem noch bewohnt ----
  function siedlung(){
   for(const [n,x,z,w,s,ry=0] of [['kate',131,-10.6,6.6,[1,.86,1]],['schmiede',139.6,-11.2,8.6,[1,.86,1]],['gasthof',159.2,-10.6,8.6,[1,.88,1]]]){haus(n,x,z,{s,ry,boden:-.08});fest(x,z,w,4.5);}
   // Südseite: vom Brand blieben Grundmauern
   haus('ruine',130.8,14.6,{s:[1,.8,1],boden:-.05});fest(130.8,12.5,8.4,.6);fest(126.8,14.6,.6,4.4);fest(134.8,13.4,.6,2);fest(129.2,16.7,4.6,.5);schutt(131.4,14.4,2,{ton:.45});schutt(128.6,15.4,1.6,{ton:.4});setze('plank_stack',133,15,{ry:.5,s:1.2,ton:.25});
   haus('ruine',164.6,17.4,{s:[-.9,.62,.9],boden:-.05});fest(164.6,15.5,7.6,.6);fest(168.2,17.4,.6,4);fest(161.2,19.2,1.4,.5);fest(166.6,19.3,2.6,.5);schutt(165.4,17.6,2,{ton:.42});
   // Dorfplatz: Brunnen nördlich vom Feuer
   const b=kopie(brunnen,146,-5,1.9,{farbe:.62});fest(146,-5,1.9,1.9);b.name='Brunnen';
   haus('kiste',142.3,-7.6,{ry:.5,s:.85});haus('kiste',141.4,-8,{ry:1.3,s:.7});fest(142,-7.8,2,1.1);setze('stone_bench',150.2,-3.9,{ry:.2,s:1.15});fest(150.2,-3.9,1.5,.7);
   // Karren vor Jorins Platz, quer als Sperre. Wer hineinwollte, musste vorbei an ihm.
   haus('wagen',124.6,11.2,{ry:1.75});fest(125.2,11,3.4,1.8);setze('stone_bench',128.8,6.6,{ry:-.3,s:1.15});fest(128.8,6.6,1.4,.7);laterne(125.6,-3.9,.4);
   // Schmiede: Amboss, Kohle, angefangene Speerspitzen
   haus('kiste',137.4,-9.8,{ry:.2,s:.8,boden:0});setze('block_cap',140.8,-8.2,{s:[.8,.7,.6],ton:.6});fest(140.8,-8.2,.9,.8);setze('plank_stack',143.9,-9.4,{ry:.1,s:1.05,ton:.5});fest(143.9,-9.4,1,1.5);
   // Feld hinter Zäunen
   for(let x=147.6;x<154;x+=2.04)haus(r()<.4?'zaun2':'zaun',x,-9.3,{ry:nah(-.05,.05),s:[1,nah(.8,1),1]});for(let z=-14.4;z<-10;z+=2.04)haus('zaun',153.6,z,{ry:Math.PI/2+nah(-.06,.06)});fest(150.8,-9.3,8,.3);fest(153.7,-12,.3,5.4);
   // Vorräte hinter der Schmiede, von außen nicht zu sehen
   mauer(146.4,-21.2,153.8,-21.2,{h:1.5,wild:.4});mauer(146.5,-21.2,146.5,-18.4,{h:1.1,blick:'o',wild:.4});haus('wagen',152,-18.7,{ry:.3,s:.9});fest(152,-19.2,1.9,3);
   // Aufgebahrt: das Dorf hatte keine Särge mehr
   for(const [n,x,z,ry] of [['coffin',160.2,-15.8,.2],['coffin_open',162.2,-16.4,-.3],['skeleton',164,-15.4,.5],['skeleton',165.4,-17.2,-.4]]){setze(n,x,z,{ry,s:.92,ton:.6});if(n!=='skeleton')fest(x,z,1,1.7);}
   // Versteck der Flüchtlinge
   mauer(149.2,21,152.4,21,{h:.8,wild:.6,sperre:false});setze('wall_arch_broken',153.2,20.4,{s:[1.6,1.3,1.6],ton:.85});for(const v of [-1.6,1.6])fest(153.2+v,20.3,.6,.6);sarg('coffin',157,18.8,.9);haus('kiste',150.6,18.6,{ry:.7,s:.75});fest(150.6,18.6,.8,.8);
   for(let x=142;x<149;x+=2.04)haus(r()<.3?'zaun2':'zaun',x,11.4,{ry:nah(-.05,.05),s:[1,nah(.75,1),1]});fest(145.1,11.4,8,.3);
   laterne(156.6,-7.2,-.4);laterne(168.4,-4.2,.3);setze('skeleton',136.4,-3.6,{ry:.8,s:.95,ton:.7});sarg('coffin',135,5.4,1.2);haus('wagen',170,5.8,{ry:-.9,s:.95});fest(169.4,6,2.8,2.6);
   haus('zaun',137,4.9,{ry:.1});
   // Grabfeld ohne Namen: die Steine sind glatt geschlagen, zwei Gruben blieben offen
   for(const [x,z,a] of [[161.2,5.2,.1],[163.1,4.8,-.15],[165.2,5.4,.2],[160.8,8.3,-.1],[163.4,8.9,.25],[165.6,8.2,-.2],[158.9,6.6,.3]])setze(a>.2?'slab_broken':'block_cracked',x,z,{ry:a,rz:a*.5,rx:-.06,s:[.62,.8+Math.abs(a),.22],ton:.8});
   setze('coffin_open',162.2,6.7,{ry:1.45,s:.9,ton:.5});fest(162.2,6.7,1.7,1);setze('plank_stack',166.9,7.1,{ry:.9,s:.9,ton:.45});kerzen(164.4,6.2,.3);
  }

  // ---- 4 · Abteihof: gefallener Glockenturm, Kreuzgang, Gräber der Brüder ----
  function abtei(){
   const x0=173.4;mauer(x0,-24,x0,-3.6,{h:2.6,blick:'w',wild:.25});mauer(x0,3.8,x0,24,{h:1.1,blick:'w',wild:.5});
   for(const [z,h] of [[-3.1,1.75],[3.3,1.3]]){setze('pillar',x0,z,{s:[1.7,h,1.7]});fest(x0,z,1.1,1.1);}setze('portcullis',176,2.3,{y:.1,rx:-Math.PI/2+.06,ry:1.1,s:[1.6,1.3,1.4],ton:.85});
   W.figur?.([176.4,y0(176.4,-4.4),-4.6,.45,1.5],sektor(177));fest(176.4,-4.7,.9,.9);laterne(177.8,3.9,2.7);
   // Kreuzgang nördlich vom Weg
   bogengang(178.6,186.6,-6.4);bogengang(190.6,202.6,-6.4);
   mauer(178.6,-10.2,186.4,-10.2,{h:1.2,wild:.5});mauer(190.8,-10.2,200.4,-10.2,{h:1.2,wild:.45});
   for(const [x,s] of [[180.4,1],[184,.9],[192.4,1],[196.6,1.05]]){setze('stone_bench',x,-9.2,{s:1.1*s,ton:.85});fest(x,-9.3,1.3,.6);}
   // Der Glockenturm ist gefallen, die Glocke liegt gesprungen im Hof
   const g=kopie(glocke,205.6,-6.2,2.3,{rz:.95,ry:.5,y:.35,farbe:.34});g.name='Glocke';g.traverse(n=>{if(n.isMesh){n.material.color.setHex(0x35342f);n.material.metalness=0;n.material.emissive?.setHex(0);}});fest(205.7,-6.2,2.3,1.9);
   for(const [x,z,s] of [[203.8,-7.8,2.4],[206.4,-8.6,2.8],[208,-7,1.8],[204,-4.8,1.4],[207.4,-4.9,1.2],[202.8,-9.6,2]])schutt(x,z,s);setze('block_cracked',203.6,-9.2,{ry:.4,s:[1.5,1.2,1.4],ton:.8});setze('block_cap',206.6,-10,{ry:1.2,s:[1.6,.9,1.3],ton:.75});setze('pillar_broken',208.4,-9.2,{s:1.5,ry:2});fest(205.6,-9.2,7,2.2);
   mauer(201.2,-12,201.2,-10.2,{h:1.8,blick:'w'});
   // Friedhof der Brüder
   for(const [n,x,z,ry] of [['sarcophagus',191.4,-14.4,.1],['sarcophagus_open',194.8,-20.6,-.1],['sarcophagus',204,-18.6,.2],['sarcophagus',212.6,-15.4,0],['sarcophagus_open',212.4,-20.2,.15]])sarg(n,x,z,ry);
   mauer(195.4,-21.4,202.6,-21.4,{h:2,wild:.35});setze('wall_niche',199,-21,{s:[1.2,1.7,.7]});kerzen(197.6,-20.4,.55);kerzen(200.6,-20.5,.4);lampen.push([199,1,-20]);
   mauer(186,-23.8,192.2,-23.8,{h:1.6,wild:.4});schutt(191.2,-22.2,1.4);
   for(const [x,z] of [[183.4,-17.6],[185,-20.2],[207.6,-15.4],[209.6,-22],[193,-17.4]])setze('block_cracked',x,z,{ry:nah(-.3,.3),rz:nah(-.12,.12),s:[.62,nah(.8,1.15),.22],ton:.85});
   // Speisesaal im Süden: nur Grundmauern, Tische und Bänke
   mauer(187.6,9.4,199.8,9.4,{h:.7,wild:.5});mauer(187.6,9.4,187.6,11.4,{h:.7,blick:'o'});mauer(187.6,21,199,21,{h:.65,wild:.6});mauer(206,10.4,206,12,{h:.8,blick:'w'});
   for(const x of [191.4,196.4]){setze('block_cap',x,18.2,{s:[2.6,.72,.9],ton:.7});fest(x,18.2,2.6,.9);setze('stone_bench',x,19.4,{s:[2,1,1],ton:.8});setze('stone_bench',x+.3,17,{s:[1.6,1,1],ry:.08,ton:.8});}
   // Wachstube
   mauer(199.2,20.2,205,20.2,{h:.8,wild:.4});haus('kiste',204.4,18.4,{ry:.3,s:.85});fest(204.4,18.4,1,1);setze('coffin_open',199.6,17.6,{ry:.2,s:.9,ton:.55});fest(199.6,17.6,1,1.7);laterne(204.6,15,2.4,false);
   schale(190,-3.9,1.05);schale(198.4,-4,1.05);
   // Joch und Balken des Glockenstuhls liegen dort, wo der Turm aufschlug
   setze('plank_stack',210.8,2.9,{ry:.7,s:1.35,ton:.4});fest(210.8,2.9,1.7,1.5);schutt(212.3,4.2,1.5);schutt(209.2,4,1);setze('portcullis',213.6,-1.4,{y:.05,rx:-Math.PI/2+.05,ry:2.1,s:[.7,.5,1],ton:.7});
   // Ostseite: Vorplatz der Treppe. Hier sieht man zum ersten Mal hinab.
   setze('pillar',217.6,-4.7,{s:[1.6,1.7,1.6]});setze('pillar',217.6,4.9,{s:[1.6,.8,1.6]});fest(217.6,-4.7,1,1);fest(217.6,4.9,1,1);W.figur?.([214.2,y0(214,-5),-5.4,-.2,1.5],sektor(214));fest(214.2,-5.5,.9,.9);
   mauer(212.8,-24,226,-24,{h:1.8,wild:.4});mauer(213.6,-8.4,218.6,-8.4,{h:1.7,wild:.4});
  }

  // ---- Treppen: Stufen, Wangen, Brüstung ----
  function treppe(x0,x1,abwaerts){ // x0 oben, x1 unten
   const n=6,t=Math.abs(x1-x0)/n,ri=Math.sign(x1-x0),h=TIEF/n;
   for(let i=0;i<n;i++)for(let k=0;k<4;k++)setze('stairs_low',x0+ri*(i+1)*t,-2.34+k*1.56,{boden:-(i+1)*h-.02,s:[1.57,h*2,t*1.02],ry:ri>0?-Math.PI/2:Math.PI/2,ton:.95,wurf:false}); // die Stufen werfen keinen Schatten aufeinander, sonst wird jede zweite Fläche schwarz
   // Nordwange, zur Kamera hin sichtbar
   for(let i=0;i<5;i++){const x=x0+ri*(i+.5)*Math.abs(x1-x0)/5;for(let k=0;k<2;k++)setze(r()<.3?'wall_cracked':'wall',x,-3.12,{boden:-TIEF-.1+k*1.66,s:[1.63,1.68,1.2],ton:.75+.1*k});setze(r()<.3?'railing_stone_broken':'wall_half',x,-3.3,{boden:0,s:[1.64,1.5,1.5],ton:.95});setze('wall_half',x,3.95,{boden:0,s:[1.64,.7,1.5],ton:.9});}
   const m=(x0+x1)/2,l=Math.abs(x1-x0);fest(m,-3.5,l+.4,.7);fest(m,3.8,l+.4,.9);
   for(const z of [-3.5,3.8]){setze('railing_stone_post',x0-ri*.1,z,{boden:0,s:[1.8,z<0?1.7:1.1,1.8]});}
  }
  // ---- 5 · Gewölbe: eine Ebene tiefer, enge Kammern um eine Halle ----
  function gewoelbe(){
   const U=-TIEF-.08,B={boden:U};treppe(AUF[0],AUF[1]);treppe(AB[1],AB[0]);
   // Stützmauern West und Ost, oben Brüstung mit Blick hinab
   for(const [x,blick,ri] of [[226.9,'o',-1],[256.1,'w',1]])for(const [za,zb] of [[-23.4,-3.9],[4.2,23.4]]){
    mauer(x,za,x,zb,{h:TIEF+.1,blick,wild:0,stufe:0,boden:U,sperre:false,ton:.7});mauer(x+ri*.75,za,x+ri*.75,zb,{h:za<0?.95:.7,blick:ri<0?'w':'o',wild:.35,boden:-.05,sperre:false});fest(x+ri*.4,(za+zb)/2,1.7,Math.abs(zb-za));}
   // Nordwand der Halle mit zwei Durchgängen
   mauer(227,-8.2,230.2,-8.2,{h:2.1,wild:.1,...B});mauer(233.8,-8.2,248.6,-8.2,{h:2.1,wild:.12,...B});mauer(252.2,-8.2,256,-8.2,{h:2.1,wild:.1,...B});
   for(const x of [232,250.4]){setze('wall_arch',x,-8.05,{...B,s:[1.85,1.28,1.7],ton:.95});}
   for(const x of [230,234.2,248.4,252.4,239,243.6]){setze('pillar',x,-7.5,{...B,s:[1.3,1.28,1.3],ton:.95});fest(x,-7.6,.8,.8);}
   for(const x of [236.6,241.3,246]){setze('wall_niche',x,-7.72,{...B,s:[1.1,1.35,.8],ton:.85});}
   kerzen(236.4,-7,.55,B);kerzen(241.6,-7,.45,B);lampen.push([241.4,U+1.3,-6.4],[250.4,U+1.5,-7]);
   // Trennwand der Nordkammern, dahinter die Außenwand
   mauer(241.2,-22.4,241.2,-17.4,{h:2.6,blick:'w',wild:.1,...B});mauer(241.2,-13,241.2,-8.4,{h:2.6,blick:'w',wild:.2,...B});
   mauer(227,-22.6,229.4,-22.6,{h:3,wild:.1,...B});mauer(234.8,-22.6,256,-22.6,{h:3,wild:.1,...B});
   // Aufgang zur Kryptenpassage
   for(let i=0;i<5;i++)for(let k=0;k<3;k++)setze('stairs_low',KRYPTA-1.6+k*1.6,-17.5-(i)*1.3,{boden:-TIEF+i*(TIEF/5)-.02,s:[1.62,TIEF/5*2,1.33],ry:Math.PI,ton:.95});
   for(const [x,blick] of [[229,'o'],[235,'w']]){mauer(x,-24,x,-17.6,{h:3.3,blick,wild:0,stufe:.1,sperre:false,...B});fest(x,-20.8,.8,6.6);}
   // Beinhaus im Nordwesten
   for(const [x,z,s] of [[228.2,-20.4,1.3],[228,-17,1.1],[227.9,-11.4,1.2],[237.6,-21.4,1.4],[239.4,-20.8,1.1]])setze('bone_pile',x,z,{...B,s,ry:x*z,ton:.65});fest(228,-19,1.1,4.6);sarg('sarcophagus_open',238.4,-17.6,.1,B);sarg('sarcophagus',237.8,-11.8,1.5,B);kerzen(236.2,-21.4,.55,B);
   // Grablege der Äbte im Nordosten
   for(const [n,x,z] of [['sarcophagus',244.4,-19.6],['sarcophagus',248,-19.8],['sarcophagus_open',251.6,-19.6],['sarcophagus',254.4,-19.4]])sarg(n,x,z,.04*(x-248),B);setze('wall_niche',246.2,-22,{...B,s:[1.1,1.7,.7]});setze('wall_niche',250,-22,{...B,s:[1.1,1.7,.7]});kerzen(249.8,-18.2,.6,B);kerzen(246.2,-18.4,.45,B);lampen.push([248,U+1.2,-17.6]);
   // Südseite der Halle: niedrige Wand, zwei Durchgänge
   mauer(227.2,9,235.4,9,{h:.85,wild:.25,...B});mauer(239,9,242.6,9,{h:.85,wild:.2,...B});mauer(247.4,9,255.8,9,{h:.85,wild:.25,...B});for(const x of [235.4,239,242.6,247.4]){setze('railing_stone_post',x,9,{...B,s:[2,1.5,2]});}
   mauer(240.8,9.4,240.8,22,{h:1.6,blick:'o',wild:.15,...B});mauer(227.2,22.6,255.8,22.6,{h:.8,wild:.3,...B});fest(241.5,23.6,31,1.9);fest(227.6,-23.6,2.8,1.9);fest(245.8,-23.6,21,1.9);
   // Schreibstube: verbotene Bücher liegen als Asche in den Regalen
   for(const x of [229.6,232.8]){setze('block_cap',x,18.8,{...B,s:[2,.75,.9],ton:.6});fest(x,18.8,2,.9);setze('stone_bench',x,20,{...B,s:[1.5,1,1]});}kerzen(229.2,18.8,.4,{boden:U+.74});kerzen(233.2,18.7,.5,{boden:U+.74});setze('plank_stack',239,13,{...B,ry:.1,s:1.2,ton:.4});fest(239,13,1.1,1.7);lampen.push([231.4,U+1.5,18.2]);
   // Rauks Kammer: der Vogt schläft zwischen seinen Gefangenen
   for(const [n,x,z,ry] of [['sarcophagus',242.6,13,0],['sarcophagus',242.6,17,0],['sarcophagus_open',254.4,13,0],['sarcophagus',254.4,17,0]])sarg(n,x,z,ry,B);setze('skeleton',248.6,20.6,{...B,ry:1.2,s:.95,ton:.7});setze('portcullis',251.6,20.8,{...B,y:.08,rx:-Math.PI/2+.05,ry:.4,s:[1.5,1.2,1.3],ton:.8});kerzen(245,21.4,.7,B);kerzen(246.4,21.2,.5,B);
   // Halle: Säulen, Trümmer der Decke
   for(const x of [230.6,238,246.4,253]){setze('pillar',x,6.6,{...B,s:[1.25,.62,1.25],ton:.9});fest(x,6.6,.8,.8);}
   setze('pillar_broken',234.6,-4.6,{...B,s:1.35,ry:.6});fest(234.8,-4.4,1,1);schutt(252.6,-5.4,2,B);schutt(229.2,5.6,1.5,B);setze('block_cracked',253.6,-4.6,{...B,ry:.7,s:[1.2,.9,1.1]});fest(253,-5,2,1.6);setze('skeleton',239.4,-5.4,{...B,ry:2,s:.95,ton:.7});
   for(const [x,z] of [[228.6,-5.6],[254.8,4.8]]){setze('railing_stone_post',x,z,{...B,s:[1.5,.95,1.5]});fest(x,z,.55,.55);K.schale(x,U+.84,z,.75);}
  }

  // ---- 6 · Heiligtum: letzter Gang zwischen Kerzen, am Ende liest Ilar ----
  function heiligtum(){
   mauer(271.6,-10,286.6,-10,{h:2.5,wild:.2});mauer(257.6,-10,266,-10,{h:2,wild:.35});mauer(257.6,10.3,266,10.3,{h:.8,wild:.5});mauer(271.6,10.3,312,10.3,{h:.85,wild:.35});mauer(312.4,-9,312.4,10,{h:2.2,blick:'w',wild:.15});
   for(const x of [272.6,277.4,282.2,287]){setze('pillar',x,-6.4,{s:[1.5,1.75,1.5]});fest(x,-6.4,.95,.95);setze(x===277.4?'pillar_broken':'railing_stone_post',x,6.6,{s:x===277.4?1.3:[2.4,1.2,2.4]});fest(x,6.6,.95,.95);kerzen(x+.1,-5.3,.62);kerzen(x+.7,-5.6,.42);if(x!==277.4)kerzen(x,6.6,.5,{y:1.05});}
   for(const x of [275,279.8,284.6])setze('wall_niche',x,-9.6,{s:[1.15,1.7,.7]});
   lampen.push([272.6,1.1,-4.9],[282.2,1.1,-4.9]);
   // Pilger, die es bis hierher geschafft haben
   for(const [x,z,ry] of [[274.6,-3.9,1.5],[280,4.4,1.8],[284.4,-4.4,1.3]])setze('skeleton',x,z,{ry,s:.95,ton:.75});sarg('coffin',276,8.4,1.4);sarg('coffin_open',285,8.3,1.7);
   // Chorgestühl: zwei Reihen, die sich ansehen. Die Plätze sind leer, die Kerzen nicht.
   for(const x of [279.4,282.6,285.8]){setze('stone_bench',x,15.4,{s:[1.7,1.15,1.1],ry:nah(-.06,.06),ton:.85});fest(x,15.3,2,.7);setze('stone_bench',x+.4,23.4,{s:[1.7,1.15,1.1],ry:Math.PI+nah(-.06,.06),ton:.85});fest(x+.4,23.4,2,.7);}
   for(const [x,z] of [[277.6,15.6],[287.6,15.4],[278,23.2],[288.2,23.3]]){setze('railing_stone_post',x,z,{s:[1.6,1.1,1.6],ton:.9});fest(x,z,.6,.6);kerzen(x,z,.5,{y:.96});}
   setze('slab_broken',283.2,19.3,{s:1.9,ry:.2,ton:.85});lampen.push([278,1.7,16.2]);
   // Ein Rest der Halle: Ilars Raum behält seine Maße
   for(const [x,z,w,d] of [[294,-9.6,18,.48],[310,-9.6,4.7,.48],[302,-7.94,1.58,1.17],[291,-9,.66,.65],[297,-9,.66,.65],[303,-9,.66,.65],[307.7,-9,.66,.65],[312,-9,.66,.65]])K.hindernis({x,z,w,d,margin:.22,chapter692:true});
   setze('pillar',310,-5,{s:[1.6,1.9,1.6]});fest(310,-5,1.05,1.05);setze('pillar_broken',310,5,{s:1.3,ry:.6});fest(310,5,1.05,1.05);
   // Terrassen außen
   mauer(275,-37.4,281.6,-37.4,{h:2,wild:.4});setze('wall_arch_broken',278,-36.8,{s:[1.6,1.8,1.6]});setze('pillar',274.6,-32.6,{s:[1.2,1.2,1.2]});fest(274.6,-32.6,.8,.8);
   mauer(297,-33,303,-33,{h:1.6,wild:.45});sarg('sarcophagus_open',296.4,-29.6,.2);kerzen(301.4,-31.8,.5);
   mauer(293,34,299,34,{h:1.4,wild:.5});sarg('sarcophagus',292.6,31.6,-.1);setze('pillar_broken',300,32.6,{s:1.2,ry:1});fest(300,32.6,.8,.8);
   for(const [x,z] of [[263,-15],[265.4,-17.4],[262,-20.6],[262.4,15],[264.8,18.6],[290.6,-20.4],[294,-22]])setze('block_cracked',x,z,{ry:nah(-.3,.3),rz:nah(-.12,.12),s:[.62,nah(.8,1.15),.22],ton:.85});
   setze('sarcophagus',260.6,-6.8,{ry:1.57,s:.92,ton:.85});fest(260.6,-6.8,1.9,1);kerzen(262.4,-6.4,.55);schale(267,-5.4,1.05);schale(290.6,-6.4,1.1);
  }

  // ---- Abkürzungen: Brüstungen, Tore ----
  function gaenge(){
   for(const l of GAENGE){const si=Math.sign(l.z),innen=l.a+3.2,aussen=l.b-3.2,luft=x=>x>=74&&x<122;
    for(let x=l.a-2;x<l.b+2;x+=2){const hoch=luft(x)?0:y0(x,l.z);setze(r()<.2?'wall_broken':'wall_half',x+1,l.z-2.75,{boden:hoch-.05,s:[2.02,1.5,1.5],ton:nah(.8,1)});if(si>0||x<innen||x>aussen){}if(r()<.8)setze(r()<.3?'rubble':'wall_half',x+1,l.z+2.95,{boden:hoch-.05,s:[r()<.3?1:2.02,.8,1.5],ton:nah(.75,.95)});}
    // Offene Schenkel zu a und b bleiben frei
    const n=l.z-2.75,s=l.z+2.75;
    if(si<0){fest((l.a+l.b)/2,n,l.b-l.a+5.4,.5);fest((innen+aussen)/2-.0,s,aussen-innen+1,.5);}else{fest((l.a+l.b)/2,s,l.b-l.a+5.4,.5);fest((innen+aussen)/2,n,aussen-innen+1,.5);}
    for(const x of [l.a-2.8,l.b+2.8])fest(x,l.z,.5,5.6);
    // Brücke, wo das Tal darunter liegt
    const flach=[];if(l.a<122&&l.b>74){const x0=Math.max(74,l.a-2.6),x1=Math.min(122,l.b+2.6);flach.push([x0,x1,l.z-2.6,l.z+2.6]);}
    for(const x of [l.a,l.b])if(luft(x))flach.push([x-2.6,x+2.6,si>0?9.4:l.z+2.6,si>0?l.z-2.6:-9.4]);
    for(const [x0,x1,z0,z1] of flach){const g=new T.BoxGeometry(x1-x0,.7,z1-z0),p=g.attributes.position,u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setXY(i,(p.getX(i)+(x0+x1)/2)/3.5,(p.getZ(i)+p.getY(i)+(z0+z1)/2)/3.5);const m=new T.Mesh(g,K.pflaster);m.position.set((x0+x1)/2,-.35,(z0+z1)/2);m.receiveShadow=true;m.name='Gang';sektor(m.position.x).add(m);
     if(x1-x0<6)for(const v of [-1,1]){for(let z=z0+1;z<z1;z+=2)setze('wall_half',(x0+x1)/2+v*2.6,z,{boden:-.05,ry:Math.PI/2*v,s:[2.02,1.1,1.5],ton:.9});fest((x0+x1)/2+v*2.75,(z0+z1)/2,.5,z1-z0);}
     for(let z=z0+2;z<z1;z+=6)for(let x=x0+2;x<x1;x+=9)setze('pillar',x,z,{boden:-8.4,s:[3,3.9,3],ton:.6});}
    // Tor
    const gx=l.a,gz=si*(Q.rand(gx)+5);K.tor('link-'+l.id,l.name,gx,gz,'z');for(const v of [-1,1]){setze('pillar',gx+v*2.75,gz,{boden:luft(gx)?0:y0(gx,gz),s:[1.7,1.55,1.7]});fest(gx+v*2.75,gz,.95,.95);}
   }
   // Tore am Hang
   for(const [id,x,z,name] of [['terrace750',47,-34,'Terrassentor'],['upper750',288,-34,'Oberer Umgang']]){K.tor('link-'+id,name,x,z,'x');const ende=-K.kante(x,-1)-.4;for(const v of [-1,1]){setze('pillar',x,z+v*2.4,{s:[1.4,1.4,1.4]});fest(x,z+v*2.4,.85,.85);}
    for(const [a,b] of [[ende,z-2.7],[z+2.7,-21.8]])if(b-a>.6)mauer(x,a,x,b,{h:2,blick:'o',wild:.12});}
  }

  // ---- Ränder: Felsen und kahle Bäume dort, wo der Weg endet ----
  function raender(){
   const steine=[],baeume=[];
   for(const s of [-1,1])for(let x=16;x<312;x+=nah(3.4,5.4)){if(x>72&&x<124)continue;const k=K.kante(x,s),z=s*(k+nah(1.6,3.2));if(K.gang(x,z)||K.gang(x+2.4,z)||K.gang(x-2.4,z)||K.gang(x,z+s*4)||Math.abs(x-KRYPTA)<5&&s<0||GAENGE.some(l=>Math.sign(l.z)===s&&Math.min(Math.abs(x-l.a),Math.abs(x-l.b))<5&&Math.abs(z)>20))continue;
    const h=nah(1.7,3.4)*(s>0?.62:1);steine.push([x,y0(x,z)-h*.22,z,h,r()*6.283]);if(r()<.55)steine.push([x+nah(1,2.4),y0(x+1.6,z+s*2)-.5,z+s*nah(1.6,3),h*nah(.6,1.1),r()*6.283]);
    if((x<74||x>124&&x<172||x>270)&&r()<(s<0?.55:.25)&&(s<0||x<74)){const zz=z+s*nah(1,4);baeume.push([x+nah(-1,1),y0(x,zz)-.2,zz,nah(.8,1.45),r()*6.283]);}}
   for(const [x,z,s] of [[29.6,-9.6,1],[50.4,-10.6,1.1],[66,-12.6,1.2],[47.4,-22.6,1],[31,-28.4,.9],[68.6,-24.6,1.1],[53.4,-37.4,1.2],[27.4,-17.4,1.1],[34,30,1],[66.4,31.4,1.1],[127.2,-19.4,1],[143.6,-20.8,1.1],[168.4,-20,1],[183,-21.4,1],[209,-24.2,1.1],[263.4,-22.6,1.1],[284,-24,1]]){baeume.push([x,y0(x,z)-.12,z,s,x*z]);fest(x,z,.55,.55);}
   // Talkanten des Aquädukts und das Ende der Welt im Osten
   for(const x of [72.9,123.1])for(let z=-52;z<52;z+=nah(3,4.6)){if(Math.abs(z)<10.6||z>0&&z<16||Math.abs(Math.abs(z)-32)<4.6)continue;const h=nah(1.4,2.6)*(z>0?.6:1);steine.push([x+nah(-.5,.5),y0(x<98?73:123,z)-h*.35,z,h,r()*6.283]);}
   for(let z=-46;z<46;z+=nah(3,4.4)){if(Math.abs(z)<11)continue;const h=nah(2.2,4)*(z>0?.6:1);steine.push([314.6+nah(-.4,1.4),-h*.2,z,h,r()*6.283]);}
   Q.baeume(baeume,sektor);
   const zellen=new Map();for(const q of steine){const g=sektor(q[0]),k=g.uuid+(q[2]>0);if(!zellen.has(k))zellen.set(k,{g,l:[]});zellen.get(k).l.push(q);}
   const mitte=new T.Matrix4().makeTranslation(-felsen.center.x,-felsen.bounds.min.y,-felsen.center.z);
   // Felsen am Rand stehen weit weg: gröbere Form, einmal gerechnet und überall geteilt
   const grobe=new Map(),fern=q=>{if(!grobe.has(q))grobe.set(q,grob(T,q,13));return grobe.get(q);};
   for(const {g,l} of zellen.values())for(const t of felsen.parts){const b=new T.InstancedMesh(fern(t.geometry),K.felsMat(t.material),l.length);l.forEach(([x,y,z,h,a],i)=>{M.compose(V.set(x,y,z),D.setFromAxisAngle(S.set(0,1,0),a),new T.Vector3(1,.8+.4*Math.abs(Math.sin(a)),1).multiplyScalar(h/felsen.size.y)).multiply(mitte).multiply(t.matrixWorld);b.setMatrixAt(i,M);});b.computeBoundingSphere();b.receiveShadow=true;b.name='Felsrand';g.add(b);}
  }

  // Schlucht unter dem Aquädukt: Felswände und zwei Lagen Dunst
  function schlucht(){
   for(const [x,ry] of [[74,Math.PI/2],[122,-Math.PI/2]]){const g=new T.PlaneGeometry(112,11,56,4),u=g.attributes.uv,p=g.attributes.position;for(let i=0;i<u.count;i++){u.setXY(i,u.getX(i)*28,u.getY(i)*2.8);p.setZ(i,p.getY(i)>5.4?0:.5*Math.sin(p.getX(i)*.9+p.getY(i))+.4*Math.sin(p.getX(i)*2.3)+.5);}g.computeVertexNormals();const w=new T.Mesh(g,K.fels);w.rotation.y=ry;w.position.set(x,-5.55,0);w.name='Schlucht';sektor(98).add(w);}
   const c=document.createElement('canvas');c.width=c.height=128;const q=c.getContext('2d'),z=zufall(5);for(let i=0;i<90;i++){const a=z()*128,b=z()*128,R=14+z()*26,al=.05+z()*.1;for(const dx of [-128,0,128])for(const dy of [-128,0,128]){const v=q.createRadialGradient(a+dx,b+dy,0,a+dx,b+dy,R);v.addColorStop(0,'rgba(255,255,255,'+al+')');v.addColorStop(1,'rgba(255,255,255,0)');q.fillStyle=v;q.fillRect(a+dx-R,b+dy-R,R*2,R*2);}}
   for(const [y,o,k,v] of K.wasserNeu?[[-3.6,.20,.8,.009]]:[[-6.4,1.5,1,.004],[-3.6,.62,.8,.009]]){const t=new T.CanvasTexture(c);t.wrapS=t.wrapT=T.RepeatWrapping;t.repeat.set(2*k,4*k);const m=new T.MeshBasicMaterial({map:t,color:K.wasserNeu?0x4b4f55:0x5a7082,transparent:true,opacity:Math.min(1,o),depthWrite:false}),n=new T.Mesh(new T.PlaneGeometry(47.6,112),m);n.rotation.x=-Math.PI/2;n.position.set(98,y,0);n.name='Dunst';n.renderOrder=y;n.onBeforeRender=()=>{t.offset.x=performance.now()*.001*v%1;};sektor(98).add(n);}
  }

  W.neuesFeld?.();
  // Kommt zuletzt, damit der Zufall der übrigen Bauten gleich bleibt
  function osttor(){
   // Mauer beiderseits des Osttors: Sie verdeckt die harte Kante zwischen den Böden der beiden Gebiete
   mauer(14.1,-19,14.1,-4.7,{h:2.3,blick:'o',wild:.3,sperre:false});mauer(14.1,4.7,14.1,17.5,{h:1.25,blick:'o',wild:.4,sperre:false});
   // Torflügel stehen im Schatten des Torbaus: hellere Bretter und Beschläge, damit sie nicht als schwarze Flächen wirken
   let wurzel=sektor(16);while(wurzel.parent)wurzel=wurzel.parent;wurzel.traverse(o=>{if(o.isMesh&&o.name==='zusammengefasst'&&o.parent?.parent&&Math.abs(o.parent.parent.position.x-13)<.01&&Math.abs(Math.abs(o.parent.position.z)-3.1)<.2&&!o.userData.hell82){o.userData.hell82=true;const holz=!!o.material.map;o.material=o.material.clone();if(holz){o.material.color.r*=6;o.material.color.g*=6.5;o.material.color.b*=7;}else o.material.color.multiplyScalar(4);if(!holz)o.material.metalness=.15;}});
  }
  // Neues Wasser (engine/wasser.js) mit eigenem Zufall, deshalb bleibt alles andere an seinem Platz
  function wasserflaechen(){K.wasserNeu?.aquaedukt({gruppe:sektor(98),tal:K.tal,lampen,felsMat:K.felsMat,felsen});}
  // Schmiede des Zwergs an der Nordwand der Halle (engine/zwergenschmied.js), eigener Zufall ist nicht nötig
  function glutschmiede(){
   const U=-TIEF-.08,B={boden:U};
   setze('wall_arch',246,-7.05,{...B,s:[1.75,1.42,1.9],ton:[.62,.50,.46]});for(const v of [-1,1]){setze("block_cap",246+v*1.28,-6.62,{...B,s:[.62,.72,1.5],ton:[.55,.44,.40]});setze('pillar',246+v*1.95,-6.95,{...B,s:[1.15,1.36,1.15],ton:[.66,.54,.50]});}
   setze('block_cap',246,-6.30,{...B,s:[2.1,.62,.30],ton:[.50,.38,.34]});setze('stairs_low',246,-7.5,{...B,y:2.45,s:[3.1,1.2,1.1],ry:Math.PI,ton:[.5,.42,.4]});setze('wall',246,-7.8,{...B,y:2.7,s:[1.7,1.3,1.1],ton:[.42,.36,.35]});
   setze('block_cracked',248.1,-5.6,{...B,s:[.7,.45,.6],ry:.3,ton:.5});setze('plank_stack',248.9,-4.7,{...B,s:.7,ry:1.4,ton:.3});
   fest(246,-7,4.6,1.7);fest(248.1,-5.6,1,.8);fest(248.9,-4.7,.9,1.1);fest(244.15,-4.75,.8,.8);
  }
  // Halle der Namen (Entwurf): Treppe, Gang, Halle mit schrägen Ecken, Nische. Maße und Kerzen stehen in gruftring.js
  function kammer(){
   const X=342,Z=-80,B={boden:0},o=(n,x,z,q={})=>setze(n,X+x,Z+z,{...B,...q}),n=WAND.length;
   for(let i=0;i<n-1;i++){const [ax,az,ha]=WAND[i],[bx,bz,hb]=WAND[i+1],L=Math.hypot(bx-ax,bz-az),k=Math.max(1,Math.round(L/1.55));let nx=-(bz-az)/L,nz=(bx-ax)/L;const mx=(ax+bx)/2,mz=(az+bz)/2;if(zurWand(mx+nx*.4,mz+nz*.4).d>0){nx=-nx;nz=-nz;}const ry=Math.atan2(nx,nz);
    for(let j=0;j<k;j++){const v=(j+.5)/k,h=(ha+(hb-ha)*v)*(.96+.08*r()),reihen=h>2.2?2:1,rh=h/reihen;for(let q=0;q<reihen;q++){const w=r();o(q===reihen-1&&w<.16&&h>1?'wall_broken':w<.42?'wall_cracked':'wall',ax+(bx-ax)*v,az+(bz-az)*v,{y:q*rh*.99,s:[L/k*1.03,rh,1.7],ry,ton:.62+.12*r()});}}}
   // Pfeiler an Gang, Seiten, Ecken und Nische
   for(const v of [-1,1]){for(const [x,z,h,s] of [[2.15,7.3,1.05,1.35],[8.95,3.2,.85,1.3],[8.9,-.4,1.25,1.35],[8.85,-4,1.5,1.45],[5.5,-7.5,1.8,1.5],[2.95,-7.6,1.95,1.6]])o('pillar',v*x,z,{s:[s,h,s],ton:.82});
    o('railing_stone_post',v*5.1,7.1,{s:[1.5,.85,1.5],ton:.75});}
   // Beinnischen in den Seitenwänden
   for(const [x,z,ry] of [[-8.75,1.4,PI/2],[8.75,1.4,-PI/2],[-8.7,-2.2,PI/2],[8.7,-5.0,-PI/2]]){o('bone_pile',x+Math.sin(ry)*.1,z,{ry:z,s:[1.05,1.5,.9],ton:.72});}
   // Särge stehen im Gang an der Wand, einer ist offen
   o('coffin',-1.95,12.2,{y:.92,rx:PI/2-.10,ry:PI/2,s:.95,ton:.5});o('coffin_open',1.95,13.4,{y:.92,rx:PI/2-.10,ry:-PI/2,s:.95,ton:.5});o('coffin',1.95,9.1,{y:.92,rx:PI/2-.12,ry:-PI/2,s:.95,ton:.46});
   o('skeleton',-1.15,8.6,{ry:.4,s:.86,ton:.72});
   // Treppe zum Sarg hinauf
   for(let i=0;i<4;i++)for(const v of [-1,0,1])o('stairs_low',v*1.32,15.95+i*.66,{y:i*.36,s:[1.33,.72,.72],ry:PI,ton:.66+.1*r()-.05*i});
   // Zwei Äbte ohne Namen, davor Schutt
   o('sarcophagus',-6.5,-5.35,{ry:PI/4,s:.95,ton:.75});o('sarcophagus_open',6.45,-5.45,{ry:-PI/4,s:.95,ton:.72});fest(X-6.6,Z-5.4,1.5,1.5);fest(X+6.6,Z-5.5,1.5,1.5);
   o('skeleton',6.9,4.2,{ry:-2.2,s:.92,ton:.7});schutt(X-7.5,Z+3.2,1.3,B);schutt(X+4.6,Z-7.2,1.1,B);schutt(X-4.4,Z+6.6,1.0,B);
   // Aushub neben den offenen Gräbern und seine Werkbank
   for(const [x,z,s] of [[1.95,-9.0,2.1],[-1.9,-8.5,1.5],[-8.5,1.7,1.2],[8.5,-1.0,1.1]])o('rubble',x,z,{ry:x*3,s:[s,s*1.5,s*.85],ton:[.42,.35,.29]});
   fest(X-7.55,Z+.2,1.0,2.1);fest(X+7.6,Z-2.2,1.0,2.1);
   o('block_cap',2.65,-10.1,{s:[.9,.8,.9],ton:.75});o('block_cracked',-2.7,-10.2,{s:[.85,.6,.85],ry:.3,ton:.7});o('bone_pile',2.55,-10.0,{y:.78,s:.6,ton:.75});o('plank_stack',-2.6,-7.9,{ry:.3,s:.62,ton:.5});
   for(const [x,z,s] of KERZEN)kerzen(X+x,Z+z,s,B);
  }
  for(const [n,f] of Object.entries({pilgerweg,aquaedukt,siedlung,abtei,gewoelbe,heiligtum,gaenge,raender,schlucht,osttor,wasserflaechen,glutschmiede,kammer}))try{f();}catch(e){console.warn('Totenweg '+n+':',e);}
  haeuserBuendeln();W.buendeln(x=>sektor(x),'bau2');fertig=true;
  return {lampen};
 }
 function kiste(){const w=new T.Group();for(const t of dorf.get('kiste')){const g=t.g.clone(),p=g.attributes.position,f=new Float32Array(p.count);for(let i=0;i<p.count;i++)f[i]=p.getY(i)*.62;g.setAttribute('fuss82',new T.BufferAttribute(f,1));const o=new T.Mesh(g,t.m);o.receiveShadow=true;w.add(o);}w.scale.set(.86,.6,.66);return w;}
 return {vorab,bauen,kiste,tiefe,rand,GAENGE,WEGE,get bereit(){return !!dorf;},get fertig(){return fertig;}};
}import {grob} from './wasser.js';

