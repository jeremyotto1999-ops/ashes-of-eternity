// Das Blut der Blutflut (V. 0.9.70 neu): zwei lebendige Blutarme aus Kern, losen Strängen und tastenden Enden, brechende Wellen, Fontänen, fallende Tropfen und Lachen.
// Arme, Tropfen, Wellen und Fontänen sind EIN Netz, dessen Form der Shader aus wenigen Punkten rechnet; dazu ein dunkler Hauch um die Arme und ein Netz für die Lachen.
// Drei Zeichnungen, keine Lichter. Alle Punkte stehen in der Welt.
const WELLEN=5,SAEULEN=7,LACHEN=9,HAUPT=8,KLAUE=5,FINGER=3,TROPFEN=56,STRAHLEN=6;   // Lache 0 ist der Saum, auf dem er steht
const PUNKTE=2*HAUPT+2*FINGER*KLAUE;
const RAUSCH=`float vh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
 float vn(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(vh(i),vh(i+vec3(1.,0.,0.)),f.x),mix(vh(i+vec3(0.,1.,0.)),vh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(vh(i+vec3(0.,0.,1.)),vh(i+vec3(1.,0.,1.)),f.x),mix(vh(i+vec3(0.,1.,1.)),vh(i+vec3(1.)),f.x),f.y),f.z);}\n`;
