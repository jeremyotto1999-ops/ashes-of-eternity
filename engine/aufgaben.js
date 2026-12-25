// Aufgaben (V. 0.9.33): alle Nebenaufträge an einer Stelle. Jeder hat eine Person, ein Ziel in einem Satz und einen Lohn.
// Fortschritt steht als "q.…" in found700, bei Oren und Jorin in den alten Merkern. Alte Spielstände laufen deshalb weiter.
// Neue Worte und Orte: Entwurf. Lichtschein = nächstes Ziel, Zeichen über dem Kopf = hier gibt es etwas.
import {SEELEN} from './wald-leben.js';
import {DURNHELM,STIMME,ATEM,SCHMIED} from './wald-orte.js';
export const KERZEN=[[-157.4,-8.2],[-127.2,-9.8],[-113.6,8.6]];
export const SCHERBEN=[[40,-12.6],[57,-16.4],[48,14.9]];
export const WANDERER=[30.6,-3.9,.12];

export function aufgaben(T,Q){
 const hat=id=>Q.gefunden().has(id),zahl=(p,n)=>{let k=0;for(let i=1;i<=n;i++)if(hat(p+i))k++;return k;};
 // stand: 0 noch nicht angenommen, 1 unterwegs, 2 Rückweg, 3 fertig
 const L=[
  {id:'kerzen',name:'Drei dunkle Kerzen',wer:'Die Kerzenfrau',bei:'kerzenfrau',gebiet:1,lohn:'Ring der Totenwache · 3 Schmiedesplitter',
   stand:()=>hat('q.kerzen.fertig')?3:zahl('q.kerze.',3)===3?2:hat('q.kerzen')?1:0,
   ziel:s=>s===2?'Kehre zur Kerzenfrau am ersten Feuer zurück.':`Zünde drei Kerzen im Friedhof an. ${zahl('q.kerze.',3)} von 3 brennen.`,
   orte:s=>s===2?[Q.ort('kerzenfrau')]:KERZEN.filter((_,i)=>!hat('q.kerze.'+(i+1)))},
  {id:'oren',name:'Der letzte Name',wer:'Oren, der Totengräber',bei:'oren',gebiet:1,lohn:'Andenken an Lysa · 3 Schmiedesplitter · 150 Asche',
   stand:()=>{const o=Q.oren();return o.quest===3?3:o.quest===2?2:o.quest||o.gelesen?1:0;},
   ziel:s=>{const o=Q.oren();return s===2?'Bring das Gedenkfragment zu Oren an der Hütte.':o.tor?'Such das Gedenkfragment in der Krypta.':o.key?'Schließ die Krypta am Steinweg im Osten auf.':'Hol den Schlüssel am alten Brunnen bei der Hütte.';},
   orte:s=>{const o=Q.oren();return [s===2?Q.ort('oren'):o.tor?[-65,-13]:o.key?[-65,-8.6]:[-149.4,-5.4]];}},
  {id:'scherben',name:'Namen am Wegrand',wer:'Der Wanderer',bei:'wanderer',gebiet:2,lohn:'Laternenglas des Wanderers · 4 Schmiedesplitter · 180 Asche',
   stand:()=>hat('q.scherben.fertig')?3:zahl('q.scherbe.',3)===3?2:hat('q.scherben')?1:0,
   ziel:s=>s===2?'Bring die drei Namensscherben zum Wanderer am Pilgerweg.':`Sammle die Namensscherben an drei alten Opferstätten. ${zahl('q.scherbe.',3)} von 3 gefunden.`,
   orte:s=>s===2?[Q.ort('wanderer')]:SCHERBEN.filter((_,i)=>!hat('q.scherbe.'+(i+1)))},
  {id:'jorin',name:'Licht am Wasser',wer:'Jorin, der Fährmann',bei:'jorin',gebiet:2,lohn:'Knoten des Fährmanns · 2 Schmiedesplitter · 200 Asche',
   stand:()=>{const s=Q.jorin();return s>=4?3:s===3?2:s?1:0;},ziel:s=>s===2?'Kehre zu Jorin am westlichen Dorfrand zurück.':'Entscheide über die Laterne südlich des Aquädukts. Der Weg führt über den südlichen Dorfrand.',
   orte:s=>[s===2?Q.ort('jorin'):[106,23]]},
  {id:'erz',name:'Glockenerz',wer:'Der Zwergenschmied',bei:'schmied',gebiet:2,lohn:'Eine Waffe aus Glockenerz',
   stand:()=>hat('q.erz.fertig')?3:!hat('q.erz')?0:Q.glocken().every(g=>g.tot)?2:1,
   ziel:s=>s===2?'Bring dem Schmied das Glockenerz.':`Besiege die zwei Glockenträger im Abteihof und im Heiligtum. ${Q.glocken().filter(g=>g.tot).length} von 2 gefallen.`,
   orte:s=>s===2?[Q.ort('schmied')]:Q.glocken().filter(g=>!g.tot).map(g=>[g.x,g.z])},
  {id:'ring',name:'Der Sarg ohne Namen',wer:'Ein Hinweis',gebiet:2,lohn:'Unbekannt',versteckt:true,
   stand:()=>Q.hueterTot()?3:hat('q.ring')?1:0,ziel:()=>'Such in der Grablege der Äbte den offenen Sarg ohne Namen.',orte:()=>[[251.6,-18.4]]},
  // Roter Wald (Gebiet 3, Entwurf), Gespräche in wald-leben.js
  {id:'lichter',name:'Drei Lichter',wer:'Durnhelm, der Laternenwächter',bei:'durnhelm',gebiet:3,lohn:'Durnhelms Funke · 3 Schmiedesplitter · 300 Asche',
   stand:()=>hat('q.lichter.fertig')?3:!hat('q.lichter')?0:zahl('q.licht.',3)===3?2:1,ziel:s=>s===2?'Bring die drei Lichter zu Durnhelm in sein Versteck im Süden.':`Berühre die drei verlaufenen Lichter: bei den Netzen, bei den Käfigen und auf dem Jagdpfad. ${zahl('q.licht.',3)} von 3 folgen dir.`,
   orte:s=>s===2?[DURNHELM]:SEELEN.filter((_,i)=>!hat('q.licht.'+(i+1)))},
  {id:'bruder',name:'Der Bruder',wer:'Die Stimme am Weg',bei:'stimme',gebiet:3,lohn:'600 Asche',
   stand:()=>hat('q.bruder.fertig')?3:!hat('q.bruder')?0:hat('q.bruder.frei')?2:1,ziel:s=>s===2?'Bring den Bruder zur Stimme am Weg im Meer der Lilien.':'Such in der Weberschlucht im Norden nach dem Kokon, der noch atmet.',orte:s=>[s===2?STIMME:ATEM]},
  {id:'harz',name:'Schwarzes Harz',wer:'Der zweite Schmied',bei:'waldschmied',gebiet:3,lohn:'Eine Schmiedestufe umsonst',
   stand:()=>hat('q.harz.fertig')?3:!hat('q.harz')?0:zahl('q.harz.',3)===3?2:1,ziel:s=>s===2?'Bring die drei Harzherzen zum Schmied auf der Lichtung der Namen.':`Besiege Wurzelträger. Sie stehen zwischen den Bäumen im Hängenden Hain und am Jagdpfad. ${zahl('q.harz.',3)} von 3 Harzherzen.`,
   orte:s=>s===2?[SCHMIED]:Q.wurzeln?.()||[]}
 ];
 const gegend=q=>q.x<14?1:q.x>380?3:2,von=id=>L.find(a=>a.id===id),aktiv=()=>L.filter(a=>{const s=a.stand();return s===1||s===2;});

 // ---- Kleine Dinge in der Welt ----
 const welt=new T.Group();welt.name='Aufgaben';Q.scene.add(welt);const kerzen=[],scherben=[];let schein=null,marke=null,F=null,mixerUhr=0,licht=null,bereit=false,lauf=null,uhr=0,ziel=null,sucht=0;const kn={},V=new T.Vector3();
 function saeule(){const g=new T.CylinderGeometry(.42,.62,6.5,20,1,true);g.translate(0,3.25,0);return new T.Mesh(g,new T.ShaderMaterial({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.AdditiveBlending,uniforms:{t:{value:0},k:{value:0}},
  vertexShader:'varying float h;varying vec3 n;varying float w;void main(){h=position.y/6.5;w=atan(position.x,position.z);n=normalize(normalMatrix*normal);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float t,k;varying float h;varying vec3 n;varying float w;void main(){float f=pow(1.-h,2.2)*smoothstep(0.,.03,h);float r=pow(abs(n.z),1.6);float s=.75+.25*sin(w*5.+h*8.-t*1.4);gl_FragColor=vec4(vec3(.86,.80,.62)*f*r*s*k,1.);}'}));}
 function zeichenBild(){const c=document.createElement('canvas');c.width=c.height=64;const q=c.getContext('2d');q.translate(32,32);q.shadowColor='#fff';q.shadowBlur=9;q.strokeStyle='#fff';q.lineWidth=4;q.beginPath();q.moveTo(0,-19);q.lineTo(13,0);q.lineTo(0,19);q.lineTo(-13,0);q.closePath();q.stroke();q.fillStyle='#fff';q.beginPath();q.arc(0,0,4,0,7);q.fill();const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;}
 function bauen(){
  for(const [i,[x,z]] of KERZEN.entries()){const k=Q.kerzen(T,5);k.gruppe.position.set(x,0,z);k.gruppe.scale.setScalar(1.6);k.gruppe.visible=false;welt.add(k.gruppe);kerzen.push({k,x,z,l:Q.licht(0xff9a45,0,6,x,1.1,z+.7),id:'q.kerze.'+(i+1),an:null});}
  const m=new T.SpriteMaterial({map:Q.glanz(),color:0xd9c79a,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending});
  for(const [i,[x,z]] of SCHERBEN.entries()){const s=new T.Sprite(m);s.position.set(x,Q.boden(x,z)+.75,z);s.scale.setScalar(.9);s.visible=false;welt.add(s);scherben.push({s,x,z,id:'q.scherbe.'+(i+1)});}
  schein=saeule();schein.visible=false;schein.name='Zielschein';marke=new T.Sprite(new T.SpriteMaterial({map:zeichenBild(),color:0xffcf7a,transparent:true,opacity:.95,depthWrite:false}));marke.scale.setScalar(.72);marke.visible=false;welt.add(schein,marke);
 }
 bauen();
 function vorab(){return lauf??=(async()=>{const a=await Q.laden('assets/figuren/wanderer.glb');F=a.scene;Q.stoff?.(F);const [x,z,ry]=WANDERER;F.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}if(o.isBone||['wurzel','brust','kopf','laterne'].includes(o.name))kn[o.name]=o;});
  F.position.set(x,Q.boden(x,z),z);F.rotation.y=ry;F.scale.setScalar(await Q.groesse());F.visible=false;Q.scene.add(F);licht=Q.licht(0xff9c4a,0,7.5,x+.1,Q.boden(x,z)+1,z+.9);Q.sperre({x,z,w:.8,d:.7});for(const k in kn)kn[k].userData.r=kn[k].rotation.clone();bereit=true;return true;})().catch(e=>{lauf=null;throw e;});}

 // ---- Name über der nächsten Person ----
 const schild=document.createElement('div');schild.id='name82';schild.setAttribute('aria-hidden','true');document.body.append(schild);let schildText='';
 const css=document.createElement('style');css.textContent='#name82{position:fixed;left:0;top:0;z-index:6;pointer-events:none;color:#ecd9ae;font:600 13px Georgia,serif;letter-spacing:.04em;text-shadow:0 1px 3px #000,0 0 8px #000;opacity:0;transition:opacity .3s;white-space:nowrap;will-change:transform}#name82.an{opacity:1}#name82 i{font-style:normal;color:#ffc25e;text-shadow:0 0 9px #ff9d2e;margin-right:6px}#name82 small{display:block;text-align:center;font:11px Georgia,serif;color:#c9b88f}.kino82 #name82,body:has(#rpg:not(.hide)) #name82,body:has(#jorin760:not([hidden])) #name82,body:has(#menu:not(.hide)) #name82,body:has(#result:not(.hide)) #name82{opacity:0!important}';document.head.append(css);
 const willReden=n=>L.some(a=>a.bei===n&&(a.stand()===0||a.stand()===2)&&(a.gebiet===1||Q.gebiet2()));
 function schilder(q,kamera){
  let best=null,bd=9.5;for(const p of Q.personen()){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<bd){bd=d;best=p;}}
  marke.visible=false;let fern=null,fd=26;for(const p of Q.personen()){const d=Math.hypot(p.x-q.x,p.z-q.z);if(d<fd&&!p.still&&willReden(p.id)){fd=d;fern=p;}}
  if(fern&&fern!==best){marke.visible=true;marke.position.set(fern.x,Q.boden(fern.x,fern.z)+fern.h+.42+.05*Math.sin(uhr*2.4),fern.z);}
  if(!best||Q.redet()){schild.classList.remove('an');return;}
  V.set(best.x,Q.boden(best.x,best.z)+best.h+.12,best.z).project(kamera);if(V.z>1||Math.abs(V.x)>1||V.y>.93){schild.classList.remove('an');return;}
  const sx=(V.x+1)/2*innerWidth,sy=(1-V.y)/2*innerHeight;if(sx<230&&sy<190||sx<70||sx>innerWidth-70||sx>innerWidth-240&&sy<80){schild.classList.remove('an');return;}
  const will=willReden(best.id),neu=best.name+will;if(schildText!==neu){schildText=neu;schild.innerHTML='';const [a,b]=best.name.split(', ');if(will){const m=document.createElement('i');m.textContent='◆';schild.append(m);}schild.append(a);if(b){const s=document.createElement('small');s.textContent=b;schild.append(s);}}
  schild.classList.add('an');schild.style.transform=`translate(${sx.toFixed(1)}px,${sy.toFixed(1)}px) translate(-50%,-100%)`;
 }

 // ---- Gespräche ----
 const wer='Der Wanderer';
 function wanderer(){
  const s=von('scherben').stand(),gehen=['Gehen',null],handel=['Handeln',()=>Q.handel()],kopf='AM PILGERWEG';Q.klang('wanderer');
  if(s===3)return Q.sagen(wer,Q.hueterTot()?'Du warst unten. Man sieht es an der Art, wie du die Laterne meidest.':'Unter den Äbten liegt einer ohne Namen. Sein Sarg steht offen. Ich habe hineingesehen, und er war tiefer als die Erde.',[handel,gehen],kopf);
  if(s===2)return Q.sagen(wer,'Drei Scherben. Drei Namen, die keiner mehr rufen kann.\n\nAn der dritten fehlt ein Stück. Der Name gehört in die Grablege der Äbte. Dort steht ein Sarg offen, auf dem nichts geschrieben ist. Sieh nicht zu lange hinein.',[['Nehmen',()=>{Q.merken('q.scherben.fertig','q.ring');Q.lohn('scherben');}]],kopf);
  if(s===1)return Q.sagen(wer,'Drei Opferstätten liegen abseits des Weges. Zwei im Norden, eine im Süden. Die Scherben glimmen ein wenig, wenn man nah genug ist.',[handel,gehen],kopf);
  Q.sagen(wer,'Bleib im Licht, wenn du magst. Es kostet nichts.\n\nDie Pilger ließen an den Opferstätten ihre Namen zurück, auf Ton geritzt. Bring mir drei Scherben. Ich trage sie weiter, dorthin, wo noch jemand liest.',[['Ich suche sie',()=>{Q.merken('q.scherben');Q.melden('Neuer Auftrag · Namen am Wegrand');}],handel,gehen],kopf);
 }
 // Kerzenfrau: Zeilen, die an ihr Gespräch angehängt werden
 function zusatz(name){
  if(name!=='kerzenfrau')return [];const s=von('kerzen').stand();
  if(s===0){Q.merken('q.kerzen');return ['Drei Kerzen sind mir draußen ausgegangen. Bei den alten Gräbern, an der Kapelle und unter dem toten Baum. Zünde sie an, dann gebe ich dir etwas.'];}
  if(s===1)return ['Draußen ist es noch dunkel. '+(3-zahl('q.kerze.',3)===1?'Eine Kerze fehlt.':'Es fehlen noch '+(3-zahl('q.kerze.',3)===2?'zwei':'drei')+' Kerzen.')];
  if(s===2){Q.merken('q.kerzen','q.kerzen.fertig');Q.lohn('kerzen');return Object.assign(['Alle drei brennen. Ich sehe sie von hier. Nimm den Ring, er lag bei einem, der keinen Finger mehr brauchte.'],{zuerst:true});}
  return [];
 }
 function schmied(schmiede){
  const s=von('erz').stand();if(s===0)return ['Hast du Arbeit?',()=>Q.sagen('Der Zwergenschmied','Zwei meiner Glocken laufen noch herum. Einer schleppt sie durch den Hof, einer durch das Heiligtum. Schlag sie ihnen vom Rücken.\n\nBring mir das Erz, und ich gieße dir daraus etwas, das keine Glocke mehr werden will.',[['Einverstanden',()=>{Q.merken('q.erz');Q.melden('Neuer Auftrag · Glockenerz');}],['Später',null]],'DIE GLUTSCHMIEDE')];
  if(s===2)return ['Glockenerz geben',()=>Q.sagen('Der Zwergenschmied','Hörst du? Es summt noch. Ich habe sie gegossen, und ich gieße sie um. Diesmal ruft sie niemanden.',[['Nehmen',()=>{Q.merken('q.erz.fertig');Q.lohn('erz');}]],'DIE GLUTSCHMIEDE')];
  return null;
 }

 // ---- Was liegt in Reichweite? ----
 function nahe(q){
  const n=(x,z,d)=>Math.hypot(q.x-x,q.z-z)<d;
  if(q.x<14){for(const k of kerzen)if(!hat(k.id)&&n(k.x,k.z,1.9))return {id:'kerze',ding:k,label:'Anzünden',titel:'Erloschene Kerzen'};return null;}
  if(!Q.gebiet2())return null;
  if(bereit&&n(WANDERER[0],WANDERER[1],3))return {id:'wanderer',label:'Ansprechen',titel:wer};
  for(const s of scherben)if(!hat(s.id)&&n(s.x,s.z,1.8))return {id:'scherbe',ding:s,label:'Aufheben',titel:'Namensscherbe'};return null;
 }
 const TEXT=['Elf Kerben. Darunter ein halber Name.','Eine Kinderhand hat hier geschrieben. Der Ton ist noch glatt.','Der Name wurde ausgekratzt. Nur der Rahmen ist geblieben.'];
 function nutze(a){
  if(a.id==='wanderer')return wanderer();if(!a.ding||hat(a.ding.id))return;Q.merken(a.ding.id);
  if(a.id==='kerze'){Q.klang('kerze',a.ding);const k=zahl('q.kerze.',3);Q.melden(k===3?'Alle drei Kerzen brennen · Zurück zur Kerzenfrau':`Kerze entzündet · ${k} von 3`);}
  else{Q.klang('scherbe',a.ding);const i=scherben.indexOf(a.ding),k=zahl('q.scherbe.',3);Q.zeigen('Namensscherbe',TEXT[i]+(k===3?' Alle drei gefunden.':''));if(!hat('q.scherben'))Q.merken('q.scherben');}
 }

 function tick(dt,q,kamera,an){
  uhr+=dt;const west=q.x<14;
  for(const k of kerzen){const d=Math.hypot(q.x-k.x,q.z-k.z);k.k.gruppe.visible=west&&d<19;const br=hat(k.id);k.l.intensity=west&&br&&d<26?9+Math.sin(uhr*9+k.x):0;if(!k.k.gruppe.visible)continue;if(k.an!==br){k.an=br;if(br)k.k.entzuende();else for(let i=0;i<5;i++)k.k.loesche(i);}k.k.schritt(dt);}
  for(const s of scherben){s.s.visible=!west&&Q.gebiet2()&&!hat(s.id)&&Math.hypot(q.x-s.x,q.z-s.z)<21;if(s.s.visible){s.s.position.y=Q.boden(s.x,s.z)+.75+.07*Math.sin(uhr*2+s.x);s.s.scale.setScalar(.85+.12*Math.sin(uhr*3.1));}}
  if(bereit){const d=Math.hypot(q.x-WANDERER[0],q.z-WANDERER[1]);F.visible=!west&&Q.gebiet2()&&d<24;licht.intensity=F.visible?13+1.2*Math.sin(uhr*8.1)+.8*Math.sin(uhr*13.7):0;
   if(F.visible){const o=(n,x,y,z)=>{const k=kn[n];if(k)k.rotation.set(k.userData.r.x+x,k.userData.r.y+y,k.userData.r.z+z);};const b=Math.sin(uhr*1.15);o('brust',.018*b,.02*Math.sin(uhr*.43),.012*Math.sin(uhr*.7));let w=0;if(d<7){w=Math.atan2(q.x-WANDERER[0],q.z-WANDERER[1])-WANDERER[2];w=Math.max(-.7,Math.min(.7,Math.atan2(Math.sin(w),Math.cos(w))));}mixerUhr+=(w-mixerUhr)*(1-Math.exp(-dt*3));o('kopf',.05+.02*b,mixerUhr,0);o('laterne',.06*Math.sin(uhr*1.7),0,.09*Math.sin(uhr*1.31));}}
  // Lichtschein am nächsten Ziel
  if((sucht-=dt)<=0){sucht=.25;ziel=null;let bd=70;if(!Q.kampf())for(const a of aktiv()){if(a.gebiet!==gegend(q))continue;for(const [x,z] of a.orte(a.stand())){const d=Math.hypot(q.x-x,q.z-z);if(d<bd){bd=d;ziel=[x,z];}}}}
  const u=schein.material.uniforms,d=ziel?Math.hypot(q.x-ziel[0],q.z-ziel[1]):99,soll=ziel&&d>1.6?Math.min(1,(d-1.6)/2)*.62:0;if(ziel&&(schein.position.x!==ziel[0]||schein.position.z!==ziel[1])&&u.k.value<.03){schein.position.set(ziel[0],Q.boden(ziel[0],ziel[1]),ziel[1]);}
  const passt=ziel&&schein.position.x===ziel[0]&&schein.position.z===ziel[1];u.k.value+=((passt?soll:0)-u.k.value)*(1-Math.exp(-dt*(passt?2:7)));u.t.value=uhr;schein.visible=u.k.value>.01&&Math.hypot(q.x-schein.position.x,q.z-schein.position.z)<34;
  if(an)schilder(q,kamera);else{schild.classList.remove('an');marke.visible=false;}
 }
 // Ein Satz für die Zielanzeige: der nächste laufende Auftrag dieses Gebiets
 function satz(q){const l=aktiv().filter(a=>a.gebiet===gegend(q));if(!l.length)return '';const w=a=>Math.min(...a.orte(a.stand()).map(([x,z])=>Math.hypot(q.x-x,q.z-z)),999);l.sort((a,b)=>w(a)-w(b));return l[0].name+': '+l[0].ziel(l[0].stand());}
 const journal=()=>L.map(a=>{const s=a.stand();return {name:a.name,wer:a.wer,stand:s,text:s===3?'Abgeschlossen':s?a.ziel(s):'',lohn:a.lohn};}).filter(a=>a.stand>0);
 function probe(an,q){if(an){schein.visible=marke.visible=true;schein.position.set(q.x,q.y,q.z);marke.position.set(q.x,q.y+1,q.z);schein.material.uniforms.k.value=.02;for(const k of kerzen)k.k.gruppe.visible=true;if(F){F.visible=true;}}else{schein.visible=marke.visible=false;schein.material.uniforms.k.value=0;ziel=null;for(const k of kerzen)k.k.gruppe.visible=false;if(F)F.visible=false;}}
 return {L,von,aktiv,nahe,nutze,tick,satz,journal,zusatz,schmied,vorab,probe,KERZEN,SCHERBEN,WANDERER,get bereit(){return bereit;},get figuren(){return F?.visible?[F]:[];},get ziel(){return ziel;}};
}
