// Klang ab V. 0.9.24: von Jeremy auf der Hörseite gewählte Musik, Effekte und Atmosphäre.
// Alle Dateien liegen angeglichen in assets/klang. Hier stehen Lautstärke, Ort im Raum und Zeitpunkt.
// ?klang=alt schaltet auf die früheren Klänge zurück.
const ORDNER='./assets/klang/';
// laut: Lautstärke im Spiel; akzent: Sekunde der lautesten Stelle (für den genauen Einsatz); pause: kürzester Abstand
const reihe=(n,z,o)=>Object.fromEntries([...Array(z)].map((_,i)=>[n+'_'+(i+1),o]));
export const EFFEKTE={
 knopf:{laut:.20,akzent:0,pause:.05},menue:{laut:.29,akzent:.15,pause:.25},
 schritt1:{laut:.155},schritt2:{laut:.155},schritt3:{laut:.155},schritt4:{laut:.155},
 ...reihe('hieb',4,{laut:.37,akzent:.12}),...reihe('treffer',4,{laut:.52,akzent:.02,pause:.09}),
 zorn_an:{laut:.40,akzent:.95},zorn:{laut:.60,akzent:.02},
 bruch:{laut:.52,akzent:1.04},splitter_heim:{laut:.40,akzent:.52},...reihe('splitter_wurf',2,{laut:.44,akzent:.36}),...reihe('splitter_treffer',3,{laut:.50,akzent:.01}),...reihe('splitter_ruf',2,{laut:.42,akzent:.24}),
 ...reihe('splitter_schutz',3,{laut:.52,akzent:.01}),...reihe('splitter_form',2,{laut:.30,akzent:.05}),splitter_an:{laut:.42,akzent:.95},splitter_zorn:{laut:.60,akzent:.02},
 ...reihe('glutklinge',3,{laut:.40}),...reihe('glutschnitt',3,{laut:.46,pause:.06}),...reihe('splitter_dornen',2,{laut:.54}),
 fund_gross:{laut:.55,akzent:.01},fund_klein:{laut:.30,akzent:.01,pause:.12},truhe:{laut:.45,akzent:.86},fragment:{laut:.30,pause:1.2},
 ...reihe('angriff_s',3,{laut:.31,akzent:.65}),...reihe('treffer_s',4,{laut:.34,akzent:.08,pause:.06}),
 blutschritt:{laut:.34,akzent:.02},rolle:{laut:.30,akzent:.10},...reihe('weichen_g',3,{laut:.36}),...reihe('weichen_s',3,{laut:.36}),...reihe('weichen_v',3,{laut:.34}),
 heilen:{laut:.28},wandel_g:{laut:.36,akzent:.25},wandel_s:{laut:.55,akzent:2.3},
 // Schmied (V. 0.9.49): drei verschiedene Schläge mit Nachklang, dazu Zischen auf heißem Eisen
 amboss1:{laut:.46},amboss2:{laut:.46},amboss3:{laut:.46},zischen:{laut:.34,pause:2},
 ruf:{laut:.30,pause:.35},garran:{laut:.50,akzent:.45},ilar:{laut:.50,akzent:2.65},
 ...reihe('schatten_hieb',4,{laut:.27}),schatten_sprung:{laut:.30},schatten_sichel:{laut:.31},...reihe('schatten_treffer',4,{laut:.33,pause:.05}),...reihe('schatten_krit',3,{laut:.40,pause:.08}),schatten_weg:{laut:.30},schatten_schritt:{laut:.34},schatten_tarnung:{laut:.36},schatten_auf:{laut:.28},schatten_stoss:{laut:.48,akzent:.20},schatten_wunde:{laut:.36},wandel_v:{laut:.62,akzent:1.28},...reihe('nacht_sichel',3,{laut:.40,akzent:.095}),...reihe('nacht_rippen',3,{laut:.50}),...reihe('nacht_riss',3,{laut:.42,pause:.1}),
 // Jäger (V. 0.9.53): neu aus Aufnahmen von Bogen, Köcher, Axt, Lederstiefeln und Einschlägen. Jeder Klang hat mehrere Fassungen
 ...reihe('pfeil_griff',3,{laut:.30}),pfeil_spannen:{laut:.42,akzent:.38},...reihe('pfeil_schuss',3,{laut:.62}),...reihe('pfeil_salve',2,{laut:.68}),...reihe('pfeil_treffer',3,{laut:.40,pause:.05}),...reihe('pfeil_boden',3,{laut:.24,pause:.06}),pfeil_himmel:{laut:.34},...reihe('pfeil_regen',2,{laut:.38,pause:.3}),
 ...reihe('beil_schwung',3,{laut:.42,akzent:.155}),...reihe('beil_treffer',3,{laut:.46,pause:.06}),...reihe('beil_schwer',2,{laut:.56,pause:.08}),beil_ziehen:{laut:.30},bogen_weg:{laut:.32},...reihe('rutschen',3,{laut:.36}),...reihe('stiefel',5,{laut:.26}),...reihe('stiefelgras',4,{laut:.24}),
 // Glutschütze (V. 0.9.53): Büchse, Explosionen und Flamme aus freien Aufnahmen (CC0), eigene Mischung
 glut_schuss1:{laut:.50},glut_schuss2:{laut:.50},glut_schrot:{laut:.62},glut_laden:{laut:.30},glut_ansaugen:{laut:.34},glut_knall:{laut:.46,pause:.045},glut_treffer:{laut:.46,pause:.06},glut_flamme:{laut:.46},glut_kolben:{laut:.46},glut_deckel:{laut:.38},glut_kaefer:{laut:.34,pause:.4},wandel_j:{laut:.62,akzent:1.45},
 // Wildhüter (V. 0.9.60): Beil, Knochenholz, Wolf, Bär und Hirsch aus Aufnahmen von Wölfen, Tieren, Holz, Stein und Leder (CC0), eigene Mischung
 ...reihe('wild_schwung',3,{laut:.36,akzent:.15}),...reihe('wild_treffer',3,{laut:.36,pause:.05}),...reihe('wild_schwer',2,{laut:.42,pause:.1}),...reihe('wild_satz',3,{laut:.36}),...reihe('holz_wurf',2,{laut:.42,akzent:.13}),...reihe('holz_flug',3,{laut:.17,pause:.08}),...reihe('holz_treffer',3,{laut:.38,pause:.05}),...reihe('holz_fang',2,{laut:.40}),...reihe('holz_ruf',2,{laut:.36}),holz_wand:{laut:.38},...reihe('wolf_ruf',2,{laut:.30}),...reihe('wolf_biss',2,{laut:.34}),...reihe('wolf_treffer',2,{laut:.38}),...reihe('baer_ruf',2,{laut:.42}),...reihe('baer_schlag',2,{laut:.52,pause:.1}),...reihe('hirsch_ruf',2,{laut:.34}),...reihe('hirsch_stoss',2,{laut:.42,pause:.08}),geist_ein:{laut:.48},geist_grollen:{laut:.46},...reihe('geist_bruch',2,{laut:.56}),geist_aus:{laut:.28},wandel_w:{laut:.66,akzent:1.47},
 ...reihe('lanze_schwung',3,{laut:.40,akzent:.13}),...reihe('lanze_spitze',3,{laut:.40,pause:.05}),...reihe('lanze_schaft',2,{laut:.42,pause:.05}),...reihe('lanze_satz',2,{laut:.40,akzent:.22}),...reihe('lanze_boden',2,{laut:.50,pause:.08}),...reihe('lanze_fluegel',3,{laut:.36,pause:.08}),...reihe('lanze_sturz',2,{laut:.36}),lanze_himmel:{laut:.46},lanze_himmel_ein:{laut:.64},wandel_l:{laut:.84,akzent:1.45},
 // Blutflut (V. 0.9.66): Wellen, Blutarme und Springflut aus Aufnahmen von Wasser, Schleim, Stein und Feuer (CC0), eigene Mischung
 ...reihe('flut_welle',3,{laut:.40,akzent:.23}),...reihe('flut_treffer',3,{laut:.38,pause:.05}),...reihe('flut_stoss',2,{laut:.46,akzent:.41}),...reihe('flut_arme',2,{laut:.42}),...reihe('flut_schlag',2,{laut:.48,pause:.08}),...reihe('flut_saeule',2,{laut:.40,pause:.05}),...reihe('flut_tauch',2,{laut:.42}),flut_spring:{laut:.56},wandel_f:{laut:.80,akzent:1.51},
 // Seelenernte (V. 0.9.67): Schwünge, Stahl, Holz und Erde aus Aufnahmen (CC0), die Stimmen der Seelen sind gerechnet
 ...reihe('ernte_schwung',3,{laut:.36,akzent:.23}),...reihe('ernte_treffer',3,{laut:.36,pause:.05}),...reihe('ernte_schnitt',2,{laut:.42,akzent:.38}),...reihe('ernte_boden',2,{laut:.44,pause:.08}),...reihe('ernte_riss',2,{laut:.40}),...reihe('ernte_schatten',2,{laut:.44}),ernte_stufe:{laut:.24},ernte_voll:{laut:.34},ernte_hebt:{laut:.40},ernte_vernichtung:{laut:.58},wandel_e:{laut:.80,akzent:1.36},
 // Rotvesper (V. 0.9.58): zähes Blut und Klauen aus Aufnahmen von Wasser, Schleim, Klingen, Fleisch und Stein (CC0), eigene Mischung
 ...reihe('blut_puls',3,{laut:.44,akzent:.14}),...reihe('blut_lanze',2,{laut:.60,akzent:.67}),...reihe('blut_ruf',2,{laut:.46}),...reihe('blut_kugel',2,{laut:.34}),...reihe('klauen_hieb',4,{laut:.46}),...reihe('klauen_treffer',4,{laut:.46,pause:.06}),...reihe('klauen_boden',2,{laut:.50}),...reihe('klauen_wachs',3,{laut:.42}),wandel_r:{laut:.62,akzent:1.45},
 // Aschefelder (V. 0.9.50): aufgenommener Donner, nah und fern
 donner1:{laut:.62},donner2:{laut:.62},donner3:{laut:.62},donner4:{laut:.60},donner5:{laut:.60},donner6:{laut:.60},
 tod:{laut:.38},beute:{laut:.21,pause:.15},tuer:{laut:.40,akzent:4.35},feuer_an:{laut:.39,akzent:.95},kraehe:{laut:.10,pause:6}
};
// lang: Länge der nahtlosen Schleife; die Datei trägt vorn und hinten je .5 s Wiederholung
export const SCHLEIFEN={wasser:{lang:24,laut:.62},feuer:{lang:22,laut:.55},falter:{lang:19,laut:.42},wind:{lang:29,laut:.42},gewoelbe:{lang:40,laut:.50},waldwind:{lang:29,laut:.55},regen:{lang:26,laut:.60},feldwind:{lang:24,laut:.46}};
// Musik liegt in Stücken von rund 20 s, damit nie mehr als zwei davon entpackt im Speicher stehen
export const MUSIK={titel:{n:20,lang:20.283537,laut:.76},gebiet1:{n:7,lang:19.330091,laut:.46},gebiet2:{n:18,lang:19.968413,laut:.46},garran:{n:9,lang:19.444444,laut:.74},ilar:{n:8,lang:19.374989,laut:.74},wald:{n:7,lang:20,laut:.52},jagd:{n:6,lang:20,laut:.74},ysolde:{n:6,lang:18,laut:.74},ysolde3:{n:6,lang:20.571432,laut:.72}},BOSSMUSIK=['garran','ilar','jagd','ysolde','ysolde3'];

