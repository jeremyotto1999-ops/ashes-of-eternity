// Die Riesenspinne des Roten Waldes (Entwurf): eigener Körper mit gerechneten Bewegungen.
// Seit V. 0.9.47 trägt derselbe Rechenweg auch die Große Spinne im Nest, mit eigenen Beinen, Haltungen und Größe (nestspinne-plan.js).
// Keine fertigen Clips: Jeder der acht Füße steht fest auf dem Boden und setzt erst um, wenn der Körper weiterzieht.
// Haltungen (Leib, Hinterleib, Kiefer, Vorderbeine) stehen unten in PLAN und werden über den Gang gelegt.
import {NEST_PLAN,NEST_BEINE} from './nestspinne-plan.js';
const PI=Math.PI,G=PI/180,{sin,cos,min,max,hypot,atan2,acos,abs,sqrt,exp,random}=Math;
const klemm=(v,a,b)=>max(a,min(b,v)),glatt=t=>{t=klemm(t,0,1);return t*t*(3-2*t);};
export const HOEHE=3.1;
// Punkte der Vorlage (Hüfte = 0, x nach außen, y hoch)
const H1=[.38,.06],KN=[1.155,1.166],AN=[1.955,.142],FU=[2.25,-1.247],HZ=1.42;
const BEINE=[[26,.40,.62,1.12],[63,.60,.26,1],[108,.62,-.16,1],[148,.44,-.52,1.14]]; // Winkel von vorn, Hüfte x z, Größe
const lang=(a,b)=>hypot(b[0]-a[0],b[1]-a[1]),hang=(a,b)=>atan2(b[1]-a[1],b[0]-a[0]);
const L0=lang([0,0],H1),L1=lang(H1,KN),L2=lang(KN,AN),L3=lang(AN,FU),W0=hang([0,0],H1),W1=hang(H1,KN),W2=hang(KN,AN),W3=hang(AN,FU);

