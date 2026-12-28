// Die Geschichte vom ersten Aschenfeuer bis nach Garran: setzt die vier Story-Figuren in die Welt,
// führt ihre Gespräche und schaltet die Folgen von Garrans Tod.
//
// Figuren: totenwacht-npc.js, Worte: totenwacht-dialoge.js. Merker stehen als "npc.…" in found700,
// alte Spielstände funktionieren deshalb ohne Umbau. Mit ?npc=alt bleibt alles wie bis V. 0.9.10.
import {NPC,npcBauen,kerzenBauen,listeMalen,npcLaut} from './totenwacht-npc.js';
import {DIALOGE,TOTENLISTE} from './totenwacht-dialoge.js';

// x, z, Drehung. Die Kamera blickt nach Norden, darum stehen alle nördlich des Weges.
export const ORTE={kerzenfrau:[-165.2,-3.7,-.12],oren:[-144.4,.7,.1],kuester:[-120,-4.55,0],wachmann:[-16.9,-3.5,-.25],osttor:[10.7,-3.5,-.35]};
const NAH={kerzenfrau:2.7,wachmann:2.6};

export function totenwachtStory(T,Q){
 const F={},figuren=[],licht={},ort=new T.Vector3(),blick=new T.Vector3();
 let kerzen=null,bereit=false,laedt=null,gespraech=null,zeigt='',warten=0,letzte={},tuerWar=true,asche=null,papier=null,papierFall=-1,umgezogen=false,sperre=[],glocke=-1,bossWar=null,orenZeit=0;
 const held=()=>Q.sel()===4?'saren':Q.sel()===5?'pirsch':Q.sel()===6?'jaeger':'gebrochener',hat=id=>Q.gefunden().has(id),lautstark=(art,l=1)=>{const a=Q.audio();if(a)try{npcLaut(a.ctx,a.ziel,art,l);}catch(e){console.warn('Geräusch:',e);}};

 function vorab(){return laedt??=(async()=>{
  const groesse=await Q.groesse();
  await Promise.all(['kerzenfrau','oren','kuester','wachmann'].map(async n=>{const f=F[n]=await npcBauen(T,n,Q.laden,Q.klon);f.gruppe.scale.setScalar(groesse);
   if(n==='oren')Q.oren(f.gruppe);else{const [x,z,ry]=ORTE[n];f.gruppe.position.set(x,0,z);f.gruppe.rotation.y=ry;Q.scene.add(f.gruppe);figuren.push(f.gruppe);}
   if(n!=='oren'){const [farbe,staerke,weite]=NPC[n].licht;licht[n]=Q.licht(farbe,0,weite*1.2,f.gruppe.position.x+.5,.9,f.gruppe.position.z+.8);licht[n].userData.soll=staerke;}}));
  kerzen=kerzenBauen(T,13);F.kerzenfrau.gruppe.add(kerzen.gruppe);
  // Aschehaufen, der vom Küster bleibt
  const g=new T.SphereGeometry(.42,14,6,0,6.283,0,1.57),q=g.attributes.position;for(let i=0;i<q.count;i++){const n=.84+.3*Math.sin(q.getX(i)*13+q.getZ(i)*9);q.setXYZ(i,q.getX(i)*n*1.25,q.getY(i)*.3*n,q.getZ(i)*n);}g.computeVertexNormals();
  asche=new T.Mesh(g,new T.MeshStandardMaterial({color:0x4a4844,roughness:1}));asche.name='NPC_Asche';asche.position.set(ORTE.kuester[0],.07,ORTE.kuester[1]);asche.receiveShadow=true;Q.scene.add(asche);
  // Das Papier in der Arena
  const c=document.createElement('canvas');listeMalen(c,'');const k=document.createElement('canvas');k.width=180;k.height=250;k.getContext('2d').drawImage(c,0,0,180,250);const t=new T.CanvasTexture(k);t.colorSpace=T.SRGBColorSpace;
  const pg=new T.PlaneGeometry(.46,.64,4,5),pp=pg.attributes.position;for(let i=0;i<pp.count;i++)pp.setZ(i,.05*Math.sin(pp.getX(i)*7)+.035*Math.cos(pp.getY(i)*6));pg.computeVertexNormals();
  papier=new T.Mesh(pg,new T.MeshStandardMaterial({map:t,color:0xd9cdb4,roughness:.95,side:T.DoubleSide,emissive:0x5c4a30,emissiveIntensity:.5,emissiveMap:t}));papier.name='NPC_Totenliste';papier.rotation.set(-Math.PI/2,0,.5);papier.castShadow=true;Q.scene.add(papier);
  // Feste Körper: wer nicht da ist, sperrt nicht
  const fest=(x,z,w,d)=>{const o={x,z,w,d,totenwacht:true,disabled:false};Q.obstacles.push(o);return o;};
  fest(ORTE.oren[0],ORTE.oren[1],.8,.7);fest(ORTE.kerzenfrau[0],ORTE.kerzenfrau[1]+.1,2.1,1.7);sperre=[fest(ORTE.wachmann[0],ORTE.wachmann[1],.7,.6),fest(ORTE.osttor[0],ORTE.osttor[1],.7,.6)];
  figuren.push(asche,papier);bereit=true;neu();return true;
 })().catch(e=>{laedt=null;throw e;});}

 // Stand aus dem Spielstand herstellen (Start, Rasten nach dem Tod, anderer Held)
 function neu(){
  gespraech=null;zeigt='';glocke=-1;papierFall=-1;tuerWar=true;bossWar=Q.bossTot();if(!bereit)return;
  F.kuester.gruppe.visible=false;F.kuester.zerfall(0);asche.visible=hat('npc.kuester.asche');
  papier.visible=false;kerzen.entzuende();if(bossWar&&hat('npc.kerze'))kerzen.loesche(3);
  F.oren.andenken(Q.quest()!==3);versetzen(bossWar);
 }
 function versetzen(nachher){umgezogen=nachher;const [x,z,ry]=ORTE[nachher?'osttor':'wachmann'],g=F.wachmann.gruppe;g.position.set(x,0,z);g.rotation.y=ry;F.wachmann.wache(nachher);sperre[0].disabled=nachher;sperre[1].disabled=!nachher;licht.wachmann.position.set(x+.5,.9,z+.8);}

 // ---------- Gespräche ----------
 function zeilen(name,phase){const d=DIALOGE[name][phase];return [...(d.alle||[]),...(name==='oren'&&phase==='nach'?d[Q.quest()===3?'gelernt':'offen']:[]),...(d[held()]||[]),...hinweise(name,phase)];}
 // Hinweise auf Funde abseits des Wegs (nur solange der Fund noch liegt)
 function hinweise(name,phase){if(phase==='tuer')return [];const l=[];
  if(name==='kerzenfrau'){if(!hat('ewig.2'))l.push('Südlich bei den Gruften glimmt etwas. Zwei halten dort Wache.');if(Q.bossTot()&&!hat('amulett.kerze'))l.push('Die dreizehnte Kerze steht neben mir. Nimm sie mit.');if(['seite.1','seite.2','seite.3','seite.4'].every(hat))l.push('Vier Seiten. Er hat sie alle eingeschlossen. Auch die Seinen.');}
  if(name==='wachmann'&&Q.bossTot()&&!hat('ewig.3'))l.push('Vor den drei Gräbern brennt etwas, seit er schläft.');
  if(name==='oren'&&!hat('trank.salz'))l.push('Am Altar der Kapelle liegt noch Salz. Die Toten brauchen es nicht mehr.');
  return l;}
 const phase=n=>Q.bossTot()&&(n!=='wachmann'||umgezogen)?'nach':hat('npc.'+n)?'wieder':'erst';
 function beginne(name,ph=phase(name),{laut=true}={}){
  gespraech={name,ph,zeilen:(q=>q.zuerst?q:[...zeilen(name,ph),...q])(Q.auftrag?.(name)||[]),i:0};letzte[name]=performance.now();if(laut)lautstark(name,.8);
  if(ph==='nach'){if(name==='kerzenfrau'&&!hat('npc.kerze')){kerzen.loesche(3);lautstark('kerzeaus',.9);Q.merken('npc.kerze');}if(name==='oren'&&!hat('npc.grab')){lautstark('grab',.8);Q.merken('npc.grab');}}
  zeige();return true;
 }
 function zeige(){const g=gespraech,letzteZeile=g.i>=g.zeilen.length-1;Q.blase(DIALOGE[g.name].titel,g.zeilen[g.i],!letzteZeile||!!g.weiter);F[g.name]?.rede(2.2);zeigt=g.name;if(letzteZeile&&g.ph==='erst'&&!hat('npc.'+g.name))Q.merken('npc.'+g.name);}
 // "Weiter" in der Sprechblase. true = hier erledigt
 function weiter(){if(!gespraech)return false;if(gespraech.i<gespraech.zeilen.length-1){gespraech.i++;zeige();return true;}const g=gespraech;gespraech=null;if(g.weiter)return false;Q.blaseZu();return true;}
 // Oren: erst seine eigenen Worte, danach die unveränderten Zeilen der Aufgabe "Der letzte Name"
 function oren(){
  if(!bereit)return false;if(gespraech?.name==='oren')return weiter();
  if(zeigt==='oren'&&Q.blaseOffen())return false;               // Aufgabe läuft schon in dieser Blase
  if(Q.quest()===2)return zeigt='oren',lautstark('oren',.8),F.oren.rede(2.2),false;
  beginne('oren');gespraech.weiter=Q.quest()!==3;if(gespraech.ph==='wieder'&&Q.quest()!==3){gespraech.zeilen=[gespraech.zeilen[orenZeit++%gespraech.zeilen.length]];}zeige();return true;
 }
 const abstand=(x,z)=>Math.hypot(ort.x-x,ort.z-z);
 function nahe(){
  if(!bereit||ort.x>14)return null;
  if(papier.visible&&papierFall<0&&abstand(papier.position.x,papier.position.z)<1.9)return {id:'papier',label:'Aufheben'};
  for(const n of ['kerzenfrau','wachmann']){const g=F[n].gruppe;if(abstand(g.position.x,g.position.z)<NAH[n]&&!(n==='wachmann'&&Q.kampf()))return {id:n,label:'Ansprechen',titel:DIALOGE[n].titel};}
  if(asche.visible&&Q.kapelle.inside&&!F.kuester.gruppe.visible&&abstand(asche.position.x,asche.position.z)<1.7)return {id:'kuester',label:'Lauschen',titel:'Asche'};
  return null;
 }
 function ansprechen(n){if(n.id==='papier')return listeZeigen();if(n.id==='kuester')beginne('kuester',Q.bossTot()?'nach':'wieder');else beginne(n.id);}
 // Darf die Sprechblase offen bleiben?
 function imGespraech(){if(!gespraech)return false;const g=gespraech.name;if(g==='kuester')return abstand(ORTE.kuester[0],Q.kapelle.inside?ORTE.kuester[1]:Q.tuerZ)<4.2;if(g==='oren')return false;const q=F[g].gruppe.position;return abstand(q.x,q.z)<NAH[g]+.9;}

 // ---------- Garrans Totenliste ----------
 function listeZeigen(){
  papier.visible=false;lautstark('papier',.9);const l=TOTENLISTE[held()],bild=document.createElement('canvas');listeMalen(bild,l.name);document.fonts?.load('78px "Pirata One"').then(()=>listeMalen(bild,l.name)).catch(()=>{});
  Q.fenster(TOTENLISTE.titel,TOTENLISTE.alle.join('\n'),bild,()=>Q.fenster(TOTENLISTE.titel,l.text.join('\n'),bild,()=>{Q.merken('npc.liste');versetzen(true);glocke=1.1;}));
 }
 function text(){return hat('npc.liste')?[TOTENLISTE.titel,'Jede Zeile ist durchgestrichen, nur die letzte nicht. In frischer Tinte: '+TOTENLISTE[held()].name+'. Wer das geschrieben hat, weiß niemand.']:null;}

 function tick(dt,p,aktiv){
  ort.copy(p);if(!bereit)return;const jetzt=performance.now();
  if(!Q.blaseOffen()){gespraech=null;zeigt='';}
  if(gespraech&&gespraech.name!=='oren'&&!imGespraech()){gespraech=null;Q.blaseZu();}
  const west=ort.x<24;blick.set(ort.x,ort.y+1.6,ort.z);
  for(const n of ['kerzenfrau','wachmann','kuester']){const f=F[n],g=f.gruppe,d=abstand(g.position.x,g.position.z);if(n!=='kuester')g.visible=west&&d<17;if(!g.visible){licht[n].intensity=0;continue;}
   f.schritt(dt,{blick});const l=licht[n];l.intensity=l.userData.soll*(n==='kuester'?1:.94+.06*Math.sin(jetzt*.009+g.position.x));
   // Leises Lebenszeichen beim Näherkommen
   if(aktiv&&n!=='kuester'&&d<6.5&&!gespraech&&!Q.kampf()&&jetzt-(letzte[n]??-1e9)>26000+n.length*700){letzte[n]=jetzt;lautstark(n,.45);}}
  if(F.kerzenfrau.gruppe.visible){kerzen.schritt(dt);const fl=F.kerzenfrau.gelenke.flamme;if(fl)fl.getWorldPosition(licht.kerzenfrau.position).add({x:0,y:.1,z:.25});}
  if(ort.x<-120&&aktiv&&abstand(ORTE.oren[0],ORTE.oren[1])<6.5&&!gespraech&&jetzt-(letzte.oren??-1e9)>31000){letzte.oren=jetzt;lautstark('oren',.4);}
  if(!aktiv)return;
  // Küster: Stimme hinter der Tür, beim ersten Öffnen seine Gestalt
  const k=Q.kapelle,vorTuer=abstand(Q.tuerX,Q.tuerZ);
  if(k.door&&!hat('npc.kuester.asche')){
   if(!k.open&&!k.inside&&vorTuer<2.9){if(!gespraech&&!Q.blaseOffen()&&!hat('npc.kuester')&&!warten){beginne('kuester','erst');warten=1;}}else if(vorTuer>5)warten=0;
   if(k.open&&vorTuer<6){Q.merken('npc.kuester');Q.merken('npc.kuester.asche');const f=F.kuester;f.zerfall(0);f.gruppe.visible=true;f.sek=0;gespraech={name:'kuester',ph:'tuer',zeilen:zeilen('kuester','tuer'),i:0};zeige();lautstark('kuester',1);}
  }
  const f=F.kuester;if(f.gruppe.visible){const vor=f.sek??0;f.sek=vor+dt;if(vor<2.3&&f.sek>=2.3){f.zerfalle(3.2);lautstark('zerfall',.9);}if(f.sek>3.4)asche.visible=true;licht.kuester.intensity*=Math.max(0,1-Math.max(0,f.sek-2.3)/3);if(f.sek>6.4){f.gruppe.visible=false;licht.kuester.intensity=0;}}
  // Folgen von Garrans Tod
  const tot=Q.bossTot();
  if(tot&&!papier.visible&&!hat('npc.liste')&&ort.x<14){const b=Q.bossOrt();papier.position.set(b.x-1.15,.05,b.z+.75);papier.visible=true;if(bossWar===false)papierFall=0;bossWar=true;}
  if(papierFall>=0){papierFall+=dt/1.7;const u=Math.min(1,papierFall),h=1-u;papier.position.y=.05+1.35*h*h;papier.rotation.set(-Math.PI/2+Math.sin(u*11)*.55*h,Math.sin(u*8)*.4*h,.5+h*1.4);if(u>=1){papierFall=-1;lautstark('papier',.5);}}
  if(tot&&!umgezogen&&(ort.x>27||ort.x<-33))versetzen(true);
  if(glocke>0&&(glocke-=dt)<=0){glocke=-1;if(!hat('npc.glocke')){lautstark('glocke',.95);Q.merken('npc.glocke');Q.melden('Eine gesprungene Glocke schlägt. Einmal. Am Osttor steht jemand Wache.');}}
  Q.grab(tot,Q.quest()===3);
 }
 // Im Ladebildschirm alles einmal zeigen, damit Shader und Bilder bereit sind
 function probe(an){if(!bereit)return;Q.grab(an||Q.bossTot(),Q.quest()===3);if(an){for(const g of figuren){g.userData.war=g.visible;g.visible=true;}}else for(const g of figuren)if('war' in g.userData){g.visible=g.userData.war;delete g.userData.war;}}
 return {vorab,neu,tick,nahe,ansprechen,weiter,oren,imGespraech,probe,text,figuren,F,ORTE,versetzen,get stimme(){return gespraech?.name==='kuester'&&!Q.kapelle.inside;},get bereit(){return bereit;},get papier(){return papier;},get gespraech(){return gespraech;}};
}
