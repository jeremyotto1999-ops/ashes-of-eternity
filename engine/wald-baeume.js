// Bäume im Roten Wald: sechs Wuchsformen mit Rinde und Wurzeln, die Torbäume über dem Weg und die Geister.
//
// Geist: Steht ein Baum zwischen Kamera und Held, wird er weich durchscheinend und danach wieder fest. Früher löste er
// sich in ein Punktraster auf. Der echte Baum wird dafür aus seinem Bündel genommen und einzeln gezeichnet: erst nur die
// Tiefe, dann die Farbe. So sieht man nie Äste durch den eigenen Stamm.
const {sin,cos,PI,min,max,hypot,abs,exp}=Math;
export const NAHE=6,FERNE=2;   // Zahl der Wuchsformen am Weg und im Hintergrund

export function waldBaeume(T,{zeit}){
 const wuerfel=q=>()=>((q=(Math.imul(q,1664525)+1013904223)>>>0)/4294967296);

 // ---------- Rohr entlang einer Linie. Die Achsen drehen sich nicht mit, sonst verdreht sich die Rinde ----------
 function netz(){
  const p=[],uv=[],ix=[],ringe=[];
  return {
   rohr(pk,dicke,seiten,mal=1,spitze=true){
    const start=p.length/3,D=new T.Vector3(),E=new T.Vector3(1,0,0),F=new T.Vector3();let lang=0;
    pk.forEach((c,i)=>{const a=pk[max(0,i-1)],b=pk[min(pk.length-1,i+1)];D.set(b[0]-a[0],b[1]-a[1],b[2]-a[2]).normalize();
     if(!i&&abs(D.x)>.9)E.set(0,0,1);E.addScaledVector(D,-E.dot(D)).normalize();F.crossVectors(E,D);if(i)lang+=hypot(c[0]-pk[i-1][0],c[1]-pk[i-1][1],c[2]-pk[i-1][2]);
     ringe.push([p.length/3,seiten]);
     for(let k=0;k<=seiten;k++){const w=k/seiten*2*PI,R=dicke(i/(pk.length-1),w,c[1]),x=cos(w)*R,y=sin(w)*R;p.push(c[0]+E.x*x+F.x*y,c[1]+E.y*x+F.y*y,c[2]+E.z*x+F.z*y);uv.push(k/seiten*mal,lang*.62);}});
    const N=pk.length;for(let i=0;i<N-1;i++)for(let k=0;k<seiten;k++){const a=start+i*(seiten+1)+k,b=a+seiten+1;ix.push(a,b,a+1,a+1,b,b+1);}
    if(spitze){const c=pk[N-1],b=pk[N-2],m=p.length/3,o=start+(N-1)*(seiten+1),R=dicke(1,0,c[1])*(spitze===-1?-.8:1),l=hypot(c[0]-b[0],c[1]-b[1],c[2]-b[2])||1;p.push(c[0]+(c[0]-b[0])/l*R*1.6,c[1]+(c[1]-b[1])/l*R*1.6,c[2]+(c[2]-b[2])/l*R*1.6);uv.push(.5*mal,lang*.62+.1);for(let k=0;k<seiten;k++)ix.push(o+k,m,o+k+1);}
   },
   fertig(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(uv,2));g.setIndex(ix);g.computeVertexNormals();
    const n=g.attributes.normal;for(const [a,s] of ringe){const x=n.getX(a)+n.getX(a+s),y=n.getY(a)+n.getY(a+s),z=n.getZ(a)+n.getZ(a+s),l=hypot(x,y,z)||1;n.setXYZ(a,x/l,y/l,z/l);n.setXYZ(a+s,x/l,y/l,z/l);}return g;}};
 }
 // Stamm mit Wurzelanlauf: unten breit und in Rippen gezogen, jede Rippe läuft in eine Wurzel aus
 const anlauf=(R,schmal,rippen,ph,weit)=>(t,w,y)=>{const h=max(0,y),f=exp(-h*2.1),r=max(0,cos((w-ph)*rippen));return R*(1-schmal*t)*(1+weit*f*(.35+1.05*r*r)+.10*sin(w*3+h*1.7)*(1-f)+.05*sin(w*7-h*2.6));};
 function wurzeln(n,z,R,rippen,ph,ort,fern,weit=1,grob=false){
  for(let k=0;k<rippen;k++){const w=ph+k/rippen*2*PI,L=(1.35+1.75*z())*weit*(.7+R*1.1),pk=[],N=fern?3:grob?4:6;let a=w;
   for(let i=0;i<=N;i++){const t=i/N,d=R*.62+t*L;if(i>1)a+=(z()-.5)*.42;pk.push([ort[0]+cos(a)*d,max(-.16,(.30+R*.35)*(1-t)**2.4-.02-.13*t+.045*sin(t*9+k*2)*(1-t)),ort[1]+sin(a)*d]);}
   const dick=R*(.50+.16*z());n.rohr(pk,(t)=>dick*(1-.86*t),fern?3:grob?4:5,1);
   if(!fern&&!grob&&z()<.6){const s=pk[3],b=a+(z()<.5?-1:1)*(.7+.5*z()),l=L*.45;n.rohr([s,[s[0]+cos(b)*l*.5,s[1]*.5-.02,s[2]+sin(b)*l*.5],[s[0]+cos(b+.3)*l,-.13,s[2]+sin(b+.3)*l]],t=>dick*.42*(1-.8*t),4,1);}}
 }
 // ---------- Die Wuchsformen ----------
 //  0 krumm  1 Zwilling  2 gebeugt  3 gebrochen  4 alt und breit  5 schlank und gewunden
 const ART=[
  {h:[6.8,8.2],r:[.42,.54],neig:.22,wirr:.30,ast:[2,9],breit:1.15,rippen:6},
  {h:[6.4,7.6],r:[.36,.44],neig:.16,wirr:.28,ast:[2,9],breit:1.05,rippen:7,zwilling:true},
  {h:[6.0,7.0],r:[.44,.54],neig:.62,wirr:.26,ast:[3,9],breit:1.35,rippen:7},
  {h:[2.7,3.4],r:[.36,.44],neig:.10,wirr:.12,ast:[2,4],breit:.95,rippen:6,bruch:true},
  {h:[6.2,7.2],r:[.74,.90],neig:.12,wirr:.24,ast:[2,9],breit:1.5,rippen:9,alt:true},
  {h:[7.6,9.0],r:[.30,.38],neig:.20,wirr:.44,ast:[3,9],breit:.85,rippen:5}];
 // stufe 0: am Weg, 1: dieselbe Form ohne feine Zweige, 2: Hintergrund
 // Manche Krone wird vom Zufall her sehr dicht. Über 2100 Dreiecken wächst derselbe Baum noch einmal mit weniger Zweigen
 function form(nr,stufe=0,dicht=1){
  const A=ART[nr%6],z=wuerfel(5209+nr*7919),n=(a,b)=>a+(b-a)*z(),N=netz(),proben=[],fern=stufe===2;
  const merke=(a,b,ra,rb)=>{const l=hypot(b[0]-a[0],b[1]-a[1],b[2]-a[2]),m=Math.ceil(l/.24);for(let i=0;i<m;i++){const t=i/m;proben.push(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,ra+(rb-ra)*t);}};
  const zweig=(o,d,l,R,tief)=>{
   const S=stufe?[0,3,2][tief]:[0,5,3,2][tief],pk=[o],wirr=[0,.40,.52,.55][tief];let c=o,v=d.slice();
   for(let i=1;i<=S;i++){v=[v[0]+n(-wirr,wirr),v[1]+n(-wirr,wirr)*.8+(tief===1?.09:.05),v[2]+n(-wirr,wirr)];const L=hypot(...v);v=v.map(x=>x/L);c=[c[0]+v[0]*l/S,c[1]+v[1]*l/S,c[2]+v[2]*l/S];pk.push(c);
    if(tief<(stufe?2:3)&&(i>1||tief===2)){const k=tief===1?(i===3&&!stufe||stufe===1&&i===2?2:z()<dicht+.25?1:0):z()<.55*dicht?1:0;for(let j=0;j<k;j++){const w=n(0,6.283),q=[cos(w)*.75+v[0]*.8,n(-.10,.55)+v[1]*.6,sin(w)*.75+v[2]*.8],Q=hypot(...q);zweig(c,q.map(x=>x/Q),l*[0,.52,.55][tief]*n(.65,1.1),R*(1-i/S*.8)*.62,tief+1);}}}
   if(R>.035)for(let i=0;i<S;i++)merke(pk[i],pk[i+1],R*(1-.86*i/S),R*(1-.86*(i+1)/S));
   N.rohr(pk,(t,w)=>max(tief>2?.004:.008,R*(1-.9*t))*(tief===1?1+.12*sin(w*2+t*9):1),stufe===0&&tief===1?5:3,1,tief<2);};
  const stamm=(ort,neig,H,R,ph,weit)=>{
   const S=fern?6:stufe?8:11,w0=n(0,6.283),pk=[];let x=ort[0],y=-.18,q=ort[1],vx=cos(w0)*neig*.35,vz=sin(w0)*neig*.35;const ast=[];
   for(let i=0;i<=S;i++){pk.push([x,y,q]);const t=i/S,st=i<2?.16:(H-.16)/(S-1)*1.0;if(i>1){vx+=cos(w0)*neig*.12+n(-1,1)*A.wirr*.5;vz+=sin(w0)*neig*.12+n(-1,1)*A.wirr*.5;}const L=hypot(vx,1,vz);x+=vx/L*st;y+=st/L;q+=vz/L*st;
    if(i/S>=(A.ast[0]+1)/11&&i/S<=(A.ast[1]+2)/11&&i<S)ast.push([i,vx/L,1/L,vz/L]);}
   const schmal=A.bruch?.42:.72,d=anlauf(R,schmal,A.rippen,ph,weit);N.rohr(pk,d,fern?6:stufe?8:12,2,A.bruch?-1:true);for(let i=0;i<S;i++)merke(pk[i],pk[i+1],R*(1-schmal*i/S),R*(1-schmal*(i+1)/S));
   for(const [i,ax,ay,az] of ast){const m=A.zwilling||stufe?1:A.alt?(i%2?2:1):i%4===0?2:1;if(z()<(A.bruch?.35:.04))continue;for(let j=0;j<m;j++){const w=n(0,6.283),mi=.35,e=[cos(w)+ax*mi,n(-.05,.62)+ay*mi,sin(w)+az*mi],E=hypot(...e);zweig(pk[i],e.map(v=>v/E),H*.40*A.breit*n(.7,1.15)*(1-.35*i/S),R*(1-schmal*i/S)*n(.46,.62),1);}}
   // Abgebrochen: ein Kranz aus Splittern, an einer Seite hoch, an der anderen kurz
   if(A.bruch){const o=pk[S],Rb=R*(1-schmal),ws=n(0,6.283),K=stufe?5:11;for(let k=0;k<K;k++){const w=k/K*2*PI+n(-.2,.2),l=(.10+.62*max(0,cos(w-ws))**1.5)*n(.45,1.35)+.06,g=.80*Rb,q=n(-.05,.09);N.rohr([[o[0]+cos(w)*g,o[1]-.16,o[2]+sin(w)*g],[o[0]+cos(w)*(g+q*.4),o[1]+l*.45,o[2]+sin(w)*(g+q*.4)],[o[0]+cos(w+q)*(g+q),o[1]+l,o[2]+sin(w+q)*(g+q)]],t=>Rb*(.34+.10*sin(k*5.1))*(1-t*.95),3,1,false);}}
   wurzeln(N,z,R,A.rippen,ph,ort,fern,A.alt?1.25:1,stufe===1);return pk;};
  const R=n(...A.r),H=n(...A.h),ph=n(0,6);
  if(A.zwilling){stamm([-.20,0],.42,H,R,ph,1.25);stamm([.26,.10],.55,H*.86,R*.78,ph+1.3,1.0);}else stamm([0,0],A.neig,H,R,ph,A.alt?1.35:1.15);
  const g=N.fertig();if(g.index.count/3>(stufe?640:2100)&&dicht>.2){g.dispose();return form(nr,stufe,dicht*.8);}g.userData.proben=new Float32Array(proben);return g;
 }

 // ---------- Torbaum: zwei alte Bäume beidseits des Wegs, oben ineinander gewachsen ----------
 function tor(weite,hoch,saat){
  const z=wuerfel(911+saat*131),n=(a,b)=>a+(b-a)*z(),N=netz(),proben=[];
  const merke=(pk,R)=>{for(let i=0;i<pk.length-1;i++){const a=pk[i],b=pk[i+1],m=Math.ceil(hypot(a[0]-b[0],a[1]-b[1],a[2]-b[2])/.24);for(let k=0;k<m;k++){const t=k/m;proben.push(a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t,R*(1-.8*i/pk.length));}}};
  for(const s of [-1,1]){
   const R=s<0?.50:.42,H=hoch*(s<0?1.06:.98),ph=n(0,6),oz=s*.18,S=15,pk=[],rippen=7;
   for(let i=0;i<=S;i++){const t=i/S,a=t*PI*.60;pk.push([s*(weite*(1-.10*sin(t*PI))*cos(a)+.13*sin(t*11+ph)*t),-.18+(H+.18)*(sin(min(a,PI/2))**.82)-(a>PI/2?(a-PI/2)*.75:0),oz+.22*sin(t*6.5+ph)*t-s*.16*t]);}
   N.rohr(pk,anlauf(R,.80,rippen,ph,1.3),12,2);merke(pk,R);wurzeln(N,z,R,rippen,ph,[s*weite,oz],false,1.15);
   // Ein zweiter, dünnerer Stamm wächst aus demselben Fuß und schlingt sich um den ersten
   const q=pk.slice(1,13).map((c,i)=>{const w=ph+i*.62,g=R*(.98-.05*i);return [c[0]+cos(w)*g,c[1]+.02*i,c[2]+sin(w)*g];});N.rohr(q,(t,w,y)=>R*.40*(1-.72*t)*(1+.7*exp(-max(0,y)*2.4)),7,1);
   // Äste nach außen und oben: eine Krone, keine Röhre
   const ast=(o,d,l,D,tief)=>{const K=[5,3,2][tief],l2=[o];let c=o,v=d;for(let i=1;i<=K;i++){v=[v[0]+n(-.4,.4),v[1]+n(-.35,.4)+.05,v[2]+n(-.4,.4)];const L=hypot(...v);v=v.map(x=>x/L);c=[c[0]+v[0]*l/K,c[1]+v[1]*l/K,c[2]+v[2]*l/K];l2.push(c);if(tief<2&&i>1&&(!tief||z()<.7)){const w=n(0,6.283);ast(c,[cos(w)*.7+v[0]*.7,n(-.1,.5)+v[1]*.5,sin(w)*.7+v[2]*.7],l*n(.38,.58),D*(1-i/K*.8)*.6,tief+1);}}N.rohr(l2,t=>max(.007,D*(1-.88*t)),tief?3:5,1,!tief);if(!tief)merke(l2,D);};
   for(const [i,l] of [[5,1.5],[7,2.0],[8,1.5],[10,1.9],[12,1.4]]){const c=pk[i],w=n(-1.2,1.2)+(s>0?0:PI);ast(c,[cos(w)*.8,n(.25,.8),sin(w)*.8+(i%2?.4:-.4)],l*n(.8,1.15),R*(1-.8*i/S)*.55,0);}
   // Feine Wurzelfäden hängen herab, jeder anders lang, mit Knick
   for(let k=0;k<5;k++){const c=pk[6+(z()*9|0)],l=n(.25,.95),x=c[0]+n(-.12,.12),y=c[1]-.04,q=c[2]+n(-.14,.14);N.rohr([[x,y,q],[x+n(-.07,.07),y-l*.45,q+n(-.07,.07)],[x+n(-.14,.14),y-l,q+n(-.14,.14)]],t=>.020*(1-.8*t),3,1);}
  }
  const g=N.fertig();g.userData.proben=new Float32Array(proben);return g;
 }

 // ---------- Rinde ----------
 // Dunkel wie bisher, aber mit Platten und Rissen. Unten steigt ein Hauch Rot von den Blüten auf, der Mond zeichnet die Kante.
 const LICHT=`float r82=pow(1.-abs(dot(normal,normalize(vViewPosition))),3.);vec3 wn82=inverseTransformDirection(normal,viewMatrix);
  totalEmissiveRadiance+=vec3(.085,.060,.078)*r82+diffuseColor.rgb*vec3(.95,.055,.07)*exp(-max(0.,hoch82)*1.05)*(.55-.45*wn82.y)*.9+diffuseColor.rgb*vec3(.62,.55,.68)*(.6+.4*wn82.y);`;
 function schmuck(m,k,extra=''){m.onBeforeCompile=q=>{q.vertexShader=q.vertexShader.replace('#include <common>','#include <common>\nvarying float hoch82;').replace('#include <begin_vertex>','#include <begin_vertex>\nhoch82=position.y;');
   q.fragmentShader=q.fragmentShader.replace('#include <common>','#include <common>\nvarying float hoch82;')
    .replace('#include <map_fragment>','#include <map_fragment>\n diffuseColor.rgb*=mix(.34,1.,smoothstep(-.05,.75,hoch82));')
    .replace('#include <lights_fragment_end>','#include <lights_fragment_end>\n {float d82=max(reflectedLight.directDiffuse.r,max(reflectedLight.directDiffuse.g,reflectedLight.directDiffuse.b));reflectedLight.directDiffuse/=1.+max(0.,d82-.05)*9.;reflectedLight.directSpecular*=.35/(1.+d82*8.);}')
    .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n'+LICHT+extra);};m.customProgramCacheKey=()=>'waldrinde82'+k;return m;}
 const stoff=(b,mehr={})=>new T.MeshStandardMaterial({color:0x6d6166,map:b.rinde,normalMap:b.rindeN,normalScale:new T.Vector2(1.9,1.9),roughness:.90,...mehr});
 const rinde=b=>{const m=schmuck(stoff(b),'fest');m.name='Rinde';return m;};

 // ---------- Geister ----------
 const PLAETZE=5,NULL=new T.Matrix4().makeScale(0,0,0);let geister=[],plaene=[],pruef=0;
 function geisterBauen(wurzel,b){
  const tiefe=new T.MeshBasicMaterial({colorWrite:false,transparent:true,polygonOffset:true,polygonOffsetFactor:1,polygonOffsetUnits:2});tiefe.name='Geist, Tiefe';
  geister=Array.from({length:PLAETZE},()=>{const m=schmuck(stoff(b,{transparent:true,depthWrite:false}),'geist','\n diffuseColor.a*=mix(1.,.55+1.9*r82,smoothstep(1.,.3,opacity));');m.name='Geist';const leer=new T.BufferGeometry();leer.setAttribute('position',new T.Float32BufferAttribute([0,0,0,0,0,0,0,0,0],3));leer.setAttribute('normal',new T.Float32BufferAttribute([0,1,0,0,1,0,0,1,0],3));leer.setAttribute('uv',new T.Float32BufferAttribute([0,0,0,0,0,0],2));
   const a=new T.Mesh(leer,tiefe),c=new T.Mesh(leer,m);a.renderOrder=4;c.renderOrder=5;for(const o of [a,c]){o.matrixAutoUpdate=false;o.matrix.copy(NULL);o.frustumCulled=false;o.name='Baumgeist';o.userData.eigen82=o.userData.ohneSchatten82=true;wurzel.add(o);}return {a,c,leer,von:null,k:1};});
 }
 // plan: {g Geometrie, m Matrix, weg(an) nimmt den echten Baum heraus oder stellt ihn zurück, schatten}
 const planen=l=>{plaene=l.map(q=>{const P=q.g.userData.proben,w=new Float32Array(P.length),v=new T.Vector3(),k=q.m.getMaxScaleOnAxis();let x0=1e9,x1=-1e9,z0=1e9,z1=-1e9;for(let i=0;i<P.length;i+=4){v.set(P[i],P[i+1],P[i+2]).applyMatrix4(q.m);w[i]=v.x;w[i+1]=v.y;w[i+2]=v.z;w[i+3]=P[i+3]*k;x0=min(x0,v.x);x1=max(x1,v.x);z0=min(z0,v.z);z1=max(z1,v.z);}return {...q,w,x0,x1,z0,z1,vor:false};});};
 // Verdeckt der Baum den Helden? Kegel von der Kamera zu Brust und Kopf
 function davor(q,K,H){for(const h of [.15,.85]){const ax=H.x-K.x,ay=H.y+h-.5-K.y,az=H.z-K.z,L=ax*ax+ay*ay+az*az,w=q.w,rand=q.vor?.85:.60;for(let i=0;i<w.length;i+=4){const x=w[i]-K.x,y=w[i+1]-K.y,z=w[i+2]-K.z;if(x*x+y*y+z*z<(q.vor?7:5))return true;const t=(x*ax+y*ay+z*az)/L;if(t<.02||t>.965)continue;const r=w[i+3]+rand*t;if((x-ax*t)**2+(y-ay*t)**2+(z-az*t)**2<r*r)return true;}}return false;}
 function tick(dt,kamera,held){
  if(!geister.length)return;const K=kamera.position;
  if((pruef-=dt)<=0){pruef=.09;for(const q of plaene){if(q.x0>max(K.x,held.x)+1.2||q.x1<min(K.x,held.x)-1.2||q.z0>K.z+.5||q.z1<held.z-.2){q.vor=false;continue;}q.vor=davor(q,K,held);if(q.vor&&!q.geist){const g=geister.find(g=>!g.von);if(g){g.von=q;q.geist=g;g.k=1;for(const o of [g.a,g.c]){o.geometry=q.g;o.matrix.copy(q.m);o.matrixWorldNeedsUpdate=true;o.visible=true;}g.a.castShadow=!!q.schatten;q.weg(true);}}}}
  for(const g of geister){const q=g.von;if(!q){if(g.a.visible){g.a.visible=g.c.visible=false;}continue;}
   const ziel=q.vor?.27:1;g.k+=(ziel-g.k)*(1-exp(-dt*(q.vor?9:6)));if(!q.vor&&g.k>.985){q.weg(false);q.geist=null;g.von=null;g.a.castShadow=false;g.a.visible=g.c.visible=false;for(const o of [g.a,g.c])o.geometry=g.leer;}else g.c.material.opacity=g.k;}
 }
 function abbauen(){for(const g of geister){g.leer.dispose();}geister=[];plaene=[];}
 return {form,tor,rinde,geisterBauen,planen,tick,abbauen,NULL,get aktiv(){return geister.filter(g=>g.von).length;}};
}
