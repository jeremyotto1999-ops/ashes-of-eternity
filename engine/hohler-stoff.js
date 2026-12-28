// Der Hohle Anführer (neue Figur seit V. 0.9.57): Stoff und Leben der schwebenden Maske. Keine Lichter, kein Zeichenaufruf mehr.
// Die Glutkarte ist grau, die Farbe kommt von hier: Glut in den Rissen, ein Schwelen im leeren Kragen, und in der zweiten Phase
// leuchtet auf dem Rücken das Gesicht, dessen Stimme gerade spricht.
const U={hoZeit:{value:0},hoRiss:{value:0},hoGlut:{value:.55},hoKragen:{value:.5},hoStimme:{value:null},hoTon:{value:null},hoM:{value:null},hoIdx:{value:null}};
const TOENE=[[1,.15,.02],[.10,.62,.40],[.36,.05,.30]],ziel=[0,0,0]; // Soldat, Kind, Mutter
// Der Geist hinter der Rüstung (ab V. 0.9.64): Über ihm steht riesig das Gesicht, dessen Stimme gerade spricht, aus Rauch und Glut.
// Soldat: streng und kantig, Kind: rund mit großen Augen, Mutter: lang und weinend. Ein Zeichenaufruf, nur solange die Maske gerissen ist
const GEIST={netz:null,an:{value:0},art:{value:0},alt:{value:0},misch:{value:1},stimme:0};
const X4=['getX','getY','getZ','getW'];
function geist(T,o,kopf){const g=o.geometry,P=g.attributes.position,I=g.attributes.skinIndex,Gw=g.attributes.skinWeight,N=g.attributes.normal,ix=g.index,nr=new Map(),p=[],n=[],f=[],v=new T.Vector3();
 const kn=k=>{let b=0,w=0;for(let j=0;j<4;j++){const a=Gw[X4[j]](k);if(a>w){w=a;b=I[X4[j]](k);}}return b;};
 for(let i=0;i<ix.count;i+=3){const t=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(t.some(k=>kn(k)!==kopf))continue;for(const k of t){if(!nr.has(k)){nr.set(k,p.length/3);v.fromBufferAttribute(P,k).applyMatrix4(o.bindMatrix);p.push(v.x,v.y,v.z);v.fromBufferAttribute(N,k).transformDirection(o.bindMatrix);n.push(v.x,v.y,v.z);}f.push(nr.get(k));}}
 if(!f.length)return;const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('normal',new T.Float32BufferAttribute(n,3));q.setIndex(f);q.computeBoundingBox();const m=q.boundingBox.getCenter(new T.Vector3()),gr=q.boundingBox.getSize(new T.Vector3());q.translate(-m.x,-m.y,-m.z);q.scale(1/gr.y,1/gr.y,1/gr.y);
 const s=new T.ShaderMaterial({uniforms:{zeit:U.hoZeit,ton:U.hoTon,an:GEIST.an,art:GEIST.art,alt:GEIST.alt,misch:GEIST.misch},transparent:true,depthWrite:false,side:T.FrontSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,name:'Hohler Geist',
  vertexShader:`uniform float zeit,an,art,alt,misch;varying vec3 r,nn,ss;varying float vor;
   vec3 form(vec3 p,float a){float k=smoothstep(.5,1.,1.-abs(a-1.)),m=smoothstep(.5,1.,1.-abs(a-2.));
    p.x*=1.+.22*k-.10*m;p.y*=1.-.10*k+.22*m;p.y+=.05*k-m*.05*smoothstep(0.,-.5,p.y);p.x*=1.+m*.10*smoothstep(-.1,-.5,p.y)*-1.;p.z*=1.+.25*(1.-k-m);return p;}
   void main(){r=position;vor=dot(normalize(cameraPosition-modelMatrix[3].xyz),normalize(modelMatrix[2].xyz));vec3 p=mix(form(position,alt),form(position,art),misch);float u=smoothstep(.1,-.62,p.y);p.x+=sin(p.y*7.+zeit*2.1)*.05*u;p.z+=cos(p.y*6.-zeit*1.7)*.05*u-.12*u;p*=.72+.28*an;
    nn=normalize(normalMatrix*normal);vec4 q=modelViewMatrix*vec4(p,1.);ss=-q.xyz;gl_Position=projectionMatrix*q;}`,
  fragmentShader:`uniform float zeit,an,misch;uniform vec3 ton;varying vec3 r,nn,ss;varying float vor;
   float z3(vec3 p){return fract(sin(dot(p,vec3(127.1,311.7,74.7)))*43758.5453);}float ra(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(z3(i),z3(i+vec3(1,0,0)),f.x),mix(z3(i+vec3(0,1,0)),z3(i+vec3(1,1,0)),f.x),f.y),mix(mix(z3(i+vec3(0,0,1)),z3(i+vec3(1,0,1)),f.x),mix(z3(i+vec3(0,1,1)),z3(i+vec3(1,1,1)),f.x),f.y),f.z);}
   void main(){vec3 N=normalize(nn),S=normalize(ss);vec3 q=r+vec3(ra(r*3.+vec3(0.,-zeit*.35,0.)),ra(r*3.+vec3(7.,-zeit*.3,2.)),0.)*.34;
    float n=ra(q*vec3(4.5,2.4,4.5)+vec3(0.,-zeit*.62,zeit*.1)),m=ra(q*vec3(11.,5.,11.)+vec3(3.,-zeit*1.15,0.)),fein=ra(q*vec3(27.,12.,27.)+vec3(0.,-zeit*1.9,0.)),w=n*.52+m*.33+fein*.15,f=1.-abs(dot(N,S));
    // Rauch: reißt überall auf, steht oben dichter, zerläuft nach unten und zu den Rändern
    float unten=smoothstep(-.55,.12,r.y),rand=smoothstep(.62,.98,f),dicht=smoothstep(.36,.70,w+unten*.20-.13-rand*.20+(an-1.)*.7-.30*(1.-abs(misch*2.-1.)));
    // Züge: Wangen, Brauen und Nase fangen Glut von unten, alles andere bleibt dunkler Rauch
    float licht=pow(max(0.,dot(N,normalize(vec3(.05,-.80,.55)))),1.4),zug=smoothstep(.30,.80,f)*(1.-rand*.75);vec3 matt=mix(vec3(dot(ton,vec3(.35,.5,.15))),ton,.72);
    vec3 c=matt*(licht*.62+zug*.55)*(.25+1.5*m*n)+matt*smoothstep(.66,.80,fein*.5+m*.5)*.30;float a=dicht*(.30+.34*n);
    // Von hinten gesehen kaum da, damit er den Helden nicht verdeckt
    float an2=an*mix(.16,1.,smoothstep(-.35,.45,vor));gl_FragColor=vec4(c*dicht*.80,a)*an2;
    #include <tonemapping_fragment>
    #include <colorspace_fragment>
   }`});
 const g3=GEIST.netz=new T.Mesh(q,s);g3.name='Hohler Geist';g3.frustumCulled=false;g3.renderOrder=5;g3.visible=false;g3.userData.ohneSchatten82=true;g3.userData.hohe=gr.y;
 // Er hängt am Brustgelenk nicht fest, sonst taumelt er mit: nur am Gelenk der Rüstung, langsam nachziehend (hohlerTick)
 GEIST.kopf=o.skeleton.bones.find(b=>b.name==='spine_03');}
