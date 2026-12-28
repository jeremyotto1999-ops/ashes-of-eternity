// Garran und Ilar: Auftritt, Ankündigung, Treffer passend zur Bewegung, Bodenreaktion, Schriftzeichen und Tod.
//
// Nur Darstellung. Schaden, Reichweiten, Zeiten und Lebenspunkte stehen weiter in index.html.
// Alles entsteht beim Laden einmal und wird wiederverwendet. Mit ?bosse=alt zeigt das Spiel die Kämpfe wie in V. 0.9.11.

// Anteil der Bewegung, bei dem die Waffe trifft (an Klinge und Handgelenk gemessen), und wo sie danach ruht.
export const HIEBE={
 Slash:{treffer:.62,ruhe:.84,schwung:.26},Slam:{treffer:.30,ruhe:.43,schwung:.2},Special:{treffer:.5,ruhe:.7,schwung:.24},Charge:{treffer:.78,ruhe:.8,schwung:.3},
 Sword_Attack:{treffer:.31,ruhe:.5,schwung:.2},Sword_Regular_C:{treffer:.36,ruhe:.56,schwung:.22},Melee_Hook:{treffer:.53,ruhe:.85,schwung:.12},OverhandThrow:{treffer:.3,ruhe:.5,schwung:.2}};
export const KINO={stille:.3,lupe:3,langsam:.16,halten:5.9,zurueck:1.3};

const klemme=(x,a=0,b=1)=>Math.max(a,Math.min(b,x)),weich=x=>{x=klemme(x);return x*x*(3-2*x);};
// Ausholen wird langsamer und steht kurz, dann fällt der Hieb im eigenen Tempo.
export function hiebZeit(h,laenge,rest,gesamt){
 const c=h.treffer*laenge,s=Math.min(h.schwung,gesamt*.35,c*.7),vor=c-s;
 if(rest<=s)return c-Math.max(0,rest);
 const u=klemme((gesamt-rest)/Math.max(.01,gesamt-s));return vor*(1-(1-u)*(1-u));
}

