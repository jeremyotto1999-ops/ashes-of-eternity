// Ladebildschirm (V. 0.9.44): im Stil des Startmenüs. Drei selbst in Blender gerechnete Bilder (assets/start/lade-1 bis 3.webp, gleiche
// Werkstatt wie das Startbild), der Name des Gebiets in derselben Schrift, ziehender Dunst, Glut, eine große Prozentzahl.
// Bewegt wird nur mit transform und opacity: Das läuft auch weiter, während das Spiel im Hintergrund rechnet, und kostet keine Ladezeit.
const ORT=[['Der vergessene','Friedhof'],['Der verlassene','Pilgerweg'],['Der Rote','Wald'],['Die','Aschefelder']];
const RAT=['Lass Gegner zuerst zuschlagen. Danach ist ihre Deckung offen.','Wer in Bewegung bleibt, den trifft kein geworfener Brocken.','Stirbst du, bleibt deine Asche liegen. Du kannst sie dir zurückholen.','Eine Rune zeigt dir, wo jemand wartet. Ist sie nicht im Bild, glimmt ein Funke am Rand.','Violette Steine machen dich für immer stärker.','Am Aschenfeuer kehren Leben und Heiltränke zurück. Die Gegner auch.'];
// Der echte Fortschritt: jeder Abschnitt des Ladens bekommt so viel vom Balken, wie er im Mittel dauert. [Kennwort, von, bis, Anzeige]
const TEILE=[[/Ritter|Spielwelt/,.01,.03,'Die Ewigkeit ruft'],[/Welt wird geladen/,.03,.66,'Die Welt erwacht'],[/Schatten und Licht/,.66,.84,'Schatten und Licht finden ihren Platz'],[/Asche legt sich/,.84,.98,'Die Asche legt sich'],[/Erstes Bild/,.99,.99,'Die Asche legt sich']];
const CSS=`
.lade82{position:absolute;inset:0;overflow:hidden;background:#0a080c;text-align:left;pointer-events:none;contain:strict}
.lade82 *{position:absolute;display:block;margin:0;font-style:normal}
.lade82 .bild{inset:-4%;width:108%;height:108%;object-fit:cover;object-position:62% 86%;opacity:0;transition:opacity .7s ease-out;animation:ladezug82 26s ease-out both;will-change:transform,opacity}
.lade82 .bild.da{opacity:1}
.lade82 .grund{inset:0;background:radial-gradient(ellipse 78% 92% at 4% 82%,rgba(8,6,10,.80),rgba(8,6,10,.42) 46%,transparent 74%),linear-gradient(180deg,rgba(8,6,10,.38),transparent 26%,transparent 60%,rgba(8,6,10,.78))}
.lade82 .dunst{left:-50%;width:200%;height:58%;bottom:-16%;background:radial-gradient(ellipse 24% 46% at 22% 66%,rgba(150,124,168,.17),transparent),radial-gradient(ellipse 30% 40% at 52% 76%,rgba(140,112,152,.15),transparent),radial-gradient(ellipse 22% 50% at 82% 62%,rgba(160,120,150,.16),transparent);animation:ladedunst82 17s ease-in-out infinite alternate;will-change:transform}
.lade82 .dunst.zwei{bottom:-28%;opacity:.8;animation-duration:25s;animation-direction:alternate-reverse}
.lade82 .g{bottom:-8px;border-radius:50%;background:radial-gradient(circle,#ffd0a0,#e2502a 45%,transparent 72%);opacity:0;animation:ladeglut82 6s linear infinite;will-change:transform,opacity}
.lade82 .oben{left:max(clamp(26px,4.6vw,64px),env(safe-area-inset-left));top:max(clamp(14px,6vh,44px),env(safe-area-inset-top))}
.lade82 .oben>*,.lade82 .unten>*{position:static}
.lade82 .klein{font:400 clamp(14px,4.5vh,25px)/1 "Pirata One",Georgia,serif;letter-spacing:.2em;color:#b9a9a4;margin:0 0 clamp(1px,.8vh,6px) .1em;text-shadow:0 0 18px #000,0 2px 3px #000;animation:ladewort82 .9s ease-out both}
.lade82 h2{font:400 clamp(42px,16.4vh,104px)/.9 "Pirata One",Georgia,serif;letter-spacing:.015em;background:linear-gradient(180deg,#fbf3e2 8%,#cdbfae 46%,#8d7770 78%,#a2292d 104%);-webkit-background-clip:text;background-clip:text;color:transparent;filter:drop-shadow(0 3px 2px #000) drop-shadow(0 0 20px rgba(0,0,0,.8));padding:0 .08em .06em 0;animation:ladewort82 .9s .08s ease-out both}
.lade82 .rat{position:static;display:flex;align-items:center;gap:12px;max-width:min(560px,56vw);margin-top:clamp(3px,1.6vh,12px);font:italic clamp(12.5px,3.7vh,17px)/1.35 Georgia,serif;color:#cabdb4;text-shadow:0 1px 5px #000;animation:ladewort82 .9s .2s ease-out both}
.lade82 .rat:before{content:'';flex:none;width:clamp(24px,4vw,44px);height:1px;background:linear-gradient(90deg,#b3262c,transparent)}
.lade82 .unten{left:max(clamp(26px,4.6vw,64px),env(safe-area-inset-left));right:max(clamp(26px,4.6vw,64px),env(safe-area-inset-right));bottom:max(clamp(16px,6.4vh,40px),env(safe-area-inset-bottom))}
.lade82 .zeile{display:flex;align-items:baseline;gap:14px}
.lade82 .zeile>*{position:static}
.lade82 .zahl{font:400 clamp(30px,11.4vh,66px)/.9 "Pirata One",Georgia,serif;color:#efe3cf;text-shadow:0 2px 3px #000,0 0 22px #000;font-variant-numeric:tabular-nums}
.lade82 .zahl small{position:static;display:inline;font-size:.56em;color:#c9a27a;margin-left:.14em}
.lade82 .was{font:clamp(12px,3.5vh,16px)/1.2 Georgia,serif;letter-spacing:.04em;color:#b3a6a2;text-shadow:0 1px 4px #000}
.lade82 .bahn{position:relative!important;height:3px;margin-top:clamp(7px,2.6vh,14px);background:linear-gradient(90deg,rgba(214,180,150,.10),rgba(214,180,150,.24) 50%,rgba(214,180,150,.10));box-shadow:0 0 0 1px rgba(8,6,10,.6)}
.lade82 .bahn:before,.lade82 .bahn:after{content:'';position:absolute;top:50%;width:7px;height:7px;margin-top:-4px;transform:rotate(45deg);background:#1a1216;border:1px solid #9a7a55}
.lade82 .bahn:before{left:-5px}.lade82 .bahn:after{right:-5px}
.lade82 .bahn i{inset:0;transform-origin:0 50%;transform:scaleX(0);transition:transform .45s ease-out;background:linear-gradient(90deg,#4b1014,#a5262a 55%,#e88a4c)}
.lade82 .bahn b{left:0;top:-10px;width:100%;height:23px;transform:translateX(0);transition:transform .45s ease-out}
.lade82 .bahn b u{left:-11px;top:0;width:23px;height:23px;border-radius:50%;background:radial-gradient(circle,#fff0d8 0,#ff9a52 15%,rgba(216,70,63,.5) 34%,transparent 70%);animation:ladekern82 1.5s ease-in-out infinite}
@keyframes ladezug82{from{transform:scale(1.06) translate(-1.4%,.7%)}to{transform:scale(1) translate(1.2%,-.4%)}}
@keyframes ladedunst82{from{transform:translateX(-12%)}to{transform:translateX(14%)}}
@keyframes ladeglut82{0%{transform:translate(0,0);opacity:0}12%{opacity:.9}60%{opacity:.5}100%{transform:translate(var(--w),-78vh);opacity:0}}
@keyframes ladewort82{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes ladekern82{50%{transform:scale(1.35);opacity:.75}}
#intro:has(.lade82)>*:not(.lade82){visibility:hidden}
@media(prefers-reduced-motion:reduce){.lade82 .bild,.lade82 .dunst,.lade82 .g{animation:none}}`;
export function ladebild(){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);let rat=Math.floor(Math.random()*RAT.length);const stand=new WeakMap();
 const neu=(n,c,eltern,t)=>{const e=document.createElement(n);if(c)e.className=c;if(t)e.textContent=t;eltern.append(e);return e;};
 function legen(el,gebiet=0){
  raus(el);const l=neu('div','lade82',el);l.setAttribute('role','progressbar');l.setAttribute('aria-label','Lädt');l.setAttribute('aria-valuemin',0);l.setAttribute('aria-valuemax',100);
  const i=neu('img','bild',l);i.alt='';i.decoding='async';i.src=new URL(`../assets/start/lade-${gebiet+1}.webp`,import.meta.url).href;(i.decode?.()??Promise.resolve()).then(()=>i.classList.add('da'),()=>i.remove());
  neu('div','grund',l);neu('div','dunst',l);neu('div','dunst zwei',l);
  for(let k=0;k<16;k++){const g=neu('i','g',l),s=2.5+Math.random()*4;g.style.cssText=`left:${(k+.5+Math.random()*.6-.3)/16*100}%;width:${s}px;height:${s}px;--w:${(Math.random()*90-25).toFixed(0)}px;animation-duration:${(5+Math.random()*5).toFixed(1)}s;animation-delay:${(-Math.random()*9).toFixed(1)}s`;}
  const o=neu('div','oben',l);neu('div','klein',o,ORT[gebiet][0]);neu('h2','',o,ORT[gebiet][1]);neu('p','rat',o,RAT[rat++%RAT.length]);
  const w=neu('div','unten',l),z=neu('div','zeile',w),zahl=neu('div','zahl',z),wert=document.createTextNode('0');zahl.append(wert);neu('small','',zahl,'%');const was=neu('div','was',z,'Die Ewigkeit ruft');
  const b=neu('div','bahn',w),strich=neu('i','',b),kern=neu('b','',b);neu('u','',kern);
  stand.set(el,{l,strich,kern,wert,was,k:0});return l;
 }
 // Der Balken läuft nie zurück und nie von selbst: Er rückt nur vor, wenn wirklich etwas fertig ist.
 function text(el,t){const s=stand.get(el);if(!s){el.textContent=t;return;}
  const teil=TEILE.find(q=>q[0].test(t));if(!teil)return;const m=/(\d+) ?%/.exec(t),k=Math.max(s.k,teil[1]+(teil[2]-teil[1])*(m?m[1]/100:0));
  if(s.was.textContent!==teil[3])s.was.textContent=teil[3];if(k===s.k)return;s.k=k;const p=Math.round(k*100);
  s.strich.style.transform=`scaleX(${k})`;s.kern.style.transform=`translateX(${k*100}%)`;s.wert.data=String(p);s.l.setAttribute('aria-valuenow',p);}
 function raus(el){stand.get(el)?.l.remove();stand.delete(el);}
 // Das Bild für den nächsten Start früh holen, ohne es zu entpacken
 function vorab(gebiet){fetch(new URL(`../assets/start/lade-${gebiet+1}.webp`,import.meta.url)).then(r=>r.blob()).catch(()=>{});}
 return {legen,text,raus,vorab};
}
