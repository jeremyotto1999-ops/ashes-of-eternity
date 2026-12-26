// Grafikmenü: Hoch (Standard), Mittel, Niedrig. Umschalten wirkt sofort, die Auswahl bleibt gespeichert.
// Keine Stufe ändert Lichterzahl oder Shader, deshalb stockt das Umschalten nicht.
// Zum Testen: ?grafik=niedrig in der Adresse (überschreibt die gespeicherte Auswahl nicht).
export const STUFEN={
 //  bild: Bildpunkte je Anzeigepunkt · karte: Schattenkarte · umgebung: auch Mauern und Bäume werfen Schatten
 //  jedes: Schatten nur in jedem n-ten Bild neu · klein: Anteil an Gras, Moos und Farn · sicht: Reichweite der Abschnitte in Metern
 hoch:{name:'Hoch',text:'Volles Bild. Für neuere Smartphones.',bild:1.3,karte:1024,umgebung:true,dreiecke:60000,objekte:30,jedes:1,klein:1,sicht:85,asche:1,bodennebel:true,vignette:true,farbfilter:true},
 mittel:{name:'Mittel',text:'Etwas weicheres Bild, weniger Schatten und Gras.',bild:1.1,karte:512,umgebung:true,dreiecke:36000,objekte:18,jedes:1,klein:.6,sicht:78,asche:.6,bodennebel:true,vignette:true,farbfilter:true},
 niedrig:{name:'Niedrig',text:'Für schwache Smartphones. Nur Figuren werfen Schatten.',bild:.8,karte:512,umgebung:false,dreiecke:0,objekte:0,jedes:2,klein:.3,sicht:70,asche:.35,bodennebel:false,vignette:false,farbfilter:false}
};
const MERKER='aoeGrafik82';

