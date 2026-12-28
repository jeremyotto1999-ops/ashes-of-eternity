// Ausrüstung, Tasche, Attribute, Schmiede und Händler (V. 0.9.33). Ein Rahmen für alle: links die Reiter, oben Asche und Splitter,
// in der Mitte die Auswahl, rechts die Einzelheiten mit einer einzigen klaren Taste. Reise, Siegel und Journal nutzen denselben Rahmen.
// Das Spiel reicht seine Werte über Q herein, hier steht nur die Darstellung.
import {kosten,NACHGLUT,FEUERGRENZE,HOECHSTE,stufenName} from './schmiede.js';

// Zeichen: Fläche (f) und Gravur (g) auf 48 x 48
const Z={
 schwert:['M24 3l4.6 6v21H19.4V9zM12 30h24v4H12zM21.5 34h5v7h-5zM20 41h8v4h-8z','M24 8v21M15 32h18'],
 gross:['M24 1l6 8v22H18V9zM8 31h32l-2 4H10zM21 35h6v8h-6zM19 43h10v4H19z','M22 10v20M26 10v20M13 33h22'],
 estoc:['M24 1l2.4 5v25h-4.8V6zM13 31h22l-3 3H16zM22 34h4v8h-4zM20.500 42h7v4h-7z','M24 8v21'],
 bogen:['M15 3c13 5 18 13 18 21s-5 16-18 21l-1-3c10-5 14-11 14-18S24 11 14 6zM5 22.500h29v3H5zM34 19l9 5-9 5z','M16 6v36M7 20l-3 4 3 4'],
 dolch:['M25 8c6 5 5 14 3.500 21h-7C20 21 20 13 25 8zM15 29h18v3.500H15zM21.500 33h5v8h-5zM20 41h8v3.500h-8z','M24 14c1.500 5 1 10 .5 14'],
 falchion:['M20 5c8 2 12 9 9.500 25H20zM12 30h23v4H12zM21 34h5v7h-5zM19 41h9v4h-9z','M22.500 10v19'],
 kolben:['M24 3l5 3 5 0-2 5 2 6-5 1-5 4-5-4-5-1 2-6-2-5 5 0zM22 21h4v23h-4z','M24 6v13M17 9l14 6M31 9l-14 6M22 34h4M22 38h4'],
 hammer:['M9 6h30v13H9zM5 9h4v7H5zM39 9h4v7h-4zM22 19h4v26h-4z','M14 6v13M34 6v13M22 36h4M22 40h4'],
 axt:['M22 4h4v41h-4zM26 7c9-3 15 3 15 10s-6 13-15 9c4-6 4-13 0-19z','M31 10c5 3 5 10 0 14M22 37h4M22 41h4'],
 stab:['M22.500 20h3v26h-3z','M24 4a8 8 0 1 1-7 12M24 7.500a4.500 4.500 0 1 1-4 7M24 10v9M19 27l10 3M19 34l10 3'],
 Helm:['M24 4c10 0 15 8 15 18v13l-8 8v-13H17v13l-8-8V22C9 12 14 4 24 4z','M12 25h24M24 6v18M28 34h1M19 34h1M17 30h14'],
 'Rüstung':['M14 5l7 4h6l7-4 9 8-4 9-3-1 1 14-13 8-13-8 1-14-3 1-4-9z','M24 10v32M13 22l11 4 11-4M12 30l12 4 12-4M12 36l12 4 12-4'],
 Handschuhe:['M17 5h15l2 13 5 8-4 4-3-4 0 14-4 4H16l-3-5 1-21z','M15 17h18M18 26v11M23 26v11M28 26v11M17 11h15'],
 Beinschutz:['M12 4h24l-1 17-3 6 1 11 6 4v3H27l-1-20-2-8-2 8-1 20H9v-3l6-4 1-11-3-6z','M13 13h22M16 27h6M26 27h6M15 38h6M27 38h6'],
 Talisman:['M24 14l11 9-3 14-8 7-8-7-3-14z','M24 14C10 12 12 3 24 3s14 9 0 11M24 19v18M18 25l12 6M30 25l-12 6'],
 Amulett:['M24 20l9 8-9 17-9-17z','M8 4c2 10 8 15 16 16C32 19 38 14 40 4M15 28h18M24 20l-4 8 4 17 4-17z'],
 Ring:['M24 3l6 5-6 6-6-6z','M24 14a15 15 0 1 1-.1 0M24 19a10 10 0 1 1-.1 0'],
 asche:['M24 4c3 9 13 13 12 25-1 8-6 14-12 14S12 38 12 29c0-6 4-9 5-14 3 2 4 5 4 8 3-5 5-11 3-19z','M24 26c4 5 4 12 0 15-4-3-4-10 0-15z'],
 splitter:['M19 4l10 8-3 16-9 4-5-15zM33 21l6 7-6 15-7-5z','M19 4l2 14-4 14M21 18l8-6M33 21l0 12-7 5M33 33l6-5'],
 tasche:['M10 16h28l3 26H7z','M16 16c0-15 16-15 16 0M9 25h30M22 23h4v5h-4z'],
 amboss:['M5 12h30l8 0c-2 8-8 11-14 11v5l6 8v6H13v-6l6-8v-5C12 23 7 19 5 12z','M12 16h22M18 36h12'],
 mensch:['M24 4a7 7 0 1 1-.1 0zM11 44c0-17 5-24 13-24s13 7 13 24z','M24 24v18M17 30l14 0'],
 herz:['M24 43L7 25C1 15 13 5 24 15 35 5 47 15 41 25z','M13 19c1-3 4-4 6-3'],
 buch:['M6 8c7-3 13-2 18 2 5-4 11-5 18-2v31c-7-3-13-2-18 2-5-4-11-5-18-2z','M24 10v31M11 16l8 1M11 22l8 1M29 17l8-1M29 23l8-1'],
 weg:['M24 3l5 13 13 5-13 5-5 19-5-19-13-5 13-5z','M24 12v18M16 21h16'],
 rast:['M24 5c2 7 10 10 9 19-1 6-5 9-9 9s-9-3-9-9c0-5 4-8 9-19zM6 37l36 5v3L6 40zM42 37L6 42v3l36-5z','M24 20c3 4 3 8 0 11-3-3-3-7 0-11z'],
 siegel:['M24 4l6 7 9 1-1 9 6 7-8 5-2 9-9-3-9 3-2-9-8-5 6-7-1-9 9-1z','M24 14a10 10 0 1 1-.1 0M24 18v12M19 24h10'],
 waage:['M22 6h4v32h9v4H13v-4h9z','M8 14h32M8 14l-5 13h10zM40 14l-5 13h10z'],
 zurueck:['M20 8v9h21v14H20v9L5 24z','M12 24h24']
};
const WAFFE={claymore:'gross',garran740:'gross',estoc:'estoc',dagger:'dolch',mace:'kolben',axe:'axt',warhammer740:'hammer',falchion740:'falchion'};
let nr=0;
const bild=(n,cls='')=>{const [f,g]=Z[n]||Z.Talisman,i='m82'+(nr++);return `<svg class="z82 ${cls}" viewBox="0 0 48 48" aria-hidden="true"><defs><linearGradient id="${i}" x1="0" y1="0" x2=".6" y2="1"><stop stop-color="#efe3c6"/><stop offset=".5" stop-color="#a4967a"/><stop offset="1" stop-color="#4d463a"/></linearGradient></defs><path d="${f}" fill="url(#${i})" stroke="#0b0c0d" stroke-width="1.2" stroke-linejoin="round"/><path d="${g}" fill="none" stroke="${['stab','Ring','Talisman','Amulett','waage','tasche','siegel'].includes(n)?'#c9b88f':'#16130f'}" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round" opacity=".85"/></svg>`;};
const zeichen=(slot,i,sel)=>slot==='Waffe'?(sel===4?'stab':sel===5?'dolch':sel===6?'bogen':WAFFE[i?.relicType]||'schwert'):slot;
const STAT=['herz','schwert','weg','rast','dolch','Rüstung','siegel'];

