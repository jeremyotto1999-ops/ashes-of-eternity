// Bewegungen der Gegner im Roten Wald (Entwurf). PLAN: Haltungen auf dem Spielskelett (siehe totenweg-bewegung.js).
// TIER: Spinnen und Hirsch bringen eigene Bewegungen mit (Quaternius, CC0). Sie werden hier neu getaktet, damit man
// jeden Angriff kommen sieht, und um eigene Haltungen ergänzt. daten.schlag = Sekunde, in der der Angriff trifft.
const S=Math.sin,C=Math.cos,PI=Math.PI,W=2*PI,{max,min,abs,exp}=Math;
const nm=a=>{const l=Math.hypot(...a);return a.map(x=>x/l);},kr=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];

export const PLAN={
 // Der Rote Jägermeister: aufrecht, langsam, sicher. Die Klinge schleift hinter ihm, bis er ausholt.
 jaegermeister(T,rig){
  const fx=rig.l('foot_l').x-.05,fy=rig.l('foot_l').y,fz=-.02;
  // H = Richtung der Klinge, zwei = linke Hand greift dahinter mit
  const k=(hr,H,n=[1,0,0],zwei=false)=>{H=nm(H);const d=H[0]*n[0]+H[1]*n[1]+H[2]*n[2];n=nm(n.map((x,i)=>x-H[i]*d));const o={hr,or:kr(n,H),nr:n,vr:[1]};if(zwei)Object.assign(o,{hl:hr.map((x,i)=>x-H[i]*.12+(i===0?.04:0)),ol:kr(n.map(x=>-x),H),nl:n.map(x=>-x),vl:[1]});return o;};
  const L=(x=.36,y=-.40,z=.10,v=.2)=>({hl:[x,y,z],vl:[v],ol:[0,-1,.2],nl:[-1,0,0]});
  const steh={b:[0,-.045,0],bd:[2,14,0],r:[5,10,0],h:[4,-22,0],...k([-.44,-.34,.16],[-.20,-.80,.55]),...L(),el:[1,0,-.6],er:[-1,0,-.6],fl:[fx+.02,fy,fz+.17],fr:[-fx-.03,fy,fz-.13],fdl:[0,8,0],fdr:[0,-28,0],kl:[.2,0,1],kr:[-.35,0,1]};
  const gestuetzt={b:[0,-.02,0],bd:[0,0,0],r:[4,0,0],h:[24,0,0],...k([-.03,-.30,.37],[0,-1,.02],[1,0,0]),hl:[.05,-.25,.36],vl:[1],ol:[-.7,-.4,.6],nl:[-.3,-.9,-.2],el:[1,-.1,-.2],er:[-1,-.1,-.2],fl:[fx,fy,fz+.03],fr:[-fx,fy,fz],fdl:[0,16,0],fdr:[0,-16,0]};
  const knie={b:[0,-.50,-.02],bd:[4,0,0],r:[14,0,0],h:[30,0,0],...k([-.05,-.12,.42],[0,-1,.04]),hl:[.05,-.07,.41],vl:[1],ol:[-.7,-.4,.6],nl:[-.3,-.9,-.2],fl:[fx+.03,fy,fz+.30],fr:[-fx+.02,.14,fz-.40],fdr:[88,0,0],fdl:[0,8,0],kr:[-.12,-.2,1],kl:[.25,0,1]};
  return {grund:{...steh},palm:[.999,-.046,.024],
   anhang:[{n:'umhang_1',l:.44,d:[0,-1,-.12],steif:.55,kraft:62,brems:5},{n:'umhang_2',l:.52,d:[0,-.87,-.48],steif:.62,kraft:46,brems:4},{n:'umhang_3',l:.46,d:[0,-.88,-.46],steif:.55,kraft:36,brems:3.2},
    {n:'saum_v',l:.55,steif:.5,bein:1,anteil:.7,kraft:80,brems:6},{n:'saum_h',l:.6,d:[0,-.95,-.28],steif:.6,bein:-1,anteil:.55,kraft:60,brems:5},{n:'saum_l',l:.6,d:[.22,-.97,.06],steif:.7,kraft:60,brems:5},{n:'saum_r',l:.6,d:[-.22,-.97,.06],steif:.7,kraft:60,brems:5}],
   clips:{
    Lauer:{d:5,rund:true,plus:(t,z)=>{Object.assign(z,gestuetzt);const a=t/5*W;z.r=[4+1.1*S(a),0,0];z.h=[24-1.2*S(a+.6),0,0];return z;}},
    // Hebt den Kopf, zieht die Klinge aus dem Boden, tritt vor
    Auftritt:{d:4.2,keys:[[0,gestuetzt],[1.0,{h:[24,0,0]}],[1.7,{h:[-8,0,0],r:[0,0,0]}],[2.4,{h:[-6,0,0]}],[2.95,{b:[0,-.03,-.02],r:[2,-14,0],h:[-2,14,0],...k([-.42,-.10,.26],[-.35,.35,.87]),...L()}],[3.35,{r:[4,-26,0],h:[0,22,0],...k([-.52,-.20,.02],[-.75,-.35,-.40],[.4,-.2,.9])}],[4.2,steh]]},
    Idle:{d:3.6,rund:true,plus:(t,z)=>{const a=t/3.6*W;z.b=[.012*S(a),-.05-.010*S(2*a),0];z.r=[5+1.6*S(2*a+.4),10+1.5*S(a),-1*S(a)];z.h=[4-1.2*S(2*a),-22+1.5*S(a),0];return z;}},
    // Langer, ruhiger Schritt, die Klinge schleift hinterher
    Walk:{d:1.36,rund:true,plus:(t,z)=>{const u=t/1.36,a=u*W,l=.31,fuss=(v,m,s)=>{const vor=v<.40,w=vor?v/.40:(v-.40)/.60,e=vor?.5-.5*C(w*PI):0;z['f'+s]=[m*fx,fy+(vor?.10*S(w*PI):0),fz+(vor?-l+2*l*e:l-2*l*w)];z['fd'+s]=[vor?22*(1-w)-15*S(w*PI):6*w,m*8,0];};fuss(u,1,'l');fuss((u+.5)%1,-1,'r');
     z.b=[-.025*S(a+.35),-.065+.018*S(2*a),.02];z.bd=[6,4-7*S(a+.2),-3*S(a)];z.r=[8,2+6*S(a+.2),2*S(a)];z.h=[0,-4,0];Object.assign(z,k([-.46,-.36,-.08+.03*S(a)],[-.22,-.52,-.82],[.95,-.1,-.2]),L(.36,-.38,.10-.13*S(a),.1));return z;}},
    // Weiter Hieb von rechts nach links
    Attack:{d:2.05,daten:{schlag:1.02},keys:[[0,{}],[.42,{b:[-.03,-.09,-.05],bd:[2,-16,0],r:[4,-34,0],h:[0,34,0],...k([-.50,.0,-.06],[-.70,.50,-.52],[.45,.1,.9]),...L(.30,-.18,.32,.3)}],[.82,{b:[-.05,-.12,-.08],bd:[4,-24,0],r:[6,-48,0],h:[0,48,0],...k([-.52,.04,-.14],[-.62,.42,-.66],[.5,.1,.85])}],
      [1.02,{b:[.03,-.17,.12],bd:[10,10,0],r:[16,16,0],h:[-6,-8,0],...k([-.10,-.18,.52],[.12,-.10,1],[0,1,0]),...L(.46,-.20,-.10,.2),fl:[fx+.04,fy,fz+.34]}],[1.16,{b:[.06,-.17,.12],bd:[10,28,0],r:[16,44,0],h:[-2,-38,0],...k([.20,-.18,.36],[.90,-.05,.40],[0,1,0])}],[1.50,{r:[14,40,0]}],[2.05,steh]]},
    // Zwei Hiebe: runter von rechts, sofort zurück
    Doppel:{d:2.75,daten:{schlag:.98,schlag2:1.62},keys:[[0,{}],[.40,{r:[0,-30,0],h:[0,28,0],...k([-.40,.34,.02],[-.45,.80,-.40],[.7,.1,.6]),...L(.30,-.16,.32,.3)}],[.80,{b:[-.03,-.06,-.06],r:[-6,-40,0],h:[0,40,0],...k([-.38,.42,-.04],[-.35,.80,-.52],[.7,.1,.6])}],
      [.98,{b:[.02,-.18,.12],bd:[14,8,0],r:[24,12,0],h:[-12,-6,0],...k([-.06,-.24,.50],[.18,-.34,.92],[.6,.6,0]),fl:[fx+.03,fy,fz+.32]}],[1.12,{r:[26,34,0],h:[-10,-28,0],...k([.18,-.30,.38],[.80,-.42,.36],[.3,.9,0])}],[1.42,{b:[.03,-.15,.10],r:[14,46,0],h:[-2,-42,0],...k([.26,-.12,.26],[.90,.05,-.30],[.2,.9,.2])}],
      [1.62,{b:[-.02,-.17,.16],bd:[10,-6,0],r:[16,-8,0],h:[-6,6,0],...k([-.08,-.10,.54],[-.10,-.04,1],[0,-1,0]),fr:[-fx-.02,fy,fz+.20],fl:[fx+.03,fy,fz-.10]}],[1.78,{r:[14,-38,0],h:[-2,32,0],...k([-.46,-.06,.26],[-.92,.05,.32],[0,-1,0])}],[2.10,{r:[12,-32,0]}],[2.75,steh]]},
    // Stich mit weitem Ausfallschritt
    Stich:{d:2.1,daten:{schlag:1.10},keys:[[0,{}],[.48,{b:[-.02,-.16,-.16],bd:[8,-16,0],r:[8,-34,0],h:[-4,40,0],...k([-.42,-.04,-.12],[.06,.02,1],[0,1,0]),hl:[.10,-.02,.44],vl:[1],ol:[0,.3,1],nl:[-.4,-.9,0]}],[.92,{b:[-.02,-.19,-.20],r:[8,-42,0],h:[-4,48,0]}],[1.10,{b:[.02,-.28,.30],bd:[20,16,0],r:[20,26,0],h:[-22,-24,0],...k([-.04,.0,.66],[.02,-.10,1],[0,1,0]),...L(.42,-.10,-.24,.2),fl:[fx+.02,fy,fz+.56],fr:[-fx,fy+.05,fz-.50],fdr:[36,-14,0]}],[1.42,{r:[22,24,0]}],[2.1,steh]]},
    // Folgt der Fährte: ein Satz, die Klinge von oben
    Satz:{d:2.7,daten:{schlag:1.36},keys:[[0,{}],[.50,{b:[0,-.34,-.10],bd:[20,0,0],r:[22,-8,0],h:[-26,8,0],...k([-.34,-.24,-.10],[-.2,-.30,-.92],[.9,0,-.2]),hl:[.34,-.36,.14]}],[.88,{b:[0,-.37,-.10],r:[26,-8,0]}],[1.06,{b:[0,.36,.04],bd:[-4,0,0],r:[-20,0,0],h:[4,0,0],...k([-.10,.52,-.04],[0,.42,-.90],[1,0,0],true),fl:[fx,fy+.52,fz+.16],fr:[-fx,fy+.34,fz-.30],fdl:[20,0,0],fdr:[50,0,0]}],[1.24,{b:[0,.22,.08],r:[-22,0,0],...k([-.08,.54,-.02],[0,.40,-.90],[1,0,0],true)}],
      [1.36,{b:[0,-.38,.10],bd:[24,0,0],r:[36,0,0],h:[-26,0,0],...k([-.04,-.22,.50],[0,-.24,1],[1,0,0],true),fl:[fx+.04,fy,fz+.34],fr:[-fx-.04,fy+.03,fz-.24],fdl:[0,8,0],fdr:[24,-12,0]}],[1.95,{b:[0,-.40,.08],r:[38,0,0]}],[2.7,steh]]},
    // Ruft die Hunde: linke Hand mit dem Horn an den Helm
    Ruf:{d:2.4,daten:{schlag:1.15},keys:[[0,{}],[.55,{r:[2,-8,0],h:[-6,6,0],hl:[.12,.20,.28],vl:[1],ol:[-.6,.75,.2],nl:[0,-.2,-1],el:[1,.1,-.1]}],[.95,{b:[0,-.02,-.03],r:[-8,-6,0],h:[-18,2,0],hl:[.09,.24,.26]}],[1.7,{r:[-10,-4,0],h:[-22,0,0]}],[2.4,steh]]},
    // Stößt die Klinge in den Boden: der Ring läuft los
    Bluete:{d:2.9,daten:{schlag:1.42},keys:[[0,{}],[.55,{b:[0,-.02,-.02],r:[-6,0,0],h:[-10,0,0],...k([-.04,.30,.30],[0,-1,.05],[1,0,0]),hl:[.05,.34,.29],vl:[1],ol:[-.7,-.3,.6],nl:[-.3,-.9,-.2]}],[1.22,{b:[0,.0,-.04],r:[-14,0,0],h:[-18,0,0],hr:[-.04,.46,.24],hl:[.05,.50,.23]}],[1.42,{b:[0,-.46,.04],bd:[10,0,0],r:[26,0,0],h:[8,0,0],...k([-.04,-.16,.44],[0,-1,.03],[1,0,0]),hl:[.05,-.11,.43],vl:[1],fl:[fx+.03,fy,fz+.30],fr:[-fx,.14,fz-.34],fdr:[84,0,0],kr:[-.15,-.2,1]}],[2.15,{r:[28,0,0],h:[14,0,0]}],[2.9,steh]]},
    // Kniet, die Lichtung glüht auf, er steht als etwas anderes wieder auf
    Phase:{d:5,keys:[[0,{}],[.30,{b:[.02,-.10,-.10],r:[-6,6,4],h:[-14,0,8]}],[1.0,knie],[2.6,{r:[18,0,0],h:[34,0,0]}],[3.5,{r:[8,0,0],h:[-14,0,0]}],[4.2,{b:[0,-.10,.02],r:[-10,0,0],h:[-22,0,0],...k([-.52,-.02,.14],[-.72,.20,.30],[.3,.9,0]),hl:[.52,-.06,.12],vl:[.6],ol:[.8,.2,.4],nl:[0,-1,0],fl:[fx+.02,fy,fz+.14],fr:[-fx-.02,fy,fz-.12],fdr:[0,-18,0]}],[5,steh]]},
    // Die Gejagten halten ihn fest
    Halt:{d:3.4,keys:[[0,{}],[.35,{b:[0,-.12,-.08],r:[-8,8,4],h:[-20,-10,10],...k([-.60,-.02,-.10],[-.60,-.70,-.2],[.5,.2,.8]),hl:[.60,-.04,-.08],vl:[.4],ol:[.9,-.2,-.2],nl:[0,-1,0],fr:[-fx-.06,fy,fz-.22]}]],plus:(t,z)=>{const s=t>.3&&t<2.9?1:0,q=S(t*23)*.6+S(t*31+1)*.4;if(s){z.r=[-6+3*q+6*S(t*2.1),6*S(t*1.7),4*S(t*2.6)];z.h=[-18+5*S(t*2.9),12*S(t*2.2),8*q];z.b=[.03*S(t*2.4),-.14+.02*q,-.08];}else if(t>=2.9){const u=(t-2.9)/.5;z.b=[0,-.12+.075*u,-.08*(1-u)];z.r=[5*u,10*u,0];z.h=[-14*(1-u)+4*u,-22*u,0];}return z;}},
    Hit:{d:.45,keys:[[0,{}],[.11,{b:[0,-.07,-.04],r:[0,4,-4],h:[-10,-30,-6]}],[.45,steh]]},
    Taumel:{d:2.4,keys:[[0,{}],[.22,{b:[.04,-.06,-.14],bd:[-8,0,4],r:[-10,8,4],h:[-20,0,8],fr:[-fx-.03,fy,fz-.32]}],[.70,{...knie,b:[0,-.44,-.02],h:[22,0,-6]}],[1.6,{...knie,b:[0,-.42,-.02],h:[8,0,4]}],[2.4,steh]]},
    // Kniet vor den Lichtern, zählt, senkt den Kopf
    Death:{d:9.5,keys:[[0,{}],[.40,{b:[0,-.08,-.12],bd:[-6,0,0],r:[-12,0,4],h:[-24,0,8]}],[1.3,{...knie,h:[26,0,0]}],[2.5,{h:[-4,-24,0],r:[8,-4,0]}],[3.6,{h:[-8,22,0],r:[8,4,0]}],[4.6,{h:[-16,0,0],r:[2,0,0]}],[6.2,{h:[-18,0,4],r:[0,0,0]}],[7.4,{...knie,h:[40,0,0],r:[26,0,0],b:[0,-.52,0]}],[9.5,{...knie,h:[44,0,0],r:[32,0,0],b:[0,-.54,0]}]]}
   }};
 },
 // Verlorene Seele: schwebt, die Füße berühren nichts, die Arme suchen
 seele(T,rig){
  const fx=rig.l('foot_l').x,fy=rig.l('foot_l').y;
  const beine=(a=0)=>({fl:[fx-.03,fy+.16,-.16+.04*S(a)],fr:[-fx+.03,fy+.10,-.30+.04*S(a+1.4)],fdl:[48,0,0],fdr:[58,0,0],kl:[.05,0,1],kr:[-.05,0,1]});
  const steh={b:[0,.10,0],bd:[10,0,0],r:[14,0,0],h:[-6,0,8],hl:[.20,-.30,.30],hr:[-.24,-.40,.20],vl:[.6],vr:[.5],ol:[0,-.5,.8],or:[0,-.8,.5],nl:[-.2,-.8,-.5],nr:[.2,-.6,-.7],gl:[14],gr:[18],el:[.9,0,-.5],er:[-.9,0,-.5],...beine()};
  return {grund:{...steh},anhang:[{n:'saum_v',l:.4,steif:.1,bein:1,anteil:.6,kraft:40,brems:2.4},{n:'saum_h',l:.4,steif:.05,bein:-1,anteil:.3,kraft:36,brems:2.2}],
   clips:{
    Lauer:{d:5,rund:true,plus:(t,z)=>{const a=t/5*W;z.b=[0,.10+.03*S(a),0];z.h=[30,0,6];z.hl=[.12,-.40,.12];z.hr=[-.12,-.40,.12];return z;}},
    Auftritt:{d:1.5,keys:[[0,{b:[0,-.35,0],r:[44,0,0],h:[40,0,0],hl:[.08,-.10,.22],hr:[-.08,-.10,.22]}],[.7,{b:[0,.12,0],r:[-6,0,0],h:[-26,0,-10],hl:[.42,-.10,.16],hr:[-.42,-.10,.16]}],[1.5,steh]]},
    Idle:{d:3.6,rund:true,plus:(t,z)=>{const a=t/3.6*W;Object.assign(z,beine(a));z.b=[.04*S(a),.10+.05*S(2*a),0];z.r=[14+4*S(a+.5),3*S(a),4*S(a+1)];z.h=[-6+5*S(a+2),8*S(a),9+4*S(a)];z.hl=[.20,-.28+.05*S(a+.6),.30];z.hr=[-.24,-.40+.05*S(a+2),.20+.04*S(a)];return z;}},
    Walk:{d:2.4,rund:true,plus:(t,z)=>{const a=t/2.4*W;Object.assign(z,beine(a));z.b=[.05*S(a),.12+.04*S(2*a),.04];z.bd=[22,0,3*S(a)];z.r=[18+3*S(a),4*S(a),-3*S(a)];z.h=[-26+3*S(a+1),0,8];z.hl=[.16,-.10+.05*S(a),.46];z.hr=[-.18,-.16+.05*S(a+2),.40];z.fl=[fx-.03,fy+.22,-.36];z.fr=[-fx+.03,fy+.18,-.50];return z;}},
    // Beide Hände greifen nach dem Gesicht
    Attack:{d:1.9,daten:{schlag:.92},keys:[[0,{}],[.40,{b:[0,.16,-.10],bd:[-4,0,0],r:[-14,0,0],h:[-20,0,-8],hl:[.48,.16,.02],hr:[-.48,.16,.02],ol:[.4,.7,.5],or:[-.4,.7,.5],nl:[-.3,0,.95],nr:[.3,0,.95],vl:[1],vr:[1],gl:[4],gr:[4]}],[.76,{b:[0,.18,-.12],r:[-18,0,0]}],[.92,{b:[0,.06,.18],bd:[26,0,0],r:[26,0,0],h:[-34,0,0],hl:[.10,.06,.58],hr:[-.10,.06,.58],ol:[-.2,.1,1],or:[.2,.1,1],nl:[-.8,-.4,0],nr:[.8,-.4,0],gl:[36],gr:[36]}],[1.25,{r:[28,0,0]}],[1.9,steh]]},
    // Klage: der Kopf fällt in den Nacken, die Arme sinken auseinander
    Klage:{d:2.5,daten:{schlag:1.15},keys:[[0,{}],[.50,{b:[0,.02,0],r:[36,0,0],h:[36,0,0],hl:[.06,.06,.22],hr:[-.06,.06,.22],ol:[0,1,.1],or:[0,1,.1],vl:[1],vr:[1]}],[.98,{b:[0,-.02,0],r:[40,0,0],h:[40,0,0]}],[1.15,{b:[0,.24,-.02],bd:[-6,0,0],r:[-24,0,0],h:[-44,0,0],hl:[.56,-.10,.06],hr:[-.56,-.10,.06],ol:[.8,-.2,.4],or:[-.8,-.2,.4],nl:[0,.3,1],nr:[0,.3,1],gl:[2],gr:[2]}]],plus:(t,z)=>{if(t>1.15&&t<2)z.h=[-44+3*S(t*40),2*S(t*33),3*S(t*27)];if(t>2){const u=(t-2)/.5,v=1-u;z.b=[0,.10+.14*v,0];z.bd=[-6*v+10*u,0,0];z.r=[-24*v+14*u,0,0];z.h=[-44*v-6*u,0,8*u];for(const [k,a,b] of [['hl',[.56,-.10,.06],steh.hl],['hr',[-.56,-.10,.06],steh.hr]])z[k]=a.map((x,i)=>x*v+b[i]*u);}return z;}},
    Hit:{d:.45,keys:[[0,{}],[.10,{b:[0,.12,-.14],r:[-14,14,8],h:[-24,18,14]}],[.45,steh]]},
    Taumel:{d:1.8,keys:[[0,{}],[.20,{b:[.04,-.05,-.16],r:[-10,16,10],h:[-20,14,20]}],[.7,{b:[0,-.24,-.04],r:[42,0,0],h:[40,0,0],hl:[.08,.02,.20],hr:[-.08,.02,.20]}],[1.8,steh]]},
    // Lässt los und steigt auf
    Death:{d:2.4,keys:[[0,{}],[.35,{b:[0,.02,-.06],r:[24,0,0],h:[30,0,0]}],[1.1,{b:[0,.30,0],bd:[0,0,0],r:[-10,0,0],h:[-34,0,0],hl:[.30,-.36,.12],hr:[-.30,-.36,.12],gl:[4],gr:[4]}],[2.4,{b:[0,.95,0],r:[-14,0,0],h:[-40,0,0]}]]}
   }};
 },
 // Wurzelträger: steht als Baum, bis man an ihm vorbei ist
 wurzeltraeger(T,rig){
  const fx=rig.l('foot_l').x,fy=rig.l('foot_l').y,fz=rig.l('foot_l').z;
  const baum={b:[0,0,0],bd:[0,0,0],r:[-3,0,0],h:[-6,0,0],hl:[.62,.62,-.02],hr:[-.56,.74,.04],vl:[1],vr:[1],ol:[.45,.9,0],or:[-.35,.95,.1],nl:[0,0,1],nr:[0,0,1],gl:[8],gr:[6],el:[1,-.2,-.3],er:[-1,-.2,-.3],fl:[fx-.04,fy,fz],fr:[-fx+.04,fy,fz]};
  const steh={b:[0,-.09,0],bd:[12,0,0],r:[20,0,0],h:[-16,0,0],hl:[.44,-.52,.28],hr:[-.44,-.56,.30],vl:[.5],vr:[.5],ol:[0,-1,.3],or:[0,-1,.3],gl:[24],gr:[24],el:[1,.1,-.6],er:[-1,.1,-.6],fl:[fx+.05,fy,fz+.08],fr:[-fx-.05,fy,fz-.08],fdl:[0,14,0],fdr:[0,-16,0],kl:[.25,0,1],kr:[-.25,0,1]};
  return {grund:{...steh},
   clips:{
    Lauer:{d:6,rund:true,plus:(t,z)=>{Object.assign(z,baum);const a=t/6*W;z.r=[-3+.7*S(a),0,1.1*S(a+.6)];z.hl=[.62+.012*S(a),.62,-.02];z.hr=[-.56+.012*S(a+.4),.74,.04];return z;}},
    // Der Baum atmet ein, die Äste sinken, ein Fuß reißt aus dem Boden
    Auftritt:{d:2.6,keys:[[0,baum],[.45,{r:[-10,0,4],h:[-18,0,10]}],[.95,{r:[6,0,-4],h:[6,0,-12],hl:[.74,.20,.10],hr:[-.72,.26,.14]}],[1.4,{b:[-.06,-.08,.02],r:[24,-6,4],h:[-18,8,0],hl:[.60,-.34,.30],hr:[-.62,-.30,.30],fl:[fx+.06,fy+.20,fz+.10],fdl:[24,10,0]}],[1.7,{b:[.03,-.14,.04],fl:[fx+.08,fy,fz+.22],fdl:[0,14,0]}],[2.6,steh]]},
    Idle:{d:4.4,rund:true,plus:(t,z)=>{const a=t/4.4*W;z.b=[.03*S(a),-.10-.018*S(2*a),0];z.r=[20+3*S(2*a+.4),3*S(a),-3*S(a)];z.h=[-16-2*S(2*a),4*S(a+.6),4*S(a)];z.hl=[.44,-.52+.03*S(2*a),.28];z.hr=[-.44,-.56+.03*S(2*a+1),.30];return z;}},
    Walk:{d:1.9,rund:true,plus:(t,z)=>{const u=t/1.9,a=u*W,l=.30,fuss=(v,m,s)=>{const vor=v<.36,w=vor?v/.36:(v-.36)/.64,e=vor?.5-.5*C(w*PI):0;z['f'+s]=[m*(fx+.05),fy+(vor?.17*S(w*PI):0),fz+(vor?-l+2*l*e:l-2*l*w)];z['fd'+s]=[vor?20*(1-w)-14*S(w*PI):4*w,m*14,0];};fuss(u,1,'l');fuss((u+.5)%1,-1,'r');
     z.b=[-.09*S(a+.35),-.12+.045*S(2*a),.04];z.bd=[12,-8*S(a+.2),-7*S(a+.2)];z.r=[24+3*S(2*a),9*S(a+.2),6*S(a+.2)];z.h=[-18,0,3*S(a)];z.hl=[.50,-.50,.26-.24*S(a)];z.hr=[-.50,-.52,.26+.24*S(a)];return z;}},
    // Weiter Hieb mit dem ganzen Arm
    Attack:{d:2.5,daten:{schlag:1.30},keys:[[0,{}],[.60,{b:[-.06,-.12,-.08],bd:[2,-22,0],r:[-2,-34,-6],h:[-6,34,0],hr:[-.66,.42,-.24],or:[-.5,.6,-.6],nr:[.4,.2,.9],vr:[1],hl:[.40,-.30,.40]}],[1.06,{b:[-.08,-.15,-.12],r:[-4,-46,-8],h:[-6,44,0],hr:[-.62,.54,-.34]}],[1.30,{b:[.06,-.24,.18],bd:[18,14,0],r:[34,22,6],h:[-26,-14,0],hr:[-.06,-.24,.74],or:[.2,-.5,.8],nr:[.9,.2,.2],fr:[-fx-.04,fy,fz+.30]}],[1.50,{r:[38,46,6],hr:[.34,-.40,.52],h:[-22,-34,0]}],[1.90,{r:[36,42,4]}],[2.5,steh]]},
    // Beide Fäuste in die Erde: die Wurzeln laufen los
    Wurzeln:{d:3.3,daten:{schlag:1.45},keys:[[0,{}],[.65,{b:[0,-.03,-.10],r:[-16,0,0],h:[-20,0,0],hl:[.34,.66,.10],hr:[-.34,.66,.10],vl:[1],vr:[1],ol:[0,.9,.3],or:[0,.9,.3],gl:[60],gr:[60]}],[1.22,{b:[0,-.01,-.14],r:[-24,0,0],h:[-24,0,0],hl:[.32,.74,.0],hr:[-.32,.74,.0]}],[1.45,{b:[0,-.52,.14],bd:[34,0,0],r:[48,0,0],h:[-46,0,0],hl:[.26,-.60,.62],hr:[-.26,-.60,.62],ol:[0,-1,.2],or:[0,-1,.2],fl:[fx+.10,fy,fz+.16],fr:[-fx-.10,fy,fz-.02]}],[2.45,{b:[0,-.54,.14],r:[50,0,0]}],[3.3,steh]]},
    Hit:{d:.5,keys:[[0,{}],[.12,{b:[0,-.12,-.05],r:[14,8,-5],h:[-24,-16,-8]}],[.5,steh]]},
    Taumel:{d:2.8,keys:[[0,{}],[.30,{b:[.08,-.10,-.18],bd:[-10,0,8],r:[-12,12,8],h:[-24,0,14],hl:[.70,.12,.20],hr:[-.66,-.10,.30],fr:[-fx-.06,fy,fz-.34]}],[.95,{b:[.03,-.46,-.04],bd:[20,0,-6],r:[42,0,-6],h:[14,0,-12],hl:[.30,-.60,.44],hr:[-.36,-.60,.44]}],[1.9,{r:[46,0,-3],h:[6,0,8]}],[2.8,steh]]},
    // Erstarrt noch einmal zum Baum, dann bricht er
    Death:{d:3.4,keys:[[0,{}],[.55,{b:[0,-.06,-.10],r:[-14,0,6],h:[-26,0,12],hl:[.66,.40,.06],hr:[-.60,.52,.08],vl:[1],vr:[1],ol:[.45,.9,0],or:[-.35,.95,.1]}],[1.35,{r:[-10,0,9],h:[-20,0,16]}],[1.9,{b:[.12,-.50,.02],bd:[14,0,-24],r:[30,0,-14],h:[16,0,-20],hl:[.50,-.30,.40],hr:[-.40,-.20,.44],fl:[fx+.08,fy,fz+.14],fr:[-fx,.16,fz-.40],fdr:[84,0,0],kr:[-.2,-.1,1]}],[2.5,{b:[.30,-.92,.24],bd:[58,0,-58],r:[18,0,-10],h:[8,0,-14],fl:[fx+.10,.14,-.44],fr:[-fx+.06,.16,-.60]}],[3.4,{b:[.32,-.96,.26],bd:[64,0,-62]}]]}
   }};
 },
};

