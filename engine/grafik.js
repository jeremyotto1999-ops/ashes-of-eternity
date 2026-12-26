// Grafikmenü: Hoch (Standard), Mittel, Niedrig. Umschalten wirkt sofort, die Auswahl bleibt gespeichert.
// Keine Stufe ändert Lichterzahl oder Shader, deshalb stockt das Umschalten nicht.
// Zum Testen: ?grafik=niedrig in der Adresse (überschreibt die gespeicherte Auswahl nicht).
export const STUFEN={
 //  bild: Bildpunkte je Anzeigepunkt · karte: Schattenkarte · umgebung: auch Mauern und Bäume werfen Schatten
 //  jedes: Schatten nur in jedem n-ten Bild neu · klein: Anteil an Gras, Moos und Farn · sicht: Reichweite der Abschnitte in Metern
 hoch:{name:'Hoch',text:'Volles Bild. Für neuere Smartphones.',bild:1.15,karte:1024,umgebung:true,dreiecke:60000,objekte:30,jedes:1,klein:1,sicht:85,asche:1,bodennebel:true,vignette:true,farbfilter:true},
 mittel:{name:'Mittel',text:'Etwas weicheres Bild, weniger Schatten und Gras.',bild:1,karte:512,umgebung:true,dreiecke:36000,objekte:18,jedes:1,klein:.6,sicht:78,asche:.6,bodennebel:true,vignette:true,farbfilter:true},
 niedrig:{name:'Niedrig',text:'Für schwache Smartphones. Nur Figuren werfen Schatten.',bild:.8,karte:512,umgebung:false,dreiecke:0,objekte:0,jedes:2,klein:.3,sicht:70,asche:.35,bodennebel:false,vignette:false,farbfilter:false}
};
const MERKER='aoeGrafik82';

export function grafik({renderer,scene}){
 let art='hoch';try{const v=localStorage.getItem(MERKER);if(v in STUFEN)art=v;}catch(_){}
 const probe=new URLSearchParams(location.search).get('grafik');if(probe in STUFEN)art=probe;
 const hoerer=[],kaesten=[];
 const q={get art(){return art;},get s(){return STUFEN[art];},
  // Meldet sich sofort und nach jedem Wechsel
  bei(f){hoerer.push(f);f(STUFEN[art]);},
  // Gras, Moos und Farn: die Reihenfolge ist gemischt, deshalb dünnt eine kleinere Zahl gleichmäßig aus
  klein(netz){netz.userData.klein82=netz.count;netz.count=Math.ceil(netz.count*STUFEN[art].klein);return netz;},
  mischen(liste,x=0,z=1){const h=a=>{const v=Math.sin(a[x]*12.9898+a[z]*78.233)*43758.5453;return v-Math.floor(v);};return liste.sort((a,b)=>h(a)-h(b));},
  waehlen(neu){if(!(neu in STUFEN)||neu===art)return;art=neu;try{localStorage.setItem(MERKER,neu);}catch(_){}anwenden();}
 };
 function zeigen(){for(const {knoepfe,text} of kaesten){text.textContent=STUFEN[art].text;for(const [k,b] of knoepfe){b.setAttribute('aria-pressed',k===art);}}}
 function anwenden(){
  for(const f of hoerer)try{f(STUFEN[art]);}catch(e){console.warn('Grafik:',e);}
  scene.traverse(o=>{if(o.userData.klein82)o.count=Math.ceil(o.userData.klein82*STUFEN[art].klein);});zeigen();
 }
 hoerer.push(s=>renderer.setPixelRatio(Math.min(devicePixelRatio,s.bild)));renderer.setPixelRatio(Math.min(devicePixelRatio,STUFEN[art].bild));

 // Gleitende Auflösung: Kommt die Grafikkarte nicht nach, sinkt die Bildschärfe in kleinen Schritten, höchstens um 13 %.
 // Bringt ein Schritt nichts (dann bremst etwas anderes, z. B. der Stromsparmodus), geht sie zurück und bleibt drei Minuten fest.
 // Laufen 60 Bilder zwölf Sekunden lang stabil, steigt die Schärfe auf Hoch in zwei Schritten bis 1.35. Bricht die Bildrate danach ein,
 // geht sie sofort zurück und bleibt für diese Sitzung unter der Stufe, die zu viel war. Nie mitten im Kampf.
 // ?schaerfe=fest schaltet beides ab.
 const FEST=new URLSearchParams(location.search).get('schaerfe')==='fest';let abzug=0,sek=0,bilder=0,rechnen=0,schlecht=0,gut=0,sperre=0,vorher=0,mehr=0,oben=.2,ruhig=0,messung=null;
 const setzen=()=>renderer.setPixelRatio(messung||Math.min(devicePixelRatio,STUFEN[art].bild+mehr)*(1-abzug));
 hoerer.push(()=>{abzug=mehr=0;schlecht=gut=vorher=ruhig=0;});
 // Der Messknopf hält die Schärfe fest; null gibt sie wieder frei
 q.messen=wert=>{messung=wert;setzen();sek=bilder=rechnen=0;schlecht=gut=vorher=ruhig=0;};
 q.takt=(dt,js,kampf)=>{
  if(FEST||messung||!(dt>0)||dt>.25)return;sek+=dt;bilder++;rechnen+=js;if(sek<2)return;
  const fps=bilder/sek,last=rechnen/bilder/(1000/fps);q.last=last;sek=bilder=rechnen=0;if(sperre>0){sperre-=2;return;}
  if(mehr>0&&fps<57){oben=Math.max(0,mehr-.1);mehr=0;ruhig=0;setzen();return;}
  if(art==='hoch'&&!abzug&&mehr<oben-.01&&devicePixelRatio>STUFEN[art].bild+mehr&&fps>=59&&last<.6){if(++ruhig>=6&&!kampf?.()){ruhig=0;mehr=Math.min(oben,mehr+.1);sperre=2;setzen();return;}}else ruhig=0;
  if(vorher){if(fps<vorher*1.04){abzug=Math.max(0,abzug-.045);sperre=180;setzen();}vorher=0;return;}
  if(fps<56&&last<.7){gut=0;if(++schlecht>=2&&abzug<.13){schlecht=0;vorher=fps;abzug=Math.min(.13,abzug+.045);setzen();}}
  else{schlecht=0;if(fps>=59&&abzug>0){if(++gut>=20){gut=0;abzug=Math.max(0,abzug-.045);setzen();}}else gut=0;}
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
