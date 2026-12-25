// Friedhof-Licht: ACES, Mondlicht mit kühlem Fülllicht, warme Laternen,
// weiche Schatten in Spielernähe und ein Lichtrand um Figuren.
//
// Wirkt nur westlich von WERTE.osten (Start bis Garrans Osttor, ohne das Innere der Kapelle).
// Alle Werte werden direkt vor dem Bild gesetzt und danach zurückgenommen. Das übrige
// Spiel sieht deshalb immer seine eigenen Lichtwerte.
// Mit ?licht=alt in der Adresse zeigt das Spiel das bisherige Licht.

import {FLAMMEN} from './totenwacht-welt.js';
import {stimmungsGeber} from './totenweg-stimmung.js';
// ?welt=alt: Wirkung wie bis V. 0.9.7 nur westlich von x=-81, sonst der ganze Abschnitt bis zum Osttor.
const BISHER=new URLSearchParams(location.search).get('welt')==='alt';
const HELL=!BISHER&&new URLSearchParams(location.search).get('hell')!=='alt';   // Friedhof ab V. 0.9.36, passend zu STIMMUNGEN[0]
export const WERTE={
 voll:BISHER?-87:10.5,osten:BISHER?-81:14,            // volles Licht bis x=voll, ab x=osten wieder wie bisher
 belichtung:1.12,
 himmel:0x161f2e,nebel:.027,
 mond:0x8fb4f6,mondStaerke:5.2,mondRichtung:[-8,10,-2],
 fuell:0x6688c4,fuellStaerke:1.25,
 umgebungOben:0x8ea6d2,umgebungUnten:0x34363d,umgebungStaerke:.95,
 spielerLicht:.62,
 laterne:0xff9a45,laterneStaerke:17,laterneWeite:8.5,flammen:1.6,
 rand:0xa9c8ff,randStaerke:.6,
 schattenRadius:13,schattenKarte:1024,schattenDreiecke:60000,schattenObjekte:30,
 ...(HELL?{himmel:0x17151e,nebel:.021,mond:0xc4cfe6,mondStaerke:6.6,fuell:0x7d6f86,fuellStaerke:1.35,umgebungOben:0x8c8a9c,umgebungUnten:0x574534,umgebungStaerke:1.12,spielerLicht:1.25,laterneStaerke:22,flammen:1.9,rand:0xe6e2ea,randStaerke:1.15}:{})
};
// Vorhandene Laternen ohne eigenes Licht. Die Lichter laufen über den Vorrat von drei
// Punktlichtern im Spiel, es kommt also kein zusätzliches Licht in die Shader.
const LATERNEN=[...(BISHER?[[-103,2.95,-3.6],[-103,2.95,3.6],[-91,2.95,-3.6],[-91,2.95,3.6],[-84,2.95,-3.6],[-84,2.95,3.6],[-137.4,.6,11.8]]:[...FLAMMEN,[-139.9,1.3,-9.2]]),
 [-123.8,.75,-3.1],[-116.2,.75,-3.1],[-168,.6,5.6]];
const GLIMMEN=[[-144,.45,7],[-151,.4,-6.8],[-103,.55,-5],[-91,.55,5]];

const ACES_MIT_ANTEIL=`
vec3 CustomToneMapping(vec3 color){
 // toneMappingExposure trägt hier den Anteil: 0 = Bild wie bisher, 1 = ACES.
 if(toneMappingExposure<=0.)return color;
 const mat3 ein=mat3(.59719,.07600,.02840,.35458,.90834,.13383,.04823,.01566,.83777);
 const mat3 aus=mat3(1.60475,-.10208,-.00327,-.53108,1.10813,-.07276,-.07367,-.00605,1.07602);
 vec3 a=saturate(aus*RRTAndODTFit(ein*(color*BELICHTUNG)));
 return mix(saturate(color),a,toneMappingExposure);
}`;