const FORM=`attribute vec4 teil;uniform vec4 aP[${PUNKTE}],wO[${WELLEN}],wR[${WELLEN}],wS[${WELLEN}],gO[${SAEULEN}],gR[${SAEULEN}],dO[${TROPFEN}],dR[${TROPFEN}];uniform vec3 aA[2];uniform float zeit,schein;
 varying vec3 vN,vV,vP,vF;varying vec4 vK; // vF: Ort im Strom, vK: Art, Lauf (Meter), Kamm, Rand
 float h1(float n){return fract(sin(n*91.7+3.1)*4375.5);}
 float wog(float x){return sin(x)*.55+sin(x*2.17+1.3)*.30+sin(x*4.31+.7)*.15;}
 vec4 kurve(int o,int z,float s){float x=clamp(s,0.,1.)*float(z-1);int i=int(min(floor(x),float(z-2)));float u=x-float(i);vec4 a=aP[o+max(i-1,0)],b=aP[o+i],c=aP[o+i+1],d=aP[o+min(i+2,z-1)];return .5*(2.*b+(c-a)*u+(2.*a-5.*b+4.*c-d)*u*u+(3.*b-a-3.*c+d)*u*u*u);}
 // Loser Strang: windet sich um den Kern, taucht ein und löst sich in Bögen ab
 vec3 strang(int arm,float k,float s){int o=arm*${HAUPT};vec4 m=kurve(o,${HAUPT},s);vec3 T0=normalize(kurve(o,${HAUPT},s+.03).xyz-kurve(o,${HAUPT},s-.03).xyz+1e-5),X=aA[arm]-T0*dot(aA[arm],T0);X=normalize(X+1e-4);vec3 B=cross(T0,X);
  float a=k*2.094+s*(5.+k*1.7)-zeit*(.55+.2*k)+wog(s*4.+k*3.+zeit*.7)*.8,R=m.w*(.60+1.25*pow(.5+.5*wog(s*8.-zeit*1.3+k*4.+float(arm)*2.),2.))*smoothstep(-.05,.12,s)*(1.-smoothstep(.86,1.,s)*.7);return m.xyz+(X*cos(a)+B*sin(a))*R;}
 // Welle: vorn die aufgerissene Lippe, dahinter der Rücken, der in einem Film auf dem Boden ausläuft
 vec3 welle(int n,float s,float t){vec4 O=wO[n],R=wR[n],S=wS[n];float phi=R.x+s*R.z,ring=step(3.1,R.z),e=mix(pow(max(0.,1.-s*s),.55),1.,ring),q=phi*max(.8,R.y),q1=mix(q*2.1,phi*3.,ring),q2=mix(q*5.3,phi*8.,ring),q3=mix(q*11.,phi*19.,ring);
  float ber=.62+R.w*1.6*sin(q1+zeit*1.6+S.w)+.20*sin(q2-zeit*3.1+S.w*2.)+.15*sin(q3*.73+zeit*4.3)+.10*sin(q3*1.61-zeit*5.)+ring*(.30*sin(phi*5.+S.w)*sin(phi*2.-zeit*1.1)-.06),fi=pow(.5+.5*sin(q3+S.w*3.+1.9*sin(q2*.6+zeit*2.)),2.),H=O.w*e*max(.22,ber),L=S.x*(.35+.65*e),f,y,u;
  if(t<.24){u=t/.24;f=mix(-3.6+.9*sin(q2+S.w),-1.35,u);y=.05*u*u;}
  else if(t<.54){u=(t-.24)/.30;f=-1.35*(1.-u)*(1.-.30*u);y=.05+.95*u*u*(3.-2.*u);}
  else{u=(t-.54)/.46;float a=1.5708-u*(1.5+1.8*fi),r=mix(.34,.24,u)*(1.+1.9*fi*u);f=cos(a)*r*1.35+.25*fi*u;y=.70+sin(a)*.30-.30*(1.-fi)*u-.22*u*u;}
  vec2 d=vec2(sin(phi),cos(phi))*(R.y+f*L);return vec3(O.x+d.x,O.y+.03+y*H,O.z+d.y);}
 // Fontäne: jeder Strahl ist eine Wurfbahn. t=1 ist das Blut, das zuerst losflog
 vec4 strahl(int n,float j,float t){vec4 O=gO[n],G=gR[n];float T=G.w*.98,tau=G.y*G.w,sa=G.z+j*7.3,z=step(.5,j),st=.10*h1(sa+2.)*T*z,al=mix(max(0.,tau-st-T*(.26+.2*h1(sa+4.))),max(0.,tau-st),t),g=8.*O.w/(T*T),v=4.*O.w/T*mix(1.,.55+.38*h1(sa),z),ph=(j+.7*h1(sa+1.))*1.2566+G.z,wt=mix(.06,.35+.85*h1(sa+5.),z)*G.x*4.4/T;
  vec3 p=O.xyz+vec3(sin(ph),0.,cos(ph))*(G.x*.30*z+wt*al)+vec3(0.,v*al-.5*g*al*al-.04,0.);p.xz+=.035*vec2(sin(al*23.+sa),cos(al*19.+sa))*min(1.,al*6.);
  float perl=mix(1.,.30+1.25*pow(.5+.5*sin(t*(15.+7.*h1(sa+6.))-zeit*2.+sa),1.4),smoothstep(.05,.45,al/T));return vec4(p,G.x*mix(.17,.115,z)*(1.15-.55*al/T)*perl*step(1e-3,tau-st));}
 void main(){int art=int(teil.x+.5),n=int(teil.y+.5);float s=teil.z,t=teil.w,r;vec3 p,N,m0,T0,X,B;vK=vec4(teil.x,0.,0.,0.);vF=vec3(0.);
  if(art==0){int o=n<2?n*${HAUPT}:${2*HAUPT}+(n-2)*${KLAUE},z=n<2?${HAUPT}:${KLAUE},arm=n<2?n:(n-2)/${FINGER};if(aP[o].w<.004){gl_Position=vec4(2.,2.,2.,1.);return;}
   vec4 m=kurve(o,z,s),a=kurve(o,z,s-.035),b=kurve(o,z,s+.035);T0=normalize(b.xyz-a.xyz+1e-5);X=aA[arm]-T0*dot(aA[arm],T0);X=normalize(X+1e-4);B=cross(T0,X);float lauf=s*(n<2?3.4:.8),fn=float(n);
   // Schübe steigen im Kern auf, dazwischen wird er dünn. Nie rund, nie gleichmäßig
   float sch=wog(lauf*2.3-zeit*2.1+fn*2.6),w3=wog(t+lauf*1.7+zeit*.6+fn),w4=sin(2.*t-lauf*2.6+zeit*1.3+fn);r=m.w*(1.04+.46*sch+.24*w3+.20*w4+.16*sin(lauf*9.-zeit*4.+3.*w3));
   vec3 q=X*cos(t)+B*sin(t),ta=-X*sin(t)+B*cos(t);float dl=max(.05,distance(a.xyz,b.xyz)),st=(b.w-a.w)/dl-m.w*.42*cos(lauf*2.3-zeit*2.1+fn*2.6)*1.6;N=normalize(q-T0*clamp(st,-1.,1.)-ta*.36*cos(2.*t-lauf*2.6+zeit*1.3+fn));
   p=m.xyz+q*r*(schein>.5?2.1:1.);if(schein>.5)N=q;vF=vec3(cos(t)*.55,lauf*1.1-zeit*1.1,sin(t)*.55+fn*3.);vK.yzw=vec3(lauf,0.,s);}
  else if(art==4){int arm=n/3;float k=float(n-arm*3);if(aP[arm*${HAUPT}].w<.004){gl_Position=vec4(2.,2.,2.,1.);return;}m0=strang(arm,k,s);T0=normalize(strang(arm,k,s+.02)-strang(arm,k,s-.02)+1e-5);X=normalize(cross(T0,vec3(.31,.2,.93)));B=cross(T0,X);
   r=aP[arm*${HAUPT}+2].w*(.40+.30*wog(s*19.-zeit*3.4+k*2.))*(1.-.45*s)*smoothstep(0.,.04,s)*(1.-smoothstep(.95,1.,s));vec3 q=X*cos(t)+B*sin(t);N=q;p=m0+q*r;vF=vec3(cos(t)*.3,s*3.6-zeit*1.5,sin(t)*.3+k*5.);vK.yzw=vec3(s*3.4,0.,s);}
  else if(art==3){vec4 O=dO[n],D=dR[n];if(O.w<.001){gl_Position=vec4(2.,2.,2.,1.);return;}float v=length(D.xyz);T0=D.w>.01?vec3(0.,1.,0.):D.xyz/max(.01,v);X=normalize(cross(T0,vec3(.31,.2,.93)));B=cross(T0,X);float lang=D.w>.01?mix(.8,.10,D.w):1.+min(2.6,v*.34),breit=D.w>.01?1.+.85*D.w*(1.+.22*sin(t*3.+float(n))+.14*sin(t*5.+float(n)*2.)):1./sqrt(1.+min(2.6,v*.34)*.5),x=-cos(s*3.1416),sp=sin(s*3.1416)*mix(1.,.42+.70*s,step(D.w,.01));
   vec3 q=X*cos(t)+B*sin(t);p=O.xyz+(T0*x*lang+q*sp*breit)*O.w;N=normalize(q*sp/breit+T0*x/lang);vF=vec3(q.xz,s*2.+float(n));vK.w=.5;}
  else if(art==2){if(gO[n].w<.012){gl_Position=vec4(2.,2.,2.,1.);return;}float j=floor(s);vec4 m=strahl(n,j,t),a=strahl(n,j,t-.02),b=strahl(n,j,t+.02);T0=normalize(b.xyz-a.xyz+vec3(0.,1e-4,0.));X=normalize(cross(T0,vec3(.31,.2,.93)));B=cross(T0,X);float w=(s-j)*6.28319/.98;r=m.w*sqrt(max(0.,1.-pow(abs(2.*t-1.),6.)))*step(gO[n].y-.12,m.y);vec3 q=X*cos(w)+B*sin(w);N=q;p=m.xyz+q*r;vF=vec3(cos(w)*.4,t*2.6-zeit*2.,sin(w)*.4+j*3.);vK.yzw=vec3(t,0.,.5);}
  else{if(wO[n].w<.012){gl_Position=vec4(2.,2.,2.,1.);return;}p=welle(n,s,t);vec3 a=welle(n,s+.010,t),b=welle(n,s,t+.018);if(t>.98)b=p*2.-welle(n,s,t-.018);N=normalize(cross(a-p,b-p)+vec3(0.,1e-6,0.));if(schein<.5&&N.y<0.&&t<.54)N=-N;
   float phi=wR[n].x+s*wR[n].z;vF=vec3(sin(phi)*wR[n].y,t*2.2-zeit*.9,cos(phi)*wR[n].y);vK.yzw=vec3(s*step(wR[n].z,3.1),smoothstep(.40,.56,t)*(1.-smoothstep(.60,.80,t))*wS[n].y,t);}
  vec4 mv=viewMatrix*vec4(p,1.);vN=(viewMatrix*vec4(N,0.)).xyz;vV=-mv.xyz;vP=p;gl_Position=projectionMatrix*mv;}`;
