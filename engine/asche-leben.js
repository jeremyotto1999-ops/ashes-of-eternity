// Was in den Aschefeldern außer Gegnern noch da ist (Gebiet 4, Entwurf): Truhen, Wege, Lohn der Bosse, die Stelle des 2. Siegels.
// Wird von wald-leben.js aufgerufen, sobald der Held hinter x = 660 steht.
import {ORTE,AB} from './asche-plan.js';
import {ASCHE_BOSSE} from './asche-gegner.js';
import {aschePferd} from './asche-pferd.js';
const {hypot,sin,cos,min,max,PI}=Math;
export const EINGANG=[702.4,.4],AUSGANG_WALD=[617.6,.2],STELLE=[908,-12.6];
const [T1,T2,T3,T4]=ORTE.truhen;
// Kennung, x, z, Name, Asche, Splitter, Sorte. Reihenfolge und Kennungen nie ändern (Spielstände)
export const TRUHEN_ASCHE=[
 ['asche.wagen',T1[0],T1[1],'Letzte Ladung',760,4,'eisen'],
 ['asche.graeber',T2[0],T2[1],'Kiste der Totengräber',820,5,'alt'],
 ['asche.graben',T3[0],T3[1],'Feldpost',700,4,'eisen'],
 ['asche.lazarett',T4[0],T4[1],'Truhe der Krankenschwestern',900,6,'selten'],
];
export function ascheLeben(T,Q){
 const g=new T.Group();g.name='Aschefelder-Leben';Q.scene.add(g);const {hat,merken}=Q;let uhr=0,pruef=1,heim=false,stein=null,schein=null,taktT=0;const offen={};
 const pferd=Q.pferd?aschePferd(T,{...Q,...Q.pferd}):null;
 // Der Gelübdestein: hier wartet das 2. Siegel. Er steht erst da, wenn Ysolde ruht
 function bauen(){if(stein)return;
  const c=document.createElement('canvas');c.width=128;c.height=256;const q=c.getContext('2d');q.fillStyle='#000';q.fillRect(0,0,128,256);q.strokeStyle='#ff9a4a';q.lineCap='round';q.shadowColor='#ff6a1e';q.shadowBlur=9;q.lineWidth=4;
  for(let i=0;i<9;i++){const y=34+i*20;q.beginPath();q.moveTo(34+((i*13)%11),y);q.lineTo(94-((i*17)%23),y+((i*7)%5)-2);q.stroke();}q.lineWidth=5;q.beginPath();q.arc(64,222,13,.4,5.6);q.stroke();const karte=new T.CanvasTexture(c);karte.colorSpace=T.SRGBColorSpace;
  const f=new T.BoxGeometry(.92,1.75,.26,3,6,1),p=f.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),o=max(0,(y-.5)/.4);p.setXYZ(i,x*(1-.32*o*o)+.03*sin(y*7+z*9),y+.04*sin(x*8),z+.02*sin(x*11+y*5));}f.computeVertexNormals();f.translate(0,.80,0);
  stein=new T.Mesh(f,new T.MeshStandardMaterial({color:0x4b4742,roughness:.72,emissive:0xffffff,emissiveMap:karte,emissiveIntensity:.0,name:'Gelübdestein'}));stein.castShadow=stein.receiveShadow=true;stein.name='Gelübdestein';g.add(stein);
  schein=new T.Sprite(new T.SpriteMaterial({map:Q.glanz(),color:0xff8a3a,transparent:true,opacity:.0,depthWrite:false,blending:T.AdditiveBlending}));schein.scale.setScalar(2.2);g.add(schein);
  const [x,z]=STELLE,y=Q.boden(x,z);stein.position.set(x,y,z);stein.rotation.set(-.07,.12,.03);schein.position.set(x,y+.85,z+.35);stein.visible=schein.visible=false;}
 const da=()=>Q.siegel.offen(2);
 function nahe(q){const n=(x,z,d)=>hypot(q.x-x,q.z-z)<d;if(Q.kampf())return null;
  if(q.x<AB)return null;
  if(!Q.vorschau()&&q.x<701.3)return {id:'asche-heim',label:'Zurück in den Wald'};
  if(q.x>939.4)return {id:'asche-ende',label:'Weitersehen'};
  const h=pferd?.nahe(q);if(h)return h;
  if(da()&&n(STELLE[0],STELLE[1]+.6,2.3))return {id:'asche-siegel',label:'Berühren'};
  return null;}
 function nutze(a){
  if(a.id.startsWith('asche-pferd'))return pferd?.nutze(a);
  if(a.id==='asche-heim'||a.id==='asche-hin'){if(heim)return;heim=true;Q.reise(a.id==='asche-hin'?EINGANG:AUSGANG_WALD,a.id==='asche-hin'?1:-1).finally(()=>heim=false);return;}
  if(a.id==='asche-siegel'){Q.klang('ysolde_chor',.35,...STELLE);
   if(Q.siegel.stand(2)==='bereit')return Q.siegel.nehmen(2);
   Q.sagen('Der Gelübdestein',Q.siegel.stand(2)==='erhalten'?'Dein Zeichen steht darin. Es ist noch warm.':'Viele Zeilen stehen darin, jede ein Versprechen. Alle sind eingelöst.\n\nGanz unten ist Platz für ein Zeichen. Der Stein ist warm, aber er antwortet dir noch nicht.',[['Zurücktreten',null]],'VOR DEM GELÜBDEBAUM');return;}
  if(a.id==='asche-ende')Q.sagen('Der Weg zum Archiv',hat('asche.ysolde')?'Der Regen wird dünner. Zwischen den Hügeln liegt ein langes Dach ohne Fenster, und darunter brennen Kerzen.\n\nDer Weg geht weiter. Heute noch nicht.':'Hinter den Hügeln ist es trocken. Aber der Regen kennt dich noch.',[['Umkehren',null]],'WO DER REGEN ENDET');}
 // Lohn der Bosse. Ging das Spiel zwischen Tod und Lohn zu, reicht tick ihn nach
 function sieg(art){if(hat('asche.'+art))return;merken('asche.'+art);if(art==='ysolde')Q.siegel.oeffnen(2);Q.lohn(art);if(art==='ysolde'&&Q.siegel.stand(2)==='bereit')setTimeout(()=>Q.siegel.nehmen(2),6500);}
 function tick(dt,q){const an=q.x>AB;g.visible=an;if(!an){if(pferd?.gruppe.children.length)pferd.freigeben();return;}uhr+=dt;bauen();pferd?.tick(dt,q);
  if(!hat('asche.da')&&!Q.vorschau()&&q.x>698)merken('asche.da');
  if((pruef-=dt)<=0){pruef=1;for(const a of ASCHE_BOSSE)if(a!=='ysolde3'&&Q.besiegt(a==='ysolde'?'ysolde3':a)&&!hat('asche.'+a)&&(offen[a]=(offen[a]||0)+1)>18)sieg(a);}
  const s=da();stein.visible=schein.visible=s&&hypot(q.x-STELLE[0],q.z-STELLE[1])<30;if(s){taktT+=dt;stein.material.emissiveIntensity=.62+.22*sin(uhr*1.3)+.08*sin(uhr*7.1);schein.material.opacity=.20+.06*sin(uhr*1.3);}
 }
 function probe(an){bauen();stein.visible=schein.visible=an;g.visible=an||g.visible;}
 return {pferd,BOSSE:new Set(ASCHE_BOSSE),gruppe:g,nahe,nutze,sieg,tick,probe,personen:()=>[],neu(){heim=false;for(const k in offen)delete offen[k];}};
}
