// Leben im Roten Wald (Entwurf): Durnhelm, der zweite Schmied, die Stimme am Weg, drei Aufträge, Truhen, Tor und große Schrift.
// Fortschritt steht als "q.…" in found700. Aufträge stehen auch in engine/aufgaben.js, damit Journal und Zielschein sie kennen.
// Figuren: Durnhelm von Atahan3D, Zwergenschmied von JanPohl (beide CC BY 4.0, siehe Credits), verkleinert und angepasst.
import {RIEGEL,WEISS,ATEM,SCHMIED,DURNHELM,STIMME,HOCHSITZ,SPERRE,JAGDZEICHEN,LICHTUNG} from './wald-orte.js';
import {rissBauen,grablichter} from './wald-portal.js';
const {sin,cos,hypot,atan2,PI,min,max,exp}=Math;
export const TOR=[309.6,-.6],HEIM=[400.6,-.4];           // hinter Ilar und am Waldrand
export const SEELEN=[[505.4,-22],[493.6,22.6],[547.4,-11.8]];        // drei verlaufene Lichter
export const TRUHEN_WALD=[
 ['wald.meer',448.2,-20.4,'Reisekiste der Fliehenden',420,3,'eisen'],
 ['wald.kaefig',463,25,'Was im Käfig lag',520,4,'alt'],
 ['wald.jagdbuch',HOCHSITZ[0]-2.4,HOCHSITZ[1]+2.2,'Das Jagdbuch',0,5,'selten'],
 // Seit V. 0.9.47
 ['wald.hain',486.6,21.8,'Bündel unter dem Galgen',460,3,'eisen'],
 ['wald.baum',573,25.8,'Unter den Wurzeln',560,4,'alt'],
 ['wald.faden',580.6,-5,'Eingesponnene Kiste',620,5,'selten'],
];
export const FUNDE_WALD=[
 {id:'ewig.8',art:'herz',x:498.2,z:41.6},
 {id:'traene.2',art:'traene',x:WEISS[0],z:WEISS[1]},
 {id:'amulett.faden',art:'band',x:498.6,z:-24.2},
];
const JAGDBUCH='Hundertvierzehn Striche, sauber in Reihen. Daneben Namen, die meisten durchgestrichen und wieder hingeschrieben. Auf der letzten Seite nur ein Satz: Einer fehlt noch. Ich gehe selbst.';

