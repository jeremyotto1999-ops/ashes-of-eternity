// Siegelgestalt des Gebrochenen (ab V. 0.9.29): Seine Rüstung zerbricht, die Splitter kreisen um ihn.
// Hier stehen Bild und Bewegung der Splitter, ihre Leuchtspuren und die Risse in der Rüstung.
// Schaden, Tasten und Regeln stehen in index.html (Suche nach „scherben82“).
// Die 26 Teile sind aus seinen eigenen Schulter-, Knie- und Beinplatten und seinem Schwert geschnitten (assets/790/splitter.json).
const HEFT=20,RUHE=1.7915,MASS=1/115.676,PLATTEN=[218,126,108];

export function splitterring(T,{scene,boden=()=>0,halt=()=>9}){
 const V=T.Vector3,Q=T.Quaternion,oben=new V(0,1,0),m4=new T.Matrix4(),v=new V(),w=new V(),q=new Q(),q2=new Q(),eu=new T.Euler();
 const uhr={value:0},kern={value:new V(0,-50,0)},grund={value:0};let netz=null,spur=null,fleck=null,teile=[],N=0,versprechen=null,figur=null,sichtbar=false;
 const U={P:{value:[]},D:{value:[]},X:{value:[]},A:{value:[]},uhr};
 // ---- Risse in der Rüstung: ein Stoff für beide Gestalten, nur ein Wert ändert sich ----
 const RISS=`vec3 hz3(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.xxy+p.yxx)*p.zyx);}
 float riss82(vec3 p){vec3 i=floor(p),f=fract(p);float a=9.,b=9.;for(int x=-1;x<=1;x++)for(int y=-1;y<=1;y++)for(int z=-1;z<=1;z++){vec3 g=vec3(float(x),float(y),float(z)),r=g+hz3(i+g)*.86-f;float d=dot(r,r);if(d<a){b=a;a=d;}else if(d<b)b=d;}return sqrt(b)-sqrt(a);}`;
 function markieren(geo){
  if(geo.attributes.platte)return;const p=geo.attributes.position,ix=geo.index,n=p.count,wo=new Map(),art=new Int32Array(n);
  for(let i=0;i<n;i++){const k=Math.round(p.getX(i)*2e4)+'_'+Math.round(p.getY(i)*2e4)+'_'+Math.round(p.getZ(i)*2e4);if(!wo.has(k))wo.set(k,wo.size);art[i]=wo.get(k);}
  const eltern=Int32Array.from({length:wo.size},(_,i)=>i),fund=a=>{while(eltern[a]!==a)a=eltern[a]=eltern[eltern[a]];return a;};
  for(let i=0;i<ix.count;i+=3){const a=fund(art[ix.getX(i)]);eltern[fund(art[ix.getX(i+1)])]=a;eltern[fund(art[ix.getX(i+2)])]=fund(a);}
  const zahl=new Map();for(let i=0;i<wo.size;i++){const r=fund(i);zahl.set(r,(zahl.get(r)||0)+1);}
  const aus=new Float32Array(n);for(let i=0;i<n;i++)aus[i]=PLATTEN.includes(zahl.get(fund(art[i])))?1:0;geo.setAttribute('platte',new T.BufferAttribute(aus,1));
 }
 function ruestung(k){
  k.bruch82={value:0};k.glut82={value:0};
  k.model.traverse(o=>{if(!o.isSkinnedMesh||!/knight|cloth/i.test(o.material.name))return;const tuch=/cloth/i.test(o.material.name);if(!tuch){markieren(o.geometry);k.haut82=o;}
   const m=o.material,vor=m.onBeforeCompile,key=m.customProgramCacheKey;
   m.onBeforeCompile=function(s,r){vor.call(this,s,r);s.uniforms.bruch82=k.bruch82;s.uniforms.glut82=k.glut82;s.uniforms.uhr82=uhr;
    s.vertexShader='varying vec3 vRuhe82;uniform float bruch82;'+(tuch?'':'attribute float platte;varying float vPlatte82;')+'\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvRuhe82=position/'+RUHE.toFixed(3)+';'+(tuch?'':'vPlatte82=platte;')).replace('#include <project_vertex>','#include <project_vertex>\n'+(tuch?'':'if(platte>.5&&bruch82>.5)gl_Position=vec4(3.,3.,3.,1.);'));
    s.fragmentShader='varying vec3 vRuhe82;uniform float bruch82,glut82,uhr82;'+(tuch?'':'varying float vPlatte82;')+'\n'+RISS+'\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(bruch82>0.){${tuch?`
     // Tuch: verkohlt, am Saum glimmt es nach
     vec3 zelle=vRuhe82*74.,ort82=hz3(floor(zelle));float ruhe=ort82.x,punkt=1.-smoothstep(.10,.34,length(fract(zelle)-.3-.4*ort82)),saum=1.-smoothstep(.34,.62,vRuhe82.y+.05*ruhe),an=smoothstep(.3,.6,bruch82);
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(dot(diffuseColor.rgb,vec3(.3,.5,.2)))*vec3(.62,.56,.54),an*.72);
     totalEmissiveRadiance+=vec3(.75,.10,.012)*an*saum*punkt*smoothstep(.72,.95,ruhe)*(.45+.55*sin(uhr82*2.+ruhe*40.))*1.3;`:`
     // Risse nur, wo Metall sitzt: Helm und Brustplatte. An Schultern und Knien, wo die Platten abgeplatzt sind, schwelt es schwach.
     vec3 k82=vRuhe82*1.7915;float seite=abs(k82.x);
     float helm=smoothstep(1.575,1.60,k82.y),brust=(1.-smoothstep(.15,.205,seite))*smoothstep(1.12,1.18,k82.y)*(1.-smoothstep(1.47,1.53,k82.y))*smoothstep(-.02,.05,k82.z);
     float wunde=(1.-smoothstep(.06,.17,length(vec3(seite-.265,k82.y-1.50,k82.z+.03))))+(1.-smoothstep(.04,.13,length(vec3(seite-.16,k82.y-.52,k82.z-.06))));
     float metall=max(max(helm,brust),vPlatte82),stelle=clamp(metall+wunde*.55,0.,1.);
     vec3 r82=vRuhe82*vec3(15.,12.,15.)+vec3(0.,3.7,0.);float r=stelle>0.?riss82(r82+.35*sin(vRuhe82.yzx*41.)):1.,glimm=hz3(floor(r82*.9)).y;
     float woge=.5+.5*sin(vRuhe82.y*23.+vRuhe82.x*31.+uhr82*.55),heiss=smoothstep(.30,.85,woge*.75+glimm*.35);
     float weite=smoothstep(0.,.45,bruch82),linie=(1.-smoothstep(.004,.012+.034*weite,r))*stelle,hof=(1.-smoothstep(0.,.20,r))*stelle*heiss;
     float puls=.80+.20*sin(uhr82*2.3+vRuhe82.y*9.)+glut82*1.6;
     diffuseColor.rgb*=mix(1.,.62,smoothstep(.3,.6,bruch82)*max(metall,.25));
     diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.010,.008,.008),clamp((1.-smoothstep(.02,.10,r))*stelle*weite,0.,.92));
     totalEmissiveRadiance+=(mix(vec3(.34,.022,.004),vec3(1.55,.42,.085),heiss)*linie*(.25+.95*heiss)+vec3(.20,.014,.002)*hof*.7)*weite*puls;`}
    }`);};
   m.customProgramCacheKey=function(){return key.call(this)+(tuch?'-asche82':'-bruch82');};m.needsUpdate=true;});
  return k;
 }
 // ---- Splitter: ein einziges Netz, jedes Teil hat eigenen Ort und eigene Drehung ----
 function laden(){return versprechen??=fetch('./assets/790/splitter.json').then(r=>{if(!r.ok)throw Error('Splitter '+r.status);return r.json();}).then(bauen).catch(e=>{versprechen=null;throw e;});}
 function bauen(L){
  N=L.length;const n=L.reduce((a,t)=>a+t.n,0),pos=new Float32Array(n*3),nor=new Float32Array(n*3),z=new Float32Array(n*3);let i=0;
  teile=L.map((t,nr)=>{const mass=nr<HEFT?MASS:1,f=t.m/999*mass,g=[0,0,0];for(let j=0;j<t.n;j++,i++){for(let c=0;c<3;c++){pos[i*3+c]=t.p[j*3+c]*f;nor[i*3+c]=t.q[j*3+c]/20;g[c]=Math.max(g[c],Math.abs(pos[i*3+c]));}z[i*3]=nr;z[i*3+1]=t.k[j]===1&&t.a==='klinge'?.2:t.k[j]/2;z[i*3+2]=t.h[j]/30;}
   const lang=g.indexOf(Math.max(...g)),duenn=g.indexOf(Math.min(...g)),a=new V().setComponent(lang,1),c=new V().setComponent(duenn,1);
   // Drehung, die die lange Achse nach +y und die flache Seite nach +z legt
   const legen=new Q().setFromRotationMatrix(new T.Matrix4().makeBasis(new V().crossVectors(a,c),a,c)).invert();
   U.P.value.push(new T.Vector4(0,-50,0,0));U.D.value.push(new T.Vector4(0,0,0,1));U.X.value.push(new T.Vector4());U.A.value.push(new T.Vector4());
   return {nr,art:t.a,klinge:t.a==='klinge',mitte:new V(...t.c).multiplyScalar(mass),legen,x:new V(),v:new V(),d:new Q(),s:0,gr:1,glut:0,modus:'aus',t:0,phase:Math.random()*6.28,taumel:new V(Math.random()-.5,Math.random()-.5,Math.random()-.5).normalize(),winkel:0,von:new V(),nach:new V(),alt:new V(),om:24,verzug:0,fest:new Q(),bogen:0,platz:0,lage:-1,schub:0};});
  const ring=teile.filter(t=>t.nr!==HEFT);ring.sort((a,b)=>(a.nr*7)%26-(b.nr*7)%26);for(const klingen of [true,false]){const l=ring.filter(t=>t.klinge===klingen);l.forEach((t,j)=>t.platz=j/l.length);}teile.filter(t=>!t.klinge&&t.nr!==HEFT).forEach((t,j)=>t.lage=j%4===3?-1:Math.floor(j/4)%3);
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.BufferAttribute(pos,3));geo.setAttribute('normal',new T.BufferAttribute(nor,3));geo.setAttribute('teil',new T.BufferAttribute(z,3));
  const stoff=new T.MeshStandardMaterial({color:0xffffff,roughness:.46,metalness:.62});stoff.name='Splitter';
  stoff.onBeforeCompile=s=>{Object.assign(s.uniforms,{sP:U.P,sD:U.D,sX:U.X,uhr82:uhr,kern82:kern});
   s.vertexShader=`attribute vec3 teil;uniform vec4 sP[${N}],sD[${N}],sX[${N}];varying vec3 vT,vO;varying vec4 vX;varying vec2 vTief;uniform vec3 kern82;vec3 drehe(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}\n`+s.vertexShader.replace('#include <beginnormal_vertex>','int nr=int(teil.x+.5);vec3 objectNormal=drehe(sD[nr],normal);').replace('#include <begin_vertex>','vec3 transformed=drehe(sD[nr],position*sP[nr].w)+sP[nr].xyz;vT=teil;vX=sX[nr];vO=position*sP[nr].w;vec3 zk=kern82-transformed;float lk=length(zk);vTief=vec2(max(0.,dot(objectNormal,zk/max(lk,.01)))*(1.-smoothstep(.5,1.9,lk)),clamp(dot(sP[nr].xyz-kern82,normalize(cameraPosition-kern82)),-1.,1.));');
   s.fragmentShader='uniform float uhr82;varying vec3 vT,vO;varying vec4 vX;varying vec2 vTief;'+RISS+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float korn=hz3(floor(vO*230.)+vT.x*7.).x,kratz=hz3(vec3(floor(vO.y*320.+vO.x*60.),vT.x,3.)).y;
    diffuseColor.rgb=mix(vec3(.050,.052,.058),vec3(.30,.31,.33),clamp(vT.z*1.15+.18*(kratz-.5)+.12*(korn-.5),0.,1.))*(1.-.75*smoothstep(.55,1.,vT.y));`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float bruch=smoothstep(.30,.92,vT.y),rand=smoothstep(.02,.5,vT.y)*(1.-bruch),fl=.80+.20*sin(uhr82*5.+vT.x*2.4+vO.y*30.);
    float heiss=bruch*(.62+.38*korn)+rand*.30;
    totalEmissiveRadiance+=mix(vec3(.50,.040,.005),vec3(1.9,.58,.13),clamp(heiss*(.45+vX.x*.75),0.,1.))*heiss*(.55+1.5*vX.x)*fl*(.78+.30*vTief.y);
    // Die Glut in seiner Brust beleuchtet die Innenseiten: so liest sich der Kranz als Raum um ihn herum
    totalEmissiveRadiance+=vec3(.62,.155,.030)*vTief.x*vTief.x*(1.-bruch)*(.55+.12*sin(uhr82*2.3)+vX.x*.5);`)
   .replace('#include <opaque_fragment>',`float kante82=1.-saturate(dot(normalize(vViewPosition),normal));outgoingLight*=.80+.26*vTief.y;outgoingLight+=vec3(.15,.145,.16)*kante82*kante82*(.6+.4*normal.y)*(.7+.5*vTief.y);
    #include <opaque_fragment>`);};
  stoff.customProgramCacheKey=()=>'splitter82';
  netz=new T.Mesh(geo,stoff);netz.name='Splitter';netz.frustumCulled=false;netz.visible=false;netz.userData.eigen82=true;scene.add(netz);
  // Weicher Schatten unter jedem Teil: Er zeigt, wie hoch es schwebt
  const fp=[],fi=[];for(let k=0;k<N;k++){const o=k*4;fp.push(k,-1,-1,k,1,-1,k,1,1,k,-1,1);fi.push(o,o+2,o+1,o,o+3,o+2);}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setIndex(fi);
  const fm=new T.ShaderMaterial({uniforms:{sP:U.P,grund},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
   vertexShader:`uniform vec4 sP[${N}];uniform float grund;varying vec2 q;varying float an;void main(){int k=int(position.x+.5);float h=max(0.,sP[k].y-grund);q=position.yz;an=step(.0005,sP[k].w)*(1.-smoothstep(.2,2.6,h))*step(-20.,sP[k].y);gl_Position=an<.01?vec4(3.,3.,3.,1.):projectionMatrix*viewMatrix*vec4(sP[k].x+q.x*(.13+.05*h),grund+.03,sP[k].z+q.y*(.10+.04*h),1.);}`,
   fragmentShader:`varying vec2 q;varying float an;void main(){float r=1.-smoothstep(.1,1.,length(q));gl_FragColor=vec4(0.,0.,0.,r*an*.62);}`});fm.name='Splitterschatten';
  fleck=new T.Mesh(fg,fm);fleck.name='Splitterschatten';fleck.frustumCulled=false;fleck.renderOrder=2;fleck.visible=false;fleck.userData.eigen82=true;scene.add(fleck);
  // Leuchtspur: je Teil ein Band vom alten zum neuen Ort, zur Kamera gedreht
  const sp=[],ix=[];for(let k=0;k<N;k++){const o=k*8;for(let j=0;j<4;j++)sp.push(k,j/3,-1,k,j/3,1);for(let j=0;j<3;j++){const a=o+j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));sg.setIndex(ix);
  const sm=new T.ShaderMaterial({uniforms:{sP:U.P,sA:U.A,sX:U.X},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
   vertexShader:`uniform vec4 sP[${N}],sA[${N}],sX[${N}];varying vec2 q;varying float an;void main(){int k=int(position.x+.5);vec3 a=sP[k].xyz,b=sA[k].xyz,m=mix(a,b,position.y),d=a-b;float l=length(d);vec3 s=normalize(cross(l>.0001?d:vec3(0.,1.,0.),cameraPosition-m)+vec3(1e-5));an=smoothstep(.10,.55,l)*sA[k].w;q=vec2(position.y,position.z);
    gl_Position=an<.01?vec4(3.,3.,3.,1.):projectionMatrix*viewMatrix*vec4(m+s*position.z*.055*(1.-.75*position.y),1.);}`,
   fragmentShader:`varying vec2 q;varying float an;void main(){float r=1.-q.y*q.y,l=pow(1.-q.x,1.6),a=r*l*an;gl_FragColor=vec4((mix(vec3(.55,.05,.008),vec3(1.7,.52,.12),r*r*l)*.85+vec3(.05))*a,a*.45);}`});sm.name='Splitterspur';
  spur=new T.Mesh(sg,sm);spur.name='Splitterspur';spur.frustumCulled=false;spur.renderOrder=7;spur.visible=false;spur.userData.eigen82=true;scene.add(spur);
 }
 // ---- Heimatplatz am Körper oder am Schwert ----
 function binden(k){
  figur=k;const h=k.haut82,g=h.geometry,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight;let sn=null;k.blade.traverse(o=>{if(o.isMesh&&!sn)sn=o;});k.stahl82=sn;
  for(const t of teile){if(t.nr>=HEFT)continue;let d=1e18,n=0;for(let i=0;i<p.count;i++){const a=p.getX(i)-t.mitte.x,b=p.getY(i)-t.mitte.y,c=p.getZ(i)-t.mitte.z,e=a*a+b*b+c*c;if(e<d){d=e;n=i;}}
   let b=0,bw=-1;for(let j=0;j<4;j++){const e=[sw.getX(n),sw.getY(n),sw.getZ(n),sw.getW(n)][j];if(e>bw){bw=e;b=[si.getX(n),si.getY(n),si.getZ(n),si.getW(n)][j];}}t.bein=b;}
 }
 function heim(t,ort,dreh){const h=figur.haut82;
  if(t.nr>=HEFT)m4.copy(figur.stahl82.matrixWorld);else m4.multiplyMatrices(h.skeleton.bones[t.bein].matrixWorld,h.skeleton.boneInverses[t.bein]).multiply(h.bindMatrix);
  m4.decompose(ort,dreh,w);t.eins=w.x;ort.copy(t.mitte).applyMatrix4(m4);return ort;}
 const mitte=new V(),fahrt=new V(),letzte=new V();let blick=0,zeit=0,zorn=null,hand=new V(),drehung=0,ziehen=0,frisch=true;
 const setz=(t,modus,o={})=>{t.modus=modus;t.t=0;t.verzug=0;Object.assign(t,o);};
 const jeder=(f,g)=>{let j=0;for(const t of teile)if(t.nr!==HEFT&&g(t))f(t,j++);};
 // k: Figur · sofort: ohne Verwandlung in die Gestalt
 function an(k,sofort=false){
  if(!netz||!k?.haut82)return false;binden(k);sichtbar=true;frisch=true;zorn=null;k.wrap.updateWorldMatrix(true,true);k.blade.visible=false;
  for(const t of teile){heim(t,t.x,t.d);t.v.set(0,0,0);t.gr=1;t.glut=0;setz(t,t.nr===HEFT?'heft':sofort?'ring':'koerper',{om:24,schub:0});}
  k.bruch82.value=1;return true;
 }
 // Die Platten platzen ab und werden dann in den Ring gezogen
 function bersten(){jeder(t=>{heim(t,t.x,t.d);v.copy(t.x).sub(mitte);v.y*=.6;v.normalize();t.v.copy(v).multiplyScalar(5.5+3.5*Math.random());t.v.y+=1.2+Math.random()*2.2;setz(t,'bersten',{glut:1.4});},()=>true);}
 // Zurück an den Körper (Siegel lösen)
 function heilen(){jeder(t=>setz(t,'heim',{om:7}),()=>true);}
 function aus(){sichtbar=false;if(netz)netz.visible=spur.visible=fleck.visible=false;if(figur){figur.bruch82.value=0;if(figur.blade)figur.blade.visible=true;figur=null;}for(const t of teile)t.modus='aus';}
 const da=t=>t.modus==='ring'||t.modus==='klinge'||t.modus==='faust'||t.modus==='schild';
 // Klinge oder Faust für einen Hieb. dauer: bis die Teile wieder in den Ring gehen
 function klinge(dauer){jeder((t,j)=>{if(t.modus==='klinge'){t.ende=t.t+dauer;t.glut=1;}else setz(t,'klinge',{ende:dauer,glut:1});},t=>t.klinge&&(da(t)||t.modus==='rueck'));jeder((t,j)=>setz(t,'dorn',{ende:dauer,glut:.7,schub:j}),t=>!t.klinge&&t.lage<0&&da(t));}
 // Abgebrochen: alles, was gerade geformt wird, geht in den Ring zurück. alle: auch Zerbrochenes und Geworfenes
 function frei(alle=false){if(!sichtbar)return;jeder(t=>setz(t,'ring',{om:alle?24:9}),t=>t.modus==='sammeln'||t.modus==='dorn'||t.modus==='faust'||t.modus==='klinge'||alle&&t.modus!=='ring'&&t.modus!=='koerper'&&t.modus!=='bersten');zorn=null;}
 // Tod: Der Kranz fällt zu Boden und bleibt liegen
 function fallen(){if(!sichtbar)return;jeder(t=>{t.v.multiplyScalar(.3);t.v.x+=(Math.random()-.5)*1.6;t.v.z+=(Math.random()-.5)*1.6;setz(t,'faellt',{glut:.9,bleibt:true});},t=>t.modus!=='weg'&&t.modus!=='steckt');}
 function faust(dauer){jeder((t,j)=>setz(t,'faust',{ende:dauer,glut:1.1,schub:j}),t=>da(t)&&(t.klinge||t.nr%2===0));}
 const geworfen=t=>!t.klinge&&t.nr!==HEFT;
 // Vor dem Wurf sammeln sich die Platten über der Schulter
 function sammeln(){jeder((t,j)=>setz(t,'sammeln',{schub:j,glut:1}),t=>geworfen(t)&&da(t));}
 // Wurf nach Ort „ziel“. Gibt die Flugzeit der ersten Splitter zurück.
 function wurf(ziel,tief){let weit=0;jeder((t,j)=>{t.von.copy(t.x);const a=Math.random()*6.28,r=.15+.55*Math.sqrt(Math.random());t.nach.set(ziel.x+Math.sin(a)*r,0,ziel.z+Math.cos(a)*r);t.nach.y=boden(t.nach.x,t.nach.z)+.10+(tief?0:.15)+Math.random()*.12;t.weg=t.von.distanceTo(t.nach);weit=Math.max(weit,t.weg);
   eu.set(2.2+Math.random()*.7,Math.atan2(t.nach.x-t.von.x,t.nach.z-t.von.z)+(Math.random()-.5)*.7,Math.random()*.6);t.fest.setFromEuler(eu).multiply(t.legen);setz(t,'flug',{verzug:j*.008,glut:1.5});},t=>t.modus==='sammeln'||geworfen(t)&&da(t));return weit/19;}
 function rueck(dauer=.42,art=t=>t.modus==='flug'||t.modus==='steckt'){jeder((t,j)=>{t.von.copy(t.x);setz(t,'rueck',{dauer:dauer*(.86+.22*Math.random()),bogen:(Math.random()-.5)*1.5,glut:1.4});},art);}
 // Schutz: Eine Lage springt vor den Schlag und zerspringt
 function schutz(winkel,lage){let n=0;jeder((t,j)=>{setz(t,'schild',{ende:.34,winkel2:winkel,schub:j,glut:1.8,faellt:t.lage===lage});n++;},t=>da(t)&&!t.klinge&&(t.lage===lage||t.lage<0));return n;}
 function wachsen(lage){jeder(t=>{const a=Math.random()*6.28;t.x.set(mitte.x+Math.sin(a)*1.1,boden(mitte.x,mitte.z)+.05,mitte.z+Math.cos(a)*1.1);t.v.set(0,1.5,0);t.gr=0;setz(t,'ring',{glut:1.6,om:7});},t=>t.lage===lage&&t.modus==='weg');}
 function zornAn(){zorn={t:0,los:false};jeder((t,j)=>setz(t,'zug',{verzug:.012*j,glut:.6}),t=>t.modus!=='weg');}
 function zornLos(radius){if(!zorn)zorn={t:0};zorn.los=true;zorn.t=0;zorn.r=radius;zorn.o=mitte.clone();let j=0;const n=teile.filter(t=>t.nr!==HEFT&&t.modus!=='weg').length;
  jeder(t=>{const a=(j+.5*Math.random())/n*6.2832;t.winkel=a;t.halt=halt(a);t.schub=.90+.13*Math.random();t.hoch=.35+.75*Math.random();setz(t,'knall',{glut:2});j++;},t=>t.modus!=='weg');}
 function zornAus(){if(!zorn)return;zorn=null;jeder(t=>setz(t,'ring',{om:14}),t=>t.modus==='zug');}
 // Kritisch gedämpfte Feder: folgt dem Ziel ohne Zittern
 const feder=(t,ziel,om,dt)=>{const e=Math.exp(-om*dt);for(const c of ['x','y','z']){const x=t.x[c]-ziel[c],k=(t.v[c]+om*x)*dt;t.v[c]=(t.v[c]-om*k)*e;t.x[c]=ziel[c]+(x+k)*e;}};
 const ziel=new V(),dz=new Q();
 // Je Bild nach dem Mischer der Figur. held: Ort · ry: Blickrichtung · gefahr 0..1 zieht den Ring enger
 function tick(dt,held,ry,gefahr=0){
  if(!sichtbar||!figur)return;uhr.value+=dt;zeit+=dt;dt=Math.min(dt,.05);
  if(frisch){letzte.copy(held);frisch=false;}fahrt.copy(held).sub(letzte).multiplyScalar(1/Math.max(dt,.004)).clampLength(0,9);letzte.copy(held);
  mitte.copy(held);mitte.y+=1.12;blick=ry;ziehen+=((gefahr?1:0)-ziehen)*(1-Math.exp(-dt*6));drehung+=dt*(.85+1.3*ziehen);figur.glut82.value*=Math.exp(-dt*3);if(zorn)zorn.t+=dt;
  figur.wrap.updateWorldMatrix(true,true);const sin=Math.sin(ry),cos=Math.cos(ry),hk=figur.haut82.skeleton.bones,hd=figur.hand82??=hk.find(b=>/^R_wrist/.test(b.name)),fi=figur.finger82??=hk.find(b=>/^R_middle1/.test(b.name))||hd;hd.getWorldPosition(hand);
  for(const t of teile){const nr=t.nr;t.t+=dt;let s=t.klinge?1.22:1.62,dreh=0,l=1-Math.exp(-dt*9);
   switch(t.modus){
    case 'aus':case 'weg':t.gr=Math.max(0,t.gr-dt*5);break;
    case 'heft':heim(t,t.x,t.d);s=1;break;
    case 'koerper':heim(t,t.x,t.d);s=1;t.glut=0;break;
    case 'heim':{heim(t,ziel,dz);t.om=Math.min(60,t.om+dt*46);feder(t,ziel,t.om,dt);t.d.slerp(dz,1-Math.exp(-dt*(3+t.t*14)));s=1+.4*Math.exp(-t.t*4);t.glut=.8;break;}
    case 'bersten':t.v.multiplyScalar(Math.exp(-dt*3.1));t.v.y-=dt*2.2;t.x.addScaledVector(t.v,dt);t.x.y=Math.max(t.x.y,held.y+.08);q.setFromAxisAngle(t.taumel,dt*(13-9*Math.min(1,t.t*1.6)));t.d.premultiply(q);s=1+.62*Math.min(1,t.t*3);if(t.t>.52+t.phase*.03)setz(t,'ring',{om:3.5});break;
    case 'knall':{const u=Math.min(1,t.t/.62),r=Math.min(t.halt,.35+(zorn?.r??4.9)*(1-Math.pow(1-u,1.9))*t.schub),o=zorn?.o||mitte;ziel.set(o.x+Math.sin(t.winkel)*r,0,o.z+Math.cos(t.winkel)*r);ziel.y=boden(ziel.x,ziel.z)+t.hoch*(1-.55*u)+.25*Math.sin(u*3.14);t.v.copy(ziel).sub(t.x).multiplyScalar(1/Math.max(dt,.004));t.x.copy(ziel);
      q2.setFromAxisAngle(oben,t.winkel).multiply(q.setFromAxisAngle(v.set(1,0,0),1.57+t.t*(9-6*u)));t.d.slerp(q2.multiply(t.legen),.5);t.glut=2-.7*u;if(t.t>.74){t.von.copy(t.x);setz(t,'rueck',{dauer:.50+.16*Math.random(),bogen:1.9,glut:1.3});}s*=1.12;break;}
    case 'zug':{const u=Math.min(1,Math.max(0,(t.t-t.verzug)/.80)),e=u*u*(3-2*u),r=.98-.62*e+.05*Math.sin(zeit*30+t.phase)*e,a=t.platz*6.2832+drehung*.6+t.t*(1.5+9*e*u);ziel.set(mitte.x+Math.sin(a)*r,mitte.y-.18*e+(.5-.34*e)*Math.sin(t.phase*2.+t.t*3.)*.6,mitte.z+Math.cos(a)*r);feder(t,ziel,18+22*e,dt);q2.setFromAxisAngle(oben,a).multiply(q.setFromAxisAngle(v.set(0,0,1),1.57)).multiply(t.legen);t.d.slerp(q2,l);t.glut=.5+1.6*e;break;}
    case 'klinge':{heim(t,ziel,dz);const j=nr-HEFT;w.copy(ziel).sub(hand);ziel.addScaledVector(w,.05+.012*j);t.om=Math.min(95,30+t.t*420);feder(t,ziel,t.om,dt);t.d.slerp(dz,1-Math.exp(-dt*38));s=1.16;if(t.t>t.ende)setz(t,'ring',{om:9});break;}
    case 'dorn':{const a=teile[HEFT+1+t.schub%5];if(!a)break;heim(a,ziel,dz);v.set(t.schub%2?.10:-.10,0,0).applyQuaternion(dz);ziel.add(v);feder(t,ziel,Math.min(80,24+t.t*330),dt);t.d.slerp(q2.copy(dz).multiply(t.legen),1-Math.exp(-dt*26));s=1.05;if(t.t>t.ende)setz(t,'ring',{om:9});break;}
    case 'faust':{fi.getWorldPosition(v);w.copy(v).sub(hand).normalize();const a=t.schub*2.4,z=t.schub/14,r=.17+.07*Math.sin(z*3.14);q.setFromUnitVectors(oben,w);v.set(Math.sin(a)*r,-.16+.42*z,Math.cos(a)*r).applyQuaternion(q);ziel.copy(hand).add(v);feder(t,ziel,Math.min(95,26+t.t*380),dt);q2.copy(q).multiply(dz.setFromAxisAngle(oben,a)).multiply(t.legen);t.d.slerp(q2,1-Math.exp(-dt*28));s=t.klinge?1.05:1.5;if(t.t>t.ende)setz(t,'ring',{om:9});break;}
    case 'sammeln':{const a=t.schub*1.7+t.t*7,r=.20+.012*t.schub;ziel.set(mitte.x-cos*.42-sin*.30+Math.sin(a)*r*cos,mitte.y+.52+Math.cos(a)*r,mitte.z+sin*.42-cos*.30-Math.sin(a)*r*sin);feder(t,ziel,Math.min(60,16+t.t*170),dt);q2.setFromAxisAngle(oben,ry).multiply(q.setFromAxisAngle(v.set(1,0,0),1.57)).multiply(t.legen);t.d.slerp(q2,1-Math.exp(-dt*16));if(t.t>.9)setz(t,'ring',{om:9});break;}
    case 'flug':{if(t.t<t.verzug){t.von.copy(t.x);break;}const f=Math.min(1,(t.t-t.verzug)*19/Math.max(.3,t.weg));ziel.lerpVectors(t.von,t.nach,f);ziel.y+=(.34*Math.min(1,t.weg/4))*Math.sin(3.14*f)*(1-f*.4);t.v.copy(ziel).sub(t.x).multiplyScalar(1/Math.max(dt,.004));t.x.copy(ziel);v.copy(t.nach).sub(t.von).normalize();q2.setFromUnitVectors(oben,v).multiply(q.setFromAxisAngle(oben,t.t*22+t.phase)).multiply(t.legen);t.d.slerp(q2,1-Math.exp(-dt*40));if(f>=1){t.d.copy(t.fest);setz(t,'steckt',{glut:1.6});}s*=1.05;break;}
    case 'steckt':{const z=Math.exp(-t.t*9)*.10;t.v.set(0,0,0);t.x.copy(t.nach);q.setFromAxisAngle(t.taumel,Math.sin(t.t*70)*z);t.d.copy(q).multiply(t.fest);t.glut=.55+.35*Math.sin(zeit*3.2+t.phase)+Math.exp(-t.t*5);break;}
    case 'rueck':{const u=Math.min(1,t.t/t.dauer),e=Math.pow(u,1.75);ziel.lerpVectors(t.von,mitte,e);v.copy(mitte).sub(t.von).setY(0).normalize();const b=t.bogen*Math.sin(3.14*e)*.55;ziel.x+=v.z*b;ziel.z-=v.x*b;ziel.y+=.35*Math.sin(3.14*e);t.v.copy(ziel).sub(t.x).multiplyScalar(1/Math.max(dt,.004)).clampLength(0,14);t.x.copy(ziel);q.setFromAxisAngle(t.taumel,dt*17);t.d.premultiply(q);if(u>=.90)setz(t,'ring',{om:12});break;}
    case 'schild':{const a=t.winkel2,j=t.schub%9,x=(j%3-1)*.27,y=(Math.floor(j/3)-1)*.30,b=a+x*1.25,r=.74;ziel.set(mitte.x+Math.sin(b)*r,mitte.y+y+.08,mitte.z+Math.cos(b)*r);feder(t,ziel,70,dt);q2.setFromAxisAngle(oben,b).multiply(t.legen);t.d.slerp(q2,1-Math.exp(-dt*45));s=1.9;t.glut=1.9*Math.exp(-t.t*3);
      if(t.t>t.ende){if(t.faellt){t.v.set(Math.sin(a)*(1+Math.random()*2.4)+(Math.random()-.5)*2,1.4+Math.random()*2,Math.cos(a)*(1+Math.random()*2.4)+(Math.random()-.5)*2);setz(t,'faellt',{glut:1.2,bleibt:false});}else setz(t,'ring',{om:9});}break;}
    case 'faellt':t.v.y-=dt*11;t.x.addScaledVector(t.v,dt);{const y=boden(t.x.x,t.x.z)+.06;if(t.x.y<y){t.x.y=y;t.v.y*=-.3;t.v.x*=.4;t.v.z*=.4;}}q.setFromAxisAngle(t.taumel,dt*Math.min(12,t.v.length()*4));t.d.premultiply(q);t.glut=Math.max(0,1-t.t*1.3);if(t.t>.7&&!t.bleibt){t.gr=Math.max(0,1-(t.t-.7)*2.2);if(t.gr<=0)setz(t,'weg');}break;
    default:{ // Ring: zwei gegenläufig geneigte Bahnen
     const innen=t.klinge?1:0,a=t.platz*6.2832+drehung*(innen?-1.25:1),r=(innen?1.24:1.0)-.14*ziehen+.035*Math.sin(zeit*1.1+t.phase),n=innen?-.52:.36,neig=a+(innen?-.21:.17)*drehung+(innen?2.2:.6);
     ziel.set(mitte.x+Math.sin(a)*r,mitte.y+n*Math.sin(neig)+.045*Math.sin(zeit*1.4+t.phase*3.)+(innen?.10:-.04),mitte.z+Math.cos(a)*r).addScaledVector(fahrt,.022);
     t.om=Math.min(24,t.om+dt*16);feder(t,ziel,t.om,dt);// Platten zeigen nach außen und wiegen sich nur, Klingen liegen in ihrer Bahn. Kein Taumeln.
     q2.setFromAxisAngle(oben,a).multiply(q.setFromAxisAngle(v.set(0,0,1),(innen?1.57:.35*Math.sin(t.phase*5.))+(innen?-1:1)*Math.atan(n*Math.cos(neig)/r)+.10*Math.sin(zeit*.8+t.phase))).multiply(dz.setFromAxisAngle(v.set(1,0,0),(innen?.5:-.22)+.16*Math.sin(zeit*.9+t.phase*2.))).multiply(t.legen);t.d.slerp(q2,1-Math.exp(-dt*9));t.glut+=(.24+.10*Math.sin(zeit*2.2+t.phase)-t.glut)*(1-Math.exp(-dt*2.6));t.gr=Math.min(1,t.gr+dt*2.2);}
   }
   if(t.modus!=='aus'&&t.modus!=='weg'&&t.modus!=='faellt'&&t.modus!=='ring')t.gr=Math.min(1,t.gr+dt*4);
   t.s+=(s-t.s)*(1-Math.exp(-dt*14));if(t.modus==='heft'||t.modus==='koerper')t.s=1;
   const an=t.modus==='koerper'||t.modus==='aus'?0:1,g=(t.eins||(nr>=HEFT?figur.stahl82.getWorldScale(w).x:figur.eins82??=figur.haut82.getWorldScale(w).x))*t.s*t.gr*an;
   U.P.value[nr].set(t.x.x,t.x.y,t.x.z,g);U.D.value[nr].set(t.d.x,t.d.y,t.d.z,t.d.w);U.X.value[nr].x=Math.max(0,t.glut);
   const A=U.A.value[nr],lauf=t.v.length(),z=1-Math.exp(-dt*15);if(!A.w||t.modus==='heft'||t.modus==='koerper')A.set(t.x.x,t.x.y,t.x.z,.0001);A.x+=(t.x.x-A.x)*z;A.y+=(t.x.y-A.y)*z;A.z+=(t.x.z-A.z)*z;const st=t.modus==='ring'||t.modus==='heft'||t.modus==='schild'?.0:Math.min(1,Math.max(0,(lauf-3)/7));A.w=Math.max(.0001,A.w+(st-A.w)*(1-Math.exp(-dt*(st>A.w?30:9))));
  }
  netz.visible=true;spur.visible=true;fleck.visible=true;kern.value.copy(mitte);grund.value=boden(held.x,held.z);
 }
 function probe(an,o){if(!netz)return;if(an){for(let i=0;i<N;i++){U.P.value[i].set(o.x,(o.y||0)+1,o.z,.0001);U.A.value[i].set(o.x+.5,(o.y||0)+1,o.z,1);}netz.visible=spur.visible=fleck.visible=true;}else if(!sichtbar)netz.visible=spur.visible=fleck.visible=false;}
 return {laden,ruestung,an,aus,frei,fallen,bersten,heilen,klinge,faust,sammeln,wurf,rueck,schutz,wachsen,zornAn,zornLos,zornAus,tick,probe,get aktiv(){return sichtbar},get bereit(){return !!netz},teile:()=>teile,uhr:dt=>{if(!sichtbar)uhr.value+=dt;}};
}
