// Hält den Ton am Leben. Vier Aufgaben:
// 1. Seit V. 0.9.43 als „ambient“ angemeldet (Safari ab 16.4): kein Lautsprecher-Zeichen, der Stummschalter gilt, Musik aus anderen Apps läuft weiter.
//    Die lautlose Schleife für ältere Geräte ist entfallen, denn auch sie holte das Zeichen auf den Bildschirm.
// 2. Beim Verlassen der Seite wird der Ton angehalten und beim Zurückkommen geweckt, sonst bleibt Safari in „interrupted“ hängen.
// 3. Steht die Tonuhr, obwohl Safari „running“ meldet, wird einmal angehalten und neu gestartet.
// 4. Eigener Takt für die Musik, damit sie auch im Ladebildschirm und bei langen Bildern weiterläuft.
export function tonwache({audio,takt}){
 let uhr=-1,steht=0,weckt=false,geweckt=0,neustarts=0;
 function anmelden(){
  if('audioSession' in navigator)try{if(navigator.audioSession.type!=='ambient')navigator.audioSession.type='ambient';}catch{}
 }
 function wecken(){
  const a=audio();if(!a||document.hidden||a.state==='running'||a.state==='closed'||weckt)return;
  weckt=true;const fertig=()=>{weckt=false;};setTimeout(fertig,900);try{a.resume().then(fertig,fertig);}catch{fertig();}
 }
 async function neustart(a){neustarts++;steht=0;uhr=-1;try{await a.suspend();await new Promise(r=>setTimeout(r,180));if(!document.hidden)await a.resume();}catch{}}
 document.addEventListener('visibilitychange',()=>{const a=audio();uhr=-1;steht=0;
  if(document.hidden){if(a?.state==='running')a.suspend().catch(()=>{});}
  else{geweckt=0;anmelden();wecken();setTimeout(wecken,350);setTimeout(wecken,1300);}});
 addEventListener('pageshow',()=>{geweckt=0;wecken();});
 // Safari weckt nur sicher aus einer Berührung heraus
 for(const art of ['pointerup','touchend','click','keydown'])document.addEventListener(art,()=>{if(audio()&&audio().state!=='running'){weckt=false;anmelden();wecken();}},{capture:true,passive:true});
 setInterval(()=>{
  const a=audio();if(!a||document.hidden)return;
  if(a.state!=='running'){if(geweckt++<8)wecken();return;}
  geweckt=0;const t=a.currentTime;if(t===uhr){if(++steht>=4&&neustarts<6)neustart(a);}else steht=0;uhr=t;
  try{takt();}catch(e){console.warn('Musik:',e);}
 },400);
 return {anmelden,wecken,stand:()=>({zustand:audio()?.state,neustarts,art:navigator.audioSession?.type||'ohne'})};
}
