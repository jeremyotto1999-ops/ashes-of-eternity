// Messknopf (V. 0.9.42), nur im TEST-Modus sichtbar: schaltet nacheinander einzelne Effekte ab, zählt die Bilder pro Sekunde
// und zeigt danach eine Tabelle mit dem Gewinn. Zwischen je zwei Effekten wird das normale Bild neu gemessen,
// damit Wärme, Gegner oder ein kurzer Ruckler das Ergebnis nicht verfälschen.
// Versteckt wird nur für den Augenblick des Zeichnens. Danach ist alles sofort wieder wie vorher, auch bei einem Abbruch.
const RUHE=450,DAUER=1900;   // Millisekunden: einschwingen, messen

export function messknopf(T,Q){
 const {scene,renderer,licht,grafik}=Q,$=(t,k,x='')=>{const e=document.createElement(t);e.className=k;e.innerHTML=x;return e;};
 // Wie die übrigen Tasten im Spiel: schon beim Aufsetzen des Fingers
 const tippen=(e,f)=>e.addEventListener('pointerdown',a=>{a.preventDefault();a.stopPropagation();f();});
 const heisst=(...n)=>o=>n.some(x=>o.name.startsWith(x));
 const stern=o=>(o.isPoints||o.isSprite),inFeuer=o=>{for(let q=o;q;q=q.parent)if(q.name==='Aschenfeuer')return true;return false;};
 let art=null,laeuft=false,ende=false,liste=[],weg=[],tausch=[],listeZeit=0;

 // Einfache Farbe statt Stein, Boden, Nässe und Licht. Vier Fälle, damit kein Material zwischen Bauarten wechselt.
 const einfach=new Map(),schlicht=o=>{const k=(o.isSkinnedMesh?1:0)+(o.isInstancedMesh?2:0)+(o.instanceColor?4:0);if(!einfach.has(k))einfach.set(k,new T.MeshBasicMaterial({color:0x4a4a4c,name:'Messknopf'}));return einfach.get(k);};

 const ARTEN=[
  {name:'Schattenkarte zeichnen',text:'Schatten bleiben stehen',an(){licht&&(licht.probe.karte=false);},aus(){licht&&(licht.probe.karte=true);}},
  {name:'Schatten ganz',an(){if(licht)licht.probe.karte=licht.probe.lesen=false;},aus(){if(licht)licht.probe.karte=licht.probe.lesen=true;}},
  {name:'Lampen und Laternen',an(){licht&&(licht.probe.lampen=false);},aus(){licht&&(licht.probe.lampen=true);}},
  {name:'Oberflächen (Stein, Boden, Nässe)',einfach:true},
  {name:'Wasser und Pfützen',weg:heisst('Wasser','Pfützenringe','Nasse Steine')},
  {name:'Nebel und Dunst',weg:o=>heisst('Dunst','Roter Nebel')(o)||o===scene.userData.mist575},
  {name:'Asche, Funken, Lichtscheine',weg:o=>stern(o)&&!inFeuer(o)},
  {name:'Aschenfeuer',weg:heisst('Aschenfeuer')},
  {name:'Scherbenkranz',weg:heisst('Splitter','Aschenzorn')},
  {name:'Blüten, Gras, Falter',weg:heisst('Neonblüten','Wildwuchs','Seelenfalter','Spinnenlilien')},
  {name:'Held, Gegner, Figuren',figuren:true},
  {name:'Anzeige und Knöpfe (HTML)',an(){document.body.classList.add('messLeer82');},aus(){document.body.classList.remove('messLeer82');}},
  {name:'Halb so viele Bildpunkte',an(){schaerfe(grund*Math.SQRT1_2);},aus(){schaerfe(grund);}},
  {name:'Gesamte 3D-Welt',nichts:true}
 ];

 let grund=1;const schaerfe=x=>grafik?grafik.messen(x):renderer.setPixelRatio(x);

 const stil=document.createElement('style');stil.textContent=`#mess82{display:none!important}body.test82 #controls #mess82{display:block!important;width:auto;padding:0 9px!important;color:#ffe2a6!important;border-color:#d0ad72!important}
body.messLeer82>*:not(canvas):not(.mess82Bleibt){display:none!important}
#messLauf82{position:fixed;inset:0;z-index:200;display:flex;align-items:flex-end;justify-content:center;padding:0 0 max(14px,env(safe-area-inset-bottom));touch-action:none}
#messLauf82>div{display:flex;align-items:center;gap:14px;background:#0c0b0d;border:1px solid #6b5535;border-radius:3px;padding:6px 8px 6px 14px;color:#e6dcc6;font:14px/1.25 Georgia,serif;min-width:310px;justify-content:space-between}
#messLauf82 small{display:block;color:#a39a88;font:12px Georgia,serif}
#messLauf82 button,#messTafel82 button{min-height:44px;padding:0 18px;border:1px solid #c9a25d;border-radius:3px;background:#33201a;color:#fff3d8;font:15px Georgia,serif;touch-action:manipulation}
#messTafel82{position:fixed;inset:0;z-index:201;background:#0c0b0d;color:#e6dcc6;display:grid;grid-template-columns:minmax(0,1fr) minmax(176px,27%);gap:14px;padding:max(8px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(14px,env(safe-area-inset-left));font:13px/1.25 Georgia,serif;box-sizing:border-box;overflow:auto}
#messTafel82 *{box-sizing:border-box}
#messTafel82 table{width:100%;height:100%;border-collapse:collapse;font-variant-numeric:tabular-nums}
#messTafel82 th{text-align:right;font:12px Georgia,serif;color:#a39a88;border-bottom:1px solid #6b5535;padding:0 6px 2px}#messTafel82 td{padding:0 6px;text-align:right;border-bottom:1px solid #ffffff12;white-space:nowrap}
#messTafel82 th:first-child,#messTafel82 td:first-child{text-align:left;padding-left:0}#messTafel82 td.plus{color:#9fdc92;font-weight:700}#messTafel82 td.nichts{color:#8d8577}#messTafel82 tr.basis td{color:#f2d18a;font-weight:700}
#messTafel82 td i{display:block;height:7px;background:#9fdc92;border-radius:1px}#messTafel82 td.balken{width:22%;padding-right:0}
#messTafel82 aside{display:flex;flex-direction:column;gap:7px;border-left:1px solid #6b5535;padding-left:14px;min-width:0}
#messTafel82 h2{font:400 22px/1 'Pirata One',Georgia,serif;margin:0;color:#efe2c4}#messTafel82 p{margin:0}#messTafel82 p.fazit{color:#f2d18a}#messTafel82 dl{margin:0;display:grid;grid-template-columns:auto 1fr;gap:1px 10px;font-size:12px}#messTafel82 dt{color:#a39a88}#messTafel82 dd{margin:0;text-align:right}
#messTafel82 button{margin-top:auto;width:100%;flex:none}`;document.head.append(stil);

 const knopf=$('button','','MESSEN');knopf.id='mess82';knopf.type='button';knopf.setAttribute('aria-label','Leistung messen');Q.taste.before(knopf);
 tippen(knopf,()=>{if(!laeuft&&Q.spielt())messen();});

 // Welche Netze gehören zum Effekt? Zweimal je Sekunde neu suchen, falls Gegner oder Funken dazukommen
 function suchen(){
  listeZeit=performance.now();liste=[];if(art.figuren)liste=[...new Set(Q.figuren())].filter(Boolean);
  else if(art.weg)scene.traverse(o=>{if(o!==scene&&art.weg(o))liste.push(o);});
  else if(art.einfach)scene.traverse(o=>{if(o.isMesh&&o.material?.isMeshStandardMaterial&&!o.material.transparent)liste.push(o);});
 }
 // Statt des normalen Zeichnens, solange eine Messung läuft
 function zeichnen(welt){
  if(!art){welt();return;}if(art.nichts)return;
  if(performance.now()-listeZeit>500)suchen();
  // Erst im eigentlichen Zeichenaufruf eingreifen: Licht und Schattenauswahl davor sollen nichts davon merken
  const roh=renderer.render;renderer.render=function(s,c){
   if(s!==scene)return roh.call(this,s,c);
   if(art.einfach)for(const o of liste){tausch.push(o,o.material);o.material=schlicht(o);}
   else for(const o of liste)if(o.visible){weg.push(o);o.visible=false;}
   const los=()=>roh.call(this,s,c),wache=art.einfach&&Q.wache();
   // Die Shader-Wache würde sonst das alte Material weiterzeichnen
   try{return wache?wache.ungebremst(los):los();}finally{for(const o of weg)o.visible=true;weg.length=0;for(let i=0;i<tausch.length;i+=2)tausch[i].material=tausch[i+1];tausch.length=0;}
  };
  try{welt();}finally{renderer.render=roh;}
 }

 const bild=()=>new Promise(r=>requestAnimationFrame(r));
 async function strecke(neu){
  art=neu;listeZeit=-1e9;neu?.an?.();
  try{
   let t=performance.now();const anfang=t;while((t=await bild())-anfang<(neu?.einfach?1400:RUHE))if(ende||!Q.spielt())throw 0;
   const l=[],js=[],von=t;let alt=t;while((t=await bild())-von<DAUER){if(ende||!Q.spielt())throw 0;l.push(t-alt);alt=t;js.push(Q.js());}
   l.push(t-alt);const zeit=t-von;l.sort((a,b)=>a-b);js.sort((a,b)=>a-b);
   return {fps:l.length/zeit*1000,ms:zeit/l.length,max:l[Math.floor(l.length*.97)],js:js[js.length>>1]||0,dc:renderer.info.render.calls,tri:renderer.info.render.triangles};
  }finally{neu?.aus?.();art=null;}
 }

 async function messen(){
  laeuft=true;ende=false;grund=renderer.getPixelRatio();const normal=grund;schaerfe(grund);
  const lauf=$('div','mess82Bleibt','<div><span></span><button type="button">Abbrechen</button></div>'),zeile=lauf.querySelector('span');lauf.id='messLauf82';document.body.append(lauf);tippen(lauf.querySelector('button'),()=>{ende=true;});
  const anzahl=ARTEN.length+ARTEN.length/2+1;let schritt=0;const melde=t=>{zeile.innerHTML=`Messung läuft, bitte nichts drücken<small>${Math.min(100,Math.round(schritt++/anzahl*100))} % · ${t}</small>`;};
  let fertig=null;
  try{
   melde('normales Bild');const erst=await strecke(null);let basis=erst;
   // Läuft es ohnehin am Anschlag, wäre kein Gewinn sichtbar: dann das Bild schwerer machen, bis die Bildrate sinkt
   for(const s of [2,3])if(basis.fps>=57&&devicePixelRatio>=s){grund=s;schaerfe(s);schritt--;melde('mit künstlich hoher Schärfe');basis=await strecke(null);}
   const werte=[],grundlinien=[basis];
   for(let i=0;i<ARTEN.length;i+=2){
    const vor=grundlinien.at(-1),paar=[];for(const a of ARTEN.slice(i,i+2)){melde('ohne '+a.name);paar.push([a,await strecke(a)]);}
    melde('normales Bild');const nach=await strecke(null);grundlinien.push(nach);
    paar.forEach(([a,w],k)=>{const g=vor.fps+(nach.fps-vor.fps)*(k+1)/(paar.length+1);werte.push({a,w,gewinn:w.fps-g,spart:1000/g-w.ms});});
   }
   fertig={erst,basis,werte,grundlinien,schwer:grund!==normal,normal};
  }catch(e){if(e)console.warn('Messknopf:',e);}
  finally{lauf.remove();for(const a of ARTEN)a.aus?.();art=null;if(grafik)grafik.messen(null);else renderer.setPixelRatio(normal);laeuft=false;}
  if(fertig){schaerfeText=fertig.schwer?grund.toFixed(2).replace(/0$/,''):'';tafel(fertig);}
 }

 let schaerfeText='';const zahl=(x,n=0)=>x.toFixed(n).replace('.',',');
 function fazit(d,streu){
  const w=n=>d.werte.find(q=>q.a.name===n),welt=w('Gesamte 3D-Welt'),halb=w('Halb so viele Bildpunkte'),oben=d.werte.filter(q=>q!==welt&&q!==halb).sort((a,b)=>b.gewinn-a.gewinn)[0],mitte=d.basis.fps;
  if(mitte>=57)return 'Hier läuft das Spiel am Anschlag. Bitte dort messen, wo es ruckelt.';
  if(welt.gewinn<Math.max(4,streu))return 'Auch ganz ohne 3D-Welt nicht schneller: Das Gerät selbst bremst (Stromsparmodus oder Wärme).';
  const t=[];if(halb.gewinn>Math.max(4,streu))t.push('Die Zahl der Bildpunkte bremst.');if(oben.gewinn>Math.max(2,streu))t.push(`Teuerster Effekt: ${oben.a.name}.`);
  return t.join(' ')||'Kein einzelner Effekt bremst, es ist die Summe.';
 }
 function tafel(d){
  const f=d.grundlinien.map(q=>q.fps),mitte=f.reduce((a,b)=>a+b,0)/f.length,streu=Math.max(1,...f.slice(1).map((x,i)=>Math.abs(x-f[i])/2)),groesst=Math.max(1,...d.werte.map(q=>q.gewinn));
  const reihen=[...d.werte].sort((a,b)=>b.gewinn-a.gewinn).map(({a,w,gewinn,spart})=>{const echt=gewinn>streu;return `<tr><td>${a.name}</td><td>${zahl(w.fps)}</td><td class="${echt?'plus':'nichts'}">${gewinn>=.5?'+'+zahl(gewinn):gewinn<=-.5?'−'+zahl(-gewinn):'0'}</td><td class="${echt?'':'nichts'}">${zahl(Math.max(0,spart),1)}</td><td class="balken">${echt?`<i style="width:${Math.round(gewinn/groesst*100)}%"></i>`:''}</td></tr>`;}).join('');
  const o=Q.ort(),m=renderer.info.memory,t=$('div','mess82Bleibt',`<table><thead><tr><th>Ausgeschaltet</th><th>FPS</th><th>Gewinn</th><th>spart ms</th><th></th></tr></thead><tbody><tr class="basis"><td>Normales Bild</td><td>${zahl(mitte)}</td><td></td><td></td><td></td></tr>${reihen}</tbody></table>
<aside><h2>Messung</h2><p class="fazit">${fazit(d,streu)}</p>${d.schwer?`<p>Normal ${zahl(d.erst.fps)} FPS. Gemessen mit künstlich hoher Schärfe ${schaerfeText}.</p>`:''}<dl><dt>Version</dt><dd>${Q.version}</dd><dt>Ort</dt><dd>${Math.round(o.x)} / ${Math.round(o.z)}</dd><dt>Grafik</dt><dd>${grafik?.s.name||'?'}, Bild ${d.normal.toFixed(2)}</dd><dt>Zeichnen</dt><dd>${d.erst.dc} DC, ${Math.round(d.erst.tri/1000)}k △</dd><dt>JS</dt><dd>${zahl(d.erst.js,1)} ms</dd><dt>Langsam</dt><dd>${zahl(d.erst.max)} ms</dd><dt>Schwankung</dt><dd>± ${zahl(streu)} FPS</dd><dt>Seit Start</dt><dd>${Math.round(performance.now()/60000)} min</dd><dt>Speicher</dt><dd>${m.textures} T, ${m.geometries} G</dd></dl><button type="button">Schließen</button></aside>`);
  t.id='messTafel82';document.body.append(t);tippen(t.querySelector('button'),()=>t.remove());api.letzte=d;
 }
 const api={get laeuft(){return laeuft;},zeichnen,messen,arten:ARTEN,letzte:null};return api;
}
