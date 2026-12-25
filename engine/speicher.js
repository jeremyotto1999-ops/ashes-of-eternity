// Speicher: Es ist immer nur ein Gebiet geladen (V. 0.9.32).
//
// Beide Gebiete stehen in derselben Szene. Bis V. 0.9.31 blieb beim Wechsel alles vom alten Gebiet auf der
// Grafikkarte, und das neue kam dazu. Auf dem iPhone lädt Safari die Seite dann neu.
//
// ruhen() legt alles jenseits der Grenze schlafen: Es wird nicht mehr gezeichnet, und Texturen, Geometrien und
// Shader, die nur dort gebraucht werden, verlassen die Grafikkarte. wecken() macht es wieder sichtbar, beim
// nächsten Laden kommt es zurück. An der Welt selbst (Orte, Gegner, Spielstand) ändert sich nichts.
//
// Bilder aus GLB-Dateien: Nach dem Hochladen braucht das Spiel das entpackte Bild nicht mehr. Behalten wird nur
// die kleine JPG- oder PNG-Fassung. Wird das Bild noch einmal gebraucht, entpackt Platz es von selbst wieder.
// Mit ?speicher=alt in der Adresse bleibt alles wie bis V. 0.9.31.

export function speicher(T,{renderer:R,scene,wache=()=>null}){
 // ---------- Entpackte Bilder ----------
 const info=new WeakMap(),liste=new Set();   // Source -> {blob, url, art, w, h}; schwache Verweise auf alle Quellen
 let offen=0;const warten=[];
 class Platz{
  constructor(quelle,w,h){this.quelle=quelle;this.width=w;this.height=h;this.platz82=true;}
  get complete(){holen(this.quelle);return false;}   // Three.js fragt danach, sobald es das Bild braucht
 }
 const istPlatz=d=>!!d?.platz82;
 async function entpacken(q){
  q.blob??=await (await fetch(q.url)).blob();let d;
  if(q.art==='bitmap')d=await createImageBitmap(q.blob,{premultiplyAlpha:'none',colorSpaceConversion:'none'});
  else{const u=URL.createObjectURL(q.blob);try{d=await new Promise((ja,nein)=>{const b=new Image();b.onload=()=>ja(b);b.onerror=()=>nein(Error('Bild'));b.src=u;});}finally{URL.revokeObjectURL(u);}}
  if(q.w&&(d.width!==q.w||d.height!==q.h)){const c=document.createElement('canvas');c.width=q.w;c.height=q.h;c.getContext('2d').drawImage(d,0,0,q.w,q.h);d.close?.();d=c;}
  return d;
 }
 function holen(s){
  const q=info.get(s);if(!q)return Promise.resolve();
  if(q.holt)return q.holt;
  q.holt=new Promise(ja=>warten.push(async()=>{
   let d;for(let i=0;i<3&&!d;i++)try{d=await entpacken(q);}catch(e){if(i===2)console.warn('Bild nachladen:',e);else await new Promise(r=>setTimeout(r,300));}
   if(!d){d=document.createElement('canvas');d.width=d.height=1;const c=d.getContext('2d');c.fillStyle='#777';c.fillRect(0,0,1,1);}
   if(istPlatz(s.data)){s.data=d;s.needsUpdate=true;}else d.close?.();
   q.holt=null;ja();
  }));schieben();return q.holt;
 }
 function schieben(){while(offen<4&&warten.length){offen++;warten.shift()().finally(()=>{offen--;schieben();});}}
 const oben=s=>R.properties.get(s).__version===s.version;
 function ablegen(s){
  const q=info.get(s),d=s.data;if(!q||q.holt||istPlatz(d)||!d?.width||!oben(s))return false;
  q.w=d.width;q.h=d.height;s.data=new Platz(s,q.w,q.h);if(d.close)d.close();else if(d.getContext)d.width=d.height=0;return true;
 }
 // Schon hochgeladene Bilder freigeben. hoechstens begrenzt die Arbeit im laufenden Spiel.
 function raeumen(hoechstens=1e9){let n=0;for(const r of liste){const s=r.deref();if(!s){liste.delete(r);continue;}if(ablegen(s)&&++n>=hoechstens)break;}return n;}
 async function verkleinern(s,q,n){
  const d=s.data,f=n/Math.max(d.width,d.height),c=document.createElement('canvas');c.width=Math.round(d.width*f);c.height=Math.round(d.height*f);
  const x=c.getContext('2d');x.imageSmoothingQuality='high';x.drawImage(d,0,0,c.width,c.height);
  let e=c;if(q.art==='bitmap')try{e=await createImageBitmap(c,{premultiplyAlpha:'none',colorSpaceConversion:'none'});c.width=c.height=0;}catch{e=c;}
  if(s.data!==d){e.close?.();return;}s.data=e;s.needsUpdate=true;q.w=e.width;q.h=e.height;d.close?.();
 }
 async function ernten(g){
  const P=g.parser,J=P?.json;if(!J)return;
  // Relief, Rauheit und Schattenkarte von Gegenständen reichen mit 512 Punkten, Farbe und Figuren bleiben voll aufgelöst
  const klein=new Set();if(!J.skins)for(const m of J.materials||[])for(const x of [m.normalTexture,m.occlusionTexture,m.pbrMetallicRoughness?.metallicRoughnessTexture])if(x)klein.add(x.index);if(!J.skins)for(const m of J.materials||[])for(const x of [m.pbrMetallicRoughness?.baseColorTexture,m.emissiveTexture])if(x)klein.delete(x.index);
  for(const [t,wo] of P.associations){
   if(!t?.isTexture||wo?.textures===undefined||t.isCompressedTexture||info.has(t.source))continue;
   const D=J.textures[wo.textures],b=J.images?.[D.extensions?.EXT_texture_webp?.source??D.source],d=t.source.data;if(!b||!d)continue;
   const q={art:typeof ImageBitmap!=='undefined'&&d instanceof ImageBitmap?'bitmap':'bild'};
   if(b.bufferView!==undefined)q.blob=new Blob([await P.getDependency('bufferView',b.bufferView)],{type:b.mimeType});
   else if(b.uri)q.url=/^(data:|blob:|https?:)/.test(b.uri)?b.uri:new URL((P.options.path||'')+b.uri,document.baseURI).href;else continue;
   if(klein.has(wo.textures)&&Math.max(d.width,d.height)>512)await verkleinern(t.source,q,512);
   info.set(t.source,q);liste.add(new WeakRef(t.source));
  }
  delete g.parser;   // hielt die ganze Datei samt Bildern im Speicher
 }
 function lader({GLTFLoader:G}){
  if(G.prototype.speicher82)return;G.prototype.speicher82=true;const roh=G.prototype.parse;
  G.prototype.parse=function(daten,pfad,fertig,fehler){return roh.call(this,daten,pfad,g=>{ernten(g).catch(e=>console.warn('Speicher:',e)).then(()=>fertig(g));},fehler);};
 }

 // ---------- Gebiete ----------
 const ruhend=new Map();   // Objekt -> {maske, x, z, v}
 const zeichenbar=o=>(o.isMesh||o.isSprite||o.isPoints||o.isLine)&&o.material;
 const kugel=new T.Sphere(),ort=new T.Vector3();
 function bereich(o){
  if(o.isSkinnedMesh||o.isSprite){ort.setFromMatrixPosition(o.matrixWorld);return [ort.x-2.5,ort.x+2.5];}
  if(o.isInstancedMesh){if(!o.count)return null;if(!o.boundingSphere)o.computeBoundingSphere();kugel.copy(o.boundingSphere);}
  else{const g=o.geometry;if(!g?.attributes?.position)return null;if(!g.boundingSphere)g.computeBoundingSphere();kugel.copy(g.boundingSphere);}
  if(!(kugel.radius>=0))return null;kugel.applyMatrix4(o.matrixWorld);return [kugel.center.x-kugel.radius,kugel.center.x+kugel.radius];
 }
 const stempel=o=>(o.instanceMatrix?.version||0)+(o.geometry?.attributes?.position?.version||0);
 const materialien=o=>[].concat(o.material||[],o.customDepthMaterial||[]).filter(Boolean);
 function bilder(m,f){for(const t of Object.values(m))if(t?.isTexture)f(t);if(m.uniforms)for(const u of Object.values(m.uniforms))for(const t of [].concat(u?.value??[]))if(t?.isTexture)f(t);}
 function sammeln(o,S){if(!zeichenbar(o))return;if(o.geometry)S.geo.add(o.geometry);for(const m of materialien(o)){S.mat.add(m);bilder(m,t=>S.tex.add(t));}}
 const satz=()=>({geo:new Set(),mat:new Set(),tex:new Set()});

 // jenseits(von, bis): liegt dieser Abschnitt hinter der Grenze? schonen: Objekte samt Kindern, die immer bleiben.
 // vorlagen: geladene Figuren, die gerade nicht in der Szene stehen und nur im anderen Gebiet vorkommen.
 function ruhen(jenseits,schonen=new Set(),vorlagen=[]){
  scene.updateMatrixWorld();
  const pruefen=o=>{if(schonen.has(o))return;if(zeichenbar(o)&&!ruhend.has(o)){const b=bereich(o);if(b&&jenseits(...b,o)){const e=o.matrixWorld.elements;ruhend.set(o,{maske:o.layers.mask,x:e[12],z:e[14],v:stempel(o)});o.layers.mask=0;}}for(const k of o.children)pruefen(k);};
  pruefen(scene);
  const da=satz(),weg=satz(),teile=new Set();
  scene.traverse(o=>{if(!ruhend.has(o))sammeln(o,da);});for(const t of [scene.background,scene.environment])if(t?.isTexture)da.tex.add(t);
  for(const g of da.geo){for(const a of Object.values(g.attributes))teile.add(a);if(g.index)teile.add(g.index);}
  for(const o of ruhend.keys())sammeln(o,weg);for(const v of vorlagen)v?.traverse?.(o=>sammeln(o,weg));
  const w=wache(),zahl={objekte:ruhend.size,geo:0,mat:0,tex:0};
  for(const o of ruhend.keys()){w?.vergessen(o);if(o.isInstancedMesh&&!da.geo.has(o.geometry))o.dispose();}
  for(const g of weg.geo)if(!da.geo.has(g)&&!Object.values(g.attributes).some(a=>teile.has(a))&&!teile.has(g.index)){g.dispose();zahl.geo++;}
  for(const m of weg.mat)if(!da.mat.has(m)){m.dispose();zahl.mat++;}
  raeumen();
  for(const t of weg.tex)if(!da.tex.has(t)&&!t.isRenderTargetTexture){t.dispose();w?.bildWeg(t);zahl.tex++;}
  return zahl;
 }
 function einzeln(o){const q=ruhend.get(o);if(!q)return;o.layers.mask=q.maske;ruhend.delete(o);}
 function wecken(){for(const o of [...ruhend.keys()])einzeln(o);}

 // Im Spiel, je Bild ein kleines Stück: Was sich bewegt, gehört nicht zur stillen Umgebung und wacht wieder auf.
 let lauf=null,bild=0;
 function tick(){
  if(++bild%30===0)raeumen(3);if(!ruhend.size)return;
  lauf??=ruhend.entries();for(let i=0;i<40;i++){const n=lauf.next();if(n.done){lauf=null;break;}const [o,q]=n.value,e=o.matrixWorld.elements;if(Math.abs(e[12]-q.x)+Math.abs(e[14]-q.z)>.05||stempel(o)!==q.v)einzeln(o);}
 }
 // Grobe Schätzung für das Diagnose-Log: Texturen der Szene auf der Grafikkarte und noch entpackte Bilder, in MB
 function stand(){
  const da=new Set();let tex=0,entpackt=0;
  scene.traverse(o=>{if(zeichenbar(o))for(const m of materialien(o))bilder(m,t=>{const g=R.properties.get(t).__webglTexture,b=t.image;if(!g||da.has(g)||!b?.width)return;da.add(g);tex+=b.width*b.height*(t.generateMipmaps?16/3:4);});});
  for(const r of liste){const d=r.deref()?.data;if(d&&!istPlatz(d))entpackt+=d.width*d.height*4;}
  const I=R.info;return {texMB:Math.round(tex/1048576),bildMB:Math.round(entpackt/1048576),tex:I.memory.textures,geo:I.memory.geometries,shader:I.programs?.length||0,ruht:ruhend.size};
 }
 // Wartet, bis das Bild einer Textur entpackt ist (für das Hochladen von Hand)
 const bereit=t=>istPlatz(t.source?.data)&&R.properties.get(t).__version!==t.version?holen(t.source):Promise.resolve();
 return {lader,raeumen,bereit,ruhen,wecken,tick,stand,istPlatz,get ruhend(){return ruhend.size;}};
}
