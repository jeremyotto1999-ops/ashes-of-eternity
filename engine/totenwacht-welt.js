// Die vergessene Totenwacht: Umbau der Welt vom Spielstart bis Garran (x < 14).
// Räumt Klötze, Reihen und Platzhalter weg und setzt Bauteile, Hütte, Grabwächter und Garrans Arena.
//
// Alle Bauteile teilen sich ein Material und werden je 12 m zu einem Objekt zusammengefasst.
// Mit ?welt=alt zeigt das Spiel die Welt wie bis V. 0.9.7. Begründungen: MAP_PRUEFUNG.md

import {schlankeGeometrie} from './totenwacht-schlank.js';
import {kerzenKoerper} from './kerzenflamme.js';

const ORDNER='./assets/totenwacht/';
export const HUETTE=[-138,-11.4],GRAEBER=[4,-6.15];
// Laternenpfähle am Weg durch das Gräberfeld: x, z, Drehung
export const LATERNEN=[[-104,-3.9,.3],[-96.6,4.1,2.7],[-89,-3.8,-.2],[-82.4,3.9,3.3],[-57.6,-4.4,.4],[-37.4,-4.3,-.3]];
const PFAHL=1.25;
// Ort der Flamme jedes Pfahls
export const FLAMMEN=LATERNEN.map(([x,z,r])=>[x+Math.sin(r)*.47,1.95,z+Math.cos(r)*.47]);

function zufall(seed){return ()=>((seed=(Math.imul(seed,1664525)+1013904223)>>>0)/4294967296);}

