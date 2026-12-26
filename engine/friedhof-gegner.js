// Grablose, Skelette und die beiden Einzelkämpfer auf dem Friedhof (x < 14): Wege um Mauern herum und klar
// angekündigte Angriffe. Modelle, Leben und Schaden stehen anderswo (index.html, engine/balance.js).
// Vergleich mit dem Verhalten bis V. 0.9.35: ?wege=alt
//
// Bis V. 0.9.35 liefen sie geradeaus auf den Helden zu und blieben an jeder Mauer hängen. Außerdem hielten sie
// genau in Schlagweite an, oft ein Milliardstel Meter zu weit weg: Dann kam der Angriff nie.
const {hypot,min,max,floor,atan2,sin,cos,random}=Math;
// r Reichweite, zeit bis zum Treffer, s Schaden (mal WEST.klein), vor Satz nach vorn, nach Pause, treffer = Stelle im Clip
export const HIEBE={
 runner:{v:2.55,halt:1.5,liste:[
  {clip:'Attack',r:1.95,zeit:.70,s:1,nach:.85,ab:0,bis:1.75,treffer:.5,rat:'Krallenhieb · zurückweichen!'},
  {clip:'Bite',r:1.45,zeit:.92,s:1.3,vor:1.9,nach:1.35,ab:2.1,bis:3.5,treffer:.42,pause:4,rat:'Sprung · zur Seite!'}]},
 alt:{v:2.05,halt:1.65,liste:[
  {clip:'Attack',r:2.15,zeit:.86,s:1.25,nach:.80,ab:0,bis:1.95,treffer:.5,rat:'Weiter Krallenhieb · zurückweichen!'},
  {clip:'Bite',r:1.65,zeit:1.05,s:1.6,vor:2.5,nach:1.5,ab:1.9,bis:4.3,treffer:.42,pause:3.2,rat:'Sprung · zur Seite!'}]},
 rotten:{v:1.75,halt:1.55,liste:[
  {clip:'Attack',r:2.1,zeit:1.0,s:1,nach:.95,ab:0,bis:1.8,treffer:.45,dann:.5,rat:'Hieb · ausweichen!'},
  {clip:'Sweep',r:2.1,zeit:.55,s:.8,nach:1.2,ab:9,bis:9,treffer:.45,rat:'Zweiter Hieb!'}]},
 elite:{v:1.15,halt:1.95,liste:[{clip:'Attack',r:2.45,zeit:1.35,s:1.8,nach:1.5,ab:0,bis:2.2,treffer:.5,rat:'Schwerer Schlag · ausweichen!'}]},
};
const SEHEN=8.6,VERLIEREN=11.5,LEINE=13;