// ---------- Haltungen ----------
// b Versatz des Leibs, r Neigung/Drehung/Rollen (Grad, + = Nase nach unten), h Hinterleib heben/drehen, k Kiefer spreizen, z Giftzähne öffnen, p Taster heben
// v/w: Vorderbeine (Paar 1) links/rechts [x nach außen, y, z, Gewicht]; q: Paar 2, beide Seiten; l: alle Beine lösen [Gewicht, Spreizung, Höhe]
// Vierter Eintrag im Schlüssel: 1 = beschleunigt (Schlag), 2 = schwingt nach
const steh={b:[0,0,0],r:[0,0,0],h:[0,0],k:4,z:6,p:0,v:[1.6,.4,2.4,0],w:[1.6,.4,2.4,0],q:[2.2,.4,1.2,0],l:[0,1,0],e:[0,0,0,0,0,0,0,0],o:0};
export const PLAN={
 Idle:{d:4.6,rund:true,f(t,o){const a=t/4.6*2*PI;o.b[1]=.05*sin(a);o.b[0]=.035*sin(a*.5);o.r[0]=1.6*sin(a+.7);o.r[2]=1.1*sin(a*.5);o.h[0]=3.4*sin(a-.6);o.h[1]=2.5*sin(a*.5+1);o.k=5+4*sin(a*2);o.z=8+7*sin(a*2+.5);o.p=6*sin(a*3);}},
 Walk:{d:1,rund:true,f(t,o){const a=t*2*PI;o.b[1]=-.10+.035*sin(a*2);o.r[0]=3;o.r[2]=1.6*sin(a);o.h[1]=5*sin(a);o.h[0]=-3+2*sin(a*2);o.p=8*sin(a*2);o.k=8;}},
 Lauer:{d:4,rund:true,f(t,o){o.b[1]=-.25;}},
 // Hängt mit ausgebreiteten Beinen am Faden
 Haengt:{d:5,rund:true,f(t,o){const a=t/5*2*PI;o.l=[1,.86,.55+.10*sin(a*2)];o.r=[16+4*sin(a),0,5*sin(a)];o.h=[-16+4*sin(a*2),6*sin(a)];o.k=14+6*sin(a*3);o.z=30;o.p=16*sin(a*3);}},
 // Duckt sich und schießt am Faden nach oben
 Hoch:{d:1.1,keys:[[0,{}],[.50,{b:[0,-.62,0],r:[-5,0,0],h:[20,0],k:12}],[.70,{b:[0,.35,0],r:[-16,0,0],h:[-12,0],l:[0,1,0]},1],[.84,{l:[1,.80,-.55],k:20,z:30}],[1.1,{l:[1,.66,-.75]}]]},
 // Aufprall aus der Höhe: alle Beine federn, dann richtet sie sich auf und schreit
 Auftritt:{d:2.4,keys:[[0,{b:[0,-.62,0],r:[4,0,0],h:[-14,0],k:4,z:4},2],[.28,{b:[0,-.42,0]}],[.62,{b:[0,.30,-.35],r:[-27,0,0],h:[-12,0],k:26,z:52,p:34,v:[1.25,3.5,2.0,1],w:[1.25,3.5,2.0,1]}],[1.0,{r:[-31,3,2],v:[1.45,3.9,2.1,1],w:[1.35,3.7,2.3,1],k:32,z:64}],[1.5,{r:[-29,-4,-2],v:[1.30,3.8,2.2,1],w:[1.50,3.9,2.0,1]}],[1.9,{b:[0,-.16,.12],r:[8,0,0],h:[6,0],v:[1.6,.2,2.5,1],w:[1.6,.2,2.5,1],k:10,z:12},1],[2.4,steh]]},
 // Klauenhieb: links, dann rechts
 Attack:{d:2.35,schlag:.92,schlag2:1.42,keys:[[0,{}],[.46,{b:[-.10,.10,-.32],r:[-9,-14,4],h:[6,8],v:[1.9,3.3,1.0,1],k:14,z:24}],[.76,{r:[-11,-20,5],v:[2.1,3.6,.7,1]}],[.92,{b:[.10,-.12,.42],r:[7,16,-4],h:[-6,-8],v:[-.25,.10,3.3,1]},1],[1.04,{v:[-.55,.12,3.0,1],w:[1.5,1.8,1.6,1]}],[1.24,{b:[.10,.06,.05],r:[-7,18,-4],v:[.9,.3,2.6,.7],w:[2.1,3.5,.9,1]}],[1.42,{b:[-.10,-.14,.50],r:[8,-16,4],h:[-6,8],w:[-.25,.10,3.4,1],v:[1.4,.3,2.5,.2]},1],[1.56,{w:[-.5,.12,3.1,1]}],[1.86,{b:[0,-.10,.20],r:[4,-8,2],w:[1.0,.3,2.7,.6],k:8}],[2.35,steh]]},
 // Biss: duckt sich, dann ein Satz nach vorn
 Biss:{d:2.2,schlag:1.0,keys:[[0,{}],[.50,{b:[0,-.34,-.70],r:[-11,0,0],h:[16,0],k:22,z:40,p:30,v:[1.5,1.5,2.3,1],w:[1.5,1.5,2.3,1]}],[.84,{b:[0,-.42,-.86],r:[-14,0,0],h:[20,0],k:30,z:72,v:[1.7,1.9,2.2,1],w:[1.7,1.9,2.2,1]}],[1.0,{b:[0,-.26,.95],r:[13,0,0],h:[-10,0],k:3,z:-14,p:-10,v:[1.1,.1,3.5,1],w:[1.1,.1,3.5,1]},1],[1.16,{b:[0,-.34,1.0],r:[17,0,0]}],[1.36,{b:[0,-.16,.62],r:[7,9,5],k:10,z:4}],[1.54,{r:[7,-8,-4]}],[2.2,steh]]},
 // Aufbäumen: steht auf den Hinterbeinen, dann fallen vier Beine und der ganze Leib
 Sturz:{d:3.1,schlag:1.45,keys:[[0,{}],[.40,{b:[0,-.26,.05],r:[7,0,0],h:[10,0]}],[.95,{b:[0,.95,-.80],r:[-46,0,0],h:[-26,0],k:28,z:64,p:36,v:[1.3,4.5,1.5,1],w:[1.3,4.5,1.5,1],q:[2.7,3.5,1.1,1]}],[1.26,{b:[0,1.05,-.86],r:[-50,2,2],h:[-30,0],v:[1.4,4.9,1.3,1],w:[1.4,4.9,1.3,1],q:[2.8,3.8,1.0,1]}],[1.45,{b:[0,-.62,.34],r:[9,0,0],h:[14,0],v:[1.0,0,3.2,1],w:[1.0,0,3.2,1],q:[2.7,0,1.6,1],k:4,z:0},1],[1.62,{b:[0,-.48,.30],h:[-8,0]},2],[2.35,{b:[0,-.46,.22],r:[8,0,0],h:[-4,0],k:14,z:18}],[3.1,steh]]},
 // Rundschlag: der Leib dreht sich einmal um sich selbst (Drehung macht das Verhalten), Beine flach nach außen
 Rund:{d:2.7,schlag:1.10,keys:[[0,{}],[.55,{b:[0,-.40,0],r:[0,24,-5],h:[10,-18],v:[2.0,.7,1.6,1],w:[2.0,.7,1.6,1]}],[.92,{b:[0,-.48,0],r:[0,30,-7],h:[14,-24]}],[1.10,{b:[0,-.30,0],r:[0,-10,8],h:[6,30],v:[2.9,.55,2.2,1],w:[2.9,.55,2.2,1],k:20,z:30},1],[1.62,{b:[0,-.30,0],r:[0,-8,7],h:[4,26]}],[1.95,{b:[0,-.34,0],r:[3,0,0],h:[0,-8],v:[2.0,.2,2.2,.3],w:[2.0,.2,2.2,.3]}],[2.7,steh]]},
 // Spinnt über den Rücken nach vorn
 Netz:{d:2.2,schlag:1.05,keys:[[0,{}],[.55,{b:[0,.22,-.25],r:[22,0,0],h:[62,0],k:10}],[.90,{b:[0,.26,-.32],r:[26,0,0],h:[74,0]}],[1.05,{b:[0,.05,.30],r:[17,0,0],h:[92,0],k:18,z:30},1],[1.35,{h:[70,0],b:[0,.05,.1]}],[2.2,steh]]},
 // Fadenstern: krallt sich fest, der Hinterleib steht hoch, dann reißen alle Fäden zugleich an
 Stern:{d:3.3,schlag:1.55,keys:[[0,{}],[.50,{b:[0,-.42,0],r:[16,0,0],h:[70,0],k:10}],[1.30,{b:[0,-.52,0],r:[19,0,0],h:[84,6],k:16,z:20}],[1.55,{b:[0,-.10,-.10],r:[-8,0,0],h:[30,0],v:[2.0,1.8,2.2,1],w:[2.0,1.8,2.2,1],k:26,z:50},1],[2.1,{h:[22,0],b:[0,-.14,-.05]}],[3.3,steh]]},
 // Zweite Phase: bricht ein, bäumt sich auf, der Hinterleib reißt auf
 Phase:{d:5.2,keys:[[0,{}],[.35,{b:[0,-.74,-.1],r:[14,8,9],h:[-16,0],k:2}],[1.0,{b:[0,-.80,-.1],r:[17,-6,-7],h:[-20,0]}],[1.6,{b:[0,-.70,0],r:[12,4,4],h:[-6,0],k:12}],[2.25,{b:[0,.70,-.60],r:[-40,0,0],h:[-24,0],v:[1.7,4.2,1.6,1],w:[1.7,4.2,1.6,1],q:[2.9,2.9,1.2,1],k:34,z:74,p:40}],[2.7,{b:[0,.78,-.62],r:[-43,6,3],v:[1.9,4.5,1.4,1],w:[1.6,4.2,1.8,1]}],[3.2,{r:[-41,-7,-3],v:[1.6,4.2,1.8,1],w:[1.9,4.5,1.4,1]}],[3.8,{r:[-42,4,2],v:[1.8,4.4,1.5,1],w:[1.8,4.4,1.5,1]}],[4.15,{b:[0,-.40,.30],r:[9,0,0],h:[10,0],v:[1.4,0,2.8,1],w:[1.4,0,2.8,1],q:[2.6,0,1.4,1],k:10,z:12},1],[5.2,steh]]},
 Hit:{d:.45,keys:[[0,{}],[.10,{b:[0,-.10,-.14],r:[-7,5,4],h:[8,-6]}],[.45,steh]]},
 Taumel:{d:3.4,keys:[[0,{}],[.22,{b:[.10,-.30,-.30],r:[-10,0,12],h:[12,-10],k:24,z:40}],[.60,{b:[.05,-.90,-.05],r:[12,5,-9],h:[-18,6],k:4,z:4,v:[2.2,0,2.4,1],w:[2.2,0,2.4,1]},1],[1.5,{b:[-.04,-.86,0],r:[10,-5,-4],h:[-20,-3]}],[2.5,{b:[0,-.88,0],r:[12,3,2],h:[-18,2]}],[3.4,steh]]},
 // Tod: sinkt, bäumt sich ein letztes Mal, rollt halb zur Seite, die Beine ziehen sich ein
 Death:{d:4.6,keys:[[0,{}],[.30,{b:[0,.18,-.35],r:[-22,8,8],h:[14,0],k:30,z:70,v:[1.6,3.4,1.9,1],w:[1.5,3.0,2.1,1]}],[.80,{b:[0,.30,-.40],r:[-28,-8,-6],v:[1.4,3.7,1.8,1],w:[1.7,3.6,1.7,1]}],[1.25,{b:[.15,-.85,.10],r:[10,4,14],h:[-22,4],k:6,z:10,v:[2.0,.1,2.3,1],w:[2.0,.1,2.3,1]},1],[1.7,{b:[.18,-.90,.10],r:[8,0,19],l:[0,1,0]}],[2.7,{l:[1,.50,.55],v:[1.3,.8,1.6,0],w:[1.3,.8,1.6,0],r:[6,0,24],h:[-24,8]}],[3.4,{l:[1,.36,.42],k:2,z:2}],[4.6,{l:[1,.33,.36],r:[7,0,25]}]]},
};
const FELDER=Object.keys(steh),kopie=o=>{const n={};for(const k of FELDER)n[k]=Array.isArray(o[k])?o[k].slice():o[k];return n;};
// Schlüssel vorab zu Spuren ordnen: Was ein Schlüssel nicht nennt, behält den letzten Wert
for(const c of [...Object.values(PLAN),...Object.values(NEST_PLAN)]){if(!c.keys)continue;c.spur={};for(const f of FELDER){const l=[];for(const [t,o,e=0] of c.keys)if(f in o||t===0)l.push([t,o[f]??steh[f],e]);c.spur[f]=l;}}
function haltung(name,t,ziel,P){
 const c=P[name]||P.Idle;for(const f of FELDER){const s=steh[f];if(Array.isArray(s))for(let i=0;i<s.length;i++)ziel[f][i]=s[i];else ziel[f]=s;}
 if(c.f){c.f(t%c.d,ziel);return ziel;}
 for(const f of FELDER){const l=c.spur[f];let i=0;while(i<l.length-1&&l[i+1][0]<=t)i++;const a=l[i],b=l[min(i+1,l.length-1)];let u=b===a?1:klemm((t-a[0])/(b[0]-a[0]),0,1);
  u=b[2]===1?u*u*(.5+.5*u):b[2]===2?1+(exp(-4.2*u)*cos(u*9))*-1:glatt(u);if(b===a)u=1;
  if(Array.isArray(steh[f]))for(let k=0;k<steh[f].length;k++)ziel[f][k]=a[1][k]+(b[1][k]-a[1][k])*u;else ziel[f]=a[1]+(b[1]-a[1])*u;}
 return ziel;
}
const PLAENE={webmutter:[PLAN,BEINE],grossespinne:[NEST_PLAN,NEST_BEINE]};
export function clips(T,art='webmutter'){return Object.entries(PLAENE[art][0]).map(([n,c])=>{const k=new T.AnimationClip(n,c.d,[new T.VectorKeyframeTrack('m_kokon3.scale',[0,c.d],[1,1,1,1,1,1])]);k.userData={rund:!!c.rund,...(c.schlag?{schlag:c.schlag}:{}),...(c.schlag2?{schlag2:c.schlag2}:{})};return k;});}

