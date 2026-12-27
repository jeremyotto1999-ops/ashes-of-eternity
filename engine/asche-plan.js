// Aschefelder (Gebiet 4, Entwurf): Wege, Orte, Höhen, Pfützen. Nur Zahlen, kein Bild.
const {sin,cos,min,max,hypot,floor,abs,exp,pow,PI}=Math;
export const klemm=(a,u,o)=>a<u?u:a>o?o:a,glatt=(a,b,x)=>{const t=klemm((x-a)/(b-a),0,1);return t*t*(3-2*t);};
export const AB=660;                                   // ab hier (x) beginnt Gebiet 4, davor liegt der Rote Wald
export const WEST=690,OST=946,NORD=-52,SUED=46;
// x, z, halbe Breite des festgetretenen Wegs, Spielraum
export const WEGE=[
 // Hauptweg
 [[698,0,1.6,5],[705,0,2.2,8],[716,1,1.5,10],[730,-4,1.5,13],[744,3,1.5,13],[758,0,1.9,11],[764,0,1.6,9]],
 // Nord: Gräberfeld der zerbrochenen Schwerter
 [[764,0,1.6,9],[774,-13,1.2,9],[787,-19,1.3,12],[800,-17,1.3,11],[812,-9,1.2,8],[822,0,2.4,10]],
 // Süd: Laufgraben
 [[764,0,1.6,9],[772,11,1.1,2.9],[784,17,1.1,2.7],[797,18,1.1,3.0],[809,11,1.1,2.9],[822,0,2.4,10]],
 // Heerlager bis Ysolde
 [[822,0,2.4,10],[830,1,2.2,10],[842,-1,1.5,9],[856,2,1.4,9.5],[868,0,1.4,8],[880,0,1.8,8],[890,0,1.7,6.5],[897,-1,2.4,8],[908,-2,4.2,14.5],[918,-1,2.4,8],[926,0,1.4,5.5],[934,0,1.7,6],[941,0,1.4,4.5]],
 // Feldlazarett
 [[830,1,1.6,9],[834,-12,1.1,6.5],[839,-22,1.4,8],[843,-29,1.8,9.5]],
 // Straße der Masken und Hügel des Hohlen Anführers
 [[842,-1,1.4,9],[850,12,1.1,5.5],[859,20,1.1,5.5],[868,30,3.4,12.5]],
 // Das Pferd, das wartet
 [[787,-19,1.0,10],[781,-31,.5,5],[772,-38,.8,7],[760.5,-43,.8,4.6]],
 // Kreis der Spuren
 [[730,-4,.6,12],[727,-17,.4,6],[733,-26,.8,6.5]],
 // Umgestürzter Wagenzug
 [[744,3,.7,11],[748,16,.6,6.5],[741,24,.8,6]],
];
export const ORTE={ysolde:[908,-2,13],hohler:[868,30,11],pferd:[772,-38],kreis:[733,-26],truhen:[[741.5,26.5],[805,-24.8],[795.8,20],[846,-36]]};
const TEILE=WEGE.flatMap(w=>w.slice(1).map((b,i)=>[w[i],b])),FELD=new Map();
const bei=x=>{const k=floor(x/8);let l=FELD.get(k);if(!l){l=TEILE.filter(([a,b])=>min(a[0],b[0])<k*8+40&&max(a[0],b[0])>k*8-32);FELD.set(k,l);}return l;};
export function messen(x,z){let weg=99,raum=-99,quer=9;for(const [a,b] of bei(x)){const dx=b[0]-a[0],dz=b[1]-a[1],t=klemm(((x-a[0])*dx+(z-a[1])*dz)/(dx*dx+dz*dz),0,1),d=hypot(x-a[0]-dx*t,z-a[1]-dz*t);const w=d-(a[2]+(b[2]-a[2])*t);if(w<weg){weg=w;quer=((x-a[0])*dz-(z-a[1])*dx)/hypot(dx,dz);}raum=max(raum,a[3]+(b[3]-a[3])*t-d);}return {weg,raum,quer};}
const welle=(x,z)=>.5+.27*sin(x*.27+1.6*sin(z*.21))+.23*sin(z*.33-x*.15+1.3*sin(x*.12));
// Pfützen: über 0 steht Wasser. Auf Kampfplätzen nur flach am Rand
export function pfuetze(x,z,m=messen(x,z)){const n=.5+.28*sin(x*.43+1.9*sin(z*.31+.7))+.22*sin(z*.71-x*.23+1.7*sin(x*.29)),v=.5+.5*sin(x*.071+2*sin(z*.05));const h=min(1,max(0,(4.6-hypot(x-773.5,z+38.6))/1.6));return (n-.765+.10*v)-(m.raum<-1.5?.25:0)-.5*h;}
// Einschläge: x, z, Weite, Tiefe
export const TRICHTER=[[722,-10,3.4,.7],[737,9,2.8,.6],[751,-8,4,.8],[769,-22,2.6,.6],[795,-6,4.6,1],[806,2,3,.7],[848,-9,3.2,.7],[861,9,2.6,.6],[884,8.5,2.8,.6],[893,-10,3,.6],[711,9,2.2,.45],[728,14,2.6,.6],[882,-9,2.4,.5]];
// Erhebungen: aufgeworfene Erde, alte Wälle. x, z, Länge, Breite, Drehung, Höhe
export const WAELLE=[[719,-12.5,7,1.6,.3,.8],[734,13,6,1.5,-.35,.75],[747,-13,8,1.7,-.15,1.0],[762,-10,4,1.4,.8,.7],[786,-6.5,9,1.8,.12,.9],[801,3.5,7,1.6,-.3,.75],[838,8.5,5,1.4,.25,.7],[853,-9.5,6,1.5,-.2,.85],[874,-9,7,1.6,.1,.9],[876,8.6,5,1.4,-.2,.7],[899,12.5,8,1.6,.2,.6]];
// ---- Laufgraben ----
export const GRABEN=[[766.5,3.4],[772,11],[784,17],[797,18],[809,11],[815.6,5.4]],GRABEN_TIEF=1.18;
export const grabenStark=(x,z)=>z<2.2?0:glatt(766.6,772.6,x)*(1-glatt(808.4,815.2,x))*glatt(2.2,8,z);
const HUEGEL=(x,z)=>1.5*glatt(17,8.5,hypot(x-868,z-30));
export function boden(x,z){const m=messen(x,z),w=glatt(.1,3.8,m.weg);let y=(welle(x,z)-.4)*.62*w;
 // Kleine Buckel und aufgeworfene Schollen neben dem Weg
 y+=w*(.13*sin(x*1.13+1.7*sin(z*.9))*sin(z*1.31+.6)+.07*sin(x*2.3+z*1.1)*sin(z*2.7-x*.6));
 // Außerhalb steigt das Land zu Wällen an, im Süden bleibt es flach
 y+=glatt(0,-9,m.raum)*(z>4?.5:1.1+1.2*welle(x*1.4,z*1.2));
 y+=HUEGEL(x,z);
 const g=grabenStark(x,z);if(g>0)y=y*(1-g)+g*(-GRABEN_TIEF*(1-glatt(-.12,-.75,m.raum))+glatt(-.3,-1.1,m.raum)*(.12+.10*sin(x*1.7)*sin(z*1.3)));
 for(const [a,b,r,t] of TRICHTER){const d=hypot(x-a,z-b)/r;if(d<1.6)y+=-t*pow(max(0,1-d*d),1.4)+t*.42*exp(-pow((d-1.08)*3.4,2));}
 for(const [a,b,l,br,d,h] of WAELLE){const c=cos(d),s=sin(d),u=((x-a)*c-(z-b)*s)/l*2,v=((x-a)*s+(z-b)*c)/br;if(abs(u)<1.3&&abs(v)<2.4)y+=h*exp(-v*v*1.4)*glatt(1.25,.7,abs(u)+.12*sin(x*2.1))*(.8+.2*sin(x*1.9+z))*glatt(-.2,1.2,m.weg);}
 const p=pfuetze(x,z,m);y-=glatt(0,.16,p)*.10*(1-g);return y;}