// ---------- Tiere: Bewegungen aus der Datei neu takten ----------
// von: Vorlage, keys: [Zeit neu, Zeit alt], zus: Knochen -> [[Zeit,[Drehung in Grad],[Versatz]]] kommt obendrauf
const spinne=mutter=>({
 Lauer:{von:'Idle',d:4.17,rund:true},Idle:{von:'Idle',d:mutter?4.6:3.2,rund:true},Walk:{von:'Walk',d:.83,rund:true},
 Auftritt:{von:'Idle',d:mutter?3.2:.9,keys:[[0,0],[mutter?3.2:.9,.6]]},
 // Richtet sich auf, die Vorderbeine hoch, dann der Biss
 Attack:{von:'Attack',d:mutter?1.9:1.45,keys:mutter?[[0,0],[.75,.24],[1.02,.30],[1.14,.42],[1.45,.52],[1.9,.75]]:[[0,0],[.50,.24],[.70,.30],[.80,.42],[1.05,.52],[1.45,.75]],daten:{schlag:mutter?1.14:.80}},
 Sprung:{von:'Jump',d:mutter?2.0:1.7,keys:[[0,0],[.55,.12],[.86,.15],[1.05,.36],[1.18,.52],[mutter?2.0:1.7,.71]],daten:{schlag:1.16}},
 Netz:{von:'Attack',d:1.9,keys:[[0,0],[.55,.18],[1.0,.22],[1.14,.34],[1.9,0]],daten:{schlag:1.12}},
 Rund:{von:'Attack',d:2.1,keys:[[0,0],[.6,.20],[1.05,.26],[1.2,.44],[2.1,.75]],daten:{schlag:1.18}},
 Hit:{von:'Death',d:.4,keys:[[0,0],[.10,.14],[.4,0]]},
 Taumel:{von:'Death',d:mutter?2.8:1.6,keys:mutter?[[0,0],[.22,.26],[2.2,.33],[2.8,0]]:[[0,0],[.18,.26],[1.2,.33],[1.6,0]]},
 Death:{von:'Death',d:mutter?3.0:1.5,keys:mutter?[[0,0],[.6,.10],[1.4,.35],[3.0,1.04]]:[[0,0],[.35,.2],[1.5,1.04]]},
});
export const TIER={spinnenbrut:spinne(false),jaegerin:spinne(false),webmutter:spinne(true),
 dornhirsch:{
  Lauer:{von:'Eating',d:7,rund:true,keys:[[0,3],[3.5,5.4],[7,3]]},Idle:{von:'Idle_2',d:3.33,rund:true},Walk:{von:'Walk',d:1.17,rund:true},
  Auftritt:{von:'Idle_Headlow',d:1.3,keys:[[0,.2],[1.3,1.4]]},
  // Scharren, Kopf runter, dann der Sturm. Das Rennen selbst läuft als eigener Clip in Schleife
  Scharren:{von:'Attack_Headbutt',d:1.15,keys:[[0,0],[.40,.20],[.62,.25],[.85,.20],[1.15,.27]]},Sturm:{von:'Gallop',d:.44,rund:true,zus:{Neck1:[[0,[-26,0,0]],[.44,[-26,0,0]]],Neck3:[[0,[-20,0,0]],[.44,[-20,0,0]]]}},
  Attack:{von:'Attack_Headbutt',d:1.35,keys:[[0,0],[.5,.20],[.72,.26],[.84,.44],[1.35,.79]],daten:{schlag:.84}},
  Hit:{von:'Idle_HitReact_Left',d:.46},Taumel:{von:'Idle_Headlow',d:2.5,keys:[[0,.6],[2.5,2.8]],zus:{Neck1:[[0,[0,0,0]],[.2,[0,0,26]],[.6,[0,0,-22]],[1.1,[0,0,16]],[1.7,[0,0,-9]],[2.5,[0,0,0]]]}},
  Death:{von:'Death',d:1.9,keys:[[0,0],[.5,.22],[1.9,1.08]]},
 }};
