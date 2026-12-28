// Pausemenü (V. 0.9.35): links die Wege, rechts Reise, Klang und Grafik. Alles steht ohne Scrollen im Bild,
// auch auf kleinen iPhones quer (geprüft ab 568 x 280). „Speichern & zum Hauptmenü" liegt fest unten links.
// Im ganzen Menü darf trotzdem gewischt werden (touch-action), falls die Schrift am Gerät größer gestellt ist.
const CSS=`
#pause60:not(.hide){position:fixed;inset:0;left:0;top:0;transform:none;z-index:90;display:grid;place-items:center;text-align:left;border:0;padding:max(8px,env(safe-area-inset-top)) max(12px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left));pointer-events:auto;color:#d9d3c5;
 background:radial-gradient(ellipse 75% 95% at 50% 45%,rgba(16,14,17,.72) 0,rgba(6,5,7,.94) 100%)}
#pause60 *{box-sizing:border-box}
#pause60 .rahmen83{position:relative;width:min(780px,100%);max-height:100%;display:grid;grid-template-columns:minmax(212px,.92fr) minmax(0,1.08fr);overflow:hidden auto;scrollbar-width:none;touch-action:pan-y;overscroll-behavior:contain;
 background:linear-gradient(115deg,#1b1519 0,#121114 46%,#0c0c0e 100%);border:1px solid #6b5535;box-shadow:0 0 0 3px #0a090b,0 0 0 4px #3a2e1f,0 24px 80px #000,inset 0 0 70px rgba(120,16,20,.13)}
#pause60 .rahmen83::before{content:'';position:absolute;inset:0;pointer-events:none;background:
 linear-gradient(#c9a25d,#c9a25d) 0 0/26px 1px,linear-gradient(#c9a25d,#c9a25d) 0 0/1px 26px,linear-gradient(#c9a25d,#c9a25d) 100% 0/26px 1px,linear-gradient(#c9a25d,#c9a25d) 100% 0/1px 26px,
 linear-gradient(#c9a25d,#c9a25d) 0 100%/26px 1px,linear-gradient(#c9a25d,#c9a25d) 0 100%/1px 26px,linear-gradient(#c9a25d,#c9a25d) 100% 100%/26px 1px,linear-gradient(#c9a25d,#c9a25d) 100% 100%/1px 26px;background-repeat:no-repeat}
#pause60 .links83{display:flex;flex-direction:column;gap:clamp(5px,1.9vh,9px);padding:clamp(10px,3.6vh,20px) clamp(12px,2.4vw,24px);background:radial-gradient(ellipse 90% 60% at 30% 0,rgba(140,22,26,.22),transparent 75%);border-right:1px solid #ffffff12}
#pause60 .kopf83{display:flex;align-items:center;gap:12px;margin-bottom:auto;padding-bottom:4px}
#pause60 .kopf83 svg{width:clamp(34px,11vh,50px);height:clamp(34px,11vh,50px);flex:none}
#pause60 .kopf83 h2{font:400 clamp(25px,8.4vh,38px)/.95 'Pirata One',Georgia,serif;color:#efe2c4;margin:0;letter-spacing:.01em}
#pause60 .kopf83 span{display:block;font:12px/1.25 Georgia,serif;color:#a39a88;margin-top:3px}
#pause60 .weg83{display:flex;align-items:center;gap:11px;width:100%;min-height:clamp(40px,12.6vh,50px);margin:0;padding:4px 13px;text-align:left;font:clamp(13.5px,1.95vw,16px)/1.15 Georgia,serif;color:#e6dcc6;border:1px solid #ffffff1c;border-left:3px solid #6b5535;border-radius:3px;background:linear-gradient(95deg,#ffffff10,#ffffff04);touch-action:manipulation}
#pause60 .weg83 small{display:block;font:11.5px/1.2 Georgia,serif;letter-spacing:0;color:#9b917f;margin:1px 0 0}
#pause60 .weg83 svg{width:22px;height:22px;flex:none}
#pause60 .weg83.erst{border-color:#c9a25d;border-left-color:#e2b768;color:#fff3d8;background:linear-gradient(95deg,#7a1a1c,#4a1216 60%,#33101a)}#pause60 .weg83.erst small{color:#dcb9a0}
#pause60 .weg83:active{filter:brightness(1.35)}#pause60 .weg83:focus-visible{outline:2px solid #e2b768;outline-offset:2px}
#pause60 .rechts83{display:flex;flex-direction:column;justify-content:space-between;gap:clamp(6px,2.2vh,12px);padding:clamp(10px,3.6vh,20px) clamp(12px,2.4vw,24px);min-width:0}
#pause60 .reise83{display:grid;grid-template-columns:minmax(0,1fr) auto;gap:2px 14px;align-items:baseline}
#pause60 .reise83 b{font:400 clamp(18px,5.6vh,23px)/1.05 'Pirata One',Georgia,serif;color:#efe2c4}#pause60 .reise83 i{font:600 13px Georgia,serif;font-style:normal;color:#d9b777;font-variant-numeric:tabular-nums;white-space:nowrap}
#pause60 .reise83 p{grid-column:1/3;margin:0;font:12.5px/1.35 Georgia,serif;color:#b3aa98;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical;overflow:hidden}
#pause60 .teil83{border-top:1px solid #ffffff14;padding-top:clamp(5px,1.8vh,10px)}#pause60 .teil83>h3{font:400 15px/1 'Pirata One',Georgia,serif;letter-spacing:.03em;color:#c9a25d;margin:0 0 clamp(2px,1vh,6px)}
#pause60 #regler82 label{display:grid;grid-template-columns:86px minmax(0,1fr) 34px;align-items:center;gap:10px;font:14px Georgia,serif;color:#d9cfba;min-height:clamp(28px,8.6vh,36px)}
#pause60 #regler82 output{text-align:right;font:12.5px Georgia,serif;color:#a39a88;font-variant-numeric:tabular-nums}
#pause60 #regler82 input{-webkit-appearance:none;appearance:none;width:100%;height:36px;margin:0;background:none;touch-action:pan-x}
#pause60 #regler82 input::-webkit-slider-runnable-track{height:4px;border-radius:2px;background:linear-gradient(90deg,#a8262a,#d3a65c) 0/var(--w,65%) 100% no-repeat,#ffffff1f}
#pause60 #regler82 input::-moz-range-track{height:4px;border-radius:2px;background:linear-gradient(90deg,#a8262a,#d3a65c) 0/var(--w,65%) 100% no-repeat,#ffffff1f}
#pause60 #regler82 input::-webkit-slider-thumb{-webkit-appearance:none;width:17px;height:17px;margin-top:-6.500px;transform:rotate(45deg);border-radius:2px;border:1px solid #f1d59b;background:linear-gradient(135deg,#f3dfb4,#8d6a35);box-shadow:0 0 8px #000}
#pause60 #regler82 input::-moz-range-thumb{width:15px;height:15px;transform:rotate(45deg);border-radius:2px;border:1px solid #f1d59b;background:#c9a25d}
#pause60 .grafik82{margin:0;text-align:left}#pause60 .grafik82>span{display:none}#pause60 .grafik82>div{margin:0 0 3px}#pause60 .grafik82 button{width:auto;min-height:clamp(36px,10vh,40px)!important;border-radius:3px;border:1px solid #ffffff1c;background:#ffffff08;color:#b9ad97;font:14px Georgia,serif}
#pause60 .grafik82 button[aria-pressed=true]{background:linear-gradient(#6b1a1c,#3f1217)!important;border-color:#c9a25d!important;color:#fbe9c6!important}
#pause60 .grafik82 small{font:12px Georgia,serif!important;color:#938977!important;min-height:0!important}
#pause{font-family:Georgia!important;color:#d9bd81!important}body:has(#pause60:not(.hide)) :is(#controls,#topActions,.topActions,#hint,#fps){visibility:hidden}
#pause60 #probe83{display:none}#pause60.probe83 #probe83{display:block}#pause60.probe83 #klang83{display:none}#probe83 div{display:grid;grid-template-columns:repeat(auto-fit,minmax(88px,1fr));gap:5px;margin:0 0 6px}#probe83 button{min-height:clamp(36px,10vh,40px);padding:3px 6px;border-radius:3px;border:1px solid #ffffff1c;background:#ffffff08;color:#b9ad97;font:13.5px/1.1 Georgia,serif;touch-action:manipulation}
#probe83 button[aria-pressed=true]{background:linear-gradient(#6b1a1c,#3f1217);border-color:#c9a25d;color:#fbe9c6}#probe83 button:disabled{opacity:.5}
#saveNotice60{bottom:calc(env(safe-area-inset-bottom) + 8px)!important;top:auto!important;pointer-events:none}
@media(max-height:330px){#pause60 .kopf83 span,#pause60 .weg83 small,#pause60 .grafik82 small{display:none}#pause60 .reise83 p{-webkit-line-clamp:1}}
@media(orientation:portrait){#pause60 .rahmen83{grid-template-columns:1fr}#pause60 .links83{border-right:0}}
`;
const Z={weiter:'M7 4l13 8-13 8zM4 4v16',tasche:'M5 9h14l1.500 11h-17zM8.500 9c0-6 7-6 7 0',haus:'M4 20V9l4-4 4 3 4-3 4 4v11M9.500 20v-6h5v6'};
const zeichen=(n,f='#d9b777')=>`<svg viewBox="0 0 24 24" fill="none" stroke="${f}" stroke-width="1.600" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="${Z[n]}"/></svg>`;
const SIEGEL='<svg viewBox="0 0 48 48" fill="none" aria-hidden="true"><path d="M24 2l22 22-22 22L2 24z" stroke="#c9a25d" stroke-width="1.400"/><path d="M24 7l17 17-17 17L7 24z" stroke="#c9a25d55"/><path d="M24 13c2 6 8 9 7 16-1 5-4 7-7 7s-6-2-7-7c0-4 3-6 4-9 2 1 2 3 2 5 2-3 2-7 1-12z" fill="#8e1a1c" stroke="#e2894a" stroke-width="1"/></svg>';