// Venöses Blut: fast schwarz, wo es dick ist, dunkelrot, wo Licht hindurchfällt, dunkle Kante zum Umfeld. Glanz nur als schmale, wandernde Streifen
const BLUT=`varying vec3 vN,vV,vP,vF;varying vec4 vK;uniform float zeit,hell;uniform vec3 obenV;
 void main(){float dick=1.,wl=vK.x>.5&&vK.x<1.5?1.:0.;
  if(vK.x>.5&&vK.x<1.5){float t=vK.w,a=vn(vF*vec3(3.4,1.6,3.4)),b=vn(vF*vec3(9.,3.6,9.)+7.),g=a*.46+b*.34+vn(vF*vec3(21.,9.,21.))*.20,weg=mix(.72,.18,smoothstep(.0,.24,t))+.80*smoothstep(.60,1.,t)+.5*smoothstep(.72,1.,abs(vK.y))-.12;if(g<weg)discard;dick=smoothstep(0.,.16,g-weg);}
  vec3 N=normalize(vN),V=normalize(vV);if(dot(N,V)<0.)N=-N;
  vec3 q=vF*mix(3.1,4.6,wl);float w1=vn(q*vec3(1.,.55,1.)),w2=vn(q*vec3(2.3,1.2,2.3)+w1*1.6+11.),w3=vn(q*vec3(1.1,.6,1.1)+w1+23.);
  float w4=vn(q*vec3(5.7,2.6,5.7)+w2*2.),w5=vn(q*vec3(6.3,3.1,6.3)+w3*2.+31.);N=normalize(N+(vec3(w1,w2,w3)-.5)*mix(.85,1.5,wl)+(vec3(w4,w5,w4*w5*2.)-.5)*mix(.42,.95,wl));float nv=clamp(dot(N,V),0.,1.);
  vec3 L=normalize(obenV+vec3(-.40,.10,.45));float licht=max(0.,dot(N,L)),tief=smoothstep(.34,.70,w1*.55+w2*.45);
  vec3 c=mix(vec3(.034,.0016,.0028),vec3(.215,.0070,.0110),tief)*(.26+1.15*licht);
  c+=vec3(.30,.010,.012)*(1.-dick)*(.35+licht)*.55;                                     // dünner Saum: Licht fällt hindurch
  c+=vec3(.20,.006,.008)*pow(max(0.,dot(N,-normalize(L+V*.4))+.35),2.)*.35;
  c+=vec3(.26,.010,.012)*vK.z*smoothstep(.42,.75,w2)*hell;
  c*=mix(.14,1.,smoothstep(.06,.46,nv));                                                // dunkle Kante
  vec3 R=reflect(-V,N);float e=dot(R,obenV),qx=dot(R,normalize(cross(obenV,vec3(0.,0.,1.))));
  float band=smoothstep(.60,.74,e)*(1.-smoothstep(.84,.97,e))*smoothstep(.30,.62,vn(vec3(qx*3.4+vF.x,e*2.,vF.y*1.3))),fern=smoothstep(-.10,.55,e)*.055;
  c+=vec3(.46,.38,.38)*(band*.26+fern)*(.10+.9*pow(1.-nv,1.4))*smoothstep(.02,.30,nv);
  vec3 H=normalize(V+L);float h=max(0.,dot(N,H));c+=vec3(1.,.84,.80)*(smoothstep(.990,.9992,h)*mix(.66,.50,wl)+pow(h,30.)*.030);
  gl_FragColor=vec4(c,1.);}`;