// Muss laufen, bevor das erste Material übersetzt wird.
function shaderAnpassen(T){
 const S=T.ShaderChunk,alt='vec3 CustomToneMapping( vec3 color ) { return color; }',kopf='float getShadow( sampler2D shadowMap, vec2 shadowMapSize, float shadowBias, float shadowRadius, vec4 shadowCoord ) {',punkt='vec2 cubeToUV(';
 if(![S.tonemapping_pars_fragment.includes(alt),S.shadowmap_pars_fragment.includes(kopf),S.shadowmap_pars_fragment.includes(punkt)].every(Boolean))throw Error('Three.js-Shader passen nicht zum Friedhof-Licht');
 S.tonemapping_pars_fragment=S.tonemapping_pars_fragment.replace(alt,()=>ACES_MIT_ANTEIL.replace('BELICHTUNG',(WERTE.belichtung/.6).toFixed(4)));
 // shadowRadius trägt die Schattenstärke (PCFSoft nutzt den Radius nicht). Zum Rand hin laufen die Schatten aus.
 S.shadowmap_pars_fragment=S.shadowmap_pars_fragment.replace(kopf,()=>kopf.replace('getShadow','schattenRoh'))
  .replace(punkt,()=>`float getShadow(sampler2D karte,vec2 groesse,float bias,float staerke,vec4 ort){
  if(staerke<=0.)return 1.;
  vec2 q=abs(ort.xy/ort.w-.5)*2.;float nah=staerke*(1.-smoothstep(.78,.98,length(q)));
  return nah<=0.?1.:mix(1.,schattenRoh(karte,groesse,bias,1.,ort),nah);
 }
 `+punkt);
}

let weiter=false;const GRENZE=BISHER?-60:14,imGebiet=o=>weiter||o.position.x<=GRENZE&&!o.userData.kapitel2;

