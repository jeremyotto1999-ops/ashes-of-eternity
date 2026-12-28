// Die sechs neuen Gegner aus Kapitel II (Entwurf, siehe Dokumentation): Verhalten, Ansagen am Boden, Treffer, Klänge.
// Haltungen und Zeiten der Bewegungen stehen in totenweg-gegner-plan.js. Vergleich ohne sie: ?gegner=alt
import {rigLesen,bewegungen} from './totenweg-bewegung.js';
import {PLAN} from './totenweg-gegner-plan.js';
import {SAREN} from './balance.js';
import {PLAN as WALDPLAN,TIER,umspielen} from './wald-plan.js';
import {leib,clips as mutterClips,HOEHE as MUTTERHOCH} from './webmutter.js';
import {morvan} from './morvan.js';
import {WALD_ART,WALD_ANGRIFF,WALD_ORTE,KLANGART,GROSSE,waldVerhalten} from './wald-gegner.js';
import {ASCHE_ART,ASCHE_ANGRIFF,ASCHE_ORTE,ASCHE_KLANG,ASCHE_EXTRA,ASCHE_GROSS,ascheVerhalten,ungesehenStoff} from './asche-gegner.js';
import {STURM,rossStoff,schwarmClips} from './ross-schwarm.js';
import {PLAN as ASCHEPLAN,TIER as ASCHETIER} from './asche-gegner-plan.js';
import {AB} from './asche-plan.js';
import {PLAN as Y3PLAN} from './ysolde-plan.js';
import {hohlerStoff} from './hohler-stoff.js';
import {YWANDEL,ysoldeStoff,schwingeMerken,rueckenMerken} from './ysolde-stoff.js';

const PI=Math.PI,{sin,cos,hypot,min,max,atan2,random}=Math;
// h Höhe im Spiel (Ruhehaltung), v Tempo, vz Tempo des Gang-Clips bei normaler Geschwindigkeit, steht Haltung bis zum Taumeln
export const ART={
 pilger:{name:'Kniender Pilger',hp:82,h:2.02,v:1.30,vz:.95,steht:1,asche:62},
 ertrunkener:{name:'Ertrunkener',hp:118,h:1.98,v:.86,vz:.62,steht:2,asche:80},
 namenlos:{name:'Namenloser',hp:44,h:1.98,v:2.45,vz:2.1,steht:1,asche:32},
 glocke:{name:'Glockenträger',hp:236,h:2.95,v:1.10,vz:.95,steht:3,asche:165},
 kriecher:{name:'Gruftkriecher',hp:58,h:2.12,v:3.5,vz:2.6,steht:1,asche:56},
 chor:{name:'Stummer Chorsänger',hp:96,h:2.66,v:1.45,vz:1.2,steht:1,asche:95},
 // Versteckter Boss in der Halle der Namen (engine/gruftring.js, engine/morvan.js). Name und Geschichte sind ein Entwurf
 hueter:{name:'Morvan, der bleiche Hüter',hp:1650,h:2.77,v:1.75,vz:1.16,steht:7,asche:900},
 // Steht vor Garrans Tor (Gebiet 1), ersetzt den Verfallenen Koloss
 torknecht:{name:'Garrans Torknecht',hp:400,h:2.72,v:1.7,vz:1.02,steht:6,asche:240},
 // Krypta auf dem Friedhof (Gebiet 1), bewacht die Truhe hinter dem Gitter
 gruftwacht:{name:'Kryptawächter',hp:190,h:2.58,v:1.55,vz:1.0,steht:4,asche:150},
};
Object.assign(ART,WALD_ART); // Gebiet 3, Verhalten in wald-gegner.js
const IM_WALD=new Set(Object.keys(WALD_ART));
Object.assign(ART,ASCHE_ART); // Gebiet 4, Verhalten in asche-gegner.js
const IN_ASCHE=new Set(Object.keys(ASCHE_ART)),EIGEN=new Set([...IM_WALD,...IN_ASCHE]),TIERE={...TIER,...ASCHETIER};
// Im Gewölbe ist es dunkel: helle, kalte Haut, damit man ihn kommen sieht
// Kantenlicht in den Aschefeldern: flaches Tuch und nasse Haut brauchen weniger, sonst werden sie weiß
const KANTE={fahne:.16,versunken:.55,schuetze:.8,ysolde3:.6};
const HELL={hueter:1.75,kriecher:1.9,pilger:1.25,torknecht:1.4,gruftwacht:1.15};
// r Reichweite, w halber Winkel, s Schaden, l Vorstoß in Metern, ab/bis Abstand für den Einsatz, k Pause danach
const ANGRIFF={
 pilger:{Attack:{r:1.85,w:.72,s:11,l:.45,bis:2.1,k:1.1,rat:'Doppelfaust · zur Seite!'},Sturz:{r:1.35,w:.62,s:14,l:2.2,ab:2.1,bis:3.3,k:1.6,rat:'Sturz · seitlich ausweichen!'}},
 ertrunkener:{Attack:{r:1.75,w:.80,s:8,l:.25,bis:1.75,k:1.5,rat:'Griff · Abstand, sonst hält er fest!'},Schwall:{r:3.9,w:.42,s:12,l:0,ab:1.9,bis:3.7,k:2.6,rat:'Wasserschwall · aus dem Kegel!'}},
 namenlos:{Attack:{r:1.75,w:.85,s:7,l:.35,bis:2.0,k:1.7,rat:'Krallenhieb · zurückweichen!'},Sprung:{r:1.15,w:.75,s:9,l:2.6,ab:2.3,bis:3.7,k:2.3,rat:'Sprungstoß · zur Seite!'}},
 glocke:{Attack:{r:2.35,w:.48,s:24,l:.6,bis:2.9,k:1.3,rat:'Hammerschlag · zur Seite!'},Schwung:{r:2.75,w:1.75,s:18,l:0,bis:2.6,k:1.4,rat:'Rundschwung · Abstand!'},Gelaeut:{r:6.4,w:PI,s:15,l:0,bis:7,k:2,rat:'Geläut · durch die Welle ausweichen!'}},
 kriecher:{Attack:{r:1.6,w:.8,s:7,l:.4,bis:1.9,k:1.2,rat:'Doppelkralle · zurückweichen!'},Sprung:{r:1.05,w:.8,s:11,l:3.1,ab:2.4,bis:4.2,k:1.9,rat:'Flachsprung · zur Seite!'}},
 chor:{Attack:{r:0,w:0,s:11,l:0,bis:10,k:1.9,rat:'Schriftzeichen · ausweichen!',fern:true},Segen:{r:0,w:0,s:0,l:0,bis:12,k:2,rat:'Er stärkt die anderen!',fern:true},Stoss:{r:2.5,w:PI,s:8,l:0,bis:2.3,k:1.6,rat:'Rückstoß · Kreis verlassen!'}},
 hueter:{Attack:{r:3.0,w:1.1,s:50,l:.7,bis:3.3,k:.7,rat:'Spatenhieb · nah heran oder weit weg!'},Laterne:{r:3.2,w:PI,s:46,l:0,bis:2.9,k:1.05,rat:'Laternenkreis · Abstand!'},Stich:{r:1.8,w:.5,s:58,l:3.2,ab:2.9,bis:5.6,k:1.1,rat:'Spatenstich · zur Seite!'},Erde:{r:0,w:0,s:32,l:0,ab:4.6,bis:18,k:1.3,rat:'Graberde · zwischen den Klumpen hindurch!',fern:true},Graeber:{r:0,w:0,s:40,l:0,bis:18,k:.9,rat:'Er gräbt unter dir · weitergehen!',fern:true},Namen:{r:0,w:0,s:42,l:0,bis:18,k:1.2,rat:'Er ruft Namen · auf ein dunkles Feld!',fern:true}},
 torknecht:{Attack:{r:2.6,w:1.0,s:20,l:.4,bis:2.9,k:.8,rat:'Breiter Hieb · zurückweichen!'},Hieb:{r:2.9,w:.42,s:30,l:.3,bis:3,k:.9,rat:'Bodenhieb · zur Seite!'},Sturm:{r:1.5,w:.5,s:26,l:5,ab:3.2,bis:8.5,k:1.1,rat:'Sturmangriff · seitlich ausweichen!'}},
 gruftwacht:{Attack:{r:2.4,w:1.0,s:14,l:.3,bis:2.7,k:.8,rat:'Weiter Axthieb · zurückweichen!'},Hieb:{r:2.6,w:.42,s:22,l:.3,bis:2.8,k:1.0,rat:'Schlag von oben · zur Seite!'},Sturm:{r:1.45,w:.5,s:18,l:3.6,ab:3.1,bis:6,k:1.3,rat:'Sturmangriff · seitlich ausweichen!'}},
};
Object.assign(ANGRIFF,WALD_ANGRIFF,ASCHE_ANGRIFF);
// Jeder zuerst allein, später gemischt. Reihenfolge nie ändern, nur anhängen (Spielstände).
export const ORTE=[
 ['pilger',55,-3,{ry:PI*.5}],['pilger',69,-3.4,{ry:PI*.6}],
 ['ertrunkener',78,-7.5],['ertrunkener',104.6,-7.5],
 ['namenlos',158,4.6,{gr:'a',ry:-1.7}],['namenlos',160.2,3.2,{gr:'a',ry:-1.3}],['namenlos',160,8.9,{gr:'a',ry:-2}],
 ['glocke',210.6,-.6,{ry:-PI/2}],
 ['namenlos',193.4,12.6,{gr:'b',ry:-2.6}],['namenlos',191.6,14.4,{gr:'b',ry:2.4}],
 ['kriecher',235.6,-7.55,{hoch:.62}],['kriecher',237.4,-21.9,{hoch:1.2}],['kriecher',248.2,-21.9,{hoch:1.2}],
 ['chor',270.4,-2.6,{ry:-PI/2}],['chor',281.2,-1.6,{ry:-PI/2,nach:13}],['glocke',277.4,1.4,{ry:-PI/2,nach:13}],['pilger',275.4,-2.2,{ry:PI*.5,nach:13}],
 ['chor',283,19.4,{ry:-PI/2}],
 ['hueter',342,-86.7,{ry:PI}],
 ['torknecht',-19.2,.45,{ry:-PI/2}],
 ['chor',196.4,-8.6,{ry:-PI/2}],['kriecher',226.6,-7.55,{hoch:.62}],['namenlos',286.6,-5.4,{gr:'c',ry:-1.6}],['namenlos',288.2,-3.6,{gr:'c',ry:-1.6}],
 ...WALD_ORTE,...ASCHE_ORTE,
];

