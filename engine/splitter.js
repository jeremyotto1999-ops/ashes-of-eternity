// Der Splitterkranz des Gebrochenen (ab V. 0.9.29, neu gebaut in V. 0.9.56): 24 geschliffene Rauten aus geborstenem Rüstungsstahl
// kreisen auf zwei glühenden Bahnen um ihn. Hier stehen Bild und Bewegung der Splitter, ihre Leuchtspuren und das Bersten der alten Rüstung.
// Schaden, Tasten und Regeln stehen in index.html (Suche nach „scherben82“) und engine/splitter-spiel.js, die Figur in engine/splitter-figur.js.
const RUHE=1.7915,SCHNEIDE=[.9102,-.3518,.2184],PLATTEN=[218,126,108],N=24,KLINGEN=8;
// Woher am Körper jeder Splitter bricht: Knochen und Versatz in Ruhelage (m)
const PLATZ=[['spine_03',[.09,.05,.19]],['spine_03',[-.09,.02,.20]],['spine_03',[.02,-.08,.21]],['spine_03',[.12,-.10,.16]],['spine_03',[-.12,-.11,.16]],['spine_02',[0,.0,.19]],['schulter_l',[.06,.05,.05]],['schulter_l',[.09,-.05,0]],
 ['schulter_r',[-.06,.05,.05]],['schulter_r',[-.09,-.05,0]],['schulter_l',[.02,.04,-.10]],['schulter_r',[-.02,.04,-.10]],['tasse_l',[.05,-.10,.10]],['tasse_r',[-.05,-.10,.10]],['tasse_l',[.10,-.12,0]],['tasse_r',[-.10,-.12,0]],
 ['lowerarm_l',[.05,-.08,0]],['lowerarm_r',[-.05,-.08,0]],['calf_l',[0,-.12,.09]],['calf_r',[0,-.12,.09]],['thigh_l',[.02,-.28,.10]],['thigh_r',[-.02,-.28,.10]],['spine_03',[.10,.02,-.17]],['spine_03',[-.10,.02,-.17]]];

