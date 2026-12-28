// Bewegungen der Blutflut (zweites Siegel von Saren, ab V. 0.9.66). Alles eigen: Haltungen für engine/totenweg-bewegung.js.
// Er geht nicht, er gleitet auf seinem Blut. Der Dreizack liegt in der linken Hand und führt sie: la = Griff (zur Brust), lk = Richtung zur Spitze,
// lf = Richtung der Finger, ro = Drehung der Zinken um den Schaft, rh 1 = auch die rechte Hand am Schaft, rs = wie weit vorn, lm 1 = Griff fest im Raum (law).
// daten.schlag = Sekunde des Treffers, ab = ab hier ziehen die Zinken eine Spur.
const S=Math.sin,C=Math.cos,PI=Math.PI,W=2*PI;
const nm=a=>{const l=Math.hypot(...a)||1;return a.map(x=>x/l);};
export const tempo=n=>n==='Jog_Fwd_Loop'?3.8:1.5;
export const KETTEN=/^(umh_|rock_|aermel_|stola|schulter)/;
export function plan(T,rig){
 const V=T.Vector3,Q=T.Quaternion,G=PI/180,P=n=>rig.l(n),eu=new T.Euler(),dreh=(a,f=1)=>new Q().setFromEuler(eu.set(a[0]*G*f,a[1]*G*f,a[2]*G*f,'YXZ')),ein=new Q();
 const roh={r:P('waffe_r').clone().sub(P('hand_r')),l:P('waffe_l').clone().sub(P('hand_l'))},fd={r:P('finger_r').clone().sub(P('hand_r')).normalize(),l:P('finger_l').clone().sub(P('hand_l')).normalize()};
 const ARM=P('lowerarm_l').distanceTo(P('upperarm_l'))+P('hand_l').distanceTo(P('lowerarm_l')),bs=[['spine_01','pelvis'],['spine_02','spine_01'],['spine_03','spine_02']].map(([a,b])=>P(a).clone().sub(P(b)));
 const schulter=(s,z,qb,ob)=>{const m=s==='l'?1:-1,q=z['s'+s],qc=qb.clone().multiply(dreh([0,-m*q[1],m*q[0]]));return P('clavicle_'+s).clone().sub(P('spine_03')).applyQuaternion(qb).add(P('upperarm_'+s).clone().sub(P('clavicle_'+s)).applyQuaternion(qc)).add(ob);};
 // Aus der Lage des Dreizacks werden Lage und Drehung beider Hände; reicht der rechte Arm nicht, gleitet die Faust am Schaft zurück
 function stell(z){
  const r=dreh(z.r,1/3),qb=dreh(z.bd),ob=P('pelvis').clone().add(new V(...z.b));for(const d of bs){ob.add(d.clone().applyQuaternion(qb));qb.multiply(r);}
  const w=Math.min(1,Math.max(0,z.lm[0])),k=new V(...z.lk).normalize(),f=new V(...z.lf);f.addScaledVector(k,-f.dot(k)).normalize();
  const griff=new V(...z.la).applyQuaternion(qb).add(ob).lerp(new V(...z.law),w),rb=qb.clone().slerp(ein,w),ri=rb.clone().invert(),qi=qb.clone().invert();
  const hand=(s,g,ff,kk)=>{const X=new V().crossVectors(kk,ff),R=v=>new V().addScaledVector(X,v.x).addScaledVector(ff,-v.y).addScaledVector(kk,v.z);return {ort:g.clone().sub(R(roh[s])),o:R(fd[s]).applyQuaternion(ri),n:X.clone().multiplyScalar(s==='l'?-1:1).applyQuaternion(ri)};};
  const setz=(s,h,g)=>{const e=(a,b)=>a.map((x,i)=>x+(b[i]-x)*g),oc=h.ort.clone().sub(ob).applyQuaternion(qi).toArray(),l=z['h'+s];
   z['h'+s]=g>=1?oc:e(l,oc);z['h'+s+'w']=h.ort.toArray();z['w'+s]=[w*g];z['o'+s]=e(z['o'+s],h.o.toArray());z['n'+s]=e(z['n'+s],h.n.toArray());z['v'+s]=[z['v'+s][0]+(1-z['v'+s][0])*g];z['g'+s]=[z['g'+s][0]*(1-g)];};
  let hl=hand('l',griff,f,k);const sl=schulter('l',z,qb,ob),d=hl.ort.clone().sub(sl),l=d.length();if(l>ARM*.985){griff.addScaledVector(d,-(l-ARM*.985)/l);hl=hand('l',griff,f,k);}setz('l',hl,1);
  const g=Math.min(1,Math.max(0,z.rh[0]));if(g>.001){const sr=schulter('r',z,qb,ob),fr=new V(...z.rg);fr.addScaledVector(k,-fr.dot(k)).normalize();let s=z.rs[0],h;for(let i=0;i<60;i++){h=hand('r',griff.clone().addScaledVector(k,s),fr,k);if(h.ort.distanceTo(sr)<=ARM*.985)break;s-=.02;}setz('r',h,g);}
  z.x_waffe_l=[0,0,z.ro[0]];return z;
 }
 const dz=(la,lk,lf=[.2,0,1],ro=90)=>({la,lk:nm(lk),lf,ro:[ro]});
 const frei=(h,o,n,g=10,e=[-.45,-.85,-.35])=>({rh:[0],hr:h,or:nm(o),nr:nm(n),vr:[1],gr:[g],er:e}),fest=(s,rg)=>({rh:[1],rs:[s],...(rg?{rg}:{})});
 // Beine gibt es nur als Halt für den Rock: gerade nach unten, in der Eile nach hinten gezogen
 const bein=(z=0,x=.12,y=-1.4)=>({fl:[x,y,z],fr:[-x,y,z-.05]});
 // Ruhe wie auf der Vorlage: Dreizack aufrecht in der Linken, die Rechte offen erhoben, sie hält die Flut
 const steh={b:[0,.0,0],bd:[1,-7,0],r:[-4,3,0],h:[9,5,0],...dz([.40,-.33,.23],[.07,1,.03],[.25,0,1],78),rg:[.2,0,1],rs:[.3],lm:[0],law:[.4,1,.2],...frei([-.43,.03,.20],[-.28,.90,.20],[.15,-.25,.95],16),
  hl:[.4,-.3,.2],ol:[0,0,1],nl:[-1,0,0],vl:[0],gl:[0],el:[.65,-.6,-.45],sl:[2,0],sr:[4,0],...bein()};
 const aus={...steh,b:[0,-.03,.02]};
 const clips={
  Idle_Loop:{d:5.6,rund:true,plus:(t,z)=>{const a=t/5.6*W;z.b=[.012*S(a),.012*S(2*a),.008*S(a+1)];z.bd=[1+.6*S(2*a),-7+2*S(a),.8*S(a+.5)];z.r=[-4-2*S(2*a+.6),3+2*S(a),.8*S(a)];z.h=[9+1.8*S(2*a+.2),5+8*S(a+.5),1.8*S(a)];
   z.la=[.40+.006*S(a),-.33+.010*S(2*a+1),.23];z.lk=nm([.07+.02*S(a+.6),1,.03+.02*S(a)]);const q=S(2*a+.9);z.hr=[-.43+.014*S(a),.03+.035*q,.20+.018*S(a+1.2)];z.or=nm([-.28,.90-.1*q,.20+.12*q]);z.gr=[16+9*S(2*a+1.9)];return z;}},
  // Gleiten: ruhig wie auf Wasser
  Walk_Loop:{d:2.4,rund:true,plus:(t,z)=>{const a=t/2.4*W;z.b=[.018*S(a),.020+.016*S(2*a),.02];z.bd=[7+S(2*a),-5+3*S(a),2*S(a+.4)];z.r=[2,3*S(a+.8),1.2*S(a)];z.h=[1,2-2*S(a),0];
   Object.assign(z,dz([.40,-.33+.012*S(2*a),.20],[.06,1,.10+.03*S(a)],[.25,0,1],78),frei([-.44,-.16+.02*S(2*a+1),.17],[-.35,.35,.85],[.1,-.85,.5],18),bein(-.25));return z;}},
  // Eilen: weit vorgelegt auf der Bugwelle, der Dreizack zeigt nach vorn, die Rechte zieht die Flut hinter sich her
  Jog_Fwd_Loop:{d:1.7,rund:true,plus:(t,z)=>{const a=t/1.7*W;z.b=[.024*S(a),.055+.022*S(2*a+.4),.08];z.bd=[21+1.8*S(2*a+.8),-12+3*S(a),3*S(a)];z.r=[8+1.6*S(2*a+1.4),-4+3*S(a+.6),1.6*S(a)];z.h=[-23-1.4*S(2*a+.9),14-3*S(a),0];
   Object.assign(z,dz([.36,-.27+.014*S(2*a),.17],[-.06,.16+.03*S(a),.98],[.25,-1,0],0),{el:[.8,-.1,-.7]},frei([-.45,-.12+.03*S(a+.7),-.20+.03*S(a)],[-.62,.02,-.62],[-.05,-.9,.4],14,[-.7,.2,-.9]),bein(-1.05));return z;}},
  // --- Schwach 1: der Dreizack zieht flach von links nach rechts und schöpft eine Welle aus dem Boden ---
  Welle1:{fein:48,d:.64,daten:{schlag:.25,ab:.12},keys:[[0,{}],
   [.12,{b:[.03,-.06,-.07],bd:[4,34,2],r:[4,30,4],h:[2,-54,0],...dz([.40,-.10,-.02],[.86,-.10,-.50],[.45,.1,.85],0),el:[.6,.3,-.8],...frei([-.18,-.06,.34],[.35,.5,.8],[.3,-.8,.4],14),...bein(-.1)}],
   [.20,{b:[.01,-.10,.06],bd:[8,8,0],r:[12,8,0],h:[-6,-14,0],...dz([.30,-.20,.36],[.72,-.42,.60],[.6,0,-.7],0)}],
   [.25,{b:[-.01,-.11,.11],bd:[9,-8,-2],r:[15,-10,-2],h:[-10,16,0],...dz([.16,-.17,.44],[.10,-.34,.94],[1,0,-.1],0),...frei([-.40,-.06,.06],[-.6,.2,.6],[-.2,-.7,.6],18)}],
   [.31,{b:[-.03,-.10,.12],bd:[8,-26,-3],r:[13,-26,-3],h:[-8,46,0],...dz([.02,-.08,.42],[-.72,-.02,.70],[.7,.1,.7],0)}],
   [.41,{b:[-.04,-.08,.10],bd:[5,-36,-2],r:[8,-34,-3],h:[-4,62,0],...dz([-.04,.02,.36],[-.94,.22,.10],[.1,.2,1],0)}],[.64,{...aus}]]},
  // --- Schwach 2: zurück von rechts nach links, beide Hände am Schaft, die Welle steigt höher ---
  Welle2:{fein:48,d:.66,daten:{schlag:.26,ab:.13},keys:[[0,{b:[-.04,-.08,.10],bd:[5,-36,-2],r:[8,-34,-3],h:[-4,62,0],...dz([-.04,.02,.36],[-.94,.22,.10],[.1,.2,1],0)}],
   [.13,{b:[-.04,-.10,-.04],bd:[6,-46,-3],r:[10,-40,-4],h:[0,76,0],...dz([-.02,-.14,.32],[-.90,-.18,-.30],[-.3,.2,.9],0),...fest(.34,[-.3,-.2,.9]),er:[-.8,.2,-.5]}],
   [.21,{b:[-.01,-.13,.07],bd:[9,-12,0],r:[14,-8,0],h:[-10,18,0],...dz([.10,-.22,.38],[-.62,-.40,.68],[.68,0,.62],0),rg:[.68,0,.62]}],
   [.26,{b:[.02,-.13,.12],bd:[8,8,2],r:[13,12,2],h:[-10,-18,0],...dz([.20,-.17,.40],[.06,-.24,.97],[1,0,-.05],0),rg:[1,0,-.05]}],
   [.32,{b:[.04,-.10,.12],bd:[5,30,3],r:[8,30,3],h:[-6,-50,0],...dz([.30,-.04,.32],[.76,.10,.64],[.64,.1,-.76],0),rs:[.26],rg:[.6,0,-.7]}],
   [.43,{b:[.05,-.06,.09],bd:[2,40,2],r:[2,36,3],h:[0,-66,0],...dz([.38,.10,.16],[.92,.38,-.05],[-.1,.1,-1],0),rs:[.16],rh:[.6]}],[.66,aus]]},
  // --- Schwach 3: er hebt den Dreizack hoch und rammt ihn nach vorn, eine schmale hohe Welle schießt davon ---
  Stoss:{fein:48,d:.96,daten:{schlag:.42,ab:.32},keys:[[0,{}],
   [.18,{b:[0,-.10,-.10],bd:[-2,22,0],r:[-8,22,3],h:[4,-40,0],...dz([.30,.20,-.02],[-.05,.30,.95],[.3,-1,.2],90),el:[.9,.4,-.4],...fest(.44,[-.3,-1,.2]),er:[-.8,-.2,-.3]}],
   [.31,{b:[.01,.08,-.14],bd:[-8,30,0],r:[-15,26,4],h:[6,-50,0],...dz([.34,.32,-.12],[-.04,.10,.99],[.3,-1,0],90),el:[.9,.5,-.3]}],
   [.42,{b:[0,-.16,.30],bd:[22,-6,0],r:[19,-6,0],h:[-34,10,0],...dz([.12,-.02,.42],[.0,-.13,.99],[.3,-1,-.1],90),el:[.9,.2,-.2],rs:[.24],rg:[-.3,-1,-.1],...bein(-.8)}],
   [.52,{b:[0,-.17,.32],bd:[23,-8,0],r:[20,-8,0]}],[.70,{b:[0,-.10,.20],bd:[14,-6,0],r:[10,-4,0],h:[-18,8,0],...dz([.28,-.16,.34],[.02,.10,.99],[.3,-1,0],90),rh:[.5]}],[.96,aus]]},
  // --- Schwer: die Rechte greift nach vorn, reißt hoch und ballt sich. Die Blutarme tun, was sie tut ---
  Griff:{fein:48,d:1.02,daten:{schlag:.54,hebt:.12},keys:[[0,{}],
   [.14,{b:[0,-.08,.05],bd:[8,18,0],r:[10,16,0],h:[-12,-30,0],...frei([-.22,-.12,.44],[.05,-.35,.94],[0,-.95,-.3],4,[-.8,-.3,-.3])}],
   [.36,{b:[0,.12,-.05],bd:[-8,-8,0],r:[-16,-8,0],h:[-2,14,0],...dz([.45,-.16,.18],[.16,1,.05],[.25,0,1],78),...frei([-.36,.42,.10],[-.10,.98,.05],[.1,-.05,.99],-6,[-.9,.1,-.4])}],
   [.46,{b:[0,.14,-.05],r:[-18,-9,0],...frei([-.36,.45,.08],[-.10,.98,-.05],[.1,.05,.99],-10,[-.9,.1,-.4])}],
   [.545,{b:[0,-.14,.12],bd:[14,8,0],r:[20,10,0],h:[-26,-14,0],...dz([.42,-.30,.20],[.10,1,.12],[.25,0,1],78),...frei([-.10,-.10,.40],[.20,-.10,.97],[.0,-.98,-.1],76,[-.8,-.4,-.3])}],
   [.66,{b:[0,-.17,.12],bd:[15,9,0],r:[23,11,0],...frei([-.10,-.20,.34],[.25,-.2,.94],[.0,-.97,-.2],84,[-.8,-.4,-.3])}],[1.02,{...aus}]]},
  // --- Fähigkeit: Springflut. Er hebt den Dreizack mit beiden Händen und stößt ihn in den Boden ---
  Flut:{fein:48,d:1.40,daten:{schlag:.60,hebt:.10},keys:[[0,{}],
   [.16,{b:[0,-.13,-.02],bd:[6,0,0],r:[14,0,0],h:[-4,0,0],...dz([.22,-.26,.34],[.02,1,.05],[.4,0,.9],90),...fest(.26,[-.4,0,.9])}],
   [.42,{b:[0,.30,-.05],bd:[-8,0,0],r:[-20,0,0],h:[-14,0,0],...dz([.16,.20,.34],[.0,.99,-.05],[.4,0,.9],90),el:[.9,-.1,-.3],er:[-.9,.1,-.3],...bein(-.2)}],
   [.50,{b:[0,.33,-.05],r:[-22,0,0]}],
   [.60,{b:[0,-.24,.10],bd:[12,0,0],r:[24,0,0],h:[-26,0,0],...dz([.12,-.12,.42],[.0,1,.06],[.4,0,.9],90),...bein()}],
   [.72,{b:[0,-.27,.10],r:[27,0,0]}],[.98,{b:[0,-.22,.08],bd:[8,0,0],r:[18,0,0],h:[-20,0,0]}],[1.14,{rh:[0]}],[1.40,steh]]},
  // --- Ausweichen: er stürzt in sein eigenes Blut und steigt weiter vorn wieder heraus ---
  Tauchen:{fein:48,d:.56,keys:[[0,{}],[.08,{b:[0,-.55,.12],bd:[26,0,0],r:[18,0,0],h:[-10,0,0],...dz([.34,-.10,.22],[.05,.96,.25],[.25,0,1],78),...frei([-.30,.20,.28],[-.1,.95,.2],[.1,-.1,1],4),...bein(-.4)}],
   [.15,{b:[0,-1.65,.20]}],[.30,{b:[0,-1.65,.10],bd:[10,0,0],r:[4,0,0]}],[.44,{b:[0,-.10,.0],bd:[-4,0,0],r:[-8,0,0],h:[2,0,0]}],[.56,{...steh,b:[0,.03,0]}]]},
  Heilen:{d:.90,keys:[[0,{}],[.24,{b:[0,-.06,0],bd:[2,6,0],r:[12,6,0],h:[14,-4,0],...frei([-.12,.02,.30],[.45,.62,.55],[.3,.6,-.7],34)}],[.44,{b:[0,.03,-.02],r:[-14,2,0],h:[-26,0,0],...frei([-.10,.15,.24],[.5,.80,.15],[.4,.2,-.9],40)}],[.64,{r:[-15,2,0],h:[-28,0,0]}],[.90,steh]]},
  Treffer:{fein:48,d:.36,keys:[[0,{}],[.07,{b:[.02,-.07,-.14],bd:[-8,14,-5],r:[-12,12,-7],h:[-12,-12,-12],...dz([.42,-.26,.12],[.24,.95,-.20],[.25,0,1],78),...frei([-.34,.02,.32],[.0,.7,.7],[.3,-.4,.8],0)}],[.36,steh]]},
  // --- Tod: der Dreizack hält ihn noch, dann gibt das Blut unter ihm nach ---
  Tod:{d:2.2,keys:[[0,{}],[.20,{b:[0,-.10,-.10],bd:[-6,0,0],r:[-18,0,-6],h:[-22,0,-8],...frei([-.30,.10,.34],[.1,.8,.5],[.2,-.2,.9],-4)}],
   [.70,{b:[0,-.50,.02],bd:[8,8,0],r:[18,6,4],h:[6,0,6],lm:[1],law:[.24,.86,.42],...dz([.3,-.2,.3],[.05,1,.06],[.3,0,1],80),...fest(.16,[-.2,0,1])}],
   [1.15,{b:[0,-.62,.0],r:[34,4,6],h:[30,0,8],law:[.24,.80,.42]}],[1.30,{rh:[1]}],
   [1.70,{b:[-.22,-.84,.10],bd:[30,14,58],r:[26,0,10],h:[16,0,14],law:[.10,.40,.56],lk:nm([-.62,.40,.68]),...frei([-.20,.02,.36],[-.1,.4,.9],[.2,-.7,.6],26)}],
   [1.84,{b:[-.23,-.87,.10],bd:[30,14,66],law:[.10,.17,.58],lk:nm([-.72,.02,.70])}],[2.2,{b:[-.23,-.865,.10],bd:[30,14,65],h:[20,0,18],law:[.10,.14,.58],lk:nm([-.72,.0,.70])}]]},
  // --- Erwachen: das Blut gibt ihn frei, er steigt auf, reißt den Dreizack aus der Lache und stößt ihn nieder ---
  Erwachen:{fein:36,d:4.4,daten:{bruch:1.50,griff:2.10,stoss:3.26},keys:[[0,{b:[0,-.42,0],bd:[6,0,0],r:[34,0,0],h:[30,0,0],lm:[1],law:[.30,-.70,.34],...dz([.3,-.3,.3],[.02,1,.05],[.3,0,1],90),...frei([.10,-.02,.26],[.75,.60,.1],[.1,.1,-1],24,[-.8,-.5,.3]),...bein()}],
   [1.10,{b:[0,-.48,0],r:[42,0,0],h:[34,0,0]}],[1.40,{b:[0,-.52,0],r:[46,0,0],law:[.30,-.70,.34]}],
   [1.62,{b:[0,.10,-.02],bd:[-10,0,0],r:[-26,0,0],h:[-28,0,0],law:[.42,-.30,.26],...frei([-.50,.10,-.02],[-.85,.45,.0],[.05,.0,.99],-10,[-.6,-.2,-.9])}],
   [2.05,{b:[0,.24,-.02],bd:[-8,4,0],r:[-14,8,0],h:[-4,-18,0],law:[.42,-.10,.30],...frei([-.46,.10,.12],[-.4,.9,.2],[.1,-.2,.95],6)}],
   [2.42,{b:[0,.26,0],bd:[-8,10,0],r:[-16,10,0],h:[-16,-24,0],lm:[1],law:[.44,1.55,.22]}],[2.66,{b:[0,.28,-.01],lm:[.5],law:[.42,1.92,.16],...dz([.36,.42,.16],[.02,1,.0],[.3,0,1],90),el:[.9,.0,-.3]}],
   [2.98,{b:[0,.34,-.03],bd:[-8,0,0],r:[-20,0,0],h:[-14,0,0],lm:[0],...dz([.16,.24,.34],[.0,.99,-.05],[.4,0,.9],90),...fest(.26,[-.4,0,.9])}],
   [3.14,{b:[0,.36,-.03],r:[-22,0,0]}],[3.26,{b:[0,-.24,.10],bd:[12,0,0],r:[24,0,0],h:[-26,0,0],...dz([.12,-.12,.42],[.0,1,.06],[.4,0,.9],90)}],[3.50,{b:[0,-.26,.10],r:[27,0,0]}],[3.86,{b:[0,-.12,.05],r:[12,0,0],h:[-10,0,0],rh:[.4]}],[4.4,steh]],
   plus:(t,z)=>{const q=t<1.46?Math.min(1,.15+t*.6):t<2?Math.exp(-(t-1.5)*4):0;z.r=[z.r[0]+q*1.2*S(t*47),z.r[1]+q*1.5*S(t*61+1),z.r[2]+q*1.1*S(t*39)];z.h=[z.h[0]+q*1.5*S(t*53),z.h[1]+q*2*S(t*43),z.h[2]];return z;}},
  // Siegel lösen: er neigt den Kopf, das Blut holt ihn
  Wandlung:{fein:36,d:2.7,keys:[[0,steh],[.55,{b:[0,-.08,0],r:[14,0,0],h:[18,0,0],...frei([.08,-.02,.27],[.75,.60,.1],[.1,.1,-1],24,[-.8,-.5,.3])}],[1.3,{b:[0,-.42,0],r:[30,0,0],h:[28,0,0]}],[2.7,{b:[0,-.5,0]}]]}
 };
 for(const n in clips){const p=clips[n].plus;clips[n].plus=(t,z,d)=>stell(p?p(t,z,d)||z:z);}
 return {palm:[1,0,0],grund:{...steh},nachzug:{bd:-.012,r:.004,h:.020,sl:.008,sr:.008},clips};
}