export function totenwegGegner(T,api){
 const arten=new Set(Object.keys(ART)),V=T.Vector3,aus={},clips=new Map();
 const eintrag=([art,x,z,o={}],i)=>({x,z,name:ART[art].name,hp:ART[art].hp,elite:false,chapter750:true,key750:art,role760:art,art82:art,id750:'neu82-'+i,scale750:1,phase750:x*.14,patrol750:0,speed750:ART[art].v,o82:o}),orte=ORTE.map(eintrag);

 // ---- Modell und Bewegungen ----
 // Augen der Großen Spinne: in der Mitte Glut, zum Rand hin dunkel wie Glas, statt einer gleichmäßig roten Scheibe
 function augen(a){a.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material)){if(m.userData.auge82)continue;m.userData.auge82=true;m.roughness=1.4;const vor=m.onBeforeCompile,ks=m.customProgramCacheKey?.bind(m);m.onBeforeCompile=function(s,r){vor?.call(this,s,r);s.fragmentShader=s.fragmentShader.replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n{float au=step(3.*totalEmissiveRadiance.g+.02,totalEmissiveRadiance.r),kn=pow(clamp(dot(normal,normalize(vViewPosition)),0.,1.),3.2);totalEmissiveRadiance*=mix(1.,.05+.62*kn,au);if(au>.5)totalEmissiveRadiance=vec3(min(totalEmissiveRadiance.r,.62),0.,0.);}');};m.customProgramCacheKey=()=>(ks?ks():'')+'|auge';m.needsUpdate=true;}});}
 async function fertig(art,a){
  if(art==='webmutter'||art==='grossespinne'){const l=mutterClips(T,art);clips.set(art,new Map(l.map(c=>[c.name,c])));api.stoff?.(a.scene,art==='grossespinne'?.055:.22);await api.texturen?.(a.scene);if(art==='grossespinne')augen(a);return {scene:a.scene,animations:l,mass:new T.Box3(new V(-1,0,-1),new V(1,MUTTERHOCH,1))};}
  if(art==='kraehen'){const l=schwarmClips(T);clips.set(art,new Map(l.map(c=>[c.name,c])));return {scene:a.scene,animations:l,mass:new T.Box3(new V(-1,0,-1),new V(1,1,1))};}
  if(TIERE[art])return tier(art,a);if(art==='seele')seelenstoff(a.scene);if(art==='ungesehen')ungesehenStoff(T,a.scene);
  const rig=rigLesen(T,a.scene);await new Promise(r=>setTimeout(r,0));
  let zeit=performance.now();const takt=()=>performance.now()-zeit<3?undefined:new Promise(r=>setTimeout(()=>{zeit=performance.now();r();},0));
  const l=await bewegungen(T,rig,(PLAN[art]||WALDPLAN[art]||ASCHEPLAN[art]||Y3PLAN[art])(T,rig),takt);clips.set(art,new Map(l.map(c=>[c.name,c])));
  a.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(a.scene,true);b.min.set(-1,0,-1);b.max.set(1,b.max.y,1);
  if(HELL[art])a.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material)){m.color?.multiplyScalar(HELL[art]);if(art==='gruftwacht'&&m.color&&m.color.r+m.color.g+m.color.b<.042)m.color.setHex(0x7c8184); /* Axtblatt: Stahl statt Schwarz */if(art==='kriecher'&&m.emissive){m.emissive.setHex(0x5c6874);m.emissiveMap=m.map;m.emissiveIntensity=.8;}}});if(art!=='ungesehen')api.stoff?.(a.scene);if(KANTE[art]!==undefined)a.scene.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))if(m.fKante){m.fKante.value=KANTE[art];/* wenig Randlicht auf dem Bannertuch, sonst leuchtet es ganz (friedhof-licht.js) */if(art==='fahne')m.userData.fahne82=true;}});if(art==='hohler')hohlerStoff(T,a.scene);if(art==='ysolde3'){ysoldeStoff(a.scene);try{schwingeMerken(T,a.scene);}catch(e){console.warn('Schwingen:',e);}}if(art==='ysolde'){rueckenMerken(T,a.scene);YWANDEL.u=ysoldeStoff(a.scene,{bild:false,an:0,feuer:.6});}await api.texturen?.(a.scene);
  return {scene:a.scene,animations:l,mass:b};
 }

 // Spinnen und Hirsch bringen eigene Bewegungen mit. Gemessen wird in der Ruhehaltung
 async function tier(art,a){
  const l=umspielen(T,a.animations,TIERE[art]);clips.set(art,new Map(l.map(c=>[c.name,c])));await new Promise(r=>setTimeout(r,0));
  const m=new T.AnimationMixer(a.scene);m.clipAction(l.find(c=>c.name==='Idle')).play();m.update(0);a.scene.updateMatrixWorld(true);const b=new T.Box3().setFromObject(a.scene,true);m.stopAllAction();m.uncacheRoot(a.scene);b.min.set(-1,0,-1);b.max.set(1,b.max.y,1);
  api.stoff?.(a.scene);if(art==='streitross')rossStoff(T,a.scene);await api.texturen?.(a.scene);return {scene:a.scene,animations:l,mass:b};
 }
 // Verlorene Seele: blass und durchscheinend, unten löst sie sich auf
 function seelenstoff(s){s.traverse(o=>{if(!o.isMesh)return;const alt=[].concat(o.material)[0],m=new T.MeshStandardMaterial({map:alt.map,normalMap:alt.normalMap,color:0xffe9e6,emissive:0xe9a7a4,emissiveMap:alt.map,emissiveIntensity:1.25,roughness:.9,transparent:true,opacity:.86,name:'Seele'});
  m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying float hoch82;').replace('#include <project_vertex>','#include <project_vertex>\nhoch82=(modelMatrix*vec4(transformed,1.)).y;');q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float hoch82;').replace('#include <opaque_fragment>','{float r8=pow(1.-abs(dot(normal,normalize(vViewPosition))),2.);outgoingLight=mix(outgoingLight,vec3(dot(outgoingLight,vec3(.4)))*vec3(1.12,1.,.99),.8)*1.35+vec3(.95,.70,.69)*r8*.75;diffuseColor.a*=smoothstep(.05,1.15,hoch82)*(.55+.45*r8+.25);}\n#include <opaque_fragment>');};m.customProgramCacheKey=()=>'seele82';o.material=m;});}
 // ---- Zeichen am Boden und in der Luft, alles vorab gebaut ----
 const buehne=new T.Group();buehne.name='Kapitel-II-Gegner';api.scene.add(buehne);
 const basis=(farbe,o={})=>new T.MeshBasicMaterial({color:farbe,transparent:true,opacity:0,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-4,...o});
 const formen=new Map(),form=w=>{const k=w.toFixed(2);if(!formen.has(k)){const f=new T.CircleGeometry(1,w>2?48:22,PI/2-w,2*w),r=new T.RingGeometry(.955,1,w>2?56:26,1,PI/2-w,2*w);for(const g of [f,r]){g.rotateX(-PI/2);g.rotateY(PI);}formen.set(k,[f,r]);}return formen.get(k);};
 for(const l of Object.values(ANGRIFF))for(const a of Object.values(l))if(a.r)form(a.w);
 const ansagen=Array.from({length:6},()=>{if(api.warnung){const o=new T.Object3D();o.visible=false;buehne.add(o);return o;}const g=new T.Group(),[f,r]=form(.36);g.add(new T.Mesh(f,basis(0x82210f)),new T.Mesh(f,basis(0x82210f)),new T.Mesh(r,basis(0xbd4720)));g.visible=false;g.renderOrder=2;buehne.add(g);return g;});
 const bild=(n,zeichne)=>{const c=document.createElement('canvas');c.width=c.height=n;zeichne(c.getContext('2d'),n);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 const weich=bild(64,(c,n)=>{const g=c.createRadialGradient(n/2,n/2,0,n/2,n/2,n/2);g.addColorStop(0,'rgba(255,255,255,1)');g.addColorStop(.55,'rgba(255,255,255,.75)');g.addColorStop(1,'rgba(255,255,255,0)');c.fillStyle=g;c.fillRect(0,0,n,n);});
 let saat=5;const zz=()=>(saat=(saat*16807)%2147483647)/2147483647;
 const rune=(c,x,y,s)=>{c.beginPath();c.moveTo(x,y-s);c.lineTo(x+(zz()-.5)*s*.3,y+s);for(let i=0;i<3;i++){const v=y-s*.8+i*s*.6,q=zz()<.5?-1:1;c.moveTo(x,v);c.lineTo(x+q*s*(.4+zz()*.4),v+(zz()-.4)*s*.7);if(zz()<.45)c.lineTo(x+q*s*.2,v+s*.55);}c.stroke();};
 const strich=(c,s)=>{c.strokeStyle='#fff';c.lineCap='round';c.lineJoin='round';c.lineWidth=s;c.shadowColor='#fff';c.shadowBlur=s*1.6;};
 const zeichen=[0,1,2,3].map(()=>new T.SpriteMaterial({map:bild(64,(c,n)=>{strich(c,4);rune(c,n/2,n/2,n*.33);}),color:0xc4bdac,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending}));
 const kreis=bild(256,(c,n)=>{strich(c,2.5);for(const r of [.47,.36]){c.beginPath();c.arc(n/2,n/2,n*r,0,7);c.stroke();}for(let i=0;i<14;i++){c.save();c.translate(n/2,n/2);c.rotate(i/14*2*PI);rune(c,0,-n*.415,n*.032);c.restore();}});
 const flach=new T.PlaneGeometry(2,2);flach.rotateX(-PI/2);
 const schatten=Array.from({length:3},()=>{const m=new T.Mesh(flach,basis(0x000000,{map:weich}));m.visible=false;m.renderOrder=1;buehne.add(m);return m;});
 const segen=Array.from({length:6},()=>{const m=new T.Mesh(flach,basis(0xb3ad9d,{map:kreis}));m.visible=false;buehne.add(m);return m;});
 const [,wRing]=form(PI),wellen=Array.from({length:2},()=>{const m=new T.Mesh(wRing,basis(0xb9a58a));m.visible=false;m.userData.t=-1;buehne.add(m);return m;});
 const flug=Array.from({length:6},(_,i)=>{const s=new T.Sprite(zeichen[i%4]),b=new T.Mesh(flach,basis(0xa8a291,{map:weich}));s.visible=b.visible=false;s.scale.setScalar(.78);b.scale.setScalar(.45);buehne.add(s,b);return {s,b,t:0,v:new V(),n:0};});
 const kerze=new T.SpriteMaterial({map:api.glanz(),color:0xff9a45,transparent:true,opacity:.85,depthWrite:false,blending:T.AdditiveBlending});
 const sichel=new T.SpriteMaterial({map:bild(64,(c,n)=>{strich(c,5);c.beginPath();c.arc(n*.36,n/2,n*.34,-1.1,1.1);c.arc(n*.20,n/2,n*.40,.86,-.86,true);c.fillStyle='#fff';c.fill();}),color:0x58c795,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending});
 const frei=l=>l.find(m=>!m.visible);
 const GROSS=new Set(['glocke','hueter','torknecht','gruftwacht',...GROSSE,...ASCHE_GROSS]),GLOCKIG=new Set(['hueter','torknecht','gruftwacht']);
 // Beim Vorladen einmal alles sichtbar, damit im Kampf kein Shader mehr entsteht
 function probe(an,o){if(o?.x>14&&o.x<380||!an)M.probe(an,o);for(const m of [...ansagen,...schatten,...segen,...wellen,...flug.flatMap(f=>[f.s,f.b])]){m.visible=an;if(an)m.position.set(o.x,o.y+.1,o.z);}if(!an||o.x>380&&o.x<AB)W.probe(an,o);if(!an||o.x>=AB)Q4.probe(an,o);}

 // ---- Zustand ----
 const neu=e=>{const o=e.o82||{};return {z:'lauer',t:0,id:1,clip:e.art82==='pilger'?'Gebet':'Lauer',tempo:1,kalt:.4,immun:0,haltung:0,gier:0,runde:0,hx:e.x,hz:e.z,ansage:null};};
 const zu=e=>{if(!e.n82){e.n82=neu(e);stellen(e);}return e.n82;};
 function stellen(e){const g=e.g,z=e.n82,o=e.o82||{};g.position.set(e.x,api.boden(e.x,e.z),e.z);g.rotation.y=o.ry??0;
  if(e.art82==='kriecher')g.position.y+=o.hoch||.6;else if(o.hoch)g.position.y+=o.hoch;if(e.art82==='ertrunkener'){z.hz=-5.3;}}
 function setze(z,art,clip,tempo=1){z.z=art;z.t=0;z.clip=clip;z.tempo=tempo;z.id++;}
 const geh=(z,clip,tempo)=>{if(z.clip!==clip){z.clip=clip;z.id++;}z.tempo=tempo;};
 const dauer=(e,c)=>clips.get(e.art82)?.get(c)?.duration||1;
 const daten=(e,c)=>clips.get(e.art82)?.get(c)?.userData||{};
 const LAUERN=new Set(['lauer','schatten','auftritt']);
 const fest=e=>!!e.art82&&(LAUERN.has(zu(e).z)||EIGEN.has(e.art82)&&['kino','decke','sprung','faden','fall','weg','phase'].includes(zu(e).z));
 const still=e=>!!e.art82&&(z=>z.z==='lauer'||z.z==='schatten')(zu(e));
 const zielbar=(e,d)=>!e.art82||!still(e)&&!(e.art82==='ertrunkener'&&zu(e).z==='auftritt'&&zu(e).t<1.5)||e.art82==='pilger'&&d<2.5||['namenlos','glocke','chor'].includes(e.art82);
 // Kurz vor dem Schlag und nah genug? Zählt für gutes Ausweichen.
 const droht=(e,d)=>{const z=e.n82;if(e.art82==='hueter'&&M.droht(api.held().position))return true;if(STURM[e.art82]&&(z?.z==='sturm'&&!z.hat||z?.z==='anlauf'&&z.t>STURM[e.art82].ansage-.12)){const X=STURM[e.art82],q=api.held().position,a=e.g.position,x=q.x-a.x,y=q.z-a.z,v=x*Math.sin(z.winkel)+y*Math.cos(z.winkel);return v>-.6&&v<X.v*.40+X.treffer&&Math.abs(x*Math.cos(z.winkel)-y*Math.sin(z.winkel))<X.breite*.5+.35;}if(z?.z!=='angriff'||z.tat||!z.a)return false;const s=daten(e,z.a.clip||z.name).schlag;return s-z.t<.42&&d<(z.a.r||z.a.nah||0)+(z.a.l||0)+.5;};
 const imKampf=e=>e.art82&&!still(e)&&zu(e).gier>0;
 function abbruch(e){const z=e.n82;if(z?.ansage){z.ansage.visible=false;z.ansage=null;}if(z?.schatten){z.schatten.visible=false;z.schatten=null;}if(halt.e===e)halt.e=null;e.strike760=null;}
 function ruhe(e){if(!e.art82||!e.n82||e.n82.frisch)return;abbruch(e);if(IM_WALD.has(e.art82))W.ruhe(e);else if(IN_ASCHE.has(e.art82))Q4.ruhe(e);e.n82=neu(e);e.n82.frisch=true;stellen(e);e.segen82=e.ruf82=0;}
 function leer(){for(const f of flug){f.t=0;f.s.visible=f.b.visible=false;}for(const m of [...ansagen,...schatten,...segen,...wellen]){m.visible=false;m.userData.t=-1;}halt.e=null;W.leer();M.leer();Q4.leer();}
 const klang=(e,n,l=.3,r=1)=>e.art82==='hueter'&&(n==='segen'||n==='landung')?api.klang(n==='segen'?'neu82_chor_segen':'neu82_kriecher_landung',l,r*(.96+random()*.08),e.g.position):IN_ASCHE.has(e.art82)?api.klang('neu82_'+ASCHE_KLANG[e.art82][0]+'_'+n,l,r*ASCHE_KLANG[e.art82][1]*(.96+random()*.08),e.g.position):IM_WALD.has(e.art82)?api.klang('neu82_'+KLANGART[e.art82][0]+'_'+n,l,r*KLANGART[e.art82][1]*(.96+random()*.08),e.g.position):api.klang('neu82_'+(GLOCKIG.has(e.art82)?'glocke':e.art82)+'_'+n,l,r*(e.art82==='hueter'?.8:e.art82==='torknecht'?1.16:e.art82==='gruftwacht'?1.3:1)*(.96+random()*.08),e.g.position);
 const klaenge=a=>{if(IN_ASCHE.has(a))return [...['ruf','hieb','weh','tod'].map(n=>ASCHE_KLANG[a][0]+'_'+n),...(ASCHE_EXTRA[a]||[])].map(n=>'neu82_'+n);if(IM_WALD.has(a))return [...['ruf','hieb','weh','tod'].map(n=>KLANGART[a][0]+'_'+n),...({jaegermeister:['horn','hund','fluestern'],jaegerin:['netz'],webmutter:['netz','mutter_sturz','mutter_tritt','mutter_biss','mutter_faden','mutter_spann','mutter_wandel'],grossespinne:['netz','fluestern','nest_knarren','nest_tritt','nest_schrei','nest_heben','nest_stoss','nest_sprung','nest_sturz','nest_netz','nest_trommel'],seele:['fluestern'],wurzeltraeger:['wurzel']}[a]||[])].map(n=>'neu82_'+n);const art=GLOCKIG.has(a)?'glocke':a;return [...['ruf','hieb','weh','tod'],...({ertrunkener:['schwall'],glocke:['schlag'],kriecher:['landung'],chor:['segen']}[art]||[])].map(n=>'neu82_'+art+'_'+n).concat(a==='hueter'?['neu82_chor_segen','neu82_kriecher_landung']:[]);};
 function laut(e,ev){if(ev==='hit')klang(e,'weh',.26);else if(ev==='death')klang(e,'tod',GROSS.has(e.art82)?.42:.32);return true;}

 // ---- Festhalten (Ertrunkener) ----
 const halt={e:null,t:0};
 function haltTick(dt,wehrt){ // true: der Held kommt nicht vom Fleck. Ausweichen lockert den Griff.
  if(!halt.e)return false;halt.t-=dt+(wehrt?.32:0);if(halt.t<=0||halt.e.life<=0||halt.e.n82?.z!=='angriff'){halt.e=null;return false;}return true;}

 // ---- Treffer ----
 const staerke=e=>e.segen82>0?1.25:1;
 function trifft(e,r,w,s,winkel=e.g.rotation.y){
  const a=e.g.position,q=api.held().position,dx=q.x-a.x,dz=q.z-a.z,d=hypot(dx,dz);
  if(Math.abs(a.y-q.y)>1.5||d>r||e.life<=0)return false;
  if(w<3&&d>.35&&(dx*sin(winkel)+dz*cos(winkel))/d<cos(w))return false;
  if(!api.treffbar()||!api.sicht(a.x,a.z,q.x,q.z))return false;return api.schaden(Math.round(s*staerke(e)),a);
 }
 function ansage(e,z,a,schlag){
  const m=frei(ansagen);if(!m||!a.r)return;if(api.warnung){const sprung=a.l>1;m.visible=true;z.ansage=m;z.schlag=schlag;z.wruf=null;zeige(e,z);z.wruf=api.warnung.neu({an:m,wie:api.warnung.wieVon(e.art82,z.z==='schatten'?'Auftritt':z.name),...(sprung?{bahn:true,r:a.r+a.l,breite:max(1.3,1.9*a.r*sin(min(a.w,1.2)))}:{r:a.r+a.l,halb:a.w})});return;}const hell=e.g.position.x>380&&e.g.position.x<AB,glut=e.g.position.x>=AB;for(let i=0;i<3;i++)m.children[i].material.color.setHex(i<2?hell?0xd9cbbb:glut?0x9c2c10:0x82210f:hell?0xff2618:glut?0xff6a24:0xbd4720);const [f,r]=form(a.l>1?.36:a.w);m.children[0].geometry=m.children[1].geometry=f;m.children[2].geometry=r;m.visible=true;m.scale.setScalar(a.r+a.l);z.ansage=m;z.schlag=schlag;zeige(e,z);
 }
 function zeige(e,z){const m=z.ansage;if(!m)return;const v=min(1,z.t/z.schlag),a=e.g.position;if(!z.los)m.position.set(a.x,a.y+(a.x>=AB?.17:a.x>380?.40:.075),a.z);m.rotation.y=z.winkel;if(api.warnung){if(z.wruf?.an===m)z.wruf.v=v;return;}m.children[1].scale.setScalar(.12+.88*v);const gr=z.a?.w>3?.45:1;m.children[0].material.opacity=.15*gr;m.children[1].material.opacity=(.14+.30*v)*gr;m.children[2].material.opacity=.32+.45*v;}
 function schritt(e,x,z){const a=e.g.position;if(!api.schrittFrei(e,x,z))return false;a.x=x;a.z=z;return true;}
 function lauf(e,x,z,v,dt){ // weicht seitlich aus, wenn etwas im Weg steht
  const a=e.g.position,dx=x-a.x,dz=z-a.z,l=hypot(dx,dz);if(l<.08)return 0;const s=min(l,v*dt),w=atan2(dx,dz);
  for(const o of [0,.6,-.6,1.2,-1.2,1.7,-1.7])if(schritt(e,a.x+sin(w+o)*s,a.z+cos(w+o)*s)){api.aufBoden(e.g);return s/dt;}return 0;
 }
 function beginne(e,z,name,laut=true){const a=ANGRIFF[e.art82][name],u=daten(e,a.clip||name);setze(z,'angriff',a.clip||name);z.a=a;z.name=name;z.winkel=e.g.rotation.y;z.los=false;z.weg=0;z.tat=0;z.runde++;z.weit=a.l;
  if(a.l){let s=0;for(let i=.1;i<=a.l+.01;i+=.1){if(!api.wegFrei(e,e.g.position.x+sin(z.winkel)*i,e.g.position.z+cos(z.winkel)*i))break;s=i;}z.weit=s;}
  ansage(e,z,a,u.schlag);if(laut&&name!=='Gelaeut')klang(e,name==='Segen'?'segen':'ruf',.2,1.12);}

 // ---- Fernes: Schriftzeichen, Druckwelle, Segen ----
 function werfen(e,winkel){const f=flug.find(f=>f.t<=0);if(!f)return;const a=e.g.position,boss=e.art82==='hueter';f.t=2.3;f.boss=boss;f.v0=boss?8.2:5.6;f.n=Math.round((boss?ANGRIFF.hueter.Erde:ANGRIFF.chor.Attack).s*staerke(e));f.s.material=boss?M.erde:zeichen[Math.floor(random()*4)];f.s.scale.setScalar(boss?1.15:.78);f.s.position.set(a.x+sin(winkel)*.7,a.y+1.35,a.z+cos(winkel)*.7);f.v.set(sin(winkel),0,cos(winkel));f.s.visible=f.b.visible=true;f.von=a.clone();}
 function fernTick(dt){
  W.weltTick(dt);Q4.weltTick(dt);M.tick(dt);
  for(const u of sterbende){if(!u.wrap.parent){sterbende.delete(u);continue;}if(u.st82===undefined){u.st82=0;u.leib.neuMats();u.leib.setGlut(1.9);}u.st82+=dt;if(u.st82>(u.key==='grossespinne'?6.4:1.2))u.leib.setGlut(0);u.leib.tick('Death',min(u.clips?.get?.('Death')?.duration||4.6,u.st82),u.wrap,dt);}
  const q=api.held().position;
  for(const f of flug){if(f.t<=0)continue;f.t-=dt;const o=f.s.position;o.addScaledVector(f.v,dt*(f.v0||5.6));const y=api.boden(o.x,o.z);o.y+=(y+1.15-o.y)*min(1,dt*4);f.s.material.rotation=f.boss?f.t*9:sin(f.t*3)*.25;f.b.position.set(o.x,y+.06,o.z);f.b.material.opacity=.30;
   const nah=hypot(o.x-q.x,o.z-q.z)<.62&&Math.abs(y-q.y)<1.5,wand=api.versperrt(o.x,o.z);if(nah&&api.treffbar())api.schaden(f.n,f.von);if(nah||wand||f.t<=0){f.t=0;f.s.visible=f.b.visible=false;api.funken(o.clone().setY(o.y-.9),f.s.material===rot?0xc23a22:f.boss?0x6b543f:0xa8a291,7);}}
  for(const m of wellen){if(!m.visible)continue;const u=m.userData;u.t+=dt;const r=.5+u.t*8.4,v=u.t/.72;m.scale.setScalar(r);m.material.opacity=.75*(1-v*v);if(u.wo){u.wo.r=r;if(v>=1){u.wo.ende=true;u.wo=null;}}
   const d=hypot(m.position.x-q.x,m.position.z-q.z);if(!u.hat&&Math.abs(d-r)<.42&&Math.abs(m.position.y-q.y)<1.5&&api.treffbar()&&u.e.life>0){u.hat=true;api.schaden(u.s,m.position);}if(v>=1)m.visible=false;}
  let i=0;for(const e of api.gegner()){if(!(e.segen82>0))continue;e.segen82=e.life>0?max(0,e.segen82-dt):0;if(api.warnung){if(e.segen82>0&&e.g.visible){if(!e.wsegen?.da||e.wsegen.an!==e.g){e.wsegen=api.warnung.neu({an:e.g,r:1.05,wie:['zeichen',e.x>=AB?'glut':'namen'],held:true,kraft:.8});if(e.wsegen)e.wsegen.v=.8;}}else if(e.wsegen){api.warnung.weg(e.wsegen);e.wsegen=null;}continue;}if(i<segen.length&&e.g.visible&&e.segen82>0){const m=segen[i++];m.visible=true;m.position.set(e.g.position.x,e.g.position.y+.06,e.g.position.z);m.scale.setScalar(.95);m.rotation.y+=dt*.6;m.material.opacity=.55*min(1,e.segen82);}}
  for(;i<segen.length;i++)segen[i].visible=false;
 }
 // ---- Augenblick des Treffers ----
 function schlag(e,z,zweiter){
  const a=e.g.position,{name}=z,art=e.art82,v=z.a;e.g.updateMatrixWorld();if(IM_WALD.has(art))return W.schlag(e,z,zweiter);if(IN_ASCHE.has(art))return Q4.schlag(e,z,zweiter);
  if(art==='chor'){
   if(name==='Attack'){klang(e,'hieb',.3);const w=atan2(api.held().position.x-a.x,api.held().position.z-a.z);for(const o of e.life<e.hp*.5?[-.34,0,.34]:[0])werfen(e,w+o);}
   else if(name==='Segen'){let n=0;for(const o of api.gegner())if(o!==e&&o.life>0&&o.g.visible&&o.art82!=='chor'&&!still(o)&&hypot(o.g.position.x-a.x,o.g.position.z-a.z)<10&&n<5){o.segen82=9;n++;}api.welle(a,0xa8a291,2.4);}
   else{klang(e,'hieb',.34,.8);api.welle(a,0xb3ad9d,2.6);if(trifft(e,v.r,v.w,v.s))api.stoss(a,2.4);}
   return;
  }
  if(name==='Graeber'){klang(e,'schlag',.42,1.2);api.beben(.14);M.graben(e,e.life<e.hp*.5?4:3,Math.round(v.s*staerke(e)));return;}
  if(name==='Namen'){M.rufen(e,Math.round(v.s*staerke(e)),e.life<e.hp*.35);return;}
  if(name==='Erde'){klang(e,'hieb',.3,1.5);const w=atan2(api.held().position.x-a.x,api.held().position.z-a.z);for(const o of zweiter?[-.17,.17]:[-.36,0,.36])werfen(e,w+o);return;}
  if(name==='Gelaeut'){klang(e,'schlag',.6);api.beben(.24);const m=frei(wellen);if(m){m.visible=true;m.position.set(a.x,a.y+.09,a.z);Object.assign(m.userData,{t:0,hat:false,s:Math.round(v.s*staerke(e)),e});if(api.warnung){m.material.visible=false;m.userData.wo=api.warnung.woge(a.x,a.z,{r0:.5,r1:6.55,hoch:1.05,art:'glut',farbe:'eisen'});}}api.welle(a,0xa8977f,3);
   for(const o of api.gegner())if(o!==e&&o.life>0&&hypot(o.g.position.x-a.x,o.g.position.z-a.z)<17)o.ruf82=7;return;}
  const traf=trifft(e,v.r,v.w,v.s,z.winkel);
  if(name==='Schwall'){klang(e,'schwall',.4);const w=z.winkel;if(api.wasser?.()){api.schwall(a.x,a.y,a.z,w);return;}for(let i=1;i<6;i++)api.funken(new V(a.x+sin(w+(i%3-1)*.22)*i*.7,a.y-.5,a.z+cos(w+(i%3-1)*.22)*i*.7),0x5f7480,5);api.welle(new V(a.x+sin(w)*1.9,a.y,a.z+cos(w)*1.9),0x6d8492,1.7);return;}
  klang(e,'hieb',art==='glocke'?.5:zweiter?.24:.32,zweiter?1.12:1);
  if(art==='torknecht'||art==='gruftwacht'){api.beben(name==='Attack'?.08:.18);if(name!=='Attack')api.welle(new V(a.x+sin(z.winkel)*1.6,a.y,a.z+cos(z.winkel)*1.6),0x8a8074,name==='Hieb'?2:1.5);if(name==='Hieb')api.funken(new V(a.x+sin(z.winkel)*2,a.y-.7,a.z+cos(z.winkel)*2),0x6f675c,10);}
  if(art==='glocke'){api.beben(.16);api.funken(new V(a.x+sin(z.winkel)*2,a.y-.7,a.z+cos(z.winkel)*2),0x6f675c,10);if(name==='Attack')api.welle(new V(a.x+sin(z.winkel)*2,a.y,a.z+cos(z.winkel)*2),0x8a8074,1.7);}
  if(art==='pilger'&&name==='Sturz'||art==='kriecher'&&name==='Sprung')api.welle(a,0x7d756a,1.2);
  if(art==='ertrunkener'&&traf){halt.e=e;halt.t=.86;z.griff=true;}
 }

 // Was in den nächsten 60 Metern steht, wird eins nach dem anderen im Hintergrund geholt
 let holt=null;function voraus(x,holen,da){if(holt)return;const o=orte.find(o=>o.art82!=='hueter'&&o.x>=14&&o.x>x-30&&o.x<x+62&&!da(o.art82));if(o)holt=Promise.resolve(holen(o.art82)).finally(()=>setTimeout(()=>holt=null,300));}

 // ---- Entscheidungen je Art ----
 const gruppen=new Map();
 function wecken(e,z){if(IM_WALD.has(e.art82))return W.wecken(e,z);if(IN_ASCHE.has(e.art82))return Q4.wecken(e,z);z.gier=3;if(e.art82==='kriecher'){z.z='schatten';z.t=0;z.schatten=frei(schatten)||null;if(z.schatten)z.schatten.visible=true;klang(e,'ruf',.34);return;}
  setze(z,'auftritt','Auftritt');if(e.art82!=='glocke'&&e.art82!=='chor')klang(e,'ruf',e.art82==='ertrunkener'?.36:.28);else klang(e,'ruf',.36);
  if(e.art82==='ertrunkener')api.welle(new V(e.x,.05,e.z),0x7f95a2,1.5);
  const gr=e.o82?.gr;if(gr)for(const o of api.gegner())if(o!==e&&o.o82?.gr===gr&&o.life>0&&still(o)){const y=zu(o);y.z='lauer';y.warte=.25+random()*.6;}}
 function bemerkt(e,z,d,aggro){
  if(z.warte!==undefined){z.warte-=.016;return z.warte<=0;}
  if(IM_WALD.has(e.art82))return W.bemerkt(e,z,d,aggro);if(IN_ASCHE.has(e.art82))return Q4.bemerkt(e,z,d,aggro);
  if(e.ruf82>0&&d<16)return true;
  // Der erste Chorsänger tritt allein auf: Die Gruppe hinter ihm regt sich erst nach seinem Tod oder aus nächster Nähe
  if(e.o82?.nach!==undefined&&d>3.2&&api.gegner().some(o=>o.id750==='neu82-'+e.o82.nach&&o.life>0))return false;
  const q=api.held().position,a=e.g.position;if(api.amFeuer())return false;
  if(e.art82==='pilger'){if(!aggro)return false;const vorn=(q.x-a.x);if(vorn<-.4)z.seite=true;return d<1.7||d<5&&vorn>.9&&z.seite||d<4&&vorn>1.6;}
  if(e.art82==='ertrunkener')return d<6&&q.z>-6.4;
  if(e.art82==='hueter')return d<7.2;
  if(e.art82==='kriecher')return d<8.2&&api.sicht(a.x,a.z+1.1,q.x,q.z);
  return aggro&&d<({namenlos:7.4,glocke:8,chor:8.4,torknecht:8.2,gruftwacht:7}[e.art82]);
 }
 function waehle(e,z,d,busy){ // Name des Angriffs oder null
  const A=ANGRIFF[e.art82],geht=n=>d<A[n].bis&&d>=(A[n].ab||0);if(z.kalt>0)return null;
  if(e.art82==='chor'){
   if(d<2.2)return 'Stoss';if(!(z.gebet>0)&&api.gegner().some(o=>o!==e&&o.life>0&&o.g.visible&&o.art82!=='chor'&&!still(o)&&!(o.segen82>2)&&(o.nah82||imKampf(o))&&o.g.position.distanceTo(e.g.position)<10)){z.gebet=10;return 'Segen';}
   return d<9.5?'Attack':null;}
  if(e.art82==='hueter'){const v=e.life/e.hp,wild=v<.5; // erst Spaten und Erde, dann die Gräber, unter zwei Dritteln die Namen
   if(v<.68&&!(z.namen>0)&&!M.ruft){z.namen=wild?14:19;z.graben=max(z.graben||0,5);return 'Namen';}if(M.ruft)return null;
   if(v<.92&&!(z.graben>0)&&d>1.2){z.graben=wild?9:12;return 'Graeber';}if(geht('Erde')&&(d>5.6||z.runde%2===0))return 'Erde';if(geht('Stich'))return 'Stich';
   if(d<2.9)return z.runde%3===2||wild&&z.runde%2?'Laterne':'Attack';return geht('Attack')?'Attack':null;}
  if(busy)return null;
  if(e.art82==='torknecht'||e.art82==='gruftwacht')return geht('Sturm')&&(d>4.4||z.runde%3===2)?'Sturm':geht('Attack')?z.runde%2?'Hieb':'Attack':null; // wer Abstand hält, bekommt Garrans Sturm
  if(e.art82==='glocke'){if(!(z.laeuten>0)&&d<6.2&&z.runde%3===0){z.laeuten=9;return 'Gelaeut';}if(!geht('Attack'))return null;return z.runde%2||d<1.5?'Schwung':'Attack';}
  if(e.art82==='ertrunkener')return geht('Attack')?'Attack':geht('Schwall')&&z.runde%2===0?'Schwall':null;
  const [n,w]=Object.keys(A);return geht(n)?n:geht(w)?w:null;
 }
 function gang(e,z,dt,t,busy,aggro,d,heim){
  const g=e.g,a=g.position,q=api.held().position,art=e.art82,v=ART[art].v,jagd=z.gier>0&&!api.ilarKampf?.()&&heim<(art==='hueter'?19:art==='torknecht'?13:art==='gruftwacht'?9:12);
  if(!jagd){const l=hypot(z.hx-a.x,z.hz-a.z);if(l>.5){api.dreh(g,z.hx,z.hz,dt*.6);const s=lauf(e,z.hx,z.hz,v*.6,dt);geh(z,s>.1?'Walk':'Idle',s>.1?s/ART[art].vz:1);}else geh(z,'Idle',1);return busy;}
  api.dreh(g,q.x,q.z,dt*(art==='glocke'?.32:art==='torknecht'||art==='gruftwacht'?.45:art==='ertrunkener'?.35:.8));
  if(d<.8){const w=d>.05?atan2(a.x-q.x,a.z-q.z):g.rotation.y+PI,s=dt*1.6;schritt(e,a.x+sin(w)*s,a.z+cos(w)*s);}
  const vorn=d<.45?1:((q.x-a.x)*sin(g.rotation.y)+(q.z-a.z)*cos(g.rotation.y))/d,w=aggro&&vorn>.9?waehle(e,z,d,busy):null;
  if(w){beginne(e,z,w);return !z.a.fern||busy;}
  if(e.hetze82>0)e.hetze82-=dt;let x=q.x,zz=q.z,s=e.hetze82>0?v*(GROSS.has(art)?1.45:min(SAREN.hetze.tempo,4.4/v)):v,clip='Walk',nah=1.35;
  if(art==='namenlos'){ // Kreis um den Helden, einer greift an
   const k=e.o82?.gr||e.i;let G=gruppen.get(k);if(!G)gruppen.set(k,G={w:random()*6,r:1,t:0});const l=api.gegner().filter(o=>o.o82?.gr===e.o82?.gr&&o.art82===art&&o.life>0&&o.g.visible&&!still(o)),i=l.indexOf(e);
   if(i===0){G.w+=dt*G.r*.62;G.t-=dt;if(G.t<=0){G.t=3+random()*3;if(random()<.5)G.r*=-1;}}
   const r=z.kalt>.5?3.3:2.7,wk=G.w+i*2*PI/max(1,l.length);x=q.x+sin(wk)*r;zz=q.z+cos(wk)*r;nah=0;
   if(!api.wegFrei(e,x,zz)){x=q.x;zz=q.z;nah=2.2;}
   if(d<4.4){const dx=x-a.x,dz=zz-a.z,rechts=dx*cos(g.rotation.y)-dz*sin(g.rotation.y),l2=hypot(dx,dz);if(l2>.25&&Math.abs(rechts)>l2*.55){s=1.75;clip=rechts>0?'Kreis':'Kreis-';}}
  }else if(art==='kriecher'){ // nach jedem Angriff ein Stück fort
   if(z.kalt>.45){const wk=atan2(a.x-q.x,a.z-q.z)+(e.i%2?.7:-.7);x=q.x+sin(wk)*4.1;zz=q.z+cos(wk)*4.1;nah=0;if(!api.wegFrei(e,x,zz)){x=a.x;zz=a.z;}}
  }else if(art==='chor'){nah=0;if(d<5.6){x=a.x-(q.x-a.x)/d*2;zz=a.z-(q.z-a.z)/d*2;}else if(d<8){const wk=atan2(a.x-q.x,a.z-q.z)+.35*(sin(t*.35+e.i)>0?1:-1);x=q.x+sin(wk)*7;zz=q.z+cos(wk)*7;s*=.6;}}
  const l=hypot(x-a.x,zz-a.z);let tempo=0;if(l>max(.2,nah)&&(nah===0||d>nah))tempo=lauf(e,x,zz,s,dt);
  z.v=(z.v||0)+(tempo-(z.v||0))*min(1,dt*9);
  if(z.v>.2){const r=clip==='Kreis-',b=clip.startsWith('Kreis')?1.65:ART[art].vz;geh(z,r?'Kreis':clip,(r?-1:1)*max(.5,min(1.7,z.v/b)));}else geh(z,'Idle',1);
  return busy;
 }

 function tick(e,dt,t,busy,aggro,d,heim){
  const z=zu(e),g=e.g,a=g.position,q=api.held().position,art=e.art82;z.frisch=false;z.t+=dt*(z.eil||1);for(const k of ['kalt','immun','gier','gebet','laeuten','namen','graben'])if(z[k]>0)z[k]=max(0,z[k]-dt);z.haltung=max(0,z.haltung-dt*.22);
  if(e.ruf82>0){e.ruf82-=dt;if(!api.amFeuer())aggro=aggro||d<18;}if(api.ilarKampf?.())aggro=false;if(aggro)z.gier=2.6;e.wind=false;e.recover541=false;e.strike760=null;heim=hypot(a.x-z.hx,a.z-z.hz);
  if(IM_WALD.has(art)){const v=W.vor(e,z,dt,busy,aggro,d);if(v!==undefined)return v;if(z.z==='gang')return W.gang(e,z,dt,busy,aggro,d,heim);}
  if(IN_ASCHE.has(art)){const v=Q4.vor(e,z,dt,busy,aggro,d);if(v!==undefined)return v;if(z.z==='gang')return Q4.gang(e,z,dt,busy,aggro,d,heim);}
  if(z.z==='lauer'){if(bemerkt(e,z,d,aggro)&&(api.aktive()<(IN_ASCHE.has(art)?8:5)||e.o82?.ruf))wecken(e,z);return busy;}
  if(z.z==='schatten'){ // der Schatten sucht den Helden, bleibt stehen, dann der Sprung
   const v=z.t/1.15,m=z.schatten;if(v<.62||!z.ziel){z.ziel=z.ziel||new V();const lx=a.x-q.x,lz=e.z+1-q.z,ll=max(.01,hypot(lx,lz));let x=q.x+lx/ll*.95,zz=q.z+lz/ll*.95;for(let i=0;i<14&&!api.wegFrei(e,x,zz);i++){x+=(e.x-x)*.08;zz+=(e.z+1.6-zz)*.08;}z.ziel.set(x,api.boden(x,zz),zz);}
   if(m){m.position.set(z.ziel.x,z.ziel.y+.05,z.ziel.z);m.scale.setScalar(.5+.75*min(1,v));m.material.opacity=.25+.6*min(1,v);}
   if(v>=.62&&!z.ansage){z.winkel=0;z.a={r:1.25,w:PI,l:0};ansage(e,z,z.a,1.15+.6);}if(z.ansage){z.ansage.position.set(z.ziel.x,z.ziel.y+.075,z.ziel.z);z.los=true;zeige(e,z);}
   e.strike760={hint:'Schatten am Boden · weg da!'};if(v>=1){setze(z,'auftritt','Auftritt');z.von=a.clone();z.los=true;z.winkel=0;}return true;}
  if(z.z==='auftritt'){
   if(art==='kriecher'){const s=daten(e,'Auftritt').schlag,v=max(0,min(1,(z.t-.14)/(s-.14)));a.lerpVectors(z.von,z.ziel,v);a.y=z.von.y+(z.ziel.y-z.von.y)*v*v+.9*v*(1-v);
    e.strike760={hint:'Schatten am Boden · weg da!'};if(z.t>=s&&!z.tat){z.tat=1;a.copy(z.ziel);if(z.schatten){z.schatten.visible=false;z.schatten=null;}if(z.ansage){z.ansage.visible=false;z.ansage=null;}klang(e,'landung',.42);api.welle(a,0x7d756a,1.5);trifft(e,1.3,PI,12);z.hx=a.x;z.hz=a.z;}else if(!z.tat)e.wind=true;}
   if(art==='ertrunkener'){const v=max(0,min(1,(z.t-1.5)/1.3));a.z=e.z+(z.hz-e.z)*v*v*(3-2*v);a.y=api.boden(a.x,z.hz);}
   if(art==='hueter'&&z.t>1.0)api.dreh(g,q.x,q.z,dt*.62);
   if(z.t>=dauer(e,'Auftritt')){z.kalt=art==='namenlos'?.3+random()*1.2:.35;setze(z,'gang','Idle');}return busy||e.wind;}
  if(z.z==='angriff'){
   const A=z.a,u=daten(e,A.clip||z.name),s=u.schlag;
   if(!z.los&&z.t<s*.48){api.dreh(g,q.x,q.z,dt*(art==='glocke'?.25:art==='torknecht'?.4:.5));z.winkel=g.rotation.y;}else z.los=true;
   if(z.weit&&z.t>s-(z.weit>4?.46:.34)&&z.t<=s+.02){const lz=z.weit>4?.46:.34,soll=z.weit*min(1,(z.t-s+lz)/lz);while(z.weg<soll-.001&&hypot(a.x-q.x,a.z-q.z)>.95){const w=min(.13,soll-z.weg);if(!schritt(e,a.x+sin(z.winkel)*w,a.z+cos(z.winkel)*w))break;z.weg+=w;}api.aufBoden(g);}
   zeige(e,z);if(z.t<s){e.wind=!A.fern;e.strike760={hint:A.rat};}
   if(!z.tat&&z.t>=s){z.tat=1;schlag(e,z,false);if(z.ansage){z.ansage.visible=false;z.ansage=null;}if(!A.fern)api.pause(.45);if(e.life<=0)return busy;}
   if(u.schlag2&&z.tat===1&&z.t>=u.schlag2){z.tat=2;schlag(e,z,true);}
   if(z.griff){if(halt.e===e){const h=api.held().position,w=z.winkel,x=a.x+sin(w)*.95,y=a.z+cos(w)*.95;if(!api.versperrt(x,y)){h.x+=(x-h.x)*min(1,dt*9);h.z+=(y-h.z)*min(1,dt*9);}e.strike760={hint:'Festgehalten · Ausweichen drücken!'};}else z.griff=false;}
   if(z.t>=s)e.recover541=true;
   if(z.t>=dauer(e,A.clip||z.name)-.05){z.kalt=A.k*(.8+random()*.5);setze(z,'gang','Idle');z.griff=false;}
   return busy||e.wind;}
  if(z.z==='treffer'||z.z==='taumel'){e.recover541=z.z==='taumel';if(z.t>=dauer(e,z.clip)-.04){z.kalt=max(z.kalt,.25);setze(z,'gang','Idle');}return busy;}
  return gang(e,z,dt,t,busy,aggro,d,heim);
 }
 // Schwere Hiebe werfen kleine Gegner aus dem Angriff, der Glockenträger braucht mehrere
 function wehr(e,n,schwer){
  const z=zu(e);z.gier=3.5;if(e.segen82>0)n*=.7;if(IM_WALD.has(e.art82)){const s=W.schutz(e);if(!s)return 0;n*=s;if(z.z==='sturm'||z.z==='fall'||z.z==='faden'||z.z==='halt'||z.z==='weg')return n*(z.z==='halt'?1.2:1);}
  if(IN_ASCHE.has(e.art82)){const s=Q4.schutz(e,schwer);if(!s)return 0;n=Q4.abfangen(e,n*s);if(z.z==='taumel')return n;}
  if(z.z==='lauer'){z.z='lauer';wecken(e,z);return n;}if(z.z==='auftritt'||z.z==='schatten')return n;
  if(z.z==='taumel')return n*1.15;z.haltung+=schwer?1:.34;
  if(z.haltung>=ART[e.art82].steht-.01&&(schwer||e.art82!=='namenlos')){abbruch(e);z.haltung=0;z.griff=false;setze(z,'taumel','Taumel');}
  else if(z.immun<=0&&z.z!=='angriff'&&!GROSS.has(e.art82)){z.immun=1.1;setze(z,'treffer','Hit');}
  return n;
 }
 function lohn(e){abbruch(e);if(e.art82==='chor')for(const o of api.gegner())o.segen82=min(o.segen82||0,.3);return ART[e.art82].asche;}

 // Fahle Klingen für Garran: gleiche Bilder wie beim Hüter, in Rot
 const rot=sichel.clone();rot.color.setHex(0xc23a22);
 function klingen(a,winkel,n){for(const o of [-.3,0,.3]){const f=flug.find(f=>f.t<=0);if(!f)return;const w=winkel+o;f.t=1.9;f.boss=true;f.v0=7.4;f.n=n;f.s.material=rot;f.s.scale.setScalar(1.35);f.s.position.set(a.x+sin(w)*1.1,a.y+1.35,a.z+cos(w)*1.1);f.v.set(sin(w),0,cos(w));f.s.visible=f.b.visible=true;f.von=a.clone();}}

 // ---- Bewegung abspielen ----
 const sterbende=new Set();
 function einrichten(u,e){if(!e?.art82)return;u.n82=0;if(e.art82==='webmutter'||e.art82==='grossespinne'){const G=e.art82==='grossespinne';let lz=0;u.leib=leib(T,u.wrap,{boden:api.boden,art:e.art82,gross:ART[e.art82].h/MUTTERHOCH,tritt:(p,i)=>{const j=performance.now();if(j-lz<70||!e.g.visible)return;lz=j;api.klang2(G?'nest_tritt':'mutter_tritt',(G?.22:.16)+.10*random(),p.x,p.z);if(G)api.beben(.035);if(G||random()<.5)api.wirbel?.(p.x,p.y,p.z,G?5:2,G?.8:.5);}});}if(e.art82==='pilger'){u.kerzen=[];u.wrap.traverse(o=>{if(/^flamme\d/.test(o.name)&&o.isBone)u.kerzen.push(o);});u.kerzen=u.kerzen.map(o=>{const s=new T.Sprite(kerze);s.position.y=.02;s.scale.setScalar(.001);o.add(s);return s;});}}
 function animieren(u,e,dt){
  if(!e?.art82)return false;const z=zu(e),c=u.clips.get(z.clip);if(!c)return false;
  if(u.leib){if(u.n82!==z.id){u.n82=z.id;u.mt=z.z==='angriff'||z.z==='phase'?z.t:0;}else u.mt+=dt*(z.eil||1)*(z.tempo||1);if(z.z==='angriff')u.mt=z.t;u.name='neu:'+z.clip;u.leib.setGlut(z.z==='phase'&&z.t>2?2.3:z.zwei?1.7:1);const L=z.z==='decke'&&!z.tat&&z.t>.72||z.z==='faden'||z.z==='kino'&&z.k<2&&e.art82==='webmutter'||!!z.luft;u.leib.tick(z.clip,c.userData.rund?u.mt:min(u.mt,c.duration),u.wrap,dt,L);return true;}
  if(u.n82!==z.id){const alt=u.action,neuA=u.mixer.clipAction(c);u.n82=z.id;const rund=c.userData.rund;
   if(alt!==neuA||!rund){if(alt&&alt===neuA){neuA.stop();}neuA.reset();neuA.setLoop(rund?T.LoopRepeat:T.LoopOnce,rund?Infinity:1);neuA.clampWhenFinished=!rund;neuA.enabled=true;neuA.setEffectiveWeight(1);neuA.play();
    if(!rund)neuA.time=min(z.t,c.duration);if(u.retiring&&u.retiring!==alt&&u.retiring!==neuA)u.retiring.stop();u.retiring=null;
    if(alt&&alt!==neuA){alt.stopFading();alt.setEffectiveWeight(1);const w=z.z==='gang'?.20:z.z==='treffer'?.07:z.clip==='Auftritt'?.05:.13;alt.crossFadeTo(neuA,w,false);u.retiring=alt;u.retireIn=w;}}
   u.action=neuA;u.name='neu:'+z.clip;}
  if(c.userData.rund)u.action.setEffectiveTimeScale(z.tempo);else if(EIGEN.has(e.art82))u.action.setEffectiveTimeScale(z.eil||1);
  if(u.kerzen){const an=z.z==='lauer'?0:z.z==='auftritt'?max(0,min(1,(z.t-.7)/.9)):1,t=performance.now()*.001;u.kerzen.forEach((s,i)=>s.scale.setScalar(max(.001,an*(.20+.035*sin(t*11+i*2.1)+.02*sin(t*23+i)))));}
  return true;
 }
 function sterben(u){if(u.leib)sterbende.add(u);if(IM_WALD.has(u.key))W.gefallen(u.key,u.wrap.position);else if(IN_ASCHE.has(u.key))Q4.gefallen(u.key,u.wrap.position);if(u.kerzen)for(const s of u.kerzen)s.scale.setScalar(.001);}
 const laterne=new V(),M=morvan(T,{scene:api.scene,held:api.held,klang,beben:api.beben,treffbar:api.treffbar,schaden:api.schaden,staub:(o,n)=>api.staub?.(o,n),licht2:o=>api.grablicht?.(o),glut:v=>api.ruf?.(v),licht:()=>laterne});
 // Ort seiner Laterne: das grüne Licht der Halle hängt daran
 function laterneOrt(v){const e=api.gegner().find(e=>e.art82==='hueter');if(!e?.g?.visible||!(e.life>0))return false;if(e.g.userData.laterne82===undefined||!e.g.userData.laterne82?.parent){e.g.userData.laterne82=null;e.g.traverse(o=>{if(o.isBone&&o.name==='laterne')e.g.userData.laterne82=o;});}const b=e.g.userData.laterne82;if(!b)return false;b.updateWorldMatrix(true,false);laterne.set(0,-.45,0).applyMatrix4(b.matrixWorld);v.copy(laterne);return true;}
 const W=waldVerhalten(T,{api,setze,geh,lauf,schritt,beginne,trifft,klang,zu,still,daten,dauer,abbruch});
 const Q4=ascheVerhalten(T,{api,setze,geh,lauf,schritt,beginne,trifft,klang,zu,still,daten,dauer,abbruch,wald:W});
 const hoehe=e=>e?.art82?ART[e.art82].h+.45:0;
 return Object.assign(aus,{wald:W,asche:Q4,morvan:M,laterne:laterneOrt,klingen,voraus,arten,orte,eintrag,fertig,tick,fernTick,haltTick,wehr,lohn,laut,klaenge,fest,still,zielbar,droht,imKampf,abbruch,ruhe,leer,einrichten,animieren,sterben,hoehe,probe,halt,hoeheVon:k=>ART[k].h,buehne});
}