export function friedhofGegner(T,api){
 // ---- Wegfeld: Abstand zum Helden um alle Mauern herum, Felder von einem halben Meter ----
 const N=49,Z=.5,H=(N-1)/2,feld=new Float32Array(N*N),zu=new Uint8Array(N*N),reihe=new Int32Array(N*N*4);let mx=1e9,mz=1e9,alt=9,gueltig=false;
 const NACHBAR=[[1,0,1],[-1,0,1],[0,1,1],[0,-1,1],[1,1,1.414],[1,-1,1.414],[-1,1,1.414],[-1,-1,1.414]];
 function rechnen(q){
  mx=floor(q.x/Z)*Z+Z/2;mz=floor(q.z/Z)*Z+Z/2;alt=0;gueltig=true;feld.fill(1e6);zu.fill(2);
  const wand=k=>zu[k]===2?zu[k]=+api.versperrt(mx+(k%N-H)*Z,mz+(floor(k/N)-H)*Z):zu[k];
  let kopf=0,ende=0;for(const streng of [1,0])for(let i=-1;i<2&&(streng||!ende);i++)for(let j=-1;j<2;j++){const k=(H+j)*N+H+i;if(feld[k]<1e6||wand(k))continue;[hier.x,hier.z]=ort(k);if(streng&&!api.sicht(q,hier))continue;feld[k]=hypot(hier.x-q.x,hier.z-q.z)/Z;reihe[ende++]=k;}
  while(kopf<ende&&ende<reihe.length-8){const k=reihe[kopf++],i=k%N,j=floor(k/N),f=feld[k];
   for(const [a,b,l] of NACHBAR){const x=i+a,y=j+b;if(x<0||y<0||x>=N||y>=N)continue;const m=y*N+x;if(feld[m]<=f+l+.001||wand(m))continue;if(l>1&&(wand(j*N+x)||wand(y*N+i)))continue;feld[m]=f+l;reihe[ende++]=m;}}
 }
 const ort=k=>[mx+(k%N-H)*Z,mz+(floor(k/N)-H)*Z],hier={x:0,z:0},dort={x:0,z:0};
 function naechstes(a,q){ // Punkt, auf den er zulaufen soll, null = kein Weg
  if(!gueltig||alt>.3&&(Math.abs(q.x-mx)>.35||Math.abs(q.z-mz)>.35)||alt>1.2)rechnen(q);
  let i=Math.round((a.x-mx)/Z)+H,j=Math.round((a.z-mz)/Z)+H;if(i<1||j<1||i>=N-1||j>=N-1)return null;let k=j*N+i,best=null;
  if(feld[k]>=1e6){let m=1e6;for(const [x,y] of NACHBAR){const n=(j+y)*N+i+x;if(feld[n]<m){m=feld[n];k=n;}}if(m>=1e6)return null;best=k;}
  for(let s=0;s<6;s++){const x=k%N,y=floor(k/N);let n=-1,m=feld[k];for(const [u,v] of NACHBAR){const c=x+u,d=y+v;if(c<0||d<0||c>=N||d>=N)continue;const w=d*N+c;if(feld[w]<m){m=feld[w];n=w;}}if(n<0)break;
   [dort.x,dort.z]=ort(n);if(best!==null&&!api.sicht(a,dort))break;best=k=n;}
  if(best===null)best=k;[dort.x,dort.z]=ort(best);return dort;
 }
 // Ein Schritt in Richtung x, z. Gleitet an Wänden entlang und hält Abstand zu anderen.
 function schritt(g,x,z,weit,andere){
  const a=g.position;let dx=x-a.x,dz=z-a.z;const l=hypot(dx,dz);if(l<.02)return 0;dx/=l;dz/=l;
  for(const o of andere){if(o===g)continue;const ex=a.x-o.position.x,ez=a.z-o.position.z,e=hypot(ex,ez);if(e<1.05&&e>.01){dx+=ex/e*(1.05-e)*2.2;dz+=ez/e*(1.05-e)*2.2;}}
  const m=max(.001,hypot(dx,dz)),s=min(l,weit);dx=dx/m*s;dz=dz/m*s;
  if(!api.versperrt(a.x+dx,a.z+dz)){a.x+=dx;a.z+=dz;return s;}
  if(Math.abs(dx)>1e-4&&!api.versperrt(a.x+dx,a.z)){a.x+=dx;return Math.abs(dx);}
  if(Math.abs(dz)>1e-4&&!api.versperrt(a.x,a.z+dz)){a.z+=dz;return Math.abs(dz);}
  return 0;
 }
 function befreien(a){if(!api.versperrt(a.x,a.z))return;for(let r=.25;r<=3;r+=.25)for(let i=0;i<16;i++){const x=a.x+cos(i*Math.PI/8)*r,z=a.z+sin(i*Math.PI/8)*r;if(!api.versperrt(x,z)){a.x=x;a.z=z;return;}}}
 const frei=(z,a,q,dt)=>{z.pruef-=dt;if(z.pruef<=0){z.pruef=.12;z.sicht=api.sicht(a,q);}return z.sicht;};

 let laufend=0;const leute=[];
 function vorher(dt,gegner,b){alt+=dt;laufend=0;leute.length=0;for(const e of gegner)if(e&&e.life>0&&e.g.visible&&!e.chapter750){leute.push(e.g);if(e.wind)laufend++;}if(b)leute.push(b);}

 function beginne(e,z,h){
  e.wind=true;e.clock=h.zeit;e.move760=h.clip;e.reichweite82=h.r+(h.vor||0);e.clipDauer82=h.zeit/h.treffer;e.strike760={hint:h.rat,radius:h.r+(h.vor||0)*.6};z.h=h;z.weg=0;laufend++;api.laut(e,'windup');
 }
 const WURF={clip:'Attack',r:0,zeit:.8,nach:.8,treffer:.5,wurf:true,rat:'Wurf · aus dem Kreis!'};
 function ruhig(e){e.wind=false;e.recover541=false;e.strike760=null;e.clock=max(.35,e.clock);}
 function tick(e,dt){
  const g=e.g,a=g.position,q=api.held().position,z=e.weg82||=(befreien(a),{pruef:0,sicht:false,wach:0,h:null,weg:0,sprung:1.5}),A=HIEBE[e.elite?'elite':/^Alter/.test(e.name||'')?'alt':api.art(e)]||HIEBE.rotten;
  let dx=q.x-a.x,dz=q.z-a.z,d=hypot(dx,dz);const heim=hypot(a.x-e.x,a.z-e.z);e.clock-=dt;if(z.sprung>0)z.sprung-=dt;
  const sieht=frei(z,a,q,dt);if(d<SEHEN&&(sieht||z.wach>0)||e.hetze82>0)z.wach=3.5;else z.wach=max(0,z.wach-dt);
  const jagd=z.wach>0&&d<VERLIEREN&&heim<LEINE&&!api.amFeuer();
  if(e.wind){const h=z.h||A.liste[0];
   if(e.clock>h.zeit*.45)api.dreh(g,q.x,q.z,dt*.7);
   if(h.vor&&e.clock<.26&&z.weg<h.vor&&d>.95){const s=min(h.vor-z.weg,h.vor*dt/.24),w=g.rotation.y;const v=schritt(g,a.x+sin(w)*2,a.z+cos(w)*2,s,[]);z.weg+=v||9;dx=q.x-a.x;dz=q.z-a.z;d=hypot(dx,dz);}
   if(h.wurf){api.haltung.zaehl(1);if(e.clock<=0){api.laut(e,'attack');api.wurf(e,.9);e.wind=false;e.recover541=true;e.strike760=null;e.clock=h.nach;z.dann=0;}return d;}
   if(e.clock<=0){api.laut(e,'attack');const vorn=d<.4||(dx*sin(g.rotation.y)+dz*cos(g.rotation.y))/d>.45;
    if(d<h.r&&vorn&&api.sicht(a,q))api.schaden(e,h.s,a);
    e.wind=false;e.recover541=true;e.strike760=null;e.clock=h.nach;if(h.pause)z.sprung=h.pause*(.8+random()*.5);z.dann=h.dann&&random()<h.dann?.18:0;api.haltung?.nach(e);}
   return d;
  }
  if(e.recover541){if(z.dann>0&&(z.dann-=dt)<=0&&d<2.2&&sieht){z.dann=0;e.recover541=false;beginne(e,z,A.liste[1]);return d;}if(e.clock>0)return d;e.recover541=false;e.move760=null;}
  if(!jagd){ruhig(e);e.move760=null;if(heim>.8){const w=api.sicht(a,e)||hypot(q.x-e.x,q.z-e.z)>11?e:e;api.dreh(g,w.x,w.z,dt*.5);if(!schritt(g,w.x,w.z,dt*.75,leute)&&(z.fest=(z.fest||0)+dt)>2.5&&d>9){z.fest=0;a.x=e.x;a.z=e.z;befreien(a);}}return d;}
  const v=A.v*(e.hetze82>0?api.hetze:1);
  if(sieht){
   const p=api.haltung?.plan(e,dt,d,leute.length<3,laufend<2&&e.clock<=0);
   if(p?.wurf){api.dreh(g,q.x,q.z,dt);beginne(e,z,WURF);laufend--;api.haltung.zaehl(1);return d;}
   if(p){if(p.blick==='held')api.dreh(g,q.x*.6+p.x*.4,q.z*.6+p.z*.4,dt*.6);else api.dreh(g,p.x,p.z,dt);if(schritt(g,p.x,p.z,A.v*p.tempo*dt,leute)<A.v*p.tempo*dt*.2&&hypot(p.x-a.x,p.z-a.z)>.3)api.haltung.fest(e);return d;}
   api.dreh(g,q.x,q.z,dt);
   const vorn=d<.4?1:(dx*sin(g.rotation.y)+dz*cos(g.rotation.y))/d;
   if(e.clock<=0&&vorn>.86&&laufend<2&&api.treffbar())for(const h of A.liste)if(d>=h.ab&&d<=h.bis&&(!h.pause||z.sprung<=0)){beginne(e,z,h);return d;}
   if(d>A.halt)schritt(g,q.x,q.z,min(v*dt,d-A.halt+.02),leute);
   else if(d<.8)schritt(g,a.x-dx,a.z-dz,dt*1.2,leute);
  }else{const w=naechstes(a,q);if(w){api.dreh(g,w.x,w.z,dt);schritt(g,w.x,w.z,v*dt,leute);}}
  return d;
 }
 // Ruheloser und Aschenhetzer: gleiche Wege, eigene Angriffe (index.html, boss)
 const zb={pruef:0,sicht:false};
 function geh(g,tempo,dt){const a=g.position,q=api.held().position;befreien(a);if(frei(zb,a,q,dt)){schritt(g,q.x,q.z,tempo*dt,leute);return true;}const w=naechstes(a,q);if(w)schritt(g,w.x,w.z,tempo*dt,leute);return false;}
 return {tick,vorher,geh,feld:()=>feld,sichtB:()=>zb.sicht,naechstes};
}
