// Ladebildschirm (V. 0.9.43): ein Bild des Gebiets, in das es geht, ziehender Dunst, Glut und eine glimmende Linie statt Schwarz mit Text.
// Die Bilder (assets/start/lade-1 bis 3.webp) sind Aufnahmen aus dem Spiel selbst.
// Bewegt wird nur mit transform und opacity: Das läuft auch weiter, während das Spiel im Hintergrund rechnet.
const ORT=['Der vergessene Friedhof','Der verlassene Pilgerweg','Der Rote Wald'];
const RAT=['Lass Gegner zuerst zuschlagen. Danach ist ihre Deckung offen.','Wer in Bewegung bleibt, den trifft kein geworfener Brocken.','Stirbst du, bleibt deine Asche liegen. Du kannst sie dir zurückholen.','Eine Rune zeigt dir, wo jemand wartet. Ist sie nicht im Bild, glimmt ein Funke am Rand.','Violette Steine machen dich für immer stärker.','Am Aschenfeuer kehren Leben und Heiltränke zurück. Die Gegner auch.'];
const CSS=`
.lade82{position:absolute;inset:0;overflow:hidden;background:#070608;text-align:left;pointer-events:none}
.lade82 *{position:absolute;display:block;margin:0;font-style:normal}
.lade82 .bild{inset:-5%;width:110%;height:110%;object-fit:cover;opacity:0;transition:opacity .9s ease-out;animation:ladezug82 22s ease-out both;will-change:transform,opacity}
.lade82 .bild.da{opacity:1}
.lade82 .dunst{left:-50%;width:200%;height:62%;bottom:-14%;background:radial-gradient(ellipse 24% 46% at 22% 66%,rgba(150,140,170,.16),transparent),radial-gradient(ellipse 30% 40% at 52% 76%,rgba(140,130,160,.14),transparent),radial-gradient(ellipse 22% 50% at 82% 62%,rgba(150,140,170,.15),transparent);animation:ladedunst82 17s ease-in-out infinite alternate;will-change:transform}
.lade82 .dunst.zwei{bottom:-26%;opacity:.8;animation-duration:25s;animation-direction:alternate-reverse}
.lade82 .g{bottom:-8px;border-radius:50%;background:radial-gradient(circle,#ffd9a0,#f0702a 45%,transparent 72%);opacity:0;animation:ladeglut82 6s linear infinite;will-change:transform,opacity}
.lade82 .wort{left:max(clamp(22px,5vw,64px),env(safe-area-inset-left));right:max(clamp(22px,5vw,64px),env(safe-area-inset-right));bottom:max(clamp(18px,8vh,44px),env(safe-area-inset-bottom))}
.lade82 .wort>*{position:static}
.lade82 h2{font:400 clamp(28px,10vh,54px)/1.05 "Pirata One",Georgia,serif;color:#eadcc0;letter-spacing:.02em;text-shadow:0 2px 3px #000,0 0 24px #000;animation:ladewort82 1.1s ease-out both}
.lade82 .rat{margin-top:clamp(3px,1.4vh,8px);font:italic clamp(13px,3.8vh,17px)/1.35 Georgia,serif;color:#b9ab98;text-shadow:0 1px 4px #000;animation:ladewort82 1.1s .25s ease-out both}
.lade82 .wort .bahn{position:relative;height:2px;margin-top:clamp(9px,3.6vh,18px);background:rgba(214,170,110,.16);overflow:visible}
.lade82 .bahn i{inset:0;transform-origin:0 50%;transform:scaleX(.02);transition:transform .7s ease-out;background:linear-gradient(90deg,rgba(150,58,22,.35),#e08a3c)}
.lade82 .bahn b{left:0;top:-8px;width:100%;height:18px;transform:translateX(2%);transition:transform .7s ease-out}
.lade82 .bahn b u{left:-9px;top:0;width:18px;height:18px;border-radius:50%;background:radial-gradient(circle,#fff0cc 0,#ffb052 16%,rgba(232,92,22,.5) 34%,transparent 70%);animation:ladekern82 1.5s ease-in-out infinite}
@keyframes ladezug82{from{transform:scale(1.07) translate(-1.6%,.8%)}to{transform:scale(1) translate(1.4%,-.4%)}}
@keyframes ladedunst82{from{transform:translateX(-12%)}to{transform:translateX(14%)}}
@keyframes ladeglut82{0%{transform:translate(0,0);opacity:0}12%{opacity:.9}60%{opacity:.55}100%{transform:translate(var(--w),-78vh);opacity:0}}
@keyframes ladewort82{from{opacity:0;transform:translateY(8px)}to{opacity:1;transform:none}}
@keyframes ladekern82{50%{transform:scale(1.35);opacity:.75}}
#intro:has(.lade82)>*:not(.lade82){visibility:hidden}
@media(prefers-reduced-motion:reduce){.lade82 .bild,.lade82 .dunst,.lade82 .g{animation:none}}`;
export function ladebild(){
 const st=document.createElement('style');st.textContent=CSS;document.head.append(st);let rat=Math.floor(Math.random()*RAT.length);const stand=new WeakMap();
 const neu=(n,c,eltern,t)=>{const e=document.createElement(n);if(c)e.className=c;if(t)e.textContent=t;eltern.append(e);return e;};
 function legen(el,gebiet=0){
  raus(el);const l=neu('div','lade82',el);l.setAttribute('role','progressbar');l.setAttribute('aria-label','Lädt');
  const i=neu('img','bild',l);i.alt='';i.decoding='async';i.src=new URL(`../assets/start/lade-${gebiet+1}.webp`,import.meta.url).href;(i.decode?.()??Promise.resolve()).then(()=>i.classList.add('da'),()=>i.remove());
  neu('div','dunst',l);neu('div','dunst zwei',l);
  for(let k=0;k<18;k++){const g=neu('i','g',l),s=2.5+Math.random()*4.5;g.style.cssText=`left:${(k+.5+Math.random()*.6-.3)/18*100}%;width:${s}px;height:${s}px;--w:${(Math.random()*90-25).toFixed(0)}px;animation-duration:${(5+Math.random()*5).toFixed(1)}s;animation-delay:${(-Math.random()*9).toFixed(1)}s`;}
  const w=neu('div','wort',l);neu('h2','',w,ORT[gebiet]);neu('p','rat',w,RAT[rat++%RAT.length]);const b=neu('div','bahn',w),strich=neu('i','',b),kern=neu('b','',b);neu('u','',kern);
  stand.set(el,{l,strich,kern,k:.02});return l;
 }
 // Der Balken läuft nie zurück. Ohne Prozent im Text rückt er ein kleines Stück vor.
 function text(el,t){const s=stand.get(el);if(!s){el.textContent=t;return;}const m=/(\d+) ?%/.exec(t);s.k=Math.max(s.k,m?.18+.76*m[1]/100:/Erstes Bild/.test(t)?.97:Math.min(.18,s.k+.03));s.strich.style.transform=`scaleX(${s.k})`;s.kern.style.transform=`translateX(${s.k*100}%)`;s.l.setAttribute('aria-valuenow',Math.round(s.k*100));}
 function raus(el){stand.get(el)?.l.remove();stand.delete(el);}
 // Das Bild für den nächsten Start früh holen, ohne es zu entpacken
 function vorab(gebiet){fetch(new URL(`../assets/start/lade-${gebiet+1}.webp`,import.meta.url)).then(r=>r.blob()).catch(()=>{});}
 return {legen,text,raus,vorab};
}
