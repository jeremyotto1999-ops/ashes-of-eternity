// Bewegungen des Aschenlanzers (zweites Siegel des Gebrochenen, ab V. 0.9.65). Alles eigen: Haltungen für engine/totenweg-bewegung.js.
// Die Lanze führt, die Hände folgen: la = Griff der rechten Faust (zur Brust), lk = Richtung zur Spitze, lf = Schneide (beides im Raum der Figur),
// ls = wie weit vorn die linke Faust am Schaft liegt, lh 1 = linke Hand am Schaft, lm 1 = Griff fest im Raum (law).
// daten.schlag = Sekunde des Treffers, ab = ab hier zieht die Klinge eine Spur, fl = [Sekunde, Haltung der Flügel, Kraft].
const S=Math.sin,C=Math.cos,PI=Math.PI,W=2*PI;
const nm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);},kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
export const GANG={Walk_Loop:{l:.33,st:.60,d:1.08},Jog_Fwd_Loop:{l:.50,st:.33,d:.64}};
export const tempo=n=>{const g=GANG[n];return 2*g.l/(g.st*g.d);};
export const KETTEN=/^(fl_|schurz|lende|rock_|wimpel|schulter|tasse|elle|knie)/;
export function plan(T,rig){
 const V=T.Vector3,Q=T.Quaternion,G=PI/180,P=n=>rig.l(n),eu=new T.Euler(),dreh=(a,f=1)=>new Q().setFromEuler(eu.set(a[0]*G*f,a[1]*G*f,a[2]*G*f,'YXZ')),ein=new Q();
 const fx=P('foot_l').x-.035,fy=P('foot_l').y,fz=-.02,AUS=14;
 // Von der Handwurzel zum Griff, in Ruhelage
 const roh={r:P('waffe_r').clone().sub(P('hand_r')),l:P('waffe_l').clone().sub(P('hand_l'))},fd={r:P('finger_r').clone().sub(P('hand_r')).normalize(),l:P('finger_l').clone().sub(P('hand_l')).normalize()};
 const ARM=P('lowerarm_l').distanceTo(P('upperarm_l'))+P('hand_l').distanceTo(P('lowerarm_l')),bs=[['spine_01','pelvis'],['spine_02','spine_01'],['spine_03','spine_02']].map(([a,b])=>P(a).clone().sub(P(b)));
 const fuss=(s,x,z,g=0,h=0,p=0,t=0)=>{const m=s==='l'?1:-1;return {['f'+s]:[m*(fx+x),fy+h,fz+z],['fd'+s]:[p,m*(g-AUS),0],['t'+s]:[t]};};
 // Bein in der Luft: Ort des Knöchels zur Hüfte, Fußspitze hängt
 const luft=(s,x,y,z,p=50,k=null)=>{const m=s==='l'?1:-1;return {['f'+s]:[m*x,y,z],['fd'+s]:[p,m*-6,0],['t'+s]:[-6],['k'+s]:k||[m*.25,0,1]};};
 const schulter=(s,z,qb,ob)=>{const m=s==='l'?1:-1,q=z['s'+s],qc=qb.clone().multiply(dreh([0,-m*q[1],m*q[0]]));return P('clavicle_'+s).clone().sub(P('spine_03')).applyQuaternion(qb).add(P('upperarm_'+s).clone().sub(P('clavicle_'+s)).applyQuaternion(qc)).add(ob);};
 // Aus der Lage der Lanze werden Lage und Drehung beider Hände. Reicht der linke Arm nicht, gleitet die Faust am Schaft zurück
 function stell(z){
  const r=dreh(z.r,1/3),qb=dreh(z.bd),ob=P('pelvis').clone().add(new V(...z.b));for(const d of bs){ob.add(d.clone().applyQuaternion(qb));qb.multiply(r);}
  const w=Math.min(1,Math.max(0,z.lm[0])),k=new V(...z.lk).normalize(),f=new V(...z.lf);f.addScaledVector(k,-f.dot(k)).normalize();
  const griff=new V(...z.la).applyQuaternion(qb).add(ob).lerp(new V(...z.law),w),rb=qb.clone().slerp(ein,w),ri=rb.clone().invert(),qi=qb.clone().invert();
  const hand=(s,g,ff,kk)=>{const X=new V().crossVectors(kk,ff),R=v=>new V().addScaledVector(X,v.x).addScaledVector(ff,-v.y).addScaledVector(kk,v.z);return {ort:g.clone().sub(R(roh[s])),o:R(fd[s]).applyQuaternion(ri),n:X.clone().multiplyScalar(s==='l'?-1:1).applyQuaternion(ri)};};
  const setz=(s,h,g)=>{const e=(a,b)=>a.map((x,i)=>x+(b[i]-x)*g),oc=h.ort.clone().sub(ob).applyQuaternion(qi).toArray(),l=z['h'+s];
   z['h'+s]=g>=1?oc:e(l,oc);z['h'+s+'w']=h.ort.toArray();z['w'+s]=[w*g];z['o'+s]=e(z['o'+s],h.o.toArray());z['n'+s]=e(z['n'+s],h.n.toArray());z['v'+s]=[z['v'+s][0]+(1-z['v'+s][0])*g];};
  // rechte Hand: nie weiter weg, als der Arm reicht
  let hr=hand('r',griff,f,k);const sr=schulter('r',z,qb,ob),d=hr.ort.clone().sub(sr),l=d.length();if(l>ARM*.985){griff.addScaledVector(d,-(l-ARM*.985)/l);hr=hand('r',griff,f,k);}
  setz('r',hr,1);
  const g=Math.min(1,Math.max(0,z.lh[0]));if(g>.001){const sl=schulter('l',z,qb,ob),fl=new V(...z.lg);fl.addScaledVector(k,-fl.dot(k)).normalize();let s=z.ls[0],h;for(let i=0;i<60;i++){h=hand('l',griff.clone().addScaledVector(k,s),fl,k);if(h.ort.distanceTo(sl)<=ARM*.985)break;s-=.02;}setz('l',h,g);}
  return z;
 }
 const lanze=(la,lk,lf=[0,-1,0],ls=null)=>({la,lk,lf,...(ls!==null?{ls:[ls]}:{})});
 const frei=(h,o,n)=>({lh:[0],hl:h,ol:o,nl:n,vl:[1]});
 // Ruhe: Lanze quer vor dem Leib gesenkt, linke Schulter vorn, das Gewicht hinten
 const steh={b:[-.02,-.070,-.03],bd:[2,-34,-1],r:[7,-8,3],h:[-9,42,-2],...lanze([-.20,-.36,.06],[.22,-.20,.95],[0,-1,0],.50),lg:[-.30,-.90,-.2],lh:[1],lm:[0],law:[-.25,.9,.1],hl:[.34,-.36,.20],ol:[.2,-.5,.8],nl:[-.8,-.5,.1],vl:[0],vr:[1],
  el:[.75,-.45,-.35],er:[-.75,.0,-.65],...fuss('l',.02,.25,6),...fuss('r',.07,-.17,48),kl:[.22,0,1],kr:[-.62,0,1],sl:[1,3],sr:[2,-4],gl:[0],gr:[0]};
 const lauf={...frei([.36,-.40,.02],[.1,-.86,.5],[-.95,-.1,.1]),el:[.7,-.2,-.75],er:[-.7,-.1,-.75]};
 const schritt=(n,u,s,hoch,roll)=>{const {l,st}=GANG[n],m=s==='l'?1:-1;let z,h=0,p=0,t=0;
  if(u<st){const w=u/st;z=l-2*l*w;const ab=Math.max(0,(w-.55)/.45);h=.085*ab*ab*roll;p=38*ab*ab*roll-12*Math.max(0,1-w/.16);t=-30*ab*ab*roll;}
  else{const w=(u-st)/(1-st),e=w*w*(3-2*w),x=-l+2*l*(e*.75+w*.25);z=x;h=.085*roll*(1-w)*(1-w)+hoch*S(PI*Math.min(1,w*1.02))**1.2;p=38*roll*(1-w)**1.5+30*S(w*PI)*(1-w)-16*S(PI*w)*w;t=-30*roll*(1-w)**3;}
  return {['f'+s]:[m*(fx-.055),fy+h,.02+z],['fd'+s]:[p,m*(7-AUS),0],['t'+s]:[t]};};
 const aus={...steh,b:[-.01,-.09,.0],...fuss('l',.02,.28,6),...fuss('r',.07,-.14,46)};
 // In der Luft, Lanze voraus: Beine angewinkelt nach hinten
 const flug=(y=0)=>({...luft('l',.14,.62+y,-.30,72),...luft('r',.15,.52+y,-.46,80)});
 const knie={b:[0,-.47,-.02],bd:[6,-6,0],r:[30,-4,0],h:[26,4,0],lm:[1],law:[-.30,.98,.40],...lanze([-.2,-.1,.3],[0,.999,.05],[.1,0,1],-.24),lg:[-.2,0,1],lh:[1],...fuss('l',.02,.26,8),fr:[-fx-.02,.12,-.42],fdr:[86,-12,0],kr:[-.2,-.3,1],kl:[.15,0,1],el:[.8,-.4,-.3],er:[-.8,-.4,-.3]};
 const c={
  Idle_Loop:{d:5.2,rund:true,daten:{fl:[[0,'ruhe',1]]},plus:(t,z)=>{const a=t/5.2*W,b=Math.max(0,S(a-1))**4;z.b=[-.02+.016*S(a),-.070-.011*S(2*a),-.03+.006*S(a+1)];z.bd=[2,-34+2.5*S(a),-1+1.2*S(a)];z.r=[7+2*S(2*a+.5)+2*b,-8+2.4*S(a),3-1.6*S(a)];z.h=[-9-1.6*S(2*a+.2)+4*b,42+13*S(a+.4)-8*b,-2+2*S(a)];
   z.la=[-.20,-.36+.010*S(2*a+.9),.06+.008*S(a+1)];z.lk=[.22+.03*S(a+.5),-.20+.030*S(2*a+.7),.95];return z;}},
  Walk_Loop:{d:GANG.Walk_Loop.d,rund:true,daten:{fl:[[0,'gang',1]]},plus:(t,z,d)=>{const u=t/d,a=u*W;Object.assign(z,lauf,schritt('Walk_Loop',u,'l',.075,.9),schritt('Walk_Loop',(u+.5)%1,'r',.075,.9));
   z.b=[-.024*S(a+.5),-.045+.018*C(2*a+.6),.0];z.bd=[3,-8*C(a),-3*S(a+.4)];z.r=[4,12*C(a),2.4*S(a)];z.h=[-7,-5*C(a),0];
   z.hl=[.36-.05*C(a),-.42+.02*C(2*a),.05-.18*C(a)];z.vl=[.4];z.la=[-.33,-.42+.012*C(2*a),.07+.06*C(a)];z.lk=[.06,-.24+.05*C(a+.4),.97];z.kl=[.12,0,1];z.kr=[-.12,0,1];return z;}},
  // Lauf: vorgebeugt, die Lanze liegt lang an der Seite, die Flügel tragen einen Teil des Gewichts
  Jog_Fwd_Loop:{d:GANG.Jog_Fwd_Loop.d,rund:true,daten:{fl:[[0,'lauf',1.3]]},plus:(t,z,d)=>{const u=t/d,a=u*W;Object.assign(z,lauf,schritt('Jog_Fwd_Loop',u,'l',.30,1.2),schritt('Jog_Fwd_Loop',(u+.5)%1,'r',.30,1.2));
   z.b=[-.014*S(a+.6),-.030+.048*C(2*a-2.1),.05];z.bd=[13+1.6*S(2*a),-11*C(a-.3),-4*S(a)];z.r=[9,16*C(a-.3),3*S(a)];z.h=[-20-1.6*S(2*a),-5*C(a-.3),0];
   const vl=.5-.5*C(a);z.hl=[.38-.06*vl,-.36+.18*vl,-.16+.40*vl];z.ol=[.0,-.5+.3*vl,.6+.3*vl];z.vl=[.7];z.la=[-.34,-.38+.016*C(2*a),.02+.07*C(a)];z.lk=[.05,-.09+.05*C(a+.4),.99];z.kl=[.10,0,1];z.kr=[-.10,0,1];return z;}},
  // --- Schwach 1: gerader Stich aus der Hüfte, die linke Faust führt nur, der Schaft gleitet hindurch ---
  Stich:{fein:48,d:.54,daten:{schlag:.20,ab:.12,fl:[[0,'an',2],[.12,'stoss',3],[.36,'ruhe',1.1]]},keys:[[0,{}],
   [.10,{b:[-.03,-.13,-.12],bd:[3,-52,0],r:[2,-22,2],h:[-6,72,0],...lanze([-.34,-.20,-.24],[.04,-.02,1],[0,-1,0],.62),er:[-.8,.3,-.6],...fuss('l',.02,.24,4,.03,-8)}],
   [.20,{b:[.03,-.19,.26],bd:[11,-6,0],r:[18,14,0],h:[-22,-6,0],...lanze([-.10,-.12,.48],[.02,-.02,1],[0,-1,0],.34),er:[-.9,-.2,-.3],...fuss('l',.02,.56,4),...fuss('r',.05,-.20,38,.06,42,-36),kl:[.15,0,1],kr:[-.35,0,1]}],
   [.27,{b:[.03,-.20,.275],r:[19,16,0]}],[.36,{b:[.02,-.17,.20],r:[14,2,0],...lanze([-.18,-.22,.24],[.06,-.05,1],[0,-1,0],.42)}],[.54,aus]]},
  // --- Schwach 2: weiter Feger auf Hüfthöhe von rechts nach links, der ganze Körper dreht mit ---
  Feger:{fein:48,d:.66,daten:{schlag:.25,ab:.13,fl:[[0,'an',1.6],[.13,'offen',2.6],[.44,'ruhe',1]]},keys:[[0,{}],
   [.13,{b:[-.05,-.16,-.06],bd:[4,-62,0],r:[6,-40,3],h:[-6,86,0],...lanze([-.30,-.10,.02],[-.93,.12,-.34],[-.34,.0,.94],.32),lg:[-.34,0,.94],er:[-.6,.5,-.6],...fuss('l',.06,.18,2),...fuss('r',.10,-.18,56)}],
   [.20,{b:[0,-.20,.08],bd:[7,-26,0],r:[14,-14,2],h:[-16,38,0],...lanze([-.26,-.14,.34],[-.62,-.05,.78],[.78,0,.62])}],
   [.25,{b:[.04,-.21,.15],bd:[8,6,0],r:[17,14,0],h:[-19,-8,0],...lanze([-.10,-.14,.44],[.10,-.10,.99],[.99,0,-.10]),...fuss('l',.04,.42,-6),...fuss('r',.06,-.22,40,.05,38,-32)}],
   [.31,{b:[.05,-.20,.16],bd:[7,30,0],r:[15,34,-2],h:[-16,-40,0],...lanze([.04,-.12,.40],[.88,-.10,.46],[.46,0,-.88])}],
   [.40,{b:[.05,-.18,.14],bd:[5,44,0],r:[10,42,-3],h:[-12,-60,0],...lanze([.10,-.08,.32],[.98,.02,-.18],[-.18,0,-.98])}],
   [.66,{...aus,...fuss('l',.03,.32,4)}]]},
  // --- Schwach 3: Sprungstich. Ein Flügelschlag hebt ihn, dann fährt er mit der Lanze von oben herab ---
  Sprungstich:{fein:48,d:1.02,daten:{schlag:.46,ab:.34,land:.50,hoch:.10,fl:[[0,'hoch',2.4],[.09,'nieder',4],[.26,'hoch',2.2],[.36,'sturz',4],[.52,'offen',2.4],[.78,'ruhe',1]]},keys:[[0,{}],
   [.09,{b:[0,-.32,-.03],bd:[14,-28,0],r:[24,-8,0],h:[-26,34,0],...lanze([-.24,-.28,.10],[.16,.10,.98],[0,-1,0],.48),...fuss('l',.04,.20,8),...fuss('r',.06,-.16,40)}],
   [.24,{b:[0,.66,.06],bd:[-10,-22,0],r:[-18,-14,0],h:[14,30,0],...lanze([-.26,.26,-.06],[.08,-.34,.94],[0,-.94,-.34],.46),lg:[0,-.94,-.34],er:[-.9,.5,-.2],el:[.9,.1,.1],...luft('l',.13,.94,-.02,40),...luft('r',.15,.72,-.40,76)}],
   [.36,{b:[0,.78,.16],bd:[2,-24,0],r:[-14,-18,0],h:[20,34,0],...lanze([-.24,.34,-.02],[.04,-.62,.78],[0,-.78,-.62],.44),...luft('l',.13,1.02,.0,40),...luft('r',.15,.84,-.36,80)}],
   [.46,{b:[0,.12,.34],bd:[26,-6,0],r:[32,6,0],h:[-22,2,0],...lanze([-.08,.0,.46],[.0,-.66,.75],[0,-.75,-.66],.32),...luft('l',.13,.52,.30,10),...luft('r',.15,.50,-.42,74)}],
   [.52,{b:[0,-.36,.34],bd:[22,-4,0],r:[34,8,0],h:[-28,0,0],...lanze([-.10,-.14,.40],[.02,-.40,.92],[0,-.92,-.40],.32),...fuss('l',.03,.52,6),...fuss('r',.05,-.16,30,.07,46,-38),kl:[.2,0,1],kr:[-.3,0,1]}],
   [.66,{b:[0,-.38,.33],r:[36,8,0]}],[1.02,aus]]},
  // --- Schwer: Sturzflug. An = Absprung, Flug = Lanze voraus, Halt = der Einschlag ---
  Sturz_an:{fein:48,d:.30,daten:{fl:[[0,'hoch',3.4],[.13,'nieder',5]]},keys:[[0,{}],
   [.12,{b:[0,-.38,-.04],bd:[16,-26,0],r:[28,-10,0],h:[-30,34,0],...lanze([-.28,-.26,-.02],[.12,.16,.98],[0,-1,0],.52),...fuss('l',.05,.18,10),...fuss('r',.06,-.18,40)}],
   [.30,{b:[0,.52,.10],bd:[4,-20,0],r:[-8,-12,0],h:[4,28,0],...lanze([-.28,.02,-.10],[.05,-.12,.99],[0,-1,0],.54),er:[-.9,.4,-.4],...flug(.12)}]]},
  Sturz_flug:{d:.60,rund:true,daten:{fl:[[0,'sturz',4]]},plus:(t,z,d)=>{const a=t/d*W;return Object.assign(z,{b:[0,.40+.012*S(a),.12],bd:[52,-10,0],r:[14,-4,0],h:[-58,10,0],...lanze([-.17,-.06,.40],[.03,-.34,.94],[0,-.94,-.34],.40),lg:[-.2,-.94,-.34],er:[-.9,.3,-.2],el:[.9,.1,-.2],...luft('l',.13,.92+.02*S(a),-.62,98),...luft('r',.15,.80-.02*S(a),-.74,102)});}},
  Sturz_halt:{fein:48,d:.60,daten:{fl:[[0,'offen',5],[.34,'ruhe',1]]},keys:[[0,{b:[0,-.06,.24],bd:[30,-6,0],r:[26,4,0],h:[-34,2,0],...lanze([-.12,-.10,.44],[.02,-.42,.90],[0,-.90,-.42],.34),...luft('l',.13,.40,.24,14),...luft('r',.15,.42,-.44,70)}],
   [.07,{b:[0,-.40,.30],bd:[22,-4,0],r:[34,8,0],h:[-30,0,0],...lanze([-.12,-.16,.38],[.03,-.34,.94],[0,-.94,-.34],.34),...fuss('l',.03,.50,6),...fuss('r',.05,-.18,30,.07,46,-38),kl:[.2,0,1],kr:[-.3,0,1]}],
   [.22,{b:[0,-.42,.29],r:[36,9,0]}],[.60,aus]]},
  // Abstoßen: er tritt sich vom Gegner weg, um gleich wieder herabzustoßen
  Abstoss:{fein:48,d:.42,daten:{fl:[[0,'hoch',4],[.12,'nieder',5]]},keys:[[0,{b:[0,-.30,.26],bd:[20,-4,0],r:[28,6,0],h:[-26,0,0],...lanze([-.12,-.16,.36],[.03,-.34,.94],[0,-.94,-.34],.34),...fuss('l',.03,.46,6),...fuss('r',.05,-.16,30)}],
   [.12,{b:[0,.10,-.04],bd:[-12,-12,0],r:[2,-6,0],h:[6,16,0],...lanze([-.26,-.10,.16],[.06,-.10,.99],[0,-1,0],.46),...luft('l',.12,.52,.46,-8),...luft('r',.15,.40,-.10,40)}],
   [.42,{b:[0,.52,.0],bd:[-8,-22,0],r:[-14,-14,0],h:[14,32,0],...lanze([-.28,.10,-.10],[.05,-.26,.96],[0,-.96,-.26],.52),er:[-.9,.4,-.4],...flug(.12)}]]},
  // --- Fähigkeit: Himmelsturz. Aufsteigen, oben kreisen, senkrecht herab ---
  Himmel_an:{fein:36,d:.50,daten:{ab:.16,fl:[[0,'hoch',2.6],[.15,'nieder',5],[.36,'hoch',3]]},keys:[[0,{}],
   [.15,{b:[0,-.44,-.02],bd:[18,-18,0],r:[32,-6,0],h:[-22,22,0],...lanze([-.26,-.30,.12],[.20,.30,.93],[0,-1,0],.44),...fuss('l',.06,.16,10),...fuss('r',.07,-.18,36)}],
   [.30,{b:[0,.30,.0],bd:[-4,-12,0],r:[-20,-6,0],h:[-22,14,0],...lanze([-.30,.40,.10],[.10,.98,.10],[0,-.1,1],-.26),lg:[0,-.1,1],er:[-.9,-.2,-.3],el:[.8,-.4,-.1],...luft('l',.12,.34,-.10,78),...luft('r',.13,.26,-.18,84)}],
   [.50,{b:[0,.34,.0],r:[-16,-4,0],...luft('l',.12,.40,-.16,74),...luft('r',.13,.30,-.24,80)}]]},
  Himmel_halt:{d:.86,rund:true,daten:{schlaege:.86,fl:[[0,'hoch',2.6],[.40,'nieder',3.4]]},plus:(t,z,d)=>{const a=t/d*W,h=.050*S(a-.6);return Object.assign(z,{b:[0,.34+h,.0],bd:[6,-14,0],r:[8+3*S(a),-8,0],h:[14,20,0],...lanze([-.24,.30,.16],[.12,-.60,.79],[0,-.79,-.60],.44),lg:[0,-.79,-.6],er:[-.9,.4,-.2],el:[.9,.0,.0],...luft('l',.14,.58+h*.5,.02,44),...luft('r',.15,.46+h*.5,-.34,72)});}},
  Himmel_sturz:{d:.40,rund:true,daten:{fl:[[0,'pfeil',5]]},plus:(t,z,d)=>{const a=t/d*W;return Object.assign(z,{b:[0,.60,.0],bd:[118,0,0],r:[10,0,0],h:[-34,0,0],...lanze([-.08,.06,.42],[.0,-1,.03],[0,-.03,-1],.30),lg:[0,-.03,-1],er:[-.9,.2,-.1],el:[.9,.1,-.1],...luft('l',.12,1.32+.02*S(a),-.24,158,[.2,1,.6]),...luft('r',.13,1.40-.02*S(a),-.10,166,[-.2,1,.6])});}},
  Himmel_land:{fein:36,d:1.05,daten:{fl:[[0,'offen',6],[.55,'ruhe',.9]]},keys:[[0,{b:[0,-.30,.02],bd:[34,0,0],r:[34,0,0],h:[-20,0,0],lm:[1],law:[-.12,.80,.50],...lanze([-.1,-.1,.4],[.02,-.96,.26],[0,-.26,-.96],-.26),lg:[0,-.26,-.96],...luft('l',.14,.26,.18,14),...luft('r',.15,.34,-.42,76)}],
   [.06,{b:[0,-.54,.04],bd:[26,0,0],r:[42,0,0],h:[-6,0,0],law:[-.12,.66,.52],...fuss('l',.04,.34,8),fr:[-fx-.02,.12,-.40],fdr:[86,-10,0],kl:[.2,0,1],kr:[-.2,-.3,1]}],
   [.34,{b:[0,-.53,.03],r:[40,0,0],h:[-10,0,0]}],[.55,{b:[0,-.40,.02],bd:[18,-8,0],r:[28,-2,0],h:[-22,10,0],lm:[.6],law:[-.16,.80,.46]}],[.74,{lm:[0],b:[0,-.20,.0],...lanze([-.22,-.30,.12],[.16,-.40,.90],[0,-1,0],.30)}],[1.05,steh]]},
  // --- Ausweichen: ein langer Flügelschlag, er gleitet flach über den Boden ---
  Satz:{fein:48,d:.58,daten:{land:.36,fl:[[0,'hoch',5],[.05,'nieder',6],[.20,'sturz',3],[.36,'offen',3],[.50,'ruhe',1]]},keys:[[0,{}],
   [.05,{b:[0,-.24,.02],bd:[24,-14,0],r:[18,-4,0],h:[-34,16,0],...lanze([-.32,-.34,-.02],[.04,-.04,1],[0,-1,0]),...frei([.40,-.26,-.10],[.4,-.3,.86],[-.4,-.9,0]),...fuss('l',.03,.12,8),...fuss('r',.05,-.16,24,.04,34,-30)}],
   [.18,{b:[0,-.04,.18],bd:[58,-8,0],r:[4,0,0],h:[-56,8,0],...lanze([-.30,-.30,.06],[.03,.04,1],[0,-1,0]),...frei([.52,-.14,-.10],[.8,-.4,-.4],[-.3,-.9,.2]),...luft('l',.13,.46,-.62,96),...luft('r',.15,.40,-.74,100)}],
   [.34,{b:[0,-.20,.18],bd:[44,-10,0],r:[8,0,0],h:[-46,10,0],...luft('l',.13,.26,-.10,30),...luft('r',.15,.30,-.56,84)}],
   [.42,{b:[0,-.34,.14],bd:[26,-16,0],r:[20,-2,0],h:[-36,18,0],...fuss('l',.06,.32,10),...fuss('r',.08,-.20,34,.05,40,-34),kl:[.4,0,1],kr:[-.5,0,1]}],[.58,{...aus,b:[0,-.12,.02]}]]},
  // --- Gleitstich: aus dem Gleiten heraus ein langer Ausfall ---
  Gleitstich:{fein:48,d:.60,daten:{schlag:.17,ab:.06,fl:[[0,'nieder',6],[.16,'stoss',4],[.40,'ruhe',1.1]]},keys:[[0,{b:[0,-.22,.10],bd:[34,-34,0],r:[8,-14,0],h:[-36,42,0],...lanze([-.34,-.18,-.20],[.03,.0,1],[0,-1,0],.60),lh:[1],...luft('l',.13,.26,.10,14),...luft('r',.15,.26,-.50,76)}],
   [.17,{b:[.03,-.30,.40],bd:[26,0,0],r:[24,18,0],h:[-42,-14,0],...lanze([-.06,-.04,.50],[.0,.04,1],[0,-1,0],.26),er:[-.9,-.1,-.3],...fuss('l',.02,.74,2),...fuss('r',.04,-.24,28,.08,54,-40),kl:[.12,0,1],kr:[-.3,0,1]}],
   [.30,{b:[.03,-.31,.41],r:[25,19,0]}],[.60,{...aus,...fuss('l',.02,.34,6)}]]},
  Heilen:{d:.90,daten:{fl:[[0,'mantel',1.2],[.62,'ruhe',1]]},keys:[[0,{}],[.20,{b:[0,-.09,.0],bd:[4,-14,0],r:[12,4,0],h:[14,8,0],...lanze([-.34,-.34,.10],[.02,.97,.20],[.1,0,1]),...frei([.10,.04,.28],[.86,.16,.48],[.0,-.92,-.38]),el:[1,-.1,-.2]}],[.40,{r:[-8,2,0],h:[-26,8,0],hl:[.09,.13,.25],ol:[.84,.30,.44],nl:[.0,-.88,-.46]}],[.62,{r:[-8,2,0],h:[-24,8,0]}],[.90,steh]]},
  Treffer:{fein:48,d:.36,daten:{fl:[[0,'schreck',4],[.12,'ruhe',1.4]]},keys:[[0,{}],[.07,{b:[-.02,-.13,-.14],bd:[-8,-50,5],r:[-10,-18,8],h:[-14,50,12],...lanze([-.30,-.24,.02],[.40,.10,.90],[0,-1,0],.44)}],[.36,steh]]},
  // --- Tod: er sinkt an der Lanze herab, die Flügel fallen über ihn, dann kippt er zur Seite ---
  Tod:{d:2.0,daten:{fl:[[0,'schreck',3],[.35,'offen',1],[.75,'schlaff',.8]]},keys:[[0,{}],[.16,{b:[0,-.10,-.12],bd:[-8,-20,0],r:[-16,0,6],h:[-20,10,10],...lanze([-.34,-.10,.14],[.05,.9,.4],[.1,0,1],-.2)}],
   [.52,{...knie,b:[0,-.48,-.02],r:[26,0,-4],h:[24,0,-6]}],[.98,{b:[0,-.52,-.02],r:[40,0,-6],h:[32,0,-8],lm:[1]}],[1.10,{lh:[1]}],
   [1.46,{b:[.30,-.80,.10],bd:[22,-10,-68],r:[24,0,-12],h:[14,0,-14],lm:[1],law:[-.10,.42,.56],lk:[-.55,.34,.76],lf:[.1,-1,.2],...frei([.26,.06,.34],[.4,.5,.76],[.2,-.7,.6]),fl:[.12,.10,-.30],fdl:[60,-8,-50],fr:[-.10,.18,-.42],fdr:[70,-8,-60]}],
   [1.58,{b:[.31,-.825,.10],bd:[22,-10,-75],law:[-.12,.16,.58],lk:[-.70,.0,.72]}],[2.0,{b:[.31,-.82,.10],bd:[22,-10,-74],h:[18,0,-18],law:[-.12,.13,.58],lk:[-.70,-.01,.72]}]]},
  // --- Erwachen: er kniet, in die eigenen Flügel gehüllt, sie reißen auf, er hebt ab, kreist die Lanze und landet ---
  Erwachen:{fein:36,d:4.2,daten:{auf:1.44,hoch:1.86,kreis:[2.02,2.70],land:3.14,fl:[[0,'mantel',9],[1.40,'offen',7],[1.72,'hoch',3],[1.90,'nieder',5],[2.18,'hoch',3],[2.44,'nieder',4],[2.72,'hoch',3],[2.98,'sturz',3],[3.16,'offen',4],[3.62,'ruhe',.9]]},keys:[[0,knie],[1.05,{b:[0,-.50,-.02],r:[38,-4,0],h:[32,4,0]}],[1.34,{b:[0,-.53,-.02],r:[44,0,0],h:[36,0,0]}],
   [1.50,{b:[0,-.40,-.02],bd:[-2,0,0],r:[-8,0,0],h:[-22,0,0],lm:[1],law:[-.32,1.02,.38]}],[1.74,{b:[0,-.44,.0],bd:[8,0,0],r:[10,0,0],h:[-18,0,0],lm:[.9],law:[-.32,1.0,.36],lh:[1],...fuss('l',.03,.22,10),...fuss('r',.05,-.16,30)}],
   [1.98,{b:[0,.34,.0],bd:[-4,0,0],r:[-18,0,0],h:[-18,0,0],lm:[0],...lanze([-.34,.30,.14],[-.2,.95,.2],[.1,-.2,1]),...frei([.52,.02,.02],[.85,-.1,.3],[.0,-.9,.3]),...luft('l',.12,.50,-.10,70),...luft('r',.14,.36,-.28,80)}],
   [2.20,{...lanze([-.30,.34,.22],[-.96,.16,.20],[.2,-.2,1])}],[2.36,{...lanze([-.22,.36,.34],[.0,.10,.99],[.99,0,0])}],[2.52,{...lanze([-.10,.38,.34],[.96,.12,.20],[.2,0,-1])}],[2.66,{...lanze([-.22,.40,.16],[.30,.60,-.74],[-.7,0,-.4])}],[2.74,{b:[0,.46,.0],r:[-14,0,0],h:[-4,0,0]}],
   [2.90,{b:[0,.40,.04],bd:[8,-22,0],r:[-6,-12,0],h:[8,28,0],...lanze([-.30,.20,.0],[.02,.10,.99],[0,-1,.1],.44),lh:[1],...luft('l',.13,.60,.06,40),...luft('r',.15,.46,-.36,76)}],
   [3.14,{b:[0,-.38,.18],bd:[20,-10,0],r:[28,2,0],h:[-30,8,0],...lanze([-.16,-.16,.34],[.05,-.22,.97],[0,-1,0],.40),...fuss('l',.03,.44,6),...fuss('r',.06,-.18,36,.06,42,-36),kl:[.2,0,1],kr:[-.4,0,1]}],[3.40,{b:[0,-.37,.17],r:[29,3,0]}],[4.2,steh]],
   plus:(t,z)=>{const d=t<1.38?Math.min(1,.3+t*.5):0;z.r=[z.r[0]+d*1.4*S(t*47),z.r[1]+d*1.8*S(t*61+1),z.r[2]+d*1.2*S(t*39)];z.h=[z.h[0]+d*2*S(t*53),z.h[1]+d*2*S(t*43),z.h[2]];return z;}}
 };
 // Verwandlung zurück: er sinkt auf das Knie und zieht die Flügel um sich
 c.Wandlung={fein:36,d:2.7,daten:{fl:[[0,'hoch',2],[.35,'mantel',2]]},keys:[[0,{}],[.50,{...knie}],[1.10,{b:[0,-.51,-.02],r:[40,-4,0],h:[34,4,0]}],[2.7,{b:[0,-.51,-.02]}]]};
 for(const n in c){const p=c[n].plus;c[n].plus=(t,z,d)=>stell(p?p(t,z,d)||z:z);}
 return {palm:[1,0,0],grund:{...steh},nachzug:{bd:-.012,r:.004,h:.020,sl:.008,sr:.008},clips:c};
}
