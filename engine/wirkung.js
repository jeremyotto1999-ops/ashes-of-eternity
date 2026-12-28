// Gemeinsame Effekt-Bibliothek für Jäger und alle Siegelgestalten ab V. 0.9.52. Keine Lichter, alles entsteht beim Laden.
// Höchstens fünf Zeichnungen: Topf (Staub, Funken, Splitter), Boden (Lachen, Zielkreise, Stoßringe), Spuren, Geschosse, Schweife.
// Farben kommen aus PALETTE: jede Gestalt bekommt ihren eigenen Ton, ohne einen neuen Shader zu bauen.
export const PALETTE={ // dunkel, hell (linear)
 staub:[[.055,.043,.034],[.30,.25,.20]],wind:[[.030,.040,.028],[.50,.64,.42]],glut:[[.060,.018,.006],[1.6,.58,.12]],stahl:[[.05,.05,.055],[1.0,1.0,.95]],
 blut:[[.050,.003,.006],[.85,.03,.05]],violett:[[.030,.008,.062],[.62,.28,1.2]],geist:[[.020,.032,.050],[.42,.72,1.0]],gold:[[.050,.034,.014],[1.3,.86,.34]]};
const NAMEN=Object.keys(PALETTE),NR=Object.fromEntries(NAMEN.map((n,i)=>[n,i]));
export function wirkungBauen(T,{scene}){
 const g=new T.Group();g.name='Wirkung';g.userData.beweglich=true;scene.add(g);let uhr=0;const zeit={value:0},zf=Math.random,Z=NAMEN.length;
 const farben={dunkel:{value:NAMEN.map(n=>new T.Vector3(...PALETTE[n][0]))},hell:{value:NAMEN.map(n=>new T.Vector3(...PALETTE[n][1]))}},kopf=`uniform vec3 dunkel[${Z}],hell[${Z}];`;
 const mischung={transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation};
 const GR=128,feld=new Uint8Array(GR*GR*4),gitter=k=>{const a=[...Array(k*k)].map(()=>zf());return (x,y)=>{x*=k;y*=k;const i=Math.floor(x),j=Math.floor(y),f=x-i,h=y-j,s=f*f*(3-2*f),t=h*h*(3-2*h),q=(a1,b1)=>a[((b1%k)+k)%k*k+((a1%k)+k)%k];return (q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t;};};
 {const a=[4,9,19,37].map(gitter),b=[6,13,27].map(gitter);for(let y=0;y<GR;y++)for(let x=0;x<GR;x++){const u=x/GR,v=y/GR,i=(y*GR+x)*4;feld[i]=255*(a[0](u,v)*.42+a[1](u,v)*.28+a[2](u,v)*.19+a[3](u,v)*.11);feld[i+1]=255*(b[0](u,v)*.5+b[1](u,v)*.3+b[2](u,v)*.2);feld[i+3]=255;}}
 const rausch=new T.DataTexture(feld,GR,GR);rausch.wrapS=rausch.wrapT=T.RepeatWrapping;rausch.magFilter=T.LinearFilter;rausch.minFilter=T.LinearMipmapLinearFilter;rausch.generateMipmaps=true;rausch.needsUpdate=true;const bild={value:rausch};
 // ---- Topf: Staub (0), Funke (1), Splitter (2, dreht sich und fällt) ----
 const N=260,ecke=new T.InstancedBufferGeometry();ecke.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,1,1,0,-1,1,0],3));ecke.setIndex([0,1,2,0,2,3]);ecke.instanceCount=N;
 const A=['ort','fahrt','werte','sorte'].map((n,i)=>{const z=i<2?3:4,a=new T.InstancedBufferAttribute(new Float32Array(N*z),z);a.setUsage(T.DynamicDrawUsage);ecke.setAttribute(n,a);return a;});for(let i=0;i<N;i++)A[2].setXYZW(i,-99,1,0,0);
 const topfStoff=new T.ShaderMaterial({uniforms:{zeit,bild,...farben},...mischung,vertexShader:kopf+`attribute vec3 ort,fahrt;attribute vec4 werte,sorte;uniform float zeit;varying vec2 q;varying float vA,vS,vF,vT;varying vec3 vD,vH;
  void main(){float a=zeit-werte.x,t=a/werte.y;q=position.xy;vS=werte.w;vF=sorte.x;vT=t;int n=int(sorte.w+.5);vD=dunkel[n];vH=hell[n];if(t<0.||t>1.){gl_Position=vec4(2.,2.,2.,1.);vA=0.;return;}
   float zaeh=vF>1.5?1.1:2.6,br=(1.-exp(-zaeh*a))/zaeh;vec3 m=ort+fahrt*br;m.y+=vF>1.5?-sorte.y*a*a:sorte.y*a*(.6+.4*a);if(vF<1.5){m.x+=sin(a*2.6+werte.w*40.)*.07*t;m.z+=cos(a*2.2+werte.w*70.)*.07*t;}
   float gr=vF>1.5?werte.z:vF>.5?werte.z*(1.-.7*t):werte.z*(.55+.75*sqrt(t));vA=(vF>.5?smoothstep(0.,.06,t)*(1.-t*t):smoothstep(0.,.14,t)*pow(1.-t,1.35))*sorte.z;
   vec4 mv=viewMatrix*vec4(m,1.);float w=werte.w*6.28+(vF>1.5?a*(8.+werte.w*9.):vF>.5?0.:a*(werte.w-.5)*1.4);vec2 e=vF>1.5?vec2(q.x*(.25+.75*abs(cos(a*9.+werte.w*20.))),q.y*1.7):q;e=vec2(cos(w)*e.x-sin(w)*e.y,sin(w)*e.x+cos(w)*e.y);mv.xy+=(vF>.5&&vF<1.5?q:e)*gr;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D bild;varying vec2 q;varying float vA,vS,vF,vT;varying vec3 vD,vH;
  void main(){float r=dot(q,q);if(vA<.003)discard;
   if(vF>1.5){if(abs(q.x)+abs(q.y)*.62>.62)discard;vec3 c=mix(vD*2.,vH*.55,.35+.5*vS+.3*q.x);gl_FragColor=vec4(c*vA,vA);return;}if(r>1.)discard;
   if(vF>.5){float k=pow(1.-r,3.);gl_FragColor=vec4(mix(vH*.6,vH+.35*dot(vH,vec3(.33)),k)*k*vA*1.4,k*vA*.35);}
   else{vec2 p=q*.34+vS*7.;float n=texture2D(bild,p+vec2(0.,-vT*.10)).r,f2=texture2D(bild,p*1.9+vec2(vT*.12,.3)).g,al=(1.-r)*(1.-r)*smoothstep(.30,.74,n*.72+f2*.42+(1.-r)*.10)*vA;
    float h=smoothstep(.46,.78,f2+.22*n)*(1.-.6*vT);gl_FragColor=vec4(mix(vD,vH*.62,h*(.35+.65*vS))*al,al*.86);}
  }`});topfStoff.name='Wirkung Topf';
 const topf=new T.Mesh(ecke,topfStoff);topf.name='Wirkung Topf';topf.frustumCulled=false;topf.renderOrder=7;g.add(topf);let platz=0,letzter=-99;
 function hauch(x,y,z,{vx=0,vy=0,vz=0,gross=.4,leben=.8,steigt=.25,staerke=.6,art=0,farbe='staub'}={}){const i=platz++%N;A[0].setXYZ(i,x,y,z);A[1].setXYZ(i,vx,vy,vz);A[2].setXYZW(i,uhr,leben,gross,zf());A[3].setXYZW(i,art,steigt,staerke,NR[farbe]||0);for(const a of A)a.needsUpdate=true;letzter=Math.max(letzter,uhr+leben);}
 function wolke(ort,n,{streu=.35,hoch=1.6,unten=.1,weg=.6,auf=0,...o}={}){for(let i=0;i<n;i++){const w=zf()*6.283,r=Math.sqrt(zf())*streu,x=Math.sin(w),z=Math.cos(w);hauch(ort.x+x*r,ort.y+unten+zf()*hoch,ort.z+z*r,{vx:x*weg*(.4+zf()),vy:auf*(.5+zf())+(zf()-.3)*weg*.6,vz:z*weg*(.4+zf()),...o,gross:(o.gross||.4)*(.7+.6*zf()),leben:(o.leben||.8)*(.7+.6*zf())});}}
 // ---- Boden: acht Flächen. art 0 Lache, 1 Zielkreis (füllt sich), 2 Stoßring (läuft nach außen) ----
 const F=8,scheibe=new T.InstancedBufferGeometry(),kreis=new T.PlaneGeometry(2,2).rotateX(-Math.PI/2);scheibe.setAttribute('position',kreis.attributes.position);scheibe.setIndex(kreis.index);scheibe.instanceCount=F;
 const FA=new T.InstancedBufferAttribute(new Float32Array(F*4),4),FB=new T.InstancedBufferAttribute(new Float32Array(F*4),4);FA.setUsage(T.DynamicDrawUsage);FB.setUsage(T.DynamicDrawUsage);scheibe.setAttribute('lage',FA);scheibe.setAttribute('kraft',FB);
 const bodenStoff=new T.ShaderMaterial({uniforms:{zeit,bild,...farben},...mischung,side:T.DoubleSide,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,vertexShader:kopf+`attribute vec4 lage,kraft;varying vec2 q;varying vec4 k;varying vec3 vD,vH;void main(){q=position.xz;k=kraft;int n=int(kraft.w+.5);vD=dunkel[n];vH=hell[n];vec3 m=lage.xyz+position*lage.w;gl_Position=kraft.x<.004?vec4(2.,2.,2.,1.):projectionMatrix*viewMatrix*vec4(m,1.);}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit;varying vec2 q;varying vec4 k;varying vec3 vD,vH;void main(){float r=length(q);if(r>1.)discard;float w=atan(q.y,q.x)/6.2832,n=texture2D(bild,vec2(w*2.+r*.35-zeit*.03,r*.55-zeit*.10)).r,f=texture2D(bild,vec2(w*3.-r*.6+zeit*.05,r*.8+zeit*.04)).g;
   if(k.z<.5){float kante=r+(n-.5)*.62,al=(1.-smoothstep(.45,.92,kante))*k.x,gl=smoothstep(.40,.70,kante)*(1.-smoothstep(.70,.95,kante))*smoothstep(.40,.72,f)*k.y*k.x;gl_FragColor=vec4(vD*.6*al+vH*gl*.6,min(1.,al*.85+gl*.12));}
   else if(k.z<1.5){float rand=smoothstep(.90,.955,r)*(1.-smoothstep(.975,1.,r)),kerbe=smoothstep(.30,.36,abs(fract(w*4.)-.5)),fuell=(1.-smoothstep(k.y-.05,k.y,r)),al=(rand*(.35+.65*kerbe)*.85+fuell*(.10+.10*f)+smoothstep(.70,.95,r)*.10*(1.-step(.96,r)))*k.x;gl_FragColor=vec4(vH*al*.75,al*.42);}
   else{float a=k.y,ring=smoothstep(a-.30,a-.02,r+(n-.5)*.10)*(1.-smoothstep(a-.015,a,r)),al=ring*(1.-a*a)*k.x;gl_FragColor=vec4(mix(vD,vH*.8,smoothstep(.35,.75,f)*ring)*al,al*.62);}
  }`});bodenStoff.name='Wirkung Boden';const boden=new T.Mesh(scheibe,bodenStoff);boden.name='Wirkung Boden';boden.frustumCulled=false;boden.renderOrder=3;g.add(boden);
 const flaechen=[...Array(F)].map(()=>({x:0,y:0,z:0,r:1,k:0,ziel:0,q:0,dq:0,art:0,farbe:0,schnell:8}));let fNaechst=4;
 // Plätze 0 bis 3 gehören fest einer Aufgabe, 4 bis 7 laufen für Stoßringe um
 const flaeche=(i,ort,r,ziel,{glut=.5,schnell=8,art=0,farbe='staub'}={})=>{const l=flaechen[i];if(ort){l.x=ort.x;l.y=ort.y;l.z=ort.z;}l.r=r;l.ziel=ziel;l.q=glut;l.dq=0;l.art=art;l.farbe=NR[farbe]||0;l.schnell=schnell;return l;};
 const ring=(ort,r,{dauer=.45,farbe='staub',staerke=1}={})=>{const l=flaechen[fNaechst];fNaechst=fNaechst===F-1?4:fNaechst+1;Object.assign(l,{x:ort.x,y:ort.y,z:ort.z,r,k:staerke,ziel:staerke,q:.12,dq:.88/dauer,art:2,farbe:NR[farbe]||0});};
 // ---- Klingenspuren: zwei Bahnen ----
 const P=11,UNTER=6,M=(P-1)*UNTER+1,sp=[0,1].map(()=>({a:[...Array(P)].map(()=>new T.Vector3()),b:[...Array(P)].map(()=>new T.Vector3()),n:0,kraft:0,f:0,hart:0})),sGeo=new T.BufferGeometry(),sOrt=new T.BufferAttribute(new Float32Array(2*M*2*3),3),sUV=new T.BufferAttribute(new Float32Array(2*M*2*4),4),sIx=[];
 for(let k=0;k<2;k++)for(let i=0;i<M-1;i++){const a=(k*M+i)*2;sIx.push(a,a+1,a+2,a+1,a+3,a+2);}sOrt.setUsage(T.DynamicDrawUsage);sUV.setUsage(T.DynamicDrawUsage);sGeo.setAttribute('position',sOrt);sGeo.setAttribute('lage',sUV);sGeo.setIndex(sIx);
 const spurStoff=new T.ShaderMaterial({uniforms:{zeit,bild,...farben},...mischung,side:T.DoubleSide,vertexShader:kopf+`attribute vec4 lage;varying vec3 l,vD,vH;void main(){l=lage.xyz;int n=int(lage.w+.5);vD=dunkel[n];vH=hell[n];gl_Position=projectionMatrix*viewMatrix*vec4(position,1.);}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit;varying vec3 l,vD,vH;void main(){float t=l.x,v=l.y,k=l.z;if(k<.01)discard;float n=texture2D(bild,vec2(t*.9-zeit*.6,v*.7)).r,f=texture2D(bild,vec2(t*2.1,v*1.7+zeit*.3)).g;
   float kopf=smoothstep(0.,.02+.55*(1.-k),t),innen=mix(.0,.74,pow(t,.85)),q=clamp((v-innen)/(1.-innen),0.,1.),aus=pow(1.-t,1.25)*kopf,leib=pow(q,1.25)*aus*smoothstep(.20+.32*t,.52+.30*t,n*.7+f*.45),rand=smoothstep(mix(.86,.95,t),.985,v)*(1.-smoothstep(.988,1.,v))*pow(1.-t,1.6)*kopf;
   float al=leib*k*.72;gl_FragColor=vec4(mix(vD,vH*.62,smoothstep(.34,.74,f)*v)*al+vH*rand*k*.80,min(1.,al*.8+rand*k*.28));}`});
 spurStoff.name='Wirkung Spur';const spuren=new T.Mesh(sGeo,spurStoff);spuren.name='Wirkung Spur';spuren.frustumCulled=false;spuren.renderOrder=8;spuren.visible=false;g.add(spuren);
 const cr=(p,i,t,z)=>{const a=p[Math.max(0,i-1)],b=p[i],c=p[Math.min(P-1,i+1)],d=p[Math.min(P-1,i+2)],t2=t*t,t3=t2*t,k=(A,B,C,D)=>.5*(2*B+(C-A)*t+(2*A-5*B+4*C-D)*t2+(3*B-A-3*C+D)*t3);return z.set(k(a.x,b.x,c.x,d.x),k(a.y,b.y,c.y,d.y),k(a.z,b.z,c.z,d.z));},c1=new T.Vector3(),c2=new T.Vector3();
 function spur(dt,k,paar,an,farbe='stahl'){ // k 0/1: Bahn, paar [Wurzel, Spitze] in der Welt; wird verändert
  const s=sp[k];s.kraft+=((an?1:0)-s.kraft)*(1-Math.exp(-dt*(an?40:13)));if(s.kraft<.02&&!an){if(s.n){s.n=0;s.kraft=0;for(let i=0;i<M*2;i++)sUV.setZ(k*M*2+i,0);sUV.needsUpdate=true;}spuren.visible=sp.some(s=>s.n);return;}
  s.l=paar[0].distanceTo(paar[1]);paar[1].sub(paar[0]).normalize();if(!s.n){for(let i=0;i<P;i++){s.a[i].copy(paar[0]);s.b[i].copy(paar[1]);}s.n=1;s.uhr=0;}
  else if((s.uhr=(s.uhr||0)+dt)<.0155){s.a[0].copy(paar[0]);s.b[0].copy(paar[1]);}else{s.uhr%=.0155;const a=s.a.pop(),b=s.b.pop();s.a.unshift(a.copy(paar[0]));s.b.unshift(b.copy(paar[1]));}
  const nr=NR[farbe]||0;for(let j=0;j<M;j++){const i=Math.min(P-1,Math.floor(j/UNTER)),t=j/UNTER-i,o=(k*M+j)*2;cr(s.a,i,t,c1);cr(s.b,i,t,c2).normalize();const l=s.l;sOrt.setXYZ(o,c1.x+c2.x*l*.1,c1.y+c2.y*l*.1,c1.z+c2.z*l*.1);sOrt.setXYZ(o+1,c1.x+c2.x*l,c1.y+c2.y*l,c1.z+c2.z*l);const x=j/(M-1);sUV.setXYZW(o,x,0,s.kraft,nr);sUV.setXYZW(o+1,x,1,s.kraft,nr);}
  sOrt.needsUpdate=sUV.needsUpdate=true;spuren.visible=true;
 }
 // ---- Geschosse: Pfeile als Körper, dazu ein Schweif, der immer zur Kamera zeigt ----
 const PF=40,pGeo=(()=>{const p=[],n=[],c=[],ix=[],v=(x,y,z,nx,ny,nz,f)=>{p.push(x,y,z);n.push(nx,ny,nz);c.push(...f);return p.length/3-1;},holz=[.23,.13,.06],feder=[.52,.48,.36],eis=[.42,.43,.46];
  // Spitze liegt bei z = 0, der Schaft läuft nach -z
  for(const [z0,z1,r] of [[-.92,-.05,.013]]){const a=[];for(let i=0;i<4;i++){const w=i*Math.PI/2,x=Math.cos(w),y=Math.sin(w);a.push([v(x*r,y*r,z0,x,y,0,holz),v(x*r,y*r,z1,x,y,0,holz)]);}for(let i=0;i<4;i++){const [A,B]=a[i],[C,D]=a[(i+1)%4];ix.push(A,C,B,C,D,B);}}
  {const m=[[.026,0],[0,.010],[-.026,0],[0,-.010]].map(([x,y])=>v(x,y,-.075,x*30,y*30,.3,eis)),s=v(0,0,.035,0,0,1,eis),h=v(0,0,-.10,0,0,-1,eis);for(let i=0;i<4;i++){ix.push(m[i],m[(i+1)%4],s,m[(i+1)%4],m[i],h);}}
  for(let i=0;i<3;i++){const w=i*2.094+.5,x=Math.cos(w),y=Math.sin(w),nx=-y,ny=x,a=v(x*.01,y*.01,-.70,nx,ny,0,feder),b=v(x*.050,y*.050,-.78,nx,ny,0,feder),d=v(x*.052,y*.052,-.90,nx,ny,0,feder),e=v(x*.01,y*.01,-.88,nx,ny,0,feder);ix.push(a,b,d,a,d,e);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('normal',new T.Float32BufferAttribute(n,3));g.setAttribute('color',new T.Float32BufferAttribute(c,3));g.setIndex(ix);return g;})();
 const pfeilStoff=new T.MeshStandardMaterial({vertexColors:true,roughness:.75,metalness:0,side:T.DoubleSide,emissive:0x241d15,emissiveIntensity:.8});pfeilStoff.name='Wirkung Pfeile';
 const pfeile=new T.InstancedMesh(pGeo,pfeilStoff,PF);pfeile.name='Wirkung Pfeile';pfeile.frustumCulled=false;pfeile.castShadow=false;pfeile.receiveShadow=false;pfeile.instanceMatrix.setUsage(T.DynamicDrawUsage);const nichts=new T.Matrix4().makeScale(0,0,0);for(let i=0;i<PF;i++)pfeile.setMatrixAt(i,nichts);pfeile.visible=false;g.add(pfeile);
 const sw=new T.InstancedBufferGeometry();sw.setAttribute('position',new T.Float32BufferAttribute([0,-1,0,0,1,0,1,1,0,1,-1,0],3));sw.setIndex([0,1,2,0,2,3]);sw.instanceCount=PF;const S1=new T.InstancedBufferAttribute(new Float32Array(PF*4),4),S2=new T.InstancedBufferAttribute(new Float32Array(PF*4),4);S1.setUsage(T.DynamicDrawUsage);S2.setUsage(T.DynamicDrawUsage);sw.setAttribute('vorn',S1);sw.setAttribute('hinten',S2);
 const schweifStoff=new T.ShaderMaterial({uniforms:{zeit,bild,...farben},...mischung,side:T.DoubleSide,vertexShader:kopf+`attribute vec4 vorn,hinten;varying vec2 q;varying float k;varying vec3 vH;void main(){q=position.xy;k=vorn.w;vH=hell[int(floor(hinten.w)+.5)];if(k<.01){gl_Position=vec4(2.,2.,2.,1.);return;}vec3 m=mix(vorn.xyz,hinten.xyz,position.x),d=normalize(vorn.xyz-hinten.xyz+1e-5),s=normalize(cross(d,cameraPosition-m));m+=s*position.y*fract(hinten.w);gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit;varying vec2 q;varying float k;varying vec3 vH;void main(){float b=1.-abs(q.y),a=pow(1.-q.x,1.35)*smoothstep(0.,.05,q.x)*k,n=texture2D(bild,vec2(q.x*.8+zeit*.9,q.y*.22+.4)).r,kern=pow(b,6.),al=(b*b*.42*smoothstep(.25,.7,n+.25*(1.-q.x))+kern*1.25)*a;gl_FragColor=vec4((vH+.4*kern)*al,al*.45);}`});
 schweifStoff.name='Wirkung Schweif';const schweife=new T.Mesh(sw,schweifStoff);schweife.name='Wirkung Schweif';schweife.frustumCulled=false;schweife.renderOrder=8;schweife.visible=false;g.add(schweife);
 // Ein Geschoss: ort (Spitze), richt (Einheitsvektor), an. Bewegung und Treffer macht das Spiel, hier entsteht nur das Bild.
 const lauf=[...Array(PF)].map((_,i)=>({i,da:false,ort:new T.Vector3(),richt:new T.Vector3(0,0,1),gross:1,alter:0,steckt:0,an:null,schweif:1.6,breit:.05,farbe:'wind',kraft:0,rest:0})),m4=new T.Matrix4(),qz=new T.Quaternion(),VZ=new T.Vector3(0,0,1),ve=new T.Vector3(),vs=new T.Vector3();
 function geschoss(ort,richt,o={}){let a=lauf.find(x=>!x.da);if(!a){a=lauf.filter(x=>x.steckt>0).sort((x,y)=>x.steckt-y.steckt)[0]||lauf[0];}Object.assign(a,{da:true,alter:0,steckt:0,an:null,gross:1.25,schweif:1.7,breit:.05,farbe:'wind',kraft:1,weg:0},o);a.ort.copy(ort);a.richt.copy(richt).normalize();a.start=ort.clone();return a;}
 // stecken: bleibt so viele Sekunden im Boden oder im Ziel (an = Objekt, das ihn mitnimmt)
 function stecken(a,dauer=2,an=null){a.steckt=dauer;a.zittern=.22;if(an){a.an=an;a.lokal=an.worldToLocal(a.ort.clone());an.getWorldQuaternion(qz);a.lokalR=a.richt.clone().applyQuaternion(qz.clone().invert());}}
 const weg=a=>{a.da=false;a.an=null;a.kraft=0;pfeile.setMatrixAt(a.i,nichts);S1.setW(a.i,0);pfeile.instanceMatrix.needsUpdate=true;S1.needsUpdate=true;};
 function geschosseTick(dt){let da=false,sicht=false;for(const a of lauf){if(!a.da)continue;a.alter+=dt;let k=1;
   if(a.steckt>0){a.steckt-=dt;a.kraft*=Math.exp(-dt*16);if(a.steckt<=0||a.an&&(!a.an.parent||!a.an.visible)){weg(a);continue;}k=Math.min(1,a.steckt*4);if(a.an){a.ort.copy(a.lokal);a.an.localToWorld(a.ort);a.an.getWorldQuaternion(qz);a.richt.copy(a.lokalR).applyQuaternion(qz);}if(a.zittern>0)a.zittern-=dt;}
   da=true;qz.setFromUnitVectors(VZ,a.richt);ve.copy(a.ort);if(a.zittern>0&&a.steckt>0){const z=Math.sin(a.zittern*120)*a.zittern*.35;qz.multiply(new T.Quaternion().setFromAxisAngle(vs.set(1,0,0),z));}
   m4.compose(ve,qz,vs.setScalar(a.gross*k));pfeile.setMatrixAt(a.i,m4);
   if(a.kraft>.02){sicht=true;const l=Math.min(a.schweif,Math.max(.05,a.ort.distanceTo(a.start)));S1.setXYZW(a.i,a.ort.x-a.richt.x*.25,a.ort.y-a.richt.y*.25,a.ort.z-a.richt.z*.25,a.kraft);S2.setXYZW(a.i,a.ort.x-a.richt.x*(l+.25),a.ort.y-a.richt.y*(l+.25),a.ort.z-a.richt.z*(l+.25),(NR[a.farbe]||0)+Math.min(.98,a.breit));}else S1.setW(a.i,0);}
  if(da||pfeile.visible){pfeile.instanceMatrix.needsUpdate=true;S1.needsUpdate=S2.needsUpdate=true;}pfeile.visible=da;schweife.visible=sicht;}
 function tick(dt){uhr+=dt;zeit.value=uhr;if(uhr>900&&uhr>letzter){uhr=0;letzter=-99;for(let i=0;i<N;i++)A[2].setX(i,-99);A[2].needsUpdate=true;}
  topf.visible=uhr<=letzter;let sicht=false;flaechen.forEach((l,i)=>{if(l.dq){l.q+=l.dq*dt;if(l.q>=1){l.k=l.ziel=0;l.dq=0;}}else l.k+=(l.ziel-l.k)*(1-Math.exp(-dt*l.schnell));if(l.k>.004)sicht=true;else l.k=0;FA.setXYZW(i,l.x,l.y+.035+i*.002,l.z,l.r);FB.setXYZW(i,l.k,l.q,l.art,l.farbe);});if(sicht||boden.visible)FA.needsUpdate=FB.needsUpdate=true;boden.visible=sicht;geschosseTick(dt);}
 function ruhe(){for(const l of flaechen){l.k=l.ziel=0;l.dq=0;}for(const s of sp){s.n=0;s.kraft=0;}spuren.visible=false;for(const a of lauf)if(a.da)weg(a);pfeile.visible=schweife.visible=false;for(let i=0;i<N;i++)A[2].setX(i,-99);A[2].needsUpdate=true;letzter=-99;}
 return {g,tick,hauch,wolke,flaeche,flaechen,ring,spur,geschoss,stecken,weg,lauf,ruhe,PLATZ:PF,
  // einmal alles sichtbar, damit die Shader schon beim Laden entstehen
  probe(an,ort){if(an){wolke(ort,3,{leben:9});wolke(ort,2,{art:1,gross:.05,leben:9});flaeche(0,ort,1,.5).k=.5;const a=geschoss(ort,new T.Vector3(0,0,1));a.start.z-=1;tick(.01);spuren.visible=true;}else ruhe();}};
}
