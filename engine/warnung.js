// Ankündigungen am Boden und Druckwellen, für alle Helden, Gegner und Bosse (ab V. 0.9.54). Ersetzt die flachen Kreise und Tortenstücke.
// Zwei Zeichnungen für alles: "Zeichen" liegt als Netz auf dem Gelände, "Woge" ist eine aufrechte Wand aus Staub, Glut oder Schrift.
// Regel für alle Gegnerzeichen: Der helle Rand liegt genau dort, wo der Angriff trifft. Das Muster füllt sich bis zum Augenblick des Treffers.
const {sin,cos,hypot,min,max,abs,atan2,random,PI,floor,exp}=Math;
export const STILE=['bruch','schnitt','stoss','kralle','wurzel','netz','zeichen','schrift','rauch','glut','wasser','jagd','bolzen','sturm','gespinst','grabplatte','schwaden','binden'];
const SN=Object.fromEntries(STILE.map((n,i)=>[n,i])),WOGEN={staub:0,glut:1,schrift:2,seele:3,wasser:4,dornen:5},WN=Object.keys(WOGEN).length;
// dunkel, hell, Rand (linear)
export const TON={
 eisen:[[.030,.013,.008],[1.30,.42,.13],[1.45,.36,.10]],grab:[[.024,.020,.017],[.80,.66,.46],[1.25,.36,.13]],kalt:[[.012,.018,.026],[.42,.62,.86],[1.10,.50,.30]],
 blut:[[.026,.004,.006],[1.15,.09,.09],[1.45,.16,.10]],seele:[[.020,.014,.018],[1.00,.66,.66],[1.35,.26,.22]],wurzel:[[.016,.010,.010],[1.10,.15,.09],[1.40,.20,.10]],
 seide:[[.016,.014,.017],[.98,.92,.90],[1.35,.24,.18]],namen:[[.018,.016,.014],[.86,.80,.64],[1.20,.52,.22]],gold:[[.030,.020,.009],[1.40,.90,.36],[1.50,.62,.18]],wein:[[.026,.006,.012],[1.35,.20,.28],[1.50,.30,.18]],
 glut:[[.020,.012,.009],[1.60,.52,.11],[1.70,.48,.10]],geluebde:[[.022,.017,.012],[1.35,1.06,.70],[1.50,.62,.26]],wasser:[[.012,.017,.016],[.58,.68,.60],[1.05,.62,.40]],violett:[[.016,.006,.030],[.74,.32,1.40],[1.10,.34,1.10]],
 bein:[[.016,.008,.010],[1.30,1.06,.98],[1.90,.34,.26]], // Roter Wald: heller Knochen, damit man es auf den Blüten sieht
 wind:[[.012,.018,.010],[.56,.74,.44],[.62,.80,.48]],stahl:[[.018,.018,.020],[.95,.95,.92],[.95,.92,.85]],
};
const NAMEN=Object.keys(TON),NR=Object.fromEntries(NAMEN.map((n,i)=>[n,i]));
// Wer kündigt sich wie an? "art.Angriff", sonst "art"
export const WER={
 ruhelos:['kralle','grab'],hetzer:['kralle','blut'],koloss:['bruch','grab'],wache:['schnitt','grab'],
 'garran.slash':['schnitt','eisen'],'garran.slam':['grabplatte','eisen'],'garran.bolt':['rauch','blut'],'garran.charge':['sturm','eisen'],
 'vaelthar.thorn':['wurzel','violett'],'vaelthar.roots':['wurzel','violett'],'vaelthar.spores':['rauch','violett'],
 'ilar.bogen':['schnitt','gold'],'ilar.kreis':['zeichen','gold'],'ilar2.bogen':['schnitt','wein'],'ilar2.kreis':['zeichen','wein'],
 pike:['stoss','eisen'],kick:['bruch','grab'],vow:['zeichen','namen'],hieb:['schnitt','eisen'],biss:['kralle','blut'],
 pilger:['bruch','grab'],'pilger.Sturz':['sturm','grab'],ertrunkener:['kralle','wasser'],'ertrunkener.Schwall':['wasser','wasser'],namenlos:['kralle','grab'],
 glocke:['bruch','eisen'],'glocke.Schwung':['schnitt','eisen'],'glocke.Gelaeut':['zeichen','eisen'],kriecher:['kralle','kalt'],'kriecher.Auftritt':['rauch','kalt'],chor:['zeichen','namen'],
 hueter:['schnitt','namen'],'hueter.Laterne':['rauch','kalt'],'hueter.Stich':['stoss','namen'],
 torknecht:['schnitt','eisen'],'torknecht.Hieb':['bruch','eisen'],'torknecht.Sturm':['sturm','eisen'],gruftwacht:['schnitt','grab'],'gruftwacht.Hieb':['bruch','grab'],'gruftwacht.Sturm':['sturm','grab'],
 spinnenbrut:['kralle','seide'],'spinnenbrut.Sprung':['sturm','seide'],'spinnenbrut.Fall':['netz','seide'],jaegerin:['kralle','bein'],'jaegerin.Sprung':['sturm','bein'],netz:['netz','seide'],
 seele:['rauch','seele'],wurzeltraeger:['wurzel','wurzel'],dornhirsch:['kralle','bein'],'dornhirsch.Sturm':['sturm','bein'],
 webmutter:['kralle','bein'],'webmutter.Biss':['stoss','bein'],'webmutter.Sturz':['gespinst','bein'],'webmutter.Rund':['schnitt','bein'],
 jaegermeister:['schnitt','bein'],'jaegermeister.Stich':['stoss','bein'],'jaegermeister.Satz':['wurzel','bein'],'jaegermeister.Ruf':['rauch','seele'],
 grossespinne:['bruch','bein'],soldat:['stoss','glut'],'soldat.Schild':['bruch','glut'],maske:['schwaden','gold'],'maske.Sprung':['stoss','gold'],aschehund:['kralle','glut'],trommler:['bruch','glut'],ungesehen:['rauch','wasser'],
 hohler:['schwaden','gold'],'hohler.Stich':['stoss','gold'],'hohler.Kreis':['rauch','gold'],'hohler.Umarmen':['rauch','seele'],'hohler.Schritte':['glut','gold'],
 versunken:['kralle','wasser'],'versunken.Sturz':['sturm','wasser'],schuetze:['bolzen','glut'],'schuetze.Kolben':['bruch','glut'],fahne:['schwaden','glut'],'fahne.Stich':['stoss','glut'],streitross:['bruch','eisen'],'streitross.Tritt':['stoss','eisen'],kraehen:['kralle','grab'],
 ysolde:['binden','geluebde'],ysolde3:['binden','geluebde'],'ysolde3.Rasen':['binden','geluebde'],'ysolde.Schwinge':['schwaden','glut'],'ysolde.Doppel':['bruch','geluebde'],'ysolde.Antwort':['schrift','geluebde'],'ysolde.Umarmen':['rauch','geluebde'],'ysolde.Band':['schrift','geluebde'],'ysolde.Seile':['wurzel','geluebde'],'ysolde.Litanei':['schrift','geluebde'],
};
export const wieVon=(art,angriff)=>WER[art+'.'+angriff]||WER[art]||['bruch','eisen'];