export function splitterring(T,{scene,boden=()=>0,halt=()=>9}){
 const V=T.Vector3,Q=T.Quaternion,oben=new V(0,1,0),v=new V(),w=new V(),q=new Q(),q2=new Q(),eu=new T.Euler(),zf=Math.random;
 const uhr={value:0},kern={value:new V(0,-50,0)},grund={value:0},bahn={value:[new T.Vector4(),new T.Vector4()]},glanz={value:0};let netz=null,spur=null,fleck=null,teile=[],versprechen=null,figur=null,sichtbar=false;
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
 // Beim Verwandeln brennt die alte Rüstung von unten nach oben fort (form82 von 0 bis 1)
 function aufloesen(o,k){
  if(!o.isMesh||Array.isArray(o.material)||!o.material.isMeshStandardMaterial)return;const m=o.material,vor=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(s,r){vor.call(this,s,r);s.uniforms.form82=k.form82;s.uniforms.fuss82=k.fuss82;s.uniforms.zeit83=uhr;
   s.vertexShader='uniform vec3 fuss82;varying vec3 vWelt83;\n'+s.vertexShader.replace('#include <project_vertex>','#include <project_vertex>\nvWelt83=(modelMatrix*vec4(transformed,1.)).xyz-fuss82;');
   s.fragmentShader='uniform float form82,zeit83;varying vec3 vWelt83;float h83(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}\nfloat n83(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h83(i),h83(i+vec3(1.,0.,0.)),f.x),mix(h83(i+vec3(0.,1.,0.)),h83(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(h83(i+vec3(0.,0.,1.)),h83(i+vec3(1.,0.,1.)),f.x),mix(h83(i+vec3(0.,1.,1.)),h83(i+vec3(1.)),f.x),f.y),f.z);}\n'+s.fragmentShader.replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    if(form82>.001){if(form82>.999)discard;float w83=n83(vWelt83*vec3(7.,4.5,7.)-vec3(0.,zeit83*1.6,0.))*.62+n83(vWelt83*19.)*.38,d83=vWelt83.y/2.2-form82*1.36+.18+(w83-.5)*.32;if(d83<0.)discard;float g83=1.-smoothstep(0.,.075,d83);diffuseColor.rgb*=1.-.85*g83;totalEmissiveRadiance+=vec3(1.4,.46,.09)*g83*g83*1.6;}`);};
  m.customProgramCacheKey=function(){return key.call(this)+'-fort82';};m.needsUpdate=true;
 }
 function ruestung(k){
  k.bruch82={value:0};k.glut82={value:0};k.form82={value:0};k.fuss82={value:new V()};
  k.model.traverse(o=>{if(!o.isSkinnedMesh||!/knight|cloth/i.test(o.material.name))return aufloesen(o,k);const tuch=/cloth/i.test(o.material.name);if(!tuch){markieren(o.geometry);k.haut82=o;}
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
   m.customProgramCacheKey=function(){return key.call(this)+(tuch?'-asche82':'-bruch82');};m.needsUpdate=true;aufloesen(o,k);});
  return k;
 }
 // ---- Splitter: ein einziges Netz, jedes Teil hat eigenen Ort und eigene Drehung ----
 function laden(){return versprechen??=Promise.resolve().then(bauen);}
 function bauen(){
  let saat=4711;const zz=()=>(saat=(saat*16807)%2147483647)/2147483647,pos=[],nor=[],tl=[],a=new V(),b=new V(),c=new V();
  // Geschliffene Raute: Außenkante in der Mitte, vorn und hinten eine erhabene Tafel mit angebrochenen Ecken
  for(let nr=0;nr<N;nr++){
   const kl=nr<KLINGEN,L=kl?.175+.035*zz():.135+.045*zz(),B=kl?.040+.010*zz():.066+.020*zz(),D=kl?.016:.021+.008*zz(),sch=(zz()-.5)*.35;
   const aus=[[0,L],[B*(1+.25*(zz()-.5)),L*sch],[0+B*.15*(zz()-.5),-L*(.86+.2*zz())],[-B*(1+.25*(zz()-.5)),L*(sch*.4+.12*(zz()-.5))]],inn=k=>aus.map(([x,y])=>[x*k+B*.10*(zz()-.5),y*(k+.06)+L*.05*(zz()-.5)]);
   if(zz()<.45){const [x,y]=aus[2];aus.splice(2,1,[x+B*.42,y*.86],[x-B*.20,y*.98]);}
   const n=aus.length;for(const s of [1,-1]){const t=inn(.46+.10*zz()),dz=aus.map(()=>s*D*(.85+.3*zz())),hell=zz();
    const drei=(p,g,h)=>{a.set(...p[1]).sub(b.set(...p[0]));c.set(...p[2]).sub(b);a.cross(c).normalize();if(a.z*s<0){a.negate();[p[1],p[2]]=[p[2],p[1]];[g[1],g[2]]=[g[2],g[1]];}p.forEach((x,i)=>{pos.push(...x);nor.push(a.x,a.y,a.z);tl.push(nr,g[i],h);});};
    for(let i=1;i<n-1;i++)drei([[...t[0],dz[0]],[...t[i],dz[i]],[...t[i+1],dz[i+1]]],[0,0,0],.45+.3*hell);
    for(let i=0;i<n;i++){const k=(i+1)%n,h=.15+.75*zz();drei([[...aus[i],0],[...aus[k],0],[...t[k],dz[k]]],[1,1,0],h);drei([[...aus[i],0],[...t[k],dz[k]],[...t[i],dz[i]]],[1,0,0],h);}}
   U.P.value.push(new T.Vector4(0,-50,0,0));U.D.value.push(new T.Vector4(0,0,0,1));U.X.value.push(new T.Vector4());U.A.value.push(new T.Vector4());
   const [kn,of]=PLATZ[nr];teile.push({nr,klinge:kl,bein:kn,ab:new V(...of),x:new V(),v:new V(),d:new Q(),s:1,gr:1,glut:0,modus:'aus',t:0,phase:zz()*6.28,taumel:new V(zz()-.5,zz()-.5,zz()-.5).normalize(),winkel:0,von:new V(),nach:new V(),om:24,verzug:0,fest:new Q(),bogen:0,platz:0,lage:-1,schub:0});
  }
  // Klingen auf der inneren, Platten auf der äußeren Bahn; Platten bilden drei Schutzlagen, vier bleiben immer
  teile.filter(t=>t.klinge).forEach((t,k)=>t.platz=k/KLINGEN);teile.filter(t=>!t.klinge).forEach((t,k)=>{t.platz=k/(N-KLINGEN)+.012*Math.sin(k*5.);t.lage=k%4===3?-1:k%4;});
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(pos,3));geo.setAttribute('normal',new T.Float32BufferAttribute(nor,3));geo.setAttribute('teil',new T.Float32BufferAttribute(tl,3));
  const stoff=new T.MeshStandardMaterial({color:0xffffff,roughness:.42,metalness:.50,envMapIntensity:.9});stoff.name='Splitter';
  stoff.onBeforeCompile=s=>{Object.assign(s.uniforms,{sP:U.P,sD:U.D,sX:U.X,uhr82:uhr,kern82:kern});
   s.vertexShader=`attribute vec3 teil;uniform vec4 sP[${N}],sD[${N}],sX[${N}];varying vec3 vT,vO;varying vec4 vX;varying vec2 vTief;uniform vec3 kern82;vec3 drehe(vec4 q,vec3 p){return p+2.*cross(q.xyz,cross(q.xyz,p)+q.w*p);}\n`+s.vertexShader.replace('#include <beginnormal_vertex>','int nr=int(teil.x+.5);vec3 objectNormal=drehe(sD[nr],normal);').replace('#include <begin_vertex>','vec3 transformed=drehe(sD[nr],position*sP[nr].w)+sP[nr].xyz;vT=teil;vX=sX[nr];vO=position;vec3 zk=kern82-transformed;float lk=length(zk);vTief=vec2(max(0.,dot(objectNormal,zk/max(lk,.01)))*(1.-smoothstep(.5,1.9,lk)),clamp(dot(sP[nr].xyz-kern82,normalize(cameraPosition-kern82)),-1.,1.));');
   s.fragmentShader='uniform float uhr82;varying vec3 vT,vO;varying vec4 vX;varying vec2 vTief;'+RISS+'\n'+s.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
    float korn=hz3(floor(vO*300.)+vT.x*7.).x,kratz=hz3(vec3(floor(vO.y*260.+vO.x*50.),vT.x,3.)).y,glut83=smoothstep(.80,.985,vT.y+.05*(korn-.5));
    diffuseColor.rgb=mix(vec3(.060,.060,.068),vec3(.40,.40,.42),clamp(vT.z*1.05+.16*(kratz-.5)+.10*(korn-.5),0.,1.))*(1.-.8*smoothstep(.70,.95,vT.y));`)
   .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
    float fl=.82+.18*sin(uhr82*4.+vT.x*2.4+vO.y*22.),hof=smoothstep(.30,1.,vT.y);
    totalEmissiveRadiance+=mix(vec3(1.25,.16,.012),vec3(2.1,.50,.07),clamp(vX.x*.75+glut83*.3,0.,1.))*glut83*(.80+1.1*vX.x)*fl;
    totalEmissiveRadiance+=vec3(.62,.090,.010)*hof*hof*(.10+.42*vX.x)*fl;
    // Die Glut in seiner Brust beleuchtet die Innenseiten: so liest sich der Kranz als Raum um ihn herum
    totalEmissiveRadiance+=vec3(.55,.14,.028)*vTief.x*vTief.x*(1.-glut83)*(.50+.12*sin(uhr82*2.3)+vX.x*.5);`)
   .replace('#include <opaque_fragment>',`float kante82=1.-saturate(dot(normalize(vViewPosition),normal));outgoingLight*=.84+.22*vTief.y;outgoingLight+=vec3(.17,.165,.18)*kante82*kante82*(.6+.4*normal.y)*(.7+.5*vTief.y);
    #include <opaque_fragment>`);};
  stoff.customProgramCacheKey=()=>'splitter83';
  netz=new T.Mesh(geo,stoff);netz.name='Splitter';netz.frustumCulled=false;netz.visible=false;netz.userData.eigen82=true;scene.add(netz);
  // Weicher Schatten unter jedem Teil: Er zeigt, wie hoch es schwebt
  const fp=[],fi=[];for(let k=0;k<N;k++){const o=k*4;fp.push(k,-1,-1,k,1,-1,k,1,1,k,-1,1);fi.push(o,o+2,o+1,o,o+3,o+2);}
  const fg=new T.BufferGeometry();fg.setAttribute('position',new T.Float32BufferAttribute(fp,3));fg.setIndex(fi);
  const fm=new T.ShaderMaterial({uniforms:{sP:U.P,grund},transparent:true,depthWrite:false,polygonOffset:true,polygonOffsetFactor:-2,polygonOffsetUnits:-2,
   vertexShader:`uniform vec4 sP[${N}];uniform float grund;varying vec2 q;varying float an;void main(){int k=int(position.x+.5);float h=max(0.,sP[k].y-grund);q=position.yz;an=step(.0005,sP[k].w)*(1.-smoothstep(.2,2.6,h))*step(-20.,sP[k].y);gl_Position=an<.01?vec4(3.,3.,3.,1.):projectionMatrix*viewMatrix*vec4(sP[k].x+q.x*(.13+.05*h),grund+.03,sP[k].z+q.y*(.10+.04*h),1.);}`,
   fragmentShader:`varying vec2 q;varying float an;void main(){float r=1.-smoothstep(.1,1.,length(q));gl_FragColor=vec4(0.,0.,0.,r*an*.62);}`});fm.name='Splitterschatten';
  fleck=new T.Mesh(fg,fm);fleck.name='Splitterschatten';fleck.frustumCulled=false;fleck.renderOrder=2;fleck.visible=false;fleck.userData.eigen82=true;scene.add(fleck);
  // Leuchtspur: je Teil ein Band vom alten zum neuen Ort, zur Kamera gedreht. Teil N und N+1 sind die beiden Umlaufbahnen
  const sp=[],ix=[],band=(k,g)=>{const o=sp.length/3;for(let j=0;j<=g;j++)sp.push(k,j/g,-1,k,j/g,1);for(let j=0;j<g;j++){const a=o+j*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}};for(let k=0;k<N;k++)band(k,3);band(N,72);band(N+1,72);
  const sg=new T.BufferGeometry();sg.setAttribute('position',new T.Float32BufferAttribute(sp,3));sg.setIndex(ix);
  const sm=new T.ShaderMaterial({uniforms:{sP:U.P,sA:U.A,sX:U.X,kern,bahn,glanz,uhr},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
   vertexShader:`uniform vec4 sP[${N}],sA[${N}],sX[${N}],bahn[2];uniform vec3 kern;uniform float glanz;varying vec3 q;varying float an;
    vec3 ort(vec4 b,float a){return kern+vec3(sin(a)*b.x,b.y+b.z*sin(a+b.w),cos(a)*b.x);}
    void main(){int k=int(position.x+.5);if(k>=${N}){vec4 b=k==${N}?bahn[0]:bahn[1];float a=position.y*6.28319;vec3 m=ort(b,a),d=ort(b,a+.02)-m,s=normalize(cross(d,cameraPosition-m)+vec3(1e-6));an=glanz;q=vec3(position.y,position.z,float(k-${N}-0)+1.);gl_Position=glanz<.01?vec4(3.,3.,3.,1.):projectionMatrix*viewMatrix*vec4(m+s*position.z*.020,1.);return;}
    vec3 a=sP[k].xyz,b=sA[k].xyz,m=mix(a,b,position.y),d=a-b;float l=length(d);vec3 s=normalize(cross(l>.0001?d:vec3(0.,1.,0.),cameraPosition-m)+vec3(1e-5));an=smoothstep(.10,.55,l)*sA[k].w;q=vec3(position.y,position.z,0.);
    gl_Position=an<.01?vec4(3.,3.,3.,1.):projectionMatrix*viewMatrix*vec4(m+s*position.z*.060*(1.-.75*position.y),1.);}`,
   fragmentShader:`uniform float uhr;varying vec3 q;varying float an;void main(){float r=1.-q.y*q.y;
    if(q.z>.5){float z=q.z>1.5?-1.:1.,w=q.x*6.28319,lauf=.5+.5*sin(w*2.-uhr*2.6*z+q.z*2.),linie=pow(r,9.),hof=pow(r,2.)*.16,k=(.30+.70*lauf*lauf)*an*(.88+.12*sin(uhr*11.+w*9.));gl_FragColor=vec4((vec3(1.5,.46,.085)*linie+vec3(.75,.13,.012)*hof)*k,(linie*.45+hof*.2)*k);return;}
    float l=pow(1.-q.x,1.6),a=r*l*an;gl_FragColor=vec4((mix(vec3(.55,.05,.008),vec3(1.7,.52,.12),r*r*l)*.85+vec3(.05))*a,a*.45);}`});sm.name='Splitterspur';
  spur=new T.Mesh(sg,sm);spur.name='Splitterspur';spur.frustumCulled=false;spur.renderOrder=7;spur.visible=false;spur.userData.eigen82=true;scene.add(spur);return true;
 }
 // ---- Heimatplatz am Körper ----
 // k.splitter ist die Figur aus splitter-figur.js. Fehlt sie, bleibt der Kranz aus
 const heim=(t,ort,dreh)=>{const b=t.knochen;b.getWorldQuaternion(dreh);const m=figur.mass;ort.copy(t.ab).multiplyScalar(m).applyQuaternion(dreh).add(w.setFromMatrixPosition(b.matrixWorld));return ort;};
 const mitte=new V(),fahrt=new V(),letzte=new V();let blick=0,zeit=0,zorn=null,drehung=0,ziehen=0,frisch=true;const faust=new V(),kopf=new V(),stiel=new V(),kr=new V(),kq=new Q();
 const setz=(t,modus,o={})=>{t.modus=modus;t.t=0;t.verzug=0;Object.assign(t,o);};
 const jeder=(f,g)=>{let j=0;for(const t of teile)if(g(t))f(t,j++);};
 // k: Heldenfigur · sofort: ohne Verwandlung in die Gestalt
 function an(k,sofort=false){
  if(!netz||!k?.splitter)return false;figur=k.splitter;k.wrap.updateWorldMatrix(true,true);figur.mass=k.wrap.getWorldScale(v).x;sichtbar=true;frisch=true;zorn=null;glanz.value=sofort?1:0;
  for(const t of teile){t.knochen=figur.knochen(t.bein);heim(t,t.x,t.d);t.v.set(0,0,0);t.gr=1;t.glut=0;setz(t,sofort?'ring':'koerper',{om:24,schub:0});}
  return true;
 }
 // Die Platten platzen ab, stehen einen Augenblick in der Luft und werden dann gerufen. bleibt: Sekunden bis zum Ring
 function bersten(bleibt=.5){jeder(t=>{heim(t,t.x,t.d);v.copy(t.x).sub(mitte);v.y*=.6;v.normalize();t.v.copy(v).multiplyScalar(6+4*zf());t.v.y+=1.4+zf()*2.4;setz(t,'bersten',{glut:1.5,ende:bleibt+t.phase*.035});},()=>true);}
 // Zurück an den Körper (Siegel lösen)
 function heilen(){jeder(t=>setz(t,'heim',{om:5}),()=>true);}
 function aus(){sichtbar=false;if(netz)netz.visible=spur.visible=fleck.visible=false;figur=null;for(const t of teile)t.modus='aus';}
 const da=t=>t.modus==='ring'||t.modus==='klinge'||t.modus==='schild'||t.modus==='dorn';
 // Hieb: Klingensplitter reihen sich an die Schneide und machen das Schwert breiter. dauer: bis sie in den Ring gehen
 function klinge(dauer,alle=false){jeder((t,j)=>{if(t.modus==='klinge'){t.ende=t.t+dauer;t.glut=1;t.schub=j;}else setz(t,'klinge',{ende:dauer,glut:1,schub:j});},t=>(t.klinge||alle&&t.nr%2===0)&&(da(t)||t.modus==='rueck'));}
 // Einschlag des dritten Hiebs: Splitter fahren als Dornen vor ihm aus dem Boden. Gibt die Orte zurück
 function dornen(ort,ry,{weit=2.7,winkel=.62,bleibt=.42}={}){const l=[];jeder((t,j)=>{const a=ry+((j*.7549+.2)%1-.5)*2*winkel,r=.75+(weit-.75)*Math.sqrt((j*.5698+.1)%1);t.nach.set(ort.x+Math.sin(a)*r,0,ort.z+Math.cos(a)*r);t.nach.y=boden(t.nach.x,t.nach.z)+.12;if(Math.abs(t.nach.y-ort.y)>.9)t.nach.y=ort.y+.12;eu.set(.35+.35*zf(),a+(zf()-.5)*.8,(zf()-.5)*.5);t.fest.setFromEuler(eu);t.von.copy(t.x);l.push(t.nach);setz(t,'dorn',{ende:bleibt+.05*r,verzug:r*.035,glut:1.7});},t=>da(t)||t.modus==='rueck');return l;}
 // Abgebrochen: alles, was gerade geformt wird, geht in den Ring zurück. alle: auch Zerbrochenes und Geworfenes
 function frei(alle=false){if(!sichtbar)return;jeder(t=>setz(t,'ring',{om:alle?24:9}),t=>t.modus==='sammeln'||t.modus==='dorn'||t.modus==='klinge'||alle&&t.modus!=='ring'&&t.modus!=='koerper'&&t.modus!=='bersten');zorn=null;}
 // Tod: Der Kranz fällt zu Boden und bleibt liegen
 function fallen(){if(!sichtbar)return;jeder(t=>{t.v.multiplyScalar(.3);t.v.x+=(zf()-.5)*1.6;t.v.z+=(zf()-.5)*1.6;setz(t,'faellt',{glut:.9,bleibt:true});},t=>t.modus!=='weg'&&t.modus!=='steckt');}
 const geworfen=t=>!t.klinge;
 // Vor dem Wurf sammeln sich die Platten als wirbelnder Speer über der linken Hand
 function sammeln(){jeder((t,j)=>setz(t,'sammeln',{schub:j,glut:1}),t=>geworfen(t)&&da(t));}
 // Wurf nach Ort „ziel“. Gibt die Flugzeit der ersten Splitter zurück.
 function wurf(ziel,tief){let weit=0;jeder((t,j)=>{t.von.copy(t.x);const a=zf()*6.28,r=.15+.55*Math.sqrt(zf());t.nach.set(ziel.x+Math.sin(a)*r,0,ziel.z+Math.cos(a)*r);t.nach.y=boden(t.nach.x,t.nach.z)+.10+(tief?0:.15)+zf()*.12;t.weg=t.von.distanceTo(t.nach);weit=Math.max(weit,t.weg);
   eu.set(2.2+zf()*.7,Math.atan2(t.nach.x-t.von.x,t.nach.z-t.von.z)+(zf()-.5)*.7,zf()*.6);t.fest.setFromEuler(eu);setz(t,'flug',{verzug:j*.008,glut:1.5});},t=>t.modus==='sammeln'||geworfen(t)&&da(t));return weit/19;}
 function rueck(dauer=.42,art=t=>t.modus==='flug'||t.modus==='steckt'){jeder(t=>{t.von.copy(t.x);setz(t,'rueck',{dauer:dauer*(.86+.22*zf()),bogen:(zf()-.5)*1.5,glut:1.4});},art);}
 // Schutz: Eine Lage springt vor den Schlag und zerspringt
 function schutz(winkel,lage){let n=0;jeder((t,j)=>{setz(t,'schild',{ende:.34,winkel2:winkel,schub:j,glut:1.8,faellt:t.lage===lage});n++;},t=>da(t)&&!t.klinge&&(t.lage===lage||t.lage<0));return n;}
 function wachsen(lage){jeder(t=>{const a=zf()*6.28;t.x.set(mitte.x+Math.sin(a)*1.1,boden(mitte.x,mitte.z)+.05,mitte.z+Math.cos(a)*1.1);t.v.set(0,1.5,0);t.gr=0;setz(t,'ring',{glut:1.6,om:7});},t=>t.lage===lage&&t.modus==='weg');}
 function zornAn(){zorn={t:0,los:false};jeder((t,j)=>setz(t,'zug',{verzug:.012*j,glut:.6}),t=>t.modus!=='weg');}
 function zornLos(radius){if(!zorn)zorn={t:0};zorn.los=true;zorn.t=0;zorn.r=radius;zorn.o=mitte.clone();let j=0;const n=teile.filter(t=>t.modus!=='weg').length;
  jeder(t=>{const a=(j+.5*zf())/n*6.2832;t.winkel=a;t.halt=halt(a);t.schub=.90+.13*zf();t.hoch=.35+.75*zf();setz(t,'knall',{glut:2});j++;},t=>t.modus!=='weg');}
 function zornAus(){if(!zorn)return;zorn=null;jeder(t=>setz(t,'ring',{om:14}),t=>t.modus==='zug');}
 // Kritisch gedämpfte Feder: folgt dem Ziel ohne Zittern
 const feder=(t,ziel,om,dt)=>{const e=Math.exp(-om*dt);for(const c of ['x','y','z']){const x=t.x[c]-ziel[c],k=(t.v[c]+om*x)*dt;t.v[c]=(t.v[c]-om*k)*e;t.x[c]=ziel[c]+(x+k)*e;}};
 const ziel=new V(),dz=new Q(),BA=bahn.value;
 // Je Bild nach dem Mischer der Figur. held: Ort · ry: Blickrichtung · gefahr 0..1 zieht den Ring enger
 function tick(dt,held,ry,gefahr=0){
  if(!sichtbar||!figur)return;uhr.value=(uhr.value+dt)%900;zeit+=dt;dt=Math.min(dt,.05);
  if(frisch){letzte.copy(held);frisch=false;}fahrt.copy(held).sub(letzte).multiplyScalar(1/Math.max(dt,.004)).clampLength(0,9);letzte.copy(held);
  mitte.copy(held);mitte.y+=1.12;blick=ry;ziehen+=((gefahr?1:0)-ziehen)*(1-Math.exp(-dt*6));drehung+=dt*(.62+1.25*ziehen);if(zorn)zorn.t+=dt;
  figur.gruppe.parent.updateWorldMatrix(true,true);const sin=Math.sin(ry),cos=Math.cos(ry);figur.faust(faust);figur.punkt(stiel,0);figur.punkt(kopf,1);kr.copy(kopf).sub(stiel).normalize();figur.schwert.getWorldQuaternion(kq);const lang=stiel.distanceTo(kopf);
  // Zwei gegenläufig geneigte Bahnen um die Hüfte: Halbmesser, Höhe, Neigung, Drehung der Neigung
  const at=.02*Math.sin(zeit*1.1);BA[0].set(1.04-.13*ziehen+at,-.02,.22,.9+drehung*.13);BA[1].set(1.26-.17*ziehen-at,.04,-.27,2.5-drehung*.17);let imRing=0;
  for(const t of teile){t.t+=dt;let s=1,l=1-Math.exp(-dt*9);
   switch(t.modus){
    case 'aus':case 'weg':t.gr=Math.max(0,t.gr-dt*5);break;
    case 'koerper':heim(t,t.x,t.d);t.glut=0;break;
    case 'heim':{heim(t,ziel,dz);t.om=Math.min(60,t.om+dt*40);feder(t,ziel,t.om,dt);t.d.slerp(dz,1-Math.exp(-dt*(3+t.t*12)));t.glut=.8+Math.min(1,t.t);if(t.x.distanceTo(ziel)<.03&&t.t>.35)t.gr=Math.max(0,t.gr-dt*9);break;}
    case 'bersten':t.v.multiplyScalar(Math.exp(-dt*4.2));t.v.y-=dt*.5;t.x.addScaledVector(t.v,dt);t.x.y=Math.max(t.x.y,held.y+.10);q.setFromAxisAngle(t.taumel,dt*(15*Math.exp(-t.t*2.6)+.8));t.d.premultiply(q);s=1+.35*Math.min(1,t.t*3);t.glut=.7+.9*Math.exp(-t.t*2);if(t.t>t.ende)setz(t,'ring',{om:2.5,glut:1.3});break;
    case 'knall':{const u=Math.min(1,t.t/.62),r=Math.min(t.halt,.35+(zorn?.r??4.9)*(1-Math.pow(1-u,1.9))*t.schub),o=zorn?.o||mitte;ziel.set(o.x+Math.sin(t.winkel)*r,0,o.z+Math.cos(t.winkel)*r);ziel.y=boden(ziel.x,ziel.z)+t.hoch*(1-.55*u)+.25*Math.sin(u*3.14);t.v.copy(ziel).sub(t.x).multiplyScalar(1/Math.max(dt,.004));t.x.copy(ziel);
      q2.setFromAxisAngle(oben,t.winkel).multiply(q.setFromAxisAngle(v.set(1,0,0),1.57+t.t*(9-6*u)));t.d.slerp(q2,.5);t.glut=2-.7*u;if(t.t>.74){t.von.copy(t.x);setz(t,'rueck',{dauer:.50+.16*zf(),bogen:1.9,glut:1.3});}s=1.35;break;}
    case 'zug':{const u=Math.min(1,Math.max(0,(t.t-t.verzug)/.80)),e=u*u*(3-2*u),r=.98-.62*e+.05*Math.sin(zeit*30+t.phase)*e,a=t.platz*6.2832+drehung*.6+t.t*(1.5+9*e*u);ziel.set(mitte.x+Math.sin(a)*r,mitte.y-.18*e+(.5-.34*e)*Math.sin(t.phase*2.+t.t*3.)*.6,mitte.z+Math.cos(a)*r);feder(t,ziel,18+22*e,dt);q2.setFromAxisAngle(oben,a).multiply(q.setFromAxisAngle(v.set(0,0,1),1.57));t.d.slerp(q2,l);t.glut=.5+1.6*e;break;}
    case 'klinge':{const n=t.schub,sei=n%2?1:-1,x=.16+.80*((n+.5)/12%1);v.set(...SCHNEIDE).applyQuaternion(kq);ziel.copy(stiel).addScaledVector(kr,x*lang).addScaledVector(v,sei*(.115-.045*x));t.om=Math.min(95,28+t.t*400);feder(t,ziel,t.om,dt);if(t.t>.05){const f=Math.min(1,(t.t-.05)/.10);t.x.lerp(ziel,f*f);}
      // Spitze voran, zur Klingenspitze geneigt wie Sägezähne
      w.copy(kr).addScaledVector(v,sei*.55).normalize();q2.setFromUnitVectors(oben,w);v.set(1,0,0).applyQuaternion(q2);t.d.slerp(q2,1-Math.exp(-dt*34));s=.92;t.glut=Math.max(t.glut,.9);if(t.t>t.ende)setz(t,'ring',{om:9});break;}
    case 'dorn':{if(t.t<t.verzug){t.x.addScaledVector(t.v,dt*.3);break;}const u=t.t-t.verzug,f=Math.min(1,u/.085),h=t.t>t.ende?0:1;ziel.copy(t.nach);if(f<1){t.x.lerpVectors(t.von,ziel,f*f);t.x.y=ziel.y-.35*(1-f)+(t.von.y-ziel.y)*Math.max(0,1-f*2.4);t.v.set(0,6,0);}else{t.x.copy(ziel);t.x.y+=.10*Math.exp(-u*14)*Math.sin(u*60);t.v.set(0,0,0);}t.d.slerp(t.fest,1-Math.exp(-dt*45));s=1.55;t.glut=.9+.9*Math.exp(-u*5);if(!h){t.von.copy(t.x);setz(t,'rueck',{dauer:.40+.14*zf(),bogen:(zf()-.5)*1.4,glut:1.2});}break;}
    case 'sammeln':{const a=t.schub*2.4+t.t*13,k=(t.schub+.5)/16,r=.25*Math.sin(3.14*Math.min(1,k*1.15))+.04;ziel.set(faust.x+sin*(-.25+.62*k)+Math.sin(a)*r*cos,faust.y+.16+Math.cos(a)*r,faust.z+cos*(-.25+.62*k)-Math.sin(a)*r*sin);feder(t,ziel,Math.min(75,16+t.t*210),dt);q2.setFromAxisAngle(oben,ry).multiply(q.setFromAxisAngle(v.set(1,0,0),1.57)).multiply(dz.setFromAxisAngle(oben,a));t.d.slerp(q2,1-Math.exp(-dt*18));t.glut=1+t.t*1.6;if(t.t>.9)setz(t,'ring',{om:9});break;}
    case 'flug':{if(t.t<t.verzug){t.von.copy(t.x);break;}const f=Math.min(1,(t.t-t.verzug)*19/Math.max(.3,t.weg));ziel.lerpVectors(t.von,t.nach,f);ziel.y+=(.34*Math.min(1,t.weg/4))*Math.sin(3.14*f)*(1-f*.4);t.v.copy(ziel).sub(t.x).multiplyScalar(1/Math.max(dt,.004));t.x.copy(ziel);v.copy(t.nach).sub(t.von).normalize();q2.setFromUnitVectors(oben,v).multiply(q.setFromAxisAngle(oben,t.t*22+t.phase));t.d.slerp(q2,1-Math.exp(-dt*40));if(f>=1){t.d.copy(t.fest);setz(t,'steckt',{glut:1.6});}s*=1.05;break;}
    case 'steckt':{const z=Math.exp(-t.t*9)*.10;t.v.set(0,0,0);t.x.copy(t.nach);q.setFromAxisAngle(t.taumel,Math.sin(t.t*70)*z);t.d.copy(q).multiply(t.fest);t.glut=.55+.35*Math.sin(zeit*3.2+t.phase)+Math.exp(-t.t*5);break;}
    case 'rueck':{const u=Math.min(1,t.t/t.dauer),e=Math.pow(u,1.75);ziel.lerpVectors(t.von,mitte,e);v.copy(mitte).sub(t.von).setY(0).normalize();const b=t.bogen*Math.sin(3.14*e)*.55;ziel.x+=v.z*b;ziel.z-=v.x*b;ziel.y+=.35*Math.sin(3.14*e);t.v.copy(ziel).sub(t.x).multiplyScalar(1/Math.max(dt,.004)).clampLength(0,14);t.x.copy(ziel);q.setFromAxisAngle(t.taumel,dt*17);t.d.premultiply(q);if(u>=.90)setz(t,'ring',{om:12});break;}
    case 'schild':{const a=t.winkel2,j=t.schub%9,x=(j%3-1)*.27,y=(Math.floor(j/3)-1)*.30,b=a+x*1.25,r=.74;ziel.set(mitte.x+Math.sin(b)*r,mitte.y+y+.08,mitte.z+Math.cos(b)*r);feder(t,ziel,70,dt);q2.setFromAxisAngle(oben,b);t.d.slerp(q2,1-Math.exp(-dt*45));s=1.65;t.glut=1.9*Math.exp(-t.t*3);
      if(t.t>t.ende){if(t.faellt){t.v.set(Math.sin(a)*(1+Math.random()*2.4)+(Math.random()-.5)*2,1.4+Math.random()*2,Math.cos(a)*(1+Math.random()*2.4)+(Math.random()-.5)*2);setz(t,'faellt',{glut:1.2,bleibt:false});}else setz(t,'ring',{om:9});}break;}
    case 'faellt':t.v.y-=dt*11;t.x.addScaledVector(t.v,dt);{const y=boden(t.x.x,t.x.z)+.06;if(t.x.y<y){t.x.y=y;t.v.y*=-.3;t.v.x*=.4;t.v.z*=.4;}}q.setFromAxisAngle(t.taumel,dt*Math.min(12,t.v.length()*4));t.d.premultiply(q);t.glut=Math.max(0,1-t.t*1.3);if(t.t>.7&&!t.bleibt){t.gr=Math.max(0,1-(t.t-.7)*2.2);if(t.gr<=0)setz(t,'weg');}break;
    default:{ // Ring: Klingen gegenläufig auf der inneren, Platten auf der äußeren Bahn. Alle zeigen nach außen und wiegen sich nur
     const innen=t.klinge?1:0,B=BA[innen?0:1],a=t.platz*6.2832+drehung*(innen?-1.3:.8),st=Math.cos(a+B.w)*B.z/B.x;
     ziel.set(mitte.x+Math.sin(a)*B.x,mitte.y+B.y+B.z*Math.sin(a+B.w)+.030*Math.sin(zeit*1.4+t.phase*3.),mitte.z+Math.cos(a)*B.x).addScaledVector(fahrt,-.020);
     t.om=Math.min(24,t.om+dt*16);feder(t,ziel,t.om,dt);
     // Klingen liegen in ihrer Bahn, Platten stehen hochkant
     q2.setFromAxisAngle(oben,a).multiply(q.setFromAxisAngle(v.set(0,0,1),(innen?1.40:.16*Math.sin(t.phase*5.))-Math.atan(st)*(innen?-1:1)+.09*Math.sin(zeit*.8+t.phase))).multiply(dz.setFromAxisAngle(v.set(0,1,0),.38*Math.sin(zeit*.7+t.phase*2.)));t.d.slerp(q2,1-Math.exp(-dt*9));t.glut+=(.26+.10*Math.sin(zeit*2.2+t.phase)+.25*ziehen-t.glut)*(1-Math.exp(-dt*2.6));t.gr=Math.min(1,t.gr+dt*2.2);imRing++;}
   }
   if(t.modus!=='aus'&&t.modus!=='weg'&&t.modus!=='faellt'&&t.modus!=='ring')t.gr=Math.min(1,t.gr+dt*4);
   t.s+=(s-t.s)*(1-Math.exp(-dt*14));const nr=t.nr,g=t.s*t.gr*(t.modus==='koerper'||t.modus==='aus'?0:1);
   U.P.value[nr].set(t.x.x,t.x.y,t.x.z,g);U.D.value[nr].set(t.d.x,t.d.y,t.d.z,t.d.w);U.X.value[nr].x=Math.max(0,t.glut);
   const A=U.A.value[nr],lauf=t.v.length(),z=1-Math.exp(-dt*15);if(!A.w||t.modus==='koerper')A.set(t.x.x,t.x.y,t.x.z,.0001);A.x+=(t.x.x-A.x)*z;A.y+=(t.x.y-A.y)*z;A.z+=(t.x.z-A.z)*z;const st=t.modus==='ring'||t.modus==='schild'?.0:Math.min(1,Math.max(0,(lauf-3)/7));A.w=Math.max(.0001,A.w+(st-A.w)*(1-Math.exp(-dt*(st>A.w?30:9))));
  }
  glanz.value+=((zorn?0:Math.min(1,imRing/14))-glanz.value)*(1-Math.exp(-dt*5));netz.visible=true;spur.visible=true;fleck.visible=true;kern.value.copy(mitte);grund.value=boden(held.x,held.z);
 }
 function probe(an,o){if(!netz)return;if(an){for(let i=0;i<N;i++){U.P.value[i].set(o.x,(o.y||0)+1,o.z,.0001);U.A.value[i].set(o.x+.5,(o.y||0)+1,o.z,1);}glanz.value=.02;netz.visible=spur.visible=fleck.visible=true;}else if(!sichtbar)netz.visible=spur.visible=fleck.visible=false;}
 return {laden,ruestung,an,aus,frei,fallen,bersten,heilen,klinge,dornen,sammeln,wurf,rueck,schutz,wachsen,zornAn,zornLos,zornAus,tick,probe,get aktiv(){return sichtbar},get bereit(){return !!netz},teile:()=>teile,uhr:dt=>{if(!sichtbar)uhr.value+=dt;}};
}