export function totenwachtWelt(T,Q){
 const {scene,obstacles,architecture,graveVisuals,treeVisuals,pathVisuals,newRoofs,zonen,fireSources,logicalLights,cryptTombs,finds,laden}=Q;let schutz=new Set();
 const teile=new Map();let huette=null,waechter=null,fertig=false,kitMat=null;const glutMat=kerzenKoerper(T);   // Kerzenflammen: von Anfang an da, nie null
 const M=new T.Matrix4(),V=new T.Vector3(),D=new T.Quaternion(),S=new T.Vector3(),E=new T.Euler();

 // ---- Vor dem Laden der Zonen: unpassende Bepflanzung und Doppeltes streichen ----
 for(const z of zonen){
  if(z.id==='waldweg')delete z.batches.treeB;
  if(z.id==='garran')for(const k of ['pillarBroken','urn'])delete z.batches[k];
 }

 let ladung=null;function vorab(){return ladung??=laden0().catch(e=>{ladung=null;throw e;});}
 async function laden0(){
  const [k,h,w]=await Promise.all(['bauteile','huette','waechter'].map(n=>laden(ORDNER+n+'.glb')));
  k.scene.updateMatrixWorld(true);
  k.scene.traverse(o=>{if(!o.isMesh)return;let n=o;while(n&&!n.name.startsWith('crypt_'))n=n.parent;
   const name=(n?.name||o.name).replace('crypt_','').replace(/_\d+$/,'');if(!teile.has(name))teile.set(name,[]);
   const flamme=o.material.name.startsWith('crypt_flame');if(!flamme&&!kitMat)kitMat=o.material;
   teile.get(name).push({g:o.geometry.clone().applyMatrix4(o.matrixWorld),flamme});});
  if(!kitMat)throw Error('bauteile.glb ohne Steinmaterial');
  kitMat=kitMat.clone();kitMat.name='totenwacht-stein';kitMat.vertexColors=true;kitMat.color.setHex(0xa8a69e);kitMat.roughness=.95;kitMat.side=T.FrontSide;kitMat.shadowSide=T.FrontSide;
  stein(kitMat,'bau');huette=h.scene;waechter=w.scene;   // erst jetzt darf aufbauen() loslegen
 }
 // Moos, Nässe und Wegekarte sind Zugaben: Fällt eine aus, wird trotzdem weitergebaut.
 const zugabe=(name,f)=>(...a)=>{try{return f?.(...a);}catch(e){console.warn('Totenwacht '+name+':',e);}};
 const stein=zugabe('Stein',Q.stein),wegBelag=zugabe('Weg',Q.weg),nachher=zugabe('Wegekarte',Q.nachher);

 // ---- Räumen ----
 const im=(x,z,r)=>x>=r[0]&&x<=r[1]&&z>=r[2]&&z<=r[3];
 const kiste=new T.Box3(),mass=new T.Vector3();
 function weg(o){o.removeFromParent();const i=architecture.indexOf(o);if(i>=0)architecture.splice(i,1);}
 function raeumen(r,{objekte=()=>true,buendel=()=>true,sperren=()=>true}={}){
  for(const o of [...scene.children]){
   if(schutz.has(o)||o.isLight||o.isPoints||o.isSprite||o.userData.eigen82)continue;
   if(o.isInstancedMesh){
    if(!buendel||o.userData.totenwacht)continue;let n=0,neu=false;const farbe=new T.Color();
    for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.decompose(V,D,S);if(im(V.x,V.z,r)&&buendel(V,S,o)){neu=true;continue;}
     if(n!==i){o.setMatrixAt(n,M);if(o.instanceColor){o.getColorAt(i,farbe);o.setColorAt(n,farbe);}}n++;}
    if(neu){o.count=n;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;if(!n)weg(o);else{o.boundingBox=null;o.computeBoundingSphere();}}
    continue;
   }
   if(!objekte||o.userData.totenwacht||!im(o.position.x,o.position.z,r))continue;
   kiste.setFromObject(o);if(kiste.isEmpty())continue;kiste.getSize(mass);if(mass.x>14||mass.z>14)continue;
   // Zusammengefasste Netze und Effekte stehen auf dem Ursprung, ihr Bild liegt woanders: dann zählt die Mitte ihrer Form
   if(o.position.x===0&&o.position.z===0&&(o.frustumCulled===false||o.geometry?.isInstancedBufferGeometry||!im((kiste.min.x+kiste.max.x)/2,(kiste.min.z+kiste.max.z)/2,r)))continue;
   if(objekte(o,mass))weg(o);
  }
  if(sperren)for(const q of obstacles)if(!q.totenwacht&&im(q.x,q.z,r)&&sperren(q))q.disabled=true;
 }
 function feuerWeg(wahl){for(let i=fireSources.length-1;i>=0;i--){const f=fireSources[i];if(!wahl(f))continue;f.g?.removeFromParent();if(f.light){const j=logicalLights.indexOf(f.light);if(j>=0)logicalLights.splice(j,1);f.light.removeFromParent();}fireSources.splice(i,1);}}

 // ---- Setzen ----
 const felder=new Map();
 function setze(name,x,z,{y=0,ry=0,rx=0,rz=0,s=1,ton=1,fuss,wurf=true,krumm=0}={}){
  const t=teile.get(name);if(!t){console.warn('Bauteil fehlt:',name);return;}
  const k=fuss===undefined?Math.floor(x/12)+(z>2?',s':',n'):Math.floor((x-14)/16)+(z>13?',t':z>2?',s':z>-12?',n':',m')+(wurf?'':',ohne');if(!felder.has(k))felder.set(k,[[],[]]);
  M.compose(V.set(x,y,z),D.setFromEuler(E.set(rx,ry,rz,'YXZ')),Array.isArray(s)?S.set(...s):S.setScalar(s));
  for(const q of t)felder.get(k)[q.flamme?1:0].push({g:q.g,m:M.clone(),ton,fuss,krumm});
 }
 const fest=(x,z,w,d)=>obstacles.push({x,z,w,d,totenwacht:true});
 // ziel: Gruppe oder Funktion x -> Gruppe. Mit art bekommt der Stein die Höhe über dem Boden mit (Kapitel II).
 let kitMat2=null;const stein2=art=>{if(!kitMat2){kitMat2=kitMat.clone();kitMat2.name='totenweg-stein';stein(kitMat2,art);}return kitMat2;};
 // Verbogene Mauerkronen von V. 0.9.36 bis 0.9.42, nur noch zum Vergleich (?look=42). Seit V. 0.9.43 stehen die Mauern wieder wie in V. 0.9.30.
 const GLATT=new URLSearchParams(location.search).get('look')!=='42';
 function verwittern(v,fuss,kraft){if(GLATT)return;const h=Math.max(0,v.y-fuss),t=Math.min(1,h/1.35),x=v.x,z=v.z,a=.5+.5*Math.sin(x*.93+z*.71+1.7*Math.sin(x*.37-z*.29)),b=.5+.5*Math.sin(x*2.9-z*2.3+Math.sin(x*1.7+z*1.9)*1.4),c=Math.sin(x*6.1+z*5.3);
  v.y-=kraft*t*t*(.44*a*a+.17*b+.035*c)*Math.min(1,h/.9);v.x+=kraft*t*.085*Math.sin(z*1.9+x*.8+h*1.6);v.z+=kraft*t*(.10*Math.sin(x*1.3+h*1.1)+.05*Math.sin(x*3.7+h*3.1));}
 function buendeln(ziel=scene,oberflaeche=null){
  const n3=new T.Matrix3();
  for(const [feld,paar] of felder)paar.forEach((liste,art)=>{
   if(!liste.length)return;let n=0;for(const q of liste)n+=q.g.index?q.g.index.count:q.g.attributes.position.count;
   const p=new Float32Array(n*3),nn=new Float32Array(n*3),uv=new Float32Array(n*2),c=new Float32Array(n*3),fu=oberflaeche&&!art?new Float32Array(n):null,fl=art?new Float32Array(n*3):null;let k=0;
   // Die Kamera blickt immer nach Norden: Rückseiten und Unterseiten sind nie zu sehen
   const A=new T.Vector3(),B=new T.Vector3(),C=new T.Vector3();
   for(const {g,m,ton,fuss=0,krumm} of liste){const a=g.attributes,ix=g.index,anz=ix?ix.count:a.position.count;n3.getNormalMatrix(m);const um=m.determinant()<0;let f0=0,f1=1,fp=0;if(fl){g.computeBoundingBox();f0=g.boundingBox.min.y;f1=Math.max(.001,g.boundingBox.max.y-f0);fp=Math.abs(m.elements[12]*7+m.elements[14]*11)%62;}
    for(let i=0;i<anz;i++){
     if(i%3===0){const e=q=>ix?ix.getX(i+q):i+q;A.fromBufferAttribute(a.position,e(0)).applyMatrix4(m);B.fromBufferAttribute(a.position,e(1)).applyMatrix4(m).sub(A);C.fromBufferAttribute(a.position,e(2)).applyMatrix4(m).sub(A);B.cross(C).normalize();if(um)B.negate();if(B.z<-.42||B.y<-.55){i+=2;continue;}}
     let j=i;if(um)j=i-i%3+(2-i%3);if(ix)j=ix.getX(j);
     V.fromBufferAttribute(a.position,j).applyMatrix4(m);if(krumm)verwittern(V,fuss,krumm);V.toArray(p,k*3);if(a.normal)V.fromBufferAttribute(a.normal,j).applyMatrix3(n3).normalize().toArray(nn,k*3);
     if(a.uv){uv[k*2]=a.uv.getX(j);uv[k*2+1]=a.uv.getY(j);}
     const t=Array.isArray(ton)?ton:[ton,ton,ton];c.set(t,k*3);if(fu)fu[k]=p[k*3+1]-fuss;if(fl)fl.set([(a.position.getY(j)-f0)/f1,fp,f1*Math.hypot(m.elements[4],m.elements[5],m.elements[6])],k*3);k++;}}
   if(!k)return;const g=new T.BufferGeometry();g.setAttribute('position',new T.BufferAttribute(p.slice(0,k*3),3));g.setAttribute('normal',new T.BufferAttribute(nn.slice(0,k*3),3));g.setAttribute('uv',new T.BufferAttribute(uv.slice(0,k*2),2));if(!art)g.setAttribute('color',new T.BufferAttribute(c.slice(0,k*3),3));if(fl)g.setAttribute('flamme82',new T.BufferAttribute(fl.slice(0,k*3),3));if(fu)g.setAttribute('fuss82',new T.BufferAttribute(fu.slice(0,k),1));
   g.computeBoundingSphere();g.computeBoundingBox();const mi=g.boundingBox.getCenter(new T.Vector3());mi.y=0;g.translate(-mi.x,0,-mi.z);
   const o=new T.Mesh(g,art?glutMat:oberflaeche?stein2(oberflaeche):kitMat);o.position.copy(mi);o.receiveShadow=!art;o.userData.totenwacht=true;if(feld.endsWith(',ohne'))o.userData.ohneSchatten82=true;o.name='Totenwacht';(typeof ziel==='function'?ziel(mi.x):ziel).add(o);
  });felder.clear();
 }

 // ---- Der Umbau ----
 const r=zufall(2412),nah=(a,b)=>a+(b-a)*r();
 function graeber(){
  // Reihen auflockern: drehen, neigen, einsinken lassen, einige fehlen oder liegen
  for(const v of [...graveVisuals]){const g=v.g,x=g.position.x,z=g.position.z;if(x>-15)continue;
   const reihe=Math.abs(Math.abs(z)-5.7)<.01||x<-150,hof=Math.abs(z)>14;const w=r(),liegt=r();
   const a=[r(),r(),r(),r(),r(),r()];
   if(reihe&&w<.34||hof&&w<.2){
    weg(g);graveVisuals.splice(graveVisuals.indexOf(v),1);
    for(const q of obstacles)if(!q.totenwacht&&Math.abs(q.x-x)<.05&&Math.abs(q.z-z)<.05&&q.w<1)q.disabled=true;
    const v0=z>0?z-.5:z-2.2,v1=z>0?z+2.2:z+.5;
    raeumen([x-.85,x+.85,v0,v1],{objekte:false,sperren:false,buendel:(p,s)=>p.y<.2&&Math.abs(p.z)<6.6&&s.y<.35});
    if(w<.12)setze('slab_broken',x+(a[0]-.5)*.5,z,{ry:a[1]*6,s:.9+a[2]*.4,ton:.8});else if(w<.2)setze('rubble',x,z,{ry:a[1]*6,s:.7+a[2]*.4,ton:.75});
    continue;}
   g.position.x+=(a[0]-.5)*(reihe?.5:.24);g.position.z+=(a[1]-.5)*.34;g.position.y=-a[2]*.16;
   g.rotation.y+=(a[3]-.5)*.62;g.rotation.z=(a[4]-.5)*.2;g.rotation.x=(a[5]-.5)*.16;
   const k=.84+a[0]*.34;g.scale.set(k,k*(.88+a[2]*.26),k);
   if(reihe&&liegt<.1){g.rotation.x=-1.36;g.position.y=.12;}
  }
 }
 // Glatte Mauerkästen werden zu gemauerten Stücken mit wechselnder Höhe, Rissen und Einstürzen.
 // Die Südseite bleibt niedrig, weil sie zwischen Kamera und Held liegt.
 function mauern(){
  const q=zufall(77241),kaesten=[],inst=[];
  for(const o of [...architecture]){const g=o.geometry?.parameters;if(o.geometry?.type!=='BoxGeometry'||o.position.x>-13||!g)continue;
   const l=Math.max(g.width,g.depth),d=Math.min(g.width,g.depth);if(g.height<1||g.height>1.7||d>.85||l<.9||Math.abs(o.position.y-g.height/2)>.02)continue;kaesten.push([o,g]);}
  for(const [o,g] of kaesten){const quer=g.depth>g.width,l=quer?g.depth:g.width,hof=l<1.2,laenge=hof||l<2?2.04:l+.22,n=Math.max(1,Math.round(laenge/1.62)),b=laenge/n,{x,z}=o.position,sued=z>2&&!quer;
   for(let i=0;i<n;i++){const v=(i+.5)*b-laenge/2,px=quer?x:x+v,pz=quer?z+v:z,w=q(),h=q(),welle=.5+.5*Math.sin(px*.31+pz*.2);
    let hoch=(sued?.62:1.12)+welle*(sued?.22:.42)+h*.14,ry=(quer?Math.PI/2:0)+(q()-.5)*.05+(sued||quer&&q()<.5?Math.PI:0);
    const name=w<.13?'wall_broken':w<.36?'wall_cracked':'wall';const ton=1.02+.26*q();
    if(w>.93&&!quer){setze('rubble',px,pz,{ry:h*6,s:[b*1.15,1.5,1.3],ton});setze('wall_broken',px,pz,{s:[b,.5,1.4],ry,ton,krumm:1});continue;}
    const c=Math.cos(ry),s=Math.sin(ry);setze(name,px+s*.18,pz+c*.18,{s:[b*1.015,hoch,1.45],ry,rz:(q()-.5)*.015,ton,krumm:1});
    if(w<.13)setze('rubble',px+s*.5,pz+c*.55,{ry:h*6,s:.7+h*.7,ton});
   }
   if(hof)fest(x,z,2,.8);
   inst.push([x-g.width/2-.35,x+g.width/2+.35,z-g.depth/2-.45,z+g.depth/2+.45]);weg(o);}
  // Abdeckplatten und Sockel der alten Kästen
  for(const o of [...scene.children]){if(!o.isInstancedMesh||o.geometry.type!=='BoxGeometry'||o.userData.totenwacht)continue;let n=0;const farbe=new T.Color();
   for(let i=0;i<o.count;i++){o.getMatrixAt(i,M);M.decompose(V,D,S);if(V.y<1.9&&inst.some(r=>im(V.x,V.z,r)))continue;
    if(n!==i){o.setMatrixAt(n,M);if(o.instanceColor){o.getColorAt(i,farbe);o.setColorAt(n,farbe);}}n++;}
   if(n!==o.count){o.count=n;o.instanceMatrix.needsUpdate=true;if(o.instanceColor)o.instanceColor.needsUpdate=true;if(!n)weg(o);else o.computeBoundingSphere();}}
 }
 function laternen(){
  for(const x of [-103,-91,-84])for(const z of [-3.6,3.6]){for(const o of [...scene.children])if(o.isSprite&&Math.abs(o.position.x-x)<.1&&Math.abs(o.position.z-z)<.1)o.removeFromParent();raeumen([x-.2,x+.2,z-.2,z+.2],{buendel:false});}
  for(const [x,z,ry] of LATERNEN){setze('lantern_post',x,z,{ry,s:PFAHL,ton:1.1,rz:.03*Math.sin(x)});setze('rubble',x+.12,z-.1,{ry:x,s:.42,ton:.7});fest(x,z,.24,.24);}
 }
 function hof(){
  // Orens Hütte stand südlich des Weges und verdeckte mit ihrem Dach das Bild. Sie steht jetzt nördlich und zeigt ihre Tür.
  raeumen([-145,-135,5.9,14.3],{objekte:o=>!(o.position.x<-143.95&&o.position.z<7.3),buendel:(p,s,o)=>o.geometry.type==='BoxGeometry'||p.x>-143.6,sperren:q=>q.x>-143.99&&q.w>.3||q.x<-143.95&&q.d>=6.9});
  for(let i=newRoofs.length-1;i>=0;i--)if(newRoofs[i].x===-140){newRoofs[i].roof.removeFromParent();newRoofs.splice(i,1);}
  for(let i=pathVisuals.length-1;i>=0;i--){const m=pathVisuals[i];if(m.position.x>-144.2&&m.position.x<-135.5&&m.position.z>2.9&&m.position.z<14&&!(Math.abs(m.position.z-4)<.6&&m.geometry.parameters.width>4)){m.removeFromParent();pathVisuals.splice(i,1);}}
  const [hx,hz]=HUETTE;raeumen([hx-4.4,hx+4.4,hz-3.2,hz+4.2],{});
  const h=huette;h.position.set(hx,-.06,hz);h.scale.set(.96,.86,.96);h.userData.totenwacht=true;
  h.traverse(o=>{if(!o.isMesh)return;const m=o.material,n=m.name;o.receiveShadow=true;m.roughness=1;m.metalness=0;
   if(n==='MI_RoundTiles')m.color.setHex(0x4b5058);else if(n==='MI_WoodTrim')m.color.setHex(0x6d6258);else if(n==='MI_Plaster')m.color.setHex(0x77726a);else m.color.setHex(0x8f8c86);
   if(n==='MI_RoundTiles'&&m.map){m.onBeforeCompile=s=>{s.fragmentShader=s.fragmentShader.replace('#include <map_fragment>','#include <map_fragment>\n float grau=dot(diffuseColor.rgb,vec3(.6,.3,.1));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(grau)*vec3(.92,1.02,1.12),.86);');};m.customProgramCacheKey=()=>'dachziegel';}
   if(n==='MI_WindowGlass'){m.color.setHex(0x1a1008);m.emissive?.setHex(0xff8a35);m.emissiveIntensity=.9;}
   stein(m,n==='MI_UnevenBrick'||n==='MI_RoundTiles'||n==='MI_Brick');});
  scene.add(h);fest(hx,hz,6.3,4.4);
  // Fensterlicht hinter der Öffnung
  const fenster=new T.Mesh(new T.PlaneGeometry(1.35,1.1),new T.MeshBasicMaterial({color:0xc9692a}));fenster.position.set(hx-1.92,1.42,hz+1.72);fenster.userData.totenwacht=true;scene.add(fenster);
  // Arbeitsplatz des Totengräbers: unfertiger Sarg, Bretter, Laterne an der Tür
  setze('plank_stack',hx+2.6,hz+2.95,{ry:1.45,s:[1.1,1.1,1.1],ton:.6});setze('coffin_open',hx-3.9,hz+2.5,{ry:.25,ton:.6});setze('lantern_post',hx+1.15,hz+2.7,{ry:-.2,s:1.05,ton:1.1});
  setze('stairs_low',hx,hz+2.32,{s:[1.5,.4,.8],ry:Math.PI,ton:.8});fest(hx+2.6,hz+2.95,1.7,1);fest(hx-3.9,hz+2.5,1.1,1.9);
  const f=finds.find(q=>q.i===0);if(f){f.x=hx-2.6;f.z=hz+3.5;f.m.position.set(f.x,0,f.z);}
  // Bretter, Schaufelstiel und Brennholz bekommen Holz statt einer glatten Farbe
  const holz=Q.holz();holz.wrapS=holz.wrapT=T.RepeatWrapping;holz.repeat.set(1,.3);holz.needsUpdate=true;for(const g of scene.children)if(g.userData.hof82)g.traverse(o=>{if(o.isMesh&&[0x594332,0x514031].includes(o.material.color.getHex())&&!o.material.map){o.material.map=holz;o.material.color.setHex(0x8d7a66);o.material.roughness=1;o.material.needsUpdate=true;}});
  // Der ganze Arbeitsplatz wird je Material ein Stück, der Aushub ein Erdhügel statt einzelner Kugeln
  for(const g of scene.children)if(g.userData.hof82){g.updateMatrixWorld(true);const nach=new Map();g.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;if(o.geometry.type==='IcosahedronGeometry'&&o.material.color.getHex()===0x554331){o.visible=false;return;}const k=o.material.color.getHex()+'|'+(o.material.map?.uuid||'');if(!nach.has(k))nach.set(k,[]);nach.get(k).push(o);});
   for(const l of nach.values()){if(l.length<2)continue;const p=[],n=[],u=[],v=new T.Vector3(),nm=new T.Matrix3();for(const o of l){const q=o.geometry.index?o.geometry.toNonIndexed():o.geometry,a=q.attributes;nm.getNormalMatrix(o.matrixWorld);for(let i=0;i<a.position.count;i++){v.fromBufferAttribute(a.position,i).applyMatrix4(o.matrixWorld);p.push(v.x,v.y,v.z);v.fromBufferAttribute(a.normal,i).applyMatrix3(nm).normalize();n.push(v.x,v.y,v.z);u.push(a.uv.getX(i),a.uv.getY(i));}o.visible=false;}
    const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));const m=new T.Mesh(q,l[0].material);m.receiveShadow=m.castShadow=true;m.userData.totenwacht=true;scene.add(m);}
   const e=new T.SphereGeometry(1,18,10,0,Math.PI*2,0,Math.PI/2),p=e.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.09*Math.sin(x*7+z*5)+.07*Math.sin(z*11-x*4);p.setXYZ(i,x*.62*r,y*.5*r-.04,z*1.25*r);}e.computeVertexNormals();const erde=Q.erde();erde.wrapS=erde.wrapT=T.RepeatWrapping;erde.repeat.set(2,1);erde.needsUpdate=true;
   const h=new T.Mesh(e,new T.MeshStandardMaterial({map:erde,color:0x6a5644,roughness:1}));h.position.set(-149.1,0,9.15);h.receiveShadow=true;h.userData.totenwacht=true;scene.add(h);grab.aushub=h;}
  // Kleine Leuchtketten der Fundstücke: drei statt sieben Lagen, im Bild kaum zu unterscheiden
  for(const g of scene.children)if(g.isGroup&&g.position.x<14&&g.children.length===7&&g.children.every(c=>c.isSprite))for(const i of [2,3,4,5])g.children[i].layers.disable(0);
  // Grüne Kugelpaare ohne Zweck
  for(const g of scene.children)if(g.isGroup&&g.position.x<14&&g.children.some(c=>c.isMesh&&c.geometry.type==='SphereGeometry'&&c.material?.color?.getHex()===0x14291b))g.visible=false;
  // Tor zu Kapitel II: Stein so dunkel wie die Halle davor
  const tor=scene.children.find(g=>g.isGroup&&g.position.x===13&&g.position.z===0&&g.children.length);const dunkel=new Map();tor?.traverse(o=>{if(!o.isMesh||Array.isArray(o.material))return;let m=dunkel.get(o.material);if(!m){m=o.material.clone();m.onBeforeCompile=o.material.onBeforeCompile;m.customProgramCacheKey=o.material.customProgramCacheKey;m.color.multiplyScalar(.5);dunkel.set(o.material,m);}o.material=m;});
  // Werkbank im Freien bekommt Gesellschaft statt der alten Hüttenwand
  setze('coffin',-141.6,10.6,{ry:.5,ton:.55});setze('coffin',-140.5,11.5,{ry:1.9,ton:.5});setze('plank_stack',-142.6,12.4,{ry:.2,ton:.55});fest(-141.3,11,2.4,2.4);
  pfad(-137.6,-1.2,hx,hz+2.6,2);
 }
 function pfad(ax,az,bx,bz,w){pathVisuals.push({geometry:{parameters:{width:w,height:.04,depth:Math.hypot(bx-ax,bz-az)+.55}},position:new T.Vector3((ax+bx)/2,0,(az+bz)/2),rotation:{y:Math.atan2(bx-ax,bz-az)},removeFromParent(){}});}
 function hoefe(){
  // Gräberhöfe: flache Platten werden zu echten Särgen und Sarkophagen, jeder in anderem Zustand
  const art=['sarcophagus','slab','sarcophagus_open','coffin_open','sarcophagus','coffin','sarcophagus_open','sarcophagus'];
  cryptTombs.forEach((q,i)=>{if(q.x===-68&&q.z<0)q.z=-11.6;q.done=true;for(const c of q.tomb.children)c.visible=false;q.tomb.userData.totenwacht=true;const a=art[i%art.length],o={ry:.3*Math.sin(q.x*1.7+q.z),s:a.startsWith('coffin')?.95:.86,ton:a.startsWith('coffin')?.6:.9};
   if(a==='slab'){setze('slab_broken',q.x,q.z,{...o,s:1.7});setze('skeleton',q.x+.1,q.z+.2,{...o,y:.08,s:.85,ton:.7});}
   else{setze(a,q.x,q.z,o);fest(q.x,q.z,.95,1.7);}
   if(a==='sarcophagus_open')setze('bone_pile',q.x+.95,q.z+.7,{ry:q.x,s:.7,ton:.7});});
  // Krypta: Säulen vor dem Gitter, Nischen an der Rückwand
  for(const x of [-68,-62]){raeumen([x-.1,x+.1,-9.7,-9.5],{objekte:(o,m)=>m.y>2.5&&m.x<.9,buendel:false,sperren:false});setze('pillar',x,-9.35,{s:[1.35,1.42,1.35],ton:.95});}
  for(const x of [-67.3,-62.7])setze('wall_niche',x,-13.4,{s:[1,1.35,.8],ton:.9});
  for(const [x,z] of [[-69.6,-9],[-60.4,-8.9]])setze('rubble',x,z,{ry:x,s:1.3,ton:.8});
 }
 function gasse(){
  // Zwischen Waldweg und Tor: hier endeten die Leichenzüge, die Garran nicht mehr einließ.
  raeumen([-37,-14.6,-6.62,6.62],{objekte:(o,m)=>architecture.includes(o)&&m.x<1.3,buendel:(p,s,o)=>o.geometry.type==='BoxGeometry'&&Math.abs(p.z)>4.6,sperren:q=>q.w===1.1&&q.d===.8});
  // Engstelle am Ende des Waldwegs: geborstener Mauerdurchgang
  setze('wall_arch_broken',-42.6,-4.7,{s:[1.7,1.75,2],ton:.85,ry:.12});setze('pillar_broken',-41.2,-3.6,{s:1.15,ry:.4,ton:.9});setze('wall_broken',-42.4,4.7,{s:[1.7,.95,2],ry:Math.PI+.15,ton:.8});setze('rubble',-41.4,3.7,{s:1.6,ry:2,ton:.8});setze('slab_broken',-43.8,-2.9,{s:1.2,ry:1,ton:.8});
  fest(-42.6,-4.9,3.4,.9);fest(-41.2,-3.6,.8,.8);fest(-42.4,4.7,1.8,.8);
  // Nordseite: Särge, die niemand mehr begraben hat
  const N=[['sarcophagus',-34.2,-5.5,.12,.95,.9],['coffin',-31.6,-5.2,1.35,.95,.55],['coffin',-31.5,-5.9,1.5,.95,.5],['coffin_open',-29.5,-5.35,-.35,.95,.6],['sarcophagus_open',-23.8,-5.6,-.1,.95,.9],['coffin',-20.8,-5.3,.5,.95,.55]];
  for(const [n,x,z,ry,s,ton] of N){setze(n,x,z,{ry,s,ton});const quer=Math.abs(Math.sin(ry));fest(x,z,.9+quer*.9,1.8-quer*.8);}
  setze('coffin',-31.55,-5.5,{y:.47,ry:1.2,s:.95,ton:.6});setze('skeleton',-28.2,-4.7,{ry:2.2,s:.95,ton:.75});setze('candles',-34.1,-4.35,{s:.7});setze('candles',-22.7,-4.7,{s:.55,ry:1});
  for(const [n,x,z,ry,s] of [['pillar_broken',-26.6,-6,.6,1.35],['rubble',-26,-5.3,1,1.3],['slab_broken',-32.9,-3.9,2,1],['wall_broken',-18,-6.3,.1,1.3],['rubble',-17.4,-5.6,4,1.1]])setze(n,x,z,{ry,s,ton:.85});fest(-26.6,-6,1,1);fest(-18,-6.3,1.4,.6);
  // Südseite bleibt niedrig, damit die Kamera frei sieht
  for(const [n,x,z,ry,s,ton] of [['slab_broken',-35,5.1,1,1.4,.8],['coffin',-32.2,5.6,1.2,.9,.5],['rubble',-28.6,5.4,3,1.5,.75],['bone_pile',-25.6,5.2,0,.9,.7],['coffin_open',-22.4,5.5,1.75,.9,.55],['rubble',-19.3,5.8,1,1.3,.75],['slab_broken',-17,4.9,2.4,1.2,.8]])setze(n,x,z,{ry,s,ton});
  fest(-32.2,5.6,1.7,.9);fest(-22.4,5.5,1.7,.9);
 }
 let statuen=null;
 function figuren(orte){
  const rumpf=[];waechter.updateMatrixWorld(true);waechter.traverse(o=>{if(o.isMesh)rumpf.push(o);});
  for(const o of rumpf){const m=o.material;m.color.setHex(0x9aa0a8);m.roughness=.95;m.metalness=0;stein(m,true);
   for(const [i,ort] of orte.entries()){const n=new T.Mesh(o.geometry,m);const [x,y,z,ry,s]=ort;n.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(s,s,s)).multiply(o.matrixWorld));n.userData.totenwacht=true;n.receiveShadow=true;scene.add(n);}}
 }
 // Einzelne Wächterstatue für Kapitel II
 let statueMat=null;
 function figur([x,y,z,ry,s],ziel){waechter.updateMatrixWorld(true);waechter.traverse(o=>{if(!o.isMesh)return;if(!statueMat){statueMat=o.material.clone();statueMat.color.setHex(0x9aa0a8);statueMat.roughness=.95;statueMat.metalness=0;stein(statueMat,'fels2');}
  const n=new T.Mesh(o.geometry,statueMat);n.applyMatrix4(new T.Matrix4().compose(new T.Vector3(x,y,z),new T.Quaternion().setFromAxisAngle(new T.Vector3(0,1,0),ry),new T.Vector3(s,s,s)).multiply(o.matrixWorld));n.userData.totenwacht=true;n.receiveShadow=true;n.name='Statue';ziel.add(n);});}
 // Fallgitter als eigenes Objekt, weil es beim Öffnen verschwindet
 function gitter(breite,ry){const g=teile.get('portcullis')[0].g.clone();g.computeBoundingBox();const b=g.boundingBox,m=b.getCenter(new T.Vector3());g.translate(-m.x,-b.min.y,-m.z);g.scale(breite/(b.max.x-b.min.x),2.7/(b.max.y-b.min.y),1.4);const n=g.attributes.position.count,h=new Float32Array(n);for(let i=0;i<n;i++)h[i]=g.attributes.position.getY(i);g.setAttribute('fuss82',new T.BufferAttribute(h,1));g.setAttribute('color',new T.BufferAttribute(new Float32Array(n*3).fill(.8),3));g.computeBoundingSphere();const o=new T.Mesh(g,stein2('bau2'));o.rotation.y=ry;o.receiveShadow=true;o.name='Fallgitter';o.userData.totenwacht=true;return o;}
 const arena={feuer:[],lohe:[],symbol:null,kerzen:null};
 function halle(){
  raeumen([-13.9,13.9,-8.2,8.2],{objekte:(o,m)=>o.isMesh&&!(m.x>20)&&o.geometry.type!=='PlaneGeometry'||o.position.x>10&&o.position.x<10.3,buendel:(p,s,o)=>o.geometry.type==='BoxGeometry',sperren:q=>q.x>-13&&q.x<12&&Math.abs(q.z)>4});
  for(const o of [...scene.children])if(o.isMesh&&o.geometry.type==='PlaneGeometry'&&Math.abs(o.position.x)<1&&Math.abs(o.position.z)<.1&&[28,25].includes(o.geometry.parameters.width))weg(o);
  feuerWeg(f=>Math.abs(f.x)<=13&&f.h<1.2);
  // Boden: dasselbe Pflaster wie der Weg, mit ausgefranstem Rand
  pathVisuals.push({geometry:{parameters:{width:25.4,height:.04,depth:11.6}},position:new T.Vector3(.2,0,0),rotation:{y:0},removeFromParent(){}});
  const bm=new T.MeshStandardMaterial({color:0xe4ddca,roughness:1,map:Q.erde()});bm.map.wrapS=bm.map.wrapT=T.RepeatWrapping;bm.map.repeat.set(12,8);wegBelag(bm);const boden=new T.Mesh(new T.PlaneGeometry(30,34),bm);boden.rotation.x=-Math.PI/2;boden.position.set(0,-.047,-4);boden.receiveShadow=true;boden.userData.totenwacht=true;scene.add(boden);
  // Siegel des Ordens der Letzten Ruhe: die zerbrochene Glocke, eingelassen in den Boden
  arena.symbol=siegel();arena.symbol.position.set(4,.012,0);scene.add(arena.symbol);
  // Westtor: Garran schloss es von innen. Das Fallgitter liegt jetzt verbogen am Boden.
  setze('pillar',-13.6,-3.1,{s:[1.7,1.85,1.7],ton:1});setze('pillar_broken',-13.6,3.5,{s:[1.5,1.25,1.5],ry:.5,ton:.95});
  for(const [z,s,n] of [[-4.5,[1.45,2.5,1.6],'wall'],[-5.95,[1.45,2.1,1.6],'wall_cracked']])setze(n,-13.6,z,{s,ry:Math.PI/2,ton:.85});
  setze('wall_half',-13.7,5.2,{s:[1.9,1.1,1.6],ry:Math.PI/2+.05,ton:.8});setze('wall_broken',-13.6,6.6,{s:[1.2,.8,1.6],ry:Math.PI/2,ton:.8});
  setze('portcullis',-14.9,2.6,{y:.1,rx:-Math.PI/2+.07,ry:.7,s:[1.7,1.35,1.4],ton:.9});
  fest(-13.6,-5,.8,4.6);fest(-13.6,5.1,.8,4);
  // Nordmauer: wechselnde Höhen, Pfeiler, Nischen mit Urnenplätzen, eine Bresche
  const mauer=[['wall',-12.2,2.2],['wall_cracked',-10.6,1.9],['wall_niche',-8.6,1.5],['wall_broken',-6.7,1.7],['wall_half',-5.1,1.5],['wall',-3.5,2.1],['wall_cracked',-1.9,2.5],['wall',-.4,2.9],['wall',8.4,2.8],['wall_cracked',10,2.3],['wall',11.5,2.5]];
  mauer.forEach(([n,x,h],i)=>setze(n,x,-7.45,{s:[1.62,n==='wall_half'?h*1.4:h,n==='wall_niche'?.7:1.5],ton:.8+.08*Math.sin(i*2.1)}));
  for(const [x,h] of [[-11.4,1.35],[-2.7,1.5],[1.4,1.75],[6.6,1.75],[12.2,1.6]])setze('pillar',x,-7.05,{s:[1.15,h,1.15],ton:.95});
  setze('rubble',-6.2,-6.5,{s:1.9,ry:1,ton:.8});setze('rubble',-4.9,-6.8,{s:1.4,ry:3,ton:.8});setze('slab_broken',-7.6,-6.2,{s:1.2,ry:.5,ton:.85});
  fest(-5.7,-7.3,14.5,1);fest(4,-7.3,6,1);fest(10,-7.3,5,1);
  // Drei gepflegte Gräber ohne Namen unter einem Bogen: ein großes, zwei kleine. Hierhin sieht Garran, wenn er fällt.
  const [gx,gz]=GRAEBER;setze('wall_arch',gx,-7.5,{s:[2.3,1.95,1.5],ton:.95});
  for(const [x,s] of [[gx-1.25,.56],[gx,.94],[gx+1.2,.5]]){setze('sarcophagus',x,gz-.15*(1-s),{s:[s,s*.55,s*.8],ton:1.05});}
  setze('candles',gx-.65,gz+.62,{s:.55});setze('candles',gx+.68,gz+.5,{s:.42,ry:2});setze('candles',gx+.1,gz+.85,{s:.33,ry:1});fest(gx,gz,3.6,1.5);
  // Dahinter hohe Ruinen als Silhouette
  setze('wall_arch_broken',-8.6,-11.4,{s:[2.9,2.9,2.4],ton:.6,ry:.15});setze('wall_arch',gx+.4,-12.6,{s:[3.6,3.3,2.4],ton:.6});setze('wall_broken',11.4,-11.2,{s:[3.4,4.2,2.6],ry:-.2,ton:.6});setze('pillar',-1.2,-11.6,{s:[2,2.6,2],ton:.6});
  // Südrand niedrig: Trümmer statt Mauer
  for(const [n,x,ry,s] of [['wall_half',-11.6,.05,[1.7,.9,1.4]],['rubble',-9.6,1,1.6],['wall_half',-7.4,-.08,[1.8,.8,1.4]],['slab_broken',-5.2,2,1.5],['rubble',-2.6,4,1.8],['wall_half',-.3,.1,[1.6,.7,1.4]],['pillar_broken',2.4,1.2,.7],['wall_half',5.2,-.05,[1.9,.85,1.4]],['rubble',7.6,2.5,1.7],['slab_broken',9.4,.6,1.4],['wall_half',11.3,.04,[1.6,.9,1.4]]])setze(n,x,7.15+.15*Math.sin(x),{ry,s,ton:.75});
  fest(0,7.2,26,.7);
  // Feuerschalen auf Pfosten, unregelmäßig verteilt
  for(const [x,z,h] of [[-11.6,-5.6,1.15],[-3.4,-5.9,1.2],[8.9,-5.7,1.25],[11.4,4.9,.7],[-11.8,5.6,.7]]){setze('railing_stone_post',x,z,{s:[1.5,h,1.5],ton:.95});fest(x,z,.55,.55);arena.feuer.push(Q.feuer(x,h*.88,z,.75));}
  for(const [x,z,ry] of [[8.2,-5.2,1.1],[-9.6,-5.9,.3],[9.8,5.6,2]])setze('bone_pile',x,z,{ry,s:.8,ton:.65});
  siegBauen();
  // Hinter dem Osttor liegt bis zum Sieg nur Dunkelheit: Boden, damit dort kein Loch klafft
  const jm=new T.MeshStandardMaterial({color:0x5b5a55,roughness:1,map:Q.erde()});jm.map.wrapS=jm.map.wrapT=T.RepeatWrapping;jm.map.repeat.set(14,36);
  const jen=new T.Group();jen.userData.totenwacht=true;scene.add(jen);arena.jenseits=jen;const b=new T.Mesh(new T.PlaneGeometry(46,120),jm);b.rotation.x=-Math.PI/2;b.position.set(37.8,-.06,-20);b.receiveShadow=true;jen.add(b);
  const baum=treeVisuals[2]?.g;if(baum)for(const [x,z,s,ry] of [[19,-6.5,1.5,1],[24.5,-3.5,1.2,3],[17.2,5.4,1,5],[28,-12,1.8,2],[21,-15,1.6,4],[16.5,-13,1.3,0]]){const k=baum.clone(true);k.position.set(x,-.1,z);k.scale.multiplyScalar(s);k.rotation.y=ry;jen.add(k);}
  figuren([[1.35,0,-6.35,.25,1.45],[6.75,0,-6.35,-.25,1.45],[-15.7,0,-5.1,.5,1.62],[-25.2,0,-5.6,.2,1.35]]);
  fest(1.35,-6.4,.8,.8);fest(6.75,-6.4,.8,.8);fest(-15.7,-5.1,.9,.9);fest(-25.2,-5.6,.8,.8);
 }
 // Nach dem Sieg: Die Feuer erlöschen, Mondlicht fällt auf die drei Gräber, davor liegen Garrans Asche und Schwert.
 const sieg={da:false,gruppe:null,licht:null,strahl:null,asche:null,zeit:0};
 function siegBauen(){
  const g=sieg.gruppe=new T.Group();g.userData.totenwacht=true;g.visible=false;scene.add(g);const [gx,gz]=GRAEBER;buendeln();
  for(const [x,z,s] of [[-1.9,.95,.62],[-1.45,1.25,.4],[-.35,1.3,.5],[.45,1.45,.36],[1.35,1.2,.55],[1.85,.8,.42],[-.9,1.6,.3],[2.35,1.3,.33]])setze('candles',gx+x,gz+z,{s,ry:x*3});buendeln(g);
  const c=document.createElement('canvas');c.width=64;c.height=128;const x=c.getContext('2d'),bild=x.createImageData(64,128);for(let j=0;j<128;j++)for(let i=0;i<64;i++){const a=Math.pow(Math.sin(i/63*Math.PI),1.6)*Math.min(1,j/40)*Math.min(1,(127-j)/26)*(.75+.25*Math.sin(i*.55)*Math.sin(i*.23+1)),k=(j*64+i)*4;bild.data[k]=170;bild.data[k+1]=196;bild.data[k+2]=235;bild.data[k+3]=a*255;}x.putImageData(bild,0,0);
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const m=new T.Mesh(new T.PlaneGeometry(4.6,9),new T.MeshBasicMaterial({map:t,transparent:true,opacity:0,depthWrite:false,blending:T.AdditiveBlending,fog:false}));m.position.set(gx+.7,4.1,gz-.1);m.rotation.z=-.2;g.add(m);sieg.strahl=m;
  sieg.licht=Q.licht(0xa9c4ff,0,13,gx+.3,3.6,gz+1.6);
  sieg.asche=new T.Group();sieg.asche.position.set(gx,0,-2.4);g.add(sieg.asche);
  const ac=document.createElement('canvas');ac.width=ac.height=128;const y=ac.getContext('2d'),q=zufall(909);for(let i=0;i<420;i++){const a=q()*6.283,rr=Math.pow(q(),.8)*56,f=20+q()*46;y.fillStyle='rgba('+f+','+(f-1)+','+(f-3)+','+(.5*(1-rr/62))+')';y.beginPath();y.arc(64+Math.cos(a)*rr,64+Math.sin(a)*rr*.8,2+q()*7,0,6.3);y.fill();}
  const at=new T.CanvasTexture(ac);at.colorSpace=T.SRGBColorSpace;const ap=new T.Mesh(new T.PlaneGeometry(3.1,3.1),new T.MeshStandardMaterial({map:at,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-3}));ap.rotation.x=-Math.PI/2;ap.position.y=.03;sieg.asche.add(ap);
  const hm=new T.MeshStandardMaterial({color:0x35332f,roughness:1}),hg=new T.SphereGeometry(.62,14,6,0,6.283,0,1.57),hp=hg.attributes.position;for(let i=0;i<hp.count;i++){const n=.86+.28*Math.sin(hp.getX(i)*9+hp.getZ(i)*7)*Math.sin(hp.getZ(i)*11);hp.setXYZ(i,hp.getX(i)*n*1.1,hp.getY(i)*.3*n,hp.getZ(i)*n*.8);}hg.computeVertexNormals();const h=new T.Mesh(hg,hm);h.receiveShadow=true;sieg.asche.add(h);
  Q.klinge?.().then(a=>{const k=a.scene.clone(true),w=new T.Group();k.traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.userData={};o.geometry=schlankeGeometrie(T,o.geometry);}});w.add(k);const bb=new T.Box3().setFromObject(w),s=bb.getSize(new T.Vector3()),mitte=bb.getCenter(new T.Vector3()),f=2.6/s.y;k.scale.multiplyScalar(f);k.position.multiplyScalar(f).sub(mitte.multiplyScalar(f));w.rotation.set(-Math.PI/2+.05,0,.9);w.position.set(.95,.1,.35);sieg.asche.add(w);}).catch(()=>{});
 }
 function siegStand(an,ort){
  if(!sieg.gruppe||an===sieg.da)return;sieg.da=an;sieg.gruppe.visible=an;
  if(an){sieg.zeit=performance.now();if(ort&&Math.abs(ort.x)<11&&Math.abs(ort.z)<5.6&&(ort.x||ort.z))sieg.asche.position.set(ort.x,0,ort.z);for(const f of arena.feuer){const i=fireSources.indexOf(f);if(i>=0)fireSources.splice(i,1);f.g.visible=false;f.light.intensity=0;}}
  else{sieg.licht.intensity=0;for(const f of arena.feuer)if(!fireSources.includes(f))fireSources.push(f);}
 }
 // Lysas Grab: offen, bis Garran fällt. Danach liegt Erde darauf und ein Stein steht am Kopfende.
 // Der Name steht nur darin, wenn Oren ihn wieder kennt.
 const grab={aushub:null,gruppe:null,tafel:null,name:null};
 function grabBauen(){
  const g=grab.gruppe=new T.Group();g.name='Lysas_Grab';g.userData.totenwacht=true;g.position.set(-148,0,9.2);const m=grab.aushub.material;
  const e=new T.SphereGeometry(1,20,8,0,6.283,0,1.57),p=e.attributes.position;for(let i=0;i<p.count;i++){const x=p.getX(i),y=p.getY(i),z=p.getZ(i),r=1+.05*Math.sin(x*8+z*6)+.04*Math.sin(z*13);p.setXYZ(i,Math.sign(x)*Math.pow(Math.abs(x),.7)*.62*r,y*.34*r,Math.sign(z)*Math.pow(Math.abs(z),.7)*1.16*r);}e.computeVertexNormals();
  const hue=new T.Mesh(e,m);hue.receiveShadow=true;g.add(hue);
  const f=new T.Shape();f.moveTo(-.36,-.1);f.lineTo(.36,-.1);f.lineTo(.36,.78);f.quadraticCurveTo(.34,1.06,0,1.1);f.quadraticCurveTo(-.34,1.06,-.36,.78);f.closePath();
  const sg=new T.ExtrudeGeometry(f,{depth:.13,bevelEnabled:true,bevelSize:.03,bevelThickness:.03,bevelSegments:2,curveSegments:8}),sm=new T.MeshStandardMaterial({color:0x7d7a72,roughness:.96});stein(sm,true);const s=new T.Mesh(sg,sm);s.position.set(0,0,-1.32);s.rotation.set(-.05,.04,.02);s.castShadow=s.receiveShadow=true;g.add(s);
  const c=document.createElement('canvas');c.width=256;c.height=128;const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;const tafel=grab.tafel=new T.Mesh(new T.PlaneGeometry(.62,.31),new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));tafel.position.set(0,.66,.166);s.add(tafel);
  setze('candles',.52,-1.0,{s:.42});buendeln(g);scene.add(g);
 }
 function grabStand(zu,name){
  if(!grab.aushub)return;if(!grab.gruppe)grabBauen();if(grab.gruppe.visible!==zu){grab.gruppe.visible=zu;grab.aushub.visible=!zu;}
  if(grab.name===name)return;grab.name=name;const t=grab.tafel.material.map,x=t.image.getContext('2d'),male=()=>{x.clearRect(0,0,256,128);if(grab.name){x.textAlign='center';x.font='88px "Pirata One",Georgia,serif';x.fillStyle='rgba(205,200,186,.55)';x.fillText('Lysa',129,92);x.fillStyle='rgba(18,17,16,.92)';x.fillText('Lysa',127,90);}t.needsUpdate=true;};male();document.fonts?.load('88px "Pirata One"').then(male).catch(()=>{});
 }
 function siegel(){
  const c=document.createElement('canvas');c.width=c.height=512;const x=c.getContext('2d'),q=zufall(77);x.translate(256,256);x.strokeStyle=x.fillStyle='rgba(12,12,13,.86)';
  const ring=(R,b)=>{x.lineWidth=b;for(let i=0;i<40;i++){if(q()<.16)continue;const a=i/40*6.283;x.beginPath();x.arc(0,0,R,a,a+.157+.01);x.stroke();}};ring(244,9);ring(222,4);ring(150,5);
  for(let i=0;i<12;i++){if(q()<.2)continue;x.save();x.rotate(i/12*6.283+.13);x.fillRect(-3,-212,6,50);x.fillRect(-12,-200,24,5);x.restore();}
  // Glocke mit Riss, der Klöppel liegt daneben
  x.lineWidth=11;x.beginPath();x.moveTo(-86,70);x.bezierCurveTo(-52,44,-62,-40,-34,-70);x.bezierCurveTo(-20,-88,20,-88,34,-70);x.bezierCurveTo(62,-40,52,44,86,70);x.stroke();
  x.beginPath();x.moveTo(-92,74);x.lineTo(-8,74);x.moveTo(26,74);x.lineTo(92,74);x.stroke();x.lineWidth=7;x.beginPath();x.moveTo(10,-82);x.lineTo(-8,-38);x.lineTo(14,-8);x.lineTo(-4,30);x.lineTo(12,72);x.stroke();
  x.beginPath();x.arc(0,-98,13,0,6.3);x.stroke();x.beginPath();x.arc(44,108,12,0,6.3);x.fill();
  x.globalCompositeOperation='destination-out';for(let i=0;i<160;i++){x.globalAlpha=.25+q()*.5;x.beginPath();x.arc(q()*512-256,q()*512-256,2+q()*13,0,6.3);x.fill();}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;
  const g=new T.PlaneGeometry(7.6,7.6);g.rotateX(-Math.PI/2);const m=new T.Mesh(g,new T.MeshStandardMaterial({map:t,transparent:true,depthWrite:false,roughness:1,polygonOffset:true,polygonOffsetFactor:-2}));m.receiveShadow=true;m.userData.totenwacht=true;return m;
 }
 function ferne(){
  // Helle Stümpfe am Horizont abdunkeln, die sonst wie weiße Wurzeln leuchten
  for(const o of scene.children)if(o.isGroup&&o.position.y===-.35&&o.position.x<14||o.userData.fern82)o.traverse(n=>{if(n.isMesh&&n.material?.color?.getHex()===0xffffff){n.material=n.material.clone();n.material.color.setHex(0x4a4f58);}});
 }
 function aufbauen(){
  if(fertig||!huette)return fertig;fertig=true;schutz=Q.schutz();
  for(const [n,f] of Object.entries({mauern,graeber,laternen,hof,hoefe,gasse,halle,ferne}))try{f();}catch(e){console.warn('Totenwacht '+n+':',e);}
  buendeln();for(const o of scene.children)schlank(o);nachher();return true;
 }
 // Fein gebaute Modelle nach und nach durch dieselbe Form mit weniger Dreiecken ersetzen
 let zeiger=0;const kapitel2Zonen=()=>new Set(zonen.filter(z=>z.chapter).map(z=>z.g));
 function schlank(o){const held=Q.held();if(o===held||o.position.x>=14||o.userData.kapitel2||o.isLight||o.isSprite||kapitel2Zonen().has(o))return;o.traverse(n=>{if(n.isMesh&&!n.userData.totenwacht){const g=schlankeGeometrie(T,n.geometry);if(g!==n.geometry)n.geometry=g;}});}
 function tick(kapitel2,gewonnen,ort){
  siegStand(!!gewonnen,ort);if(sieg.da){const v=Math.min(1,(performance.now()-sieg.zeit)/5000);sieg.licht.intensity=34*v;sieg.strahl.material.opacity=.62*v;}
  const l=scene.children;if(fertig&&l.length)for(let i=0;i<8;i++)schlank(l[zeiger=(zeiger+1)%l.length]);
  if(arena.jenseits&&arena.jenseits.visible===!!kapitel2)arena.jenseits.visible=!kapitel2;}
 return {tick,vorab,teileLaden:vorab,setze,buendeln,figur,gitter,schale:(x,y,z,h)=>Q.feuer(x,y,z,h),aufbauen,arena,grabStand,get fertig(){return fertig;}};
}