// Dunkler Hauch: trennt die Arme vom roten Laub, ohne etwas aufzuhellen
const HOF=`varying vec3 vN,vV,vP,vF;varying vec4 vK;uniform float zeit,hell;
 void main(){float nv=abs(dot(normalize(vN),normalize(vV))),n=vn(vP*3.+vec3(0.,-zeit*.8,0.)),al=pow(nv,2.2)*(.35+.75*n)*.52*smoothstep(.0,.4,vK.y)*(1.-smoothstep(.9,1.,vK.w));gl_FragColor=vec4(vec3(.010,.0008,.0014)*al,al);}`;
// Lache: dunkler Spiegel mit zähen Ringen, der Rand frisst sich unregelmäßig vor
const LACHE_V=`attribute vec3 ort;uniform vec4 lZ[${LACHEN}];uniform vec2 saum;varying vec2 vL,vO;varying vec4 vZ;varying vec3 vP;void main(){vL=ort.xy;vO=ort.z<.5?saum:vec2(0.);vZ=lZ[int(ort.z+.5)];vP=position;gl_Position=vZ.x<.01?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(position,1.);}`;
const LACHE_F=`varying vec2 vL,vO;varying vec4 vZ;varying vec3 vP;uniform float zeit,hell;uniform vec3 auge; // vZ: Größe 0..1, Deckung, Saat, Erregung
 float dicke(vec2 l){float r=length(l);l+=vO;float g=vn(vec3(l*2.1,vZ.z))*.60+vn(vec3(l*5.2,vZ.z+3.))*.28+vn(vec3(l*13.,vZ.z+9.))*.12,tropf=smoothstep(.70,.80,vn(vec3(l*7.5,vZ.z+20.)))*(1.-smoothstep(.72,.98,r/max(.01,vZ.x)));return max(vZ.x*(.44+.62*g)-r,tropf*.10-.02);}
 float hoehe(vec2 l,float er){float r=length(l),n=vn(vec3(vP.xz*2.6,zeit*.5))*.7+vn(vec3(vP.xz*6.5,zeit*.9+4.))*.3;return n*(.16+.35*er)+sin(r*26.-zeit*(3.+9.*er))*.035*(.35+3.*er)*exp(-r*1.2);}
 void main(){float d=dicke(vL);if(d<.004)discard;float er=vZ.w,e=.012;vec2 ex=vec2(e,0.),ey=vec2(0.,e);
  float dx=dicke(vL+ex)-d,dy=dicke(vL+ey)-d,wulst=1.-smoothstep(.0,.075,d); // am Rand steht das Blut wie ein Wulst
  float h0=hoehe(vL,er);vec2 dh=vec2(dFdx(h0),dFdy(h0));vec3 px=dFdx(vP),py=dFdy(vP);vec3 N=normalize(vec3(-dx/e*wulst*1.5,1.,-dy/e*wulst*1.5));
  vec3 rx=cross(py,vec3(0.,1.,0.)),ry=cross(vec3(0.,1.,0.),px);float det=dot(px,rx);N=normalize(N-(sign(det)*(dh.x*rx+dh.y*ry))/max(1e-5,abs(det))*.55);if(N.y<0.)N=-N;
  vec3 V=normalize(auge-vP),L=normalize(vec3(-.45,.75,.40)),R=reflect(-V,N);float nv=clamp(dot(N,V),0.,1.),li=max(0.,dot(N,L)),tief=smoothstep(.0,.16,d),strom=vn(vec3(vP.xz*2.2+vZ.z,zeit*.25));
  vec3 c=mix(vec3(.135,.0040,.0070),vec3(.040,.0010,.0026),tief)*(.55+.8*li)*(.75+.6*strom);
  c*=.62+.38*tief;c+=vec3(.26,.008,.010)*smoothstep(.52,.85,vn(vec3(vP.xz*2.4+strom*1.6,zeit*.35+7.)))*(.05+.55*er)*hell;
  float wolk=vn(vec3(R.xz/max(.25,R.y)*1.7,1.))*.6+vn(vec3(R.xz/max(.25,R.y)*4.1,5.))*.4,fr=.055+.62*pow(1.-nv,4.);c+=vec3(.46,.42,.45)*smoothstep(.25,.80,wolk)*fr*1.25;
  float hh=max(0.,dot(N,normalize(V+L)));c+=vec3(1.,.82,.78)*(pow(hh,160.)*.75+pow(hh,26.)*.05);
  gl_FragColor=vec4(c,smoothstep(.004,.022,d)*.96*vZ.y);}`;
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},kl=(v,a,b)=>Math.max(a,Math.min(b,v)),zf=Math.random;
// Haltungen der Arme, je acht Punkte: x nach außen, y hoch, z nach vorn (Meter der Figur). Die zweite Fassung gehört dem anderen Arm: nie spiegelgleich
export const ARME={
 ruhe:[[.50,-.20,-.34],[.88,.14,-.50],[1.18,.58,-.42],[1.06,1.10,-.16],[.80,1.54,-.20],[.90,1.98,-.10],[1.22,2.16,.20],[1.44,1.92,.50]],
 ruhe2:[[.58,-.20,-.06],[1.02,.02,-.32],[1.46,.30,-.34],[1.66,.76,-.06],[1.42,1.12,.20],[1.08,1.06,.44],[.98,.76,.70],[1.18,.52,.94]],
 lauf:[[.50,-.20,-.46],[.80,.14,-.86],[1.10,.50,-1.18],[.98,.96,-1.34],[.72,1.34,-1.44],[.86,1.70,-1.60],[1.14,1.82,-1.86],[1.36,1.60,-2.16]],
 lauf2:[[.56,-.20,-.30],[.92,.04,-.78],[1.30,.26,-1.20],[1.42,.62,-1.52],[1.16,.92,-1.72],[.86,.86,-1.96],[.82,.60,-2.26],[1.04,.42,-2.56]],
 hoch:[[.62,-.20,-.28],[1.10,.34,-.40],[1.40,.92,-.36],[1.30,1.52,-.14],[1.02,2.04,-.10],[1.10,2.52,.06],[1.44,2.76,.30],[1.74,2.58,.62]],
 hoch2:[[.70,-.20,-.10],[1.24,.22,-.18],[1.66,.70,-.20],[1.74,1.26,-.02],[1.44,1.70,.10],[1.24,2.10,.28],[1.40,2.40,.56],[1.72,2.36,.86]],
 vor:[[.56,-.20,.06],[.90,.24,.04],[1.12,.72,.16],[1.02,1.18,.46],[.78,1.34,.90],[.66,1.10,1.30],[.52,.74,1.62],[.30,.46,1.90]],
 huelle:[[.52,-.20,.04],[.80,.28,.10],[.86,.84,.16],[.66,1.36,.22],[.34,1.76,.16],[-.02,1.96,.02],[-.30,1.80,-.16],[-.46,1.48,-.20]],
 huelle2:[[.56,-.20,-.04],[.84,.22,-.14],[.80,.72,-.24],[.56,1.16,-.26],[.22,1.52,-.18],[-.14,1.70,.04],[-.44,1.52,.22],[-.60,1.16,.24]],
 // auf dem Feld: weit ausgeholt, zugeschlagen
 weit:[[1.50,-.25,-.10],[1.94,.38,-.20],[2.16,1.02,-.12],[1.98,1.66,.04],[1.66,2.16,-.02],[1.50,2.62,.08],[1.18,2.86,.26],[.86,2.60,.40]],
 weit2:[[1.40,-.25,.16],[1.76,.26,.26],[2.10,.76,.22],[2.22,1.36,.04],[1.92,1.84,-.12],[1.52,2.04,-.10],[1.14,1.96,.06],[.92,1.62,.20]],
 zu:[[1.32,-.25,-.10],[1.70,.40,-.22],[1.62,1.10,-.16],[1.20,1.62,.02],[.70,1.58,.12],[.30,1.10,.12],[.04,.52,.04],[-.12,.10,-.08]],
 zu2:[[1.28,-.25,.40],[1.76,.08,.62],[1.84,.40,.38],[1.48,.62,.06],[1.02,.58,-.16],[.56,.42,-.22],[.16,.26,-.06],[-.16,.12,.20]]};