const CSS=`
#rpg.m82:not(.hide){inset:0!important;max-width:none;display:grid;grid-template-columns:clamp(104px,14.5vw,138px) minmax(0,1fr);grid-template-rows:auto minmax(0,1fr);gap:0 14px;padding:max(8px,env(safe-area-inset-top)) max(14px,env(safe-area-inset-right)) max(8px,env(safe-area-inset-bottom)) max(12px,env(safe-area-inset-left))!important;border:0;border-radius:0;box-shadow:none;overflow:hidden;
 background:radial-gradient(ellipse 60% 90% at 58% 40%,#23262a 0,#14171a 55%,#0b0d0f 100%);font:13px/1.3 Georgia,serif;color:#d9d3c5}
#rpg.m82 :is(#rpgTitle,#recommend){display:none}
#rpg.m82 #rpgNav5422{grid-row:1/3;display:flex;flex-direction:column;flex-wrap:nowrap;align-items:stretch;gap:3px;overflow:hidden auto;padding:0 8px 0 0;margin:0;border-right:1px solid #ffffff14;scrollbar-width:none;touch-action:pan-y}
#rpg.m82 #rpgNav5422 button{display:flex;align-items:center;gap:8px;flex:1 0 auto;min-height:36px;max-height:46px;width:100%;margin:0;padding:3px 8px;text-align:left;white-space:nowrap;touch-action:pan-y;font:13px Georgia,serif;color:#a9a395;background:none;border:0;border-left:2px solid transparent;border-radius:0 4px 4px 0;position:static!important;transform:none;box-shadow:none}
#rpg.m82 #rpgNav5422 button.hide{display:none}
#rpg.m82 #rpgNav5422 button.current{color:#f4e6c4;background:linear-gradient(90deg,#c49a5526,transparent);border-left-color:#d3a65c}
/* „Zurück“ steht fest oben rechts und rollt nie aus dem Bild */
#rpg.m82>#closeRpg{grid-column:2;grid-row:1;justify-self:end;align-self:start;z-index:3;display:flex;align-items:center;gap:7px;min-height:38px;margin:0;padding:3px 13px 3px 9px;font:14px Georgia,serif;color:#f4e6c4;background:linear-gradient(180deg,#3b2f1d,#251d13);border:1px solid #8d6a35;border-radius:4px;touch-action:manipulation}#rpg.m82>#closeRpg .z82{width:19px;height:19px}
#rpg.m82 #rpgNav5422 #autoRpg{display:none!important}
.z82{width:22px;height:22px;flex:none;display:block}
#kopf82{grid-column:2;grid-row:1;display:flex;align-items:center;gap:14px;min-height:40px;border-bottom:1px solid #ffffff14;padding:0 104px 4px 0;margin-bottom:8px}#kopf82 .rest82.nein82{color:#e9a88c;white-space:normal;line-height:1.15}
#kopf82 h2{font:clamp(21px,6.4vh,30px)/1 'Pirata One',Georgia,serif;color:#efe2c4;margin:0;letter-spacing:.02em}#kopf82 .rest82{flex:1;min-width:0;color:#938d80;font-size:12px;white-space:nowrap;overflow:hidden;text-overflow:ellipsis}
.chip82{display:flex;align-items:center;gap:5px;font:600 14px Georgia,serif;color:#efe2c4;font-variant-numeric:tabular-nums}.chip82 .z82{width:18px;height:18px}
#menue82,#rpg.m82 #rpgContent5422{grid-column:2;grid-row:2;min-height:0;min-width:0;overflow:hidden auto;scrollbar-width:thin;scrollbar-color:#5b5140 transparent;overscroll-behavior:contain;-webkit-overflow-scrolling:touch}
#menue82[hidden]{display:none}#rpg.m82[data-neu="1"] #rpgContent5422{display:none}
#menue82 button{margin:0;font-family:Georgia,serif}
#menue82 .teile{display:grid;gap:12px;height:100%;min-height:0}#menue82 .teile>*{min-height:0;min-width:0;overflow:hidden auto;scrollbar-width:none}
#menue82 .ausr{grid-template-columns:minmax(0,1.15fr) clamp(104px,15vw,180px) minmax(0,1.15fr) minmax(190px,1.45fr)}
#menue82 .zwei{grid-template-columns:minmax(0,1.5fr) minmax(210px,1fr)}
#menue82 .reihe{display:flex;flex-direction:column;gap:6px}
#menue82 .fach{position:relative;display:flex;align-items:center;gap:8px;text-align:left;min-height:0;flex:1 1 0;padding:5px 7px;border:1px solid #ffffff17;border-left:2px solid var(--r,#4a4539);border-radius:4px;background:linear-gradient(100deg,#ffffff0d,#ffffff04);color:#e6dfd0;font-size:12px}
#menue82 .fach .z82{width:clamp(24px,7.6vh,38px);height:clamp(24px,7.6vh,38px)}#menue82 .fach span{min-width:0;flex:1}#menue82 .fach small{display:block;color:#8f897c;font-size:10.5px}#menue82 .fach b{display:block;font-weight:400;line-height:1.15;overflow:hidden;text-overflow:ellipsis;display:-webkit-box;-webkit-line-clamp:2;-webkit-box-orient:vertical}
#menue82 .fach.leer{color:#6f6a5f}#menue82 .fach.leer .z82{opacity:.35}#menue82 [aria-pressed=true]{border-color:#d3a65c;background:linear-gradient(100deg,#c49a5530,#c49a5508)}
#menue82 .held{display:flex;flex-direction:column;align-items:center;justify-content:flex-end;position:relative}#menue82 .held canvas,#menue82 .held img{flex:1 1 0;min-height:0;max-width:100%;object-fit:contain;-webkit-mask:radial-gradient(ellipse 54% 62% at 50% 48%,#000 60%,transparent 100%);mask:radial-gradient(ellipse 54% 62% at 50% 48%,#000 60%,transparent 100%)}
#menue82 .held b{font:18px 'Pirata One',Georgia,serif;color:#efe2c4;font-weight:400}
#menue82 .auftrag{border-left:2px solid #6f665680;padding:7px 11px;background:linear-gradient(90deg,#ffffff0b,transparent)}#menue82 .auftrag b{font:19px/1.05 'Pirata One',Georgia,serif;font-weight:400;color:#efe2c4}#menue82 .auftrag small{margin-left:9px;color:#8f897c}#menue82 .auftrag p{margin:3px 0 2px;color:#c9c1af;font-size:13px;line-height:1.35}#menue82 .auftrag em{font-style:normal;color:#b99a63;font-size:11.5px}#menue82 .auftrag.haupt{border-color:#c9a25d}#menue82 .auftrag.zurueck{border-color:#e8b45a;background:linear-gradient(90deg,#e8b45a22,transparent)}#menue82 .fertig{color:#8f897c;font-size:12px;padding:2px 12px}#menue82 .notiz{border-bottom:1px solid #ffffff12;padding:4px 0}#menue82 .notiz summary{cursor:pointer;color:#d8ccb2;font-size:13.5px;min-height:38px;line-height:38px}#menue82 .notiz{padding:0}#menue82 .notiz p{padding-bottom:7px}
#menue82 .info{display:flex;flex-direction:column;gap:7px;padding:0 0 0 12px;border-left:1px solid #ffffff14}
#menue82 .info h3{font:21px/1.05 'Pirata One',Georgia,serif;margin:0;color:var(--r,#efe2c4);font-weight:400}#menue82 .info p{margin:0;color:#a9a395;font-size:12px;line-height:1.4}#menue82 .leise{color:#8f897c;font-size:11.5px}
#menue82 table{border-collapse:collapse;width:100%;font-size:12.5px}#menue82 td{padding:3px 0;border-bottom:1px solid #ffffff0f}#menue82 td+td{text-align:right;font-variant-numeric:tabular-nums;white-space:nowrap}
#menue82 .plus{color:#9fc48a}#menue82 .minus{color:#d08a72}
#menue82 .taste{min-height:42px;padding:6px 14px;border:1px solid #d3a65c;border-radius:4px;background:linear-gradient(180deg,#8d6a35,#5e4522);color:#fff3d8;font-size:14px;line-height:1.15}#menue82 .taste small{display:block;font-size:11.5px;color:#ecd9b0}
#menue82 .taste:disabled{background:#1c1f22;border-color:#ffffff1f;color:#858075}#menue82 .taste:disabled small{color:#7a756a}
#menue82 .neben{min-height:36px;padding:4px 10px;border:1px solid #ffffff26;border-radius:4px;background:#ffffff08;color:#cfc7b5;font-size:12.5px}
#menue82 .zeile{display:flex;gap:7px;align-items:center}#menue82 .zeile>*{flex:1}#menue82 .unten{margin-top:auto;display:flex;flex-direction:column;gap:6px;position:sticky;bottom:0;padding-top:6px;background:linear-gradient(transparent,#121517 10px)}
#menue82 .filter{display:flex;gap:4px;margin-bottom:8px;overflow:auto hidden;scrollbar-width:none}#menue82 .filter button{flex:1 0 36px;min-height:40px;display:grid;place-items:center;border:1px solid #ffffff14;border-radius:4px;background:#ffffff06;color:#cfc7b5;font-size:12px;padding:2px 4px}
#menue82 .kacheln{display:grid;grid-template-columns:repeat(auto-fill,minmax(66px,1fr));gap:6px;align-content:start}
#menue82 .kachel{position:relative;aspect-ratio:1;display:grid;place-items:center;border:1px solid color-mix(in srgb,var(--r) 55%,#22262a);border-radius:5px;background:radial-gradient(circle at 50% 45%,color-mix(in srgb,var(--r) 20%,#1a1d20),#111416 75%);padding:0}
#menue82 .kachel .z82{width:56%;height:56%}#menue82 .kachel i{position:absolute;right:4px;bottom:2px;font:600 12px Georgia,serif;color:#ffcf8a}#menue82 .kachel em{position:absolute;left:4px;top:3px;width:8px;height:8px;border-radius:50%;background:#d3a65c}#menue82 .kachel[aria-pressed=true]{outline:2px solid #d3a65c;outline-offset:-1px}
#menue82 .kachel .hoch{position:absolute;right:4px;top:0;font:12px Georgia;color:#9fc48a}
#menue82 .stat{display:grid;grid-template-columns:26px minmax(0,1fr) auto auto auto;align-items:center;gap:8px;flex:1 0 auto;min-height:36px;border-bottom:1px solid #ffffff0f;padding:1px 0}#menue82 .stat .z82{width:24px;height:24px}#menue82 .stat small{display:block;color:#8f897c;font-size:11px}#menue82 .stat b{font:600 17px Georgia,serif;min-width:52px;text-align:right;color:#efe2c4;font-variant-numeric:tabular-nums}#menue82 .stat b u{color:#ffcf8a;text-decoration:none}
#menue82 .rund{width:44px;height:38px;padding:0;border:1px solid #ffffff2b;border-radius:4px;background:#ffffff0a;color:#efe2c4;font:19px/1 Georgia}#menue82 .rund:disabled{opacity:.25}#menue82 .stat.rat>span>span::after{content:' · empfohlen';color:#d3a65c;font-size:11px}
#menue82 .esse{display:flex;flex-direction:column;align-items:center;justify-content:center;position:relative;gap:4px}
#menue82 .esse .blatt{position:relative;width:min(100%,46vh);aspect-ratio:1;max-height:70%;display:grid;place-items:center;background:radial-gradient(circle,rgba(255,96,20,calc(.05 + var(--g)*.42)),transparent 66%)}
#menue82 .esse .blatt .z82{width:66%;height:66%;transform:rotate(32deg);filter:drop-shadow(0 0 calc(var(--g)*7px) rgba(255,90,20,.95)) drop-shadow(0 0 calc(var(--g)*20px) rgba(255,60,10,.8)) sepia(calc(var(--g)*.75)) saturate(calc(1 + var(--g)*2.4)) hue-rotate(calc(var(--g)*-14deg)) brightness(calc(1 + var(--g)*.35))}
#menue82 .esse h3{font:22px/1 'Pirata One',Georgia,serif;margin:0;color:#efe2c4;font-weight:400;text-align:center}#menue82 .esse h3 span{color:#ffb469}
#menue82 .perlen{display:flex;gap:5px;align-items:center}#menue82 .perlen i{width:9px;height:9px;transform:rotate(45deg);border:1px solid #7a6a4e;background:#0d0f11}#menue82 .perlen i.m{width:12px;height:12px}#menue82 .perlen i.an{background:linear-gradient(135deg,#ffd9a0,#e0601c);border-color:#ffb469;box-shadow:0 0 7px #ff6a2099}#menue82 .perlen i.neu{animation:perle82 1s infinite alternate}@keyframes perle82{to{border-color:#ffb469;box-shadow:0 0 6px #ff6a2066}}
#menue82 .probe{display:flex;gap:3px;width:100%}#menue82 .probe button{flex:1;min-width:0;height:32px;padding:0;border:1px solid #ffffff26;border-radius:3px;background:#ffffff08;color:#cfc7b5;font:12px Georgia}
#menue82 .funke{position:absolute;left:50%;top:42%;width:4px;height:4px;border-radius:50%;background:#ffd08a;box-shadow:0 0 6px #ff7a20;pointer-events:none;animation:funke82 .75s ease-out forwards}@keyframes funke82{to{transform:translate(var(--x),var(--y)) scale(.2);opacity:0}}
#menue82 .schlag{animation:schlag82 .32s ease-out}@keyframes schlag82{30%{transform:scale(.94);filter:brightness(2.2)}}
#menue82 .esse82{grid-template-columns:minmax(0,1fr) minmax(0,1.15fr);gap:20px}
#menue82 .esse82 .blatt{width:min(100%,56vh);max-height:none;flex:0 1 auto;min-height:0}#menue82 .esse82 .esse{overflow:hidden;justify-content:space-evenly}
#menue82 .wahl{display:flex;gap:6px;justify-content:center;width:100%}#menue82 .wahl button{position:relative;flex:0 1 46px;min-width:34px;height:44px;padding:0;display:grid;place-items:center;border:1px solid transparent;border-radius:4px;background:none;opacity:.55}#menue82 .wahl button[aria-pressed=true]{opacity:1;border-color:#d3a65c88;background:#c49a5518}#menue82 .wahl .z82{width:26px;height:26px}#menue82 .wahl i{position:absolute;right:3px;bottom:1px;font:600 11px Georgia,serif;color:#ffcf8a}
#menue82 .gross{border:0;padding:0 4px 0 0;gap:clamp(5px,1.8vh,12px)}#menue82 .gross h3{font-size:clamp(22px,7.4vh,32px);color:#efe2c4;margin-top:clamp(2px,3vh,18px)}
#menue82 .sprung{display:flex;align-items:baseline;gap:14px;font:clamp(30px,11.500vh,50px)/1 'Pirata One',Georgia,serif;color:#a39b8a}#menue82 .sprung b{font-weight:400}#menue82 .sprung .neu{color:#ffb469;text-shadow:0 0 18px #ff6a2055}#menue82 .sprung span{font:22px Georgia,serif;color:#6f6a5f}
#menue82 .preis{display:flex;gap:26px}#menue82 .preis>div{display:flex;align-items:center;gap:7px;color:#efe2c4}#menue82 .preis .z82{width:26px;height:26px}#menue82 .preis b{font:600 21px Georgia,serif;font-variant-numeric:tabular-nums}#menue82 .preis small{color:#8f897c;font-size:12px}#menue82 .preis .fehlt b{color:#d08a72}
#menue82 .gross .schluss{font-size:14px;color:#a9a395}#menue82 .gross .taste{min-height:52px;font-size:18px;flex:none}
#menue82 .mehr{flex:none}#menue82 .mehr summary{cursor:pointer;color:#a9a395;font-size:13px;min-height:34px;line-height:34px}#menue82 .mehr>div{display:flex;flex-direction:column;gap:6px;padding-bottom:8px}#menue82 .perlen i.zu{opacity:.3}
#menue82 .mehr summary{min-height:38px;line-height:38px}#menue82 .probe button{height:38px}
#rpg.m82 .reiseGebiet82{font:400 17px/1 'Pirata One',Georgia,serif;color:#c9a25d;margin:10px 0 6px}#rpg.m82 .reiseGebiet82:first-child{margin-top:0}#rpg.m82 .reise82{display:grid;grid-template-columns:repeat(2,minmax(0,1fr));gap:7px;padding-right:8px}
#rpg.m82 .reise82 button{display:flex;align-items:center;justify-content:space-between;gap:8px;min-height:46px;margin:0;padding:4px 12px;text-align:left;font:15px/1.15 Georgia,serif;color:#efe2c4;border:1px solid #ffffff24;border-left:3px solid #6b5535;border-radius:4px;background:linear-gradient(100deg,#ffffff10,#ffffff05)}#rpg.m82 .reise82 button:active{border-color:#d3a65c;background:#c49a5538}#rpg.m82 .reise82 button:disabled{color:#8f897c;border-left-color:#d3a65c;opacity:1}#rpg.m82 .reise82 small{font:11.5px Georgia,serif;color:#a39a88;white-space:nowrap}#rpg.m82 .reiseFrage82{font:15px/1.4 Georgia,serif;color:#d9d3c5;margin:4px 0 12px;max-width:60ch}#rpg.m82 #rpgList{max-height:none;padding-bottom:10px;margin:0}
#menue82 .kost{display:flex;justify-content:space-between;align-items:center;gap:8px}#menue82 .kost .chip82.fehlt{color:#d08a72}
@media(max-height:350px){#menue82 .stat{min-height:39px}#menue82 .rund{height:36px}#rpg.m82 #rpgNav5422{gap:1px}#menue82 .stat small{line-height:1.05}#menue82 .taste{min-height:36px}#kopf82{min-height:28px;margin-bottom:5px}}
@media(max-height:330px){#rpg.m82 #rpgNav5422{gap:0}#rpg.m82 #rpgNav5422 button{min-height:33px}}
@media(max-width:700px){#menue82 .ausr{grid-template-columns:minmax(0,1fr) minmax(0,1fr) minmax(180px,1.4fr)}#menue82 .held{display:none}}
`;