export function waldLeben(T,Q){
 // Q: scene, hat, merken(...), held, laden, klon, seele() Vorlage, stoff, boden, licht, sperre, glanz, sagen, melden, zeigen, klang(n,l,x,z), lohn(id), schmieden(), veredeln(), reise(ziel), ORT(), kampf(), vorschau(), offeneFunde()
 const hat=Q.hat,g=new T.Group();g.name='Wald-Leben';Q.scene.add(g);let bereit=null,uhr=0;const F={};
 const zahl=(p)=>[1,2,3].filter(i=>hat(p+i)).length;

 // ---------- Große Schrift und Untertitel ----------
 const css=document.createElement('style');css.textContent=`#titel82,#satz82{position:fixed;left:50%;transform:translateX(-50%);z-index:14;pointer-events:none;text-align:center;font-family:Georgia,serif;opacity:0;transition:opacity .9s;white-space:nowrap}
#titel82{top:25%;color:#f3e2d6;font-size:clamp(22px,7.2vh,46px);letter-spacing:.16em;text-shadow:0 0 26px #6b0508,0 2px 8px #000,0 0 3px #000}#titel82 span{display:block;margin-top:.5em;font-size:.36em;letter-spacing:.10em;color:#d9b3a8;font-style:italic}#titel82 span:not(:empty)::before{content:'';display:block;width:min(46vw,340px);height:1px;margin:0 auto .8em;background:linear-gradient(90deg,transparent,#b3231c,transparent)}
#satz82{bottom:23%;max-width:86vw;color:#f1e4dc;font-size:clamp(15px,4.7vh,24px);font-style:italic;letter-spacing:.03em;text-shadow:0 1px 5px #000,0 0 14px #000}#titel82.an,#satz82.an{opacity:1}
body:has(#menu:not(.hide)) #titel82,body:has(#menu:not(.hide)) #satz82,body:has(#jorin760:not([hidden])) #titel82{opacity:0!important}`;document.head.append(css);
 const mach=id=>{const d=document.createElement('div');d.id=id;d.setAttribute('role','status');document.body.append(d);return d;},dT=mach('titel82'),dS=mach('satz82');let tT=0,tS=0;
 function titel(a,b='',s=3.4){dT.textContent=a;const e=document.createElement('span');e.textContent=b;dT.append(e);dT.classList.add('an');tT=s;}
 function satz(t,s=3.2){if(!t){tS=0;dS.classList.remove('an');return;}dS.textContent='„'+t+'“';dS.classList.add('an');tS=s;}

 // ---------- Lichter der Seelen ----------
 const schein=(k,f=0xffd9d6)=>{const s=new T.Sprite(new T.SpriteMaterial({map:Q.glanz(),color:f,transparent:true,opacity:.95,depthWrite:false,blending:T.AdditiveBlending}));s.scale.setScalar(k);s.visible=false;g.add(s);return s;};
 const lichter=SEELEN.map(([x,z],i)=>({s:schein(.85),kern:schein(.34,0xffffff),x,z,id:'q.licht.'+(i+1),p:new T.Vector3(x,0,z)}));
 const brueder=[schein(.9,0xffe6cf),schein(.9,0xffd2d8)],funken=[0,1,2,3].map(()=>schein(.6,0xffc98a));
 // Roter Nebel als Tor: hinter Ilar und am Waldrand
 const riss=rissBauen(T),nebel=[TOR,HEIM].map(([x,z])=>{const m=new T.Mesh(riss.geometrie,riss.stoff);m.position.set(x,0,z);m.renderOrder=6;m.visible=false;m.name='Roter Nebel';m.frustumCulled=false;g.add(m);return m;});
 // Grablichter: machen die Truhen zwischen den Blüten von weitem erkennbar
 const kerzen=grablichter(T),truhenLicht=()=>{const m=new T.Mesh(kerzen.geometrie,kerzen.stoff);m.renderOrder=2;m.name='Grablichter';m.userData.ohneSchatten82=true;return m;};
 let torLicht=null;

 // ---------- Figuren ----------
 function amboss(){ // Amboss, Block und Glutpfanne, ein Netz mit Farben
  const p=[],c=[],ix=[],kiste=(x,y,z,w,h,d,f,oben=1)=>{const o=p.length/3;for(const [a,b,e] of [[-1,0,-1],[1,0,-1],[1,0,1],[-1,0,1],[-1,1,-1],[1,1,-1],[1,1,1],[-1,1,1]]){const s=b?oben:1;p.push(x+a*w/2*s,y+b*h,z+e*d/2*s);c.push(...f.map(v=>v*(b?1:.6)));}for(const q of [[0,1,5,4],[1,2,6,5],[2,3,7,6],[3,0,4,7],[4,5,6,7]])ix.push(o+q[0],o+q[2],o+q[1],o+q[0],o+q[3],o+q[2]);};
  const E=[.075,.073,.082],H=[.075,.052,.047];kiste(0,0,0,.62,.36,.5,H,.94);kiste(0,.36,0,.40,.08,.30,E,.8);kiste(0,.44,0,.22,.10,.20,E);kiste(0,.54,0,.74,.13,.27,E);kiste(.46,.56,0,.22,.08,.14,E,.6);
  for(let i=0;i<7;i++){const a=i/7*6.283;kiste(1.55+cos(a)*.52,0,-.25+sin(a)*.52,.34,.26+.07*(i%3),.30,[.105,.095,.105],.8);}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('color',new T.Float32BufferAttribute(c,3));q.setIndex(ix);const n=q.toNonIndexed();n.computeVertexNormals();const m=new T.Mesh(n,new T.MeshStandardMaterial({vertexColors:true,roughness:.62,metalness:.35,name:'Waldschmiede'}));m.castShadow=m.receiveShadow=true;return m;}
 async function bauen(){
  // Durnhelm: ohne Skelett, atmet und wiegt die Laterne nur wenig
  {const a=await Q.laden('assets/figuren/durnhelm.glb'),s=a.scene;s.updateMatrixWorld(true);const b=new T.Box3().setFromObject(s,true),k=2.55/(b.max.y-b.min.y);s.scale.multiplyScalar(k);s.position.y=-b.min.y*k;const w=new T.Group();w.add(s);w.position.set(DURNHELM[0],Q.boden(...DURNHELM),DURNHELM[1]);w.rotation.y=-.55;Q.stoff(s,.16);s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});g.add(w);F.durnhelm={w,ry:-.55};Q.sperre({x:DURNHELM[0],z:DURNHELM[1],w:.9,d:.8});F.dl=Q.licht(0xbfe8a0,0,8.5,DURNHELM[0]+.7,Q.boden(...DURNHELM)+1.5,DURNHELM[1]+1);}
  {const {rigLesen,bewegungen}=await import('./totenweg-bewegung.js'),{PLAN}=await import('./zwergenschmied.js'),a=await Q.laden('assets/figuren/waldschmied.glb'),s=a.scene,rig=rigLesen(T,s);let zeit=performance.now();
   const l=await bewegungen(T,rig,PLAN.schmied(T,rig),()=>performance.now()-zeit<3?undefined:new Promise(r=>setTimeout(()=>{zeit=performance.now();r();},0)));Q.stoff(s,.12);s.traverse(o=>{if(o.isMesh){o.castShadow=true;o.frustumCulled=false;}});
   const m=new T.AnimationMixer(s),akt={};for(const c of l){akt[c.name]=m.clipAction(c);akt[c.name].userData=c.userData;}const y=Q.boden(...SCHMIED);s.scale.setScalar(1.25);s.position.set(SCHMIED[0],y,SCHMIED[1]);s.rotation.y=.95;const amb=amboss();amb.position.set(SCHMIED[0]+.88,y,SCHMIED[1]+.63);amb.rotation.y=.4;const glut=schein(1.5,0xff5a1c);glut.position.set(SCHMIED[0]+2.4,y+.42,SCHMIED[1]-.2);glut.visible=true;g.add(s,amb);
   Q.sperre({x:SCHMIED[0],z:SCHMIED[1],w:.7,d:.7});Q.sperre({x:SCHMIED[0]+.88,z:SCHMIED[1]+.63,w:.8,d:.6});Q.sperre({x:SCHMIED[0]+2.35,z:SCHMIED[1]-.25,w:1.2,d:1.1});
   F.schmied={s,m,akt,jetzt:'',redet:0,glut,kopf:s.getObjectByName('Head'),blick:0};F.sl=Q.licht(0xff6a24,0,9,SCHMIED[0]+2.2,y+1.0,SCHMIED[1]+.4);spiele('Schmieden',0);m.update(0);}
  {const v=await Q.seele();const mach=(x,z,ry)=>{const s=Q.klon(v.scene),w=new T.Group();s.scale.multiplyScalar(1.9/v.hoch);w.add(s);w.position.set(x,Q.boden(x,z),z);w.rotation.y=ry;s.traverse(o=>{if(o.isMesh)o.frustumCulled=false;});const m=new T.AnimationMixer(s);m.clipAction(v.animations.find(c=>c.name==='Idle')).play();m.update(0);w.visible=false;g.add(w);return {w,m,ry};};
   F.stimme=mach(STIMME[0],STIMME[1],.25);F.bruder=mach(ATEM[0],ATEM[1]+1.1,.1);}
  torLicht=Q.licht(0xff2a1a,0,9,TOR[0],1.6,TOR[1]+1.4);return true;
 }
 function spiele(n,w=.3){const S=F.schmied;if(S.jetzt===n)return;const a=S.akt[n],v=S.akt[S.jetzt];a.reset().play();if(v){v.fadeOut(w);a.fadeIn(w);}S.jetzt=n;}
 // Der Torflügel aus Nebel steht im zweiten Gebiet, der Rest wird erst im Wald geholt
 const vorab=()=>bereit??=bauen().catch(e=>{bereit=null;throw e;});

 // ---------- Gespräche ----------
 const gehen=['Gehen',null];
 function durnhelm(){
  const wer='Durnhelm, der Laternenwächter',K='EIN VERSTECKTES LICHT',n=zahl('q.licht.');if(!hat('q.durnhelm'))Q.merken('q.durnhelm');
  if(hat('q.lichter.fertig'))return Q.sagen(wer,hat('wald.jaegermeister')?'Es ist still geworden. Ich habe heute nur ein einziges Licht angezündet.\n\nEs war für ihn.':'Frag mich nicht, wer ich war. Frag mich, wer noch fehlt.\n\nEr steht hinter dem Hochsitz unter dem großen Baum und zählt. Seit sehr langer Zeit kommt er auf dieselbe Zahl.'+(wegFrei()?'':'\n\nEr hat einen Stamm vor seine Lichtung gelegt. Der Schmied auf der Lichtung der Namen weiß, wie seine Leute daran vorbeikamen.'),[gehen],K);
  if(n===3)return Q.sagen(wer,'Drei. Sie sind dir gefolgt, weil du nicht gerufen hast.\n\nHalt still. Es tut nicht weh.',[['Die Lichter übergeben',()=>{Q.merken('q.lichter','q.lichter.fertig');heim=1;Q.klang('fluestern',.6,...DURNHELM);setTimeout(()=>Q.lohn('lichter'),2600);}]],K);
  if(hat('q.lichter'))return Q.sagen(wer,(n?(n===1?'Eines ist bei dir. ':'Zwei sind bei dir. '):'')+'Eines hängt zwischen den Netzen im Norden. Eines bei den Käfigen. Eines ist auf dem Weg zum Hochsitz stehen geblieben.\n\nRuf sie nicht. Geh nur hin.',[gehen],K);
  Q.sagen(wer,'Du bist den Lichtern gefolgt. Die meisten folgen dem Weg.\n\nIch hole sie nicht zurück. Ich leuchte nur. Aber drei haben sich verlaufen, und ich darf hier nicht fort.',[['Ich bringe sie her',()=>{Q.merken('q.lichter');Q.melden('Neuer Auftrag · Drei Lichter');}],['Wer bist du?',()=>Q.sagen(wer,'Der, der das Licht hält. Mehr ist von mir nicht übrig, und es genügt.',[['Ich bringe dir die drei',()=>{Q.merken('q.lichter');Q.melden('Neuer Auftrag · Drei Lichter');}],gehen],K)],gehen],K);
 }
 function schmied(){
  const wer='Der zweite Schmied',K='LICHTUNG DER NAMEN',S=F.schmied,s=stand.harz();S.redet=9;const schmieden=['Schmieden',()=>{nicke();Q.schmieden();}];
  if(!hat('q.waldschmied'))return Q.sagen(wer,'Mein Bruder schmiedet unten in den Gewölben. Ich nicht. Unten wächst nichts.\n\nHier wächst zu viel. Aber das Harz der wandelnden Bäume brennt heißer als sein Berg.',[['Was brauchst du?',()=>{Q.merken('q.waldschmied','q.harz','schmied.glut');Q.sagen(wer,'Drei Herzen aus schwarzem Harz. Du findest sie in dem, was hier als Baum steht und keiner ist.\n\nBring sie mir, und ich härte dir die Klinge, ohne etwas dafür zu nehmen.',[['Einverstanden',()=>Q.melden('Neuer Auftrag · Schwarzes Harz')],schmieden],K);}],['Nur schmieden',()=>{Q.merken('q.waldschmied','schmied.glut');nicke();Q.schmieden();}]],K);
  if(s===2)return Q.sagen(wer,'Drei Herzen. Sie klopfen noch, wenn man das Ohr anlegt.\n\nLeg hin, was du trägst.',[['Waffe hinlegen',()=>{nicke();Q.merken('q.harz','q.harz.fertig');setTimeout(()=>Q.lohn('harz'),900);}]],K);
  if(s===1)return Q.sagen(wer,`Harz habe ich erst ${['keines','eines','zwei'][zahl('q.harz.')]} von dreien. Sieh dir die Bäume im Hängenden Hain genau an. Einer davon sieht zurück.`,[schmieden,...jagdFrage(),gehen],K);
  if(s===0)return Q.sagen(wer,'Wenn du Harz aus den wandelnden Bäumen bringst, soll es dein Schaden nicht sein. Drei Herzen.',[['Einverstanden',()=>{Q.merken('q.harz');Q.melden('Neuer Auftrag · Schwarzes Harz');}],schmieden,...jagdFrage(),gehen],K);
  Q.sagen(wer,'Grüß meinen Bruder, wenn du hinunterkommst. Sag ihm, hier regnet es manchmal.',[schmieden,...jagdFrage(),gehen],K);
 }
 // ---------- Der versperrte Weg zum Jägermeister (seit V. 0.9.48, Entwurf) ----------
 const wegFrei=()=>hat('link-jagd'),jagdZahl=()=>zahl('jagd.'),ORTE82=['wo die Netze der Schlucht enden','wo die Käfige des Hains enden','am Feuer, an dem der Jagdpfad aufhört'];
 const jagdListe=()=>{const l=ORTE82.filter((_,i)=>!hat('jagd.'+(i+1)));return l.length>1?l.slice(0,-1).join(', ')+' und '+l[l.length-1]:l[0]||'';};
 function jagdFrage(){return wegFrei()?[]:[[hat('q.jagd')?'Die Jagdzeichen':'Was liegt hinter dem Hochsitz?',()=>{
  const wer='Der zweite Schmied',K='LICHTUNG DER NAMEN',n=jagdZahl(),neu=!hat('q.jagd');F.schmied.redet=9;if(neu)Q.merken('q.jagd');
  if(n===3)return Q.sagen(wer,'Alle drei? Dann hält er dich für einen von seinen.\n\nGeh zum Stamm. Er wird dir Platz machen. Ob das gut ist, weiß ich nicht.',[['Gehen',null]],K);
  Q.sagen(wer,n?'Noch '+(n===1?'zwei':'eines')+'. Such '+jagdListe()+'.\n\nLeg nur die Hand darauf. Mehr wollen sie nicht.':'Ein Stamm. Den hat kein Sturm gelegt. Dahinter zählt einer, und er mag es nicht, wenn man ihn stört.\n\nSeine Leute kamen vorbei, weil sie seine drei Jagdzeichen berührt hatten. Eines hängt, '+ORTE82[0]+'. Eines, '+ORTE82[1]+'. Und eines '+ORTE82[2]+'.',[[neu?'Ich suche sie':'Gehen',()=>{if(neu)Q.melden('Neuer Auftrag · Drei Jagdzeichen');}]],K);}]];}
 // Alte Spielstände: Wer den Jägermeister schon besiegt hat, schon hinter dem Stamm steht oder dort seine Asche liegen hat, findet den Weg offen
 const dahinter=(x,z)=>hypot(x-LICHTUNG[0],z-LICHTUNG[1])<12.4&&z<SPERRE[1]-1;
 let stammUhr=-1,stammPuls=0,jagdBlick=.2;
 function jagdTick(dt,q){
  const O=Q.ORT();if(!O.jagdStand)return;
  if(stammUhr<0&&!wegFrei()&&(jagdBlick-=dt)<=0){jagdBlick=.25;const a=Q.asche?.();
   if(hat('wald.jaegermeister')||Q.besiegt('jaegermeister')||dahinter(q.x,q.z)||a&&dahinter(a.x,a.z)){Q.merken('link-jagd');O.jagdStand();return;}
   if(jagdZahl()===3&&hypot(q.x-SPERRE[0],q.z-SPERRE[1])<8.6&&!Q.kampf()&&!Q.redet?.()){stammUhr=0;stammPuls=0;Q.merken('link-jagd');O.jagdOeffnen();Q.blick?.(V.set(SPERRE[0],1.1,SPERRE[1]).clone(),4.6,.62);Q.klang('horn',.55,SPERRE[0],SPERRE[1]-10);}}
  if(stammUhr>=0){const v=stammUhr;stammUhr+=dt;const mal=s=>v<s&&stammUhr>=s,y=x=>Q.boden(x,SPERRE[1]);
   if(mal(1.15)){Q.klang('wurzel',.8,...SPERRE);Q.beben?.(.10);satz('Dann komm.',3.4);for(const i of [-1,0,1])Q.wirbel?.(SPERRE[0]+i*3.1,y(SPERRE[0]),SPERRE[1]+.6,14,1.2);}
   if(v>1.2&&v<3.6&&(stammPuls-=dt)<=0){stammPuls=.16;const x=SPERRE[0]+(Math.random()*2-1)*min(6,1.5+(v-1.2)*3);Q.glut?.(V.set(x,y(x)+.1,SPERRE[1]+Math.random()*.7).clone(),v<2.6?12:7);if(Math.random()<.4)Q.wirbel?.(x,y(x),SPERRE[1],6,.9);}
   if(mal(2.2)){Q.beben?.(.07);Q.gluehen?.(SPERRE[0],SPERRE[1],8);}
   if(mal(3.4))Q.melden('Der Stamm ist fort · Der Weg hinter dem Hochsitz ist frei');if(stammUhr>5)stammUhr=-1;}
 }
 function jagdBeruehren(i){const [x,z]=JAGDZEICHEN[i];Q.merken('q.jagd','jagd.'+(i+1));const n=jagdZahl();Q.ORT().jagdStand?.(false);Q.gluehen?.(x,z,4.6);Q.glut?.(V.set(x,Q.boden(x,z)+.7,z+.3).clone(),12);Q.wirbel?.(x,Q.boden(x,z),z+.4,12,.9);Q.klang('horn',.22+.1*n,x+14,z-22);satz(['Einer.','Noch einer.','Drei.'][n-1],2.8);
  Q.melden(n===3?'Alle drei Jagdzeichen brennen · Geh zum Stamm am Hochsitz':`Jagdzeichen berührt · ${n} von 3`);}
 function stammLesen(){const n=jagdZahl(),neu=!hat('q.jagd');if(neu)Q.merken('q.jagd');Q.sagen('Der Stamm am Hochsitz',n?`${n===1?'Eine Kerbe glüht. Zwei sind':'Zwei Kerben glühen. Eine ist'} noch kalt.\n\nSuch ${jagdListe()}.`:'Kein Sturm hat ihn gelegt. Dornen sind darum gewunden, fest wie ein Knoten.\n\nDrei Kerben sind in die Rinde geschnitten, jede ein Geweih. Solche Zeichen hängen auch im Wald: '+ORTE82[0]+', '+ORTE82[1]+' und '+ORTE82[2]+'.',[['Zurücktreten',()=>{if(neu)Q.melden('Neuer Auftrag · Drei Jagdzeichen');}]],'AUF DEM JAGDPFAD');}
 function nicke(){const S=F.schmied;S.akt.Nicken.reset().setLoop(T.LoopOnce,1).play();S.redet=max(S.redet,2.4);}
 function stimme(){
  const wer='Die Stimme am Weg',K='IM MEER DER LILIEN',s=stand.bruder();Q.klang('fluestern',.5,...STIMME);
  if(s===2)return Q.sagen(wer,'Da bist du. Du hast ganz kalte Hände.\n\nWir gehen noch nicht weit. Einer steht hinter dem Hochsitz und zählt, und uns hat er nie gefunden. Wenn es so weit ist, halten wir ihn fest.',[['Lebt wohl',()=>{Q.merken('q.bruder','q.bruder.fertig');zusammen=1;setTimeout(()=>Q.lohn('bruder'),2400);}]],K);
  if(s===1)return Q.sagen(wer,'Hast du ihn gesehen? Er ging vor mir. Dann waren überall Fäden.',[gehen],K);
  Q.sagen(wer,'Hast du meinen Bruder gesehen? Wir liefen zusammen los. Er hielt meine Hand, und dann hielt ich nur noch einen Faden.\n\nEr lief dorthin, wo der Weg sich teilt, und dann nach Norden, in die Schlucht.',[['Ich sehe nach',()=>{Q.merken('q.bruder');Q.melden('Neuer Auftrag · Der Bruder');}],gehen],K);
 }
 const stand={lichter:()=>hat('q.lichter.fertig')?3:!hat('q.lichter')?0:zahl('q.licht.')===3?2:1,harz:()=>hat('q.harz.fertig')?3:zahl('q.harz.')===3?2:hat('q.harz')?1:0,bruder:()=>hat('q.bruder.fertig')?3:hat('q.bruder.frei')?2:hat('q.bruder')?1:0};
 let pruef=1,vorbote=4;const offenLohn={};let heim=0,zusammen=0,reist=false,frei=0;

 // ---------- Was liegt in Reichweite? ----------
 function nahe(q){
  const n=(x,z,d)=>hypot(q.x-x,q.z-z)<d;
  if(q.x<380)return !reist&&Q.torOffen()&&n(TOR[0],TOR[1],3.8)?{id:'wald-hin',label:'Hindurchgehen'}:null;
  if(q.x>660)return reist?null:Q.feld?.()?.nahe(q)||null;
  if(q.x<390||Q.kampf())return null;
  if(!Q.vorschau()&&q.x<401.3&&n(HEIM[0],HEIM[1],1.75))return {id:'wald-heim',label:'Zurück zu Ilar'};
  if(F.durnhelm&&n(...DURNHELM,3.5))return {id:'wald-durnhelm',label:'Ansprechen'};
  if(F.schmied&&n(SCHMIED[0]+.6,SCHMIED[1]+.8,3.1))return {id:'wald-schmied',label:'Schmied'};
  if(F.stimme&&!hat('q.bruder.fertig')&&n(...STIMME,3.2))return {id:'wald-stimme',label:'Zuhören'};
  if(!hat('q.bruder.frei')&&n(...ATEM,3))return {id:'wald-kokon',label:'Aufschneiden'};
  for(const l of lichter)if(!hat(l.id)&&n(l.x,l.z,2.1))return {id:'wald-licht',ding:l,label:'Berühren'};
  if(!hat('link-wald')&&hypot(q.x-RIEGEL[0],q.z-RIEGEL[1])<3.4)return {id:'wald-stamm',label:q.x>RIEGEL[0]?'Abkürzung öffnen':'Untersuchen'};
  if(!wegFrei()){for(const [i,[x,z]] of JAGDZEICHEN.entries())if(!hat('jagd.'+(i+1))&&n(x,z+.4,2.2))return {id:'wald-jagd',nr:i,label:'Berühren'};if(jagdZahl()<3&&Math.abs(q.x-SPERRE[0])<8.5&&q.z>SPERRE[1]&&q.z<SPERRE[1]+3)return {id:'wald-sperre',label:'Untersuchen'};}
  if(q.x>619.5)return hat('wald.grossespinne')&&!Q.vorschau()&&Q.feld?.()?{id:'asche-hin',label:'Hinabsteigen'}:{id:'wald-ende',label:'Weitersehen'};
  return null;
 }
 function nutze(a){
  if(a.id.startsWith('asche-'))return Q.feld?.()?.nutze(a);
  if(a.id==='wald-hin'||a.id==='wald-heim'){if(reist)return;reist=true;Q.klang('fluestern',.5,Q.held().position.x,Q.held().position.z);Q.reise(a.id==='wald-hin').finally(()=>reist=false);return;}
  if(a.id==='wald-durnhelm')return durnhelm();if(a.id==='wald-schmied')return schmied();if(a.id==='wald-stimme')return stimme();
  if(a.id==='wald-kokon'){Q.merken('q.bruder.frei');frei=.01;Q.ORT().befreien?.();Q.klang('netz',.6,...ATEM);satz(hat('q.bruder')?'Sie wartet am Weg, nicht wahr?':'Am Weg wartet meine Schwester.');Q.melden('Der Bruder ist frei · Zurück zur Stimme am Weg');return;}
  if(a.id==='wald-licht'){Q.merken(a.ding.id);const n=zahl('q.licht.');Q.klang('fluestern',.6,a.ding.x,a.ding.z);Q.melden(hat('q.lichter')?n===3?'Alle drei Lichter folgen dir · Zurück zu Durnhelm':`Ein Licht folgt dir · ${n} von 3`:'Ein verlaufenes Licht folgt dir');return;}
  if(a.id==='wald-stamm'){if(Q.held().position.x>RIEGEL[0]){Q.merken('link-wald');Q.ORT().oeffnen?.();Q.klang('wurzel',.6,...RIEGEL);Q.melden('Der gestürzte Baum · Abkürzung geöffnet');}else Q.sagen('Der gestürzte Baum','Der Stamm ist hohl, aber ein Pfropf aus Wurzeln steckt darin. Er sitzt von der anderen Seite.',[['Zurücktreten',null]],'AUF DEM WEG');return;}
  if(a.id==='wald-jagd')return jagdBeruehren(a.nr);if(a.id==='wald-sperre')return stammLesen();
  if(a.id==='wald-ende')Q.sagen('Der Waldsaum',hat('wald.grossespinne')?'Hinter den letzten Bäumen fällt das Land ab. Dort unten brennt nichts mehr, und doch steigt Asche auf.\n\nEs riecht nach Regen.':'Zwischen den Stämmen ist es hell. Aber hinter dir hängt noch ein ganzer Wald an seinen Fäden.',[['Umkehren',null]],'WO DER WALD ENDET');
 }

 // ---------- Lohn der Bosse ----------
 function sieg(art,ort){if(Q.feld?.()?.BOSSE.has(art))return Q.feld().sieg(art);Q.merken('wald.'+art);if(art!=='jaegermeister')Q.ORT().stellung?.();Q.lohn(art);}

 const V=new T.Vector3();
 function tick(dt,q){
  if(tT>0&&(tT-=dt)<=0)dT.classList.remove('an');if(tS>0&&(tS-=dt)<=0)dS.classList.remove('an');
  Q.feld?.()?.tick(dt,q);const wald=q.x>380&&q.x<660,amTor=!wald&&q.x>280&&q.z>-20;g.visible=wald||amTor;
  nebel[0].visible=amTor&&Q.torOffen();nebel[1].visible=wald&&!Q.vorschau()&&q.x<425;if(torLicht)torLicht.intensity=nebel[0].visible?13+3*sin(uhr*1.7):0;
  // Durnhelms Funke: Verborgenes schimmert, in jedem Gebiet
  if(hat('q.lichter.fertig')&&q.x>14){g.visible=true;const l=Q.offeneFunde().map(([x,z])=>[hypot(x-q.x,z-q.z),x,z]).filter(a=>a[0]<26).sort((a,b)=>a[0]-b[0]);funken.forEach((s,i)=>{const a=l[i];s.visible=!!a;if(a){s.position.set(a[1],Q.boden(a[1],a[2])+1.5+.35*sin(uhr*1.4+i),a[2]);s.scale.setScalar(.55+.18*sin(uhr*3.1+i*2));}});}else for(const s of funken)s.visible=false;
  if(!g.visible){for(const l of [F.dl,F.sl])if(l)l.intensity=0;return;}
  uhr+=dt;riss.werte.t.value=kerzen.werte.t.value=uhr;const nt=nebel[0].visible?nebel[0]:nebel[1];if(nt.visible){nt.position.y=Q.boden(nt.position.x,nt.position.z);riss.werte.k.value=min(1,max(.35,1.25-hypot(q.x-nt.position.x,q.z-nt.position.z)/26));}
  if(!wald){for(const o of [...lichter.flatMap(l=>[l.s,l.kern]),...brueder])o.visible=false;for(const n of ['durnhelm','stimme','bruder'])if(F[n])F[n].w.visible=false;if(F.schmied)F.schmied.s.visible=false;for(const l of [F.dl,F.sl])if(l)l.intensity=0;return;}
  // Ging das Spiel zwischen Bosstod und Lohn zu, wird der Lohn nachgereicht
  if((pruef-=dt)<=0){pruef=1;for(const a of ['webmutter','jaegermeister','grossespinne'])if(Q.besiegt(a)&&!hat('wald.'+a)){if((offenLohn[a]=(offenLohn[a]||0)+1)>16)sieg(a);}}
  jagdTick(dt,q);
  // Vorboten: Kratzen im Holz, ein Zug an den Fäden, ein Kokon bewegt sich. Je näher am Nest, desto öfter
  if(q.x>530&&q.x<596&&!hat('wald.grossespinne')&&!Q.kampf()&&(vorbote-=dt)<=0){const n=min(1,(q.x-530)/60);vorbote=(15-9*n)*(.7+Math.random()*.7);const w=Math.random()*6.283,x=q.x+3+sin(w)*7,z=q.z+cos(w)*7-3;Q.klang(n<.35||Math.random()<.5?'nest_kratzen':'nest_faden',.30+.25*n,x,z);if(q.x>560)Q.ORT().zittern?.(2);if(n>.8&&Math.random()<.4)setTimeout(()=>Q.klang('nest_tritt',.35,x+9,z),1500);}
  // Verlaufene Lichter: warten, folgen dem Helden, gehen heim
  if(heim>0&&heim<4)heim+=dt;const fertig=hat('q.lichter.fertig');lichter.forEach((l,i)=>{const mit=hat(l.id),d=hypot(l.p.x-q.x,l.p.z-q.z);l.s.visible=l.kern.visible=fertig?heim>0&&heim<4:mit||d<34;if(!l.s.visible)return;
   if(fertig)V.set(DURNHELM[0]+.7,Q.boden(...DURNHELM)+1.5,DURNHELM[1]+.3);else if(mit)V.set(q.x+cos(uhr*.7+i*2.09)*1.25,q.y+1.75+.2*sin(uhr*1.3+i),q.z+sin(uhr*.7+i*2.09)*1.25);else V.set(l.x+.3*sin(uhr*.6+i),Q.boden(l.x,l.z)+1.3+.2*sin(uhr*.9+i),l.z+.3*cos(uhr*.5));
   if(d>30&&mit)l.p.copy(V);l.p.lerp(V,1-exp(-dt*(fertig?1.6:2.4)));l.s.position.copy(l.p);l.kern.position.copy(l.p);const k=fertig?max(0,1-heim/4):1;l.s.scale.setScalar(.01+(.85+.12*sin(uhr*2.3+i))*k);l.kern.scale.setScalar(.01+.30*k);});
  if(F.durnhelm){const d=hypot(q.x-DURNHELM[0],q.z-DURNHELM[1]),D=F.durnhelm;D.w.visible=d<34&&DURNHELM[1]-q.z<11;if(D.w.visible){D.w.scale.set(1,1+.006*sin(uhr*1.2),1);D.w.rotation.z=.008*sin(uhr*.8);const soll=d<8&&q.z>DURNHELM[1]-.5?max(-1.5,min(1.1,atan2(q.x-DURNHELM[0],q.z-DURNHELM[1]))):-.55;D.ry+=(soll-D.ry)*(1-exp(-dt*1.4));D.w.rotation.y=D.ry;}F.dl.intensity=D.w.visible?17+2*sin(uhr*5.3)+1.4*sin(uhr*8.9)+(heim>0&&heim<4?14*sin(heim/4*PI):0):0;}
  if(F.schmied){const S=F.schmied,d=hypot(q.x-SCHMIED[0],q.z-SCHMIED[1]);S.glut.visible=d<36&&SCHMIED[1]-q.z<10;S.s.visible=S.glut.visible&&d<27;if((d<17)!==S.schatten){S.schatten=d<17;S.s.traverse(o=>{if(o.isMesh)o.castShadow=S.schatten;});}F.sl.intensity=S.glut.visible?16+2*sin(uhr*7.1)+2*sin(uhr*11.3):0;S.glut.material.opacity=.6+.12*sin(uhr*8.3);if(d<28){S.redet=max(0,S.redet-dt);spiele(S.redet>0||d<2.3?'Reden':'Schmieden',.35);const a=S.akt.Schmieden,v=a.time;S.m.update(dt);if(S.jetzt==='Schmieden')for(const t of a.userData.schlag)if(v<t&&a.time>=t)Q.klang('amboss',max(.12,1-d/19),...SCHMIED);if(S.jetzt==='Schmieden'&&v<2.05&&a.time>=2.05&&(S.runde=(S.runde||0)+1)%3===0)Q.klang('zischen',max(.12,1-d/19),...SCHMIED);}}
  {const da=F.stimme&&(!hat('q.bruder.fertig')||zusammen>0&&zusammen<4);if(zusammen>0&&zusammen<9)zusammen+=dt;if(F.stimme){const d=hypot(q.x-STIMME[0],q.z-STIMME[1]);F.stimme.w.visible=!!da&&d<32;if(F.stimme.w.visible){F.stimme.m.update(dt*.7);if(d<7)F.stimme.ry+=(atan2(q.x-STIMME[0],q.z-STIMME[1])-F.stimme.ry)*(1-exp(-dt*1.5));F.stimme.w.rotation.y=F.stimme.ry;F.stimme.w.position.y=Q.boden(...STIMME)+.05+.05*sin(uhr)+(zusammen>0?max(0,zusammen-1.5)*.8:0);}}
   // Der Bruder: tritt aus dem Kokon, wird zum Licht und folgt bis zur Schwester
   if(frei>0&&frei<5)frei+=dt;if(F.bruder){F.bruder.w.visible=frei>.6&&frei<4.6;if(F.bruder.w.visible){F.bruder.m.update(dt*.7);F.bruder.w.position.y=Q.boden(...ATEM)+max(0,frei-3)*.9;}}
   const folgt=hat('q.bruder.frei')&&!hat('q.bruder.fertig')&&!(frei>0&&frei<4.2);brueder[0].visible=folgt||zusammen>0&&zusammen<9;if(folgt)brueder[0].position.set(q.x+cos(-uhr*.6)*1.6,q.y+1.5+.2*sin(uhr*1.1),q.z+sin(-uhr*.6)*1.6);
   brueder[1].visible=zusammen>3&&zusammen<9;if(zusammen>0&&zusammen<9){const h=max(0,zusammen-3);for(const [i,s] of brueder.entries())s.position.set(STIMME[0]+cos(uhr*1.4+i*PI)*.45,Q.boden(...STIMME)+1.4+h*h*.13,STIMME[1]+sin(uhr*1.4+i*PI)*.45);}}
 }
 const erreicht=q=>q.x>390&&q.x<660&&!angekommen&&(angekommen=true);let angekommen=false;
 function personen(){const l=[];if(F.durnhelm)l.push({id:'durnhelm',name:hat('q.durnhelm')?'Durnhelm, der Laternenwächter':'Jemand mit einer Laterne',x:DURNHELM[0],z:DURNHELM[1],h:2.6,still:true},{id:'waldschmied',name:'Der zweite Schmied',x:SCHMIED[0],z:SCHMIED[1],h:2.05});if(!hat('q.bruder.fertig'))l.push({id:'stimme',name:'Die Stimme am Weg',x:STIMME[0],z:STIMME[1],h:2.1});return l;}
 function probe(an,q){if(!an){for(const o of [...nebel,...brueder])o.visible=false;return;}g.visible=true;for(const o of [...nebel,...lichter.flatMap(l=>[l.s,l.kern]),...brueder,...funken]){o.visible=true;if(!nebel.includes(o))o.position.set(q.x,q.y+1,q.z);}for(const n of ['durnhelm','stimme','bruder'])if(F[n])F[n].w.visible=true;if(F.schmied)F.schmied.s.visible=true;}
 return {truhenLicht,vorab,tick,nahe,nutze,titel,satz,sieg,personen,stand,probe,erreicht,JAGDBUCH,gruppe:g,F,schmiedNah:q=>!!F.schmied&&hypot(q.x-SCHMIED[0]-.6,q.z-SCHMIED[1]-.8)<3.1,harz(){const n=zahl('q.harz.');if(n<3&&!hat('q.harz.fertig')){Q.merken('q.harz.'+(n+1));setTimeout(()=>Q.zeigen('Schwarzes Harzherz',n===2?'Alle drei. Der Schmied auf der Lichtung wartet.':`${n+1} von 3 für den Schmied auf der Lichtung der Namen.`),1700);}},neu(){tT=tS=0;dT.classList.remove('an');dS.classList.remove('an');heim=zusammen=frei=0;angekommen=false;reist=false;Q.feld?.()?.neu();stammUhr=-1;lichter.forEach(l=>l.p.set(l.x,0,l.z));},ruhen(){for(const n of ['durnhelm','schmied','stimme','bruder']){const o=F[n]?.w||F[n]?.s;o?.traverse(m=>{if(!m.isMesh)return;m.geometry.dispose();m.skeleton?.boneTexture?.dispose();if(m.skeleton)m.skeleton.boneTexture=null;for(const a of [].concat(m.material))for(const t of Object.values(a))if(t?.isTexture)t.dispose();});}},get bereit(){return !!F.stimme;},get figuren(){return [F.durnhelm?.w,F.schmied?.s].filter(o=>o?.visible);}};
}
