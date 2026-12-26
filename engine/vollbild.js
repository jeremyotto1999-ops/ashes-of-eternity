// Vollbild und Web-App, Spielstand übertragen, neue Version erkennen.
//
// Drei Fälle: Gerät mit Fullscreen-API (Knopf „Vollbild"), iPhone in Safari (kurze Anleitung zum Home-Bildschirm),
// Spiel läuft schon als Web-App (nichts zu tun). Die Web-App hat auf dem iPhone einen eigenen Speicher, deshalb lässt sich
// der Spielstand als Datei oder Code mitnehmen.
//
// Kein Service Worker: Nichts hält alte Dateien fest. version.json wird immer frisch gelesen. Steht dort eine neuere
// Version, holt das Hauptmenü die Seite einmal am Zwischenspeicher vorbei und startet neu, nie mitten im Spiel.
const SCHLUESSEL=/^aoe780\.slot\.[0-5]$/,KOPF='AOE1.';

export function vollbild({version,pruefe,klassen,imMenue,nachLaden,speichernVorher}){
 const $=id=>document.getElementById(id),doc=document,wurzel=doc.documentElement;
 const probe=new URLSearchParams(location.search).get('geraet');           // Zum Testen: ?geraet=iphone oder ?geraet=app
 const alsApp=probe==='app'||navigator.standalone===true||matchMedia('(display-mode: standalone)').matches||matchMedia('(display-mode: fullscreen)').matches&&!doc.fullscreenElement;
 const kann=probe!=='iphone'&&!alsApp&&!!(doc.fullscreenEnabled||doc.webkitFullscreenEnabled)&&!!(wurzel.requestFullscreen||wurzel.webkitRequestFullscreen);
 const iphone=!alsApp&&!kann&&(probe==='iphone'||/iPhone|iPod|iPad/.test(navigator.userAgent)||/Mac/.test(navigator.platform||'')&&navigator.maxTouchPoints>1);
 const an=()=>!!(doc.fullscreenElement||doc.webkitFullscreenElement);
 async function umschalten(){try{
  if(an())await (doc.exitFullscreen||doc.webkitExitFullscreen).call(doc);
  else{await (wurzel.requestFullscreen?wurzel.requestFullscreen({navigationUI:'hide'}):wurzel.webkitRequestFullscreen());try{await screen.orientation?.lock?.('landscape');}catch{}}
 }catch(e){console.info('Vollbild:',e?.message||e);}}

 // ---- Fenster ----
 const stil=doc.createElement('style');stil.textContent=`#app82{position:fixed;inset:0;z-index:999990;display:grid;place-items:center;background:#05070acc;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))}#app82[hidden]{display:none}
#app82 article{width:min(620px,100%);max-height:100%;overflow:auto;touch-action:pan-y;background:linear-gradient(130deg,#1d2122,#111416 85%);border:1px solid #82704c;padding:clamp(10px,3.4vh,22px) clamp(14px,3vw,26px);text-align:left;color:#ebdaba;font:14px/1.42 Georgia}#app82 article *{touch-action:pan-y}
#app82 h2{font:clamp(20px,5.6vh,30px) "Pirata One",Georgia;color:#f0d9a8;margin:0 0 6px}#app82 p,#app82 ol{margin:5px 0;font:14px/1.42 Georgia}#app82 ol{padding-left:22px}#app82 li{margin:3px 0}#app82 b{color:#f3e2bd;font-weight:400}
#app82 footer{display:flex;flex-wrap:wrap;gap:8px;margin-top:10px}#app82 button,.app82knopf{min-height:42px;padding:8px 14px;border:1px solid #82704c;border-radius:2px;background:#22282a;color:#f0dfb8;font:14px Georgia;touch-action:manipulation}#app82 button.haupt{background:linear-gradient(#5c4a2f,#3a2f20);border-color:#d0ad72}
#app82 textarea{width:100%;height:64px;margin-top:6px;background:#0c0f10;color:#d9cdb2;border:1px solid #655a43;font:16px/1.3 monospace;user-select:text;-webkit-user-select:text;-webkit-touch-callout:default}#app82 [role=status]{min-height:1.4em;color:#d9b777}#app82 input[type=file]{display:none}
.app82kasten{font:12px Georgia;color:#ebdaba;text-align:center;margin:6px 0}.app82kasten>div{display:flex;flex-wrap:wrap;gap:6px;justify-content:center;margin:5px 0}#neu82{position:fixed;left:50%;bottom:max(10px,env(safe-area-inset-bottom));transform:translateX(-50%);z-index:999980;background:#12171bf2;border:1px solid #82704c;color:#ebdaba;padding:8px 14px;font:13px Georgia;max-width:90vw;text-align:center}
/* Tasche und Ausrüstung: nicht unter Kamera-Aussparung und Home-Balken */@supports(left:max(1px,env(safe-area-inset-left))){#rpg{left:max(25px,env(safe-area-inset-left))!important;right:max(25px,env(safe-area-inset-right))!important;bottom:max(8px,env(safe-area-inset-bottom))!important;width:auto!important;height:auto!important}}
#menu #vollbild82{position:absolute;z-index:4;right:max(22px,calc(env(safe-area-inset-right) + 8px));top:max(20px,calc(env(safe-area-inset-top) + 8px));min-height:42px;padding:8px 16px;border:1px solid #82704c;border-radius:2px;background:#12171bcc;color:#ebdaba;font:15px Georgia;touch-action:manipulation}#menu[data-page59=class] #vollbild82,#menu:has(#settingsPanel:not(.hide)) #vollbild82{display:none}`;doc.head.append(stil);
 const fenster=doc.createElement('div');fenster.id='app82';fenster.hidden=true;fenster.setAttribute('role','dialog');fenster.setAttribute('aria-modal','true');const blatt=doc.createElement('article');fenster.append(blatt);doc.body.append(fenster);
 for(const n of ['keydown','keyup','touchstart','touchmove','touchend'])fenster.addEventListener(n,e=>{if(n==='keydown'&&e.key==='Escape')zu();e.stopPropagation();});
 const zu=()=>{fenster.hidden=true;blatt.replaceChildren();};
 const el=(art,text,o={})=>{const e=doc.createElement(art);if(text)e.textContent=text;Object.assign(e,o);return e;};
 const knopf=(text,f,haupt)=>{const b=el('button',text,{type:'button'});if(haupt)b.className='haupt';b.addEventListener('click',f);return b;};
 function zeige(titel,...teile){blatt.replaceChildren(el('h2',titel),...teile);fenster.hidden=false;blatt.scrollTop=0;}

 // ---- Spielstand mitnehmen ----
 function staende(){const o={};try{for(let i=0;i<localStorage.length;i++){const k=localStorage.key(i);if(SCHLUESSEL.test(k)&&pruefe(localStorage.getItem(k)))o[k]=localStorage.getItem(k);}}catch{}return o;}
 const paket=()=>JSON.stringify({spiel:'Ashes of Eternity',format:1,version,gespeichert:new Date().toISOString(),zuletzt:(()=>{try{return localStorage.getItem('aoe780.last');}catch{return null;}})(),staende:staende()});
 const code=t=>{const b=new TextEncoder().encode(t);let s='';for(const v of b)s+=String.fromCharCode(v);return KOPF+btoa(s);};
 function lesen(text){text=String(text||'').trim();if(text.length>4e6)return null;
  try{if(text.startsWith(KOPF)){const s=atob(text.slice(KOPF.length).replace(/\s+/g,''));text=new TextDecoder().decode(Uint8Array.from(s,c=>c.charCodeAt(0)));}
   const o=JSON.parse(text);if(o?.spiel!=='Ashes of Eternity'||!o.staende)return null;const gut={};
   for(const [k,v] of Object.entries(o.staende)){if(!SCHLUESSEL.test(k)||typeof v!=='string'||/<[a-z!/]/i.test(v))continue;const s=pruefe(v);if(s&&s.sel===+k.slice(-1))gut[k]=v;}
   return Object.keys(gut).length?{staende:gut,zuletzt:o.zuletzt,version:o.version}:null;
  }catch{return null;}}
 const name=v=>{const s=pruefe(v);return s?klassen[s.sel]+', Stufe '+s.level:'';};
 function sichern(){speichernVorher?.();const l=staende(),n=Object.keys(l),status=el('p');status.setAttribute('role','status');
  if(!n.length)return zeige('Spielstand sichern',el('p','Auf diesem Gerät gibt es noch keine gespeicherte Reise.'),fuss());
  const datei=async()=>{const f=new File([paket()],'Ashes-of-Eternity-Spielstand.json',{type:'application/json'});
   try{if(navigator.canShare?.({files:[f]})&&(iphone||alsApp||/Android/.test(navigator.userAgent))){await navigator.share({files:[f]});status.textContent='Fertig. Wähle „In Dateien sichern", dann findest du sie in der Web-App wieder.';return;}}catch(e){if(e?.name==='AbortError')return;}
   const a=el('a');a.href=URL.createObjectURL(f);a.download=f.name;a.click();setTimeout(()=>URL.revokeObjectURL(a.href),4000);status.textContent='Datei gespeichert: '+f.name;};
  const kopie=async()=>{const t=code(paket());try{await navigator.clipboard.writeText(t);status.textContent='Code kopiert. In der Web-App unter „Spielstand laden" einfügen.';}catch{const q=el('textarea','',{value:t,readOnly:true});status.before(q);q.focus();q.select();status.textContent='Bitte den Text markieren und kopieren.';}};
  zeige('Spielstand sichern',el('p','Gesichert '+(n.length>1?'werden':'wird')+': '+n.map(k=>name(l[k])).join(' und ')+'.'),status,fuss(knopf('Als Datei sichern',datei,true),knopf('Code kopieren',kopie)));}
 function laden(){const status=el('p');status.setAttribute('role','status');const feld=el('textarea','',{placeholder:'Code hier einfügen'}),datei=el('input','',{type:'file',accept:'.json,application/json,text/plain'});
  const nimm=t=>{const o=lesen(t);if(!o){status.textContent='Das ist kein gültiger Spielstand. Es wurde nichts geändert.';return;}bestaetigen(o);};
  datei.addEventListener('change',async()=>{const f=datei.files?.[0];if(f)nimm(await f.text());datei.value='';});feld.addEventListener('input',()=>{if(feld.value.trim().length>40)nimm(feld.value);});
  const einfuegen=async()=>{try{nimm(await navigator.clipboard.readText());}catch{status.textContent='Bitte den Code ins Feld einfügen.';feld.focus();}};
  zeige('Spielstand laden',el('p','Wähle die gesicherte Datei oder füge den kopierten Code ein.'),feld,datei,status,fuss(knopf('Datei wählen',()=>datei.click(),true),knopf('Code einfügen',einfuegen)));}
 function bestaetigen(o){const jetzt=staende(),l=el('ol');for(const [k,v] of Object.entries(o.staende))l.append(el('li',name(v)+(jetzt[k]?' ersetzt '+name(jetzt[k]):' kommt neu dazu')));
  zeige('Spielstand übernehmen?',l,el('p','Andere Reisen bleiben, wie sie sind. Ein ersetzter Stand bleibt als Sicherung auf dem Gerät.'),fuss(knopf('Übernehmen',()=>{
   try{for(const [k,v] of Object.entries(o.staende)){const alt=localStorage.getItem(k);if(alt&&pruefe(alt))localStorage.setItem(k+'.bak',alt);localStorage.setItem(k,v);}
    const z=String(o.zuletzt??'');if(o.staende['aoe780.slot.'+z])localStorage.setItem('aoe780.last',z);nachLaden(o.staende['aoe780.slot.'+z]?+z:+Object.keys(o.staende)[0].slice(-1));if(!kann&&!iphone)menue?.remove();zeige('Spielstand übernommen',el('p','Du kannst die Reise im Hauptmenü fortsetzen.'),fuss());
   }catch(e){zeige('Speichern fehlgeschlagen',el('p','Der Speicher dieses Browsers ist voll oder gesperrt.'),fuss());}},true)));}
 const fuss=(...k)=>{const f=el('footer');f.append(...k,knopf('Zurück',zu));return f;};

 // ---- Anleitung für das iPhone ----
 function anleitung(){const l=el('ol');for(const [a,b,c] of [['Unten auf ','Spielstand sichern',' tippen. Die Web-App hat einen eigenen Speicher und beginnt sonst leer.'],['In Safari auf ','Teilen',' tippen (Quadrat mit Pfeil nach oben). Bei iOS 26 liegt es hinter den drei Punkten neben der Adresse.'],['','Zum Home-Bildschirm',' wählen, „Als Web-App öffnen" angeschaltet lassen und Hinzufügen tippen.'],['Das Spiel über das neue Symbol starten und unter Einstellungen ','Spielstand laden',' wählen.']]){const p=el('li');p.append(a,el('b',b),c);l.append(p);}
  zeige('Vollbild auf dem iPhone',l,fuss(knopf('Spielstand sichern',sichern,true)));}

 // ---- Knöpfe: Hauptmenü, Einstellungen, Pause ----
 const knoepfe=[];const beschriften=()=>{for(const b of knoepfe)b.textContent=an()?'Vollbild beenden':'Vollbild';};
 const vollKnopf=()=>{const b=el('button','Vollbild',{type:'button'});b.addEventListener('click',umschalten);knoepfe.push(b);return b;};
 const leer=!Object.keys(staende()).length;let menue=null;
 if(kann)menue=vollKnopf();else if(iphone){menue=el('button','Vollbild als App',{type:'button'});menue.addEventListener('click',anleitung);}
 else if(alsApp&&leer){menue=el('button','Spielstand laden',{type:'button'});menue.addEventListener('click',laden);}
 if(menue){menue.id='vollbild82';$('menu').append(menue);}
 const kasten=el('div');kasten.className='app82kasten';const reihe=el('div');kasten.append(el('span','Vollbild und Spielstand'),reihe);
 for(const b of [kann?vollKnopf():iphone?knopf('Vollbild: Anleitung',anleitung):null,knopf('Spielstand sichern',sichern),knopf('Spielstand laden',laden)])if(b){b.classList.add('app82knopf');reihe.append(b);}
 const innen=doc.querySelector('#settingsPanel .settingsBody611')||doc.querySelector('#settingsPanel .settingsInner');const vor=innen?.querySelector('.grafik82');vor?vor.after(kasten):innen?.append(kasten);
 if(kann){const b=vollKnopf();b.classList.add('app82knopf');$('exit710')?.before(b);}
 for(const n of ['fullscreenchange','webkitfullscreenchange'])doc.addEventListener(n,()=>{beschriften();setTimeout(()=>dispatchEvent(new Event('resize')),60);});

 // ---- Neue Version ----
 const zahl=v=>(String(v).match(/\d+/g)||[]).map(Number),neuer=(a,b)=>{const x=zahl(a),y=zahl(b);for(let i=0;i<Math.max(x.length,y.length);i++){const d=(x[i]||0)-(y[i]||0);if(d)return d>0;}return false;};
 const MERK='aoeNeu82';let gefunden='',zuletzt=-1e9,laeuft=false;
 function hinweis(t){let h=$('neu82');if(!h){h=el('div','',{id:'neu82'});h.setAttribute('role','status');doc.body.append(h);}h.textContent=t;}
 async function schauen(){const t=performance.now();if(t-zuletzt<60000||location.protocol==='file:')return;zuletzt=t;
  try{const r=await fetch('./version.json?t='+Date.now(),{cache:'no-store'});if(!r.ok)return;const v=(await r.json()).version;if(typeof v==='string'&&v.length<24&&neuer(v,version)){gefunden=v;wechseln();}}catch{}}
 async function wechseln(){if(!gefunden||laeuft||!imMenue()||!fenster.hidden)return;
  let schon='';try{schon=sessionStorage.getItem(MERK)||'';}catch{}
  if(schon===gefunden){hinweis('Neue Version '+gefunden+' gefunden. Bitte schließe das Spiel ganz und öffne es neu.');return;}
  laeuft=true;hinweis('Neue Version '+gefunden+' wird geladen …');try{sessionStorage.setItem(MERK,gefunden);await fetch(location.pathname,{cache:'reload'}).then(r=>r.arrayBuffer());}catch{}
  if(imMenue())location.reload();else laeuft=false;}
 doc.addEventListener('visibilitychange',()=>{if(!doc.hidden)schauen();});addEventListener('pageshow',schauen);setInterval(()=>{if(doc.hidden)return;gefunden?wechseln():schauen();},300000);setTimeout(schauen,2500);
 return {alsApp,kann,iphone,anleitung,sichern,laden,paket,code,lesen,schauen,wechseln,umschalten};
}