export function bosse(T,{warnung=null,scene,renderer,klang,flocke,farben=()=>true,koerper=document.body}){
 const {tone,noise,cue,probe,filter,werk}=klang,V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);
 const boden=(farbe,deck,extra={})=>new T.MeshBasicMaterial({color:farbe,transparent:true,opacity:deck,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-4,...extra});
 const leinwand=(w,h,malen)=>{const c=document.createElement('canvas');c.width=w;c.height=h;malen(c.getContext('2d'),w,h);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;};
 let same=71;const zufall=()=>((same=(Math.imul(same,1664525)+1013904223)>>>0)/4294967296);

 // ================= Tod: Stillstand, Zeitlupe, Kamera, Farben, Ton =================
 const kino={t:-1,art:'',ort:null},blick={t:0,dauer:0,ort:null,staerke:0},basis=V();let hatBasis=false,bebenW=0,bebenT=0;
 const bild=renderer.domElement;let farbe=null;
 function sterben(art,ort){
  kino.t=0;kino.frei=false;kino.art=art;kino.ort=ort;blick.t=blick.dauer;koerper.classList.add('kino82');
  farbe?.cancel();const ganz=KINO.halten+KINO.zurueck;
  farbe=farben()&&bild.animate?.([{filter:'saturate(1) brightness(1)',offset:0},{filter:'saturate(1) brightness(1)',offset:KINO.stille/ganz},{filter:'saturate(.18) brightness(.9)',offset:1.7/ganz},{filter:'saturate(.18) brightness(.9)',offset:(KINO.halten-.6)/ganz},{filter:'saturate(1) brightness(1)',offset:1}],{duration:ganz*1000})||null;
  if(farbe)farbe.onfinish=()=>farbe=null;
  const f=filter?.();if(f){const q=f.frequency,n=f.context.currentTime;q.cancelScheduledValues(n);q.setValueAtTime(20000,n);q.exponentialRampToValueAtTime(420,n+.45);q.setValueAtTime(420,n+KINO.halten-1.2);q.exponentialRampToValueAtTime(20000,n+KINO.halten+KINO.zurueck);}
 }
 // Kamera gleitet zum Helden zurück, auch während ein Fenster offen ist
 function loesen(){if(kino.t>=0){kino.t=Math.max(kino.t,KINO.halten);kino.frei=true;}}
 function abbrechen(){
  if(kino.t<0&&!farbe)return;kino.t=-1;koerper.classList.remove('kino82');farbe?.cancel();farbe=null;
  const f=filter?.();if(f){const n=f.context.currentTime;f.frequency.cancelScheduledValues(n);f.frequency.setTargetAtTime(20000,n,.1);}
 }
 // Nimmt die echte Zeit eines Bildes und gibt die Spielzeit zurück.
 function zeit(dt,laeuft=true){
  bebenW=Math.max(0,bebenW-dt*(bebenW*3.4+.02));bebenT+=dt;if(!laeuft&&!(kino.frei&&kino.t>=0))return dt;if(blick.t<blick.dauer)blick.t+=dt;
  if(kino.t<0)return dt;kino.t+=dt;const t=kino.t;
  if(t>=KINO.halten+KINO.zurueck){kino.t=-1;koerper.classList.remove('kino82');return dt;}
  if(t>KINO.halten)koerper.classList.remove('kino82');
  if(t<KINO.stille)return 0;
  return dt*(KINO.langsam+(1-KINO.langsam)*weich((t-KINO.stille-.5)/(KINO.lupe-.5)));
 }
 function hinsehen(ort,dauer,staerke=.42){blick.t=0;blick.dauer=dauer;blick.ort=ort;blick.staerke=staerke;}
 function beben(w){bebenW=Math.min(.16,Math.max(bebenW,w));}
 function kameraVor(cam){if(hatBasis)cam.position.copy(basis);}
 const zielP=V(),zielB=V(),q1=new T.Quaternion(),m1=new T.Matrix4(),oben=V(0,1,0);
 const WEIT={grossespinne:2.05,webmutter:1.75,jaegermeister:1.15,hohler:1.08};   // große Körper brauchen Abstand, sonst steht die Kamera zwischen den Beinen
 function kamera(cam){
  basis.copy(cam.position);hatBasis=true;let w=0,ort=null,nah=false;
  if(kino.t>=0){ort=kino.ort;nah=true;w=weich((kino.t-KINO.stille*.6)/1.9)*(1-weich((kino.t-KINO.halten)/KINO.zurueck));}
  else if(blick.t<blick.dauer){ort=blick.ort;const a=blick.t/blick.dauer;w=blick.staerke*weich(a/.35)*(1-weich((a-.62)/.38));}
  if(w>.001&&ort){const f=nah?WEIT[kino.art]||1:1;
   zielP.set(ort.x*(nah?1:.75)+cam.position.x*(nah?0:.25),ort.y+(nah?3.1*f:4.6),ort.z+(nah?5.7*f:8));zielB.set(ort.x,ort.y+(nah?.95*f:1.3),ort.z);
   m1.lookAt(zielP,zielB,oben);q1.setFromRotationMatrix(m1);cam.position.lerp(zielP,w);cam.quaternion.slerp(q1,w);
  }
  if(bebenW>.002){cam.position.x+=Math.sin(bebenT*61)*bebenW*.5;cam.position.y+=Math.sin(bebenT*47+1)*bebenW;}
 }

 // ================= Boden: Risse und Steine =================
 const rissBild=glut=>leinwand(512,512,(c,w)=>{same=9;c.translate(w/2,w/2);c.lineCap='round';
  for(let i=0;i<11;i++){let a=i/11*6.283+(zufall()-.5)*.4,x=0,y=0,b=glut?3.2:9;const n=7+Math.floor(zufall()*4);
   for(let k=0;k<n;k++){const l=20+zufall()*18;a+=(zufall()-.5)*.85;const nx=x+Math.cos(a)*l,ny=y+Math.sin(a)*l;c.strokeStyle=glut?`rgba(255,${120-k*9},40,${1-k/n})`:`rgba(8,7,7,${.96-k/n*.75})`;c.lineWidth=Math.max(.8,b);c.beginPath();c.moveTo(x,y);c.lineTo(nx,ny);c.stroke();
    if(zufall()<.55){const s=a+(zufall()<.5?-1:1)*(.6+zufall()*.6);c.lineWidth=Math.max(.6,b*.5);c.beginPath();c.moveTo(nx,ny);c.lineTo(nx+Math.cos(s)*24,ny+Math.sin(s)*24);c.stroke();}
    x=nx;y=ny;b*=.78;}}
  if(!glut){const g=c.createRadialGradient(0,0,0,0,0,90);g.addColorStop(0,'rgba(10,9,8,.7)');g.addColorStop(1,'rgba(10,9,8,0)');c.fillStyle=g;c.beginPath();c.arc(0,0,90,0,7);c.fill();}});
 const flach=new T.PlaneGeometry(2,2);flach.rotateX(-Math.PI/2);
 const risse=[],dunkel=rissBild(false),hell=rissBild(true);let ri=0;
 for(let i=0;i<6;i++){const g=new T.Group(),a=new T.Mesh(flach,boden(0xffffff,0,{map:dunkel})),b=new T.Mesh(flach,boden(0xd8481c,0,{map:hell,polygonOffsetFactor:-5}));g.add(a,b);g.visible=false;g.userData={t:9,d:1,glut:0};scene.add(g);risse.push(g);}
 const N=44,stein=new T.InstancedMesh(new T.DodecahedronGeometry(1,0),new T.MeshStandardMaterial({color:0x4a4641,roughness:.95}),N),brocken=Array.from({length:N},()=>({t:0,p:V(),v:V(),r:V(),s:0})),o=new T.Object3D();let bi=0,steinLebt=0;
 stein.instanceMatrix.setUsage(T.DynamicDrawUsage);stein.frustumCulled=false;for(let i=0;i<N;i++){o.position.y=-99;o.updateMatrix();stein.setMatrixAt(i,o.matrix);}stein.visible=false;scene.add(stein);
 function einschlag(x,y,z,r,{glut=0,steine=10,stark=.05}={}){
  const g=risse[ri=(ri+1)%risse.length];g.position.set(x,y+.05,z);g.rotation.y=Math.random()*6.283;g.scale.setScalar(r);g.visible=true;Object.assign(g.userData,{t:0,d:5.5,glut});
  for(let i=0;i<steine;i++){const q=brocken[bi=(bi+1)%N],a=Math.random()*6.283,d=Math.random()*r*.5;q.p.set(x+Math.cos(a)*d,y+.08,z+Math.sin(a)*d);q.v.set(Math.cos(a)*(1+Math.random()*2),1.8+Math.random()*2.8,Math.sin(a)*(1+Math.random()*2));q.r.set(Math.random()*6,Math.random()*6,Math.random()*6);q.s=.035+Math.random()*.085;q.t=1.6+Math.random()*.7;q.y=y;}
  beben(stark);
 }
 function bodenTick(dt){
  for(const g of risse)if(g.visible){const u=g.userData;u.t+=dt;if(u.t>=u.d){g.visible=false;continue;}const a=1-weich((u.t-u.d+2)/2);g.children[0].material.opacity=.85*a*klemme(u.t*14);g.children[1].material.opacity=u.glut*Math.max(0,1-u.t/2.2);g.children[1].visible=u.glut>0&&u.t<2.2;}
  steinLebt=0;for(let i=0;i<N;i++){const q=brocken[i];if(q.t<=0)continue;q.t-=dt;if(q.t<=0){o.position.set(0,-99,0);o.scale.setScalar(.001);}else{steinLebt++;q.v.y-=dt*11;q.p.addScaledVector(q.v,dt);if(q.p.y<q.y+q.s*.6){q.p.y=q.y+q.s*.6;q.v.y*=-.28;q.v.x*=.55;q.v.z*=.55;}else{q.r.x+=dt*7;q.r.z+=dt*5;}o.position.copy(q.p);o.rotation.set(q.r.x,q.r.y,q.r.z);o.scale.setScalar(q.s*klemme(q.t/.35));}o.updateMatrix();stein.setMatrixAt(i,o.matrix);}
  if(steinLebt||stein.visible){stein.instanceMatrix.needsUpdate=true;stein.visible=steinLebt>0;}
 }

 // ================= Garran =================
 // Vorzeichen am Boden in genau der Form, die trifft: Fächer, Kreis oder Bahn.
 const VOLL=Math.PI*2,FACH=2*Math.acos(.15),kreis=(r0,r1,w,n=48)=>{const g=r0?new T.RingGeometry(r0,r1,n,1,Math.PI/2-w/2,w):new T.CircleGeometry(r1,n,Math.PI/2-w/2,w);g.rotateX(-Math.PI/2);g.rotateY(Math.PI);return g;};
 const bahn=new T.PlaneGeometry(1,1);bahn.rotateX(-Math.PI/2);bahn.translate(0,0,.5);
 const zeichen={};for(const [k,flaeche,rand] of [['faecher',kreis(0,1,FACH),kreis(.965,1,FACH)],['kreis',kreis(0,1,VOLL),kreis(.965,1,VOLL)],['bahn',bahn,null]]){
  const g=new T.Group();g.add(new T.Mesh(flaeche,boden(0x5a120d,.16)),new T.Mesh(flaeche,boden(0x8e1016,.3)));if(rand)g.add(new T.Mesh(rand,boden(0xa8321f,.7)));g.visible=false;scene.add(g);zeichen[k]=g;}
 const REICH={slash:2.8,slam:3.3,bolt:4.2};let gesamt=1,letzte='',schritt=0,letztX=0,letztZ=0,trittSeite=1;
 let ruf=null,rufZug='',rufT=9,rufG=1;
 function warnen(g,zug,rest){
  if(warnung){if(!zug||zug!==rufZug||rest>rufT+.05){if(ruf)warnung.weg(ruf,ruf.v>.88);ruf=null;rufZug='';if(!zug)return;}
   if(!ruf){rufG=Math.max(.2,rest);rufZug=zug;const wie=warnung.wieVon('garran',zug==='welle'?'slash':zug);ruf=warnung.neu(zug==='charge'?{bahn:true,r:7,breite:2.4,wie}:zug==='slash'?{r:REICH.slash,halb:Math.acos(.15),wie}:{r:REICH[zug]||2.2,halb:zug==='welle'?.7:Math.PI,wie});}
   if(ruf){ruf.x=g.x;ruf.z=g.z;ruf.w=g.ry;ruf.v=1-rest/rufG;}rufT=rest;return;}
  for(const k in zeichen)zeichen[k].visible=false;if(!zug)return;
  const a=klemme(1-rest/gesamt),z=zeichen[zug==='slash'?'faecher':zug==='charge'?'bahn':'kreis'];z.visible=true;z.position.set(g.x,g.y+.06,g.z);z.rotation.y=g.ry;
  const spitze=rest<.2?1:0;z.children[1].material.opacity=.12+.26*a+spitze*.18;z.children[0].material.opacity=.1+.1*a;
  if(zug==='charge'){z.scale.set(2.4,1,6.8);z.children[1].scale.set(1,1,Math.max(.02,a));}
  else{z.scale.setScalar(REICH[zug]);z.children[1].scale.setScalar(Math.max(.02,a));z.children[2].material.opacity=.35+.4*a;}
 }
 // Läuft vor der üblichen Bewegungswahl. true = Garran bewegt sich nach dieser Vorgabe.
 function hieb(u,zustand,zug,rest,dt,spielen){
  const name={slash:'Slash',slam:'Slam',charge:'Charge',bolt:'Special'}[zug],h=HIEBE[name];
  if(zustand==='windup'&&h&&u.clips.has(name)){
   if(!u.hieb82||u.name!==name){u.hit=0;spielen(u,name);u.hieb82=Math.max(.2,rest);}
   u.action.paused=true;u.action.time=hiebZeit(h,u.action.getClip().duration,rest,u.hieb82);return true;
  }
  if(zustand!=='windup')u.hieb82=0;
  if(zustand==='recover'&&HIEBE[u.name]&&u.name!=='Charge'&&rest>.5){const D=u.action.getClip().duration;u.action.paused=true;u.action.time=Math.min(HIEBE[u.name].ruhe*D,u.action.time+dt);return true;}
  return false;
 }
 // Jedes Bild mit Garrans Stand. Merkt selbst, wann ein Hieb beginnt und wann er trifft.
 let hiebKlang=false,ilarKlang=false;
 function garran(g,zustand,zug,rest,phase2,dt){
  const vor=letzte;letzte=g?zustand:'';if(!g){if(vor)warnen(null,'');return;}
  if(zustand==='windup'&&vor!=='windup'){gesamt=Math.max(.2,rest);
   if(zug==='slam'){tone(gesamt*.9,.05,44,71,'sine');probe(['scrape'],.16,.55,g);}else if(zug==='bolt'){tone(gesamt,.07,37,92,'sawtooth');noise(gesamt,.05,160,900,'bandpass');}else if(zug==='charge'){probe(['armor'],.2,.6,g);noise(.5,.06,300,120,'lowpass');}else probe(['scrape'],.17,.7,g);}
  warnen(g,zustand==='windup'?zug:'',rest);
  // Der gewählte Schlag beginnt so früh, dass seine lauteste Stelle genau auf den Aufprall fällt
  if(zustand!=='windup'&&zustand!=='charging'&&zustand!=='recover')hiebKlang=false;
  if(werk&&!hiebKlang&&(zustand==='windup'&&zug!=='charge'||zustand==='charging')&&rest<=(zug==='bolt'?.54:.47)){hiebKlang=!!werk.treffen('garran',Math.max(.01,rest),{ort:g,...(zug==='slash'?{laut:.68,tempo:1.12,dauer:1.1,aus:.6}:zug==='bolt'?{laut:1.1,tempo:.86}:zug==='charge'?{laut:.9,tempo:.95,dauer:2.2,aus:1}:{})});}
  const neuK=hiebKlang;if(zustand==='recover')hiebKlang=false;
  if(zustand==='recover'&&vor==='windup'){const s=Math.sin(g.ry),c=Math.cos(g.ry);
   if(zug==='slam'){einschlag(g.x+s*1.7,g.y,g.z+c*1.7,2.3,{glut:phase2?.9:0,steine:20,stark:.12});if(!neuK){tone(.9,.17,62,24,'sine');noise(.5,.2,420,60,'lowpass');noise(.9,.05,1700,500,'bandpass',.12);}}
   else if(zug==='bolt'){einschlag(g.x,g.y,g.z,4,{glut:1,steine:24,stark:.13});if(!neuK){tone(1.5,.16,71,26,'triangle');noise(1.1,.15,900,70,'lowpass');probe(['bones'],.12,.55,g);}}
   else{einschlag(g.x+s*1.9,g.y,g.z+c*1.9,1.05,{glut:phase2?.5:0,steine:6,stark:.035});if(!neuK){noise(.3,.12,1500,220,'bandpass');tone(.3,.08,90,40,'triangle');}}}
  if(zustand==='charging'){if(vor!=='charging')tone(.5,.12,52,38,'triangle');if(Math.random()<dt*26)einzeln(g);}
  if(zustand==='recover'&&vor==='charging'){einschlag(g.x,g.y,g.z,1.5,{glut:phase2?.6:0,steine:14,stark:.09});if(!neuK){noise(.6,.16,600,80,'lowpass');probe(['armor'],.22,.6,g);}}
  if(zustand==='phase'&&vor!=='phase'){einschlag(g.x,g.y,g.z,5.2,{glut:1,steine:30,stark:.15});tone(2.2,.15,49,31,'sawtooth');tone(1.6,.05,98,61,'sawtooth',.1);noise(1.7,.12,500,60,'lowpass');hinsehen(V(g.x,g.y,g.z),1.8,.5);}
  if(zustand==='awakening'&&vor!=='awakening'){hinsehen(V(g.x,g.y,g.z),2.6,.55);}
  // Schwere Schritte
  const w=Math.hypot(g.x-letztX,g.z-letztZ);letztX=g.x;letztZ=g.z;if(w<.5&&zustand==='idle'){schritt+=w;if(schritt>1.05){schritt=0;trittSeite*=-1;beben(.018);tone(.22,.075,58,30,'sine');noise(.16,.045,260,80,'lowpass');for(let i=0;i<4;i++)flocke?.(g.x+(Math.random()-.5)*.5,.06,g.z+(Math.random()-.5)*.5,false,.8);}}
 }
 function einzeln(g){const q=brocken[bi=(bi+1)%N];q.p.set(g.x,g.y+.1,g.z);q.v.set((Math.random()-.5)*3,1+Math.random()*2,(Math.random()-.5)*3);q.r.set(1,2,3);q.s=.03+Math.random()*.05;q.t=1;q.y=g.y;}

 // ================= Ilar: Buch und Schriftzeichen =================
 const ZELLEN=6;
 function zug6(c,x,y,g){ // ein erfundenes Zeichen aus Federstrichen
  const s=g*.62,l=x+g*.19,o=y+g*.17,n=2+Math.floor(zufall()*2);
  for(let i=0;i<n;i++){const a=l+s*(i+.5)/n,h=s*(.75+zufall()*.35);c.lineWidth=g*.085;c.beginPath();c.moveTo(a-g*.05,o+g*.03);c.lineTo(a+g*.03,o+g*.09);c.lineTo(a,o+h-g*.05);c.lineTo(a+g*.07,o+h);c.stroke();}
  c.lineWidth=g*.03;c.beginPath();if(zufall()<.5){c.moveTo(l,o+s*.45);c.lineTo(l+s,o+s*(.3+zufall()*.3));}else{c.moveTo(l+s*.2,o+s*.9);c.quadraticCurveTo(l+s*.5,o+s*1.3,l+s*.95,o+s*.85);}c.stroke();
  if(zufall()<.4){c.beginPath();c.arc(l+s*zufall(),o-g*.02,g*.035,0,7);c.fill();}
 }
 const schrift=leinwand(512,512,(c,w)=>{same=4242;const g=w/ZELLEN;c.strokeStyle=c.fillStyle='#fff';c.lineJoin='round';for(let i=0;i<ZELLEN*ZELLEN;i++)zug6(c,(i%ZELLEN)*g,Math.floor(i/ZELLEN)*g,g);});
 const M=64,tafel=new T.PlaneGeometry(1,1),zelle=new Float32Array(M*3);for(let i=0;i<M;i++){zelle[i*3]=i%ZELLEN;zelle[i*3+1]=Math.floor(i/ZELLEN)%ZELLEN;}
 const zelleA=new T.InstancedBufferAttribute(zelle,3);zelleA.setUsage(T.DynamicDrawUsage);tafel.setAttribute('zelle',zelleA);
 const tinte=new T.MeshBasicMaterial({map:schrift,color:0xe8cf9c,toneMapped:false,fog:false,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true});
 tinte.onBeforeCompile=s=>{s.vertexShader='attribute vec3 zelle;varying float vDeck;\n'+s.vertexShader.replace('#include <uv_vertex>',`#include <uv_vertex>\n vMapUv=(uv+zelle.xy)/${ZELLEN.toFixed(1)};vDeck=zelle.z;`);s.fragmentShader='varying float vDeck;\n'+s.fragmentShader.replace('#include <alphatest_fragment>','diffuseColor.a*=vDeck;if(diffuseColor.a<.01)discard;\n#include <alphatest_fragment>');};
 tinte.customProgramCacheKey=()=>'ilar-tinte';
 const worte=new T.InstancedMesh(tafel,tinte,M);worte.instanceMatrix.setUsage(T.DynamicDrawUsage);worte.frustumCulled=false;worte.visible=false;worte.renderOrder=3;scene.add(worte);
 const lettern=Array.from({length:M},(_,i)=>({art:'aus',t:0,warte:0,p:V(),von:V(),nach:V(),q:new T.Quaternion(),v:V(),g:.3,a:0,i}));
 // Buch: zwei Hälften am Rücken, dazu ein Blatt, das umschlägt. Eine Textur für Leder und Seiten.
 const buchBild=leinwand(512,256,(c)=>{c.fillStyle='#2a1c17';c.fillRect(0,0,256,256);for(let i=0;i<900;i++){c.fillStyle=`rgba(${zufall()<.5?'0,0,0':'90,62,48'},.12)`;c.fillRect(zufall()*256,zufall()*256,3,2);}c.strokeStyle='#5b4632';c.lineWidth=5;c.strokeRect(18,18,220,220);c.lineWidth=2;c.strokeRect(30,30,196,196);c.lineWidth=4;c.beginPath();c.moveTo(128,78);c.bezierCurveTo(92,84,92,140,80,166);c.lineTo(176,166);c.bezierCurveTo(164,140,164,84,128,78);c.moveTo(128,92);c.lineTo(118,120);c.lineTo(136,138);c.lineTo(126,166);c.stroke();
  c.fillStyle='#93825f';c.fillRect(256,0,256,256);const g=c.createLinearGradient(256,0,512,0);g.addColorStop(0,'rgba(30,20,12,.6)');g.addColorStop(.18,'rgba(30,20,12,0)');g.addColorStop(1,'rgba(30,20,12,.35)');c.fillStyle=g;c.fillRect(256,0,256,256);same=11;c.strokeStyle=c.fillStyle='#2b1a14';for(let r=0;r<11;r++)for(let k=0;k<13;k++)if(zufall()<.9)zug6(c,284+k*16,22+r*20,17);});
 const uvAuf=(g,rechts)=>{const u=g.attributes.uv;for(let i=0;i<u.count;i++)u.setX(i,u.getX(i)*.5+(rechts?.5:0));return g;};
 const leder=new T.MeshStandardMaterial({map:buchBild,roughness:.86,metalness:.02,side:T.DoubleSide,emissive:0xffffff,emissiveMap:buchBild,emissiveIntensity:.10});
 const buch=new T.Group(),lage=new T.Group(),haelften=[-1,1].map(s=>{const h=new T.Group(),deckel=uvAuf(new T.BoxGeometry(.46,.022,.62),false),block=uvAuf(new T.BoxGeometry(.42,.06,.57),true);deckel.translate(s*.23,0,0);block.translate(s*.21,.042,0);h.add(new T.Mesh(deckel,leder),new T.Mesh(block,leder));lage.add(h);return h;});
 const blatt=new T.Group();{const g=uvAuf(new T.PlaneGeometry(.41,.56,6,1),true);g.rotateX(-Math.PI/2);g.translate(.205,.078,0);const p=g.attributes.position;for(let i=0;i<p.count;i++)p.setY(i,p.getY(i)+.05*Math.sin(p.getX(i)/.41*Math.PI));g.computeVertexNormals();blatt.add(new T.Mesh(g,leder));}lage.add(blatt);buch.add(lage);buch.visible=false;scene.add(buch);
 const B={auf:1,ziel:1,blattT:2,zustand:'aus',v:0,ruhe:null};
 function buchLage(auf){haelften[0].rotation.z=-(1-auf)*Math.PI/2+auf*.16;haelften[1].rotation.z=(1-auf)*Math.PI/2-auf*.16;lage.rotation.z=0;}
 const flachQ=new T.Quaternion().setFromAxisAngle(V(1,0,0),-Math.PI/2),q2=new T.Quaternion(),q3=new T.Quaternion();
 let li=0;const naechste=()=>lettern[li=(li+1)%M],freie=()=>lettern.find(l=>l.art==='aus');
 // Die Zeichen fliegen vom Buch an ihren Platz und schreiben die Fläche, die gleich trifft.
 function schreiben(ort,r,winkel,bogen,dauer){
  const n=Math.min(bogen<6?18:28,Math.round(bogen*r*(bogen<6?2.1:1.9)));
  for(let i=0;i<n;i++){const l=naechste(),a=bogen<6?winkel-bogen/2+bogen*(i+.5)/n:winkel+i/n*VOLL;l.art='flug';l.von.copy(buch.position);l.nach.set(ort.x+Math.sin(a)*r*.83,ort.y+.19,ort.z+Math.cos(a)*r*.83);
   l.q.setFromAxisAngle(oben,a+Math.PI).multiply(flachQ);l.warte=i/n*dauer*.62;l.t=0;l.d=.3;l.g=Math.min(.54,VOLL*r*.83/28*1.5);l.a=0;}
 }
 function verwehen(weit=1,sinken=false){for(const l of lettern){if(l.art==='aus')continue;if(l.art==='flug'&&l.warte>0){l.art='aus';l.a=0;continue;}l.art=sinken?'sinkt':'steigt';l.t=0;l.d=sinken?1.6+Math.random()*.8:.55+Math.random()*.4;l.a0=l.a||.7;l.v.set((Math.random()-.5)*1.4*weit,sinken?.25+Math.random()*.4:.9+Math.random()*1.3,(Math.random()-.5)*1.4*weit);}}
 function ausbruch(n){for(let i=0;i<n;i++){const l=naechste(),a=i/n*VOLL*2,s=2.2+Math.random()*2.2;l.art='steigt';l.t=0;l.d=1+Math.random()*.7;l.a0=.95;l.g=.24+Math.random()*.22;l.p.copy(buch.position);l.q.setFromAxisAngle(oben,Math.random()*6);l.v.set(Math.sin(a)*s,.2+Math.random()*1.4,Math.cos(a)*s);}}
 let kreisT=0,silbe=0;
 function letternTick(dt,mitte,lesen,cam){
  kreisT+=dt;let da=0;const farbeZ=B.rot?0xe0341f:0xe8cf9c;tinte.color.lerp(o.userData.c??=new T.Color(),0);tinte.color.lerp((o.userData.c).setHex(farbeZ),1-Math.exp(-dt*3));
  if(mitte&&lesen&&(silbe-=dt)<=0){silbe=B.rot?.16:.24;const l=freie();if(l){l.art='kreis';l.t=0;l.d=3.6;l.w=Math.random()*VOLL;l.r=.75+Math.random()*.5;l.h=0;l.g=.13+Math.random()*.1;}}
  for(const l of lettern){
   if(l.art==='aus'){if(zelle[l.i*3+2]!==0){zelle[l.i*3+2]=0;o.position.set(0,-99,0);o.scale.setScalar(.001);o.updateMatrix();worte.setMatrixAt(l.i,o.matrix);}continue;}
   da++;l.t+=dt;
   if(l.art==='flug'){if(l.warte>0){l.warte-=dt;l.t=0;l.a=0;l.p.copy(l.von);}else{const u=weich(l.t/l.d);l.p.lerpVectors(l.von,l.nach,u);l.p.y+=Math.sin(u*Math.PI)*.7;l.a=u<1?.75:.95;}}
   else if(l.art==='kreis'){const u=l.t/l.d;if(u>=1||!mitte){l.art='aus';}else{const a=l.w+l.t*(B.rot?-1.5:.8);l.p.set(buch.position.x+(mitte.x-buch.position.x)*weich(u*2)+Math.sin(a)*l.r*weich(u*2.2),buch.position.y+u*1.7,buch.position.z+(mitte.z-buch.position.z)*weich(u*2)+Math.cos(a)*l.r*weich(u*2.2));l.a=.75*Math.sin(u*Math.PI);if(cam)l.q.copy(cam.quaternion);}}
   else{const u=l.t/l.d;if(u>=1)l.art='aus';else{l.v.y-=dt*(l.art==='sinkt'?1.1:.2);l.p.addScaledVector(l.v,dt);if(l.art==='sinkt'&&mitte)l.p.y=Math.max(l.p.y,mitte.y+.1);l.v.multiplyScalar(1-dt*1.2);l.a=l.a0*(1-u);}}
   zelle[l.i*3+2]=l.art==='aus'?0:l.a;o.position.copy(l.p);o.quaternion.copy(l.q);o.scale.setScalar(l.g);o.updateMatrix();worte.setMatrixAt(l.i,o.matrix);
  }
  worte.visible=da>0;if(da){worte.instanceMatrix.needsUpdate=true;zelleA.needsUpdate=true;}
 }
 function fluestern(n,vol,hoch=1){for(let i=0;i<n;i++){const t=i*(.11+Math.random()*.05),f=(900+Math.random()*1500)*hoch;noise(.08+Math.random()*.07,vol*(.7+Math.random()*.5),f,f*.7,'bandpass',t);}}

 // Ilars Bewegung: Treffer genau am Ende der Ankündigung, dazu eine lesende Handbewegung bei den Rufen
 const FALL={dreh:null};
 function ilarVor(e){ // vor mixer.update
  const k=e.k;if(k.arm82){for(const [b,q] of k.arm82)b.quaternion.copy(q);}
  const h=e.act&&HIEBE[e.clip];
  if(h&&e.mode==='wind'){e.act.paused=true;e.act.time=hiebZeit(h,e.act.getClip().duration,Math.max(0,e.clock),e.total);}
  else if(h&&e.mode==='recover'){e.act.paused=true;e.act.time=Math.min(h.ruhe*e.act.getClip().duration,e.act.time+(e.dt82||0));}
 }
 const wq=new T.Quaternion(),eq=new T.Quaternion(),achse=V();
 function dreheWelt(b,ax,w){eq.setFromAxisAngle(ax,w);b.parent.getWorldQuaternion(wq);b.quaternion.premultiply(wq.clone().invert().multiply(eq).multiply(wq));b.updateMatrixWorld(true);}
 function ilarNach(e,dt){ // nach mixer.update
  const k=e.k;if(!k.gelenk82){const f=n=>{let r=null;k.model.traverse(q=>{if(!r&&q.isBone&&q.name.startsWith(n+'_0'))r=q;});return r;};k.gelenk82={arm:f('L_arm'),elle:f('L_elbow'),kopf:f('head')};k.arm82=Object.values(k.gelenk82).filter(Boolean).map(b=>[b,new T.Quaternion()]);k.ruf82=0;}
  for(const [b,q] of k.arm82)q.copy(b.quaternion);
  const ruf=e.mode==='wind'&&e.kind!==0||e.mode==='shift'||!e.live&&e.mode!=='dead'?1:e.mode==='dead'?0:.45;k.ruf82+=(ruf-k.ruf82)*(1-Math.exp(-dt*6));
  if(k.ruf82>.01&&k.gelenk82.arm){k.wrap.updateMatrixWorld(true);const ry=k.wrap.getWorldQuaternion(wq);achse.set(1,0,0).applyQuaternion(ry);const a=achse.clone();dreheWelt(k.gelenk82.arm,a,-.75*k.ruf82);dreheWelt(k.gelenk82.elle,a,-.55*k.ruf82);if(k.gelenk82.kopf)dreheWelt(k.gelenk82.kopf,a,.22*k.ruf82*(e.mode==='wind'?0:1));}
 }
 function ilarTick(e,t,dt,held,cam){
  e.dt82=dt;const a=e.g.position,ry=e.g.rotation.y;
  // Ilar dreht sich ruhig statt zu springen
  e.sicht82??=ry;let d=ry-e.sicht82;d=Math.atan2(Math.sin(d),Math.cos(d));e.sicht82+=d*(1-Math.exp(-dt*(e.mode==='wind'?13:7)));e.k.wrap.rotation.y=e.sicht82-ry;
  if(e.buch82!==B){e.buch82=B;B.zustand='schwebt';B.auf=B.ziel=1;B.rot=e.phase===2;B.v=0;for(const l of lettern)l.art='aus';e.zone?.traverse(q=>{if(q.isMesh&&q.parent!==e.zone)q.material.color.setHex({0xe59124:0x8a3214,0xd71f41:0x8e1016,0xffdb94:0xb5522e,0xffefcb:0xc23a24}[q.material.color.getHex()]??q.material.color.getHex());});}
  const s=Math.sin(e.sicht82),c=Math.cos(e.sicht82);buch.visible=e.g.visible;
  if(B.zustand==='schwebt'){const vor=e.mode==='wind'&&e.kind!==0?.98:.8,x=a.x+s*vor+c*.42,z=a.z+c*vor-s*.42,y=a.y+1.62+Math.sin(t*1.3)*.045;const f=1-Math.exp(-dt*9);if(buch.position.distanceTo(o.position.set(x,y,z))>3)buch.position.copy(o.position);else buch.position.lerp(o.position,f);buch.rotation.set(.5,e.sicht82+Math.PI,0,'YXZ');}
  else if(B.zustand==='faellt'){B.v-=dt*7;buch.position.y+=B.v*dt;buch.rotation.x+=(0-buch.rotation.x)*Math.min(1,dt*3);if(buch.position.y<=a.y+.13){buch.position.y=a.y+.13;B.zustand='liegt';cue('stone',.12,1.2,a);noise(.25,.09,340,90,'lowpass');for(let i=0;i<14;i++)flocke?.(buch.position.x+(Math.random()-.5)*.8,a.y+.1,buch.position.z+(Math.random()-.5)*.7,false,1);}}
  const schnell=B.ziel<B.auf?1.15:2.2;const war=B.auf;B.auf+=klemme(B.ziel-B.auf,-dt*schnell,dt*schnell);if(war>.02&&B.auf<=.02&&B.ziel===0){B.auf=0;noise(.14,.2,900,140,'lowpass');tone(.3,.1,96,52,'sine');}buchLage(weich(B.auf));
  B.blattT+=dt*(B.rot?1.9:1.35);if(B.auf>.95&&(e.mode==='wind'&&B.blattT>1.4||B.blattT>(B.rot?1.6:3.4)))B.blattT=0;blatt.visible=B.auf>.9&&B.blattT<1;if(blatt.visible)blatt.rotation.z=weich(B.blattT)*(Math.PI-.3)+.15*(1-B.blattT)-.16;
  leder.emissive.setHex(B.rot?0xff9a80:0xffffff);leder.emissiveIntensity=(e.mode==='dead'?.05:B.rot?.26:.12)+(e.mode==='wind'?.2*klemme(1-e.clock/e.total):0);
  const lesen=e.mode!=='dead'&&e.mode!=='recover'&&!e.away;letternTick(dt,a,lesen,cam);
  if(!e.live&&e.mode!=='dead'&&(e.murmel82=(e.murmel82??.5)-dt)<=0){e.murmel82=1.9+Math.random();if(Math.hypot(held.x-a.x,held.z-a.z)<14)cue('read',.11,.72,a)||fluestern(5,.018);}
 }
 const ilar={
  auftritt(e){verwehen(.6,true);hinsehen(e.g.position,2.4,.5);tone(2.2,.06,73,69,'sine');cue('read',.2,.62,e.g.position);fluestern(7,.03,.8);},
  wind(e){const slash=e.kind===0;verwehen(.5);schreiben(e.at,e.radius,e.angle,slash?2.36:VOLL,e.total);werk?.halt('ilar',.25);ilarKlang=!slash&&!!werk?.treffen('ilar',e.total,{ort:e.g.position,laut:e.phase===2?1.1:1,dauer:e.total+1.9,aus:1.1});if(ilarKlang)return;fluestern(slash?3:e.phase===2?9:6,e.phase===2?.034:.026,slash?.7:1);if(e.kind===2||e.kind===3)fluestern(5,.02,1.5);tone(e.total,.035,e.phase===2?98:110,e.phase===2?92:110,'triangle');},
  treffer(e){verwehen(1.5);beben(.03);if(!ilarKlang){noise(.12,.13,2600,700,'bandpass');tone(.5,.08,e.kind===0?92:138,46,'triangle');}ilarKlang=false;if(e.kind!==0){einschlag(e.at.x,e.at.y,e.at.z,e.radius*.8,{steine:0,glut:e.phase===2?.6:0,stark:.03});}for(let i=0;i<8;i++)flocke?.(e.at.x+(Math.random()-.5)*e.radius,e.at.y+.15,e.at.z+(Math.random()-.5)*e.radius,Math.random()<.4,1);},
  wandel(e){B.rot=true;verwehen(1);ausbruch(46);B.blattT=0;hinsehen(e.g.position,1.75,.5);cue('read',.26,.55,e.g.position);cue('read',.2,1.28,e.g.position,.24,0);fluestern(16,.04,1.1);tone(1.7,.08,55,49,'sawtooth');einschlag(e.g.position.x,e.g.position.y,e.g.position.z,3.1,{steine:8,glut:.9,stark:.06});},
  tod(e){werk?.halt('ilar',.5);verwehen(.8,true);B.ziel=0;B.rot=false;const a=e.g.position;tone(3,.05,110,104,'sine',.5);},
  fallen(){if(B.zustand==='schwebt'){B.zustand='faellt';B.v=0;}},
  weg(e){e.k.wrap.rotation.y=0;for(const l of lettern)l.art='aus';letternTick(0,null,false);if(e.mode==='dead'&&B.zustand!=='schwebt'){B.zustand='liegt';B.ruhe=e;buch.visible=true;}else{buch.visible=false;B.zustand='aus';}},
  // Nach dem Sieg bleibt das geschlossene Buch liegen.
  rest(x,y,z,da){if(B.zustand==='aus'&&da){B.zustand='liegt';B.auf=B.ziel=0;buchLage(0);buch.position.set(x,y+.13,z);buch.rotation.set(0,-1.1,0,'YXZ');leder.emissiveIntensity=.05;}if(B.zustand==='liegt')buch.visible=da;},
  sicht(an){if(!an){buch.visible=worte.visible=false;}},vor:ilarVor,nach:ilarNach,tick:ilarTick};

 function tick(dt){bodenTick(dt);}
 function neu(){abbrechen();letzte='';schritt=0;blick.t=blick.dauer;bebenW=0;hatBasis=false;warnen(null,'');B.zustand='aus';buch.visible=worte.visible=false;for(const g of risse)g.visible=false;}
 // Im Ladebildschirm einmal sichtbar, damit Shader und Texturen bereit sind
 const alle=[buch,worte,stein,...risse,...Object.values(zeichen)];let sicht=null;
 function vorab(an,wo){if(an){sicht=alle.map(q=>[q,q.visible]);for(const q of alle)q.visible=true;risse[0].children[1].visible=true;if(wo)buch.position.copy(wo);}else if(sicht){for(const [q,v] of sicht)q.visible=v;sicht=null;}}
 return {sterben,abbrechen,loesen,zeit,hinsehen,beben,kameraVor,kamera,hieb,garran,einschlag,ilar,tick,neu,vorab,get laeuft(){return kino.t>=0;},get kinoZeit(){return kino.t;},buch:B};
}