export function umspielen(T,vorlagen,plan){
 const aus=[],e=new T.Euler(),q=new T.Quaternion(),q2=new T.Quaternion(),G=PI/180,weich=u=>u*u*(3-2*u);
 for(const [name,c] of Object.entries(plan)){
  const v=vorlagen.find(x=>x.name===c.von);if(!v)throw Error('Bewegung fehlt: '+c.von);
  const n=max(2,Math.round(c.d*24)+1),z=new Float32Array(n),alt=new Float32Array(n),keys=c.keys||[[0,0],[c.d,v.duration]];
  for(let i=0;i<n;i++){const t=z[i]=c.d*i/(n-1);let j=0;while(j<keys.length-2&&keys[j+1][0]<=t)j++;const [a,b]=[keys[j],keys[j+1]],u=min(1,max(0,(t-a[0])/(b[0]-a[0])));alt[i]=min(v.duration,max(0,a[1]+(b[1]-a[1])*u));}
  const spuren=v.tracks.map(s=>{const w=s.getValueSize(),r=s.createInterpolant(new Float32Array(w)),o=new Float32Array(n*w),kn=s.name.split('.')[0],zus=c.zus?.[kn];
   for(let i=0;i<n;i++){const x=r.evaluate(alt[i]);for(let k=0;k<w;k++)o[i*w+k]=x[k];
    if(zus&&w===4){let j=0;while(j<zus.length-2&&zus[j+1][0]<=z[i])j++;const a=zus[j],b=zus[j+1],u=weich(min(1,max(0,(z[i]-a[0])/(b[0]-a[0]))));q.fromArray(o,i*4);q2.setFromEuler(e.set(...a[1].map((g,k)=>(g+(b[1][k]-g)*u)*G)));q.multiply(q2).toArray(o,i*4);}}
   return new s.constructor(s.name,z.slice(),o);});
  const k=new T.AnimationClip(name,c.d,spuren);k.userData={rund:!!c.rund,...(c.daten||{})};aus.push(k);
 }
 return aus;
}
