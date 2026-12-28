// Treffer-Effekte ab V. 0.9.48: gestreckte Funken, Rauchfetzen, Splitter und ein kurzer Schlagblitz statt runder Punkte.
// Höchstens zwei Zeichenaufrufe für alles zusammen: ein Topf aus Bildflächen (Licht und Rauch mischen sich darin) und ein Topf aus echten Splittern.
// Keine Lichter, keine Texturen. Ohne Treffer wird nichts gezeichnet.
const {sin,cos,random:R,min,max,sqrt,floor,hypot,exp}=Math;
// Anzeigefarben 0..1: Funke, heißer Kern, Rauch, Glimmen im Rauch
export const FARBEN={
 glut:{f:[1,.33,.055],h:[1,.80,.46],r:[.235,.215,.205],g:[.85,.20,.03]},      // normale Schläge: Glut und Asche
 blut:{f:[.98,.055,.06],h:[1,.52,.42],r:[.155,.030,.038],g:[.70,.03,.04]},     // Saren
 schatten:{f:[.40,.15,.86],h:[.72,.56,.92],r:[.060,.032,.115],g:[.30,.10,.64],blitz:.26},    // Assassine
 ernte:{f:[.30,.17,.50],h:[.58,.47,.74],r:[.050,.036,.078],g:[.15,.07,.26],blitz:.42},      // Seelenernte: Schatten, kaum Licht
 asche:{f:[.86,.66,.46],h:[1,.92,.80],r:[.270,.255,.245],g:[.30,.20,.13]},     // Gegner treffen, Stein, Staub
 jagd:{f:[.62,.70,.50],h:[.94,.98,.86],r:[.225,.225,.195],g:[.20,.17,.10]},      // Jäger: Stahl und Knochen, kühl
 wild:{f:[.95,.58,.22],h:[1,.91,.72],r:[.25,.22,.18],g:[.50,.27,.08]},      // Wildhüter: Knochen und Glutgold
 lanze:{f:[1,.72,.30],h:[1,.96,.82],r:[.26,.235,.195],g:[.60,.36,.12]},      // Aschenlanzer: heller Stahl und Goldglut
 grab:{f:[.20,.72,.47],h:[.78,1,.88],r:[.105,.165,.140],g:[.12,.42,.28]},      // Grabgrün
};
// Woraus der Getroffene besteht: Farbe der Splitter, Anteil Funken und Splitter
const STOFFE={eisen:{s:[.30,.31,.34],funken:1.25,splitter:.7},knochen:{s:[.60,.54,.44],funken:.8,splitter:1.25},stein:{s:[.32,.31,.30],funken:.8,splitter:1.4},holz:{s:[.27,.17,.10],funken:.7,splitter:1.4},panzer:{s:[.12,.085,.095],funken:.8,splitter:1.1},tuch:{s:[.22,.20,.19],funken:.7,splitter:.55},geist:{s:[.42,.44,.46],funken:.7,splitter:.35}};
export const WOVON={pilger:'tuch',ertrunkener:'tuch',namenlos:'knochen',glocke:'eisen',kriecher:'knochen',chor:'tuch',hueter:'eisen',torknecht:'eisen',gruftwacht:'eisen',spinnenbrut:'panzer',jaegerin:'panzer',seele:'geist',wurzeltraeger:'holz',dornhirsch:'holz',webmutter:'panzer',jaegermeister:'eisen',grossespinne:'panzer',soldat:'eisen',maske:'tuch',aschehund:'knochen',trommler:'eisen',ungesehen:'geist',hohler:'eisen',ysolde:'tuch',versunken:'tuch',schuetze:'eisen',fahne:'eisen',streitross:'eisen',kraehen:'tuch'};
export const HOEHE={spinnenbrut:.42,kriecher:.75,jaegerin:.95,webmutter:1.35,grossespinne:1.7,dornhirsch:1.35,wurzeltraeger:1.5,glocke:1.45,jaegermeister:1.6,hueter:1.45,aschehund:.8,trommler:1.3,hohler:1.6,ysolde:1.6,ysolde3:2.6,versunken:1.0,fahne:1.4,streitross:1.4,kraehen:1.5};