export function pausemenue({$,ansehen,ausruestung,probe,wechsel}){
 const stil=document.createElement('style');stil.textContent=CSS;document.getElementById('pause710css')?.replaceWith(stil);if(!stil.isConnected)document.head.append(stil);
 const w=$('pause60');w.setAttribute('role','dialog');w.setAttribute('aria-label','Pause');
 const weiter=$('resume710'),ende=$('exit710'),grafik=w.querySelector('.grafik82');
 w.innerHTML=`<section class="rahmen83"><div class="links83"><div class="kopf83">${SIEGEL}<div><h2>Die Reise ruht</h2><span id="held83"></span></div></div></div>
<div class="rechts83"><div class="reise83"><b id="ort83"></b><i id="asche83"></i><p id="ziel83"></p></div><div class="teil83" id="probe83"><h3>Testmodus · Held und Siegel</h3><div></div><div></div></div><div class="teil83" id="klang83"><h3>Klang</h3></div><div class="teil83" id="grafik83"><h3>Grafik</h3></div></div></section>`;
 if(grafik)$('grafik83').append(grafik);else $('grafik83').remove();
 const links=w.querySelector('.links83'),knopf=(b,cls,z,t,u)=>{b.className='weg83 '+cls;b.type='button';b.innerHTML=zeichen(z,cls?'#ffe0a4':undefined)+`<span>${t}<small>${u}</small></span>`;links.append(b);return b;};
 knopf(weiter,'erst','weiter','Weiter','Zurück in die Asche');
 knopf(document.createElement('button'),'','tasche','Ausrüstung & Journal','Waffen, Tasche, Aufträge').onclick=ausruestung;
 knopf(ende,'','haus','Speichern & zum Hauptmenü','Dein Stand wird sofort gesichert');
 // Nur im Testmodus: Held und Siegel sofort wechseln
 let laeuft=false;const probeZeigen=()=>{const q=probe?.()||null;w.classList.toggle('probe83',!!q);if(!q)return;const [a,b]=$('probe83').querySelectorAll('div'),reihe=(z,l,an,tun)=>z.replaceChildren(...l.map(([i,n])=>{const k=document.createElement('button');k.type='button';k.textContent=n;k.disabled=laeuft;k.setAttribute('aria-pressed',String(i===an));k.onclick=async()=>{if(laeuft||i===an)return;laeuft=true;probeZeigen();try{await tun(i);}finally{laeuft=false;zeigen();}};return k;}));
  reihe(a,q.helden,q.held,i=>wechsel(i,0));reihe(b,q.siegel,q.an,i=>wechsel(q.held,i));};
 const zeigen=()=>{if(w.classList.contains('hide'))return;probeZeigen();const a=ansehen();$('held83').textContent=a.held+' · Stufe '+a.stufe;$('ort83').textContent=a.ort;$('asche83').textContent=a.asche.toLocaleString('de-DE')+' Asche';$('ziel83').textContent=a.ziel;};
 new MutationObserver(zeigen).observe(w,{attributes:true,attributeFilter:['class']});
 return {zeigen};
}
