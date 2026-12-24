// Shader-Wache: Shader entstehen im Hintergrund, nie mitten in einem Bild.
//
// Ein Shader, der erst beim ersten Zeichnen entsteht, hält das Bild 120 bis 250 ms an. Die Wache
// lässt ein neues Objekt deshalb so lange weg, bis sein Shader fertig ist. Bekommt ein Objekt ein
// anderes Material, zeichnet sie es bis dahin mit dem alten.
// Im Ladebildschirm bereitet alles() den ganzen Bereich vor, im Spiel arbeitet tick() in kleinen Schritten.
// Mit ?vorlauf=alt in der Adresse ist die Wache aus.
//
// Wichtig: Die Zahl der Lichter in der Szene muss gleich bleiben. Ändert sie sich, baut Three.js alle Shader neu.

export function shaderWache(T,{scene,camera,renderer}){
 const R=renderer,roh=R.renderBufferDirect;
 const stand=new WeakMap(),letztes=new WeakMap();   // Objekt -> Material -> Zustand; Objekt -> zuletzt gezeichnetes Material
 const vorne=[],hinten=[],laeuft=new Set();          // im Bild gebraucht; auf Vorrat; wird übersetzt
 let vorher=()=>{},frei=false,zeiger=0;
 const zahlen={gewartet:0,uebersetzt:0};

 // Alles, was den Shader eines Objekts ändert, in einer Zahl. Durchsichtige doppelseitige Materialien
 // zeichnet Three.js zweimal, stellt dabei die Seite um und zählt sie jedes Mal hoch: Ihre Version sagt nichts aus.
 function kennung(o,m){
  return (m.transparent&&!m.forceSinglePass?0:m.version)*8+(o.receiveShadow?1:0)+(m.transparent?2:0)+(o.instanceColor?4:0);
 }
 function zustand(o,m){let q=stand.get(o);if(!q)stand.set(o,q=new Map());let z=q.get(m);if(!z)q.set(m,z={o,m,k:-1,bereit:false,offen:false});return z;}
 function melden(o,m,liste){
  if(!m||m.visible===false)return;
  const z=zustand(o,m);if(z.offen||z.bereit&&z.k===kennung(o,m))return;
  z.bereit=false;z.offen=true;liste.push(z);
 }
 const materialien=o=>Array.isArray(o.material)?o.material:[o.material];

 R.renderBufferDirect=function(c,s,g,m,o,gr){
  // Schatten kommen ohne Szene, geschnittene Materialien hängen am laufenden Bild: beide wie bisher.
  if(frei||s!==scene||m.clippingPlanes?.length)return roh.call(R,c,s,g,m,o,gr);
  const z=stand.get(o)?.get(m);
  if(z&&z.bereit&&(z.k===kennung(o,m))){letztes.set(o,m);return roh.call(R,c,s,g,m,o,gr);}
  if(!z||!z.offen)melden(o,m,vorne);
  else if(!z.vorne){z.vorne=true;vorne.push(z);}
  zahlen.gewartet++;
  const alt=letztes.get(o);
  if(alt&&alt!==m&&!Array.isArray(o.material)){const a=stand.get(o).get(alt);if(a?.bereit&&a.k===kennung(o,alt))return roh.call(R,c,s,g,alt,o,gr);}
 };

 const fertig=z=>{const p=R.properties.get(z.m).programs;if(!p?.size)return false;for(const q of p.values())if(!q.isReady())return false;return true;};
 function anstossen(z){
  if(!z.offen||z.laeuft)return;
  let w=z.o;while(w.parent&&w.parent!==scene)w=w.parent;
  if(w.parent!==scene){z.offen=z.vorne=false;return;}   // inzwischen entfernt
  vorher(w,z.o);
  const kinder=z.o.children;z.o.children=[];
  try{R.compile(z.o,camera,scene);zahlen.uebersetzt++;}catch(e){console.warn('Shader-Wache:',e);}finally{z.o.children=kinder;}
  z.k=kennung(z.o,z.m);z.laeuft=true;laeuft.add(z);
 }
 // Texturen einzeln hochladen, höchstens etwa ein Bild mit 1024 x 1024 Punkten je Durchgang.
 const oben=new WeakSet();let platz=0;
 function bilderOben(z){
  for(const t of Object.values(z.m)){
   if(!t?.isTexture||t.isRenderTargetTexture||oben.has(t))continue;const b=t.image;if(!t.version||!b||b.complete===false)continue;
   if(platz<=0)return false;platz-=(b.width||1)*(b.height||1);R.initTexture(t);oben.add(t);
  }
  return true;
 }
 function ernten(flaeche=1<<20){let n=0;platz=flaeche;for(const z of laeuft)if(fertig(z)&&bilderOben(z)){laeuft.delete(z);z.laeuft=z.offen=z.vorne=false;z.bereit=true;n++;}return n;}
 function arbeiten(ms){
  const bis=performance.now()+ms;
  while(vorne.length||hinten.length){anstossen(vorne.length?vorne.shift():hinten.shift());if(performance.now()>=bis)break;}
 }
 const zeichenbar=o=>(o.isMesh||o.isSprite||o.isPoints||o.isLine)&&o.material;
 // Unsichtbare Kapitel warten, bis sie dran sind.
 function vormerken(wurzel){if(!wurzel.visible&&wurzel.name)return;wurzel.traverse(o=>{if(zeichenbar(o))for(const m of materialien(o))melden(o,m,hinten);});}

 // Nach jedem Bild. Liefert true, wenn ein gerade ausgelassenes Objekt sofort gezeichnet werden kann.
 function tick(ms=4){
  if(frei)return false;
  const k=scene.children;for(let i=0;i<5&&k.length;i++){zeiger=(zeiger+1)%k.length;vormerken(k[zeiger]);}
  const n=vorne.length;arbeiten(ms);
  return ernten()>0&&n>0;
 }
 const pause=()=>new Promise(r=>setTimeout(r,0));
 // Ladebildschirm: die ganze Szene übersetzen. fortschritt(0..1)
 async function alles(hoechstens=30000,fortschritt=()=>{}){
  const bis=performance.now()+hoechstens;vormerken(scene);const alle=vorne.length+hinten.length+laeuft.size||1;
  while((vorne.length||hinten.length||laeuft.size)&&performance.now()<bis){arbeiten(12);ernten(1<<23);fortschritt(1-(vorne.length+hinten.length+laeuft.size)/alle);await pause();}
  return !laeuft.size;
 }
 return {tick,alles,vormerken,zahlen,set vorher(f){vorher=f;},ungebremst(f){frei=true;try{return f();}finally{frei=false;}}};
}