const DICK=[.175,.140,.140,.128,.132,.114,.086,.030];
export function flutBlut(T){
 const v4=n=>[...Array(n)].map(()=>new T.Vector4()),V=()=>new T.Vector3(),u={aP:{value:v4(PUNKTE)},aA:{value:[V(),V()]},wO:{value:v4(WELLEN)},wR:{value:v4(WELLEN)},wS:{value:v4(WELLEN)},gO:{value:v4(SAEULEN)},gR:{value:v4(SAEULEN)},dO:{value:v4(TROPFEN)},dR:{value:v4(TROPFEN)},zeit:{value:0},hell:{value:1},obenV:{value:new T.Vector3(0,1,0)}};
 function netz(grob){const p=[],ix=[],marken=[],g=(art,nr,m,n,a0,a1,b0,b1)=>{const o=p.length/4;for(let i=0;i<=m;i++)for(let j=0;j<=n;j++)p.push(art,nr,a0+(a1-a0)*i/m,b0+(b1-b0)*j/n);for(let i=0;i<m;i++)for(let j=0;j<n;j++){const b=o+i*(n+1)+j,c=b+n+1;ix.push(b,c,b+1,b+1,c,c+1);}},P2=Math.PI*2;
  for(let i=0;i<2;i++)g(0,i,grob?14:44,grob?11:13,0,1,0,P2);
  if(!grob){for(let i=2;i<2+2*FINGER;i++)g(0,i,12,7,0,1,0,P2);for(let i=0;i<6;i++)g(4,i,38,6,0,1,0,P2);for(let i=0;i<TROPFEN;i++)g(3,i,5,8,0,1,0,P2);marken.push(ix.length);
   for(let i=0;i<WELLEN;i++)g(1,i,128,16,-1,1,0,1),marken.push(ix.length);for(let i=0;i<SAEULEN;i++){for(let j=0;j<STRAHLEN;j++)g(2,i,6,20,j,j+.98,0,1);marken.push(ix.length);}}
  const e=new T.BufferGeometry();e.setAttribute('teil',new T.Float32BufferAttribute(p,4));e.setAttribute('position',new T.Float32BufferAttribute(new Float32Array(p.length/4*3),3));e.setIndex(ix);e.userData.marken=marken;return e;}
 const leib=new T.Mesh(netz(false),new T.ShaderMaterial({uniforms:{...u,schein:{value:0}},vertexShader:FORM,fragmentShader:RAUSCH+BLUT,side:T.DoubleSide}));
 const hof=new T.Mesh(netz(true),new T.ShaderMaterial({uniforms:{...u,schein:{value:1}},vertexShader:FORM,fragmentShader:RAUSCH+HOF,transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation}));
 const N=9,lg=new T.BufferGeometry(),lo=[],li=[];for(let l=0;l<LACHEN;l++){const o=l*N*N;for(let i=0;i<N;i++)for(let j=0;j<N;j++)lo.push(i/(N-1)*2-1,j/(N-1)*2-1,l);for(let i=0;i<N-1;i++)for(let j=0;j<N-1;j++){const b=o+i*N+j,c=b+N;li.push(b,b+1,c,b+1,c+1,c);}}
 const lp=new T.Float32BufferAttribute(new Float32Array(lo.length),3);lg.setAttribute('ort',new T.Float32BufferAttribute(lo,3));lg.setAttribute('position',lp);lg.setIndex(li);
 const lu={saum:{value:new T.Vector2()},lZ:{value:v4(LACHEN)},zeit:u.zeit,hell:u.hell,auge:{value:V()}},lachen=new T.Mesh(lg,new T.ShaderMaterial({uniforms:lu,vertexShader:LACHE_V,fragmentShader:RAUSCH+LACHE_F,transparent:true,depthWrite:false,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3}));
 leib.name=leib.material.name='Blutflut Blut';hof.name=hof.material.name='Blutflut Schein';lachen.name=lachen.material.name='Blutflut Lachen';hof.renderOrder=-1;lachen.renderOrder=1;
 for(const m of [leib,hof,lachen]){m.frustumCulled=false;m.castShadow=m.receiveShadow=false;m.userData.ohneSchatten82=true;}
 leib.onBeforeRender=(r,s,cam)=>u.obenV.value.set(0,1,0).transformDirection(cam.matrixWorldInverse);lachen.onBeforeRender=(r,s,cam)=>lu.auge.value.setFromMatrixPosition(cam.matrixWorld);
 // ---- Arme ----
 const held={ort:V(),w:0,m:1,vx:0,vz:0},arme=[1,-1].map((m,i)=>({m,i,x:[...Array(HAUPT)].map(V),g:[...Array(HAUPT)].map(V),art:'ruhe',steif:1,wuchs:0,ziel:1,tempo:2.4,feld:null,frisch:true,gross:1,ph:i*2.1,tropf:0}));
 const o=V(),z=V(),d=V(),e=V(),q=V(),quer=V();let uhr=0,grund=null;
 function arme1(dt){
  for(const a of arme){a.wuchs+=Math.sign(a.ziel-a.wuchs)*Math.min(Math.abs(a.ziel-a.wuchs),dt*a.tempo);const F=a.feld||held,sw=Math.sin(F.w),cw=Math.cos(F.w),M=held.m*a.gross,A1=ARME[a.art],A2=ARME[a.art+'2']||A1,tief=(1-ss(0,1,a.wuchs))*3.1,ph=a.ph;
   // Beide Arme gleiten langsam zwischen den Fassungen, jeder in seinem eigenen Takt
   const mi=kl((a.i?.82:.08)+.24*Math.sin(uhr*.43+ph)+.14*Math.sin(uhr*.97+ph*2.3),0,1),wild=a.feld?.45:a.steif>1.3?.55:1;
   for(let r=Math.min(.05,dt);r>1e-5;r-=1/90){const h=Math.min(r,1/90);for(let j=0;j<HAUPT;j++){const f=j/(HAUPT-1),P=A1[j],Q=A2[j],at=Math.pow(f,1.25)*wild,l=f*5.2; // eine Welle läuft den Arm hinauf
     const x=a.m*(P[0]+(Q[0]-P[0])*mi+at*(.17*Math.sin(uhr*1.55-l+ph)+.08*Math.sin(uhr*2.9-l*1.8+ph*3)))*M,y=(P[1]+(Q[1]-P[1])*mi+at*(.13*Math.sin(uhr*1.21-l*.8+ph*1.6)+.06*Math.sin(uhr*2.6-l*1.5)))*M-tief*M,zz=(P[2]+(Q[2]-P[2])*mi+at*(.20*Math.sin(uhr*1.37-l*.9+ph*2.2)+.09*Math.sin(uhr*3.1-l*2+ph)))*M;
     z.set(F.ort.x+cw*x+sw*zz,F.ort.y+y,F.ort.z-sw*x+cw*zz);const X=a.x[j],G=a.g[j];if(a.frisch||X.distanceToSquared(z)>30){X.copy(z);G.set(0,0,0);continue;}
     // unten straff, oben träge: die Spitzen ziehen nach
     const k=(a.feld?620:330)*a.steif*(1-.70*f),b=(a.feld?34:21)*Math.sqrt(a.steif)*(1-.42*f);if(!a.feld&&j<2){X.copy(z);G.set(0,0,0);continue;}
     G.x+=((z.x-X.x)*k-G.x*b)*h;G.y+=((z.y-X.y)*k-G.y*b)*h;G.z+=((z.z-X.z)*k-G.z*b)*h;X.addScaledVector(G,h);}a.frisch=false;}
   const O=a.i*HAUPT,da=a.wuchs>.02,A=u.aP.value,dk=M*(.55+.45*a.wuchs)*(1.06+.10*Math.sin(uhr*.7+ph));for(let j=0;j<HAUPT;j++)A[O+j].set(a.x[j].x,a.x[j].y,a.x[j].z,da?DICK[j]*dk:0);
   u.aA.value[a.i].set(cw*a.m,.05,-sw*a.m);
   // Das Ende zerfasert in drei tastende Ströme, verschieden lang, jeder mit eigenem Schlag
   d.subVectors(a.x[7],a.x[5]);const l=kl(d.length(),.2,.8*M);d.normalize();q.set(sw,0,cw).addScaledVector(d,-d.dot(q)).normalize();quer.crossVectors(d,q);
   for(let c=0;c<FINGER;c++){const Q=2*HAUPT+(a.i*FINGER+c)*KLAUE,w=c*2.3+uhr*.35+ph,lang=[.92,.62,.40][c]*(1+.18*Math.sin(uhr*1.3+c*2+ph));
    for(let j=0;j<KLAUE;j++){const f=j/(KLAUE-1),au=(.02+.30*f*f+.10*f*Math.sin(uhr*2.3-f*3+c*1.9+ph))*M,w1=w+f*1.1*Math.sin(uhr*1.1+c*2.4);e.copy(a.x[6]).addScaledVector(d,(-.12+f*lang)*l).addScaledVector(q,Math.cos(w1)*au).addScaledVector(quer,Math.sin(w1)*au);e.y-=.22*f*f*M*(1-.4*c);A[Q+j].set(e.x,e.y,e.z,da?[.074,.050,.030,.040,.014][j]*(1.05-.18*c)*dk:0);}}
   // Es tropft: aus den Bögen und von den Enden
   if(dt>0&&a.wuchs>.8&&(a.tropf-=dt)<=0){a.tropf=.10+zf()*.22;const c=zf()<.55?A[2*HAUPT+(a.i*FINGER+(zf()*3|0))*KLAUE+4]:A[O+2+(zf()*4|0)];tropfen(c.x,c.y-.03,c.z,(zf()-.5)*.5,-.2,(zf()-.5)*.5,(.022+zf()*.030)*M);}
  }}
 // ---- Tropfen: fliegen, strecken sich, zerplatzen flach auf dem Boden ----
 const perlen=[...Array(TROPFEN)].map(()=>({p:V(),g:V(),r:0,t:9,flach:0,y:0}));let pn=0;
 function tropfen(x,y,zz,vx,vy,vz,r=.04){const t=perlen[pn=(pn+1)%TROPFEN];t.p.set(x,y,zz);t.g.set(vx,vy,vz);t.r=r;t.t=0;t.flach=0;t.y=grund&&Math.abs(grund(x,zz)-held.ort.y)<1.6?grund(x,zz):held.ort.y;}
 function schwall(ort,n,{weit=2.4,hoch=3.4,streu=.3,gross=.05,dir=null,oeffnung=.8}={}){for(let i=n;i--;){const w=dir===null?zf()*6.283:dir+(zf()*2-1)*oeffnung,v=weit*(.3+zf()*.9),s=Math.pow(zf(),1.7);tropfen(ort.x+Math.sin(w)*streu*zf(),ort.y+.08,ort.z+Math.cos(w)*streu*zf(),Math.sin(w)*v,hoch*(.35+zf()*.8),Math.cos(w)*v,gross*(.45+1.1*s));}}
 function perlenTick(dt){perlen.forEach((t,i)=>{const O=u.dO.value[i],D=u.dR.value[i];if(t.t>8){O.w=0;return;}t.t+=dt;if(!t.flach){t.g.y-=11.5*dt;t.p.addScaledVector(t.g,dt);if(t.p.y<=t.y+.02&&t.g.y<0){t.flach=.02;t.p.y=t.y+.035;t.t=0;}else if(t.t>3)t.t=9;}else{t.flach=Math.min(1,t.flach+dt*12);if(t.t>1.1)t.t=9;}
   O.set(t.p.x,t.p.y,t.p.z,t.r*(t.flach?1-ss(.5,1.1,t.t):Math.min(1,t.t*14+.2)));D.set(t.g.x,t.g.y,t.g.z,t.flach);});}
 // ---- Wellen, Fontänen, Lachen ----
 const wellen=[...Array(WELLEN)].map(()=>({an:0,O:V(),dir:0,R:0,halb:0,H:0,L:1,saat:0,kamm:1,wog:.16})),saeulen=[...Array(SAEULEN)].map(()=>({t:9,d:1,ort:V(),h:1,r:.3,saat:0})),pf=[...Array(LACHEN)].map((_,i)=>({i,ort:V(),r:1,t:9,d:0,k:0,er:0,nr:0}));let ln=0,fussK=1,fz=1,schwapp=0;
 // Der Saum: eine Lache, die unter ihm mitfließt. In der Eile zieht sie sich nach hinten und wirft Tropfen
 function saum(dt){const M=held.m,g=kl(Math.hypot(held.vx,held.vz)/4.6,0,1);fz+=(fussK-fz)*(1-Math.exp(-dt*7));const R=1.55*M,cx=held.ort.x-held.vx*.10,cz=held.ort.z-held.vz*.10,H=(x,zz)=>{const y=grund?grund(x,zz):held.ort.y;return Math.abs(y-held.ort.y)<.6?y:held.ort.y;},E=[H(cx-R,cz-R),H(cx+R,cz-R),H(cx-R,cz+R),H(cx+R,cz+R)];
  for(let k=0;k<N*N;k++){const a=lo[k*3],b=lo[k*3+1],s=(a+1)/2,t=(b+1)/2;lp.setXYZ(k,cx+a*R,Math.max(held.ort.y*(1-.7*Math.hypot(a,b))+(E[0]*(1-s)*(1-t)+E[1]*s*(1-t)+E[2]*(1-s)*t+E[3]*s*t)*.7*Math.hypot(a,b),-99)+.026,cz+b*R);}lp.needsUpdate=true;
  lu.saum.value.set(cx/R%60,cz/R%60);lu.lZ.value[0].set(.66*Math.min(1.35,fz)*(.94+.06*Math.sin(uhr*1.4)),fz>.05?1:0,3.7,.05+.22*g+.14*Math.max(0,fz-1));
  if(dt>0&&fz>.3&&(schwapp-=dt)<=0){schwapp=.34-.26*g;const w=zf()*6.283,r=(.35+zf()*.35)*M;tropfen(held.ort.x+Math.sin(w)*r,held.ort.y+.04,held.ort.z+Math.cos(w)*r,Math.sin(w)*.5+held.vx*.35,1.1+zf()*1.5+g,Math.cos(w)*.5+held.vz*.35,(.020+zf()*.028)*M);}}
 function schreib(){let m=0;wellen.forEach((W,i)=>{if(W.H>=.012)m=i+1;});saeulen.forEach((s,i)=>{if(s.t<s.d)m=WELLEN+i+1;});leib.geometry.setDrawRange(0,leib.geometry.userData.marken[m]); // nur zeichnen, was gerade da ist
  wellen.forEach((W,i)=>{u.wO.value[i].set(W.O.x,W.O.y,W.O.z,W.H);u.wR.value[i].set(W.dir,W.R,W.halb,W.wog);u.wS.value[i].set(W.L,W.kamm,1,W.saat);});}
 return {leib,hof,lachen,netze:[leib,hof,lachen],u,arme,held,wellen,pf,tropfen,schwall,
  /** Bodenhöhe für Saum und Tropfen */
  boden(fn){grund=fn;},
  /** beide Arme (i 0 links, 1 rechts, null beide): Haltung, Kraft der Federn, Feld {ort,w} statt beim Helden */
  arm(i,art,{steif=1,feld,gross}={}){for(const a of i===null?arme:[arme[i]]){a.art=art;a.steif=steif;if(feld!==undefined)a.feld=feld;if(gross)a.gross=gross;}},
  wachsen(an,tempo=2.4,sofort=false){for(const a of arme){a.ziel=an?1:0;a.tempo=tempo;if(sofort){a.wuchs=a.ziel;a.frisch=true;}}},
  versetzen(feld,gross=1){for(const a of arme){a.feld=feld;a.gross=gross;a.frisch=true;}},
  frisch(){for(const a of arme)a.frisch=true;},spitze:(i,p)=>p.copy(arme[i].x[7]),
  fuss(x){fussK=x;},
  welle(){return wellen.find(w=>w.H<=0)||wellen[0];},
  saeule(ort,{h=2.4,r=.42,dauer=.75}={}){const s=saeulen.reduce((a,b)=>b.t/b.d>a.t/a.d?b:a);s.ort.copy(ort);s.h=h;s.r=r;s.t=0;s.d=dauer;s.saat=Math.random()*9;return s;},
  /** Lache legen: folgt dem Boden, gibt ihren Platz zurück */
  lache(ort,r,dauer,boden){const frei=pf.slice(1),l=frei.find(l=>l.t>=l.d)||frei.reduce((a,b)=>b.nr<a.nr?b:a);l.ort.copy(ort);l.r=r;l.t=0;l.d=dauer;l.er=1;l.nr=++ln;l.saat=Math.random()*50;
   for(let i=0,k=l.i*N*N;i<N*N;i++,k++){const x=ort.x+lo[k*3]*r*1.02,zz=ort.z+lo[k*3+1]*r*1.02;lp.setXYZ(k,x,(boden?boden(x,zz):ort.y)+.028+.002*l.i,zz);}lp.needsUpdate=true;return l;},
  leer(){for(const l of pf)l.t=l.d=0;for(const w of wellen)w.H=0;for(const t of perlen)t.t=9;for(const s of saeulen)s.t=9;for(const a of arme){a.feld=null;a.gross=1;a.art='ruhe';a.steif=1;a.ziel=1;a.frisch=true;}fussK=1;},
  hell(x){u.hell.value=x;},
  schritt(dt){uhr+=dt;u.zeit.value=uhr%600;arme1(dt);saum(dt);perlenTick(dt);schreib();
   saeulen.forEach((s,i)=>{s.t+=dt;const e=s.t/s.d;if(e>=1){u.gO.value[i].w=0;return;}u.gO.value[i].set(s.ort.x,s.ort.y,s.ort.z,s.h);u.gR.value[i].set(s.r*Math.min(1,(1-e)*5),e,s.saat,s.d);});
   for(const l of pf){if(!l.i)continue;const Z=lu.lZ.value[l.i];if(l.t>=l.d){Z.x=0;continue;}l.t+=dt;l.er*=Math.exp(-dt*2.2);const rest=l.d-l.t;l.k=(1-Math.pow(1-Math.min(1,l.t/.34),3))*ss(0,.9,rest);Z.set(l.k,Math.min(1,rest*1.6),l.saat,Math.min(1,l.er));}}};
}
