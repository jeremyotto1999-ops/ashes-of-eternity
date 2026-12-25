// Todesbildschirm ab V. 0.9.34: Das Bild verliert Farbe und Licht, dann steht die Schrift da, danach geht es zurück zum Aschenfeuer.
// Hier steht nur die Anzeige. Spielstand, verlorene Asche und Ton stehen in end() in index.html. ?tod=alt zeigt das frühere Fenster.
export const TOD={dunkel:1900,schrift:1150,zeile:2300,frei:1300,weiter:4200,raus:420}; // Millisekunden nach dem Tod; frei: ab hier darf getippt werden
export function todesbild({bild,farben=()=>true,weiter,menue}){
 const stil=document.createElement('style');stil.textContent=`
#tod82{position:fixed;inset:0;z-index:10001;display:none;touch-action:none;-webkit-user-select:none;user-select:none}
#tod82.an{display:block}
#tod82 i{position:absolute;inset:0;display:block;opacity:0;will-change:opacity}
#tod82 .rand{background:radial-gradient(ellipse at 50% 52%,rgba(6,4,4,.30) 0%,rgba(5,3,3,.74) 58%,rgba(3,2,2,.95) 100%)}
#tod82 .band{background:linear-gradient(180deg,transparent 24%,rgba(4,2,2,.80) 41%,rgba(4,2,2,.80) 60%,transparent 78%)}
#tod82 .schwarz{background:#030202}
#tod82 h2{position:absolute;left:0;right:0;top:50%;margin:0;padding:0 24px;text-align:center;font:400 clamp(46px,17.5vh,120px)/1 "Pirata One",Georgia,serif;letter-spacing:.035em;color:#74170e;text-shadow:0 2px 1px #140202,0 0 34px rgba(80,9,5,.34);opacity:0;transform:translateY(-58%);will-change:opacity,transform}
#tod82 p{position:absolute;left:0;right:0;top:calc(50% + clamp(34px,12.5vh,84px));margin:0;padding:0 24px;text-align:center;font:clamp(13px,3.9vh,19px)/1.35 Georgia,serif;color:#a49a8c;opacity:0}
#tod82 button{position:absolute;right:max(16px,env(safe-area-inset-right));bottom:max(10px,env(safe-area-inset-bottom));min-height:44px;padding:8px 14px;border:0;background:none;color:#857c70;font:14px Georgia,serif;opacity:0;pointer-events:none}
#tod82.frei button{opacity:1;pointer-events:auto;transition:opacity .6s}
body.gestorben82 #hud{opacity:0!important;transition:opacity .8s}`;document.head.append(stil);
 const el=document.createElement('div');el.id='tod82';el.setAttribute('role','dialog');el.setAttribute('aria-label','Du bist gestorben');
 el.innerHTML='<i class="rand"></i><i class="band"></i><h2>Du bist gestorben</h2><p></p><button type="button">Hauptmenü</button><i class="schwarz" style="pointer-events:none"></i>';document.body.append(el);
 const [rand,band,schwarz]=['.rand','.band','.schwarz'].map(q=>el.querySelector(q)),titel=el.querySelector('h2'),zeile=el.querySelector('p'),knopf=el.querySelector('button');
 let laeuft=[],uhren=[],offen=false,geht=false,auf=false,seit=0;
 const spiel=(o,bilder,opt)=>{const a=o.animate(bilder,{fill:'both',easing:'ease-out',...opt});laeuft.push(a);return a;};
 const uhr=(f,ms)=>uhren.push(setTimeout(f,ms));
 function weg(){for(const u of uhren)clearTimeout(u);uhren=[];for(const a of laeuft)a.cancel();laeuft=[];el.classList.remove('an','frei');document.body.classList.remove('gestorben82');offen=geht=auf=false;}
 function zeige(text=''){
  weg();offen=true;seit=performance.now();zeile.textContent=text;el.classList.add('an');document.body.classList.add('gestorben82');
  // Auf „Niedrig“ entfällt das Entfärben wie bei Garrans Tod, das Dunkelwerden bleibt
  if(farben())spiel(bild,[{filter:'saturate(1) brightness(1)'},{filter:'saturate(.35) brightness(.8)',offset:.5},{filter:'saturate(0) brightness(.55)'}],{duration:TOD.dunkel,easing:'linear'});
  spiel(rand,[{opacity:0},{opacity:1}],{duration:TOD.dunkel,easing:'ease-in-out'});
  spiel(band,[{opacity:0},{opacity:1}],{duration:1100,delay:TOD.schrift-250});
  spiel(titel,[{opacity:0,transform:'translateY(-58%) scale(.94)'},{opacity:1,offset:.45},{opacity:1,transform:'translateY(-58%) scale(1.03)'}],{duration:TOD.weiter-TOD.schrift+TOD.raus,delay:TOD.schrift});
  if(text)spiel(zeile,[{opacity:0},{opacity:1}],{duration:800,delay:TOD.zeile});
  uhr(()=>el.classList.add('frei'),TOD.frei);uhr(()=>gehe(),TOD.weiter);
 }
 // Zurück zum Aschenfeuer. Das Schwarz bleibt über dem Laden stehen, dauert es länger, erscheint der Ladebildschirm.
 async function gehe(){
  if(!offen||geht)return;if(document.hidden){uhr(gehe,400);return;}
  geht=true;for(const u of uhren)clearTimeout(u);uhren=[];el.classList.remove('frei');
  spiel(schwarz,[{opacity:0},{opacity:1}],{duration:TOD.raus,easing:'ease-in'});await new Promise(r=>setTimeout(r,TOD.raus));
  for(const a of laeuft.filter(a=>a.effect.target===bild))a.cancel();document.body.classList.remove('gestorben82');rand.style.opacity=0;for(const o of [rand,band,titel,zeile])for(const a of o.getAnimations())a.cancel();
  auf=false;const oeffne=()=>{if(auf)return;auf=true;const a=spiel(schwarz,[{opacity:1},{opacity:0}],{duration:520});a.onfinish=()=>{if(geht)weg();};};
  const spaet=setTimeout(oeffne,2600);try{await weiter();}catch(e){console.warn('Rückkehr:',e);}clearTimeout(spaet);oeffne();
 }
 const darf=()=>offen&&!geht&&performance.now()-seit>=TOD.frei;
 el.addEventListener('pointerup',e=>{e.preventDefault();if(darf()&&e.target!==knopf)gehe();});
 knopf.addEventListener('click',e=>{e.stopPropagation();if(!darf())return;weg();menue();});
 addEventListener('keydown',e=>{if(darf()&&!e.repeat&&e.target!==knopf&&/^(Enter|Space|Escape|Key\w)$/.test(e.code)){e.preventDefault();gehe();}});
 return {zeige,weg,taste(){if(darf())gehe();},get offen(){return offen;},get verdeckt(){return geht&&!auf;}};
}
