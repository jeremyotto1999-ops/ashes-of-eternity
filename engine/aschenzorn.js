// Aschenzorn (ab V. 0.9.28): Ring aus Asche und Glut, der vom Einschlag der Waffe nach außen rollt.
// Hier steht nur das Bild: Walze, Risse im Boden, Flocken und Funken, Steinsplitter, Sog beim Ausholen.
// Treffer, Aufladung und Bewegung stehen in index.html (zorn82). Alles wird beim Laden einmal gebaut, kein neues Licht.
export const ZORN={weit:4.9,dauer:.62,bewegung:1.95,einschlag:.95,vorn:1.32};
// Radius des Rings zur Zeit t (Sekunden nach dem Einschlag): schnell heraus, dann schwer auslaufend
export const ringRadius=(t,weit=ZORN.weit)=>{const u=Math.min(1,Math.max(0,t/ZORN.dauer));return .35+(weit-.35)*(1-Math.pow(1-u,1.9));};

export function aschenzorn(T,{scene,boden,versperrt,wenig=()=>false}){
 const N=64,REIHEN=5,SCHALEN=3,STUFEN=[1.2,2.5,3.8,5.1];
 const pixel={value:600},alter={value:9},sog={value:-1},staerke={value:1},g=new T.Group();g.name='Aschenzorn';g.visible=false;scene.add(g);
 const u={alter,pixel,sog,staerke,radius:{value:0},spitze:{value:new T.Vector3()},risse:{value:null}};
 const RAUSCH=`float hz(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
 float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}
 float fb(vec2 p){return rs(p)*.55+rs(p*2.13+7.1)*.30+rs(p*4.31-3.7)*.15;}`;
 // Höhe des Bodens je Winkel und Entfernung, dazu die Stelle, an der eine Mauer den Ring aufhält
 const HOEHE=`attribute vec4 hoch;attribute float halt;float grund(float r){vec4 s=vec4(${STUFEN.map(v=>v.toFixed(1)).join()});return r<s.x?mix(0.,hoch.x,r/s.x):r<s.y?mix(hoch.x,hoch.y,(r-s.x)/(s.y-s.x)):r<s.z?mix(hoch.y,hoch.z,(r-s.y)/(s.z-s.y)):mix(hoch.z,hoch.w,min(1.,(r-s.z)/(s.w-s.z)));}`;
 const stoff=(name,vs,fs,o={})=>{const m=new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,...o});m.name=name;return m;};

 // Beide Netze teilen sich je Winkel dieselben Werte
 const messung=[];const eintragen=(geo,winkel)=>{const n=winkel.length;geo.setAttribute('winkel',new T.Float32BufferAttribute(winkel,1));const h=new T.Float32BufferAttribute(new Float32Array(n*4),4),a=new T.Float32BufferAttribute(new Float32Array(n).fill(9),1);h.setUsage(T.DynamicDrawUsage);a.setUsage(T.DynamicDrawUsage);geo.setAttribute('hoch',h);geo.setAttribute('halt',a);geo.boundingSphere=new T.Sphere(new T.Vector3(),7);messung.push({winkel:winkel.map(w=>Math.round(w/(2*Math.PI)*N)%N),h,a});};
 // ---- Walze ----
 const walze=(()=>{const geo=new T.BufferGeometry(),p=[],w=[],ix=[];for(let s=0;s<SCHALEN;s++){const o=p.length/3;for(let i=0;i<=N;i++)for(let j=0;j<=REIHEN;j++){p.push(j/REIHEN,s,i/N);w.push(i/N*2*Math.PI);}for(let i=0;i<N;i++)for(let j=0;j<REIHEN;j++){const a=o+i*(REIHEN+1)+j,b=a+REIHEN+1;ix.push(a,b,a+1,b,b+1,a+1);}}
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);eintragen(geo,w);
  const m=stoff('Aschenzorn Walze',`attribute float winkel;uniform float alter,radius;varying vec2 q;varying float vS,vV,vHalt,vLicht,vNaht;${RAUSCH}${HOEHE}
   void main(){float v=position.x,s=position.y,a=winkel,z=alter/${ZORN.dauer.toFixed(2)};vV=v;vS=s;
    float wulst=rs(vec2(sin(a),cos(a))*7.6+vec2(s*5.,alter*3.))*.6+rs(vec2(cos(a),sin(a))*17.8+vec2(alter*5.,-s*3.))*.4;
    // Querschnitt: vorn steil, oben überschlagend, hinten flach auslaufend
    float hoehe=(.50+.62*smoothstep(0.,.35,z))*(.62+.75*wulst)*(1.-.24*s)*(1.-.45*smoothstep(.75,1.7,z)),t=v*3.1416;
    float r=radius-.10*s-(.62+.45*z)*(v-.12)+.26*sin(t)*sin(t)*wulst;r=max(.05,r);float y=sin(min(3.1416,t*1.12))*hoehe;
    q=vec2(a*radius*1.15+s*4.7,v*2.3+alter*5.2+s*1.9);vHalt=1.-smoothstep(halt-.35,halt+.1,radius);vLicht=y/1.1;vNaht=(a-5.68)/.6;
    vec3 o=vec3(sin(a)*r,grund(r)+.03+y,cos(a)*r);gl_Position=projectionMatrix*modelViewMatrix*vec4(o,1.);}`,
   `uniform float alter,staerke,radius;varying vec2 q;varying float vS,vV,vHalt,vLicht,vNaht;${RAUSCH}
   void main(){float z=alter/${ZORN.dauer.toFixed(2)},n=fb(q*vec2(1.,1.5)),f=fb(q*2.7+9.);
    // Anfang und Ende des Kreises gehen weich ineinander über
    if(vNaht>0.){vec2 e=q-vec2(6.28319*radius*1.15,0.);float w=smoothstep(0.,1.,vNaht);n=mix(n,fb(e*vec2(1.,1.5)),w);f=mix(f,fb(e*2.7+9.),w);}
    float form=smoothstep(0.,.16,vV)*(1.-smoothstep(.55,1.,vV)),dicht=form*smoothstep(.26,.62,n+.20*form)*(1.-.85*smoothstep(.42,.86,vLicht+(f-.5)*.8)),weg=1.-smoothstep(.72,1.62,z+n*.35);
    float al=dicht*(.88-.16*vS)*weg*vHalt*smoothstep(0.,.05,alter);if(al<.006)discard;
    vec3 asche=mix(vec3(.060,.055,.052),vec3(.33,.32,.315),clamp(vLicht*.85+f*.42-.16,0.,1.));
    // Glut unten an der Vorderkante und in den Falten, kühlt beim Rollen ab
    float falte=smoothstep(.46,.30,n)*smoothstep(.2,.62,f),unten=1.-smoothstep(.02,.50,vLicht),heiss=(falte*1.3+unten*smoothstep(.40,.72,f)*1.5)*(1.-smoothstep(.35,1.25,z));
    vec3 glut=mix(vec3(.50,.036,.006),vec3(1.35,.36,.075),clamp(heiss*.9,0.,1.))*heiss*staerke;
    gl_FragColor=vec4(asche*al+glut*al,al);}`);
  const o=new T.Mesh(geo,m);o.renderOrder=6;return o;})();

 // ---- Risse im Boden: einmal gezeichnet, im Shader geöffnet und abgekühlt ----
 u.risse.value=(()=>{const n=512,c=document.createElement('canvas');c.width=c.height=n;const x=c.getContext('2d');let saat=77;const zz=()=>(saat=(saat*16807)%2147483647)/2147483647;x.fillStyle='#000';x.fillRect(0,0,n,n);x.lineCap='round';x.globalCompositeOperation='lighter';
  const ast=(px,py,w,l,b,tief)=>{let r=0;while(r<l){const s=7+zz()*13,wn=w+(zz()-.5)*.95,qx=px+Math.cos(wn)*s,qy=py+Math.sin(wn)*s,k=Math.max(.45,b*(1-r/l));for(const [br,f] of [[k*5.5,'#0a1400'],[k*2.4,'#2a0c00'],[k,'#ff0000']]){x.strokeStyle=f;x.lineWidth=br;x.beginPath();x.moveTo(px,py);x.lineTo(qx,qy);x.stroke();}
    if(tief<2&&zz()<.27)ast(qx,qy,wn+(zz()<.5?-1:1)*(.45+zz()*.7),(l-r)*(.3+zz()*.35),k*.62,tief+1);px=qx;py=qy;w+=(wn-w)*.45;r+=s;}};
  for(let i=0;i<13;i++)ast(n/2,n/2,i/13*6.283+(zz()-.5)*.35,n*(.24+.22*zz()),2.3+zz()*1.5,0);
  const t=new T.CanvasTexture(c);t.anisotropy=4;return t;})();
 const risse=(()=>{const geo=new T.BufferGeometry(),p=[],w=[],ix=[],M=4;for(let i=0;i<=N;i++)for(let j=0;j<=M;j++){p.push(j/M,0,0);w.push(i/N*2*Math.PI);}for(let i=0;i<N;i++)for(let j=0;j<M;j++){const a=i*(M+1)+j,b=a+M+1;ix.push(a,b,a+1,b,b+1,a+1);}
  geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setIndex(ix);eintragen(geo,w);
  const m=stoff('Aschenzorn Risse',`attribute float winkel;varying vec2 q;varying float vR,vHalt;${HOEHE}void main(){float r=position.x*4.7;vR=r;q=vec2(sin(winkel),cos(winkel))*r;vHalt=1.-smoothstep(halt-.25,halt+.05,r);gl_Position=projectionMatrix*modelViewMatrix*vec4(q.x,grund(r)+.045,q.y,1.);}`,
   `uniform sampler2D risse;uniform float alter,radius,staerke;varying vec2 q;varying float vR,vHalt;${RAUSCH}
   void main(){vec3 k=texture2D(risse,q/9.6+.5).rgb;float n=fb(q*1.7),offen=1.-smoothstep(radius-.5,radius+.05,vR),fern=1.-smoothstep(2.4,4.6,vR+n*.9);
    // Ruß bleibt am längsten, die Glut kühlt von außen nach innen ab
    float kalt=alter*(.62+.30*vR+.5*n),heiss=max(0.,1.-kalt/1.9),flim=.82+.18*sin(alter*17.+n*30.);
    float spalt=k.r*smoothstep(0.,.10,heiss),saum=(k.g*3.2+k.r*.25)*heiss*heiss;
    vec3 glut=(mix(vec3(.46,.030,.005),vec3(1.30,.36,.085),smoothstep(.40,1.,heiss))*spalt*heiss+vec3(.42,.045,.006)*saum*.8)*flim*staerke*mix(.45,1.,smoothstep(.1,.9,vR));
    float ende=1.-smoothstep(2.6,3.5,alter),russ=clamp((1.-smoothstep(.1,2.7,vR+n*1.5))*.62+k.r*.75,0.,.82)*ende;
    float a=russ*offen*vHalt*fern;gl_FragColor=vec4(vec3(.012,.010,.010)*a+glut*offen*vHalt*fern*ende,a);}`,{polygonOffset:true,polygonOffsetFactor:-3,polygonOffsetUnits:-3});
  const o=new T.Mesh(geo,m);o.renderOrder=2;return o;})();

 // ---- Flocken und Funken: Flug wird auf der Grafikkarte gerechnet ----
 const punkte=(n,name,vs)=>{const geo=new T.BufferGeometry(),p=[],b=[];for(let i=0;i<n;i++){p.push(Math.random(),Math.random(),Math.random());b.push(Math.random(),i/n);}geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('art',new T.Float32BufferAttribute(b,2));geo.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),7);
  const o=new T.Points(geo,stoff(name,vs,`varying float wert,heiss,dreh;void main(){vec2 p=gl_PointCoord-.5;float c=cos(dreh),s=sin(dreh);p=mat2(c,-s,s,c)*p;float d=heiss>.02?length(p):length(p*vec2(1.,1.9));float a=(1.-smoothstep(.16,.5,d))*wert;if(a<.01)discard;
    vec3 f=mix(vec3(.29,.28,.275),vec3(1.9,.62,.13),heiss);gl_FragColor=vec4(f*a,a*mix(.92,.25,heiss));}`));o.renderOrder=7;return o;};
 const flocken=punkte(230,'Aschenzorn Flocken',`attribute vec2 art;uniform float alter,pixel;varying float wert,heiss,dreh;
  void main(){float a=position.x*6.2832,glut=step(.52,art.x),t=max(0.,alter-.02-position.z*.10),leben=mix(1.5+1.5*position.y,.45+.75*position.y,glut),b=t/leben;
   float zug=mix(2.4,3.0,glut),v=mix(3.2+5.8*position.z,4.6+9.*position.z,glut),r=.2+v*(1.-exp(-zug*t))/zug;
   float y=.12+mix((1.0+2.0*art.y)*(1.-exp(-2.2*t))/1.4-.34*t,(2.1+4.4*art.y)*t-5.2*t*t,glut);y=max(.05,y);
   vec3 o=vec3(sin(a)*r+sin(alter*2.3+a*4.)*.13*t,y,cos(a)*r+cos(alter*1.9+a*7.)*.13*t);vec4 mv=modelViewMatrix*vec4(o,1.);gl_Position=projectionMatrix*mv;
   heiss=glut*(1.-.55*b)+.35*(1.-glut)*max(0.,1.-b*4.);dreh=a+alter*(2.+4.*art.y);wert=b>=1.||alter<.02?0.:smoothstep(0.,.06,t)*(1.-smoothstep(.55,1.,b))*mix(.85,1.,glut);
   gl_PointSize=wert<=0.?0.:clamp(mix(.045+.055*art.y,.026+.030*art.y,glut)*pixel/-mv.z,1.3,16.);}`);
 // Beim Ausholen kriecht Glut über den Boden heran und steigt zur Klinge
 const ziehen=punkte(80,'Aschenzorn Sog',`attribute vec2 art;uniform float sog,pixel;uniform vec3 spitze;varying float wert,heiss,dreh;
  void main(){float a=position.x*6.2832,ab=position.y*.50,t=clamp((sog-ab)/(.98-ab),0.,1.),k=t*t*(3.-2.*t),r=mix(1.5+1.9*position.z,0.,k),d=a+k*1.5;
   vec3 o=mix(vec3(sin(d)*r,.05+.35*sin(t*3.14)*art.y,cos(d)*r),spitze,k*k);vec4 mv=modelViewMatrix*vec4(o,1.);gl_Position=projectionMatrix*mv;
   heiss=mix(.25,1.,k)*step(.25,art.x);dreh=a+sog*5.;wert=sog<0.?0.:smoothstep(0.,.15,t)*(1.-smoothstep(.93,1.,t));gl_PointSize=wert<=0.?0.:clamp((.026+.034*art.y)*pixel/-mv.z,1.3,12.);}`);

 // ---- Steinsplitter ----
 const S=16,stein=(()=>{const geo=new T.IcosahedronGeometry(1,0),p=geo.attributes.position,m=new Map();for(let i=0;i<p.count;i++){const k=[p.getX(i),p.getY(i),p.getZ(i)].map(v=>v.toFixed(3)).join();if(!m.has(k))m.set(k,.62+Math.random()*.6);const f=m.get(k);p.setXYZ(i,p.getX(i)*f,p.getY(i)*f*.62,p.getZ(i)*f);}geo.computeVertexNormals();
  const o=new T.InstancedMesh(geo,new T.MeshStandardMaterial({color:0x3d3a37,roughness:.96,metalness:0,flatShading:true}),S);o.name='Aschenzorn Steine';o.frustumCulled=false;o.instanceMatrix.setUsage(T.DynamicDrawUsage);return o;})();
 const flug=Array.from({length:S},()=>({p:new T.Vector3(),v:new T.Vector3(),a:new T.Vector3(),w:0,s:0,r:0})),hilf=new T.Object3D();
 g.add(walze,risse,flocken,ziehen,stein);for(const o of [walze,risse,flocken,ziehen])o.frustumCulled=false;

 // ---- Ablauf ----
 let ohneRisse=false,phase='aus',mess=N,mitte=new T.Vector3(),messwerte=Array.from({length:N},()=>[0,0,0,0,9,0]);
 // Ausholen: Boden und Mauern werden über die Bilder verteilt gemessen, damit kein Bild lang wird
 function ausholen(x,y,z){phase='sog';sog.value=0;alter.value=9;mess=0;mitte.set(x,y,z);g.position.copy(mitte);g.visible=true;zeigen();}
 function messen(n){for(;n>0&&mess<N;n--,mess++){const w=mess/N*2*Math.PI,s=Math.sin(w),c=Math.cos(w),l=messwerte[mess];for(let i=0;i<4;i++)l[i]=Math.max(-1.6,Math.min(1.6,boden(mitte.x+s*STUFEN[i],mitte.z+c*STUFEN[i])-mitte.y));let zu=0;for(let k=0;k<11;k++)if(versperrt(mitte.x+s*(.5+k*.42),mitte.z+c*(.5+k*.42)))zu|=1<<k;l[5]=zu;}
  if(mess===N){mess++;halten();for(const m of messung){m.winkel.forEach((w,i)=>{const l=messwerte[w];m.h.setXYZW(i,l[0],l[1],l[2],l[3]);m.a.setX(i,l[4]);});m.h.needsUpdate=m.a.needsUpdate=true;}}}
 // Mauern halten den Ring auf. Über Kisten, Grabsteine und anderes Schmales rollt er hinweg: Dort ist links und rechts daneben frei.
 function halten(){for(let i=0;i<N;i++){const l=messwerte[i];l[4]=9;for(let k=0;k<11&&l[4]===9;k++){if(!(l[5]>>k&1))continue;const r=.5+k*.42,d=Math.min(12,Math.ceil(1.3/r/(2*Math.PI)*N)),nah=(k>1?31<<k-2:31>>2-k)&2047;if(messwerte[(i+d)%N][5]&nah||messwerte[(i-d+N)%N][5]&nah)l[4]=r;}}}
 function zeigen(){const an=phase==='ring';walze.visible=an&&alter.value<ZORN.dauer*1.75;risse.visible=an&&!ohneRisse;flocken.visible=an&&alter.value<3.1;stein.visible=an&&alter.value<1.5;ziehen.visible=phase==='sog';}
 function einschlag(kraft=1,ohne=false){ohneRisse=ohne;if(mess<N)messen(N);phase='ring';alter.value=0;sog.value=-1;staerke.value=kraft;u.radius.value=0;
  for(const f of flug){const w=Math.random()*6.283,v=1.6+Math.random()*3.4;f.p.set(Math.sin(w)*.25,.1,Math.cos(w)*.25);f.v.set(Math.sin(w)*v,2.2+Math.random()*3.4,Math.cos(w)*v);f.a.set(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize();f.w=4+Math.random()*9;f.s=.035+Math.random()*.075;f.r=Math.random()*6;}zeigen();}
 function abbruch(){if(phase==='sog'){phase='aus';sog.value=-1;g.visible=false;}}
 function leer(){phase='aus';g.visible=false;sog.value=-1;alter.value=9;}
 function tick(dt,hoehePixel,spitze){
  if(phase==='aus')return;pixel.value=hoehePixel*1.25;
  if(phase==='sog'){sog.value+=dt/ZORN.einschlag;messen(3);if(spitze)u.spitze.value.copy(spitze).sub(mitte);if(sog.value>1.3)leer();return;}
  alter.value+=dt;const t=alter.value;u.radius.value=ringRadius(t)+Math.max(0,t-ZORN.dauer)*.5;
  if(t<1.5){let i=0;for(const f of flug){f.v.y-=dt*11;f.p.addScaledVector(f.v,dt);f.r+=f.w*dt;if(f.p.y<.03){f.p.y=.03;f.v.y*=-.28;f.v.x*=.45;f.v.z*=.45;f.w*=.4;}hilf.position.copy(f.p);hilf.quaternion.setFromAxisAngle(f.a,f.r);hilf.scale.setScalar(f.s*Math.min(1,(1.5-t)/.35));hilf.updateMatrix();stein.setMatrixAt(i++,hilf.matrix);}stein.instanceMatrix.needsUpdate=true;}
  zeigen();if(t>3.5)leer();
 }
 // Beim Laden einmal zeichnen, damit im Kampf kein Shader mehr entsteht
 function probe(an,o){if(an){g.visible=true;g.position.set(o.x,o.y||0,o.z);alter.value=.3;u.radius.value=2;sog.value=.5;for(const m of g.children)m.visible=true;hilf.position.set(0,.2,0);hilf.scale.setScalar(.05);hilf.updateMatrix();for(let i=0;i<S;i++)stein.setMatrixAt(i,hilf.matrix);stein.instanceMatrix.needsUpdate=true;}else leer();}
 return {halt:w=>{const i=((Math.round(w/(2*Math.PI)*N)%N)+N)%N;return messwerte[i][4];},ausholen,einschlag,abbruch,leer,tick,probe,gruppe:g,get laeuft(){return phase!=='aus'},get alter(){return phase==='ring'?alter.value:-1},reicht:(x,z,r)=>{const w=Math.atan2(x-mitte.x,z-mitte.z),i=((Math.round(w/(2*Math.PI)*N)%N)+N)%N;return r<=messwerte[i][4]+.35;},mitte};
}