export function hohlerStoff(T,s){
 U.hoStimme.value=new T.Vector3();U.hoTon.value=new T.Vector3(...TOENE[0]);U.hoM.value=new T.Vector3();
 s.updateMatrixWorld(true);s.traverse(o=>{if(!o.isSkinnedMesh)return;const sk=o.skeleton,i=sk.bones.findIndex(b=>b.name==='Head'),j=sk.bones.findIndex(b=>b.name==='splitter');
  const inv=o.bindMatrix.clone().invert();U.hoM.value.setFromMatrixPosition(sk.boneInverses[j].clone().invert()).applyMatrix4(inv);
  for(const m of [].concat(o.material)){if(!m?.fKante||m.userData.hohler82)continue;m.userData.hohler82=true;m.fAlt.value=0;m.fKante.value=.09;m.emissive?.setRGB(1,1,1);m.emissiveIntensity=1;m.envMapIntensity=.25;
   const vor=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);
   m.onBeforeCompile=function(q,r){vor.call(this,q,r);Object.assign(q.uniforms,U);
    q.vertexShader='uniform float hoZeit,hoRiss;uniform vec3 hoM;varying vec4 vHo;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {float ma=dot(skinWeight,vec4(equal(skinIndex,vec4(${i}.)))),sp=dot(skinWeight,vec4(equal(skinIndex,vec4(${j}.))));vec3 d=position-hoM;float zk=.014*sin(d.y*31.)+.020*sign(sin(d.y*23.+1.))*.5;
     vHo=vec4(d.x-zk,d.y,ma,sp);
     if(ma+sp>.5){float t=hoZeit;transformed.y+=.020*sin(t*1.35);transformed.x+=.007*sin(t*.83+1.);float a=.035*sin(t*.97);transformed.xy+=vec2(-d.y,d.x)*a;
      if(ma>.5){float w=sign(d.x-zk)*hoRiss;transformed.x+=w*(.030+.012*sin(t*2.1));transformed.y+=w*.018;transformed.z+=abs(w)*.012-w*d.y*.10;}
      else{vec3 n=normalize(d+vec3(0.,0.,.001));transformed+=n*(.030*sin(t*1.7+d.x*9.+d.y*7.)+.012+.075*hoRiss);transformed+=vec3(-n.y,n.x,0.)*.030*sin(t*.9+d.y*8.);}}}`);
    q.fragmentShader='uniform float hoZeit,hoRiss,hoGlut,hoKragen;uniform vec3 hoStimme,hoTon;varying vec4 vHo;vec2 hoTuch=vec2(0.);\n'+q.fragmentShader.replace('#include <map_fragment>',`if(vHo.z>.5&&hoRiss>.02&&abs(vHo.x)<.0035+.006*hoRiss)discard;
#include <map_fragment>
 {vec2 hu=vMapUv;hu.y=1.-hu.y;if(hu.y<.30&&hu.x<.54){float br=fN(fRuhe*26.),fl=fN(fRuhe*7.+3.);diffuseColor.rgb*=mix(vec3(.17,.145,.125),vec3(.47,.42,.36),smoothstep(.30,.72,br*.45+fl*.55));}
  // Tuch: schweres, verrußtes Leinen. Falten dunkel, unten verbrannt und löchrig, Glut nur an den Brandrändern
  else if(hu.y<.30&&hu.x>.66&&hu.x<.902){float tu=clamp((.295-(.30-hu.y))/.285,0.,1.);tu=clamp(hu.y/.285,0.,1.);tu=1.-tu;float gr=fN(fRuhe*9.),fe=fN(fRuhe*vec3(38.,5.,38.)),un=smoothstep(.25,1.,tu+.35*(gr-.5));hoTuch=vec2(1.,un);
   float loch=fN(fRuhe*vec3(17.,10.,17.)+4.)*.7+fN(fRuhe*41.)*.3-un*un*.62;hoTuch.y=loch;if(loch<.02)discard;
   diffuseColor.rgb*=mix(vec3(.62,.36,.27),vec3(.11,.075,.065),un)*(.55+.60*gr)*(.72+.5*fe);}else{float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.095,.09),smoothstep(.10,.42,l)*.5)*vec3(1.,.90,.80);}}`).replace(' {float fWest=',`{vec2 hu=vEmissiveMapUv;hu.y=1.-hu.y;float g=totalEmissiveRadiance.g,n=fN(fRuhe*13.+vec3(0.,-hoZeit*.22,0.));vec3 heiss=vec3(1.,.16+.12*g,.022);float puls=.62+.38*sin(hoZeit*1.5+fRuhe.y*5.);
  vec3 e=heiss*g*(.35+.65*n)*puls*hoGlut;
  if(hu.y<.30){
   if(hu.x<.54){float art=floor(hu.x/.18);float st=art<.5?hoStimme.y:art<1.5?hoStimme.x:hoStimme.z;e=mix(heiss*.55,hoTon,hoRiss)*g*(vHo.z>.5?.62+.25*hoRiss:.10+st*1.15)*(.55+.45*n+.25*sin(hoZeit*6.+n*4.));
    if(vHo.z>.5)e+=hoTon*hoRiss*1.1*exp(-abs(vHo.x)*85.)*(.6+.6*n);}
   else if(hu.x>.902&&hu.y<.092){vec2 c=(hu-vec2(.95,.045))/.043;float r=length(c),f=fN(vec3(c*2.6,hoZeit*.55))*.6+fN(vec3(c*6.,hoZeit*.9))*.4;e=hoTon*(1.-smoothstep(.15,1.05,r+.7*(f-.5)))*(.18+.75*smoothstep(.42,.72,f))*hoKragen;}
  }
  if(hoTuch.x>.5)e=heiss*exp(-hoTuch.y*26.)*(.35+.75*n)*(.6+hoGlut*.5);
  totalEmissiveRadiance=e;}
 {float fWest=`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=max(roughnessFactor,.66);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularColor*=vec3(.36,.31,.26);material.diffuseColor*=.74;').replace('#include <lights_fragment_end>',`#include <lights_fragment_end>
 {vec3 w=vec3(.36,.44,.20);reflectedLight.directDiffuse=mix(reflectedLight.directDiffuse,dot(reflectedLight.directDiffuse,w)/max(dot(diffuseColor.rgb,w),.004)*diffuseColor.rgb,.6);reflectedLight.directSpecular=mix(reflectedLight.directSpecular,vec3(1.,.80,.60)*dot(reflectedLight.directSpecular,w),.7);reflectedLight.indirectDiffuse=mix(reflectedLight.indirectDiffuse,dot(reflectedLight.indirectDiffuse,w)/max(dot(diffuseColor.rgb,w),.004)*diffuseColor.rgb,.6);}`);};
   m.customProgramCacheKey=()=>key()+'|hohler2';m.needsUpdate=true;}if(!GEIST.netz)try{geist(T,o,i);}catch(e){console.warn("Hohler Geist:",e);}});
}
// stimme: -1 vor dem Bruch, sonst 0 Soldat, 1 Kind, 2 Mutter
export function hohlerTick(dt,{riss=0,stimme=-1,schlag=0,wo=null,in:halter=null}={}){if(!U.hoTon.value)return;
 const G=GEIST,gn=G.netz;if(gn){const an=riss&&stimme>=0&&wo?1:0;G.an.value+=(an-G.an.value)*(1-Math.exp(-dt*(an?1.6:3)));gn.visible=G.an.value>.02;
  if(wo){if(halter&&gn.parent!==halter)halter.add(gn);
   if(stimme>=0&&stimme!==G.stimme){G.alt.value=G.stimme;G.art.value=G.stimme=stimme;G.misch.value=0;}G.misch.value=Math.min(1,G.misch.value+dt*1.5);
   if(gn.visible){const t=U.hoZeit.value,r=wo.rotation.y,k=G.sitzt?1-Math.exp(-dt*3.4):1,x=wo.position.x-Math.sin(r)*1.5,y=wo.position.y+4.75+.14*Math.sin(t*1.1)+.25*schlag,z=wo.position.z-Math.cos(r)*1.5;gn.position.x+=(x-gn.position.x)*k;gn.position.y+=(y-gn.position.y)*k;gn.position.z+=(z-gn.position.z)*k;
    let d=r-gn.rotation.y;d=Math.atan2(Math.sin(d),Math.cos(d));gn.rotation.y+=d*k;gn.rotation.x=.16+.05*Math.sin(t*.8)+.12*schlag;gn.scale.setScalar(2.35);G.sitzt=true;}else G.sitzt=false;}}
U.hoZeit.value=(U.hoZeit.value+dt)%600;const k=1-Math.exp(-dt*3.2),s=U.hoStimme.value,f=TOENE[Math.max(0,stimme)],t=U.hoTon.value;
 U.hoRiss.value+=(riss-U.hoRiss.value)*(1-Math.exp(-dt*(riss>U.hoRiss.value?9:3)));for(let i=0;i<3;i++)s.setComponent(i,s.getComponent(i)+((i===stimme?1:0)-s.getComponent(i))*k);
 t.x+=(f[0]-t.x)*k;t.y+=(f[1]-t.y)*k;t.z+=(f[2]-t.z)*k;U.hoGlut.value+=((.55+.55*schlag)-U.hoGlut.value)*(1-Math.exp(-dt*7));U.hoKragen.value+=((.55+.35*riss+.3*schlag)-U.hoKragen.value)*k;}