export function menue({$,Q}){
 const stil=document.createElement('style');stil.textContent=CSS;document.head.append(stil);
 const R=$('rpg');R.classList.add('m82');
 const kopf=document.createElement('div');kopf.id='kopf82';$('rpgNav5422').after(kopf);const M=document.createElement('div');M.id='menue82';M.hidden=true;$('rpgContent5422').before(M);
 // Reiter: feste Reihenfolge, kurze Namen, Zeichen davor
 const REITER=[['closeRpg','Zurück','zurueck'],['invRpg','Ausrüstung','Rüstung'],['pack665','Tasche','tasche'],['levelRpg','Attribute','mensch'],['forgeRpg','Schmiede','amboss'],['shopRpg','Händler','waage'],['restRpg','Rasten','rast'],['travel694','Reisen','weg'],['seal79','Siegel','siegel'],['questRpg','Journal','buch']];
 for(const [id,name,z] of REITER){const b=$(id);if(!b)continue;b.innerHTML=bild(z)+'<span>'+name+'</span>';$('rpgNav5422').append(b);}
 R.append($('closeRpg'));
 const el=(tag,cls,html)=>{const e=document.createElement(tag);if(cls)e.className=cls;if(html!==undefined)e.innerHTML=html;return e;};
 const text=t=>String(t).replace(/[&<>"]/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[c]));
 const de=(v,n=0)=>Number(v).toLocaleString('de-DE',{minimumFractionDigits:n,maximumFractionDigits:n});
 const slotName=s=>s==='Rüstung'?'Brustpanzer':s;
 const farbe=i=>i?Q.farben[i.tier]||'#bbb':'#4a4539';
 let wahlSlot='Waffe',wahlDing=null,filter='',esseDing=null,plan=null,tab='';

 function kopfZeile(titel,neben=''){const s=Q.s();kopf.innerHTML=`<h2>${titel}</h2><div class="rest82">${neben}</div><div class="chip82">Stufe ${s.level}</div><div class="chip82" aria-label="Asche">${bild('asche')}${de(s.ash)}</div><div class="chip82" aria-label="Schmiedesplitter">${bild('splitter')}${de(s.materials)}</div>`;}
 const WERTE=[['Leben','leben',0,''],['Schaden je Treffer','schaden',0,''],['Schutz','schutz',0,' %'],['Angriffstempo','tempo',2,'']];
 // Tabelle der Werte, mit Vergleich, wenn b gegeben ist
 function tabelle(a,b=null,nur=null){return '<table>'+WERTE.filter(w=>!nur||nur.includes(w[1])).map(([n,k,s,e])=>{const x=+a[k].toFixed(s),y=b?+b[k].toFixed(s):x,d=y-x;return `<tr><td>${n}</td><td>${de(x,s)}${e}${b&&d?` → <span class="${d>0?'plus':'minus'}">${de(y,s)}${e}</span>`:''}</td></tr>`;}).join('')+'</table>';}
 const eigen=i=>{const t=[];if(i.lifeBonus)t.push('Leben +'+de(i.lifeBonus*100)+' %');if(i.healBonus)t.push('Heilung +'+de(i.healBonus*100)+' %');const g=NACHGLUT(i.up||0);if(i.slot==='Waffe'&&g)t.push('Nachglut '+de(g*100)+' %');const r=Q.relic(i);if(r&&i.slot==='Waffe'){t.push(r.time>1.1?'langsam':r.time<.9?'schnell':'ausgewogen');if(r.reach>1.1)t.push('große Reichweite');if(r.reach<.9)t.push('kurze Reichweite');}return t;};
 const bester=(i)=>{const s=Q.s(),c=Q.gear(i.slot);return !c||Q.wert(i)>Q.wert(c)*1.001;};

 function einzelheiten(i,slot,ziel){
  const s=Q.s(),jetzt=Q.gear(slot);ziel.style.setProperty('--r',farbe(i));
  if(!i){ziel.innerHTML=`<span class="leise">${slotName(slot)}</span><h3>Nicht belegt</h3><p>Fundstücke für diesen Platz liegen in der Tasche oder bei gefallenen Gegnern.</p>`;return;}
  const an=jetzt?.id===i.id,q=Q.werte({anlegen:[slot,i.id]}),j=Q.werte();
  ziel.innerHTML=`<span class="leise">${Q.stufen[i.tier]} · ${slotName(slot)}${an?' · angelegt':''}</span><h3>${text(i.name)}${i.up?' +'+i.up:''}</h3>${eigen(i).length?'<p>'+eigen(i).join(' · ')+'</p>':''}${an?tabelle(j):tabelle(j,q)}`;
  const u=el('div','unten'),t=el('button',an?'neben':'taste',an?'Ablegen':'Ausrüsten');t.onclick=()=>{Q.anlegen(slot,an?null:i.id);zeige(tab);};u.append(t);
  const z=el('div','zeile');if(Q.schmiedbar(i)&&an&&Q.schmiedeOffen()){const b=el('button','neben','Schmieden');b.onclick=()=>{esseDing=i.id;Q.tab('forge');};z.append(b);}
  if(Q.zerlegbar(i)&&!an){const n=Q.zerlegWert(i),b=el('button','neben','Zerlegen · +'+n+' Splitter');b.onclick=()=>{if(b.dataset.sicher){Q.zerlegen(i);wahlDing=null;zeige(tab);}else{b.dataset.sicher='1';b.textContent='Wirklich zerlegen?';}};z.append(b);}
  if(z.children.length)u.append(z);ziel.append(u);
 }

 function ausruestung(){
  const s=Q.s();kopfZeile('Ausrüstung',s.autoEquip?'Bestes wird von selbst angelegt':'Du wählst selbst');
  const t=el('div','teile ausr'),links=el('div','reihe'),held=el('div','held'),rechts=el('div','reihe'),info=el('div','info');t.append(links,held,rechts,info);
  Q.slots.forEach((slot,k)=>{const i=Q.gear(slot),b=el('button','fach'+(i?'':' leer'),bild(zeichen(slot,i,s.sel))+`<span><small>${slotName(slot)}</small><b>${i?text(i.name)+(i.up?' +'+i.up:''):'Leer'}</b></span>`);b.style.setProperty('--r',farbe(i));b.setAttribute('aria-pressed',String(wahlSlot===slot));b.onclick=()=>{wahlSlot=slot;ausruestung();};(k<4?links:rechts).append(b);});
  const h=Q.heldBild?.(Math.round(innerHeight*.42),Math.round(innerHeight*.72));if(h)held.append(h);held.append(el('b','',Q.name()));
  const auto=el('button','neben',s.autoEquip?'Automatisch · an':'Automatisch · aus');auto.onclick=()=>{Q.auto();ausruestung();};held.append(auto);
  const kopfteil=el('div','info');kopfteil.style.cssText='border:0;padding:0;flex:1 1 auto';einzelheiten(Q.gear(wahlSlot),wahlSlot,kopfteil);info.append(kopfteil);
  const andere=s.bag.filter(i=>i.slot===wahlSlot&&i.id!==Q.gear(wahlSlot)?.id).length;if(andere){const b=el('button','neben','Wechseln · '+andere+' in der Tasche');b.onclick=()=>{filter=wahlSlot;wahlDing=null;Q.tab('pack');};(kopfteil.querySelector('.unten')||kopfteil).append(b);}
  M.replaceChildren(t);
 }

 function tasche(){
  const s=Q.s();kopfZeile('Tasche',s.bag.length+(s.bag.length===1?' Fundstück':' Fundstücke'));
  const t=el('div','teile zwei'),links=el('div'),info=el('div','info');t.append(links,info);const f=el('div','filter');
  for(const slot of ['',...Q.slots]){const b=el('button','',slot?bild(zeichen(slot,null,s.sel)):'Alle');b.title=slot||'Alle';b.setAttribute('aria-label',slotName(slot)||'Alle');b.setAttribute('aria-pressed',String(filter===slot));b.onclick=()=>{filter=slot;wahlDing=null;tasche();};f.append(b);}
  links.append(f);const k=el('div','kacheln'),dinge=s.bag.filter(i=>!filter||i.slot===filter).slice().sort((a,b)=>(Q.gear(b.slot)?.id===b.id)-(Q.gear(a.slot)?.id===a.id)||b.tier-a.tier||Q.wert(b)-Q.wert(a));
  if(!dinge.some(i=>i.id===wahlDing))wahlDing=dinge[0]?.id;
  for(const i of dinge){const an=Q.gear(i.slot)?.id===i.id,b=el('button','kachel',bild(zeichen(i.slot,i,s.sel))+(i.up?`<i>+${i.up}</i>`:'')+(an?'<em></em>':bester(i)?'<span class="hoch">▲</span>':''));b.style.setProperty('--r',farbe(i));b.setAttribute('aria-label',i.name);b.setAttribute('aria-pressed',String(i.id===wahlDing));b.onclick=()=>{wahlDing=i.id;const r=links.scrollTop;tasche();M.querySelector('.zwei>div').scrollTop=r;};k.append(b);}
  links.append(k);if(!dinge.length)k.append(el('p','leise','Hier liegt noch nichts.'));
  const i=dinge.find(i=>i.id===wahlDing);if(i)einzelheiten(i,i.slot,info);else info.append(el('p','','Gegner lassen Ausrüstung und Schmiedesplitter fallen. Was du nicht brauchst, zerlegst du hier zu Splittern.'));
  M.replaceChildren(t);
 }

 function attribute(){
  const s=Q.s(),n0=s.attrs;if(!plan||plan.level!==s.level||plan.ash!==s.ash)plan={level:s.level,ash:s.ash,mehr:n0.map(()=>0)};
  const anzahl=plan.mehr.reduce((a,b)=>a+b,0),preis=k=>{let p=0;for(let i=0;i<k;i++)p+=Q.stufenPreis(s.level+i);return p;},jetzt=preis(anzahl),naechste=preis(anzahl+1),next=n0.map((v,i)=>v+plan.mehr[i]);
  kopfZeile('Attribute',s.atFire?'Nächste Stufe '+de(Q.stufenPreis(s.level))+' Asche':'Aufwerten am Aschenfeuer');
  const t=el('div','teile zwei'),l=el('div','reihe'),info=el('div','info');l.style.gap='0';t.append(l,info);const rat=Q.empfehlung(next);
  Q.attribute.forEach((name,i)=>{if(!Q.wirkung(i))return;const z=el('div','stat'+(s.atFire&&rat===i?' rat':''),bild(STAT[i])+`<span><span>${name}</span><small>${Q.wirkung(i)}</small></span><b>${n0[i]}${plan.mehr[i]?' <u>→ '+next[i]+'</u>':''}</b>`);
   if(s.atFire){const m=el('button','rund','−'),p=el('button','rund','+');m.disabled=!plan.mehr[i];p.disabled=naechste>s.ash;m.setAttribute('aria-label',name+' weniger');p.setAttribute('aria-label',name+' mehr');m.onclick=()=>{plan.mehr[i]--;attribute();};p.onclick=()=>{plan.mehr[i]++;attribute();};z.append(m,p);}l.append(z);});
  info.innerHTML=`<span class="leise">${Q.name()} · Stufe ${s.level}${anzahl?' → '+(s.level+anzahl):''}</span>${tabelle(Q.werte(),Q.werte({attrs:next}))}`;
  const u=el('div','unten');
  if(s.atFire){const a=el('button','neben','Automatisch verteilen');a.disabled=Q.stufenPreis(s.level)>s.ash;a.onclick=()=>{const m=n0.slice();let k=0;while(preis(k+1)<=s.ash&&k<200){m[Q.empfehlung(m)]++;k++;}plan.mehr=m.map((v,i)=>v-n0[i]);attribute();};
   const b=el('button','taste',anzahl?`${anzahl===1?'Eine Stufe':anzahl+' Stufen'} aufsteigen<small>${de(jetzt)} von ${de(s.ash)} Asche</small>`:naechste>s.ash?`Es fehlen ${de(naechste-s.ash)} Asche`:'Punkte mit + verteilen');b.disabled=!anzahl;b.id='apply770';b.onclick=()=>{const m=plan;plan=null;if(Q.steigern(next,anzahl,jetzt))Q.klang('stufe');attribute();};u.append(a,b);}
  else u.append(el('p','','Deine Asche wird an jedem Aschenfeuer zu Stufen. Fällst du, bleibt sie dort liegen, wo du gestorben bist.'));
  info.append(u);M.replaceChildren(t);
 }

 let offen=false;
 function schmiede(feier=false){
  const s=Q.s(),beim=Q.beimSchmied();kopfZeile(beim?'Die Esse des Schmieds':'Schmiede',beim?'Ein Fünftel weniger Asche':s.dev?'Testmodus · Stufen frei wählbar':'');
  if(!Q.schmiedeOffen()){M.replaceChildren(el('p','leise','Geschmiedet wird am Aschenfeuer.'));return;}
  const dinge=Q.slots.map(x=>Q.gear(x)).filter(i=>i&&Q.schmiedbar(i));if(!dinge.length){M.replaceChildren(el('p','leise','Lege zuerst eine Waffe oder Rüstung an.'));return;}
  if(!dinge.some(i=>i.id===esseDing))esseDing=dinge[0].id;const i=dinge.find(i=>i.id===esseDing),u=i.up||0,k=kosten(i,beim),hier=Q.grenze(),amEnde=u>=hier&&u<HOECHSTE,kalt=!amEnde&&u>=FEUERGRENZE&&!Q.volleGlut();
  // Groß: Waffe, Stufe, Kosten, eine Taste. Alles andere steckt unter „Alle Werte“ und bleibt so, wie man es zuletzt ließ.
  const t=el('div','teile esse82'),links=el('div','esse'),info=el('div','info gross');t.append(links,info);
  const glut=i.slot==='Waffe'?(u>=10?1:u>=6?.42+.07*(u-6):u>=3?.16+.05*(u-3):0):u*.03;
  links.innerHTML=`<div class="blatt${feier?' schlag':''}" style="--g:${glut.toFixed(2)}">${bild(zeichen(i.slot,i,s.sel))}</div>`;
  if(feier)for(let n=0;n<26;n++){const f=el('i','funke'),a=Math.random()*6.28,r=50+Math.random()*110;f.style.setProperty('--x',Math.cos(a)*r+'px');f.style.setProperty('--y',Math.sin(a)*r-30+'px');f.style.animationDelay=Math.random()*.12+'s';links.append(f);}
  const wahl=el('div','wahl');for(const d of dinge){const b=el('button','',bild(zeichen(d.slot,d,s.sel))+`<i>+${d.up||0}</i>`);b.setAttribute('aria-label',d.name+' +'+(d.up||0));b.setAttribute('aria-pressed',String(d.id===i.id));b.onclick=()=>{esseDing=d.id;schmiede();};wahl.append(b);}links.append(wahl);
  const nur=i.slot==='Waffe'||i.slot==='Talisman'?['schaden']:['leben','schutz'],stab=s.sel===4,ziel=u<3?3:u<6?6:10;
  const lohn=u>=HOECHSTE?'':i.slot==='Waffe'?{3:'+3 · Erste Glut: '+(stab?'Die Adern im Stab beginnen':'Die Klinge beginnt')+' zu glimmen, Treffer brennen mit 8 % nach.',6:'+6 · '+(stab?'Brennende Adern':'Brennende Schneide')+': Funken lösen sich, 18 % Nachglut.',10:'+10 · Letzte Glut: '+(stab?'Der Stab':'Der Stahl')+' steht in Weißglut, 30 % Nachglut und der größte Sprung im Schaden.'}[ziel]:i.slot==='Talisman'?'Jede Stufe hebt deinen Schaden ein wenig.':'Jede Stufe bringt Schutz und Leben, die letzte am meisten.';
  info.append(el('h3','',text(i.name)),el('div','sprung',`<b>+${u}</b>${k&&!amEnde&&!kalt?`<span>→</span><b class="neu">+${u+1}</b>`:''}`));
  if(k&&!amEnde&&!kalt)info.append(el('div','preis',`<div class="${s.materials<k.splitter?'fehlt':''}">${bild('splitter')}<b>${k.splitter}</b><small>von ${de(s.materials)}</small></div><div class="${s.ash<k.asche?'fehlt':''}">${bild('asche')}<b>${de(k.asche)}</b><small>von ${de(s.ash)}</small></div>`));
  else info.append(el('p','schluss',!k?'Mehr nimmt der Stahl nicht an.':amEnde?'Weiter geht es erst im nächsten Gebiet.':'Über +6 hinaus schmiedet nur die Glut in den Gewölben.'));
  const b=el('button','taste',!k?'Vollendet':amEnde?'Grenze dieses Gebiets erreicht':kalt?'Dieses Feuer ist nicht heiß genug':s.materials<k.splitter?'Es fehlen Splitter':s.ash<k.asche?'Es fehlt Asche':'Schmieden');b.id='schmieden82';b.disabled=!k||amEnde||kalt||s.materials<k.splitter||s.ash<k.asche;
  b.onclick=()=>{if(Q.schmieden(i,k)){Q.klang((i.up||0)>=10?'gross':'schmieden');schmiede(true);}};info.append(b);
  const mehr=el('details','mehr',`<summary>Alle Werte</summary>`);mehr.open=offen;mehr.ontoggle=()=>{offen=mehr.open;};
  mehr.append(el('div','',`<div class="leise">${stufenName(u)} · Grenze hier +${hier}</div><div class="perlen">${Array.from({length:HOECHSTE},(_,n)=>`<i class="${n<u?'an':n===u&&!amEnde?'neu':''}${[2,5,9].includes(n)?' m':''}${n>=hier?' zu':''}"></i>`).join('')}</div>${tabelle(Q.werte(),k&&!amEnde&&!kalt?Q.werte({stufe:[i.id,u+1]}):null,k?nur:null)}${i.slot==='Waffe'&&NACHGLUT(u)?'<p>Nachglut: Jeder Treffer brennt kurz darauf mit '+de(NACHGLUT(u)*100)+' % seiner Kraft nach.</p>':''}<p>${lohn}</p>`));
  if(s.dev){const p=el('div','probe');for(let n=0;n<=HOECHSTE;n++){const b=el('button','',String(n));b.setAttribute('aria-pressed',String(n===u));b.onclick=()=>{Q.setzeStufe(i,n);schmiede();};p.append(b);}mehr.append(p);}
  info.append(mehr);M.replaceChildren(t);
 }

 function haendler(){
  const s=Q.s();kopfZeile('Händler','Die Aschewanderer nehmen nur, was brennt');const t=el('div','reihe');
  for(const w of Q.waren()){const b=el('button','fach',bild(w.bild)+`<span style="flex:1"><b>${w.name}</b><small>${w.text}</small></span><div class="chip82${w.preis>s.ash?' fehlt':''}">${bild('asche')}${de(w.preis)}</div>`);b.style.flex='0 0 56px';b.disabled=w.preis>s.ash||w.zu;if(w.zu)b.style.opacity='.45';b.onclick=()=>{if(w.kauf())Q.klang('kauf');haendler();};t.append(b);}
  M.replaceChildren(t);
 }

 function journal(){
  const J=Q.journal();kopfZeile('Journal',J.offen?J.offen+(J.offen===1?' offener Auftrag':' offene Aufträge'):'Keine offenen Aufträge');
  const t=el('div','teile zwei'),l=el('div','reihe'),r=el('div','info');l.style.gap='8px';
  const karte=(art,titel,sub,satz,lohn)=>l.append(el('div','auftrag '+art,`<b>${text(titel)}</b>${sub?`<small>${text(sub)}</small>`:''}${satz?`<p>${text(satz)}</p>`:''}${lohn?`<em>Lohn · ${text(lohn)}</em>`:''}`));
  karte('haupt','Der Weg','',J.weg);for(const a of J.auftraege.filter(a=>a.stand<3))karte(a.stand===2?'zurueck':'',a.name,a.wer,a.text,a.lohn);
  const fertig=J.auftraege.filter(a=>a.stand===3);if(fertig.length)l.append(el('div','fertig','Abgeschlossen: '+fertig.map(a=>text(a.name)).join(' · ')));
  r.append(el('span','leise','Notizen und Funde'));for(const [h,b] of J.notizen){const d=el('details','notiz',`<summary>${text(h)}</summary><p>${text(b)}</p>`);r.append(d);}
  t.append(l,r);M.replaceChildren(t);
 }

 const SEITEN={quest:journal,bag:ausruestung,pack:tasche,level:attribute,forge:schmiede,shop:haendler};
 function zeige(t){tab=t;const f=SEITEN[t];M.hidden=!f;R.dataset.neu=f?'1':'0';if(f){if(t!=='level')plan=null;f();return true;}
  kopfZeile({travel:'Reisen'}[t]||'',t==='travel'?Q.reiseHinweis?.()||'':'');return false;}
 return {zeige,kopfZeile,bild,filtere:s=>{filter=s;}};
}