export function treffer(T,{scene,boden=()=>0}){
 const N=230,M=72,FUNKE=0,RAUCH=1,BLITZ=2,TROPFEN=3,FLECK=4,BOGEN=5;
 // ---- Bildflächen ----
 const geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));geo.setIndex([0,1,2,2,1,3]);geo.instanceCount=0;
 const at=(g,n,z,l)=>{const a=new T.InstancedBufferAttribute(new Float32Array(z*l),l);a.setUsage(T.DynamicDrawUsage);g.setAttribute(n,a);return a;};
 const aO=at(geo,'ort',N,4),aZ=at(geo,'zug',N,4),aF=at(geo,'farbe',N,4),aH=at(geo,'heiss',N,4),aW=at(geo,'werte',N,4);
 const mischung={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
 const mat=new T.ShaderMaterial({...mischung,side:T.DoubleSide,
  // ort.w Sorte, zug: Richtung und Größe, farbe.w Kraft, heiss.w Breite, werte: Alter 0..1, Zufall, Drehung, frei
  vertexShader:`attribute vec4 ort,zug,farbe,heiss,werte;varying vec2 q;varying vec4 vF,vW;varying vec3 vH;varying float vS;
  void main(){q=position.xy;vF=farbe;vH=heiss.rgb;vW=werte;vS=ort.w;vec4 A=viewMatrix*vec4(ort.xyz,1.);
   if(vS<.5||vS>2.5&&vS<3.5){vec4 B=viewMatrix*vec4(ort.xyz-zug.xyz,1.);vec2 d=A.xy-B.xy;float L=length(d);d=L>1e-4?d/L:vec2(0.,1.);vec4 m=mix(B,A,q.y*.5+.5);m.xy+=d*q.y*heiss.w*1.2+vec2(-d.y,d.x)*q.x*heiss.w;gl_Position=projectionMatrix*m;}
   else if(vS<1.5){float c=cos(werte.z),s=sin(werte.z);vec2 e=vec2(c*q.x-s*q.y,s*q.x+c*q.y);vec2 d=(viewMatrix*vec4(zug.xyz,0.)).xy;float L=length(d);if(L>1e-3){d/=L;float g=dot(e,d);e=e*.74+d*g*(.30+min(.75,L*.42));}A.xy+=e*zug.w;gl_Position=projectionMatrix*A;}
   else if(vS<2.5||vS>4.5){vec2 d=(viewMatrix*vec4(zug.xyz,0.)).xy;float L=length(d);d=L>1e-3?d/L:vec2(1.,0.);A.xy+=(d*q.x+vec2(-d.y,d.x)*q.y)*zug.w;A.z+=.35;gl_Position=projectionMatrix*A;}
   else{vec3 w=ort.xyz+vec3(zug.x*q.x-zug.z*q.y*.62,0.,zug.z*q.x+zug.x*q.y*.62)*zug.w;A=viewMatrix*vec4(w,1.);A.z+=.03;gl_Position=projectionMatrix*A;}}`,
  fragmentShader:`varying vec2 q;varying vec4 vF,vW;varying vec3 vH;varying float vS;
  float h2(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
  float n2(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h2(i),h2(i+vec2(1,0)),f.x),mix(h2(i+vec2(0,1)),h2(i+vec2(1,1)),f.x),f.y);}
  float fb(vec2 p){return n2(p)*.54+n2(p*2.07+5.3)*.30+n2(p*4.3+1.7)*.16;}
  void main(){float t=vW.x;
   if(vS<.5){ // Funke: heißer Kopf, der Schweif läuft spitz aus und kühlt ab
    float s=q.y*.5+.5,b=mix(.12,1.,pow(s,.8)),k=1.-abs(q.x)/b;if(k<=0.)discard;float kopf=smoothstep(1.,.93,s),i=pow(s,1.6)*kopf*vF.a;
    vec3 c=mix(vF.rgb,vH,smoothstep(.35,1.,k)*smoothstep(.45,1.,s)*(1.-t*.8));gl_FragColor=vec4(c*i*(.35*k+1.25*k*k),k*i*.25);}
   else if(vS<1.5){ // Rauchfetzen: reißt von außen auf, glimmt am Anfang in den Rissen
    float r=length(q);if(r>1.)discard;vec2 p=q*vec2(1.7,1.25)+vW.y*31.;p.y-=t*.8;float w=fb(p*.9+t*.5),n=fb(p+vec2(w,-w)*1.7),faden=1.-abs(2.*n-1.);float d=(1.-r*r)*.95+(n-.56)*2.9-t*.95;float a=smoothstep(.0,.85,d)*(.30+.70*smoothstep(.35,.95,faden));if(a<.008)discard;
    float hoch=fb(p+vec2(.10,.16)),licht=clamp(.5+(n-hoch)*3.2+q.y*.18,0.,1.);a*=vF.a*(1.-t*t);
    vec3 c=vF.rgb*(.42+1.05*licht);float glimm=pow(1.-t,4.)*smoothstep(.55,.95,faden)*a;gl_FragColor=vec4(c*a+vH*glimm*1.1,a);}
   else if(vS<2.5){ // Schlagblitz: kurzer Stern, längs der Schlagrichtung gestreckt
    float r=length(q);if(r>1.)discard;float w=atan(q.y,q.x),zack=pow(n2(vec2(w*2.6+vW.y*40.,vW.y*9.)),3.),auf=1.-t;float strahl=(1.-smoothstep(.0,.055*auf+.012,abs(q.y)))*(1.-abs(q.x));
    float kern=exp(-r*r*(20.+60.*t)),stern=zack*exp(-r*(3.4+6.*t))*1.5,ring=smoothstep(.10,.0,abs(r-(.18+.62*sqrt(t))))*auf*.22*(.4+1.2*n2(vec2(w*3.,vW.y*7.)));
    float i=(kern*2.1+stern*1.15+strahl*1.1+ring*.7)*auf*vF.a;vec3 c=mix(vF.rgb,vH,clamp(kern*1.6+strahl*.6*(1.-abs(q.x)),0.,1.));gl_FragColor=vec4(c*i,i*.18);}
   else if(vS<3.5){ // Tropfen
    float s=q.y*.5+.5,b=sqrt(max(0.,1.-pow(abs(s-.72)/(s>.72?.28:.72),2.)))*mix(.25,1.,s),k=1.-abs(q.x)/max(b,.01);if(k<=0.)discard;float a=smoothstep(0.,.35,k)*vF.a;gl_FragColor=vec4((vF.rgb+vec3(.30,.16,.15)*smoothstep(.6,1.,k)*smoothstep(.5,.8,s))*a,a);}
   else if(vS<4.5){ // Fleck am Boden
    float r=length(q),n=fb(q*2.2+vW.y*23.),a=smoothstep(.02,.22,1.-r-(n-.36)*1.25)*vF.a;if(a<.01)discard;gl_FragColor=vec4(vF.rgb*(.7+.6*n)*a,a);}
   else{ // Schnittbogen: schmale Sichel, die aufreißt
    vec2 p=vec2(q.x,q.y+.42*(q.x*q.x)-.16);float b=.10*(1.-q.x*q.x)*(1.-t*.7),k=1.-abs(p.y)/max(b,.001);float lauf=smoothstep(-1.2+3.2*t,-.6+3.2*t,q.x+1.2-t*.6);if(k<=0.)discard;
    float a=k*(1.-t)*vF.a*mix(1.,lauf,.0)*smoothstep(1.,.55,abs(q.x));gl_FragColor=vec4(mix(vF.rgb,vH,k*k)*a*1.3,a*.3);}
  }`});mat.name='Treffer Bild';
 const bild=new T.Mesh(geo,mat);bild.name='Treffer Bild';bild.frustumCulled=false;bild.renderOrder=9;bild.visible=false;
 // ---- Splitter: kantige Scherben mit eigener Drehung, ein einfaches festes Licht genügt ----
 const sg=new T.InstancedBufferGeometry();{const P=[[0,1,0],[.34,-.10,.12],[-.30,.05,.16],[.05,-.12,-.26],[.10,-.86,.05]],F=[[0,2,1],[0,1,3],[0,3,2],[4,1,2],[4,3,1],[4,2,3]],p=[],n=[],a=new T.Vector3(),b=new T.Vector3(),c=new T.Vector3();for(const f of F){a.set(...P[f[0]]);b.set(...P[f[1]]);c.set(...P[f[2]]);const m=b.clone().sub(a).cross(c.clone().sub(a)).normalize();if(m.dot(a.clone().add(b).add(c))<0)m.negate();for(const v of [a,b,c]){p.push(v.x,v.y,v.z);n.push(m.x,m.y,m.z);}}sg.setAttribute('position',new T.Float32BufferAttribute(p,3));sg.setAttribute('normal',new T.Float32BufferAttribute(n,3));}sg.instanceCount=0;
 const sO=at(sg,'ort',M,4),sQ=at(sg,'lage',M,4),sF=at(sg,'farbe',M,4),sH=at(sg,'heiss',M,3);
 const smat=new T.ShaderMaterial({side:T.DoubleSide,
  vertexShader:`attribute vec4 ort,lage,farbe;attribute vec3 heiss;varying vec3 vN,vF,vH;varying float vG;vec3 dr(vec3 v,vec4 k){return v+2.*cross(k.xyz,cross(k.xyz,v)+k.w*v);}
  void main(){vN=dr(normal,lage);vF=farbe.rgb;vH=heiss;vG=farbe.a*smoothstep(1.,-.3,position.y);gl_Position=projectionMatrix*viewMatrix*vec4(ort.xyz+dr(position*vec3(1.,1.,1.),lage)*ort.w,1.);}`,
  fragmentShader:`varying vec3 vN,vF,vH;varying float vG;void main(){vec3 n=normalize(vN);if(!gl_FrontFacing)n=-n;float l=.34+.80*max(0.,dot(n,normalize(vec3(.35,.8,.45))))+.25*max(0.,dot(n,normalize(vec3(-.7,.1,.5))));gl_FragColor=vec4(vF*l+vH*vG,1.);}`});smat.name='Treffer Splitter';
 const scherben=new T.Mesh(sg,smat);scherben.name='Treffer Splitter';scherben.frustumCulled=false;scherben.castShadow=false;scherben.visible=false;
 const g=new T.Group();g.name='Treffer';g.userData.beweglich=g.userData.ohneSchatten82=true;bild.userData.ohneSchatten82=scherben.userData.ohneSchatten82=true;g.add(bild,scherben);
 // ---- Töpfe ----
 const leer=()=>({t:0,l:1,s:0,x:0,y:0,z:0,vx:0,vy:0,vz:0,g:0,zieh:0,gr:.1,gr2:0,k:1,z1:0,dr:0,vd:0,f:null,h:null,b:null,auf:0}),B=Array.from({length:N},leer),S=Array.from({length:M},()=>({t:0,l:1,x:0,y:0,z:0,vx:0,vy:0,vz:0,gr:.05,q:new T.Quaternion(),ax:new T.Vector3(),w:0,f:null,h:null,heiss:0,b:0}));let iB=0,iS=0;
 const nimm=()=>{for(let i=0;i<N;i++){const a=B[(iB+i)%N];if(a.t<=0){iB=(iB+i+1)%N;return a;}}const a=B[iB];iB=(iB+1)%N;return a;};
 function stueck(s,x,y,z,o){const a=nimm();a.s=s;a.x=x;a.y=y;a.z=z;a.vx=o.vx||0;a.vy=o.vy||0;a.vz=o.vz||0;a.g=o.g||0;a.zieh=o.zieh||0;a.gr=o.gr;a.gr2=o.gr2??o.gr;a.k=o.k??1;a.l=a.t=o.l;a.f=o.f;a.h=o.h||o.f;a.z1=R();a.dr=R()*6.283;a.vd=(R()-.5)*(o.vd||0);a.b=null;a.auf=o.auf||0;return a;}
 const dreh=new T.Quaternion(),ax=new T.Vector3();
 function scherbe(x,y,z,vx,vy,vz,gr,f,h,heiss){const a=S[iS];iS=(iS+1)%M;a.x=x;a.y=y;a.z=z;a.vx=vx;a.vy=vy;a.vz=vz;a.gr=gr;a.f=f;a.h=h;a.heiss=heiss;a.l=a.t=.7+R()*.55;a.ax.set(R()-.5,R()-.5,R()-.5).normalize();a.w=(9+R()*16)*(R()<.5?1:-1);a.q.setFromAxisAngle(a.ax,R()*6.28);a.b=0;}
 // Streut um eine Richtung: r nach vorn, breit quer
 function wurf(dx,dz,breit,hoch){const w=(R()+R()-1)*breit,c=cos(w),s=sin(w);return [dx*c-dz*s,hoch,dx*s+dz*c];}
 // ---- Ein Treffer: ort = Fuß des Getroffenen, von = Fuß des Angreifers ----
 let seite=1;const round=x=>floor(x+R());
 function schlag(ort,{von=null,farbe='glut',stoff='tuch',hoehe=1.15,radius=.4,wucht=0,blut=null,tod=false,still=false}={}){
  const F=FARBEN[farbe]||FARBEN.glut,W=STOFFE[stoff]||STOFFE.tuch;let dx=von?ort.x-von.x:sin(R()*6.28),dz=von?ort.z-von.z:cos(R()*6.28),d=hypot(dx,dz)||1;dx/=d;dz/=d;seite=-seite;
  const y0=ort.y||0,x=ort.x-dx*radius*.75,z=ort.z-dz*radius*.75,y=y0+hoehe*(.92+R()*.16),m=still?.55:1,gross=1+.55*wucht+(tod?.25:0),qx=-dz*seite,qz=dx*seite; // qx,qz: quer zum Schlag, wechselt mit jedem Hieb die Seite
  // Blitz und Schnitt
  if(!still)stueck(BLITZ,x,y,z,{vx:qx+dx*.35,vy:.30,vz:qz+dz*.35,gr:.50*gross,gr2:.86*gross,l:.12+.04*wucht,k:F.blitz??1,f:F.f,h:F.h});
  stueck(BOGEN,x+dx*.1,y,z+dz*.1,{vx:qx*1.2+dx*.2,vy:(R()-.35)*.9,vz:qz*1.2+dz*.2,gr:.42*gross,gr2:.70*gross,l:.17,k:.95*m,f:F.f,h:F.h});
  // Funken: die meisten folgen der Klinge, einige spritzen zurück zur Kamera
  for(let i=round((13+10*wucht)*W.funken*m);i--;){const vor=R()<.72,q=wurf(vor?qx*.75+dx*.7:-dx,vor?qz*.75+dz*.7:-dz,1.05,0),v=(vor?5.6:3.3)*(.40+R()*1.05)*(1+.25*wucht);stueck(FUNKE,x,y,z,{vx:q[0]*v,vy:(R()*1.25-.25)*3.1,vz:q[2]*v,g:8.5,zieh:2.8,gr:.012+R()*.013,l:.24+R()*.38,k:1.5,f:F.f,h:F.h,auf:1});}
  // Glut, die noch kurz in der Luft steht
  for(let i=round((3+4*wucht)*m);i--;){const q=wurf(dx,dz,1.6,0),v=.5+R()*1.1;stueck(FUNKE,x+q[0]*.2,y+(R()-.4)*.4,z+q[2]*.2,{vx:q[0]*v,vy:.5+R()*1.1,vz:q[2]*v,g:-.5,zieh:1.4,gr:.0095+R()*.007,l:.5+R()*.65,k:1.1,f:F.f,h:F.h,vd:9});}
  // Rauchfetzen ziehen in Schlagrichtung ab
  for(let i=round((3+2.6*wucht+(tod?2:0))*max(.7,m));i--;){const q=wurf(dx*.8+qx*.5,dz*.8+qz*.5,.9,0),v=.7+R()*1.5;stueck(RAUCH,x+dx*.12,y+(R()-.5)*.35,z+dz*.12,{vx:q[0]*v,vy:.25+R()*.7,vz:q[2]*v,g:-.35,zieh:2.4,gr:(.12+R()*.08)*gross,gr2:(.42+R()*.26)*gross,l:.46+R()*.46,k:.9,vd:2.4,f:F.r,h:F.g});}
  for(let i=round((3+3.4*wucht+(tod?4:0))*W.splitter*m);i--;){const q=wurf(dx*.6+qx*.6,dz*.6+qz*.6,1.2,0),v=1.6+R()*2.6;scherbe(x,y+(R()-.5)*.3,z,q[0]*v,1.3+R()*2.6,q[2]*v,(.022+R()*.040)*(1+.35*wucht),W.s,F.g,R()<.4?.8:.15);}
  if(blut){for(let i=wucht>0?7:4;i--;){const q=wurf(dx+qx*.4,dz+qz*.4,.95,0),v=1.3+R()*2.1;stueck(TROPFEN,x+dx*.15,y-.05,z+dz*.15,{vx:q[0]*v,vy:.7+R()*1.5,vz:q[2]*v,g:9,zieh:.6,gr:.010+R()*.011,l:.34+R()*.25,k:.95,f:blut});}
   stueck(FLECK,ort.x+dx*.35,y0+.035,ort.z+dz*.35,{vx:dx,vz:dz,gr:.10,gr2:wucht>0?.42:.26,l:3.6,k:.55,f:blut.map(v=>v*.7)});}
 }
 // ---- Allgemeiner Ausbruch, ersetzt die alten runden Punkte: Farbe entscheidet, ob Glut oder Staub überwiegt ----
 const farben=new Map();
 function palette(hex){let p=farben.get(hex);if(p)return p;const r=(hex>>16&255)/255,g=(hex>>8&255)/255,b=(hex&255)/255,o=max(r,g,b,.01),u=min(r,g,b),satt=(o-u)/o,c=[r/o,g/o,b/o];
  p=satt>.42?{leucht:1,F:{f:c.map(v=>v*v*.92+.04),h:c.map(v=>.45+.55*v),r:c.map(v=>(.09+.20*v)*min(1,.45+o)),g:c.map(v=>v*v*.75)},s:c.map(v=>.12+.20*v)}
   :{leucht:0,F:{f:[.86,.62,.40],h:[1,.90,.76],r:[r,g,b].map(v=>.07+v*.42),g:[.26,.16,.09]},s:[r,g,b].map(v=>.10+v*.55)};if(farben.size>40)farben.clear();farben.set(hex,p);return p;}
 function ausbruch(ort,hex,n=14){const P=palette(hex),F=P.F,y=(ort.y||0)+.85,k=min(1.7,.55+n/22),L=P.leucht;
  if(n>=8)stueck(BLITZ,ort.x,y,ort.z,{vx:R()-.5,vy:.2,vz:R()-.5,gr:.32*k,gr2:.75*k,l:.13,k:L?.85:.4,f:F.f,h:F.h});
  for(let i=min(26,round(n*(L?.75:.28)));i--;){const w=R()*6.283,v=(1.4+R()*3.6)*(.7+.3*k);stueck(FUNKE,ort.x,y,ort.z,{vx:sin(w)*v,vy:.4+R()*3.6,vz:cos(w)*v,g:8,zieh:2.1,gr:.011+R()*.012,l:.28+R()*.42,k:L?1.4:.95,f:F.f,h:F.h,auf:1});}
  for(let i=min(12,2+round(n*(L?.16:.34)));i--;){const w=R()*6.283,v=.4+R()*1.5*k;stueck(RAUCH,ort.x+sin(w)*.18,y-(L?.1:.35)+(R()-.5)*.5,ort.z+cos(w)*.18,{vx:sin(w)*v,vy:.25+R()*.8,vz:cos(w)*v,g:-.3,zieh:2,gr:.16*k,gr2:(.44+R()*.26)*k,l:.5+R()*.5,k:.55,vd:2,f:F.r,h:F.g});}
  for(let i=min(14,round(n*(L?.12:.40)));i--;){const w=R()*6.283,v=1+R()*2.6;scherbe(ort.x,y-.2,ort.z,sin(w)*v,1.2+R()*2.8,cos(w)*v,.03+R()*.05,P.s,F.g,L?.8:0);}
 }
 let zahl=0;
 function tick(dt){
  let n=0;const o=aO.array,z=aZ.array,f=aF.array,h=aH.array,w=aW.array;
  // Erst Flecken und Rauch, darüber die Funken
  for(let lage=0;lage<2;lage++)for(const a of B){if(a.t<=0||(a.s===RAUCH||a.s===FLECK)!==!lage)continue;a.t-=dt;if(a.t<=0)continue;const t=1-a.t/a.l,br=exp(-a.zieh*dt),fest=a.s===BLITZ||a.s===BOGEN||a.s===FLECK;
   if(!fest){a.vx*=br;a.vz*=br;a.vy=a.vy*br-a.g*dt;if(a.vd&&a.s===FUNKE){a.vx+=sin(a.dr+t*a.vd*2)*dt*3;a.vz+=cos(a.dr*1.7+t*a.vd*2)*dt*3;}a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;a.dr+=a.vd*dt;
    if((a.auf||a.s===TROPFEN)&&a.vy<0){const u=boden(a.x,a.z)+.03;if(a.y<u){a.y=u;if(a.s===TROPFEN)a.t=min(a.t,.02);else{a.vy*=-.38;a.vx*=.6;a.vz*=.6;}}}}
   const i=n*4,gr=a.gr+(a.gr2-a.gr)*(a.s===FLECK?min(1,t*14):1-(1-t)*(1-t));let k=a.k,sx=a.vx,sy=a.vy,sz=a.vz,breit=a.gr;
   if(a.s===FUNKE){const zg=a.vd?.030:.050;sx*=zg;sy*=zg;sz*=zg;k*=t<.6?1:(1-t)/.4;if(a.vd)k*=.65+.35*sin(a.dr+t*60);}
   else if(a.s===TROPFEN){sx*=.022;sy*=.022;sz*=.022;}
   else if(a.s===RAUCH)k*=min(1,t*9);
   else if(a.s===FLECK){const l=hypot(sx,sz)||1;sx/=l;sz/=l;sy=0;k*=min(1,(1-t)*3);}
   o[i]=a.x;o[i+1]=a.y;o[i+2]=a.z;o[i+3]=a.s;z[i]=sx;z[i+1]=sy;z[i+2]=sz;z[i+3]=gr;f[i]=a.f[0];f[i+1]=a.f[1];f[i+2]=a.f[2];f[i+3]=k;h[i]=a.h[0];h[i+1]=a.h[1];h[i+2]=a.h[2];h[i+3]=breit;w[i]=t;w[i+1]=a.z1;w[i+2]=a.dr;w[i+3]=0;n++;}
  geo.instanceCount=n;bild.visible=n>0;if(n)for(const a of [aO,aZ,aF,aH,aW]){a.clearUpdateRanges?.();a.addUpdateRange?.(0,n*4);a.needsUpdate=true;}
  let m=0;for(const a of S){if(a.t<=0)continue;a.t-=dt;if(a.t<=0)continue;const u=boden(a.x,a.z)+a.gr*.35;a.vy-=11*dt;a.x+=a.vx*dt;a.y+=a.vy*dt;a.z+=a.vz*dt;if(a.y<u){a.y=u;if(a.vy<-1.1&&a.b<2){a.vy*=-.36;a.vx*=.55;a.vz*=.55;a.w*=.5;a.b++;}else{a.vy=0;a.vx*=.7;a.vz*=.7;a.w*=.6;}}
   dreh.setFromAxisAngle(a.ax,a.w*dt);a.q.premultiply(dreh);const t=1-a.t/a.l,s=a.gr*min(1,a.t/.22);sO.setXYZW(m,a.x,a.y,a.z,s);sQ.setXYZW(m,a.q.x,a.q.y,a.q.z,a.q.w);const q=a.heiss*max(0,1-t*2.4);sF.setXYZW(m,a.f[0],a.f[1],a.f[2],q);sH.setXYZ(m,a.h[0],a.h[1],a.h[2]);m++;}
  sg.instanceCount=m;scherben.visible=m>0;if(m)for(const a of [sO,sQ,sF,sH]){a.clearUpdateRanges?.();a.addUpdateRange?.(0,m*a.itemSize);a.needsUpdate=true;}
  zahl=n+m;
 }
 function leeren(){for(const a of B)a.t=0;for(const a of S)a.t=0;geo.instanceCount=sg.instanceCount=0;bild.visible=scherben.visible=false;}
 return {g,schlag,ausbruch,tick,leeren,da(){if(g.parent!==scene)scene.add(g);},get zahl(){return zahl;},
  probe(an,ort){this.da();if(an){schlag(ort,{wucht:1,blut:[.3,.03,.04]});tick(.001);}else leeren();}};
}