// gross: Maßstab des Modells in der Welt. Alles rechnet in Maßen des Modells, nur die Füße stehen in der Welt
export function leib(T,modell,{boden,tritt,art='webmutter',gross=1}){
 const [PLAN,BEINE]=PLAENE[art],schwer=art==='webmutter'?1:1.55;
 const V=T.Vector3,Q=T.Quaternion,kn={},ruhe={};modell.traverse(o=>{if(o.name.startsWith('m_')){kn[o.name.slice(2)]=o;ruhe[o.name.slice(2)]=o.position.clone();}});
 const mats=new Set();modell.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))mats.add(m);});
 const beine=[];BEINE.forEach(([w,x,z,s],i)=>{for(const [k,m] of [['L',1],['R',-1]]){const phi=PI/2-w*G,dx=m*cos(phi),dz=sin(phi);beine.push({i,m,n:i+k,s,hx:m*x,hz:z,dx,dz,w0:atan2(-dz,dx),fx:m*x+dx*FU[0]*s*(i===0?.90:.97),fz:z+dz*FU[0]*s*(i===0?.90:.97),gr:(i+(m>0?0:1))%2,p:new V(),von:new V(),nach:new V(),t:-1,neu:true});}});
 const jetzt=kopie(steh),vorher=kopie(steh),ziel=kopie(steh),gezeigt=kopie(steh);let name='',misch=1,dauer=.2,uhr=0;
 const qB=new Q(),qH=new Q(),q1=new Q(),q2=new Q(),q3=new Q(),e=new T.Euler(),pB=new V(),v1=new V(),v2=new V(),v3=new V(),X=new V(1,0,0),Y=new V(0,1,0),Z=new V(0,0,1);
 const feder={hx:0,hy:0,vhx:0,vhy:0,nx:0,nz:0,vnx:0,vnz:0,y:0,vy:0},letzte={x:0,z:0,ry:0,vx:0,vz:0,da:false},pendel=[0,1,2,3].map(()=>({a:0,b:0,va:0,vb:0}));
 let glut=1,glutZiel=1;
 const setz=(n,p,q)=>{const o=kn[n];if(!o)return;o.position.copy(p);o.quaternion.copy(q);};
 // Ein Bein: Hüfte h und Fuß f im Raum des Modells
 function strecke(b,h,f){
  const dx=f.x-h.x,dz=f.z-h.z,r=max(.05,hypot(dx,dz)),phi=atan2(-dz,dx),cx=cos(phi),cz=-sin(phi),s=b.s,l1=L1*s,l2=L2*s;
  let w0=W0+klemm((f.y-h.y+1.2)*.12,-.25,.45);const ax=L0*s*cos(w0),ay=L0*s*sin(w0),fy=f.y-h.y;
  // Das letzte Glied steht fast senkrecht; bei weiten oder hohen Zielen legt es sich um
  let th=W3+klemm((r-FU[0]*s)*.30,-.55,.5)+klemm((fy+HZ)*.42,0,1.5);let kx,ky,wx=0,wy=0;
  for(let i=0;i<5;i++){wx=r-cos(th)*L3*s;wy=fy-sin(th)*L3*s;const d=hypot(wx-ax,wy-ay);if(d<(l1+l2)*.985)break;th+=(atan2(fy-ay,r-ax)-th)*.45;}
  let d=hypot(wx-ax,wy-ay);const dm=(l1+l2)*.99;if(d>dm){wx=ax+(wx-ax)*dm/d;wy=ay+(wy-ay)*dm/d;d=dm;}d=max(abs(l1-l2)+.02,d);
  const g=atan2(wy-ay,wx-ax),a1=g+acos(klemm((l1*l1+d*d-l2*l2)/(2*l1*d),-1,1));kx=ax+cos(a1)*l1;ky=ay+sin(a1)*l1;const a2=atan2(wy-ky,wx-kx),a3=atan2(fy-wy,r-wx);
  q1.setFromAxisAngle(Y,phi);q3.setFromAxisAngle(Y,-b.w0);
  const teil=(n,x,y,dw)=>{q2.setFromAxisAngle(Z,dw);v3.set(h.x+cx*x,h.y+y,h.z+cz*x);const o=kn[b.n+n];if(o){o.position.copy(v3);o.quaternion.copy(q1).multiply(q2).multiply(q3);}};
  teil('h',0,0,w0-W0);teil('f',ax,ay,a1-W1);teil('t',kx,ky,a2-W2);teil('m',wx,wy,a3-W3);
 }
 const inW=(wrap,x,y,z,o)=>{const c=cos(wrap.rotation.y),s=sin(wrap.rotation.y);x*=gross;z*=gross;return o.set(wrap.position.x+x*c+z*s,y,wrap.position.z-x*s+z*c);};
 const inM=(wrap,p,o)=>{const c=cos(wrap.rotation.y),s=sin(wrap.rotation.y),x=p.x-wrap.position.x,z=p.z-wrap.position.z;return o.set(x*c-z*s,p.y-wrap.position.y,x*s+z*c).divideScalar(gross);};
 const S={kn,mats,beine,neuMats(){mats.clear();modell.traverse(o=>{if(o.isMesh)for(const m of [].concat(o.material))mats.add(m);});},get glut(){return glut;},setGlut(v){glutZiel=v;},stoss(k){feder.vy-=k;feder.vhx+=k*60;},
 // clip, Zeit im Clip, wrap: Gruppe des Bosses, dreht: läuft gerade ein Rundschlag
 tick(clip,t,wrap,dt,luft=false){
  dt=min(dt,.05);uhr+=dt;const ry=wrap.rotation.y;
  if(clip!==name){const war=name;name=clip;for(const f of FELDER)if(Array.isArray(steh[f]))vorher[f]=gezeigt[f].slice();else vorher[f]=gezeigt[f];misch=0;dauer=['Auftritt','Hit'].includes(clip)?.05:clip==='Walk'||clip==='Idle'?.30:.16;if(!war)misch=1;}
  haltung(clip,t,ziel,PLAN);misch=min(1,misch+dt/dauer);const u=glatt(misch),J=gezeigt;for(const f of FELDER)if(Array.isArray(steh[f]))for(let i=0;i<steh[f].length;i++)J[f][i]=vorher[f][i]+(ziel[f][i]-vorher[f][i])*u;else J[f]=vorher[f]+(ziel[f]-vorher[f])*u;
  // Tempo des Körpers, Nachschwingen von Leib, Hinterleib und Kokons
  if(!letzte.da||hypot(wrap.position.x-letzte.x,wrap.position.z-letzte.z)>2.5){letzte.x=wrap.position.x;letzte.z=wrap.position.z;letzte.ry=ry;letzte.vx=letzte.vz=0;letzte.da=true;for(const b of beine)b.neu=true;}
  let vx=(wrap.position.x-letzte.x)/max(.004,dt),vz=(wrap.position.z-letzte.z)/max(.004,dt),vr=atan2(sin(ry-letzte.ry),cos(ry-letzte.ry))/max(.004,dt);letzte.x=wrap.position.x;letzte.z=wrap.position.z;letzte.ry=ry;
  const k=1-exp(-dt*9),bx=vx-letzte.vx,bz=vz-letzte.vz;letzte.vx+=bx*k;letzte.vz+=bz*k;const c=cos(ry),s=sin(ry),lx=bx*c-bz*s,lz=bx*s+bz*c;vx=letzte.vx;vz=letzte.vz;const tempo=hypot(vx,vz);
  const fe=(x,v,z,st,dd)=>{v+=((z-x)*st-v*dd)*dt;return [x+v*dt,v];};
  [feder.hy,feder.vhy]=fe(feder.hy,feder.vhy,klemm(vr*7,-22,22),70,9);[feder.hx,feder.vhx]=fe(feder.hx,feder.vhx,klemm(lz*1.4,-9,9),80,8);[feder.nx,feder.vnx]=fe(feder.nx,feder.vnx,klemm(lz*1.1,-7,7),90,11);[feder.nz,feder.vnz]=fe(feder.nz,feder.vnz,klemm(-lx*1.1,-7,7),90,11);[feder.y,feder.vy]=fe(feder.y,feder.vy,0,120,10);
  // Leib
  const y0=wrap.position.y;let mittel=0,rollL=0;for(const b of beine){mittel+=b.p.y-y0;rollL+=(b.p.y-y0)*b.m;}mittel=J.l[0]>.4||luft?0:klemm(mittel/8/gross,-.3,.3);
  const r=ruhe.leib;pB.set(J.b[0],r.y+J.b[1]+mittel+feder.y,J.b[2]);e.set((J.r[0]+feder.nx)*G,J.r[1]*G,(J.r[2]+feder.nz)*G+klemm(rollL*.05,-.12,.12),'YXZ');qB.setFromEuler(e);setz('leib',pB,qB);
  const an=(n,mutterP,mutterR,mutterQ,o)=>o.copy(ruhe[n]).sub(ruhe[mutterR]).applyQuaternion(mutterQ).add(mutterP);
  // Hinterleib atmet
  an('hinten',pB,'leib',qB,v1);e.set((J.h[0]+feder.hx)*G,(J.h[1]+feder.hy)*G,0,'YXZ');qH.copy(qB).multiply(q1.setFromEuler(e));setz('hinten',v1,qH);const at=1+.018*sin(uhr*1.9)+(glut-1)*.012*sin(uhr*7);kn.hinten?.scale.set(at,at,2-at);
  pendel.forEach((p,i)=>{const o='kokon'+i;if(!kn[o])return;an(o,v1,'hinten',qH,v2);[p.a,p.va]=fe(p.a,p.va,klemm(-lz*2.2,-28,28),26-i*2,1.6);[p.b,p.vb]=fe(p.b,p.vb,klemm(lx*2.2+vr*5,-28,28),24-i*2,1.6);e.set((p.a+3*sin(uhr*1.1+i))*G,ry*0,(p.b+3*sin(uhr*.9+i*2))*G,'XYZ');q2.setFromEuler(e);if(art!=='webmutter')q2.slerp(qH,.62);kn[o].scale.set(1+.30*J.o,1-.72*J.o,1+.30*J.o);if(J.h[0]>30){q2.slerp(qH,klemm((J.h[0]-30)/60,0,.75));}setz(o,v2,q2);});
  // Kiefer, Zähne, Taster
  for(const [n,m] of [['L',1],['R',-1]]){an('kiefer'+n,pB,'leib',qB,v2);e.set(-J.k*.45*G,m*J.k*.5*G,m*J.k*.55*G,'XYZ');q2.copy(qB).multiply(q1.setFromEuler(e));setz('kiefer'+n,v2,q2);v3.copy(ruhe['zahn'+n]).sub(ruhe['kiefer'+n]).applyQuaternion(q2).add(v2);e.set(-J.z*G,0,m*J.z*.12*G);q3.copy(q2).multiply(q1.setFromEuler(e));setz('zahn'+n,v3,q3);
   an('taster'+n,pB,'leib',qB,v2);const w=J.p+5*sin(uhr*2.3+m);e.set(-w*G,m*w*.4*G,0);q2.copy(qB).multiply(q1.setFromEuler(e));setz('taster'+n,v2,q2);v3.copy(ruhe['taster'+n+'2']).sub(ruhe['taster'+n]).applyQuaternion(q2).add(v2);e.set((-w*.8+7*sin(uhr*3.1+m*2))*G,0,0);q3.copy(q2).multiply(q1.setFromEuler(e));setz('taster'+n+'2',v3,q3);}
  // Füße: stehen fest, gesetzt wird abwechselnd in zwei Gruppen
  const los=J.l[0],geht=[0,0];for(const b of beine)if(b.t>=0)geht[b.gr]++;
  const vor=klemm(tempo*.10,0,.55)*gross,G1=gross;
  for(const b of beine){
   const breit=1+klemm(-J.b[1]*.10,-.06,.10);inW(wrap,b.fx*breit,0,b.fz*breit,v1);v1.x+=vx/max(.1,tempo)*vor*min(1,tempo);v1.z+=vz/max(.1,tempo)*vor*min(1,tempo);
   if(b.neu||luft||los>.6){b.p.set(v1.x,boden(v1.x,v1.z),v1.z);b.t=-1;b.neu=false;}
   const hoch=b.i===0&&(b.m>0?J.v:J.w)[3]>.5||b.i===1&&J.q[3]>.5;
   if(hoch){b.p.set(v1.x,boden(v1.x,v1.z),v1.z);b.t=-1;b.war=true;}
   else if(b.t<0){const d=hypot(b.p.x-v1.x,b.p.z-v1.z)/G1,muss=tempo>.25||abs(vr)>.3?.52:.24;if(d>muss&&(geht[1-b.gr]===0||d>1.25)){b.t=0;b.von.copy(b.p);b.dauer=klemm(.30-tempo*.022-abs(vr)*.03,.13,.32)*schwer;b.hub=(.24+.22*min(1,d))*G1;geht[b.gr]++;}}
   if(b.t>=0){b.t+=dt/b.dauer;v1.x+=vx*b.dauer*.5;v1.z+=vz*b.dauer*.5;const g=glatt(b.t);b.p.set(b.von.x+(v1.x-b.von.x)*g,0,b.von.z+(v1.z-b.von.z)*g);const gy=boden(b.p.x,b.p.z);b.p.y=b.von.y+(gy-b.von.y)*g+b.hub*sin(PI*min(1,b.t));if(b.t>=1){b.t=-1;b.p.y=gy;tritt?.(b.p,b.i);}}
   inM(wrap,b.p,v2);
   if(b.i===0){const o=b.m>0?J.v:J.w;v3.set(b.m*o[0],o[1],o[2]);v2.lerp(v3,o[3]);}else if(b.i===1){v3.set(b.m*J.q[0],J.q[1],J.q[2]);v2.lerp(v3,J.q[3]);}
   if(los>0){const zi=.05*sin(uhr*9+b.i*1.7+b.m)*(clip==='Haengt'?1.6:clip==='Death'&&t>2?max(0,1-(t-2)/1.6)*1.5:.3);v3.set(pB.x+(b.fx-0)*J.l[1],J.l[2]+zi,pB.z+b.fz*J.l[1]+zi);v2.lerp(v3,los);}
   // Eingeknickt: Der Fuß rutscht nach außen weg, das Bein liegt flach. Zwei Beine ziehen sich unter den Leib
   {const ei=J.e[b.i*2+(b.m>0?0:1)];if(ei>0){const R=(b.i+(b.m>0?0:1))%3===2?.62:1.34;v3.set(b.fx*R+.10*sin(uhr*7+b.i)*(1-ei),v2.y*.3+.02,b.fz*R);v2.lerp(v3,ei);}}
   v1.set(b.hx,ruhe.leib.y,b.hz).sub(r).applyQuaternion(qB).add(pB);strecke(b,v1,v2);
  }
  glut+=(glutZiel-glut)*(1-exp(-dt*3));for(const m of mats)m.emissiveIntensity=max(0,glut*(.86+.14*sin(uhr*2.1))+(clip==='Stern'||clip==='Phase'?.7*glatt((t-.4)/1.0)*(1-glatt((t-2.4)/.8)):0));
 }};
 return S;
}