export const wasserTiefe=(x,z)=>{const m=messen(x,z);let p=pfuetze(x,z,m);const g=grabenStark(x,z);if(g>.4&&m.raum>0)p=max(p,.02+.11*sin(x*.9+2*sin(z*.7))-.10*(1.6-min(1.6,m.raum)));for(const [a,b,r] of TRICHTER){const d=hypot(x-a,z-b)/r;p=max(p,(.62-d)*.6);}for(const [a,b,l,br,d] of WAELLE){const c=cos(d),s=sin(d);if(abs(((x-a)*c-(z-b)*s)/l*2)<1.2&&abs(((x-a)*s+(z-b)*c)/br)<1.3)p=min(p,-.12);}return p;};
export const BRAND=[[753,8,3],[741,24,3.4],[834.5,8.8,3],[812,-1.4,2.2],[866,-6,2.4],[721,3.4,1.8],[797,-10,2],[890,6,2],[858,24,1.6]];
export const begehbar=(x,z)=>x>699&&x<942&&messen(x,z).raum>.35;
// Banner: x, z, Höhe, Drehung, Neigung
export const BANNER=[[711.5,-4.5,3.6,.2,.05],[733,-10,3.2,-.3,-.16],[748.5,-7.5,3.9,.1,.08],[754,7.4,3.1,.4,-.10],[768,-8,3.5,-.2,.05],[779,-24,3.8,.2,.12],[793,-27.5,4.2,0,-.05],[803,-11.6,3.3,.35,.2],[790,11.6,3.4,-.1,.07],[815,-7.6,4.3,.15,-.03],[822.5,-9.4,4.6,-.1,.02],[830,-9.8,4.4,-.15,.03],[838.5,7.4,3.9,.2,-.05],[845.5,-6.3,3.4,.3,.14],[858,-5,3.7,-.25,-.08],[874,-5.8,3.6,.1,.06],[896,-13.5,4.6,.2,.03],[919.5,-12.6,4.6,-.2,-.04],[930,-5,3.4,.1,.1],[859,28,4.2,.4,-.04],[877,24,4.2,-.5,.04]];
export const MASKEN=[];for(let i=0;i<15;i++){const t=i/14,v=i%2?1:-1,x=846+t*16,z=6+t*17+(i%3)*.3;MASKEN.push([x+v*2.7,z-v*1.9,1.5+.8*((i*7)%5)/4]);}for(let i=0;i<34;i++){const w=2.2+(i/33)*4.9,R=11.6+(i%3)*.9;MASKEN.push([868+cos(w+1.3)*R,30+sin(w+1.3)*R*.9,1.6+1.5*((i*5)%7)/6]);}
