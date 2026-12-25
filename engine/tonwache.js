// Hält den Ton am Leben. Vier Aufgaben:
// 1. Stummschalter: Safari führt Web-Audio als Nebengeräusch, das am Schalter verstummt. Als „playback“ angemeldet läuft es weiter
//    (Safari ab 16.4). Ältere Geräte bekommen dafür eine lautlose Schleife, die den Kanal offen hält.
// 2. Beim Verlassen der Seite wird der Ton angehalten und beim Zurückkommen geweckt, sonst bleibt Safari in „interrupted“ hängen.
// 3. Steht die Tonuhr, obwohl Safari „running“ meldet, wird einmal angehalten und neu gestartet.
// 4. Eigener Takt für die Musik, damit sie auch im Ladebildschirm und bei langen Bildern weiterläuft.
export function tonwache({audio,takt,trotzStumm=()=>true}){
 const ios=/iP(hone|ad|od)/.test(navigator.userAgent)||navigator.maxTouchPoints>1&&/Mac/.test(navigator.userAgent);
 let still=null,uhr=-1,steht=0,weckt=false,geweckt=0,neustarts=0;
 function anmelden(){
  const an=trotzStumm();
  if('audioSession' in navigator){try{const art=an?'playback':'ambient';if(navigator.audioSession.type!==art)navigator.audioSession.type=art;}catch{}return;}
  if(!ios)return;
  if(!an){still?.pause();return;}
  if(!still){ // 1 s Stille, 8 kHz, 8 Bit
   const n=8000,b=new Uint8Array(44+n),d=new DataView(b.buffer),s=(o,t)=>{for(let i=0;i<t.length;i++)b[o+i]=t.charCodeAt(i);};
   s(0,'RIFF');d.setUint32(4,36+n,true);s(8,'WAVEfmt ');d.setUint32(16,16,true);d.setUint16(20,1,true);d.setUint16(22,1,true);d.setUint32(24,n,true);d.setUint32(28,n,true);d.setUint16(32,1,true);d.setUint16(34,8,true);s(36,'data');d.setUint32(40,n,true);b.fill(128,44);
   still=document.createElement('audio');still.loop=true;still.setAttribute('playsinline','');still.src=URL.createObjectURL(new Blob([b],{type:'audio/wav'}));
  }
  if(still.paused&&!document.hidden)still.play().catch(()=>{});
 }
 function wecken(){
  const a=audio();if(!a||document.hidden||a.state==='running'||a.state==='closed'||weckt)return;
  weckt=true;const fertig=()=>{weckt=false;};setTimeout(fertig,900);try{a.resume().then(fertig,fertig);}catch{fertig();}
 }
 async function neustart(a){neustarts++;steht=0;uhr=-1;try{await a.suspend();await new Promise(r=>setTimeout(r,180));if(!document.hidden)await a.resume();}catch{}}
 document.addEventListener('visibilitychange',()=>{const a=audio();uhr=-1;steht=0;
  if(document.hidden){still?.pause();if(a?.state==='running')a.suspend().catch(()=>{});}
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
 return {anmelden,wecken,stand:()=>({zustand:audio()?.state,neustarts,art:navigator.audioSession?.type||(still?'schleife':'ohne')})};
}
