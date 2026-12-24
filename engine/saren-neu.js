// Saren, neues Aussehen: Figur, Aderstab, Mantel als Federkette, Aderleuchten, Blutfäden.
// Benutzung: const s=await sarenBauen(T,laden,clips); s.spiele('Idle_Loop'); je Bild s.schritt(dt,{magie:0..1})
export const SAREN_DATEIEN=['assets/figuren/saren.glb','assets/figuren/aderstab.glb'];
const KETTEN=8,GLIEDER=3;
export async function sarenBauen(T,laden,clips,klon){
 const [koerper,stabDatei]=await Promise.all(SAREN_DATEIEN.map(f=>laden(f)));
 const modell=klon?klon(koerper.scene):koerper.scene,stab=stabDatei.scene.clone(true);
 const gruppe=new T.Group();gruppe.name='Saren';gruppe.add(modell);
 let koerperNetz,handNetz;modell.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=true;if(/Haende/.test(o.material.name))handNetz=o;else koerperNetz=o;}});
 for(const n of [koerperNetz,handNetz])n.material.userData.eigen82=true;
 // Jede Figur bekommt eigene Stoffe, damit das Leuchten nicht auf andere übergreift.
 for(const n of [koerperNetz,handNetz]){n.material=n.material.clone();n.material.envMapIntensity=.6;}
 koerperNetz.material.side=T.DoubleSide;
 const stabStoffe=[];stab.traverse(o=>{if(o.isMesh){o.castShadow=true;o.material=o.material.clone();stabStoffe.push(o.material);}});
 const knochen=n=>modell.getObjectByName(n),handR=knochen('hand_r'),handL=knochen('hand_l'),becken=knochen('pelvis');
 const griff=new T.Group();griff.name='Grip770';griff.position.set(-.012,.085,.028);griff.rotation.set(Math.PI/2,0,0);griff.add(stab);handR.add(griff);
 const mixer=new T.AnimationMixer(modell);let aktion=null,schluessel='';
 const spiele=(name,blende=.2)=>{if(name===schluessel)return aktion;const c=clips.find(k=>k.name===name);if(!c)return aktion;const neu=mixer.clipAction(c).reset();neu.play();if(aktion)neu.crossFadeFrom(aktion,blende,false);aktion=neu;schluessel=name;return neu;};
 // ---------- Mantel ----------
 modell.updateMatrixWorld(true);
 const v=new T.Vector3(),w=new T.Vector3(),q=new T.Quaternion(),q2=new T.Quaternion(),q3=new T.Quaternion(),m=new T.Matrix4(),ketten=[];
 const beckenInv=new T.Matrix4().copy(becken.matrixWorld).invert(),beckenQ=becken.getWorldQuaternion(new T.Quaternion());
 for(let k=0;k<KETTEN;k++){
  const g=[...Array(GLIEDER)].map((_,l)=>knochen(`rock_${k}_${l}`)),p=g.map(b=>b.getWorldPosition(new T.Vector3()));
  const ende=p[2].clone().add(p[2].clone().sub(p[1]).setY(0).multiplyScalar(.8)).setY(p[2].y-.27);p.push(ende);
  ketten.push({g,ruheB:p.map(a=>a.clone().applyMatrix4(beckenInv)),laenge:[0,1,2].map(i=>p[i+1].distanceTo(p[i])),richtung:[0,1,2].map(i=>p[i+1].clone().sub(p[i]).normalize()),ruheQ:g.map(b=>b.quaternion.clone()),jetzt:p.map(a=>a.clone()),alt:p.map(a=>a.clone())});
 }
 ketten.forEach((c,k)=>{const d=ketten[(k+1)%KETTEN];c.ring=c.jetzt.map((p,i)=>p.distanceTo(d.jetzt[i]));});
 const beine=['l','r'].map(s=>[knochen('thigh_'+s),knochen('calf_'+s),knochen('foot_'+s)]),beinPunkte=beine.map(()=>[new T.Vector3(),new T.Vector3(),new T.Vector3()]);
 const anker=new T.Vector3(),mitte=new T.Vector3(),figurQ=new T.Quaternion(),beckenJetzt=new T.Quaternion(),kipp=new T.Quaternion();let rest=0,frisch=true;
 const schubKapsel=(p,a,b,r)=>{w.subVectors(b,a);const l=w.lengthSq(),t=Math.max(0,Math.min(1,v.subVectors(p,a).dot(w)/l));v.copy(a).addScaledVector(w,t);const dx=p.x-v.x,dy=p.y-v.y,dz=p.z-v.z,d=Math.sqrt(dx*dx+dy*dy+dz*dz);if(d<r&&d>1e-5){const s=(r-d)/d;p.x+=dx*s;p.y+=dy*s;p.z+=dz*s;}};
 const ruhe=[new T.Vector3(),new T.Vector3(),new T.Vector3(),new T.Vector3()],fuss=new T.Vector3();
 function mantel(dt,wind=0){
  modell.updateWorldMatrix(true,true);const mass=gruppe.getWorldScale(v).x*modell.scale.x,grund=gruppe.getWorldPosition(fuss).y+.02*mass;
  beine.forEach((b,i)=>b.forEach((k,j)=>k.getWorldPosition(beinPunkte[i][j])));
  // Ruhelage folgt dem Becken nur in Drehung um die Hochachse und zu einem Drittel in der Neigung
  modell.getWorldQuaternion(figurQ);becken.getWorldQuaternion(beckenJetzt);q.copy(figurQ).multiply(beckenQ);kipp.copy(q).slerp(beckenJetzt,.55);becken.getWorldPosition(anker);
  if(frisch||dt>.12){rest=0;}
  rest=Math.min(rest+dt,.05);const h=1/60;const zeit=performance.now()*.001;let runden=0;while(rest>=h*.999&&runden<3){rest-=h;runden++;}
  if(frisch)runden=1;
  for(let r=0;r<Math.max(1,runden);r++){for(let k=0;k<KETTEN;k++){const c=ketten[k];
   for(let i=0;i<4;i++){ruhe[i].copy(c.ruheB[i]).multiplyScalar(mass);ruhe[i].applyQuaternion(i?kipp:beckenJetzt).add(anker);}
   if(frisch||c.jetzt[3].distanceToSquared(ruhe[3])>2.2)for(let i=0;i<4;i++){c.jetzt[i].copy(ruhe[i]);c.alt[i].copy(ruhe[i]);}
   c.jetzt[0].copy(ruhe[0]);
   if(r<runden){
    for(let i=1;i<4;i++){const p=c.jetzt[i],a=c.alt[i],zug=[0,.16,.075,.045][i];v.copy(p);p.x+=(p.x-a.x)*.90;p.y+=(p.y-a.y)*.90-9.8*h*h*.5*mass;p.z+=(p.z-a.z)*.90;a.copy(v);
     p.lerp(ruhe[i],zug);const b=Math.sin(zeit*1.7+k*1.3+i*.6)*.00028*(1+wind*3)*i*mass;p.x+=b;p.z+=b*.6;
     for(const bp of beinPunkte){schubKapsel(p,bp[0],bp[1],.165*mass);schubKapsel(p,bp[1],bp[2],.12*mass);}
     if(p.y<grund)p.y=grund;}
    for(let n=0;n<2;n++)for(let i=0;i<3;i++){const l=c.laenge[i]*mass;v.subVectors(c.jetzt[i+1],c.jetzt[i]);const d=v.length()||1e-5;c.jetzt[i+1].addScaledVector(v,(l-d)/d);}
   }
  }
   // Stoffbahnen halten zusammen: Nachbarketten ziehen sich gegenseitig mit
   if(runden)for(let k=0;k<KETTEN;k++){const c=ketten[k],d=ketten[(k+1)%KETTEN];for(let i=1;i<4;i++){const l=c.ring[i]*mass*1.12;v.subVectors(d.jetzt[i],c.jetzt[i]);const e=v.length();if(e>l){v.multiplyScalar((e-l)/e*.5);c.jetzt[i].add(v);d.jetzt[i].sub(v);}}}
  }
  for(let k=0;k<KETTEN;k++){const c=ketten[k];
   // Drehungen in die Gelenke schreiben
   for(let i=0;i<3;i++){const b=c.g[i];b.parent.getWorldQuaternion(q2);v.subVectors(c.jetzt[i+1],c.jetzt[i]).normalize();w.copy(c.richtung[i]).applyQuaternion(figurQ);q3.setFromUnitVectors(w,v).multiply(figurQ);b.quaternion.copy(q2.invert().multiply(q3));b.updateWorldMatrix(false,false);}
  }
  frisch=false;
 }
 const a=new T.Vector3(),b=new T.Vector3();
 // Stab beim Stehen und Gehen aufrechter tragen; er gleitet durch die Hand, statt in den Boden zu stechen.
 const griffRuhe=griff.quaternion.clone(),hoch=new T.Vector3(0,1,0);let auf=0;
 function stabHalten(dt,ziel){
  auf+=(ziel-auf)*(1-Math.exp(-dt*9));griff.quaternion.copy(griffRuhe);stab.position.y=0;if(auf<.01)return;
  handR.updateWorldMatrix(true,false);handR.getWorldQuaternion(q);q2.copy(q).multiply(griffRuhe);v.copy(hoch).applyQuaternion(q2);gruppe.getWorldQuaternion(q3);w.set(-.10,1,.16).normalize().applyQuaternion(q3);
  q3.setFromUnitVectors(v,w).multiply(q2);griff.quaternion.copy(q.invert().multiply(q3)).slerp(griffRuhe,1-auf);
  griff.updateWorldMatrix(false,false);const s=gruppe.getWorldScale(a).x*modell.scale.x;a.set(0,-1.05,0).applyMatrix4(griff.matrixWorld);const tief=a.y-gruppe.getWorldPosition(b).y;if(tief<.01)stab.position.y=(.01-tief)/s;
 }
 // ---------- Blutfäden zwischen den Fingern ----------
 const paare=[['index_03_l','thumb_03_l'],['middle_03_l','thumb_03_l'],['index_03_l','middle_03_l'],['ring_03_l','middle_02_l'],['pinky_03_l','ring_03_l'],['ring_03_l','thumb_02_l']].map(p=>p.map(knochen)),TEIL=7,platz=new Float32Array(paare.length*TEIL*2*3),geo=new T.BufferGeometry(),idx=[];
 paare.forEach((_,k)=>{for(let i=0;i<TEIL-1;i++){const a=(k*TEIL+i)*2;idx.push(a,a+1,a+2,a+1,a+3,a+2);}});geo.setAttribute('position',new T.BufferAttribute(platz,3).setUsage(T.DynamicDrawUsage));geo.setIndex(idx);
 const fadenStoff=new T.MeshBasicMaterial({color:0x7a0d0c,side:T.DoubleSide,transparent:true,opacity:.85,depthWrite:false}),faeden=new T.Mesh(geo,fadenStoff);faeden.name='Blutfaeden';faeden.frustumCulled=false;handL.add(faeden);
 // Die linke Hand steht halb offen, sonst wären die Fäden nicht zu sehen.
 const offen=['index','middle','ring','pinky','thumb'].flatMap((f,i)=>[1,2,3].map(n=>{const b=knochen(`${f}_0${n}_l`);return b&&{b,q:b.quaternion.clone(),k:f==='thumb'?.5:.78-.10*(i%2)};})).filter(Boolean);
 const c=new T.Vector3();let magie=0,uhr=0;
 function fadenSchritt(){
  handL.updateWorldMatrix(true,true);m.copy(handL.matrixWorld).invert();let n=0;const at=faeden.geometry.attributes.position,feld=at.array;const unten=c.set(0,-1,0).transformDirection(m).clone();
  paare.forEach(([x,y],k)=>{a.setFromMatrixPosition(x.matrixWorld).applyMatrix4(m);b.setFromMatrixPosition(y.matrixWorld).applyMatrix4(m);const d=a.distanceTo(b),haeng=(.010+.12*d)*(1-.75*magie),dick=.00085+.0010*magie;
   for(let i=0;i<TEIL;i++){const t=i/(TEIL-1),s=4*t*(1-t);v.lerpVectors(a,b,t).addScaledVector(unten,haeng*s+Math.sin(uhr*(3+k)+t*9)*.0016*magie);const r=dick*(1-.45*s);w.set(k%2?r:0,k%2?0:r,r*.6);feld[n++]=v.x+w.x;feld[n++]=v.y+w.y;feld[n++]=v.z+w.z;feld[n++]=v.x-w.x;feld[n++]=v.y-w.y;feld[n++]=v.z-w.z;}});
  at.needsUpdate=true;
 }
 // ---------- Verwandlung "Die Rotvesper" (Entwurf): dieselbe Figur, Blutbänder kreisen, Adern und Augen brennen ----------
 const BAENDER=5,BT=26,bplatz=new Float32Array(BAENDER*BT*2*3),bg=new T.BufferGeometry(),bi=[];for(let k=0;k<BAENDER;k++)for(let i=0;i<BT-1;i++){const a=(k*BT+i)*2;bi.push(a,a+1,a+2,a+1,a+3,a+2);}bg.setAttribute('position',new T.BufferAttribute(bplatz,3).setUsage(T.DynamicDrawUsage));bg.setIndex(bi);
 const bandStoff=new T.MeshBasicMaterial({color:0x5c0a0a,side:T.DoubleSide,transparent:true,opacity:0,depthWrite:false}),band=new T.Mesh(bg,bandStoff);band.name='Rotvesper';band.frustumCulled=false;band.visible=false;gruppe.add(band);let vesper=0,vesperZiel=0;
 const verwandle=an=>{vesperZiel=an?1:0;};
 function bandSchritt(dt){vesper+=(vesperZiel-vesper)*(1-Math.exp(-dt*2.6));band.visible=vesper>.01;bandStoff.opacity=.85*vesper;if(!band.visible)return;let n=0;const at=band.geometry.attributes.position,bf=at.array;for(let k=0;k<BAENDER;k++){const w0=uhr*(.9+.13*k)*(k%2?-1:1)+k*1.257,h0=.35+.34*k;for(let i=0;i<BT;i++){const t=i/(BT-1),w=w0+t*2.3,r=(.62+.10*Math.sin(uhr*1.3+k*2+t*4))*(1.25-.45*vesper),y=h0+.16*Math.sin(w*1.5+uhr+k)+.10*Math.sin(t*9-uhr*2.4),d=.030*Math.sin(Math.PI*t)*(.75+.25*Math.sin(t*21+uhr*5));bf[n++]=Math.sin(w)*r;bf[n++]=y-d;bf[n++]=Math.cos(w)*r;bf[n++]=Math.sin(w)*(r+.012);bf[n++]=y+d;bf[n++]=Math.cos(w)*(r+.012);}}at.needsUpdate=true;}
 function schritt(dt,o){mixer.update(dt);nach(dt,o);}
 // Nach dem Mischer: Hand, Stab, Mantel, Fäden und Leuchten. Im Spiel führt das Spiel selbst den Mischer.
 function nach(dt,{name=schluessel,magie:ziel=0,wind=0,aufrecht=/Idle_Loop|Walk/.test(name)&&!/Spell/.test(name)?.8:/Jog/.test(name)?.3:0}={}){
  uhr+=dt;bandSchritt(dt);ziel=Math.max(ziel,vesper*.55);magie+=(ziel-magie)*(1-Math.exp(-dt*(ziel>magie?14:4)));for(const f of offen)f.b.quaternion.slerp(f.q,f.k);stabHalten(dt,aufrecht);mantel(dt,wind);fadenSchritt();
  const puls=.5+.5*Math.sin(uhr*2.1);handNetz.material.emissiveIntensity=.10+.10*puls+magie*(1.35+.25*Math.sin(uhr*17));
  for(const s of stabStoffe)s.emissiveIntensity=.16+.12*puls+magie*(1.9+.3*Math.sin(uhr*13));
  koerperNetz.material.emissiveIntensity=.34+.10*puls+magie*.8;fadenStoff.color.setRGB(.19+.55*magie,.010+.02*magie,.010+.015*magie);
 }
 return {gruppe,modell,stab,griff,mixer,spiele,schritt,nach,vesperSofort(an){vesper=vesperZiel=an?1:0;},stoffe:[koerperNetz.material,handNetz.material,...stabStoffe,fadenStoff,bandStoff],verwandle,get aktion(){return aktion},neuBeginnen(){frisch=true;}};
}