export function friedhofLicht(T,{scene,camera,renderer,sun,fillMoon,playerFill,kapitel2=false}){
 shaderAnpassen(T);weiter=kapitel2;   // Kapitel II bekommt dasselbe Licht, nur mit eigener Stimmung je Abschnitt
 const stimmung=stimmungsGeber(T);
 renderer.toneMapping=T.CustomToneMapping;renderer.toneMappingExposure=0;
 renderer.shadowMap.enabled=true;renderer.shadowMap.type=T.PCFSoftShadowMap;renderer.shadowMap.autoUpdate=false;
 renderer.info.autoReset=false; // Sonst fehlen die Schatten in der DC-Anzeige.
 const W=WERTE,R=W.schattenRadius,hemi=scene.children.find(o=>o.isHemisphereLight),sch=sun.shadow;
 sun.castShadow=true;sch.radius=0;sch.mapSize.set(W.schattenKarte,W.schattenKarte);sch.bias=-.0006;sch.normalBias=.035;
 Object.assign(sch.camera,{left:-R,right:R,top:R,bottom:-R,near:1,far:46});sch.camera.updateProjectionMatrix();

 const f=n=>new T.Color(n),farbe={himmel:f(W.himmel),mond:f(W.mond),fuell:f(W.fuell),oben:f(W.umgebungOben),unten:f(W.umgebungUnten),laterne:f(W.laterne)};
 const mondDir=new T.Vector3(...W.mondRichtung).normalize(),basis=new T.Matrix4().lookAt(mondDir,new T.Vector3(),new T.Vector3(0,1,0)),basisInv=basis.clone().invert();
 const rand={farbe:{value:f(W.rand)},staerke:{value:0},richtung:{value:new T.Vector3()}};

 const laternen=LATERNEN.map(([x,y,z])=>{const l=new T.PointLight(W.laterne,0,W.laterneWeite,2);l.position.set(x,y,z);scene.add(l);return l;});
 const cv=document.createElement('canvas');cv.width=cv.height=64;const c2=cv.getContext('2d'),g=c2.createRadialGradient(32,32,0,32,32,32);
 g.addColorStop(0,'rgba(255,214,150,1)');g.addColorStop(.16,'rgba(255,164,78,.6)');g.addColorStop(.5,'rgba(230,104,34,.14)');g.addColorStop(1,'rgba(190,70,20,0)');c2.fillStyle=g;c2.fillRect(0,0,64,64);
 const karte=new T.CanvasTexture(cv);karte.colorSpace=T.SRGBColorSpace;
 const orte=[...LATERNEN,...GLIMMEN],pg=new T.BufferGeometry();pg.setAttribute('position',new T.Float32BufferAttribute(orte.map(([x,y,z])=>[x,y>2?2.52:y-.2,z]).flat(),3));
 const schein=new T.Points(pg,new T.PointsMaterial({map:karte,size:1.25,transparent:true,depthWrite:false,blending:T.AdditiveBlending,fog:false}));schein.visible=false;scene.add(schein);

 // ---- Figuren: Lichtrand auf den vorhandenen Materialien ----
 const fertig=new WeakSet();
 function randAn(m){
  if(!m||fertig.has(m)||!m.isMeshStandardMaterial||m.userData.fremd||m.userData.sicht82)return;fertig.add(m);
  const vor=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(s,r){vor.call(this,s,r);
   s.uniforms.randFarbe82=rand.farbe;s.uniforms.randStaerke82=rand.staerke;s.uniforms.randRichtung82=rand.richtung;
   s.fragmentShader='uniform vec3 randFarbe82;uniform float randStaerke82;uniform vec3 randRichtung82;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   if(randStaerke82>0.){
    float r82=1.-saturate(dot(normalize(vViewPosition),nonPerturbedNormal));
    outgoingLight+=randFarbe82*(randStaerke82*r82*r82*r82*(.22+.78*smoothstep(-.25,.75,dot(nonPerturbedNormal,randRichtung82))));
   }
   #include <opaque_fragment>`);};
  m.customProgramCacheKey=function(){return key.call(this)+'-rand82';};m.needsUpdate=true;
 }
 // Eigenes Tiefenmaterial je Bauart. Ein gemeinsames müsste Three.js in jedem Bild mehrfach umstellen, das kostet Zeit und Speicher.
 const tiefen=new Map();
 function tiefe(o){
  const m=Array.isArray(o.material)?o.material[0]:o.material,g=o.geometry.attributes;if(m.alphaTest>0||m.alphaMap)return undefined; // hier legt Three.js selbst Kopien an
  const k=(o.isSkinnedMesh?1:0)|(o.isInstancedMesh?2:0)|(o.instanceColor?4:0)|(m.map?8:0)|m.side<<4|(g.uv1?64:0)|(g.uv2?128:0)|(g.uv3?256:0)|(o.geometry.morphAttributes.position?512:0);
  if(!tiefen.has(k))tiefen.set(k,new T.MeshDepthMaterial({depthPacking:T.RGBADepthPacking}));return tiefen.get(k);
 }
 // Schatten aus einer einfacheren Form desselben Körpers: Punkte im Abstand weniger Zentimeter fallen zusammen.
 // Im Schatten ist das nicht zu sehen (ein Bildpunkt der Schattenkarte ist etwa gleich groß), es spart über die Hälfte der Dreiecke.
 // Tauscht nur für den Schatten die Reihenfolge der Punkte aus, Form und Bewegung bleiben gemeinsam. Mit ?schatten=voll aus.
 const einfach=new WeakMap(),voll=new URLSearchParams(location.search).get('schatten')==='voll',ohne=T.Object3D.prototype.onBeforeShadow;let rest=0;
 function einfacher(o,figur){
  if(voll||o.isInstancedMesh||o.onBeforeShadow!==ohne||Array.isArray(o.material)||o.material.alphaTest>0||o.material.wireframe)return;
  const g=o.geometry,p=g.attributes.position;if(!p||g.groups.length>1||g.morphAttributes.position)return;
  if(!einfach.has(g)){
   const alt=g.index,n=alt?alt.count:p.count;if(n<1500||g.drawRange.count!==Infinity){einfach.set(g,null);return;}
   if(rest<=0)return;rest-=n;
   if(!g.boundingBox)g.computeBoundingBox();const s=g.boundingBox.getSize(mass),lang=Math.max(s.x,s.y,s.z),z=figur?lang/46:Math.min(lang/46,.055/Math.max(.001,o.matrixWorld.getMaxScaleOnAxis()));
   const netz=new Map(),wer=new Uint32Array(p.count),b=g.boundingBox.min;
   for(let i=0;i<p.count;i++){const k=((p.getX(i)-b.x)/z|0)+((p.getY(i)-b.y)/z|0)*2048+((p.getZ(i)-b.z)/z|0)*4194304,v=netz.get(k);if(v===undefined){netz.set(k,i);wer[i]=i;}else wer[i]=v;}
   const neu=[];for(let i=0;i<n;i+=3){const x=wer[alt?alt.getX(i):i],y=wer[alt?alt.getX(i+1):i+1],w=wer[alt?alt.getX(i+2):i+2];if(x!==y&&y!==w&&x!==w)neu.push(x,y,w);}
   einfach.set(g,neu.length&&neu.length<n*.8?new T.BufferAttribute(p.count>65535?new Uint32Array(neu):new Uint16Array(neu),1):null);
  }
  const kurz=einfach.get(g);if(!kurz)return;
  let alt;o.onBeforeShadow=(r,ob,c,sc,geo)=>{alt=undefined;if(geo===g){alt=g.index;g.index=kurz;}};o.onAfterShadow=(r,ob,c,sc,geo)=>{if(alt!==undefined){g.index=alt;alt=undefined;}};
 }
 let figurMeshes=[],figurZeit=-1e9;
 // Was weit außerhalb des Bildes steht, wirft auch keinen sichtbaren Schatten
 const blick=new T.Frustum(),blickM=new T.Matrix4(),blickK=new T.Sphere();
 const blickNeu=()=>blick.setFromProjectionMatrix(blickM.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));
 const imBlick=(x,y,z,r)=>{blickK.center.set(x,y,z);blickK.radius=r;return blick.intersectsSphere(blickK);};
 function figurenPruefen(liste,ort,jetzt){
  if(jetzt-figurZeit<250)return;figurZeit=jetzt;
  for(const o of figurMeshes)o.castShadow=false;figurMeshes=[];blickNeu();rest=aktiv?45000:1e9;
  for(const g of liste){if(!g?.visible)continue;const nah=Math.hypot(g.position.x-ort.x,g.position.z-ort.z)<R*.86&&imBlick(g.position.x,g.position.y+1,g.position.z,5); // dahinter sind die Schatten schon ausgeblendet
   g.traverseVisible(o=>{if(!o.isMesh)return;for(const m of Array.isArray(o.material)?o.material:[o.material])randAn(m);
    o.receiveShadow=true;if(nah&&o.material&&!o.material.transparent){o.castShadow=true;o.customDepthMaterial=tiefe(o);einfacher(o,true);figurMeshes.push(o);}});}
 }

 // ---- Umgebung: wenige Objekte je Bild prüfen, nur nahe Objekte werfen Schatten ----
 const info=new Map(),box=new T.Box3(),mass=new T.Vector3();let zeiger=0,werfer=[],werferZeit=-1e9;
 function erfassen(o,figuren){
  if(o.isLight||o.isSprite||o.isPoints||figuren.has(o)||!imGebiet(o))return;
  if(o.userData.ohneSchatten82){o.receiveShadow=true;return;}
  const meshes=[];let tri=0,figur=false;
  o.traverse(n=>{if(n.isSkinnedMesh)figur=true;if(!n.isMesh||!n.geometry?.attributes.position)return;
   const m=Array.isArray(n.material)?n.material[0]:n.material;if(!m||m.isMeshBasicMaterial||m.isShaderMaterial)return;
   n.receiveShadow=true;if(!n.visible||n.userData.keinSchatten||m.transparent&&m.opacity<.2)return;
   meshes.push(n);tri+=(n.geometry.index?.count??n.geometry.attributes.position.count)/3*(n.isInstancedMesh?n.count:1);});
  if(figur||!meshes.length){info.delete(o);return;}
  box.setFromObject(o);if(box.isEmpty()){info.delete(o);return;}box.getSize(mass);
  // Flache oder sehr große Teile und dichte Kleinteile lohnen keinen Schatten.
  if(o.name==='Kahle Bäume'){if(tri<40000)info.set(o,{meshes,tri,x0:box.min.x,x1:box.max.x,z0:box.min.z,z1:box.max.z});return;}
  if(mass.y<.4||box.max.y<.4&&!kapitelTeil.has(o)||Math.max(mass.x,mass.z)>(kapitelTeil.has(o)?18.5:13)||mass.y<.95&&tri>4000||tri>32000||meshes.length>14){info.delete(o);return;}
  info.set(o,{meshes,tri,x0:box.min.x,x1:box.max.x,z0:box.min.z,z1:box.max.z});
 }
 // Kapitel II hängt in Abschnitten unter einer Wurzel: deren Teile einzeln betrachten
 let kapitelTeil=new Set(),kinderListe=[],kinderZeit=-1e9;
 function kinder(jetzt){if(!weiter)return scene.children;if(jetzt-kinderZeit>700){kinderZeit=jetzt;kapitelTeil=new Set();kinderListe=scene.children.filter(o=>!o.userData.kapitel2);for(const o of scene.children)if(o.userData.kapitel2&&o.visible)for(const g of o.children)if(g.visible)for(const t of g.children){kapitelTeil.add(t);kinderListe.push(t);}}return kinderListe;}
 // Winziges in der Ferne (unter 24 Bildpunkten, bei vollem Bild bis 44, über 24 m weg) nicht zeichnen. Personen, Lichter und Bewegliches bleiben immer.
 // Ausgeblendet heißt Ebene 31. Ebene 0 leer (Maske 0) gehört speicher.js: Diese Teile schlafen im anderen Gebiet und dürfen hier nie geweckt werden.
 const WEG=1<<31;let kleine=[],kleinZeit=-1e9,viele=0,sparen=0;const kugel=new T.Sphere();
 function kleinesPruefen(jetzt,figuren){
  if(jetzt-kleinZeit>4000){kleinZeit=jetzt;const alt=new Set(kleine);kleine=[];
   // Ohne Sichtprüfung (frustumCulled=false) steht das Bild woanders als der Ursprung des Netzes, etwa beim Scherbenkranz: nie ausblenden
   const geh=o=>{if(o.isSkinnedMesh||o.frustumCulled===false||figuren.has(o)||o.userData.beweglich||/^(NPC|Aufgaben|Weglicht|Aschenfeuer|Gruftring|Totenwacht-Hieb)/.test(o.name))return;
    if(o.isMesh&&!Array.isArray(o.material)&&!o.material.transparent&&!o.material.isMeshBasicMaterial&&!o.material.isShaderMaterial&&!(o.material.emissive?.getHex()&&o.material.emissiveIntensity>.3)){const g=o.isInstancedMesh?o:o.geometry;if(!g.boundingSphere)g.computeBoundingSphere();if(g.boundingSphere?.radius>0){kleine.push(o);alt.delete(o);}}
    for(const k of o.children)geh(k);};
   for(const o of scene.children)geh(o);for(const o of alt)if(o.layers.mask===WEG)o.layers.mask=1;}
  const f=innerHeight/Math.tan(camera.fov*Math.PI/360),c=camera.position;
  for(const o of kleine){const maske=o.layers.mask;if(maske!==1&&maske!==WEG)continue;kugel.copy((o.isInstancedMesh?o:o.geometry).boundingSphere).applyMatrix4(o.matrixWorld);const d=kugel.center.distanceTo(c),px=kugel.radius/d*f,weg=maske===WEG;
   const g=24+Math.min(20,sparen);if(weg?px>g+5||d<22:px<g&&d>24)o.layers.mask=weg?1:WEG;}
 }
 function umgebungPruefen(ort,jetzt,figuren){
  const k=kinder(jetzt);for(let i=0;i<(info.size?14:k.length)&&k.length;i++){zeiger=(zeiger+1)%k.length;erfassen(k[zeiger],figuren);}
  if(jetzt-werferZeit<200)return;werferZeit=jetzt;kleinesPruefen(jetzt,figuren);
  // Wird das Bild zu voll (über 146 Zeichenaufrufe), verlieren die entferntesten Gegenstände zuerst ihren Schatten
  if(viele>146)sparen=Math.min(26,sparen+Math.min(6,viele-146));else if(viele<130&&sparen>0)sparen--;viele=0;
  blickNeu();const nah=[];if(W.umgebungSchatten!==false)for(const [o,q] of info){if(!o.parent){info.delete(o);continue;}
   const d=Math.hypot(Math.max(q.x0-ort.x,0,ort.x-q.x1),Math.max(q.z0-ort.z,0,ort.z-q.z1));if(d<R&&o.visible&&imBlick((q.x0+q.x1)/2,1.5,(q.z0+q.z1)/2,Math.hypot(q.x1-q.x0,q.z1-q.z0)/2+6))nah.push([d,q]);}
  nah.sort((a,b)=>a[0]-b[0]);const neu=[];let tri=0,n=0;
  for(const [,q] of nah){if(tri+q.tri>W.schattenDreiecke||n+q.meshes.length>W.schattenObjekte-sparen)continue;tri+=q.tri;n+=q.meshes.length;neu.push(...q.meshes);}
  for(const m of werfer)m.castShadow=false;rest=aktiv?45000:1e9;for(const m of neu){m.castShadow=true;m.customDepthMaterial=tiefe(m);einfacher(m,false);}werfer=neu;
 }
 function schattenAus(){for(const m of werfer)m.castShadow=false;for(const m of figurMeshes)m.castShadow=false;werfer=[];figurMeshes=[];werferZeit=figurZeit=-1e9;}

 const fest={himmel:farbe.himmel,mond:farbe.mond,fuell:farbe.fuell,oben:farbe.oben,unten:farbe.unten,nebel:W.nebel,mondStaerke:W.mondStaerke,fuellStaerke:W.fuellStaerke,umgebung:W.umgebungStaerke,spieler:W.spielerLicht,flammen:W.flammen};
 const mitte=new T.Vector3(),sonneOrt=new T.Vector3(),alt={bg:f(0),nebel:f(0),sonne:f(0),fuell:f(0),oben:f(0),unten:f(0)},pool=[];
 let drinnen=0,zuletzt=0,aktiv=false,warten=0;
 // Grafikstufe (engine/grafik.js)
 function stufe(s){W.schattenDreiecke=s.dreiecke;W.schattenObjekte=s.objekte;W.umgebungSchatten=s.umgebung;W.schattenJedes=s.jedes;warten=0;werferZeit=-1e9;
  if(s.karte!==W.schattenKarte){W.schattenKarte=s.karte;sch.mapSize.set(s.karte,s.karte);sch.map?.dispose();sch.map=null;}}
 const misch=(a,b,w)=>a+(b-a)*w;
 function zeichnen(){renderer.info.reset();renderer.render(scene,camera);viele=Math.max(viele,renderer.info.render.calls);}

 // lichter: der Vorrat an Punktlichtern im Spiel; figuren: Wurzeln aller Figuren
 function render(ort,innen,lichter,figuren){
  const jetzt=performance.now(),dt=Math.min(.1,(jetzt-zuletzt)/1000);zuletzt=jetzt;
  drinnen=Math.max(0,Math.min(1,drinnen+(innen?dt:-dt)*2.5));
  const w=(weiter?1:1-T.MathUtils.smoothstep(ort.x,W.voll,W.osten))*(1-(BISHER?1:.3)*drinnen),q=weiter&&ort.x>W.voll?stimmung(ort.x):null,Z=q||fest;
  for(const l of laternen){const d=Math.hypot(l.position.x-ort.x,l.position.z-ort.z);l.intensity=w*W.laterneStaerke*(1-T.MathUtils.smoothstep(d,7,12))*(1+.06*Math.sin(jetzt*.007+l.position.x*3));}
  if(w<=0){if(aktiv){aktiv=false;schattenAus();schein.visible=false;rand.staerke.value=0;sch.radius=0;renderer.toneMappingExposure=0;}zeichnen();return;}
  aktiv=true;
  const roots=new Set(figuren);figurenPruefen(roots,ort,jetzt);umgebungPruefen(ort,jetzt,roots);

  // Bisherige Werte merken
  const si=sun.intensity,fi=fillMoon.intensity,hi=hemi.intensity,pi=playerFill.intensity,dichte=scene.fog.density;
  alt.bg.copy(scene.background);alt.nebel.copy(scene.fog.color);alt.sonne.copy(sun.color);alt.fuell.copy(fillMoon.color);alt.oben.copy(hemi.color);alt.unten.copy(hemi.groundColor);sonneOrt.copy(sun.position);
  // Friedhof-Werte einmischen
  scene.background.lerp(Z.himmel,w);scene.fog.color.copy(scene.background);scene.fog.density=misch(dichte,Z.nebel,w);
  sun.color.lerp(Z.mond,w);sun.intensity=misch(si,Z.mondStaerke,w);
  fillMoon.color.lerp(Z.fuell,w);fillMoon.intensity=misch(fi,Z.fuellStaerke,w);
  hemi.color.lerp(Z.oben,w);hemi.groundColor.lerp(Z.unten,w);hemi.intensity=misch(hi,Z.umgebung,w);
  playerFill.intensity=pi*misch(1,Z.spieler,w);
  pool.length=0;for(const l of lichter){pool.push(l.intensity);if(!laternen.some(q=>q.position.equals(l.position)))l.intensity*=misch(1,Z.flammen,w);}
  renderer.toneMappingExposure=w;schein.visible=true;schein.material.opacity=w*(.8+.08*Math.sin(jetzt*.008));
  // Schattenmitte rastet auf ganze Bildpunkte der Karte ein, damit Kanten beim Laufen nicht flimmern.
  const px=2*R/W.schattenKarte;mitte.set(ort.x,weiter?ort.y:0,ort.z+.5).applyMatrix4(basisInv);mitte.x=Math.round(mitte.x/px)*px;mitte.y=Math.round(mitte.y/px)*px;mitte.applyMatrix4(basis);
  sun.target.position.copy(mitte);sun.target.updateMatrixWorld();
  sun.position.copy(sonneOrt).normalize().lerp(mondDir,w).normalize().multiplyScalar(24).add(mitte);
  sch.radius=w;if(--warten<=0){warten=W.schattenJedes||1;renderer.shadowMap.needsUpdate=true;}
  rand.staerke.value=w*W.randStaerke;rand.richtung.value.copy(mondDir).transformDirection(camera.matrixWorldInverse);

  zeichnen();

  scene.background.copy(alt.bg);scene.fog.color.copy(alt.nebel);scene.fog.density=dichte;
  sun.color.copy(alt.sonne);sun.intensity=si;sun.position.copy(sonneOrt);sun.target.position.set(0,0,0);sun.target.updateMatrixWorld();
  fillMoon.color.copy(alt.fuell);fillMoon.intensity=fi;hemi.color.copy(alt.oben);hemi.groundColor.copy(alt.unten);hemi.intensity=hi;
  playerFill.intensity=pi;lichter.forEach((l,i)=>{l.intensity=pool[i];});
 }
 // Neues Objekt vor dem ersten Bild so einstellen, wie es später gezeichnet wird. Sonst entsteht sein Shader zweimal.
 function neu(wurzel,o){
  if(!o.isMesh)return;let figur=false;for(let q=o;q&&q!==scene;q=q.parent)if(q.isSkinnedMesh||q.isBone){figur=true;break;}
  const ms=Array.isArray(o.material)?o.material:[o.material];
  if(figur){for(const m of ms)randAn(m);o.receiveShadow=true;}
  else if(imGebiet(wurzel)&&ms[0]&&!ms[0].isMeshBasicMaterial&&!ms[0].isShaderMaterial)o.receiveShadow=true;
 }
 // Ladebildschirm: Umgebung und Figuren ohne Wartezeit neu erfassen.
 function sofort(){figurZeit=werferZeit=kinderZeit=-1e9;info.clear();}
 return {render,neu,sofort,stufe,tiefe,werte:W};
}
