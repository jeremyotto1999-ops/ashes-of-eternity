// Bewegungen der Seelenernte (zweites Siegel des Assassinen, ab V. 0.9.67). Alles eigen: Haltungen für engine/totenweg-bewegung.js.
// Langsam und schwer: die Sense zieht den ganzen Leib mit. la = Griff der rechten Faust (zur Brust), lk = Richtung zum Sensenkopf, lf = wohin das Blatt zeigt
// (beides im Raum der Figur), ls = Ort der linken Faust am Schaft (negativ = unterhalb der rechten), rg/lg = Richtung der Finger rechts und links,
// lh 1 = linke Hand am Schaft, lm 1 = Griff fest im Raum (law). daten.schlag = Sekunde des Treffers, ab/bis = solange zieht das Blatt eine Spur.
const S=Math.sin,C=Math.cos,PI=Math.PI,W=2*PI;
export const GANG={Walk_Loop:{l:.31,st:.62,d:1.20},Jog_Fwd_Loop:{l:.50,st:.33,d:.66}};
export const tempo=n=>{const g=GANG[n];return 2*g.l/(g.st*g.d);};
export const KETTEN=/^(umh_|rock_|schulter)/;
export function plan(T,rig){
 const V=T.Vector3,Q=T.Quaternion,G=PI/180,P=n=>rig.l(n),eu=new T.Euler(),dreh=(a,f=1)=>new Q().setFromEuler(eu.set(a[0]*G*f,a[1]*G*f,a[2]*G*f,'YXZ')),ein=new Q();
 const fx=P('foot_l').x-.035,fy=P('foot_l').y,fz=-.02,AUS=14;
 const roh={r:P('waffe_r').clone().sub(P('hand_r')),l:P('waffe_l').clone().sub(P('hand_l'))},fd={r:P('finger_r').clone().sub(P('hand_r')).normalize(),l:P('finger_l').clone().sub(P('hand_l')).normalize()};
 const ARM=P('lowerarm_l').distanceTo(P('upperarm_l'))+P('hand_l').distanceTo(P('lowerarm_l')),bs=[['spine_01','pelvis'],['spine_02','spine_01'],['spine_03','spine_02']].map(([a,b])=>P(a).clone().sub(P(b)));
 const fuss=(s,x,z,g=0,h=0,p=0,t=0)=>{const m=s==='l'?1:-1;return {['f'+s]:[m*(fx+x),fy+h,fz+z],['fd'+s]:[p,m*(g-AUS),0],['t'+s]:[t]};};
 const luft=(s,x,y,z,p=50,k=null)=>{const m=s==='l'?1:-1;return {['f'+s]:[m*x,y,z],['fd'+s]:[p,m*-6,0],['t'+s]:[-6],['k'+s]:k||[m*.25,0,1]};};
 const schulter=(s,z,qb,ob)=>{const m=s==='l'?1:-1,q=z['s'+s],qc=qb.clone().multiply(dreh([0,-m*q[1],m*q[0]]));return P('clavicle_'+s).clone().sub(P('spine_03')).applyQuaternion(qb).add(P('upperarm_'+s).clone().sub(P('clavicle_'+s)).applyQuaternion(qc)).add(ob);};
 // Aus der Lage der Sense werden Lage und Drehung beider Hände; die Sense dreht sich dabei in der rechten Faust, bis das Blatt stimmt
 function stell(z){
  const r=dreh(z.r,1/3),qb=dreh(z.bd),ob=P('pelvis').clone().add(new V(...z.b));for(const d of bs){ob.add(d.clone().applyQuaternion(qb));qb.multiply(r);}
  const w=Math.min(1,Math.max(0,z.lm[0])),k=new V(...z.lk).normalize(),quer=a=>{const f=new V(...a);f.addScaledVector(k,-f.dot(k));return f.lengthSq()<1e-6?f.set(0,1,0).addScaledVector(k,-k.y).normalize():f.normalize();},bl=quer(z.lf),f=quer(z.rg);
  const griff=new V(...z.la).applyQuaternion(qb).add(ob).lerp(new V(...z.law),w),rb=qb.clone().slerp(ein,w),ri=rb.clone().invert(),qi=qb.clone().invert();
  const hand=(s,g,ff,kk)=>{const X=new V().crossVectors(kk,ff),R=v=>new V().addScaledVector(X,v.x).addScaledVector(ff,-v.y).addScaledVector(kk,v.z);return {ort:g.clone().sub(R(roh[s])),o:R(fd[s]).applyQuaternion(ri),n:X.clone().multiplyScalar(s==='l'?-1:1).applyQuaternion(ri)};};
  const setz=(s,h,g)=>{const e=(a,b)=>a.map((x,i)=>x+(b[i]-x)*g),oc=h.ort.clone().sub(ob).applyQuaternion(qi).toArray(),l=z['h'+s];
   z['h'+s]=g>=1?oc:e(l,oc);z['h'+s+'w']=h.ort.toArray();z['w'+s]=[w*g];z['o'+s]=e(z['o'+s],h.o.toArray());z['n'+s]=e(z['n'+s],h.n.toArray());z['v'+s]=[z['v'+s][0]+(1-z['v'+s][0])*g];z['g'+s]=[z['g'+s][0]*(1-g)];};
  let hr=hand('r',griff,f,k);const sr=schulter('r',z,qb,ob),d=hr.ort.clone().sub(sr),l=d.length();if(l>ARM*.985){griff.addScaledVector(d,-(l-ARM*.985)/l);hr=hand('r',griff,f,k);}
  setz('r',hr,1);z.x_waffe_r=[0,0,Math.atan2(new V().crossVectors(k,f).dot(bl),f.dot(bl))/G];
  // linke Hand: gleitet am Schaft auf den Arm zu, wenn er nicht reicht, kommt der rechten Faust aber nie zu nah
  const g=Math.min(1,Math.max(0,z.lh[0]));if(g>.001){const sl=schulter('l',z,qb,ob),fl=quer(z.lg);let b=null,bw=9;for(let i=0;i<34;i++)for(const v of [1,-1]){const s=z.ls[0]+v*i*.02;if(Math.abs(s)<.17||Math.abs(s)>.62)continue;const h=hand('l',griff.clone().addScaledVector(k,s),fl,k),e=Math.max(0,h.ort.distanceTo(sl)-ARM*.985)*6+i*.02;if(e<bw){bw=e;b=h;}}if(b)setz('l',b,g);}
  return z;
 }
 const se=(la,lk,lf,o={})=>({la,lk,lf,...(o.ls!==undefined?{ls:[o.ls]}:{}),...(o.rg?{rg:o.rg}:{}),...(o.lg?{lg:o.lg}:{})});
 const frei=(h,o,n,g=14)=>({lh:[0],hl:h,ol:o,nl:n,vl:[1],gl:[g]});
 // Ruhe wie auf der Vorlage: die Sense schräg vor dem Leib, das Blatt steht als Bogen über der Kapuze
 const steh={b:[-.01,-.060,-.02],bd:[2,-10,0],r:[9,-4,2],h:[7,12,-1],...se([-.27,-.13,.27],[-.46,.86,.20],[.84,.44,.28],{ls:-.46,rg:[.50,.05,.85],lg:[-.55,.0,.85]}),lh:[1],lm:[0],law:[-.25,1.2,.3],hl:[.34,-.40,.16],ol:[.1,-.8,.5],nl:[-.9,-.3,.1],vl:[0],vr:[1],
  el:[.80,-.55,-.25],er:[-.85,-.40,-.35],...fuss('l',.03,.17,8),...fuss('r',.06,-.13,34),kl:[.20,0,1],kr:[-.45,0,1],sl:[0,4],sr:[2,2],gl:[0],gr:[0]};
 const schritt=(n,u,s,hoch,roll)=>{const {l,st}=GANG[n],m=s==='l'?1:-1;let z,h=0,p=0,t=0;
  if(u<st){const w=u/st;z=l-2*l*w;const ab=Math.max(0,(w-.55)/.45);h=.085*ab*ab*roll;p=38*ab*ab*roll-12*Math.max(0,1-w/.16);t=-30*ab*ab*roll;}
  else{const w=(u-st)/(1-st),e=w*w*(3-2*w),x=-l+2*l*(e*.75+w*.25);z=x;h=.085*roll*(1-w)*(1-w)+hoch*S(PI*Math.min(1,w*1.02))**1.2;p=38*roll*(1-w)**1.5+30*S(w*PI)*(1-w)-16*S(PI*w)*w;t=-30*roll*(1-w)**3;}
  return {['f'+s]:[m*(fx-.060),fy+h,.02+z],['fd'+s]:[p,m*(7-AUS),0],['t'+s]:[t]};};
 const aus={...steh,b:[-.01,-.08,.0],...fuss('l',.03,.22,8),...fuss('r',.06,-.12,36)};
 // Ende des ersten Hiebs: Sense weit links, der Leib ist mitgegangen. Von hier holt der zweite aus
 const links={b:[.05,-.17,.11],bd:[6,48,0],r:[13,34,-3],h:[-10,-52,0],...se([.02,-.16,.40],[.93,.10,-.36],[-.36,.0,-.93],{ls:-.34,rg:[-.2,-.95,-.2],lg:[.1,-.95,-.2]}),...fuss('l',.05,.34,0),...fuss('r',.07,-.20,44,.04,34,-28),kr:[-.35,0,1]};
 // Ende des zweiten: weit rechts hinten
 const rechts={b:[-.05,-.16,.05],bd:[4,-54,0],r:[10,-36,3],h:[-8,60,0],...se([-.28,-.16,.24],[-.92,.12,-.38],[.38,.0,-.92],{ls:-.36,rg:[.2,-.95,-.2],lg:[-.2,-.95,.1]}),...fuss('l',.05,.26,4),...fuss('r',.09,-.18,56)};
 const c={
  Idle_Loop:{d:6.0,rund:true,plus:(t,z)=>{const a=t/6*W,b=Math.max(0,S(a-1.2))**4;z.b=[-.01+.014*S(a),-.060-.012*S(2*a),-.02+.006*S(a+1)];z.bd=[2,-10+2*S(a),1.0*S(a)];z.r=[9+2.4*S(2*a+.5)-3*b,-4+2*S(a),2-1.4*S(a)];z.h=[7-2*S(2*a+.2)-9*b,12+7*S(a+.4)-10*b,-1+4*b+2*S(a)];
   z.la=[-.27+.006*S(a),-.13+.012*S(2*a+.9),.27];z.lk=[-.46+.025*S(a+.5),.86,.20+.025*S(2*a+.7)];return z;}},
  // Gehen: die Sense liegt auf der rechten Schulter, das Blatt hängt hinter ihm
  Walk_Loop:{d:GANG.Walk_Loop.d,rund:true,plus:(t,z,d)=>{const u=t/d,a=u*W;Object.assign(z,schritt('Walk_Loop',u,'l',.060,.85),schritt('Walk_Loop',(u+.5)%1,'r',.060,.85));
   z.b=[-.026*S(a+.5),-.045+.016*C(2*a+.6),.0];z.bd=[4,-7*C(a),-3*S(a+.4)];z.r=[8,9*C(a),2.4*S(a)];z.h=[2,-3*C(a),0];
   Object.assign(z,se([-.24,-.13+.010*C(2*a+.8),.27],[-.20,.70,-.66+.02*S(2*a)],[-.55,-.45,-.40],{rg:[.35,.45,.80]}),frei([.33-.03*C(a),-.44+.02*C(2*a),.06-.17*C(a)],[.05,-.92,.35],[-.95,-.1,.1],18));z.er=[-.7,-.8,-.2];z.el=[.7,-.2,-.75];z.kl=[.12,0,1];z.kr=[-.12,0,1];return z;}},
  // Laufen: tief vorgebeugt, die Sense schräg hinter sich her
  Jog_Fwd_Loop:{d:GANG.Jog_Fwd_Loop.d,rund:true,plus:(t,z,d)=>{const u=t/d,a=u*W;Object.assign(z,schritt('Jog_Fwd_Loop',u,'l',.27,1.2),schritt('Jog_Fwd_Loop',(u+.5)%1,'r',.27,1.2));
   z.b=[-.014*S(a+.6),-.050+.044*C(2*a-2.1),.06];z.bd=[17+1.6*S(2*a),-14-8*C(a-.3),-4*S(a)];z.r=[13,-6+10*C(a-.3),3*S(a)];z.h=[-22-1.6*S(2*a),16-3*C(a-.3),0];
   Object.assign(z,se([-.24,-.24+.018*C(2*a),.24+.02*C(a)],[-.70,.34+.04*C(2*a+.5),-.62],[-.25,.62,.62],{ls:-.44,rg:[.4,-.6,.6],lg:[-.3,-.75,.5]}));z.lh=[1];z.kl=[.10,0,1];z.kr=[-.10,0,1];return z;}},
  // --- Schwach 1: die Mahd. Aus der Hüfte flach von rechts nach links, alles dreht mit ---
  Mahd1:{fein:48,d:.78,daten:{schlag:.33,ab:.20,bis:.50},keys:[[0,{}],
   [.17,{...rechts,b:[-.05,-.15,-.05],bd:[3,-58,0],r:[8,-40,4],h:[-6,74,0],...se([-.29,-.08,.18],[-.88,.20,-.42],[-.42,.05,.90],{ls:-.38,rg:[.2,-.9,.2],lg:[-.2,-.95,.1]})}],
   [.25,{b:[.0,-.20,.04],bd:[7,-26,0],r:[14,-14,2],h:[-16,30,0],...se([-.22,-.17,.36],[-.74,-.06,.66],[.66,0,.74],{ls:-.36,rg:[.3,-.9,.2],lg:[.0,-1,.1]}),...fuss('l',.05,.30,0)}],
   [.33,{b:[.04,-.23,.15],bd:[9,8,0],r:[18,12,0],h:[-20,-14,0],...se([-.08,-.20,.46],[-.02,-.16,.99],[.99,0,.02],{ls:-.36,rg:[.2,-1,-.1],lg:[.2,-1,-.1]}),...fuss('l',.05,.44,-4),...fuss('r',.06,-.22,40,.05,38,-32),kr:[-.35,0,1]}],
   [.41,{b:[.06,-.22,.15],bd:[8,34,0],r:[16,28,-2],h:[-16,-44,0],...se([.02,-.17,.44],[.78,-.06,.62],[.62,0,-.78],{ls:-.34,rg:[.0,-1,-.1],lg:[.2,-1,-.1]})}],
   [.52,{...links,b:[.06,-.19,.13]}],[.78,links]]},
  // --- Schwach 2: das Blatt kippt über den Kopf des Stiels, dann derselbe Weg zurück, höher ---
  Mahd2:{fein:48,d:.80,daten:{schlag:.35,ab:.22,bis:.52},keys:[[0,links],
   [.09,{b:[.05,-.12,.04],bd:[4,54,0],r:[8,38,-3],h:[-4,-66,0],...se([.02,-.06,.36],[.90,.30,-.30],[-.2,1,.1],{ls:-.34,rg:[-.2,-.95,-.1],lg:[.1,-.95,-.1]})}],
   [.18,{b:[.05,-.15,-.01],bd:[4,56,0],r:[9,40,-4],h:[-4,-70,0],...se([.02,-.05,.36],[.93,.14,-.34],[.34,.1,.93],{ls:-.34,rg:[-.2,-.95,-.1],lg:[.1,-.95,-.1]}),...fuss('l',.06,.22,10)}],
   [.27,{b:[.02,-.20,.07],bd:[8,26,0],r:[14,20,0],h:[-16,-34,0],...se([.0,-.14,.44],[.76,-.02,.65],[-.65,0,.76],{ls:-.34,rg:[0,-1,0],lg:[.2,-1,0]}),...fuss('r',.08,.10,20,.06,10)}],
   [.35,{b:[-.03,-.22,.17],bd:[9,-8,0],r:[17,-8,0],h:[-19,14,0],...se([-.14,-.15,.45],[.02,-.10,.99],[-.99,0,.02],{ls:-.36,rg:[.2,-1,0],lg:[.0,-1,0]}),...fuss('l',.05,.02,20,.04,30,-24),...fuss('r',.06,.42,10),kl:[.35,0,1]}],
   [.44,{b:[-.05,-.20,.16],bd:[7,-36,0],r:[14,-26,2],h:[-14,44,0],...se([-.26,-.12,.36],[-.80,.02,.58],[-.58,0,-.80],{ls:-.36,rg:[.2,-1,0],lg:[-.2,-1,0]})}],
   [.55,{...rechts,b:[-.05,-.17,.14],lf:[.42,.0,-.90],...fuss('l',.05,-.02,24,.03,26,-22),...fuss('r',.07,.38,14),kl:[.35,0,1]}],[.80,{...rechts,b:[-.05,-.15,.10],...fuss('l',.05,.0,24),...fuss('r',.07,.34,14)}]]},
  // --- Schwach 3: der Schnitt. Weit über den Kopf, dann schräg herab, das Blatt fährt in den Boden ---
  Schnitt:{fein:48,d:1.12,daten:{schlag:.52,ab:.36,bis:.62},keys:[[0,{...rechts,...fuss('l',.05,.0,24),...fuss('r',.07,.34,14)}],
   [.16,{b:[-.02,-.06,.02],bd:[-2,-30,0],r:[-4,-20,3],h:[-6,34,0],...se([-.28,.08,.26],[-.66,.70,-.30],[-.1,.35,.94],{ls:-.38,rg:[.4,-.5,.7],lg:[-.3,-.5,.8]}),...fuss('l',.04,.10,14)}],
   [.34,{b:[.0,.05,.0],bd:[-9,-14,0],r:[-20,-8,0],h:[6,16,0],...se([-.14,.42,.16],[-.06,.86,-.52],[.08,.52,.86],{ls:-.38,rg:[.2,.55,.8],lg:[-.2,.55,.8]}),er:[-.9,.1,.1],el:[.9,.0,.0],...fuss('l',.04,.24,8,.10,-10),...fuss('r',.06,-.06,30,.05,40,-30)}],
   [.44,{b:[.01,-.10,.16],bd:[8,-4,0],r:[8,0,0],h:[-12,4,0],...se([-.10,.20,.44],[-.02,.62,.78],[.05,-.78,.62],{ls:-.38,rg:[.1,-.8,.6],lg:[-.1,-.8,.6]}),er:[-.9,-.2,-.2],el:[.9,-.2,-.2],...fuss('l',.05,.42,4,.03,-6)}],
   [.52,{b:[.02,-.32,.27],bd:[20,4,0],r:[28,6,0],h:[-32,-4,0],...se([-.06,-.14,.46],[.04,.12,.99],[.12,-.99,.12],{ls:-.38,rg:[.1,-1,.1],lg:[-.1,-1,.1]}),...fuss('l',.05,.50,4),...fuss('r',.06,-.20,34,.06,44,-36),kl:[.2,0,1],kr:[-.35,0,1]}],
   [.60,{b:[.02,-.35,.28],r:[31,7,0],lk:[.05,.04,.99]}],[.80,{b:[.02,-.33,.26],r:[29,6,0]}],[1.12,aus]]},
  // --- Schwer: Seelenzug. Das Blatt schlägt weit vorn ein, dann reißt er es mit dem ganzen Leib zurück ---
  Zug:{fein:48,d:1.22,daten:{schlag:.42,zug:.62,ab:.28,bis:.80},keys:[[0,{}],
   [.18,{b:[-.03,-.10,-.12],bd:[-4,-44,0],r:[-6,-26,3],h:[0,60,0],...se([-.30,.18,.02],[-.52,.80,-.30],[-.2,.3,.93],{ls:-.44,rg:[.3,.2,.9],lg:[-.2,.1,1]}),...fuss('l',.04,.20,6,.05,-10)}],
   [.30,{b:[.0,-.06,.10],bd:[4,-24,0],r:[0,-10,0],h:[-8,26,0],...se([-.18,.30,.32],[-.10,.84,.53],[.05,-.53,.84],{ls:-.44,rg:[.1,-.4,.9],lg:[-.1,-.4,.9]}),er:[-.9,.0,-.1],...fuss('l',.04,.50,4,.10,-12)}],
   [.42,{b:[.03,-.30,.36],bd:[24,10,0],r:[24,12,0],h:[-36,-14,0],...se([-.05,.02,.52],[.0,.10,1],[.0,-1,.10],{ls:-.50,rg:[.1,-1,.1],lg:[-.1,-1,.1]}),er:[-.9,-.1,-.2],...fuss('l',.04,.66,2),...fuss('r',.05,-.22,30,.08,52,-40),kl:[.14,0,1],kr:[-.3,0,1]}],
   [.54,{b:[.02,-.32,.34],r:[26,12,0]}],
   [.66,{b:[-.03,-.30,-.02],bd:[2,-30,0],r:[2,-18,4],h:[-14,40,0],...se([-.24,-.18,.22],[-.14,.02,.99],[.05,-1,.02],{ls:-.42,rg:[.2,-1,.1],lg:[-.2,-1,.1]}),...fuss('r',.08,-.26,46),kr:[-.5,0,1]}],
   [.78,{b:[-.05,-.28,-.10],bd:[-4,-44,0],r:[-4,-26,5],h:[-8,58,0],...se([-.32,-.10,.06],[-.26,.16,.95],[.0,-1,.16],{ls:-.40})}],
   [.94,{b:[-.04,-.20,-.06],...se([-.30,-.06,.16],[-.44,.56,.60],[.55,-.55,.60],{ls:-.44,rg:[.4,-.5,.7],lg:[-.4,-.3,.8]})}],[1.22,aus]]},
  // --- Fähigkeit: Vernichtung. Er hebt die Sense, die Schattenklinge wächst, dann mäht er alles vor sich nieder ---
  Vernichtung:{fein:40,d:1.95,daten:{hebt:.18,schlag:1.02,ab:.86,bis:1.24},keys:[[0,{}],
   [.20,{b:[0,-.24,.0],bd:[8,-14,0],r:[24,-8,0],h:[6,14,0],...se([-.24,-.30,.26],[-.64,.62,.36],[.70,.60,.30],{ls:-.44})}],
   [.50,{b:[0,.03,-.04],bd:[-8,-22,0],r:[-20,-12,0],h:[-18,20,0],...se([-.20,.46,.16],[-.20,.96,-.10],[.9,.2,.3],{ls:-.42,rg:[.5,.1,.8],lg:[-.4,.1,.9]}),er:[-.9,.0,-.1],el:[.9,-.1,.0],...fuss('l',.04,.16,10),...fuss('r',.07,-.13,38)}],
   [.74,{b:[-.03,-.02,-.07],bd:[-6,-52,0],r:[-14,-30,4],h:[-8,66,0],...se([-.26,.30,.08],[-.66,.62,-.40],[-.2,.3,.93],{ls:-.40,rg:[.3,-.2,.9],lg:[-.2,-.3,.9]}),...fuss('l',.05,.20,8,.03,-6)}],
   [.84,{b:[-.04,-.10,-.06],bd:[0,-60,0],r:[2,-38,4],h:[-6,78,0],...se([-.30,.04,.14],[-.92,.20,-.32],[-.32,.05,.95],{ls:-.38,rg:[.2,-.9,.2],lg:[-.2,-.95,.1]})}],
   [.94,{b:[.0,-.24,.08],bd:[9,-24,0],r:[16,-14,0],h:[-18,28,0],...se([-.20,-.15,.40],[-.70,-.02,.70],[.70,0,.70],{ls:-.36,rg:[.3,-.9,.2],lg:[.0,-1,.1]}),...fuss('l',.06,.46,-2)}],
   [1.02,{b:[.05,-.31,.20],bd:[12,12,0],r:[22,16,0],h:[-26,-18,0],...se([-.06,-.18,.47],[.02,-.08,.99],[.99,0,-.02],{ls:-.36,rg:[.2,-1,-.1],lg:[.2,-1,-.1]}),...fuss('l',.06,.56,-6),...fuss('r',.07,-.24,42,.07,46,-36),kl:[.25,0,1],kr:[-.35,0,1]}],
   [1.12,{b:[.08,-.30,.19],bd:[10,42,0],r:[18,34,-3],h:[-18,-54,0],...se([.02,-.14,.44],[.86,.0,.50],[.50,0,-.86],{ls:-.34,rg:[.0,-1,-.1],lg:[.2,-1,-.1]})}],
   [1.24,{...links,b:[.08,-.27,.16],bd:[7,60,0],r:[13,42,-4],h:[-10,-72,0],...se([.02,-.10,.42],[.80,.14,-.58],[-.58,0,-.80],{ls:-.34,rg:[-.2,-.95,-.2],lg:[.1,-.95,-.2]}),...fuss('l',.06,.54,-6)}],
   [1.52,{b:[.07,-.25,.14]}],[1.70,{b:[.03,-.16,.07],bd:[4,20,0],r:[10,14,0],h:[-4,-20,0],...se([-.12,-.12,.40],[.25,.90,.25],[.3,-.3,.8],{ls:-.40,rg:[.3,-.3,.9],lg:[-.2,-.3,.9]})}],[1.95,aus]]},
  // --- Ausweichen: er fällt in den eigenen Schatten, der Umhang weht nach, und steht weiter vorn wieder auf ---
  Schatten:{fein:48,d:.58,daten:{land:.36},keys:[[0,{}],[.06,{b:[0,-.34,.10],bd:[34,-10,0],r:[22,0,0],h:[-20,8,0],...se([-.30,-.20,.18],[-.60,.10,-.79],[-.2,.95,.1],{ls:-.42,rg:[.3,-.8,.4],lg:[-.2,-.9,.4]}),...fuss('l',.05,.24,6),...fuss('r',.06,-.22,30,.06,46,-36)}],
   [.18,{b:[0,-.52,.24],bd:[58,-6,0],r:[14,0,0],h:[-46,6,0],...se([-.30,-.14,.16],[-.52,.18,-.84],[-.2,.95,.2],{}),...luft('l',.14,.24,-.30,60),...luft('r',.16,.22,-.56,80)}],
   [.32,{b:[0,-.44,.20],bd:[40,-10,0],r:[18,-4,0],h:[-40,12,0],...luft('l',.14,.20,.10,16),...luft('r',.15,.24,-.50,74)}],
   [.42,{b:[0,-.32,.12],bd:[22,-20,0],r:[18,-10,0],h:[-28,26,0],...se([-.30,-.16,.20],[-.78,.20,-.50],[-.4,.6,.6],{ls:-.42}),...fuss('l',.05,.34,6),...fuss('r',.08,-.20,40)}],[.58,{...aus,b:[-.01,-.14,.02]}]]},
  // --- Nachlese: aus dem Schatten heraus ein voller Kreis um sich selbst ---
  Kreis:{fein:60,d:.92,daten:{schlag:.34,ab:.14,bis:.60},plus:(t,z)=>{const e=Math.min(1,Math.max(0,(t-.12)/.46)),q=e*e*(3-2*e),w=-70+q*430,a=w*G,ab=Math.max(0,Math.min(1,(t-.62)/.26)),k=ab*ab*(3-2*ab),mi=(x,y)=>x.map((v,i)=>v+(y[i]-v)*k),dr=(v,f)=>[v[0]*C(f)+v[2]*S(f),v[1],-v[0]*S(f)+v[2]*C(f)];
    const r=dr([-.15,-.03,1],a),f=dr([1,0,.15],a),an=Math.min(1,t/.12);const zu={b:[0,-.30,.06],bd:[10,w-12,0],r:[14,10,0],h:[-14,6,0],la:[-.08,-.18,.45],lk:r,lf:f,rg:[.1,-1,0],lg:[.1,-1,0],ls:[-.36],fl:[...dr([fx+.05,fy+.03*S(PI*e),.18],a*.999)],fr:[...dr([-fx-.05,fy+.03*S(PI*e),-.16],a*.999)],fdl:[0,w+10,0],fdr:[0,w-20,0],tl:[0],tr:[0]};
    // die letzte Umdrehung zählt nicht mehr: gleiche Lage, kleinere Zahlen
    if(k>0){zu.bd=[10,zu.bd[1]-360,0];zu.fdl=[0,w-350,0];zu.fdr=[0,w-380,0];}
    for(const n in zu){const vor=n==='bd'||n==='fdl'||n==='fdr'?z[n].map((x,i)=>x+(zu[n][i]-x)*an):z[n].map((x,i)=>x+(zu[n][i]-x)*an);z[n]=k>0?mi(zu[n],aus[n]||steh[n]||zu[n]):vor;}return z;}},
  Heilen:{d:.90,keys:[[0,{}],[.22,{b:[0,-.09,.0],bd:[4,-10,0],r:[14,4,0],h:[14,4,0],...frei([.10,.02,.29],[.82,.28,.48],[.0,-.92,-.38],16),el:[1,-.1,-.2]}],[.42,{r:[-8,2,0],h:[-24,4,0],hl:[.08,.13,.25],ol:[.80,.42,.42],nl:[.0,-.88,-.46]}],[.64,{r:[-9,2,0],h:[-25,4,0]}],[.90,steh]]},
  Treffer:{fein:48,d:.38,keys:[[0,{}],[.07,{b:[-.02,-.12,-.13],bd:[-7,-24,5],r:[-10,-12,8],h:[-16,24,12],...se([-.29,-.06,.24],[-.58,.80,.05],[.75,.55,.2],{ls:-.46})}],[.38,steh]]},
  // --- Tod: er sinkt an der Sense herab, sie hält ihn noch einen Atemzug, dann kippt er in seinen Umhang ---
  Tod:{d:2.2,keys:[[0,{}],[.18,{b:[0,-.10,-.10],bd:[-7,-10,0],r:[-16,0,5],h:[-20,6,8],...se([-.26,.0,.30],[-.10,.98,.10],[.9,.1,.3],{ls:-.40})}],
   [.62,{b:[0,-.50,-.02],bd:[6,-6,0],r:[26,0,-4],h:[20,0,-6],lm:[1],law:[-.16,1.18,.42],lk:[.0,1,.04],lf:[.9,0,.4],...fuss('l',.02,.26,8),fr:[-fx-.02,.12,-.42],fdr:[86,-12,0],kr:[-.2,-.3,1],kl:[.15,0,1]}],
   [1.12,{b:[0,-.53,-.02],r:[42,0,-6],h:[34,0,-8],law:[-.16,1.16,.42]}],[1.24,{lh:[1],lm:[1]}],
   [1.62,{b:[.30,-.82,.06],bd:[20,-10,-66],r:[26,0,-12],h:[16,0,-16],law:[-.02,.42,.60],lk:[-.62,.46,.62],lf:[.35,-.3,.9],...frei([.26,.02,.34],[.4,.5,.76],[.2,-.7,.6],20),fl:[.12,.12,-.30],fdl:[60,-8,-50],fr:[-.10,.20,-.42],fdr:[70,-8,-60]}],
   [1.76,{b:[.31,-.86,.06],bd:[20,-10,-74],law:[-.04,.16,.62],lk:[-.74,.10,.66],lf:[.66,-.05,.74]}],[2.2,{b:[.31,-.855,.06],bd:[20,-10,-73],h:[20,0,-20],law:[-.04,.12,.62],lk:[-.74,.06,.66],lf:[.66,.0,.74]}]]},
  // --- Erwachen: er steigt aus dem Schatten am Boden, die Sense wächst ihm aus der Faust, ein Kreis, dann steht er ---
  Erwachen:{fein:36,d:4.6,daten:{steigt:1.36,wurzel:2.02,kreis:[2.74,3.30],stoss:3.62},keys:[[0,{b:[0,-1.9,.0],bd:[10,0,0],r:[34,0,0],h:[24,0,0],lm:[0],...se([-.20,-.40,.10],[-.1,.99,.05],[.9,.1,.3],{rg:[.2,-.6,.7]}),...frei([.24,-.44,.12],[-.1,-.95,.2],[-.9,-.1,.2],26),fl:[fx,fy-1.9,0],fr:[-fx,fy-1.9,-.02]}],
   [1.36,{b:[0,-1.9,0],r:[34,0,0],h:[24,0,0],fl:[fx,fy-1.9,0],fr:[-fx,fy-1.9,-.02]}],
   [1.92,{b:[0,-.34,0],bd:[8,0,0],r:[30,0,0],h:[24,0,0],fl:[fx+.02,fy-.30,.06],fr:[-fx-.03,fy-.30,-.05]}],
   [2.06,{b:[0,-.08,0],bd:[4,0,0],r:[22,0,0],h:[20,0,0],...fuss('l',.02,.10,8),...fuss('r',.04,-.08,26),...se([-.20,-.40,.10],[-.1,.99,.05],[.9,.1,.3])}],
   [2.30,{b:[0,-.05,-.01],bd:[0,-16,0],r:[2,-10,0],h:[-4,0,0],...se([-.52,-.02,.14],[-.16,.98,.10],[.9,.1,.35],{rg:[-.5,.2,.8]}),er:[-.6,-.8,-.2]}],
   [2.62,{b:[0,-.04,-.02],bd:[-2,-22,0],r:[-8,-12,0],h:[-14,8,0],...se([-.52,.08,.14],[-.16,.98,.05],[.9,.1,.35])}],
   [2.80,{b:[-.02,-.12,.0],bd:[2,-46,0],r:[4,-28,2],h:[-6,56,0],...se([-.30,.02,.20],[-.84,.40,-.36],[-.36,.10,.92],{ls:-.36,rg:[.2,-.7,.5],lg:[-.2,-.9,.3]}),lh:[1]}],
   [2.98,{b:[.03,-.20,.12],bd:[8,8,0],r:[14,10,0],h:[-14,-10,0],...se([-.08,-.10,.46],[.0,.02,1],[1,0,0],{ls:-.36,rg:[.2,-1,0],lg:[.2,-1,0]}),...fuss('l',.05,.36,0)}],
   [3.16,{b:[.05,-.16,.10],bd:[4,46,0],r:[8,32,-3],h:[-8,-54,0],...se([.02,.0,.40],[.92,.26,-.28],[-.28,.1,-.92],{ls:-.34})}],
   [3.36,{b:[0,-.02,.0],bd:[-4,4,0],r:[-10,0,0],h:[-6,2,0],...se([-.22,.24,.30],[-.10,.99,.0],[.5,.05,-.8],{ls:-.40,rg:[.4,0,.9],lg:[-.4,0,.9]}),...fuss('l',.03,.18,8)}],
   [3.62,{b:[0,-.20,.02],bd:[6,-8,0],r:[16,-4,0],h:[2,8,0],...se([-.24,-.20,.32],[-.12,.98,.10],[.90,.1,.30],{ls:-.42})}],[3.90,{b:[0,-.19,.02],r:[17,-4,0]}],[4.6,steh]],
   plus:(t,z)=>{const q=t>1.36&&t<2.1?Math.min(1,(t-1.36)*5)*Math.min(1,(2.1-t)*4):0;z.h=[z.h[0]+q*2.4*S(t*31),z.h[1]+q*3*S(t*23),z.h[2]+q*2*S(t*27)];return z;}},
  // Siegel lösen: er neigt sich, der Schatten nimmt ihn zurück
  Wandlung:{fein:36,d:2.7,keys:[[0,steh],[.45,{b:[0,-.16,0],r:[20,0,0],h:[22,0,0]}],[1.25,{b:[0,-1.2,0],bd:[8,0,0],r:[34,0,0],h:[24,0,0],fl:[fx,fy-1.0,0],fr:[-fx,fy-1.0,-.02]}],[1.6,{b:[0,-1.9,0],fl:[fx,fy-1.9,0],fr:[-fx,fy-1.9,-.02]}],[2.7,{b:[0,-1.9,0]}]]}
 };
 for(const n in c){const p=c[n].plus;c[n].plus=(t,z,d)=>stell(p?p(t,z,d)||z:z);}
 return {palm:[1,0,0],grund:{...steh},nachzug:{bd:-.014,r:.004,h:.024,sl:.008,sr:.008},clips:c};
}
