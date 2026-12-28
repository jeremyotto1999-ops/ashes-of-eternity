// Ysolde, Mutter der Gelübde (Entwurf): Hauptboss der Aschefelder, vierter Boss.
// Sie versprach jedem Verwundeten, dass er nicht leiden muss. Behüten und Gelübde: Wer den richtigen Augenblick abwartet, gewinnt.
// Erste Gestalt: Hirtenstab, Glocke, Streifen, Seile, Schweigegelübde. Zweite Gestalt: ohne Schleier, die Gelübde im Reif brennen.
import {ORTE} from './asche-plan.js';
import {buehne,wandel} from './ysolde-buehne.js';
import {YWANDEL} from './ysolde-stoff.js';
const {sin,cos,hypot,min,max,atan2,random,PI,round,floor,abs}=Math,[OX,OZ,OR]=ORTE.ysolde;
export const YSOLDE_ART={ysolde:{name:'Ysolde, Mutter der Gelübde',hp:3800,h:4.0,v:2.0,vz:1.6,steht:16,asche:3000}};
export const YSOLDE_ANGRIFF={ysolde:{
 Attack:{r:4.9,w:1.2,s:46,l:.7,bis:5.2,k:.8,rat:'Weiter Bogen · zurückweichen!'},
 Doppel:{r:4.6,w:.7,s:44,s2:50,l:.9,bis:5.0,k:.9,rat:'Erst oben, dann quer · zweimal ausweichen!'},
 Band:{r:0,w:0,s:40,l:0,ab:4.0,bis:15,k:.8,rat:'Streifen in Bahnen · zwischen sie stellen!',fern:true},
 Glocke:{r:0,w:0,s:38,l:0,ab:0,bis:11,k:.9,rat:'Glockenschlag · durch jede Welle ausweichen!',fern:true},
 Seile:{r:0,w:0,s:30,l:0,ab:0,bis:15,k:.7,rat:'Seile aus dem Boden · in Bewegung bleiben!',fern:true},
 Schwur:{r:0,w:0,s:62,l:0,k:.4,rat:'Schweigegelübde · jetzt nicht zuschlagen!',fern:true},
 Antwort:{r:5.4,w:PI,s:62,l:0,k:.7,rat:'Gebrochenes Gelübde!'},
 Umarmen:{r:3.0,w:.8,s:58,l:4.4,ab:3.0,bis:8.5,k:1.5,rat:'Sie will dich halten · zur Seite!'},
 Rufen:{r:0,w:0,s:48,l:0,ab:0,bis:16,k:.7,rat:'Totenglocken fallen · weg von den Zeichen!',fern:true},
 Schwinge:{r:6.4,w:.62,s:40,l:0,ab:0,bis:6.6,k:1.0,rat:'Verkohlte Schwingen · zur Seite!'},
 Litanei:{r:0,w:0,s:44,l:0,k:1.2,clip:'Glocke',rat:'Drei Schläge, drei Kreise · Lücke suchen!',fern:true},
}};
export const YSOLDE_ORT=['ysolde',OX+3.4,OZ,{ry:-PI/2}];
export function ysolde(T,K){
 const {api,setze,geh,klang,dauer,trifft,beginne,kreis,bahn,ring,platz,ablauf,treffe,glatt,drin,schritt}=K,V=T.Vector3,X=YSOLDE_ANGRIFF.ysolde,held=()=>api.held().position,bod=(x,z)=>api.boden(x,z);
 const B=buehne(T,K,[OX,OZ,OR]),W=wandel(T),Y3=K.Y3;K.Y3k.B=B;let wan=0;
 const P={streifen:[],seile:[],glut:[],tuch:null,kranz:null};let g=null,uhr=0,wer=null;const dummy=new T.Object3D(),frei=l=>l.find(o=>o.userData.t<0),aus=o=>{o.visible=false;o.userData.t=-1;};
 const bild=(b,h,z)=>{const c=document.createElement('canvas');c.width=b;c.height=h;z(c.getContext('2d'),b,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 function bauen(gruppe){g=gruppe;
  // Streifen mit Schrift, der über den Boden schießt
  const schrift=bild(64,512,(q,b,h)=>{q.fillStyle='#a5977a';q.fillRect(0,0,b,h);for(let i=0;i<200;i++){q.fillStyle=`rgba(${i%2?'70,50,30':'215,200,165'},.10)`;q.fillRect(random()*b,random()*h,random()*30,1+random()*8);}q.fillStyle='#2b1712';for(let y=12;y<h-8;y+=17){let x=8;while(x<b-10){const w=4+random()*10;q.fillRect(x,y+random()*2,min(w,b-8-x),5);x+=w+4;}}});
  const sg=new T.PlaneGeometry(1,1,1,18);sg.rotateX(-PI/2);sg.translate(0,0,.5);{const p=sg.attributes.position;for(let i=0;i<p.count;i++){const z=p.getZ(i);p.setY(i,.10*sin(z*17)+.05*p.getX(i)*sin(z*9));}sg.computeVertexNormals();}
  const sm=new T.MeshStandardMaterial({map:schrift,roughness:.9,side:T.DoubleSide,name:'Gelübde'});for(let i=0;i<10;i++)P.streifen.push(new T.Mesh(sg,sm));
  // Seile: drei verdrehte Stränge, die aus dem Boden greifen
  const teile=[];for(let k=0;k<4;k++){const w=k*PI/2+.4,pk=[];for(let i=0;i<=6;i++){const t=i/6;pk.push(new V(cos(w+t*1.5)*(.95-.62*t*t),1.7*sin(t*1.9),sin(w+t*1.5)*(.95-.62*t*t)));}teile.push(new T.TubeGeometry(new T.CatmullRomCurve3(pk),12,.055,5,false));}
  const ges=teile.reduce((n,t)=>n+t.attributes.position.count,0),pos=new Float32Array(ges*3),nor=new Float32Array(ges*3),ix=[];let o0=0;for(const t of teile){pos.set(t.attributes.position.array,o0*3);nor.set(t.attributes.normal.array,o0*3);for(const i of t.index.array)ix.push(i+o0);o0+=t.attributes.position.count;t.dispose();}
  const rg=new T.BufferGeometry();rg.setAttribute('position',new T.BufferAttribute(pos,3));rg.setAttribute('normal',new T.BufferAttribute(nor,3));rg.setIndex(ix);const rm=new T.MeshStandardMaterial({color:0x6d5c45,roughness:.95,name:'Seil'});for(let i=0;i<7;i++)P.seile.push(new T.Mesh(rg,rm));
  // Brennende Gelübde im Reif: fünf weiche Lichter
  const gm=new T.SpriteMaterial({map:api.glanz(),color:0xff7a2a,transparent:true,opacity:.9,depthWrite:false,blending:T.AdditiveBlending});for(let i=0;i<5;i++)P.glut.push(new T.Sprite(gm));
  // Der Schleier, wenn er fällt
  const tg=new T.PlaneGeometry(1.1,1.3,6,7);{const p=tg.attributes.position;for(let i=0;i<p.count;i++)p.setZ(i,.14*sin(p.getX(i)*6+p.getY(i)*2)+.08*cos(p.getY(i)*5));tg.computeVertexNormals();}
  P.tuch=new T.Mesh(tg,new T.MeshStandardMaterial({color:0x8b867c,roughness:.95,side:T.DoubleSide,name:'Schleier'}));
  // Schweigegelübde: heller Schriftkreis um sie, solange es gilt
  const kb=bild(256,256,(q,n)=>{q.strokeStyle=q.fillStyle='#fff';q.lineWidth=3;for(const r of [.48,.38]){q.beginPath();q.arc(n/2,n/2,n*r,0,7);q.stroke();}for(let i=0;i<34;i++){q.save();q.translate(n/2,n/2);q.rotate(i/34*2*PI);const l=4+((i*7)%9);q.fillRect(-l/2,-n*.45,l,4);q.fillRect(-l/3,-n*.42,l*.7,4);q.restore();}});
  const kg=new T.PlaneGeometry(2,2);kg.rotateX(-PI/2);P.kranz=new T.Mesh(kg,new T.MeshBasicMaterial({map:kb,color:0xe8dcc2,transparent:true,opacity:0,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-6}));
  for(const l of [P.streifen,P.seile,P.glut,[P.tuch,P.kranz]])for(const o of l){o.visible=false;o.userData.t=-1;o.userData.ohneSchatten82=true;o.renderOrder=o.isSprite?7:o===P.kranz?3:0;g.add(o);}B.bauen(g);}
 const alle=()=>[...P.streifen,...P.seile,...P.glut,P.tuch,P.kranz];
 function leer(){if(!g)return;B.leer();wan=0;if(YWANDEL.u)YWANDEL.u.an.value=0;for(const o of alle())aus(o);wer=null;}
 function probe(an,o){B.probe(an);for(const m of alle()){m.visible=an;if(an)m.position.set(o.x,o.y+.1,o.z);}}
 const knochen=(e,n)=>{const w=api.figur?.(e.g);if(!w)return null;const u=e.g.userData;if(u.kn82w!==w){u.kn82={};u.fl82=null;u.kn82w=w;}if(!u.kn82[n]){let b=null;w.traverse(o=>{if(o.isBone&&o.name===n)b=o;});u.kn82[n]=b;}return u.kn82[n];};

 function streifen(x,z,w,L,s,T0){bahn(x,z,w,L,.62,T0,()=>{const o=frei(P.streifen);if(o){Object.assign(o.userData,{t:0,L,w});o.position.set(x,bod(x,z)+.55,z);o.rotation.y=w;o.scale.set(.42,1,.01);o.visible=true;}const q=held(),dx=q.x-x,dz=q.z-z,l=dx*sin(w)+dz*cos(w),r=abs(dx*cos(w)-dz*sin(w));if(l>0&&l<L&&r<.62&&api.treffbar())api.schaden(s,new V(x,q.y,z));},['schrift','geluebde']);}
 function seil(x,z,s,T0,r=1.35){kreis(x,z,r,T0,()=>{const o=frei(P.seile);if(o){o.userData.t=0;o.position.set(x,bod(x,z)-.05,z);o.rotation.y=random()*6.28;o.visible=true;}api.wirbel?.(x,bod(x,z),z,7,.8);api.klang2('ysolde_seil',.30,x,z);if(treffe(x,z,r,s))api.netz(1.2);},['wurzel','geluebde']);}

 function tick(dt,u){uhr=u;if(!g)return;const q=held();B.tick(dt,q);
  for(const o of P.streifen){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=min(1,u.t/.13),z=glatt((u.t-.5)/.35);o.scale.z=max(.01,u.L*v*(1-z));o.scale.x=.42*(1-.6*z);if(u.t>.85)aus(o);}
  for(const o of P.seile){const u=o.userData;if(u.t<0)continue;u.t+=dt;const v=min(1,u.t/.16),z=glatt((u.t-.9)/.45);o.scale.set(1-.25*v,max(.01,v*(1-z)),1-.25*v);o.rotation.y+=dt*.5*(1-v);if(u.t>1.4)aus(o);}
  if(P.tuch.userData.t>=0){const o=P.tuch,u=o.userData;u.t+=dt;const b=bod(o.position.x,o.position.z)+.06;if(o.position.y>b){o.position.x+=dt*(1.7+sin(u.t*2));o.position.z+=dt*.5*sin(u.t*1.3);o.position.y+=dt*(u.t<.5?1.1:-1.0-.3*sin(u.t*4));o.rotation.x=-.4-1.1*min(1,u.t/2.4)+.3*sin(u.t*3);o.rotation.z=.6*sin(u.t*1.8);}else{o.position.y=b;o.rotation.x=-PI/2;}if(u.t>24)aus(o);}
  const e=wer,z=e?.n82,nackt=!!(z&&(z.zwei||z.schleierweg)),lebt=e&&e.g.visible&&e.life>0;
  if(e?.g){const b=knochen(e,'schleier');if(b)b.scale.setScalar(nackt?.001:1);}
  // Ihr Wandel: erst die Risse, dann die Schwingen. Je weniger Leben, desto weiter
  {const n=wer?.n82,zielW=lebt&&n?.zwei?.62+.30*(1-e.life/(e.hp*.52)):lebt&&n?.z==='phase'?.66*glatt((n.t-1.4)/3.6):e&&e.life<=0&&wan>.05?.9:0;wan+=max(-dt*.5,min(dt*.45,zielW-wan));if(YWANDEL.u)YWANDEL.u.an.value=wan;
   if(e?.g&&(wan>.01||e.g.userData.fl82)){const s=n?.z==='angriff'&&n.name==='Schwinge'?(n.t<.84?-glatt(n.t/.6):n.t<1.05?-1+2.2*glatt((n.t-.84)/.16):1.2*(1-glatt((n.t-1.1)/.8))):n?.z==='phase'&&n.t>3.6&&n.t<6?-.8*glatt((n.t-3.6)/.5)*(1-glatt((n.t-5)/1)):0;W.stellen(e,knochen,lebt||e.g.visible?glatt((wan-.30)/.36):0,uhr,s);}}
  if(lebt&&nackt){const namen=['reif_l','reif_r','reif_o','reif_l','reif_r'];P.glut.forEach((o,i)=>{const b=knochen(e,namen[i]);if(!b)return;b.getWorldPosition(o.position);o.position.y+=(i>2?-.34:.06)+.03*sin(uhr*9+i);o.visible=true;o.userData.t=0;const st=z.z==='phase'?glatt((z.t-3.7)/1.6):1;o.scale.setScalar((.34+.09*sin(uhr*13+i*2.3)+.05*sin(uhr*29+i))*st+.001);});if(random()<dt*5)api.gluehen?.(e.g.position.x,e.g.position.z,1);}
  else for(const o of P.glut)if(o.userData.t>=0)aus(o);
  // Schweigegelübde
  const k=P.kranz,an=lebt&&z.z==='angriff'&&z.name==='Schwur'&&z.t<2.95;if(an){k.visible=true;k.userData.t=0;k.position.set(e.g.position.x,bod(e.g.position.x,e.g.position.z)+.24,e.g.position.z);k.scale.setScalar(2.5+.1*sin(uhr*4));k.rotation.y+=dt*.35;k.material.opacity=.75*glatt(z.t/.5)*(1-glatt((z.t-2.6)/.35));}else if(k.userData.t>=0)aus(k);
 }
 const im=q=>hypot(q.x-OX,q.z-OZ);
 function bemerkt(){return im(held())<OR-3.2;}
 function wecken(e,z){wer=e;setze(z,'kino','Lauer');}
 function ruhe(e){if(!Y3||Y3.ruhig())B.leer();wan=0;if(YWANDEL.u)YWANDEL.u.an.value=0;if(Y3?.ruhig())Y3.stimmung(0);if(e.g.userData.fl82)for(const m of e.g.userData.fl82)m.visible=false;for(const o of alle())if(o)aus(o);api.kampf?.('ysolde',false);e.g.visible=true;const b=knochen(e,'schleier');if(b)b.scale.setScalar(1);}

 function vor(e,z,dt,busy,d){wer=e;const a=e.g.position,q=held();
  if(z.z==='kino'){z.fest=true;
   if(!z.g0){z.g0=1;z.k=0;api.stille?.();api.kampf?.('ysolde',true,true);api.blick?.(new V(a.x,a.y+2.6,a.z),10,.6);B.herab();api.vorladen?.('ysolde3');api.klang2('ysolde_chor',.35,a.x,a.z);}
   if(!z.k){if(z.g0<2&&z.t>1.5){z.g0=2;api.untertitel?.('Wieder einer, der nicht schlafen kann.');}if(z.t<3.7)return true;z.k=1;api.untertitel?.('');geh(z,'Auftritt',1);z.t=0;}
   if(z.k<2&&z.t>1.2){z.k=2;api.klang2('ysolde_chor',.5,a.x,a.z);api.untertitel?.('Leg dich hin. Es ist gleich vorbei.');}
   if(z.t>1.6&&z.t<3.6)api.dreh(e.g,q.x,q.z,dt*.9);
   if(z.k<3&&z.t>3.96){z.k=3;api.klang2('ysolde_glocke',.9,a.x,a.z);api.beben(.5);B.laeuten(1.6);api.welle(a,0xcdbf9f,9);api.wirbel?.(a.x,a.y,a.z,24,2);for(let i=0;i<8;i++){const o=frei(P.streifen);if(o){const w=(i+.5)/8*2*PI;Object.assign(o.userData,{t:0,L:7.5,w});o.position.set(a.x+sin(w)*.8,bod(a.x,a.z)+.6,a.z+cos(w)*.8);o.rotation.y=w;o.scale.set(.42,1,.01);o.visible=true;}}api.titel?.('YSOLDE','Mutter der Gelübde');api.kampf?.('ysolde',true);}
   if(z.t>dauer(e,'Auftritt')){z.fest=false;z.kalt=.5;z.hx=a.x;z.hz=a.z;z.schwur=11;z.seile=8;z.ruf=3.5;z.folge=0;setze(z,'gang','Idle');}return true;}
  if(z.z==='phase'){z.fest=true;
   if(!z.p0){z.p0=true;api.stille?.();api.blick?.(new V(a.x,a.y+2.4,a.z),6.4,.7);klang(e,'weh',.5,.9);}
   if(!z.p1&&z.t>2.1){z.p1=true;api.untertitel?.('Ich habe es ihnen versprochen.');}
   if(!z.p2&&z.t>3.6){z.p2=true;z.schleierweg=true;const h=knochen(e,'Head');P.tuch.visible=true;P.tuch.userData.t=0;P.tuch.scale.setScalar(1);if(h)h.getWorldPosition(P.tuch.position);else P.tuch.position.set(a.x,a.y+2,a.z);api.klang2('ysolde_wandel',1,a.x,a.z);api.klang2('ysolde3_schwingen',.7,a.x,a.z);api.beben(.6);B.feuer(.8);B.laeuten(1.4);Y3?.stimmung(.42,0,a.x-OX,a.z-OZ);api.einschlag?.(a.x,a.y,a.z,2.6);api.wirbel?.(a.x,a.y,a.z,24,1.9);api.gluehen?.(a.x,a.z,16);ring(a.x,a.z,0,12,9,{life:0},['schrift','glut']);}
   if(!z.p3&&z.t>4.6){z.p3=true;api.titel?.('DAS LETZTE GELÜBDE','Ohne Schleier sieht sie jeden');api.untertitel?.('Allen.');}
   if(z.t>=dauer(e,'Phase')-.05){z.fest=false;z.zwei=true;z.eil=1.14;z.kalt=.25;z.lit=6;z.schwur=14;z.seile=9;z.ruf=2;z.schw=0;setze(z,'gang','Idle');}return true;}
  for(const k of ['schwur','seile','lit','arm','ruf','schw'])if(z[k]>0)z[k]-=dt;
  // Gelübde gehalten: Sie hat sich verausgabt, jetzt ist sie offen
  if(z.z==='angriff'&&z.name==='Schwur'){e.recover541=false;if(!z.offen&&z.t>=2.95){z.offen=true;setze(z,'taumel','Taumel');api.untertitel?.('');api.klang2('ysolde_seil',.5,a.x,a.z);}return undefined;}
  if(z.z==='gang')z.offen=false;
  if(z.z==='gang'&&!z.zwei&&e.life<e.hp*.52){setze(z,'phase','Phase');return true;}
  return undefined;}
 function waehle(e,z,d){const geht=n=>d<X[n].bis&&d>=(X[n].ab||0),v=e.life/e.hp;
  if(!(z.schwur>0)&&v<.93&&d<6.5){z.schwur=z.zwei?21:17;return 'Schwur';}
  if(z.zwei&&!(z.lit>0)&&d<9){z.lit=19;return 'Litanei';}
  if(!(z.ruf>0)&&z.folge>0){z.ruf=z.zwei?13:16;return 'Rufen';}
  if(z.zwei&&!(z.schw>0)&&geht('Schwinge')){z.schw=6.5;return 'Schwinge';}
  if(!(z.seile>0)){z.seile=z.zwei?9:12;return 'Seile';}
  z.folge=(z.folge||0)+1;const f=z.folge;
  if(z.zwei){if(geht('Umarmen')&&f%3!==0)return 'Umarmen';if(d>6)return f%2?'Band':'Umarmen';if(geht('Doppel'))return f%3===1?'Attack':f%3===2?'Doppel':d<3.6?'Glocke':'Doppel';return null;}
  if(d>5.6)return geht('Band')&&f%2?'Band':geht('Glocke')&&d<8?'Glocke':null;
  return f%4===0?'Glocke':f%2?'Attack':'Doppel';}
 function weg(e,z,d){const a=e.g.position,q=held();if(z.zwei){if(z.kalt>.3&&d<5){const F=platz(e,atan2(a.x-q.x,a.z-q.z)+.9,5);if(F)return [F[0],F[1],2.6,0];}return [q.x,q.z,d>6?3.3:2.5,3.3];}
  if(z.kalt>.25&&d<6.5){const F=platz(e,atan2(a.x-q.x,a.z-q.z)+.55,5.6);if(F)return [F[0],F[1],1.5,0];}return [q.x,q.z,d>7?2.5:1.8,3.9];}
 function schlag(e,z,zweiter){const a=e.g.position,q=held(),n=z.name,v=z.a,w=z.winkel,d=hypot(q.x-a.x,q.z-a.z),zwei=z.zwei;
  if(n==='Schwur')return;
  // Totenglocken: eine auf den Helden, die übrigen dahin, wo man gern hinläuft
  if(n==='Rufen'){klang(e,'ruf',.5);B.laeuten(.8);const m=zwei?5:3,w0=random()*6.28;for(let i=0;i<m;i++)setTimeout(()=>{if(e.life<=0||!drin()||z.z==='taumel')return;const p=held(),R=i?3.4:0,w1=w0+i*2*PI/(m-1);let x=p.x+sin(w1)*R,y=p.z+cos(w1)*R;const l=hypot(x-OX,y-OZ);if(l>OR-1.6){x=OX+(x-OX)/l*(OR-1.6);y=OZ+(y-OZ)/l*(OR-1.6);}B.glocke(x,y,v.s,1.05,zwei?11:9);},i*230);return;}
  if(n==='Band'){klang(e,'hieb',.45);const w0=atan2(q.x-a.x,q.z-a.z),k=zwei?[-.62,-.31,0,.31,.62]:[-.34,0,.34];for(const o of k)streifen(a.x+sin(w0)*.8,a.z+cos(w0)*.8,w0+o,13,v.s,.62);if(zwei)setTimeout(()=>{if(e.life<=0||z.z==='taumel'||!drin())return;const p=held(),w1=atan2(p.x-a.x,p.z-a.z);for(const o of [-.46,-.155,.155,.46])streifen(a.x+sin(w1)*.8,a.z+cos(w1)*.8,w1+o,13,v.s,.60);},820);return;}
  if(n==='Glocke'||n==='Litanei'){api.klang2('ysolde_glocke',.85,a.x,a.z);api.beben(.25);B.laeuten(1);api.welle(a,0xcdbf9f,2.4);
   // Jede stehende Glocke antwortet: ein Kreis um sie
   B.stehende().slice(0,4).forEach(([x,y],i)=>setTimeout(()=>{if(e.life>0&&drin())kreis(x,y,2.5,.9,()=>{treffe(x,y,2.5,v.s*.8);api.klang2('ysolde_glocke',.4,x,y);api.wirbel?.(x,bod(x,y),y,8,1.1);if(zwei)api.gluehen?.(x,y,6);},['schrift','geluebde']);},260+i*120));}
  if(n==='Glocke'){const m=zwei?3:2;for(let i=0;i<m;i++)setTimeout(()=>{if(e.life>0&&drin()&&z.z!=='taumel')ring(a.x,a.z,v.s,13,6.6,e,['schrift','geluebde']);},i*640);return;}
  if(n==='Litanei'){ // drei Kreise von innen nach außen, dazwischen steht man sicher
   [[0,3.0],[1,6.0],[2,9.0]].forEach(([i,R])=>setTimeout(()=>{if(e.life<=0||!drin()||z.z==='taumel')return;if(i)api.klang2('ysolde_glocke',.6,a.x,a.z);const nr=i===0?4:i===1?6:9,w1=random()*6.28;for(let k=0;k<nr;k++){const x=a.x+sin(w1+k*2*PI/nr)*R,y=a.z+cos(w1+k*2*PI/nr)*R;if(!api.versperrt(x,y))kreis(x,y,1.55,.95,()=>{treffe(x,y,1.55,v.s,a);api.wirbel?.(x,bod(x,y),y,5,.8);if(k%3===0)api.gluehen?.(x,y,3);},['schrift','geluebde']);}},i*760));return;}
  if(n==='Seile'){klang(e,'ruf',.3,1.2);const m=zwei?6:4;for(let i=0;i<m;i++)setTimeout(()=>{if(e.life<=0||!drin()||z.z==='taumel')return;const h=api.held(),p=h.position;seil(p.x+(i%2?0:sin(h.rotation.y)*.9),p.z+(i%2?0:cos(h.rotation.y)*.9),v.s,.78);},i*(zwei?430:560));return;}
  klang(e,'hieb',.5,zweiter?1.1:1);const traf=trifft(e,v.r,v.w,zweiter&&v.s2||v.s,w),k=min(2.6,v.r*.7),sx=a.x+sin(w)*k,sz=a.z+cos(w)*k;api.wirbel?.(sx,bod(sx,sz),sz,12,1);api.beben(n==='Antwort'?.4:.14);
  if(n==='Antwort'){api.klang2('ysolde_glocke',1,a.x,a.z);api.welle(a,0xe8dcc2,4.2);if(traf)api.stoss(a,2.4);}
  if(n==='Schwinge'){api.klang2('ysolde3_schwingen',.75,a.x,a.z);api.beben(.3);for(let i=0;i<5;i++){const o=(i-2)*.26,l=2.2+i%2*1.8;api.wirbel?.(a.x+sin(w+o)*l,a.y,a.z+cos(w+o)*l,7,1.2);api.gluehen?.(a.x+sin(w+o)*l,a.z+cos(w+o)*l,5);}if(traf)api.stoss(a,3);}
  if(n==='Umarmen'&&traf){api.netz(1.5);{const h=held(),o=frei(P.seile);if(o){o.userData.t=0;o.position.set(h.x,bod(h.x,h.z)-.05,h.z);o.rotation.y=random()*6.28;o.visible=true;}}e.life=min(e.hp,e.life+e.hp*.015);api.gluehen?.(a.x,a.z,6);}
  if(zwei&&n==='Doppel'&&zweiter){for(const o of [-.25,.25])streifen(a.x+sin(w)*1.2,a.z+cos(w)*1.2,w+o,9,34,.5);}}
 // Wer das Schweigen bricht, bekommt den Schlag zurück
 function schutz(e,z){if(z?.fest)return 0;if(z?.z==='angriff'&&z.name==='Schwur'){if(z.t>.55&&z.t<2.95){setTimeout(()=>{if(e.life>0&&z.z==='angriff'&&z.name==='Schwur')beginne(e,z,'Antwort',false);},0);api.klang2('ysolde_seil',.6,e.g.position.x,e.g.position.z);return 0;}return .6;}if(z?.z==='taumel'&&z.offen)return 1.3;return 1;}
 // Todesszene: Sie kniet, legt den Stab ab, löst den letzten Streifen und lässt ihn vom Wind nehmen
 function gefallen(P0){api.kampf?.('ysolde',false);api.kinotod?.('ysolde',P0);for(const o of [...P.streifen,...P.seile,P.kranz])aus(o);
  B.weg();B.feuer(0);
  if(K.Y3&&api.gegner().some(o=>o.art82==='ysolde3'&&o.life>0)){K.Y3.beginnen(P0);return;}
  ablauf([[.2,()=>api.stille?.()],[1.7,()=>{api.wirbel?.(P0.x,P0.y,P0.z,12,1.2);api.klang2('ysolde_seil',.5,P0.x,P0.z);}],[3.5,()=>{api.klang2('ysolde_glocke',.5,P0.x,P0.z);}],[4.6,()=>api.untertitel?.('Einer war noch wach.')],[6.9,()=>{api.gluehen?.(P0.x,P0.z,14);api.klang2('ysolde_chor',.45,P0.x,P0.z);}],[7.6,()=>api.untertitel?.('Er hat … danke gesagt.')],[10.6,()=>{api.untertitel?.('');api.sieg?.('ysolde',P0);}]]);}
 return {bauen,leer,probe,tick,bemerkt,wecken,ruhe,vor,waehle,weg,schlag,schutz,gefallen,P};
}