export function warnungBauen(T,{scene,boden}){
 const SL=22,K=13,V=K*K,uhrU={value:0},leer=new T.DataTexture(new Uint8Array(4),1,1);leer.needsUpdate=true;
 const Aa={value:leer},Bb={value:leer},ta=new Float32Array(SL*4),tb=new Float32Array(SL*4),tc=new Float32Array(SL*4);let uhr=0,da=false;
 // Acht graue Bilder werden zu zwei Texturen mit je vier Kanälen
 const laden=(async()=>{const im=new Image();im.src='./assets/wirkung/boden.webp';await im.decode();const n=512,c=document.createElement('canvas');c.width=n*4;c.height=n*2;const q=c.getContext('2d',{willReadFrequently:true});q.drawImage(im,0,0);
  for(const [z,ziel] of [[0,Aa],[1,Bb]]){const d=new Uint8Array(n*n*4);for(let k=0;k<4;k++){const s=q.getImageData(k*n,z*n,n,n).data;for(let i=0;i<n*n;i++)d[i*4+k]=s[i*4];}
   const t=new T.DataTexture(d,n,n);t.wrapS=t.wrapT=z?T.ClampToEdgeWrapping:T.RepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;ziel.value=t;await new Promise(r=>setTimeout(r,0));}
  c.width=c.height=0;da=true;})().catch(e=>console.warn('Bodenzeichen:',e));
 const farbe=i=>({value:NAMEN.map(n=>new T.Vector3(...TON[n][i]))}),farben={dunkel:farbe(0),hell:farbe(1),rot:farbe(2)},kopf=`uniform vec3 dunkel[${NAMEN.length}],hell[${NAMEN.length}],rot[${NAMEN.length}];`;
 const mischung={transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
 const g=new T.Group();g.name='Bodenzeichen';g.userData.beweglich=true;scene.add(g);

 // ---------- Zeichen ----------
 const geo=new T.BufferGeometry(),ort=new T.BufferAttribute(new Float32Array(SL*V*3),3),lok=new T.BufferAttribute(new Float32Array(SL*V*2),2),nr=new Float32Array(SL*V),ix=[];
 for(let s=0;s<SL;s++)for(let j=0;j<K;j++)for(let i=0;i<K;i++){const a=s*V+j*K+i;nr[a]=s;if(i<K-1&&j<K-1)ix.push(a,a+K,a+1,a+1,a+K,a+K+1);}
 ort.setUsage(T.DynamicDrawUsage);lok.setUsage(T.DynamicDrawUsage);geo.setAttribute('position',ort);geo.setAttribute('lokal',lok);geo.setAttribute('nummer',new T.BufferAttribute(nr,1));geo.setIndex(ix);geo.setDrawRange(0,0);const JE=(K-1)*(K-1)*6;
 // a: Form, Reichweite, halber Winkel oder Breite, Fortschritt · b: Stil, Farbe, Drehung, Kraft · c: Zufall, Ende 0..1, getroffen, Hub für die Tiefe
 const stoff=new T.ShaderMaterial({uniforms:{A:Aa,B:Bb,zeit:uhrU,ta:{value:ta},tb:{value:tb},tc:{value:tc},...farben},...mischung,
  vertexShader:kopf+`uniform vec4 ta[${SL}],tb[${SL}],tc[${SL}];attribute vec2 lokal;attribute float nummer;varying vec2 p;flat varying vec4 a,b,c;flat varying vec3 vD,vH,vR;
  void main(){int n=int(nummer+.5);a=ta[n];b=tb[n];c=tc[n];if(b.w<.004){gl_Position=vec4(2.,2.,2.,1.);return;}int f=int(b.y+.5);vD=dunkel[f];vH=hell[f];vR=rot[f];float s=sin(b.z),k=cos(b.z);p=vec2(lokal.x*k-lokal.y*s,lokal.x*s+lokal.y*k);
   vec4 m=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*m;vec4 v=projectionMatrix*(m+vec4(0.,0.,c.w,0.));gl_Position.z=v.z/v.w*gl_Position.w;}`,
  fragmentShader:`uniform sampler2D A,B;uniform float zeit;varying vec2 p;flat varying vec4 a,b,c;flat varying vec3 vD,vH,vR;
  float kern(float t){return smoothstep(.52,.80,t);}float zh(vec2 p){p=fract(p*vec2(.1031,.1030));p+=dot(p,p.yx+33.33);return fract((p.x+p.y)*p.y);}float zn(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(zh(i),zh(i+vec2(1.,0.)),f.x),mix(zh(i+vec2(0.,1.)),zh(i+1.),f.x),f.y);}float zf(vec2 p){return zn(p)*.62+zn(p*2.63+3.7)*.38;}float qa(float q){return q*q;}float hof(float t){return smoothstep(.04,.62,t);}
  void main(){
   float R=a.y,H=a.z,v=a.w,r=length(p),w=atan(p.x,p.y),z=c.x;int stil=int(b.x+.5);bool bahn=a.x>.5,rund=!bahn&&H>3.;
   vec4 n1=texture2D(A,p*.21+z),n2=texture2D(A,p*.55-z*1.7+vec2(zeit*.015,0.));float n=n1.g,f=n2.g,sd,l,q; // sd: Abstand zum Rand in Metern, l: Strecke 0..1, q: quer -1..1
   float seite=-9.,vorn;if(bahn){l=p.y/R;q=p.x/H;seite=abs(p.x)-H*(1.-.62*pow(clamp((p.y-R+H*1.5)/(H*1.5),0.,1.),1.6));vorn=p.y-R;sd=max(seite,max(-p.y,vorn));}else{sd=vorn=r-R;l=r/R;q=w/H;if(!rund){float s=abs(w)-H;seite=s<1.57?r*sin(max(s,-1.57)):r;sd=max(sd,seite);}}
   // Jede Art hat ihren eigenen Rand: x Unruhe, y Kraft, z wie stark er zerbricht, w Breite
   vec4 rd=stil==0?vec4(.34,.95,.95,1.):stil==1?vec4(.05,.85,.25,.8):stil==2?vec4(.12,.72,.86,.8):stil==3?vec4(.16,.55,.90,1.):stil==4?vec4(.30,.50,.75,1.2):stil==5?vec4(.04,.60,.35,.7):stil<8?vec4(0.,.80,.10,.7):stil==8?vec4(.42,.62,.50,2.2):stil==9?vec4(.30,.55,.85,1.1):stil==11?vec4(.05,.0,.95,.8):stil==12?vec4(.10,.62,.92,.6):stil==13?vec4(.40,.55,.96,1.5):stil==14?vec4(.0,.34,.55,.55):stil==15?vec4(.0,.30,.96,1.2):stil==16?vec4(.34,.50,.94,1.4):stil==17?vec4(.10,.55,.92,.8):vec4(.14,.55,.55,1.1);
   if(stil==14&&rund){float g14=floor((w+3.1416)/.5712),m14=fract((w+3.1416)/.5712)-.5;sd+=.13*R*(1.-4.*m14*m14)*(.55+.45*fract(sin(g14*12.7+z*40.)*91.));}
   if(stil==5&&bahn){float bo=fract(p.y*.36+z*3.+(q>0.?.5:0.))-.5;sd=max(abs(p.x)-H*(.70+.42*4.*bo*bo),max(-p.y,vorn));}
   if(stil==5&&rund)sd+=.16*(1.-abs(sin(w*7.5+z*9.)))*min(1.,R*.5)-.05;
   float s=sd+(n-.5)*rd.x,innen=1.-smoothstep(-.05,.03,s);if(innen<.004)discard;
   float vv=v*1.03,ko=n*.12-.06,voll=1.-smoothstep(vv-.07,vv+.015,l+ko),front=exp(-abs(l+ko-vv)*13.)*smoothstep(0.,.08,v)*(1.-smoothstep(.93,1.,v)),bl=smoothstep(.84,1.,v),D=.20*(.6+.8*n);vec3 L=vec3(0.),F=vD;
   vec2 kr=vec2(cos(z*40.),sin(z*40.)),e=p/R*.5;e=vec2(e.x*kr.x-e.y*kr.y,e.x*kr.y+e.y*kr.x)+.5;if(bahn)e=vec2(q*.32+.5,abs(fract(p.y/H*.16+z)*2.-1.)*.86+.07);
   if(stil==0){ // Der Boden reißt auf, unten glüht es
    float t=max(texture2D(B,e).r,texture2D(A,p*.30+z).r*.92*smoothstep(-.1,.5,l+n-.5)),k=kern(t)*voll,h=hof(t)*voll,heiss=.30+1.5*exp(-max(0.,vv-l)*3.2)+1.2*bl;vec2 oe=vec2(.010,.016);float t2=max(texture2D(B,e+oe).r,texture2D(A,p*.30+z+oe*.6).r*.92*smoothstep(-.1,.5,l+n-.5)),hub=(t2-t)*voll*(1.-k),aussen=smoothstep(.55,1.,l+(n-.5)*.7);D=mix(D,.05,.75)+voll*.13*(1.-aussen)*(.3+n)+k*.80+max(hub,0.)*.9;F=mix(vD,vec3(.105,.082,.062)*(.45+f),clamp(max(-hub,0.)*3.,0.,1.));D+=max(-hub,0.)*1.1;L=vec3(.20,.165,.125)*max(-hub,0.)*(.4+f)+vH*(k*(.10+.85*smoothstep(.42,.70,n*.55+f*.5))+h*.10)*heiss+vH*front*.22*(.4+f);}
   else if(stil==1){ // Klingenbahn (V. 0.9.75): Die Klinge pflügt drei bis vier ungleiche Furchen im Bogen, Erde liegt daneben, Funken nur dort, wo sie gerade läuft
    float u=(rund?w/6.2832+.5:q*.5+.5),weg=z>.5?u:1.-u,vo=vv*1.06,k=1.-smoothstep(vo-.05,vo+.01,weg+(f-.5)*.05),frisch=exp(-max(0.,vo-weg)*(rund?9.:4.5))*k,sg=z>.5?1.:-1.;float bo=w*R,fur=0.,wall=0.,li=0.,grund=0.,n8=texture2D(A,vec2(bo*.21+z*3.,r*.9)).g,n9=zf(p*4.6+z*30.);
    for(int i=0;i<4;i++){float fi=float(i),h1=fract(sin(fi*9.1+z*57.)*43758.5),h2=fract(sin(fi*4.7+z*23.)*9631.7),ri=R*(.42+.165*fi+.07*(h1-.5))+(texture2D(A,vec2(bo*.055+fi*.31+z,fi*.27)).g-.5)*.55,luecke=smoothstep(.30,.46,texture2D(A,vec2(bo*.13+fi*.41-z,.13+fi*.2)).g+.16*frisch),wi=(.035+.075*h2+.02*fi)*luecke*(.55+.9*n8)*(.70+.60*n9),d=r-ri+(n9-.5)*.05;
     float tf=smoothstep(wi,wi*.25,abs(d))*step(.004,wi),wl=smoothstep(wi*3.2+.03,wi*1.15,abs(d))*(1.-tf)*luecke*smoothstep(.30,.62,n9);fur=max(fur,tf);wall=max(wall,wl);li+=wl*(d>0.?1.:-.55);grund=max(grund,smoothstep(.55,1.,tf));}
    fur*=k;wall*=k;li*=k;grund*=k;float staub=smoothstep(.36,.72,zf(vec2(bo*1.1-zeit*1.6*sg,r*2.3)))*frisch*smoothstep(.15,.6,l),glueht=smoothstep(.44,.66,zf(p*8.5-z*20.)),krumen=smoothstep(.83,.90,zn(p*19.+z*9.))*(.4+wall)*smoothstep(.02,.5,l)*k*(1.-fur);
    D+=k*(.14+.16*n)*smoothstep(.10,.5,l)+fur*.82+wall*.62+staub*.38+krumen*.5;F=mix(mix(vec3(.110,.088,.066)*(.4+1.1*n9),vD*.5,fur),vec3(.10,.085,.07),staub*.7*(1.-fur));
    L=vec3(.31,.255,.20)*max(0.,li)*(.35+.9*f)+vec3(.12,.10,.08)*staub+vH*(grund*glueht*(.05+.95*frisch*frisch+.55*bl)+smoothstep(.70,.86,zn(vec2(bo*2.2-zeit*9.*sg,r*15.)))*frisch*frisch*frisch*l*1.1*(1.-smoothstep(.94,1.,v)));}
   else if(stil==16){ // Schwaden: Der Schwung reißt die Asche mit, sie zieht in langen Fetzen hinterher, einzelne Glutkörner treiben darin
    float u=(rund?w/6.2832+.5:q*.5+.5),weg=z>.5?u:1.-u,vo=vv*1.06,k=1.-smoothstep(vo-.05,vo+.01,weg+(f-.5)*.05),frisch=exp(-max(0.,vo-weg)*(rund?9.:4.5))*k,sg=z>.5?1.:-1.;float bo=w*sg*R,wirb=zf(p*1.1+z*20.),rr=r-bo*.10+(wirb-.5)*.55,a1=zf(vec2(bo*.55-zeit*1.3,rr*2.6+z*20.)),a2=zf(vec2(bo*1.0-zeit*2.1+7.,rr*9.)),fet=a1*.62+a2*.38,aus=smoothstep(.06,.42,l),sch=smoothstep(.36-.10*frisch,.66-.06*frisch,fet)*k*aus,hoch=smoothstep(.34,.70,a2*.7+a1*.3);
    float korn2=smoothstep(.86,.95,zn(vec2(bo*9.-zeit*9.,rr*30.)))*k*aus*smoothstep(.40,.62,a1);D+=k*(.20+.14*n)*aus+sch*.62;F=mix(vD,vec3(.115,.104,.096)*(.35+1.15*hoch),sch);
    L=vec3(.20,.178,.160)*sch*hoch*(.45+.9*frisch)+vH*(korn2*(.10+1.5*frisch+.9*bl)+sch*(1.-hoch)*(.02+.16*frisch*frisch+.08*bl));}
   else if(stil==17){ // Binden: Ysoldes Leinen fliegt im Schwung aus. Gewebte Streifen, ausgefranst, an der laufenden Kante brennen sie an
    float u=(rund?w/6.2832+.5:q*.5+.5),weg=z>.5?u:1.-u,vo=vv*1.06,k=1.-smoothstep(vo-.05,vo+.01,weg+(f-.5)*.05),frisch=exp(-max(0.,vo-weg)*(rund?9.:4.5))*k,sg=z>.5?1.:-1.;float bo=w*R,tuch=0.,ton=0.,saum2=0.,sch=0.;
    for(int i=0;i<3;i++){float fi=float(i),h1=fract(sin(fi*7.7+z*61.)*43758.5),h2=fract(sin(fi*3.3+z*19.)*9631.7),ri=R*(.40+.235*fi+.05*(h1-.5))+.20*sin(bo*(.55+.3*h2)+fi*2.4+z*30.+zeit*.8)*(.5+.6*h1),br=(.20+.09*h2)*(.75+.5*zn(vec2(bo*1.1+fi*9.,z*9.))),dreht=cos(bo*(.34+.2*h1)+fi*1.9+z*12.),wi=br*(.48+.52*abs(dreht)),d=(r-ri)/wi,fr=zf(vec2(bo*5.+fi*7.,d*1.2))-.5;
     float reicht=smoothstep(.0,.10,weg-.10*h1)*smoothstep(.28,.36,zn(vec2(bo*.55-fi*5.+z*30.,fi*3.))+fr*.16+(zn(vec2(d*9.,fi*5.+z*8.))-.5)*.10),t=smoothstep(1.,.78,abs(d)+fr*.75)*reicht;if(t>tuch){ton=(.80+.28*d*sign(dreht))*(.62+.38*abs(dreht))*(.58+.75*zf(vec2(bo*4.2+d*2.2,d*1.3+fi*20.)))*(.86+.20*zn(vec2(bo*38.,d*3.)))*(.88+.18*zn(vec2(bo*3.,d*16.)));}tuch=max(tuch,t);saum2=max(saum2,smoothstep(.66,.94,abs(d)+fr*.75)*t);sch=max(sch,smoothstep(1.9,.9,abs(d-.45))*reicht);}
    tuch*=k;sch*=k*(1.-tuch);float fleck=smoothstep(.40,.72,zf(p*2.1+z*40.));D+=k*(.12+.12*n)*smoothstep(.1,.5,l)+sch*.34+tuch*.80;F=mix(vD*.6,vec3(.47,.43,.385)*ton*(1.-.60*fleck),tuch);
    L=vec3(.24,.22,.195)*tuch*ton*(1.-.70*fleck)*(.45+.5*frisch)+vH*(saum2*k*smoothstep(.45,.70,zf(p*7.))*(.03+1.2*frisch*frisch+.35*bl));}
   else if(stil==2){ // Stich: Eine Klinge schneidet den Boden auf, daneben springt er in feinen Rissen
    float qq=min(1.,abs(q)),br=bahn?.24:.16,k=1.-smoothstep(vv-.015,vv+.015,l+qq*(bahn?H/R*.9:.12)+ko*.5),breit=br*smoothstep(0.,.18,l)*(1.-pow(clamp(l/max(vv,.02),0.,1.),5.))*(.75+.6*n)*step(l,vv),tief=smoothstep(breit,breit*.30,qq+(f-.5)*.10),naht=smoothstep(breit*1.9+.02,breit*.9,qq+(f-.5)*.12)*(1.-tief)*k;
    float t=texture2D(A,vec2(p.x*.62+z,p.y*.34+z*3.)).r,riss=hof(t)*smoothstep(1.,.25,qq)*k;D+=k*(.12+.14*f)+tief*.80+riss*.22;F=vD*.7;
    float fr2=exp(-max(0.,vv-l)*5.),ko2=texture2D(A,p*vec2(2.6,1.1)+z*3.).g*.6+texture2D(A,p*5.1-z).g*.44,gl2=smoothstep(.50-.10*fr2-.08*bl,.74,ko2),wall2=smoothstep(breit*2.6+.05,breit*1.5+.02,qq+(f-.5)*.16)*(1.-smoothstep(breit*1.5,breit*.9,qq))*k;
    // Beiderseits aufgeworfene Erde, Glut nur in einzelnen Stellen der Kante: kein durchgehender Lichtstreifen
    D+=wall2*.42;F=mix(F,vec3(.095,.074,.055)*(.5+f),wall2);L=vec3(.26,.21,.16)*wall2*(q>0.?.55:.12)*(.3+f)+vH*(naht*gl2*(.10+.62*fr2+.60*bl)+riss*gl2*(.06+.40*fr2+.34*bl)*(.4+.8*n));}
   else if(stil==12){ // Schuss: Asche zieht am Boden nach vorn, in der Mitte eine gestrichelte Kerbe, vorn die Pfeilspitze
    float qq=min(1.,abs(q)),k=1.-smoothstep(vv-.02,vv+.02,l),zug=texture2D(A,vec2(p.x*.42+z,p.y*.085-zeit*.42)).g*.62+texture2D(A,vec2(p.x*1.25-z,p.y*.21-zeit*.86)).g*.48,schwade=smoothstep(.52,.86,zug)*(1.-qq*qq),kerbe=smoothstep(.062,.012,abs(p.x+(texture2D(A,vec2(p.y*.31+z,.7)).g-.5)*.10)+(f-.5)*.045)*smoothstep(.30,.62,texture2D(A,vec2(p.y*.43-z,p.x*.9+.2)).g)*k;
    float vor=(vv-l)*R,kopf=(smoothstep(.03,-.01,abs(p.x)-.36*max(0.,vor))*step(0.,vor)*smoothstep(.36,.32,vor)+smoothstep(.030,.012,abs(p.x))*step(.3,vor)*smoothstep(1.7,.4,vor))*(1.-smoothstep(.985,1.,v));D+=(.10+.16*k)*(.6+.6*n)+schwade*.26+kerbe*.45;F=mix(vD,vec3(.075,.066,.058),schwade*.8);
    float gl12=smoothstep(.44,.72,texture2D(A,p*2.7+z).g*.62+n*.42);L=vH*(kerbe*gl12*(.10+.42*exp(-max(0.,vor)*.8)+.34*bl)+kopf*(.10+.42*gl12)*(.5+.7*f)+schwade*k*(.05+.10*bl))+vec3(.10,.085,.07)*schwade*(.35+.65*k);}
   else if(stil==13){ // Ansturm: Links und rechts reißen Tritte die Erde auf, einer nach dem anderen
    float c0=bahn?H*1.25:R*.30,zl=floor(p.y/c0),fr=fract(p.y/c0),sg=mod(zl+floor(z*2.),2.)*2.-1.,xx=bahn?p.x/H:q*l,an=1.-smoothstep(vv-.02,vv+.03,(zl+.35)*c0/R);vec2 u=vec2((xx-sg*.42+.08*sin(zl*7.+z*9.))*.50+.5,.05+fr*.90),gx=dFdx(p)/c0,gy=dFdy(p)/c0;
    float da=step(.03,u.x)*step(u.x,.97),t=textureGrad(B,u,vec2(gx.x*.5,gx.y*.9),vec2(gy.x*.5,gy.y*.9)).a*da,k=kern(t)*an,h=hof(t)*an,frisch=exp(-max(0.,vv-(zl+.35)*c0/R)*5.),staub=smoothstep(.45,.85,n*.7+f*.45)*exp(-abs(l-vv)*9.)*smoothstep(0.,.1,v);
    D+=voll*.12*(.5+f)+k*.82+h*.18+staub*.30;F=mix(vD*.8,vec3(.085,.070,.056),staub*.8*(1.-k));L=vH*((h-k*.55)*(.14+.62*frisch+.55*bl)+k*smoothstep(.55,.9,f)*.35*frisch)*(.6+.6*n)+vec3(.11,.09,.07)*staub;}
   else if(stil==14){ // Die Webmutter: Ein Spinnennetz spannt sich von der Mitte nach außen, die Fäden hängen zwischen den Speichen durch
    float N=11.,a=(w+3.1416)/6.2832*N,g=floor(a),m=fract(a),h1=fract(sin(g*12.7+z*40.)*91.),dr=(.5-abs(m-.5))*6.2832/N*r,speiche=smoothstep(.034,.008,dr+(f-.5)*.014),bogen=.30*(1.-4.*(m-.5)*(m-.5));
    float br=max(.26,R*.125),rr=r+bogen*(.35+.75*l)*br*1.6+(h1-.5)*br*.22,ri=rr/br,gi=floor(ri),mi=abs(fract(ri)-.5),luecke=step(.16,fract(sin((g+gi*17.)*7.31+z*9.)*437.5)),faden=smoothstep(.40,.485,mi)*luecke*step(.9,ri);
    float an=1.-smoothstep(vv-.03,vv+.01,l),spann=exp(-abs(l-vv)*7.)*smoothstep(0.,.08,v),zitter=1.+.45*bl*sin(zeit*46.+r*9.+g),k=max(speiche,faden*.80)*an,tau=smoothstep(.72,.95,texture2D(A,p*2.3+z).g)*k,nabe=smoothstep(.13,.03,l+(f-.5)*.05)*smoothstep(0.,.1,v);
    float sch=smoothstep(.09,.0,dr)*.5+smoothstep(.30,.5,mi)*.5;D+=an*(.30+.16*n)+sch*an*.16;F=vD*.55;L=vec3(.70,.66,.60)*(k*(.20+.34*spann+.40*bl)+tau*.55+nabe*.22)*zitter+vH*(k*(.10+.55*spann)+nabe*.30);
    for(int i=0;i<8;i++){float wi=(float(i)+.5)*.7854+(i<4?.18:-.18),d=length(p-vec2(sin(wi),cos(wi))*R*.74),x=smoothstep(.35,1.,v);D+=smoothstep(.34*x+.02,.05,d)*.55*x;L+=vR*exp(-abs(d-.10-.34*x+(n-.5)*.10)*17.)*x*(.10+.42*bl)*smoothstep(.34,.70,n*.6+f*.5);}} // acht Beine kündigen sich an
   else if(stil==15){ // Garran: Der Boden bricht in schwere Platten, wie Grabsteine. Harte, gerade Kanten, die Platten kippen weg
    float SK15=1.42/max(1.,R*.46);vec2 u=p*SK15+vec2(n-.5,f-.5)*.05,cu=floor(u),fu=fract(u),n0=vec2(0.),mr=vec2(0.);float d1=9.,d2=9.,id=0.;for(int j=-1;j<=1;j++)for(int i=-1;i<=1;i++){vec2 g=vec2(float(i),float(j)),h=fract(sin(vec2(dot(cu+g,vec2(127.1,311.7)),dot(cu+g,vec2(269.5,183.3)))+z*30.)*43758.5),x=g+h*.98-fu;float d=dot(x,x);if(d<d1){d1=d;mr=x;id=h.x;n0=h;}}
    for(int j=-2;j<=2;j++)for(int i=-2;i<=2;i++){vec2 g=vec2(float(i),float(j)),h=fract(sin(vec2(dot(cu+g,vec2(127.1,311.7)),dot(cu+g,vec2(269.5,183.3)))+z*30.)*43758.5),x=g+h*.98-fu;if(dot(x-mr,x-mr)>.0001)d2=min(d2,dot(.5*(mr+x),normalize(x-mr)));}
    float lp=length((p+mr/SK15))/R,an=1.-smoothstep(vv-.05,vv+.03,lp*.94),breit=.022+.05*id+.03*(1.-l),fuge=smoothstep(breit+.035,breit,d2+(f-.5)*.05)*an,tief=smoothstep(breit*.9,breit*.35,d2+(f-.5)*.03)*an,schatten=smoothstep(.30,.0,d2)*an,kipp=dot(normalize(n0-.5),normalize(mr+1e-4))*(.35+.65*id)*an,strahl=smoothstep(.045,.0,abs(sin(w*3.5+z*20.+(n-.5)*.9))*l)*step(l,vv)*(1.-l);
    float hieb=smoothstep(.17,.03,l+(f-.5)*.08)*smoothstep(0.,.1,v),frisch=exp(-max(0.,vv-lp)*5.);D+=an*(.34+.24*n)+fuge*.55+schatten*max(0.,-kipp)*.55;F=mix(vD,vec3(.105,.102,.10)*(.40+1.1*n)*(1.+.55*kipp),an*.85)*(1.-.8*fuge);
    float kante=smoothstep(breit+.10,breit+.035,d2)*(1.-fuge)*an,glimm=smoothstep(.50,.78,n*.6+f*.4+.22*frisch+.12*bl);L=vec3(.34,.33,.32)*(max(0.,kipp)*(.10+.25*f)*(1.-fuge)+kante*max(0.,kipp+.15)*.62*(.4+f))+vH*(tief*glimm*(.35+1.1*frisch+.8*bl)+strahl*.30*frisch+hieb*(.35+.5*bl));}
   else if(stil==3&&c.z<-.5){ // Pranken der Tiergeister: echte Tiefe. Jede Kralle reißt eine eigene Furche mit Wall, Schollen und Krumen
    float N=H>.62?5.:4.,sg=z>.5?1.:-1.,tief=0.,wall=0.,grund=0.,vq=1.-smoothstep(vv-.08,vv+.02,l);vec3 hh=vec3(0.);
    for(int e3=0;e3<3;e3++){vec2 P=p+(e3==1?vec2(.028,0.):e3==2?vec2(0.,.028):vec2(0.));float n5=texture2D(A,P*.62+z).g,n6=texture2D(A,P*2.3-z*2.).g,n7=texture2D(A,P*vec2(6.5,4.2)+z*5.).g,l5=P.y/R,hz=(n7-.5)*.16;
     for(int i=0;i<5;i++){float fi=float(i);if(fi>N-.5)break;float h1=fract(sin(fi*7.3+z*50.)*43758.5),h2=fract(sin(fi*3.1+z*31.)*23421.6),mi=abs(fi-(N-1.)*.5)/(N*.5),s0=.03+.13*h1+.10*mi,s1=.97-.13*h2-.20*mi,u3=clamp((l5-s0)/(s1-s0),0.,1.);
      float en3=smoothstep(0.,.20,u3)*pow(1.-u3,.60),xi=((fi-(N-1.)*.5)*1.72/N+sg*(.26*l5*l5-.10)+(n5-.5)*.13)*H,wi=(.030+.080*H)*(.75+.50*h2)*en3*(.55+.90*n6)+.0005,d3=abs(P.x-xi),g3=smoothstep(wi,wi*.12,d3)*step(.002,en3),b3=smoothstep(wi*2.3+.015,wi*1.1,d3)*(1.-g3)*min(1.,en3*1.6)*smoothstep(.22,.62,n6*.62+n7*.46);
      hz+=b3*.62-g3*1.25;if(e3==0){tief=max(tief,g3);wall=max(wall,b3);grund=max(grund,smoothstep(.62,1.,g3)*en3);}}
     if(e3==0)hh.x=hz;else if(e3==1)hh.y=hz;else hh.z=hz;}
    vec2 gr=(hh.yz-hh.x);float li=clamp(-(gr.x*.86*sg+gr.y*.5)*1.9,-1.,1.),kru=smoothstep(.70,.80,texture2D(A,p*3.4-z).g*.7+n*.32)*smoothstep(1.,.55,abs(q))*(1.-tief),frisch=exp(-max(0.,vv-l)*4.)*(1.-c.y);
    tief*=vq;wall*=vq;grund*=vq;kru*=vq;vec3 erde=vec3(.135,.112,.102)*(.40+1.15*f);D=tief*.95+wall*(.30+.62*abs(li))+kru*.70;F=mix(erde*(.55+1.15*max(0.,li)-.42*max(0.,-li)),vec3(.012,.009,.008),smoothstep(.15,.85,tief)*(1.-.45*max(0.,li)));F=mix(F,erde*1.25,kru*.6);
    float ader=smoothstep(.47,.70,texture2D(A,p*vec2(3.1,1.4)+z*4.).g*.66+n*.40);L=vec3(.34,.29,.24)*max(0.,li)*(wall*.42+tief*.16)*(.4+f)+vH*grund*ader*(.10+1.25*frisch*frisch);}
   else if(stil==3){ // Klauen: vier Furchen, die nach vorn aufreißen
    bool quer=!bahn&&H>.7;float zug=z>.5?q:-q,la=quer?(zug*.5+.5):l;vec2 u=quer?vec2(clamp((l-.30)/.70,0.,1.)*.60+.18,1.-(la*.86+.07)):vec2(.5+q*(bahn?.42:.40),1.-(l*.93+.02));float vq=1.-smoothstep(vv-.06,vv+.02,la),weich=quer?smoothstep(.26,.34,l):1.,zf3=(texture2D(A,p*1.35+z*2.).g-.5)*.34+(f-.5)*.22;vec2 du=quer?vec2(0.,.030):vec2(.030,.0);
    // Aufgerissene Erde: tiefe Furche, beiderseits ein aufgeworfener Wall mit Licht- und Schattenseite, Glut nur unten im Riss
    float t=texture2D(B,u).a*weich+zf3*.5,t1=texture2D(B,u+du).a*weich+zf3*.5,t2=texture2D(B,u-du).a*weich+zf3*.5,tief=smoothstep(.50,.86,t)*vq,grund=smoothstep(.84,1.06,t)*vq,wall=smoothstep(.16,.40,t)*(1.-smoothstep(.46,.64,t))*vq,hang=clamp((t1-t2)*2.6,-1.,1.),krume=smoothstep(.70,.86,texture2D(A,p*2.6-z).g*.72+n*.34)*smoothstep(.04,.30,t)*(1.-tief)*vq,frisch=exp(-max(0.,vv-la)*4.);
    D+=tief*.86+wall*.62+krume*.55+vq*.10*f*l;F=mix(mix(vec3(.105,.082,.060)*(.55+.9*f),vD*.45,tief),vec3(.15,.12,.09)*(.6+.8*f),krume*(1.-tief)*.7);
    L=vec3(.30,.245,.19)*(wall*max(0.,.30+hang)*(.35+.9*f)+tief*(1.-grund)*max(0.,-hang)*.42*(.3+n))+vH*grund*smoothstep(.40,.72,n*.62+f*.46)*(.16+.85*frisch+.75*bl)+vH*tief*.055*(.4+frisch);}
   else if(stil==4){ // Dornenranken kriechen vom Rand zur Mitte
    float l2=bahn?1.-abs(q):1.-l,k0=1.-smoothstep(vv-.10,vv+.02,l2+ko),t=texture2D(B,e).g,k=kern(t)*k0,h=hof(t)*k0,pu=.65+.35*sin(zeit*7.-l2*9.);D+=k*.88+k0*.14;F=mix(vD,vD*2.6+vH*.03,k*f);L=vH*(h-k*.90*smoothstep(.62,.95,t))*(.55+.8*bl)*pu+vH*exp(-abs(l2-vv)*10.)*h*.9;}
   else if(stil==5&&bahn){ // Gespannte Bahn (V. 0.9.74): ein Schleier aus Seide zieht sich über den Boden, Fasern laufen quer und längs, dazwischen klebt Haut
    vec2 b5=p+vec2(.10*sin(p.y*1.3+z*20.),0.);float fa=texture2D(A,vec2(b5.x*.62+z,p.y*.085+z*2.)).g,fb=texture2D(A,vec2(b5.x*.40+p.y*.12,p.y*.17-b5.x*.10+z*3.)).g,fc=texture2D(A,vec2(b5.x*.36-p.y*.15+z*5.,p.y*.19+b5.x*.12)).g,fd=texture2D(A,p*.9+z).g;
    float weich=1.-smoothstep(.50,1.02,abs(q)+(n-.5)*.7),fas=max(smoothstep(.085,.010,abs(fa-.5)),max(smoothstep(.075,.008,abs(fb-.5))*.8,smoothstep(.070,.008,abs(fc-.5))*.7)),haut=smoothstep(.42,.70,n*.6+fd*.4),an=exp(-abs(l+ko-vv)*8.)*smoothstep(0.,.08,v),zi=1.+.25*bl*sin(zeit*46.+p.y*9.);
    float da=voll*weich,k=da*(fas*.75+haut*.34);D=.04*weich+da*(.10+.08*n)+k*.62;L=vec3(.70,.64,.60)*(k*(.80+.40*an+.35*bl))*zi*(.6+.6*fd)+vR*smoothstep(-.20,-.02,s)*smoothstep(.40,.70,f)*(.10+.30*bl);}
   else if(stil==5){ // Netz: Fäden spannen sich
    float t=texture2D(B,bahn?vec2(q*.46+.5,abs(fract(p.y/H*.25+z)*2.-1.)):e).b,k=kern(t)*voll,h=hof(t)*voll;D+=voll*.22+h*.12;L=vH*(k*(1.0+.6*bl+.35*sin(zeit*22.+r*8.)*bl)+h*.34)+vH*front*(.14+k);}
   else if(stil==6||stil==7){ // Schriftzeichen im Kreis, eins nach dem anderen glimmt auf
    float zeile=stil==6?0.:1.,k=0.,h=0.,li=0.;
    if(bahn){float u=p.y/(H*3.4)-zeit*.10,y=q*.62+.5;float t=texture2D(A,vec2(u,.5+(y<.5?y*.5:.25+(y-.5)*.5)*.999)).a*step(abs(q),.80);k=kern(t);h=hof(t);li=smoothstep(.10,.0,abs(abs(q)-.88));float an=voll;L=vH*(k*(.35+.9*an)+h*.18+li*.5*smoothstep(.40,.66,f*.55+n*.5))*(.7+.8*bl);D+=.18+h*.2;}
    else{float um=rund?w/6.2832+.5:q*.5+.5,br=min(.30*R,.62);for(int i=0;i<2;i++){float ra=i==0?R-.10-br*.5:R*.50,b2=i==0?br:br*.74;if(i==1&&R<2.)break;float y=(ra+b2*.5-r)/b2;float dreh=i==0?1.:-1.,wd=max(1.,floor(6.2832*ra/(b2*(stil==6?4.6:7.6))+.5));
      li=max(li,smoothstep(.035,.0,abs(r-ra-b2*.56))+smoothstep(.03,.0,abs(r-ra+b2*.56)));if(y>0.&&y<1.){float u=-(w/6.2832)*wd+zeit*.035*dreh+z;vec2 tu=stil==6?vec2(u,y*.5):vec2(u,.5+y*.25+(i==1?.25:0.));float t=textureGrad(A,tu,dFdx(p)*wd/(6.2832*ra),dFdy(p)*wd/(6.2832*ra)).a,an=1.-smoothstep(vv*1.05-.05,vv*1.05,i==0?um:1.-um);k=max(k,kern(t)*(.28+.95*an));h=max(h,hof(t)*(.3+.7*an));}}
     float gl=(1.-smoothstep(0.,1.,l))*voll;float eing=smoothstep(.40,.64,f*.55+n*.5);L=vH*(k*(.62+.38*eing)+h*.20+li*.34*eing+gl*.10*(.5+f))*(.8+.75*bl);D+=.14+h*.25+k*.15+li*.40+gl*.10*n;}} // Linien wie in den Boden gebrannt, stellenweise verloschen
   else if(stil==8){ // Rauch zieht im Wirbel nach innen
    vec2 u=vec2((bahn?p.x*.35:w/6.2832*3.+(1.-l)*.9)-zeit*.10,(bahn?p.y*.22:l*.8)+zeit*.22+z);float t=texture2D(A,u).g*.62+texture2D(A,u*vec2(2.,1.9)+.37).g*.46,k=smoothstep(.42,.86,t),da=mix(.35,1.,voll);D+=k*.62*da;L=vH*(smoothstep(.60,1.,t)*.62*da+front*.30*t+pow(l,3.)*k*.28)*(.8+.9*bl);}
   else if(stil==9){ // Die Asche brennt von der Mitte her auf
    float br=l+(n-.5)*.34,k=1.-smoothstep(vv-.02,vv+.01,br),saum=exp(-abs(br-vv)*20.)*(1.-smoothstep(.95,1.,v)),t=texture2D(A,p*.42+z).r,fl=.55+.45*sin(zeit*9.+n*40.);float gk=smoothstep(.40,.70,zf(p*6.2+z*30.)),saum9=exp(-abs(br-vv+.015)*34.)*(1.-smoothstep(.95,1.,v));D+=k*(.56+.14*f)+saum*.35;F=mix(vD,vec3(.060,.052,.048)*(.4+f),k*.7);L=vH*vec3(1.,.70,.46)*(k*(kern(t)*.85+hof(t)*.16)*(.20+fl*.55+.7*bl)*(.35+.9*gk)+(saum9*.95+saum*.28)*(.12+1.1*gk));}
   else if(stil==11){ // Jagd: Pfeilspitzen zeigen vom Rand nach innen, danach schlägt es überall ein
    float N=max(8.,floor(R*5.2)),u=w/6.2832*N+.5,zelle=floor(u),x=(fract(u)-.5)*6.2832*r/N,y=R-r-.10-.16*(1.-min(1.,v*1.1)),an=smoothstep(0.,.12,v*1.15-fract(zelle*.38197)*.8),kopf=step(.26,y)*step(y,.74)*smoothstep(.02,-.02,abs(x)-.13*(.74-y)/.48),schaft=step(0.,y)*step(y,.30)*smoothstep(.012,-.006,abs(x)-.014),feder=step(-.02,y)*step(y,.13)*smoothstep(.014,-.004,abs(abs(x)-.035-.12*(.13-y)));
    float k=(kopf+schaft*.8+feder*.7)*an,gr=0.;if(v>=.999){for(int i=0;i<2;i++){vec2 c0=p*1.15+float(i)*.47,ce=floor(c0),fr=fract(c0)-.5;float h=fract(sin(dot(ce,vec2(12.99,78.23))+float(i)*3.7+z)*43758.5),t=fract(zeit*1.9+h),d=length(fr-(vec2(fract(h*17.),fract(h*31.))-.5)*.5);gr+=smoothstep(.05,0.,abs(d-t*.42))*(1.-t)*(1.-t)+smoothstep(.10,0.,d)*step(t,.16)*1.2;}}
    D=k*.6+min(1.,gr)*.22+.16*smoothstep(.30,.95,n+.25*f)*(1.-smoothstep(.55,1.,l));L=vH*(k*(.55+.9*bl*step(v,.999))+gr*.75*(.5+f));}
   else{ // Wasser (V. 0.9.75): dunkles Wasser quillt hoch, Tropfen schlagen Ringe, vorn läuft schmutziger Schaum
    vec2 d1=vec2(zeit*.42,zeit*.27);float h0=zf(p*1.5+d1)+.5*zn(p*4.1-d1*1.7),hx=zf((p+vec2(.05,0.))*1.5+d1)+.5*zn((p+vec2(.05,0.))*4.1-d1*1.7),hy=zf((p+vec2(0.,.05))*1.5+d1)+.5*zn((p+vec2(0.,.05))*4.1-d1*1.7);vec2 gr=vec2(hx-h0,hy-h0);float ringe=0.;
    for(int i=0;i<2;i++){vec2 c0=p*(.85+.35*float(i))+float(i)*.47+z*7.,ce=floor(c0),fr=fract(c0)-.5;float hh=fract(sin(dot(ce,vec2(12.99,78.23))+float(i)*3.7+z)*43758.5),tt=fract(zeit*(.7+.5*bl)+hh),d=length(fr-(vec2(fract(hh*17.),fract(hh*31.))-.5)*.4);ringe+=smoothstep(.055,0.,abs(d-tt*.40))*(1.-tt)*(1.-tt);}
    float glanz=pow(clamp((gr.x*.8+gr.y*.6)*7.+.10,0.,1.),1.6),bl2=zf(p*5.2+d1*1.5+gr*6.),adern=1.-abs(2.*zf(p*2.3-d1*.8+gr*4.)-1.),schaum=smoothstep(.44,.74,bl2*.55+adern*.45)*(exp(-abs(l+ko-vv)*7.)*smoothstep(0.,.08,v)+.55*smoothstep(.84,1.,l+(n-.5)*.3)*voll+.25*bl*n);
    D+=.24+voll*.44;F=vec3(.010,.014,.015)*(.6+n);D+=schaum*.20;L=vec3(.19,.215,.21)*(glanz*(.10+.75*voll)+ringe*(.10+.45*voll))+vec3(.24,.255,.245)*schaum*(.35+.65*bl2);}
   // Bahnen (V. 0.9.75): kein Rechteck mehr. Sie laufen ausgefranst an, die Seiten zerfasern in Erde und Asche
   float weich=1.,anlauf=1.;if(bahn&&stil!=5){float fz=zf(p*1.7+z*20.)*.6+zf(p*5.3-z*9.)*.4;anlauf=smoothstep(.02,.62,p.y/min(R*.6,2.2)-.25*qa(q)+(fz-.5)*1.1);weich=smoothstep(.0,.42,-seite/H+(fz-.52)*1.0)*anlauf;D*=weich;L*=anlauf;}
   // Rand: liegt immer genau auf der Trefferlinie. Beim Fächer trägt ihn der äußere Bogen, bei der Bahn laufen die Seiten nach vorn zu
   float stark=1.;if(!rund){float am=smoothstep(-.30,-.05,vorn);stark=bahn?smoothstep(0.,.45,l):mix(.34*smoothstep(.25,.95,l),1.-.75*pow(abs(q),8.),am);}
   float bruchstueck=mix(1.,smoothstep(.34,.62,texture2D(A,p*.95+z*3.1).g*(bahn?.55:1.)+(bahn?texture2D(A,p*.27-z).g*.52:0.)),rd.z),rand=smoothstep(-.15*rd.w,-.035*rd.w,s)*(1.-smoothstep(-.02,.03,s))*bruchstueck,schein=pow(clamp(1.+s/(.35+.16*R),0.,1.),2.2)*(.45+.55*f);
   // Der Rand ist verkohlte Erde, in der einzelne Körner glimmen, kein durchgehender Lichtstreifen
   float korn=texture2D(A,p*1.75+z*5.).g*.62+texture2D(A,p*3.9-z).g*.44,glimmt=smoothstep(.46,.74,korn),kohle=rand;rand*=.16+1.15*glimmt;schein*=.55+.35*glimmt;if(stil==3&&c.z<-.5){rand=schein=kohle=0.;}
   if(bahn){rand*=.62*anlauf;schein*=.42*weich;kohle*=anlauf*smoothstep(.35,.6,zf(p*3.1+z*7.));} // Bahnen sind lang: Der Rand darf nicht leuchten wie ein Strahl
   L+=vR*(rand*rd.y*(.55+.55*v+.9*bl)+schein*(stil==11?0.:.12+.20*v+.30*bl))*stark*(c.z<-.5?.5:1.);D+=(schein*(stil==11?.0:.14)+kohle*(stil==11?0.:.42))*stark;
   if(stil==5&&bahn)L*=1.-.62*bl; // Seide blitzt nicht
   if(c.w>.8){L*=1.45;D=D*1.25+.20;} // Blütenteppich: mehr Kontrast
   if(abs(b.y-${NR.geluebde}.)<.5){float zu=smoothstep(.02,.35,v)*(.50+.16*n)*weich;F=mix(vec3(.030,.025,.022)*(.6+f),F,smoothstep(.0,.5,D));D=max(D,zu);} // Ysolde: Asche deckt den glühenden Rissboden ab, so bleibt die Trefferfläche lesbar
   float en=c.y,al=innen*b.w;if(en>0.){float u=1.-en;L*=c.z>.5?u*u*(1.+1.1*exp(-en*9.)):u;D*=c.z>.5?1.-en*en:u;}
   gl_FragColor=vec4((F*D+L*.62)*al,min(.93,D)*al);
  }`});stoff.name='Bodenzeichen';stoff.glslVersion=null;
 const netz=new T.Mesh(geo,stoff);netz.name='Bodenzeichen';netz.frustumCulled=false;netz.renderOrder=3;netz.userData.ohneSchatten82=true;netz.visible=false;g.add(netz);
 const slots=[...Array(SL)].map((_,i)=>({i,da:false}));
 const zuSehen=o=>{for(;o.parent;o=o.parent)if(!o.visible)return false;return o===scene;};
 const hubVon=x=>x>=660?.22:x>380?1.0:.14;
 function legen(s){const {x,z,w}=s,r=s.r+.12,sw=sin(w),cw=cos(w);let k=s.i*V;s.lx=x;s.lz=z;s.lw=w;
  for(let j=0;j<K;j++)for(let i=0;i<K;i++,k++){const u=i/(K-1)*2-1,v=j/(K-1),q=s.bahn?u*(s.h+.1):u*r,l=s.bahn?-.1+v*(r+.1):s.fach?(v*(1+s.hin)-s.hin)*r:(v*2-1)*r,X=x+sw*l+cw*q,Z=z+cw*l-sw*q;ort.setXYZ(k,X,(s.y??boden(X,Z))+.045+s.i*.0012,Z);lok.setXY(k,q,l);}
  for(const a of [ort,lok]){a.addUpdateRange?.(s.i*V*a.itemSize,V*a.itemSize);a.needsUpdate=true;}}
 // an: Object3D, dessen Ort, Drehung und Sichtbarkeit gelten. Ohne an: feste Stelle x, z, w. dauer: füllt sich von selbst
 function neu({an=null,dreh=0,x=0,z=0,w=0,y,r=1,halb=PI,bahn=false,breite=1,wie=['bruch','eisen'],dauer=0,kraft=1,held=false,ausklang=.42}={}){
  const i=slots.findIndex(s=>!s.da);if(i<0)return null;const s=slots[i]={i};Object.assign(s,{da:true,an,dreh,x,z,w,y,r,h:bahn?breite*.5:halb,bahn,fach:!bahn&&halb<1.6,hin:bahn||halb<1.2?0:min(1,max(0,-cos(halb)+.1)),v:0,dauer,t:0,k:0,kraft,ende:0,treffer:0,held,ausklang,stil:SN[wie[0]]??0,farbe:NR[wie[1]]??0,saat:random(),lx:1e9,lz:0,lw:w});
  if(s.fach)s.hin=halb>1.45?.12:.04;if(an){s.x=an.position.x;s.z=an.position.z;s.w=an.rotation.y+dreh;}return s;}
 function weg(s,treffer=false){if(!s?.da||s.ende>0)return;s.ende=.001;s.treffer=treffer?1:0;s.an=null;}
 // Alte Aufrufe nennen nur eine Farbe: daraus wird die passende Art
 const ART={eisen:'staub',grab:'staub',namen:'staub',seide:'staub',stahl:'staub',wind:'staub',kalt:'seele',wasser:'wasser',seele:'seele',violett:'seele',blut:'seele',wein:'seele',bein:'dornen',wurzel:'seele',gold:'glut',glut:'glut',geluebde:'staub'},gemerkt=new Map(),fc=new T.Color();
 function nahe(hex){let n=gemerkt.get(hex);if(n)return n;fc.setHex(hex);const m=max(fc.r,fc.g,fc.b,1e-4),a=[fc.r/m,fc.g/m,fc.b/m];if(min(...a)>.2)n='grab';else{let d=9;for(const k of ['glut','gold','violett','blut','wasser','kalt','wind']){const h=TON[k][1],q=max(...h),x=h.reduce((s,v,i)=>s+(v/q-a[i])**2,0);if(x<d){d=x;n=k;}}}gemerkt.set(hex,n);return n;}
 function welle(o,hex,r,{art,farbe=nahe(hex),kraft=.9,dauer=.30+.05*r}={}){return woge(o.x,o.z,{r0:r*.22,r1:r,dauer,hoch:.24+.10*r,art:art||ART[farbe]||'staub',farbe,kraft,y:o.x<14?(o.y||0):undefined});}
 // ---------- Wogen ----------
 const WO=7,WS=80,wg=new T.BufferGeometry(),wOrt=new T.BufferAttribute(new Float32Array(WO*(WS+1)*3*3),3),wLage=new T.BufferAttribute(new Float32Array(WO*(WS+1)*3*4),4),wArt=new T.BufferAttribute(new Float32Array(WO*(WS+1)*3*3),3),wIx=[];
 for(let o=0;o<WO;o++)for(let i=0;i<WS;i++)for(let j=0;j<2;j++){const a=(o*(WS+1)+i)*3+j;wIx.push(a,a+3,a+1,a+1,a+3,a+4);}for(const [n,a] of [['position',wOrt],['lage',wLage],['art',wArt]]){a.setUsage(T.DynamicDrawUsage);wg.setAttribute(n,a);}wg.setIndex(wIx);wg.setDrawRange(0,0);const WJE=WS*12;
 const wStoff=new T.ShaderMaterial({uniforms:{A:Aa,zeit:uhrU,...farben},...mischung,
  vertexShader:kopf+`attribute vec4 lage;attribute vec3 art;varying vec4 l;varying vec2 q;flat varying int st;varying vec3 vD,vH,vR;void main(){l=lage;q=art.xy;int f=int(art.z+.5);st=f/${NAMEN.length};f-=st*${NAMEN.length};vD=dunkel[f];vH=hell[f];vR=rot[f];gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  // l: Umlauf in Metern, Reihe (0 hinten, 1 Fuß, 2 Kamm), Kraft, Alter 0..1 · q: Umlauf in Wiederholungen, Zufall
  fragmentShader:`uniform sampler2D A;uniform float zeit;varying vec4 l;varying vec2 q;flat varying int st;varying vec3 vD,vH,vR;void main(){float h=l.y-1.,k=l.z,t=l.w,n=texture2D(A,vec2(q.x*.5+q.y,h*.35-t*.9)).g,f=texture2D(A,vec2(q.x*1.5-q.y,h*.7-t*1.7)).g,fa=texture2D(A,vec2(q.x*2.+q.y,h*.30-t*.6)).b;vec3 L=vec3(0.);float D;
   if(h<0.){float u=1.+h;D=u*u*(.20+.45*n)*(1.-t);float kr=texture2D(A,vec2(q.x*2.,h*.8+q.y)).r;L=(st==0?vH*.10:vH*.34)*u*u*(.25+smoothstep(.3,.8,kr))*(1.-t);float fuss=smoothstep(-.22,0.,h)*smoothstep(.34,.66,n*.6+f*.4);L+=vR*fuss*(.40+.6*f);}
   else{float oben=1.-h,rauh=smoothstep(h*.80-.06,h*.80+.30,n*.72+f*.42);D=rauh*pow(oben,1.1)*.62;float fuss=smoothstep(.16,0.,h)*smoothstep(.34,.66,n*.6+f*.4);
    if(st==0){L=vH*.20*rauh*oben*(.4+f)+vR*fuss*.55*(.5+f);}
    else if(st==1){float g1=texture2D(A,vec2(q.x*.23+q.y,t*.35)).g,g2=texture2D(A,vec2(q.x*.9-q.y+(n-.5)*.22*h,h*.22-t*1.3)).g,g3=texture2D(A,vec2(q.x*2.3+q.y*2.+(f-.5)*.25*h,h*.40-t*2.2)).g;
      float hh=.22+1.05*smoothstep(.28,.72,g1),y=h/hh,d=g2*.85+g3*.55-.16-y*.72,k1=smoothstep(.0,.42,d),k2=smoothstep(.30,.78,d)*(1.-h);
      L=(vR*vec3(.62,.34,.25)*k1*(1.-k1*.45)+vH*k2*1.15)*smoothstep(1.02,.7,h)+vR*fuss*.5;D=max(D*.55,smoothstep(-.35,.15,d)*(1.-h)*.72);}
    else if(st==2){float y=1.-h;float s=texture2D(A,vec2(q.x*2.,.5+y*.25)).a;L=vH*(smoothstep(.52,.8,s)*1.25+smoothstep(.04,.6,s)*.28+.10*rauh*oben)+vR*(fuss*.8+smoothstep(.93,.99,h)*.4);D=D*.55+smoothstep(.04,.6,s)*.25;}
    else if(st==3){L=vH*(rauh*oben*.42*(.3+n)+pow(fa,2.)*oben*.35)+vR*fuss*.6;D*=.75;}
    else if(st==4){float ka=smoothstep(.10,.0,abs(h-.55-(n-.5)*.7));L=vH*(ka*.7+rauh*oben*.22+fuss*.5*f)+vR*fuss*.35;D*=1.05;}
    else{float za=abs(fract(q.x*9.+n*.4)*2.-1.),dorn=1.-smoothstep(.0,.10,h-(1.-za)*(.45+.75*f));L=vH*dorn*smoothstep(.5,.0,abs(za-.5))*.35+vR*(fuss*.9+dorn*.16);D=max(dorn*.92,D*.6);}}
   float al=k*min(1.,t*14.);gl_FragColor=vec4((vD*D+L*.62)*al,min(.9,D)*al);}`});wStoff.name='Bodenwoge';
 const wand=new T.Mesh(wg,wStoff);wand.name='Bodenwoge';wand.frustumCulled=false;wand.renderOrder=4;wand.userData.ohneSchatten82=true;wand.visible=false;g.add(wand);
 const wogen=[...Array(WO)].map((_,i)=>({i,da:false}));
 // Läuft von r0 nach r1. dauer: gleichmäßig in dieser Zeit. Ohne dauer setzt der Aufrufer jedes Bild s.r (Wellen, die treffen)
 function woge(x,z,{r0=.4,r1=4,dauer=0,hoch=.7,art='staub',farbe='grab',kraft=1,y}={}){const a=wogen.find(s=>!s.da)||wogen.filter(s=>s.dauer).sort((a,b)=>b.t/b.dauer-a.t/a.dauer)[0];if(!a)return null;const s=wogen[a.i]={i:a.i};Object.assign(s,{da:true,x,z,y,r0,r1,r:r0,dauer,t:0,hoch,kraft,k:kraft,alter:0,art:(WOGEN[art]??0)*NAMEN.length+(NR[farbe]??0),saat:random(),ende:false});return s;}
 function wogeLegen(s){const o=s.i*(WS+1)*3,wd=max(2,Math.round(max(s.r0,s.r1)*.55)),r=max(.05,s.r),tief=min(r,.5+s.r1*.10),h=s.hoch*min(1,.35+s.alter*3)*(1-.55*s.alter);for(let i=0;i<=WS;i++){const w=i/WS*2*PI,sx=sin(w),cz=cos(w),x=s.x+sx*r,z=s.z+cz*r,y=(s.y??boden(x,z))+.06,k=o+i*3,hi=r-tief,yi=s.y??boden(s.x+sx*hi,s.z+cz*hi);
   wOrt.setXYZ(k,s.x+sx*hi,yi+.07,s.z+cz*hi);wOrt.setXYZ(k+1,x,y,z);wOrt.setXYZ(k+2,s.x+sx*(r+h*.22),y+h,s.z+cz*(r+h*.22));for(let j=0;j<3;j++){wLage.setXYZW(k+j,i,j,s.k,s.alter);wArt.setXYZ(k+j,i/WS*wd,s.saat,s.art);}}}
 function tick(dt){uhr+=dt;uhrU.value=uhr;let hoechst=-1;
  for(const s of slots){if(!s.da)continue;const i=s.i*4;
   if(s.an){if(!zuSehen(s.an)){weg(s,s.v>.9);}else{s.x=s.an.position.x;s.z=s.an.position.z;s.w=s.an.rotation.y+s.dreh;}}
   if(s.ende>0){s.ende+=dt/(s.treffer?s.ausklang:.16);if(s.ende>=1){s.da=false;tb[i+3]=0;continue;}}else if(s.dauer){s.t+=dt;s.v=min(1,s.t/s.dauer);if(s.t>=s.dauer)weg(s,true);}
   s.k=min(1,s.k+dt*9);if(abs(s.x-s.lx)+abs(s.z-s.lz)>.05||s.h<3&&abs(s.w-s.lw)>.03)legen(s);
   ta[i]=s.bahn?1:0;ta[i+1]=s.r;ta[i+2]=s.h;ta[i+3]=min(1,max(0,s.v));tb[i]=s.stil;tb[i+1]=s.farbe;tb[i+2]=s.lw-s.w;tb[i+3]=s.k*s.kraft;tc[i]=s.saat;tc[i+1]=s.ende;tc[i+2]=s.held?-1:s.treffer;tc[i+3]=hubVon(s.x);hoechst=s.i;}
  netz.visible=hoechst>=0&&da;geo.setDrawRange(0,(hoechst+1)*JE);
  let wh=-1;for(const s of wogen){if(!s.da)continue;if(s.dauer){s.t+=dt;const u=min(1,s.t/s.dauer);s.r=s.r0+(s.r1-s.r0)*(1-(1-u)*(1-u));s.alter=u;s.k=s.kraft*(1-u*u);if(u>=1)s.ende=true;}else{s.alter=min(1,max(0,(s.r-s.r0)/(s.r1-s.r0)));s.k=s.kraft*(1-s.alter**6);}
   if(s.ende){s.da=false;s.k=0;wogeLegen(s);continue;}wogeLegen(s);wh=s.i;}
  wand.visible=wh>=0&&da;if(wh>=0||wand.war){wOrt.needsUpdate=wLage.needsUpdate=wArt.needsUpdate=true;}wand.war=wh>=0;wg.setDrawRange(0,(wh+1)*WJE);}
 function ruhe(){for(const s of slots){s.da=false;tb[s.i*4+3]=0;}for(const s of wogen)s.da=false;netz.visible=wand.visible=false;}
 return {g,neu,weg,woge,welle,tick,ruhe,slots,wogen,laden,wieVon,farbe:n=>NR[n]??0,
  // Einmal alles sichtbar, damit die Shader schon beim Laden entstehen
  probe(an,o){if(an){const s=neu({x:o.x,z:o.z,y:o.y||0,r:1});if(s)s.v=.5;woge(o.x,o.z,{r1:1,dauer:9,y:o.y||0});tick(.02);netz.visible=wand.visible=true;}else ruhe();}};
}
