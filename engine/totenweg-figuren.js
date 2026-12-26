// Gegner und Figuren aus Kapitel II im Stand der Totenwacht: Lumpen, Kutten, Säcke über dem Kopf, Fell und Dornen.
//
// Die Kleidung wird beim Laden aus dem vorhandenen Körper gebaut und mit ihm zu einem Netz verbunden. Sie folgt
// demselben Skelett, kostet also keinen eigenen Zeichenaufruf. Werte, Größe und Bewegungen bleiben gleich.
// Mit ?figuren=alt oder ?kapitel2=alt bleiben die Figuren wie bis V. 0.9.13.
import {schlankeGeometrie} from './totenwacht-schlank.js';

const RAUSCH=`float sH(vec3 p){p=fract(p*.3183099+vec3(.13,.27,.31));p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
float sN(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(sH(i),sH(i+vec3(1,0,0)),f.x),mix(sH(i+vec3(0,1,0)),sH(i+vec3(1,1,0)),f.x),f.y),mix(mix(sH(i+vec3(0,0,1)),sH(i+vec3(1,0,1)),f.x),mix(sH(i+vec3(0,1,1)),sH(i+vec3(1,1,1)),f.x),f.y),f.z);}
`;
// stoff82: rgb = Farbe, a = 0 Körper, ab 1 Stoff (1 + Abstand zum Saum in Metern), -1 Fell, -2 Augen
function stoffShader(m){
 const vor=m.onBeforeCompile,key=m.customProgramCacheKey;
 m.onBeforeCompile=function(s,r){vor.call(this,s,r);
  s.vertexShader='attribute vec4 stoff82;attribute vec3 ruhe82;varying vec4 vStoff82;varying vec3 vRuhe82;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vStoff82=stoff82;vRuhe82=ruhe82;');
  s.fragmentShader='varying vec4 vStoff82;varying vec3 vRuhe82;\n'+RAUSCH+s.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
  float stoffA=0.,fellA=0.;
  if(vStoff82.a>.5){float g=sN(vRuhe82*vec3(16.,9.,16.)),k=sN(vRuhe82*vec3(46.,20.,46.));
   if(vStoff82.a-1.<.13*(g*.65+k*.35)-.012||sN(vRuhe82*13.+7.)>.80)discard;   // zerrissener Saum und Löcher
   stoffA=1.;float gewebe=.82+.18*sin(vRuhe82.y*620.)*sin((vRuhe82.x+vRuhe82.z)*620.)*clamp(1.6-fwidth(vRuhe82.y)*500.,0.,1.);
   diffuseColor.rgb=vStoff82.rgb*(.62+.95*g)*gewebe*(1.-.45*smoothstep(.30,.0,vStoff82.a-1.));}
  else if(vStoff82.a<-1.5){diffuseColor.rgb=vec3(.02);}
  else if(vStoff82.a<-.5){float a=sN(vRuhe82*vec3(52.,17.,52.)),b=sN(vRuhe82*vec3(120.,38.,120.)),c=sN(vRuhe82*4.);fellA=a*.6+b*.4;
   diffuseColor.rgb=vStoff82.rgb*(.12+1.9*fellA*fellA)*(.6+.7*c);}`)
   .replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n if(stoffA>0.||vStoff82.a<-.5)roughnessFactor=.94;')
   .replace('#include <metalnessmap_fragment>','#include <metalnessmap_fragment>\n if(stoffA>0.||vStoff82.a<-.5)metalnessFactor=0.;')
   .replace('#include <normal_fragment_maps>','#include <normal_fragment_maps>\n if(fellA>0.||stoffA>0.){vec3 q=vec3(dFdx(fellA+stoffA*sN(vRuhe82*30.)),dFdy(fellA+stoffA*sN(vRuhe82*30.)),0.);normal=normalize(normal-clamp(q*2.6,-.6,.6));}')
   .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n if(vStoff82.a<-2.5)totalEmissiveRadiance+=vec3(3.2,.62,.10);else if(vStoff82.a<-1.5)totalEmissiveRadiance+=vec3(.30,.27,.20)*vStoff82.r;');};
 m.customProgramCacheKey=function(){return key.call(this)+'-stoff82';};m.needsUpdate=true;return m;
}
const hex=n=>[(n>>16&255)/255,(n>>8&255)/255,(n&255)/255].map(v=>v<=.04045?v/12.92:((v+.055)/1.055)**2.4);

export function totenwegFiguren(T,{klon,ergaenzen}){
 const V=(x=0,y=0,z=0)=>new T.Vector3(x,y,z);

 // Verschachtelte Punktdaten (gepackte GLB-Dateien) in einzelne Felder legen, sonst fehlt getComponent
 function einzeln(g){if(!Object.values(g.attributes).some(a=>a.isInterleavedBufferAttribute))return g;const h=new T.BufferGeometry();for(const [n,a] of Object.entries(g.attributes)){if(!a.isInterleavedBufferAttribute){h.setAttribute(n,a);continue;}const l=n==='skinIndex'?new Uint16Array(a.count*a.itemSize):new Float32Array(a.count*a.itemSize);for(let i=0;i<a.count;i++)for(let c=0;c<a.itemSize;c++)l[i*a.itemSize+c]=a[['getX','getY','getZ','getW'][c]](i);h.setAttribute(n,new T.BufferAttribute(l,a.itemSize));}h.setIndex(g.index);h.userData={...g.userData};return h;}
 // ---- Körper lesen: Ruhelage in Metern, Hauptgelenk je Punkt ----
 function koerper(wurzel){
  wurzel.updateMatrixWorld(true);let o=null;wurzel.traverse(n=>{if(n.isSkinnedMesh&&(!o||n.geometry.attributes.position.count>o.geometry.attributes.position.count))o=n;});
  const g=einzeln(schlankeGeometrie(T,o.geometry)),n=g.attributes.position.count,B=o.skeleton.bones,ort=[],norm=[],haupt=[],gew=[],v=V(),box=new T.Box3();
  const M=B.map((b,i)=>new T.Matrix4().multiplyMatrices(o.matrixWorld,o.bindMatrixInverse).multiply(b.matrixWorld).multiply(o.skeleton.boneInverses[i]).multiply(o.bindMatrix));
  for(let i=0;i<n;i++){let m=0,h=0;const w=[];for(let c=0;c<4;c++){const q=g.attributes.skinWeight.getComponent(i,c),b=g.attributes.skinIndex.getComponent(i,c);if(q>0)w.push([b,q]);if(q>m){m=q;h=b;}}
   v.fromBufferAttribute(g.attributes.position,i).applyMatrix4(M[h]);ort.push(v.clone());box.expandByPoint(v);norm.push(V().fromBufferAttribute(g.attributes.normal,i).transformDirection(M[h]));haupt.push(B[h].name);gew.push(w);}
  // Nähte schließen: gleiche Orte teilen sich eine Richtung
  const naht=new Map(),k=p=>p.toArray().map(q=>Math.round(q*2000)).join();ort.forEach((p,i)=>{const s=k(p);if(!naht.has(s))naht.set(s,V());naht.get(s).add(norm[i]);});const weich=ort.map(p=>naht.get(k(p)).clone().normalize());
  const gelenk=(...namen)=>{for(const q of namen){const i=B.findIndex(b=>b.name===q);if(i>=0)return i;}return -1;};
  const lage=i=>V().setFromMatrixPosition(B[i].matrixWorld);
  return {o,g,n,B,M,ort,norm:weich,haupt,gew,box,gelenk,lage,hoehe:box.max.y-box.min.y};
 }
 // ---- Teile sammeln ----
 const leer=()=>({p:[],n:[],w:[],f:[],i:[]});
 // Hülle: ausgewählte Dreiecke des Körpers, nach außen versetzt
 function huelle(k,{wo,dicke=.018,farbe,saum=null,weite=null}){
  const t=leer(),neu=new Map(),ix=k.g.index,c=hex(farbe);
  const nimm=i=>{if(neu.has(i))return neu.get(i);const p=k.ort[i],q=p.clone().addScaledVector(k.norm[i],dicke+(weite?weite(p):0));t.p.push(q);t.n.push(k.norm[i]);t.w.push(k.gew[i]);t.f.push([...c,1+Math.max(0,saum?saum(p):.4)]);neu.set(i,t.p.length-1);return t.p.length-1;};
  for(let a=0;a<ix.count;a+=3){const d=[ix.getX(a),ix.getX(a+1),ix.getX(a+2)];if(d.every(i=>wo(k.haupt[i],k.ort[i])))t.i.push(...d.map(nimm));}
  return t;
 }
 const naechster=(k,p,erlaubt)=>{let b=0,m=1e9;for(let i=0;i<k.n;i+=2){if(erlaubt&&!erlaubt(k.haupt[i]))continue;const d=k.ort[i].distanceToSquared(p);if(d<m){m=d;b=i;}}return b;};
 const RUMPF=/chest|spine|hips|pelvis|clavicle|neck|shoulder/i,BEIN=/leg|knee|thigh|calf|hips|pelvis/i,ARM=/arm|elbow|wrist|hand/i,KOPF=/head|jaw|eye/i;
 // Rock: Ring für Ring um den Körper, schwingt mit den Oberschenkeln
 function rock(k,{oben,unten,farbe,weit=.10,rand=.028,offen=0,ringe=7,seiten=18}){
  const t=leer(),c=hex(farbe),be=k.gelenk('hips_01','pelvis','mixamorigHips'),l=k.gelenk('L_leg_02','thigh_l','mixamorigLeftUpLeg'),r=k.gelenk('R_leg_07','thigh_r','mixamorigRightUpLeg'),kl=k.gelenk('L_knee_03','calf_l','mixamorigLeftLeg'),kr=k.gelenk('R_knee_08','calf_r','mixamorigRightLeg'),hy=k.lage(be).y,kn=k.lage(kl).y,mitte=k.lage(be),vor=Array(seiten).fill(0);
  for(let y=0;y<=ringe;y++){const h=oben+(unten-oben)*y/ringe,a0=(oben-unten)/ringe*.75;
   const roh=Array(seiten).fill(0);k.ort.forEach((p,i)=>{if(Math.abs(p.y-h)>a0||!(BEIN.test(k.haupt[i])||RUMPF.test(k.haupt[i])))return;const a=Math.atan2(p.x-mitte.x,p.z-mitte.z),d=Math.hypot(p.x-mitte.x,p.z-mitte.z);for(let s=0;s<seiten;s++){const w=s/seiten*Math.PI*2,u=Math.cos(w-a);if(u>.5)roh[s]=Math.max(roh[s],d*u);}});
   for(let s=0;s<seiten;s++){const w=s/seiten*Math.PI*2,x=Math.sin(w),z=Math.cos(w),falte=1+.05*Math.sin(s*2.7+y*.35)*Math.min(1,y/2),d=Math.max(vor[s]*(y?1:.9),roh[s]+rand)*falte+weit/ringe*(y?1:0);vor[s]=Math.max(vor[s],d/falte);
    const p=V(mitte.x+x*d,h,mitte.z+z*d),tief=Math.max(0,Math.min(1,(hy-h)/(hy-kn))),li=T.MathUtils.smoothstep(x,-.55,.55),ob=.72*tief,ka=Math.max(0,Math.min(.55,(kn-h)/Math.max(.1,kn)*.9));
    t.p.push(p);t.f.push([...c.map(v=>v*(.86+.14*Math.sin(s*2.7))),1+h-unten]);t.w.push(h>hy?k.gew[naechster(k,p,q=>RUMPF.test(q))]:[[be,1-ob],[l,ob*li*(1-ka)],[r,ob*(1-li)*(1-ka)],[ka>0?(li>.5?kl:kr):be,ob*(li>.5?li:1-li)*ka]]);}
   if(y)for(let s=0;s<seiten;s++){const a=(y-1)*seiten+s,b=(y-1)*seiten+(s+1)%seiten;if(offen&&y>1&&Math.abs(((s+.5)/seiten*2+1)%2-1)<offen)continue;t.i.push(a,a+seiten,b,b,a+seiten,b+seiten);}}
  return normalen(t);
 }
 // Ärmel entlang des Arms, zur Hand hin weiter
 function aermel(k,{farbe,bis=.8,weit=.05,rand=.022}){
  const t=leer(),c=hex(farbe),S=9;for(const [sch,ell,han] of [[['L_arm_015','upperarm_l','mixamorigLeftArm'],['L_elbow_016','lowerarm_l','mixamorigLeftForeArm'],['L_wrist_017','hand_l','mixamorigLeftHand']],[['R_arm_039','R_arm_00','upperarm_r','mixamorigRightArm'],['R_elbow_040','R_elbow_039','lowerarm_r','mixamorigRightForeArm'],['R_wrist_041','R_wrist_040','hand_r','mixamorigRightHand']]]){
   const a=k.lage(k.gelenk(...sch)),b=k.lage(k.gelenk(...ell)),h=k.lage(k.gelenk(...han)),R=8,start=t.p.length,seite=Math.sign(a.x);
   for(let y=0;y<=R;y++){const q=y/R*bis*2,m=q<1?a.clone().lerp(b,q):b.clone().lerp(h,q-1),dir=(q<1?b.clone().sub(a):h.clone().sub(b)).normalize(),u=V(0,0,1).addScaledVector(dir,-dir.z).normalize(),w=dir.clone().cross(u);let rad=0;k.ort.forEach((p,i)=>{if(!ARM.test(k.haupt[i])||p.x*seite<0)return;const d=p.clone().sub(m),e=d.dot(dir);if(Math.abs(e)<.035)rad=Math.max(rad,d.addScaledVector(dir,-e).length());});rad=Math.min(rad,.13)+rand+weit*Math.max(0,q-.7)/1.3;
    for(let s=0;s<S;s++){const x=s/S*Math.PI*2,p=m.clone().addScaledVector(u,Math.cos(x)*rad).addScaledVector(w,Math.sin(x)*rad*(1+(q>.9?.3:0)));if(q>.9)p.y-=.02*(q-.9);t.p.push(p);t.f.push([...c,1+(bis*2-q)*.28]);t.w.push(k.gew[naechster(k,p,n=>ARM.test(n)||/shoulder|clavicle/i.test(n))]);}
    if(y)for(let s=0;s<S;s++){const a1=start+(y-1)*S+s,b1=start+(y-1)*S+(s+1)%S;t.i.push(a1,b1,a1+S,b1,b1+S,a1+S);}}}
  return normalen(t);
 }
 // Kapuze mit Schulterkragen, vorn offen
 function kapuze(k,{farbe,rand=.035,tief=.16,spitze=.05,kragen=.10}){
  const t=leer(),c=hex(farbe),box=new T.Box3();k.ort.forEach((p,i)=>{if(KOPF.test(k.haupt[i]))box.expandByPoint(p);});const m=box.getCenter(V()),g=box.getSize(V()),he=k.gelenk('head_062','Head','mixamorigHead'),na=k.gelenk('neck_061','neck_01','mixamorigNeck'),S=20,R=9,rx=Math.min(.125,g.x/2)+rand,rz=Math.min(.14,g.z/2)+rand,o=box.max.y+rand*.8,u=k.lage(na).y-kragen;m.x=0;m.y=box.max.y-.11;
  for(let y=0;y<=R;y++){const q=y/R,h=o+(u-o)*q;for(let s=0;s<S;s++){const w=s/S*Math.PI*2,x=Math.sin(w),z=Math.cos(w);let r=q<.42?Math.sqrt(Math.max(0,1-(1-q/.42)**2)):1;const kr=T.MathUtils.smoothstep(q,.60,1);const p=V(x*rx*r*(1+kr*.95),h-(z<0?0:.0)-kr*.02,m.z+z*rz*r*(1+kr*.30)-(z<0?spitze*Math.sin(Math.min(1,q/.6)*Math.PI)*-z:0)+(z>0?.03*r*(1-kr):0));
    t.p.push(p);t.f.push([...c,1+(q>.6?(1-q)*(o-u):.4)]);t.w.push(q<.55?[[he,1]]:q<.8?[[he,.35],[na,.65]]:k.gew[naechster(k,p,n=>RUMPF.test(n))]);}
   if(y)for(let s=0;s<S;s++){const a=(y-1)*S+s,b=(y-1)*S+(s+1)%S,w=((s+.5)/S*2+1)%2-1,q=(y-.5)/R;if(Math.abs(w)<.235&&q>.20&&q<.20+tief/(o-u)+.16)continue;t.i.push(a,a+S,b,b,a+S,b+S);}}
  return normalen(t);
 }
 function normalen(t){const n=t.p.map(()=>V()),a=V(),b=V();for(let i=0;i<t.i.length;i+=3){const [x,y,z]=t.i.slice(i,i+3);a.subVectors(t.p[y],t.p[x]);b.subVectors(t.p[z],t.p[x]);a.cross(b);n[x].add(a);n[y].add(a);n[z].add(a);}t.n=n.map(q=>q.lengthSq()>0?q.normalize():V(0,1,0));return t;}
 // Alles zu einem Netz verbinden
 function verbinden(k,teile){
  const g=k.g,zu=teile.reduce((s,t)=>s+t.p.length,0),N=k.n+zu,aus=new T.BufferGeometry(),fl=(z)=>new Float32Array(N*z),pos=fl(3),nor=fl(3),uv=fl(2),sw=fl(4),st=fl(4),ru=fl(3),si=new Uint16Array(N*4),farb=g.attributes.color?fl(g.attributes.color.itemSize).fill(1):null;
  for(let i=0;i<k.n;i++){const A=g.attributes;for(let c=0;c<3;c++){pos[i*3+c]=A.position.getComponent(i,c);nor[i*3+c]=A.normal.getComponent(i,c);}if(A.uv)for(let c=0;c<2;c++)uv[i*2+c]=A.uv.getComponent(i,c);for(let c=0;c<4;c++){si[i*4+c]=A.skinIndex.getComponent(i,c);sw[i*4+c]=A.skinWeight.getComponent(i,c);}if(farb)for(let c=0;c<A.color.itemSize;c++)farb[i*A.color.itemSize+c]=A.color.getComponent(i,c);k.ort[i].toArray(ru,i*3);}
  const ix=[...g.index.array];let start=k.n;const m=new T.Matrix4(),inv=new T.Matrix4();
  for(const t of teile){t.p.forEach((p,j)=>{const i=start+j,w=t.w[j].filter(q=>q[1]>0).slice(0,4),s=w.reduce((a,q)=>a+q[1],0);m.elements.fill(0);w.forEach(([b,q],c)=>{si[i*4+c]=b;sw[i*4+c]=q/s;for(let e=0;e<16;e++)m.elements[e]+=k.M[b].elements[e]*q/s;});inv.copy(m).invert();p.clone().applyMatrix4(inv).toArray(pos,i*3);t.n[j].clone().transformDirection(inv).toArray(nor,i*3);st.set(t.f[j],i*4);p.toArray(ru,i*3);});for(const i of t.i)ix.push(start+i);start+=t.p.length;}
  const setze=(n,a,z)=>aus.setAttribute(n,new T.BufferAttribute(a,z));setze('position',pos,3);setze('normal',nor,3);setze('uv',uv,2);setze('skinIndex',si,4);setze('skinWeight',sw,4);setze('stoff82',st,4);setze('ruhe82',ru,3);if(farb)setze('color',farb,g.attributes.color.itemSize);aus.setIndex(N>65535?ix:new T.BufferAttribute(new Uint16Array(ix),1));aus.userData.schlank=true;return aus;
 }

 // ---- Kleidung je Gegner ----
 const L={erde:0x6b5640,leinen:0x8d8372,asche:0x77716a,ruß:0x3f3b3c,rost:0x734a38,blau:0x4a5360,rot:0x6b332b,sack:0x9a8868,eisen:0x4c4a49,leder:0x4c3a2b};
 const saumBis=y=>p=>p.y-y,brust=(k,ab=1.0)=>(n,p)=>RUMPF.test(n)&&p.y>ab&&!(/neck/i.test(n)&&p.y>k.box.max.y-.24);
 // Glimmende Augen: zwei kleine Körner am Kopf
 function augen(k,{y,x=.032,z=.0,r=.011}){const t=leer(),he=k.gelenk('mixamorigHead','head_062','Head');for(const s of [-1,1]){let m=null;k.ort.forEach((p,i)=>{if(KOPF.test(k.haupt[i])&&Math.abs(p.x-s*x)<.016&&Math.abs(p.y-y)<.016&&(!m||p.z>m.z))m=p;});if(!m)continue;const c=V(s*x,y,m.z+z),b=t.p.length;for(const [a,h,v] of [[1,0,0],[-1,0,0],[0,.7,0],[0,-.7,0],[0,0,1]]){t.p.push(V(c.x+a*r,c.y+h*r,c.z+v*r*.8));t.n.push(V(a,h,v).normalize());t.w.push([[he,1]]);t.f.push([1,0,0,-3]);}t.i.push(b,b+2,b+4,b+2,b+1,b+4,b+1,b+3,b+4,b+3,b,b+4);}return t;}
 const TRACHT={
  // Friedhof: wer kein Grab bekam, trägt noch die Reste seines Leichentuchs
  grablos:(k,s)=>[rock(k,{oben:.98,unten:[.42,.55,.36][s],farbe:[0xa08c66,0x6e2620,0x8a7a5c][s],weit:.06,offen:.12}),...(s===1?[huelle(k,{wo:(n,p)=>(RUMPF.test(n)||/shoulder|arm$/i.test(n))&&p.y>.95&&p.y<1.46&&p.y-p.x*1.5>1.12,farbe:0x9a8560,saum:p=>p.y-p.x*1.5-1.12,dicke:.016})]:s===2?[kapuze(k,{farbe:0x5a4630,kragen:.14,spitze:.03})]:[huelle(k,{wo:(n,p)=>/ForeArm|Hand$/i.test(n),farbe:0xb39d74,dicke:.008,saum:()=>.10})])],
  altgrab:k=>[huelle(k,{wo:(n,p)=>RUMPF.test(n)&&p.y>.92&&p.y<1.47,farbe:0xb29c74,dicke:.026}),rock(k,{oben:1.08,unten:.14,farbe:0xb29c74,weit:.15,offen:.07,ringe:9}),kapuze(k,{farbe:0x7a2a20,kragen:.17,spitze:.08}),aermel(k,{farbe:0xb29c74,bis:.72,weit:.07}),augen(k,{y:k.box.max.y-.118})],
  hunger:(k,s)=>[rock(k,{oben:1.02,unten:.60,farbe:[0x6e5236,0x6b332b,0x74603f,0x5c4632][s],weit:.05,offen:.14}),...(s%2?[huelle(k,{wo:(n,p)=>(RUMPF.test(n)||/arm_/i.test(n))&&p.y>1.0&&p.y+(s%4>1?1:-1)*p.x*1.5>1.28&&p.y<1.52,farbe:L.leinen,saum:p=>p.y+(s%4>1?1:-1)*p.x*1.5-1.28})]:[])],
  blind:k=>[rock(k,{oben:1.04,unten:.42,farbe:L.erde,weit:.08}),huelle(k,{wo:(n,p)=>KOPF.test(n)&&p.y>1.585&&p.y<1.70,farbe:0x81776a,dicke:.010,saum:()=>.12}),huelle(k,{wo:(n,p)=>/elbow|wrist/.test(n),farbe:L.leinen,dicke:.008,saum:()=>.10})],
  pilger:k=>[huelle(k,{wo:(n,p)=>RUMPF.test(n)&&p.y>.98,farbe:L.erde,dicke:.026}),rock(k,{oben:1.10,unten:.30,farbe:L.erde,weit:.14}),kapuze(k,{farbe:L.erde}),aermel(k,{farbe:L.erde,bis:.66})],
  bewohner:(k,s)=>{const c=[L.blau,L.rost][s%2];return [huelle(k,{wo:(n,p)=>(RUMPF.test(n)||/arm_/i.test(n))&&p.y>.96&&p.y<1.50,farbe:c,dicke:.022}),rock(k,{oben:1.08,unten:.70,farbe:c,weit:.07}),huelle(k,{wo:(n,p)=>/leg|knee/i.test(n)&&p.y>.20,farbe:L.leder,dicke:.016,saum:saumBis(.20)})];},
  buesser:(k,s)=>[rock(k,{oben:1.06,unten:.16,farbe:L.leinen,weit:.13}),huelle(k,{wo:(n,p)=>(KOPF.test(n)||/neck/i.test(n))&&!(p.z>.055&&p.y>1.628&&p.y<1.668&&Math.abs(p.x)>.008&&Math.abs(p.x)<.055),farbe:L.sack,dicke:.024,saum:p=>p.y-1.45})],
  waechter:(k,s)=>[huelle(k,{wo:(n,p)=>(RUMPF.test(n)||/arm_/i.test(n))&&p.y>.88,farbe:L.eisen,dicke:.024,saum:p=>Math.min(.3,p.y-.86)}),rock(k,{oben:.98,unten:.38,farbe:s%2?L.rot:L.blau,weit:.08,offen:.10})],
  bruder:k=>[huelle(k,{wo:(n,p)=>/spine|pelvis|clavicle/.test(n)&&p.y>.95&&p.y<1.5,farbe:L.ruß,dicke:.03}),rock(k,{oben:1.30,unten:.10,farbe:L.ruß,weit:.16,ringe:9}),aermel(k,{farbe:L.ruß,bis:.88,weit:.10}),kapuze(k,{farbe:L.ruß,spitze:.09,kragen:.16})],
  spiess:k=>[huelle(k,{wo:(n,p)=>/spine|pelvis|clavicle/.test(n)&&p.y>.95&&p.y<1.5,farbe:L.eisen,dicke:.03}),rock(k,{oben:1.32,unten:.42,farbe:L.blau,weit:.09,offen:.10,ringe:9}),kapuze(k,{farbe:L.eisen,spitze:.02,kragen:.12}),aermel(k,{farbe:L.eisen,bis:.5})],
  vogt:k=>[huelle(k,{wo:(n,p)=>/Head|neck/.test(n)&&!(p.z>.05&&p.y>1.595&&p.y<1.625&&Math.abs(p.x)>.010&&Math.abs(p.x)<.055),farbe:0x1b1719,dicke:.030,saum:p=>p.y-1.38,weite:p=>Math.max(0,1.52-p.y)*.35}),rock(k,{oben:1.12,unten:.30,farbe:0x2a1f1a,weit:.10,offen:.07}),huelle(k,{wo:(n,p)=>/spine|pelvis/.test(n)&&p.y>.98,farbe:0x2a1f1a,dicke:.016})]
 };
 const NAME=[[/^Seelenhungriger/,'hunger'],[/^Blind/,'blind'],[/Pilger/,'pilger'],[/Bewohner/,'bewohner'],[/Büßer/,'buesser'],[/Wächter/,'waechter']];
 const ROLLE={vow:'bruder',pike:'spiess',reeve:'vogt'},FRIEDHOF=new Set(['grablos','altgrab']);
 const fertig=new Map();
 // Fahles, blutleeres Fleisch statt Grau
 const HAUT={hunger:0xb08a72,blind:0x9a8478,pilger:0x9a7a62,bewohner:0xa07f6a,buesser:0xb09074,waechter:0x9c735c};
 function anziehen(asset,art,sorte){
  const scene=klon(asset.scene),k=koerper(scene),teile=TRACHT[art](k,sorte);
  k.o.geometry=verbinden(k,teile);scene.traverse(o=>{if(!o.isMesh)return;const neu=(Array.isArray(o.material)?o.material:[o.material]).map(m=>{const c=m.clone();c.userData={...m.userData};if(HAUT[art])c.color.multiply(new T.Color(HAUT[art]));if(o===k.o)stoffShader(c);return c;});o.material=Array.isArray(o.material)?neu:neu[0];});
  ergaenzen?.(scene,FRIEDHOF.has(art)?.45:.75,FRIEDHOF.has(art)?.04:{vogt:.85,spiess:.55,bruder:.35}[art]??.38);return {scene,animations:asset.animations};
 }

 // ---- Tiere: weiche Form, Fell, ein Netz ----
 function tier(asset,art){
  const scene=klon(asset.scene);scene.updateMatrixWorld(true);const netze=[];let horn=null;scene.traverse(o=>{if(o.isSkinnedMesh)netze.push(o);else if(o.isMesh)horn=o;});if(!netze.length)return asset;
  const F={hound:{dunkel:0x2d2a29,hell:0x4b463f},hart:{dunkel:0x2b2521,hell:0x57504a},reh:{dunkel:0x3a322a,hell:0x5d5347}}[art],a=netze[0],P=[],S=[],W=[],C=[],I=[],v=V(),box=new T.Box3();
  for(const o of netze){const g=o.geometry,m=o.material,l=m.color.getHSL({}).l,auge=/Eye|\.011|Black|Nose/i.test(m.name)&&g.attributes.position.count<200,weiss=/White/i.test(m.name),start=P.length,ix=g.index;
   const c=auge&&!/Nose/i.test(m.name)?[weiss?0:1,0,0,-2]:[...hex(l>.24?F.hell:F.dunkel),-1];
   for(let i=0;i<g.attributes.position.count;i++){P.push(V().fromBufferAttribute(g.attributes.position,i));for(let q=0;q<4;q++){S.push(g.attributes.skinIndex.getComponent(i,q));W.push(g.attributes.skinWeight.getComponent(i,q));}C.push(c);}
   for(let i=0;i<(ix?ix.count:P.length-start);i++)I.push(start+(ix?ix.getX(i):i));if(o!==a)o.removeFromParent();}
  const B=a.skeleton.bones,M=B.map((b,i)=>new T.Matrix4().multiplyMatrices(a.matrixWorld,a.bindMatrixInverse).multiply(b.matrixWorld).multiply(a.skeleton.boneInverses[i]).multiply(a.bindMatrix)),R=P.map((p,i)=>{let h=0;for(let q=1;q<4;q++)if(W[i*4+q]>W[i*4+h])h=q;const r=p.clone().applyMatrix4(M[S[i*4+h]]);box.expandByPoint(r);return r;}),mass=1/(box.max.y-box.min.y);
  const haupt=i=>{let h=0;for(let q=1;q<4;q++)if(W[i*4+q]>W[i*4+h])h=q;return B[S[i*4+h]].name;};
  // gemeinsame Punkte, runde Flächen
  const k=p=>p.toArray().map(q=>Math.round(q*mass*4000)).join(),N=new Map(),x=V(),y=V(),kn=P.map(k);for(let i=0;i<I.length;i+=3){x.subVectors(P[I[i+1]],P[I[i]]);y.subVectors(P[I[i+2]],P[I[i]]);x.cross(y);for(let q=0;q<3;q++){const s=kn[I[i+q]];if(!N.has(s))N.set(s,V());N.get(s).add(x);}}
  const n=P.map((p,i)=>N.get(kn[i]).clone().normalize());
  // Zotteliges Fell an Hals und Rücken: versetzte Lage mit offenem Rand
  if(art!=='reh'){const zotte=art==='hart'?/Neck|Torso3|FrontShoulder/:/Neck|Torso3|Back$|Tail/,neu=new Map(),alt=I.length;for(const [lage,dick] of [[0,.018],[1,.036]])for(let i=0;i<alt;i+=3){const d=I.slice(i,i+3);if(!d.every(q=>C[q][3]===-1&&zotte.test(haupt(q))))continue;for(const q of d){const s=q+'_'+lage;if(!neu.has(s)){neu.set(s,P.length);P.push(P[q].clone().addScaledVector(n[q],dick/mass/M[0].getMaxScaleOnAxis()));n.push(n[q]);R.push(R[q]);for(let e=0;e<4;e++){S.push(S[q*4+e]);W.push(W[q*4+e]);}C.push([...C[q].slice(0,3).map(z=>z*(1+.35*lage)),1.055-.025*lage]);}I.push(neu.get(s));}}}
  const g=new T.BufferGeometry(),dorn=art==='hart'?dornen(P,n,R,S,W,C,I,B,M,mass):0;
  g.setAttribute('position',new T.Float32BufferAttribute(P.flatMap(p=>p.toArray()),3));g.setAttribute('normal',new T.Float32BufferAttribute(n.flatMap(p=>p.toArray()),3));g.setAttribute('skinIndex',new T.Uint16BufferAttribute(S,4));g.setAttribute('skinWeight',new T.Float32BufferAttribute(W,4));g.setAttribute('stoff82',new T.Float32BufferAttribute(C.flat(),4));g.setAttribute('ruhe82',new T.Float32BufferAttribute(R.flatMap(p=>p.toArray().map(q=>q*mass*1.7)),3));g.setIndex(I);g.userData.schlank=true;
  const stoff=()=>stoffShader(new T.MeshStandardMaterial({color:0xffffff,roughness:.95,metalness:0}));a.geometry=g;a.material=stoff();a.material.name='Fell-'+art;
  if(horn){const h=horn.geometry.index?horn.geometry.toNonIndexed():horn.geometry.clone(),p=h.attributes.position,q=[...p.array],bb=new T.Box3().setFromBufferAttribute(p),gr=bb.getSize(V()).length();let z=17;const zu=()=>(z=(z*16807)%2147483647)/2147483647,u=V(),w=V(),t1=V(),t2=V();
   for(let i=0;i<150;i++){const e=Math.floor(zu()*p.count/3)*3;u.fromBufferAttribute(p,e);t1.fromBufferAttribute(p,e+1).sub(u);t2.fromBufferAttribute(p,e+2).sub(u);w.crossVectors(t1,t2).normalize();u.addScaledVector(t1,zu()*.5).addScaledVector(t2,zu()*.5);const l=gr*(.018+.030*zu()),b=gr*.0042,s1=t1.normalize(),s2=w.clone().cross(s1),sp=u.clone().addScaledVector(w,l).addScaledVector(s1,l*.45);const e3=[0,2.094,4.189].map(r=>u.clone().addScaledVector(s1,Math.cos(r)*b).addScaledVector(s2,Math.sin(r)*b));for(let r=0;r<3;r++)q.push(...e3[r].toArray(),...e3[(r+1)%3].toArray(),...sp.toArray());}
   const hg=new T.BufferGeometry();hg.setAttribute('position',new T.Float32BufferAttribute(q,3));hg.computeVertexNormals();const z2=q.length/3,c=[],ru=[];for(let i=0;i<z2;i++){const f=(q[i*3+1]-bb.min.y)/(bb.max.y-bb.min.y),e=hex(0x2c2620),o=hex(0x7d7466),m=Math.min(1,Math.max(0,f*1.15-.1));c.push(...e.map((r,j)=>r+(o[j]-r)*m*m),-1);ru.push(q[i*3]/gr*2,q[i*3+1]/gr*2,q[i*3+2]/gr*2);}hg.setAttribute('stoff82',new T.Float32BufferAttribute(c,4));hg.setAttribute('ruhe82',new T.Float32BufferAttribute(ru,3));horn.geometry=hg;horn.material=stoff();horn.material.name='Dornengeweih';}
  ergaenzen?.(scene,.5,.1);return {scene,animations:asset.animations};
 }
 // Dornenranken um den Hals
 function dornen(P,n,R,S,W,C,I,B,M,mass){
  let z=5;const zu=()=>(z=(z*16807)%2147483647)/2147483647,farbe=[...hex(0x1f1a14),-1];
  for(const [name,hoch] of [['Neck2',.15],['Neck2',.55],['Neck3',.2],['Neck3',.7]]){const b=B.findIndex(q=>q.name===name);if(b<0)continue;const inv=M[b].clone().invert(),idx=[];R.forEach((r,i)=>{if(i<C.length&&C[i][3]===-1&&B[S[i*4]]?.name===name)idx.push(i);});if(idx.length<20)continue;
   const m=idx.reduce((s,i)=>s.add(R[i]),V()).divideScalar(idx.length),ach=V(0,.72,.69).normalize();m.addScaledVector(ach,(hoch-.5)*.55);const u=V(1,0,0),w=ach.clone().cross(u);
   const N=26,kreis=[];for(let i=0;i<N;i++){const a=i/N*Math.PI*2,d=u.clone().multiplyScalar(Math.cos(a)).addScaledVector(w,Math.sin(a));let r=0;for(const q of idx){const e=R[q].clone().sub(m);if(Math.abs(e.dot(ach))<.28&&e.clone().normalize().dot(d)>.9)r=Math.max(r,e.dot(d));}kreis.push([d,r]);}
   const gut=kreis.map(q=>q[1]).filter(q=>q>0);if(gut.length<6)continue;const mi=gut.reduce((a,c)=>a+c,0)/gut.length;kreis.forEach(q=>{q[1]=q[1]?Math.max(mi*.8,Math.min(mi*1.12,q[1])):mi;});
   const start=P.length,D=4;const ein=(p,no)=>{P.push(p.clone().applyMatrix4(inv));n.push(no.clone().transformDirection(inv));R.push(p);S.push(b,0,0,0);W.push(1,0,0,0);C.push(farbe);return P.length-1;};
   const mitte=kreis.map(([d,r],i)=>m.clone().addScaledVector(d,(kreis[(i+N-1)%N][1]+r+kreis[(i+1)%N][1])/3+.035+.03*zu()).addScaledVector(ach,.13*Math.sin(i*.72+hoch*9)));
   mitte.forEach((p,i)=>{const tang=mitte[(i+1)%N].clone().sub(mitte[(i+N-1)%N]).normalize(),a=kreis[i][0],c=tang.clone().cross(a).normalize();for(let j=0;j<D;j++){const e=j/D*Math.PI*2,no=a.clone().multiplyScalar(Math.cos(e)).addScaledVector(c,Math.sin(e));ein(p.clone().addScaledVector(no,.032),no);}});
   for(let i=0;i<N;i++)for(let j=0;j<D;j++){const a=start+i*D+j,c=start+i*D+(j+1)%D,e=start+(i+1)%N*D+j,f=start+(i+1)%N*D+(j+1)%D;I.push(a,c,e,c,f,e);}
   for(let i=0;i<N;i++)for(let j=0;j<2;j++){const p=mitte[i],ri=kreis[i][0].clone().addScaledVector(ach,(zu()-.5)*2).addScaledVector(kreis[(i+3)%N][0],(zu()-.5)).normalize(),s1=ri.clone().cross(ach).normalize(),s2=ri.clone().cross(s1),l=.12+.14*zu(),e=[0,2.094,4.189].map(r=>ein(p.clone().addScaledVector(s1,Math.cos(r)*.028).addScaledVector(s2,Math.sin(r)*.028),s1.clone().multiplyScalar(Math.cos(r)).addScaledVector(s2,Math.sin(r)))),sp=ein(p.clone().addScaledVector(ri,l),ri);for(let r=0;r<3;r++)I.push(e[r],e[(r+1)%3],sp);}
  }return 1;
 }

 const TIER={hound:'hound',hart:'hart'};
 // e = Eintrag des Gegners (Name, Nummer). Jede Tracht entsteht einmal und wird dann nur noch kopiert.
 function variante(k,asset,e){
  if(!asset)return asset;let art=ROLLE[k]||TIER[k]||(k==='runner'&&asset.eigen82&&e?(/^Alter/.test(e.name||'')?'altgrab':'grablos'):null)||(/750$/.test(k)&&e?NAME.find(([r])=>r.test(e.name750||e.name||''))?.[1]:null);if(!art)return asset;
  const sorte=art==='grablos'?(e.i||0)%3:art==='hunger'?(e.i||0)%4:art==='bewohner'||art==='waechter'?(e.i||0)%2:0,s=k+'|'+art+'|'+sorte;if(fertig.has(s))return fertig.get(s);
  let a=asset;try{a=TIER[k]?tier(asset,art):anziehen(asset,art,sorte);}catch(err){console.warn('Totenweg-Figuren:',s,err);}fertig.set(s,a);return a;
 }
 return {variante,tier,koerper,huelle,rock,aermel,kapuze,verbinden,stoffShader,L,fertig};
}