// Sekunden, in denen die Aufnahme zwischen zwei Liedern fast verstummt: Sie werden übersprungen, damit die Musik nie abreißt.
// Stück: [[von, bis]] · 'ganz' lässt das ganze Stück aus
const STILLE={gebiet1:{4:[[10.6,13.9]]},gebiet2:{11:'ganz'},titel:{10:[[0,6.5]]}};
const folge=(id,i)=>{const n=MUSIK[id].n;do i=(i+1)%n;while(STILLE[id]?.[i]==='ganz');return i;};

// Reihen: „pfeil_schuss“ steht für pfeil_schuss_1 bis _3
const REIHEN={};for(const n in EFFEKTE){const m=/^(.+)_\d$/.exec(n);if(m)(REIHEN[m[1]]??=[]).push(n);}
export function klangwerk({audio,effekte,umgebung,ausgang,held}){
 const puffer=new Map(),wartet=[],stimmen=new Set(),zuletzt={},wieder={};let holt=0;
 const klemme=(v,a,b)=>Math.max(a,Math.min(b,v)),version=new URL(import.meta.url).search;
 // Hängt die Leitung, wird nach zwölf Sekunden abgebrochen und neu versucht. Sonst wartet die Musik für immer.
 async function datei(n){
  const ab=new AbortController(),uhr=setTimeout(()=>ab.abort(),12000);
  try{const r=await fetch(ORDNER+n+'.mp3'+version,{signal:ab.signal});if(!r.ok)throw Error('Klang '+n+' '+r.status);return await audio().decodeAudioData(await r.arrayBuffer());}finally{clearTimeout(uhr);}
 }

 // Wasser und Falter gibt es nur im zweiten Gebiet, entpackt sind das rund 17 MB.
 const NUR_OST=['wasser','falter'],SCHATTEN=Object.keys(EFFEKTE).filter(n=>/^schatten_|^nacht_|^wandel_v$|^weichen_v/.test(n)),JAGD=Object.keys(EFFEKTE).filter(n=>/^pfeil_|^beil_|^bogen_|^stiefel|^rutschen/.test(n)),GLUT=Object.keys(EFFEKTE).filter(n=>/^glut_|^wandel_j$|^rutschen/.test(n)),SPLITTER=Object.keys(EFFEKTE).filter(n=>/^splitter_|^bruch$|^glutklinge|^glutschnitt|^rutschen/.test(n)),VESPER=Object.keys(EFFEKTE).filter(n=>/^blut_(puls|lanze|ruf|kugel)|^klauen_|^wandel_r$/.test(n)),WILD=Object.keys(EFFEKTE).filter(n=>/^wild_|^holz_|^wolf_|^baer_|^hirsch_|^geist_|^wandel_w$|^stiefel/.test(n)),LANZE=Object.keys(EFFEKTE).filter(n=>/^lanze_|^wandel_l$/.test(n)),FLUT=Object.keys(EFFEKTE).filter(n=>/^flut_|^wandel_f$/.test(n)),ERNTE=Object.keys(EFFEKTE).filter(n=>/^ernte_|^wandel_e$/.test(n)),ohne=new Set([...ERNTE,...FLUT,...LANZE,...WILD,...SCHATTEN,...JAGD,...GLUT,...SPLITTER,...VESPER]);
 // Donner gibt es nur in den Aschefeldern
 const DONNER=Object.keys(EFFEKTE).filter(n=>/^donner/.test(n));for(const n of DONNER)ohne.add(n);let donnerZ=-1,imFeld=false;
 function feld(an){if(an===imFeld)return;imFeld=an;for(const n of DONNER){if(!an){ohne.add(n);puffer.delete(n);const i=wartet.indexOf(n);if(i>=0)wartet.splice(i,1);}else if(ohne.delete(n)&&wartet.fertig&&!puffer.has(n)&&!wartet.includes(n)){wartet.push(n);naechste();}}}
 // d: Entfernung in Metern, k: Kraft. Der Schall kommt später als das Licht, ferner Donner dumpfer und tiefer. Nie zweimal dieselbe Aufnahme hintereinander
 function donner(d,k,x,z){const nah=d<70,l=nah?[1,2,3]:[4,5,6];let n;do n=l[Math.floor(Math.random()*3)];while(n===donnerZ);donnerZ=n;return spiel('donner'+n,{laut:Math.min(1.1,(nah?1:.40+.5*Math.exp(-d/420))*(.75+.35*k)),tempo:(nah?1:.92)*(.90+.2*Math.random()),streu:0,nach:Math.min(4.2,.10+d/(nah?95:300)),dumpf:nah?0:Math.max(500,2600-d*2.4)});}
 // Die Klänge der Schleierpirsch werden erst geholt, wenn sie gespielt wird
 function eigene(liste){for(const n of liste)if(ohne.delete(n)&&wartet.fertig&&!puffer.has(n)){wartet.unshift(n);naechste();}}
 const schatten=an=>an&&eigene(SCHATTEN),jagd=()=>eigene(JAGD),glut=()=>eigene(GLUT),splitter=()=>eigene(SPLITTER),vesper=()=>eigene(VESPER),wild=()=>eigene(WILD),lanze=()=>eigene(LANZE),flut=()=>eigene(FLUT),ernte=()=>eigene(ERNTE);
 function gebiet(ost){
  for(const n of NUR_OST){
   if(!ost){ohne.add(n);if(puffer.has(n)&&!laeuft[n])puffer.delete(n);const i=wartet.indexOf(n);if(i>=0)wartet.splice(i,1);}
   else if(ohne.delete(n)&&wartet.fertig&&!puffer.has(n)&&!wartet.includes(n)){wartet.push(n);naechste();}
  }
 }

 // Alles mit einem Ort in der Welt braucht nur einen Kanal: halber Speicher, gleicher Klang. Stereo bleibt, was den ganzen Raum füllt.
 const STEREO=['wind','waldwind','regen','feldwind','gewoelbe','tod','zorn','splitter_zorn','fund_gross','wandel_g','wandel_s','wandel_v','wandel_j','wandel_r','wandel_w','wandel_l','wandel_f','wandel_e','garran','ilar'];
 function mono(b){if(b.numberOfChannels<2)return b;const m=audio().createBuffer(1,b.length,b.sampleRate),z=m.getChannelData(0),l=b.getChannelData(0),r=b.getChannelData(1);for(let i=0;i<z.length;i++)z[i]=(l[i]+r[i])*.5;return m;}
 // Das Rauschen der Gewölbe (40 s, 15 MB) kommt erst, wenn es gebraucht wird, und geht danach wieder.
 const SPAET=['gewoelbe','waldwind','regen','feldwind'];
 // ---- Laden: Effekte zuerst, höchstens zwei zugleich ----
 function laden(){
  if(!audio()||wartet.fertig)return;wartet.fertig=true;
  for(const n of [...Object.keys(EFFEKTE),...Object.keys(SCHLEIFEN)])if(!ohne.has(n)&&!SPAET.includes(n))wartet.push(n);naechste();naechste();
 }
 function naechste(){
  if(holt>=2||!wartet.length)return;if(document.hidden){setTimeout(naechste,800);return;}
  const n=wartet.shift();holt++;
  datei(n).then(b=>{ // stiller Vorlauf durch das MP3-Format wird übersprungen, damit jeder Einsatz sitzt
   const d=b.getChannelData(0);let i=0;const bis=Math.min(d.length,b.sampleRate*.12);while(i<bis&&Math.abs(d[i])<.004)i++;
   puffer.set(n,{b:STEREO.includes(n)?b:mono(b),ab:SCHLEIFEN[n]?0:Math.max(0,i/b.sampleRate-.002)});
  }).catch(e=>{wieder[n]=(wieder[n]||0)+1;if(wieder[n]<4)setTimeout(()=>{wartet.push(n);naechste();},4000*wieder[n]);else console.warn(e);}).finally(()=>{holt--;setTimeout(naechste,40);});
 }
 const bereit=n=>puffer.has(n)&&audio()?.state==='running'&&!document.hidden;

 // ---- Ein Klang. Gibt false zurück, solange die Datei fehlt; dann spielt der frühere Klang ----
 // ab: Einstieg in s · dauer: Länge mit Ausklang · nach: Verzögerung · ort: Punkt in der Welt · weit: Hörweite
 const zuvor={};function waehle(n){const l=REIHEN[n];if(!l)return n;const da=l.filter(x=>puffer.has(x)),frei=da.length>1?da.filter(x=>x!==zuvor[n]):da;return zuvor[n]=frei[Math.floor(Math.random()*frei.length)]||l[0];}
 function spiel(n,{laut=1,tempo=1,ort=null,ab=0,dauer=0,aus=.12,nach=0,streu=.03,weit=17,dumpf=0,tief=0}={}){
  if(REIHEN[n]&&zuletztReihe(n))return true;n=waehle(n);const q=puffer.get(n),ctx=audio();if(!q||!bereit(n)){if(ctx)laden();return false;}
  const jetzt=ctx.currentTime,art=EFFEKTE[n];if(jetzt+nach-(zuletzt[n]??-9)<(art.pause||.04))return true;
  let pan=0,hell=20000,v=art.laut*laut;
  if(ort){const h=held(),dx=ort.x-h.x,dz=ort.z-h.z,d=Math.hypot(dx,dz);if(d>weit)return true;
   // Nah ist voll, danach fällt es weich ab. Fern klingt es dumpfer, und hinten im Bild etwas leiser.
   v*=Math.pow(1-d/weit,1.15);pan=klemme(dx/8,-.85,.85)*Math.min(1,d/1.5);hell=16000*Math.pow(.86,Math.max(0,d-2))*(dz>4?.8:1);}
  if(dumpf)hell=Math.min(hell,dumpf);
  if(stimmen.size>=14){for(const a of stimmen){a.halt(.05);break;}}
  zuletzt[n]=jetzt+nach;const o=ctx.createBufferSource(),g=ctx.createGain();o.buffer=q.b;const r=tempo*(1-streu+2*streu*Math.random());o.playbackRate.value=r;
  const start=jetzt+Math.max(0,nach),rest=(q.b.duration-q.ab-ab)/r,l=dauer?Math.min(dauer,rest):rest;if(l<=.02)return true;
  g.gain.setValueAtTime(ab>.02?0:v,start);if(ab>.02)g.gain.linearRampToValueAtTime(v,start+Math.min(.08,l*.2));
  if(dauer&&l<rest){const e=Math.min(aus,l*.7);g.gain.setValueAtTime(v,start+l-e);g.gain.linearRampToValueAtTime(0,start+l);}
  const kette=[o];if(tief){const f=ctx.createBiquadFilter();f.type='highpass';f.frequency.value=tief;kette.push(f);}
  if(hell<15000){const f=ctx.createBiquadFilter();f.type='lowpass';f.Q.value=.4;f.frequency.value=hell;kette.push(f);}
  kette.push(g);if(ort&&ctx.createStereoPanner){const p=ctx.createStereoPanner();p.pan.value=pan;kette.push(p);}
  for(let i=1;i<kette.length;i++)kette[i-1].connect(kette[i]);
  // Ferner Hintergrund gehört zum Regler Atmosphäre, alles andere zu Effekte
  kette[kette.length-1].connect(n==='kraehe'?umgebung():effekte());
  const a={n,halt(s=.08){const t=ctx.currentTime;try{g.gain.cancelScheduledValues(t);g.gain.setTargetAtTime(0,t,s/3);o.stop(t+s+.02);}catch{}stimmen.delete(a);}};
  stimmen.add(a);o.onended=()=>{stimmen.delete(a);for(const k of kette)k.disconnect();};o.start(start,q.ab+ab,l*r+.05);return a;
 }
 const halt=(n,s)=>{for(const a of [...stimmen])if(a.n===n||REIHEN[n]?.includes(a.n))a.halt(s);};
 // Legt die lauteste Stelle auf den Augenblick in „in" Sekunden
 // Die Pause gilt für die ganze Reihe
 function zuletztReihe(n){const l=REIHEN[n],t=audio()?.currentTime||0,p=EFFEKTE[l[0]].pause||.04;return l.some(x=>t-(zuletzt[x]??-9)<p&&t>=(zuletzt[x]??-9));}
 function treffen(n,inSek,o={}){n=waehle(n);if(!EFFEKTE[n])return null;const r=o.tempo||1,vor=(EFFEKTE[n].akzent||0)/r,s=inSek-vor;return spiel(n,{...o,streu:0,...(s>=0?{nach:s}:{ab:-s*r})});}
 let fuss=0;
 function stiefel({laut=1,tempo=1,weich=false}={}){return spiel(weich?'stiefelgras':'stiefel',{laut,tempo,streu:.05});}
 function schritt({laut=1,tempo=1,weich=false}={}){fuss=fuss%4+1;return spiel('schritt'+fuss,{laut,tempo,streu:.045,dumpf:weich?1700:0});}

 // ---- Schleifen der Atmosphäre ----
 const laeuft={},spaet={};
 function schleife(n,v,pan=0,ziel=umgebung,sanft=.5){
  const ctx=audio();let a=laeuft[n];if(!a){if(v<.004)return;if(SPAET.includes(n)&&!puffer.has(n)&&wartet.fertig&&!wartet.includes(n)&&!(spaet[n]>performance.now())){spaet[n]=performance.now()+20000;wartet.unshift(n);naechste();}if(!bereit(n))return;
   const q=puffer.get(n),S=SCHLEIFEN[n],o=ctx.createBufferSource(),g=ctx.createGain(),p=ctx.createStereoPanner?.();o.buffer=q.b;o.loop=true;o.loopStart=.3;o.loopEnd=.3+S.lang;g.gain.value=0;o.connect(g);if(p)g.connect(p).connect(ziel());else g.connect(ziel());
   o.start(0,.3+Math.random()*S.lang*.9);a=laeuft[n]={o,g,p,v:-1,pan:9};}
  const w=v*SCHLEIFEN[n].laut;if(Math.abs(a.v-w)>.002){a.g.gain.setTargetAtTime(w,ctx.currentTime,sanft);a.v=w;}
  if(a.p&&Math.abs(a.pan-pan)>.02){a.p.pan.setTargetAtTime(pan,ctx.currentTime,.3);a.pan=pan;}
  if(w===0){a.still=(a.still||0)+1;if(a.still>12){a.o.stop();a.o.disconnect();a.g.disconnect();a.p?.disconnect();delete laeuft[n];if(SPAET.includes(n))puffer.delete(n),delete spaet[n];}}else a.still=0;
 }
 function ruhe(){for(const n in laeuft)schleife(n,0,0,umgebung,.18);}
 let kraeheT=0;
 // x, z: Held · innen: 0 bis 1 · feuer: Nähe gewöhnlicher Feuer · wasser: Nähe des Wassers
 function atmo({x,innen,feuer,feuerPan,wasser,still}){
  const offen=1-innen,leise=still?.45:1;
  feld(x>660);const wald=x>380&&x<660,feld4=x>660; // Der Rote Wald hat eigenen Wind mit knarrendem Holz
  if(feld4||laeuft.regen||laeuft.feldwind){schleife('regen',feld4?leise:0);schleife('feldwind',feld4?leise*.8:0);}
  schleife('wind',feld4&&laeuft.regen||wald&&laeuft.waldwind?0:(x>14?.85:1)*(offen*.88+.12)*leise);schleife('waldwind',wald?leise:0);schleife('gewoelbe',innen*leise);schleife('wasser',wasser);schleife('feuer',feuer*.75,feuerPan);
  const t=audio().currentTime;if(!kraeheT)kraeheT=t+7+Math.random()*9;
  if(t>kraeheT){kraeheT=t+16+Math.random()*30;if(x<14&&offen>.7&&!still){const h=held(),w=Math.random()*6.28,r=6+Math.random()*5;spiel('kraehe',{ort:{x:h.x+Math.cos(w)*r,z:h.z+Math.sin(w)*r},tempo:.94+Math.random()*.14,weit:20});}}
 }

 // ---- Musik: Stück für Stück aneinandergesetzt, jeweils mit .24 s gleicher Überlappung ----
 let bus=null,jetztM=null,wunsch='',seit=0;const stelle={};
function legen(m,b,i){
  const ctx=audio(),M=MUSIK[m.id],teile=[];let ab=0;
  for(const [v,h] of STILLE[m.id]?.[i]||[]){if(v>ab)teile.push([ab,v]);ab=h;}teile.push([ab,M.lang]);
  let t=m.naechst;const neu=!t||t<ctx.currentTime+.03;if(neu)t=ctx.currentTime+.06;
  // Über einen Schnitt wird eine Sekunde lang übergeblendet, sonst .24 s
  teile.forEach(([v,h],j)=>{
   const o=ctx.createBufferSource(),g=ctx.createGain(),l=h-v,rein=j?1:neu?.05:.24,raus=j<teile.length-1?1:.24;
   o.buffer=b;o.connect(g).connect(m.g);g.gain.setValueAtTime(0,t);g.gain.linearRampToValueAtTime(1,t+rein);g.gain.setValueAtTime(1,t+l);g.gain.linearRampToValueAtTime(0,t+l+raus);
   o.start(t,.06+v);o.stop(t+l+raus+.04);o.onended=()=>{o.disconnect();g.disconnect();m.quellen.delete(o);};m.quellen.add(o);t+=l;});
  m.naechst=t;m.letztes=b;m.stueck=i;m.i=folge(m.id,i);stelle[m.id]=i;
 }
 function stueck(m){
  const i=m.i;m.laedt=true;
  datei('musik/'+m.id+'_'+String(i).padStart(2,'0')).then(b=>{m.laedt=false;m.fehler=0;if(m.ende)return;legen(m,b,i);})
  .catch(e=>{m.laedt=false;m.fehler=(m.fehler||0)+1;m.spaeter=(audio()?.currentTime||0)+Math.min(8,1.5*m.fehler);console.warn('Musik:',e);});
 }
 function weg(m,s){const t=audio().currentTime;m.ende=true;m.g.gain.cancelScheduledValues(t);m.g.gain.setTargetAtTime(0,t,s/3);for(const o of m.quellen)try{o.stop(t+s+.1);}catch{}setTimeout(()=>m.g.disconnect(),(s+.6)*1000);}
 function musik(id,regler){
  const ctx=audio();if(!ctx||ctx.state!=='running')return;const t=ctx.currentTime,boss=BOSSMUSIK.includes(id);
  if(!bus){bus=ctx.createGain();bus.gain.value=0;bus.connect(ausgang());}
  if(bus.wert!==regler){bus.gain.setTargetAtTime(regler,t,.12);bus.wert=regler;}
  if(id!==wunsch){wunsch=id;seit=t;}
  if(jetztM&&jetztM.id!==id&&(boss||!id||t-seit>.5)){const b=BOSSMUSIK.includes(jetztM.id);weg(jetztM,boss?1.1:b?3.2:2.2);jetztM=null;}
  if(!id)return;
  if(!jetztM&&t-seit>(boss?0:.35)){
   const g=ctx.createGain();g.gain.value=0;g.gain.setTargetAtTime(MUSIK[id].laut,t+.05,boss?.22:1.1);g.connect(bus);
   // Bosse und Titel beginnen an der gewählten Stelle, die Gebiete spielen dort weiter, wo sie aufgehört haben
   jetztM={id,g,i:boss||id==='titel'?0:folge(id,stelle[id]??-1),naechst:0,quellen:new Set(),laedt:false};stueck(jetztM);return;
  }
  const m=jetztM;if(m&&!m.laedt&&!(m.spaeter>t)&&(!m.naechst||m.naechst-t<13))stueck(m);
  // Kommt das nächste Stück nicht rechtzeitig, wiederholt sich das letzte. Stille gibt es nur, wenn sie gewollt ist.
  if(m?.letztes&&m.naechst-t<.9)legen(m,m.letztes,m.stueck);
 }
 // Fertiger Puffer mit Grenzen der Schleife, für Feuer und Falter mit eigener Steuerung
 const rohr=n=>puffer.has(n)?{b:puffer.get(n).b,von:.3,bis:.3+SCHLEIFEN[n].lang}:null;
 return {donner,laden,gebiet,schatten,jagd,glut,splitter,vesper,wild,lanze,flut,ernte,spiel,treffen,halt,schritt,stiefel,schleife,atmo,ruhe,musik,rohr,hat:n=>puffer.has(REIHEN[n]?.[0]||n),anzahl:()=>puffer.size,EFFEKTE,SCHLEIFEN,MUSIK,
  stand:()=>({musik:jetztM?.id||'',teil:jetztM?.i,geladen:puffer.size,schleifen:Object.fromEntries(Object.entries(laeuft).map(([k,a])=>[k,+a.v.toFixed(3)])),stimmen:[...stimmen].map(a=>a.n)})};
}