export function grafik({renderer,scene}){
 let art='hoch';try{const v=localStorage.getItem(MERKER);if(v in STUFEN)art=v;}catch(_){}
 const probe=new URLSearchParams(location.search).get('grafik');if(probe in STUFEN)art=probe;
 const hoerer=[],kaesten=[];
 const q={get art(){return art;},get s(){return leichter();},
  // Meldet sich sofort und nach jedem Wechsel
  bei(f){hoerer.push(f);f(leichter());},
  // Gras, Moos und Farn: die Reihenfolge ist gemischt, deshalb dünnt eine kleinere Zahl gleichmäßig aus
  klein(netz){netz.userData.klein82=netz.count;netz.count=Math.ceil(netz.count*STUFEN[art].klein);return netz;},
  mischen(liste,x=0,z=1){const h=a=>{const v=Math.sin(a[x]*12.9898+a[z]*78.233)*43758.5453;return v-Math.floor(v);};return liste.sort((a,b)=>h(a)-h(b));},
  waehlen(neu){if(!(neu in STUFEN)||neu===art)return;art=neu;last=mehr=wunsch=0;try{localStorage.setItem(MERKER,neu);}catch(_){}anwenden();}
 };
 function zeigen(){for(const {knoepfe,text} of kaesten){text.textContent=STUFEN[art].text;for(const [k,b] of knoepfe){b.setAttribute('aria-pressed',k===art);}}}
 function anwenden(){
  for(const f of hoerer)try{f(leichter());}catch(e){console.warn('Grafik:',e);}
  scene.traverse(o=>{if(o.userData.klein82)o.count=Math.ceil(o.userData.klein82*STUFEN[art].klein);});zeigen();
 }
 

 // Schärfe und Entlastung (V. 0.9.43). Jede Änderung der Schärfe legt den ganzen Bildspeicher neu an. Auf dem iPhone kann das
 // mitten im Laufen lange stocken, deshalb geschieht es nur noch, solange das Spiel ohnehin steht: Menü, Rast, Fund-Fenster, Ladebild.
 // Laufen 60 Bilder zwölf Sekunden lang stabil, steigt die Schärfe auf Hoch bei der nächsten Pause um eine Stufe bis 1.5.
 // Reicht die Grafikkarte nicht, bleibt das Bild auf Hoch bei mindestens 1.25. Stattdessen fallen in drei Stufen Nebensachen weg:
 // ein Teil der Blüten, Asche in der Luft und Schatten ferner Dinge. ?schaerfe=fest schaltet beides ab.
 const FEST=new URLSearchParams(location.search).get('schaerfe')==='fest',MIN=1.25,MAX=1.5;
 let mehr=0,oben=MAX-STUFEN.hoch.bild,wunsch=0,last=0,sek=0,bilder=0,rechnen=0,schlecht=0,gut=0,ruhig=0,messung=null;
 function leichter(){const s=STUFEN[art];return last?{...s,asche:s.asche*(1-.25*last),objekte:Math.max(0,s.objekte-6*last),dreiecke:Math.round(s.dreiecke*(1-.2*last))}:s;}
 const soll=()=>messung||Math.min(devicePixelRatio,art==='hoch'?Math.max(MIN,STUFEN.hoch.bild+mehr):STUFEN[art].bild);
 const setzen=()=>{const v=soll();if(Math.abs(v-renderer.getPixelRatio())>.001)renderer.setPixelRatio(v);};
 const stufeLast=n=>{last=n;for(const f of hoerer)try{f(leichter());}catch(e){console.warn('Grafik:',e);}};
 setzen();hoerer.push(setzen);
 // Der Messknopf hält die Schärfe fest; null gibt sie wieder frei
 q.messen=wert=>{messung=wert;setzen();sek=bilder=rechnen=0;schlecht=gut=ruhig=0;};
 // Das Spiel steht: jetzt darf der Bildspeicher neu angelegt werden
 q.pause=()=>{sek=bilder=rechnen=0;if(FEST||messung||Math.abs(wunsch-mehr)<.001)return;mehr=wunsch;setzen();};
 Object.defineProperty(q,'last',{get:()=>last});
 q.takt=(dt,js,kampf)=>{
  if(FEST||messung||!(dt>0)||dt>.25)return;sek+=dt;bilder++;rechnen+=js;if(sek<2)return;
  const fps=bilder/sek,anteil=rechnen/bilder/(1000/fps);sek=bilder=rechnen=0;
  if(fps<56&&anteil<.7){gut=ruhig=0;if(++schlecht<2)return;schlecht=0;
   // Erst die zuletzt gewonnene Schärfe wieder abgeben (bei der nächsten Pause), sofort dagegen Nebensachen
   if(mehr>0&&wunsch>=mehr){oben=Math.max(0,mehr-.1);wunsch=oben;}else if(mehr>-.05&&last>=2)wunsch=-.05;
   if(last<3)stufeLast(last+1);return;}
  schlecht=0;if(fps<59){gut=ruhig=0;return;}
  if(last){if(++gut>=20&&!kampf?.()){gut=0;stufeLast(last-1);}return;}
  if(art==='hoch'&&anteil<.6&&wunsch<=mehr&&mehr<oben-.01&&devicePixelRatio>STUFEN.hoch.bild+mehr){if(++ruhig>=6){ruhig=0;wunsch=Math.min(oben,mehr+.1);}}else ruhig=0;
 };

 const stil=document.createElement('style');stil.textContent=`#settingsPanel .settingsBody611{scrollbar-width:thin;scrollbar-color:#82704c transparent}.grafik82{font:12px Georgia;color:#ebdaba;text-align:center;margin:4px 0}.grafik82>div{display:grid;grid-template-columns:repeat(3,1fr);gap:6px;margin:5px 0}
.grafik82 button{margin:0!important;min-height:40px!important;padding:4px!important;touch-action:manipulation;border:1px solid #6d5f43;border-radius:2px;background:#1b1f1e;color:#b9ab96;font:13px Georgia}
.grafik82 button[aria-pressed=true]{background:linear-gradient(#5c4a2f,#3a2f20)!important;border-color:#d0ad72!important;color:#f3e2bd!important}.grafik82 small{display:block;font:11px Georgia!important;letter-spacing:0!important;color:#a99b80;min-height:14px;margin:0!important}`;document.head.append(stil);
 function kasten(){
  const k=document.createElement('div');k.className='grafik82';k.setAttribute('role','group');k.setAttribute('aria-label','Grafik');
  const titel=document.createElement('span'),reihe=document.createElement('div'),text=document.createElement('small'),knoepfe=[];titel.textContent='Grafik';
  for(const [n,s] of Object.entries(STUFEN)){const b=document.createElement('button');b.type='button';b.textContent=s.name;b.dataset.grafik=n;b.addEventListener('click',()=>q.waehlen(n));reihe.append(b);knoepfe.push([n,b]);}
  k.append(titel,reihe,text);kaesten.push({knoepfe,text});return k;
 }
 const innen=document.querySelector('#settingsPanel .settingsInner'),koerper=innen?.querySelector('.settingsBody611');
 if(koerper)koerper.prepend(kasten());else innen?.querySelector('h2')?.after(kasten());
 document.getElementById('resume710')?.after(kasten());
 zeigen();return q;
}
