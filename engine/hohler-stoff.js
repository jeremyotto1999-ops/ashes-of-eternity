// Der Hohle Anführer (neue Figur seit V. 0.9.57): Stoff und Leben der schwebenden Maske. Keine Lichter, kein Zeichenaufruf mehr.
// Die Glutkarte ist grau, die Farbe kommt von hier: Glut in den Rissen, ein Schwelen im leeren Kragen, und in der zweiten Phase
// leuchtet auf dem Rücken das Gesicht, dessen Stimme gerade spricht.
const U={hoZeit:{value:0},hoRiss:{value:0},hoGlut:{value:.55},hoKragen:{value:.5},hoStimme:{value:null},hoTon:{value:null},hoM:{value:null},hoIdx:{value:null}};
const TOENE=[[1,.15,.02],[.10,.62,.40],[.36,.05,.30]],ziel=[0,0,0]; // Soldat, Kind, Mutter
export function hohlerStoff(T,s){
 U.hoStimme.value=new T.Vector3();U.hoTon.value=new T.Vector3(...TOENE[0]);U.hoM.value=new T.Vector3();
 s.updateMatrixWorld(true);s.traverse(o=>{if(!o.isSkinnedMesh)return;const sk=o.skeleton,i=sk.bones.findIndex(b=>b.name==='Head'),j=sk.bones.findIndex(b=>b.name==='splitter');
  const inv=o.bindMatrix.clone().invert();U.hoM.value.setFromMatrixPosition(sk.boneInverses[j].clone().invert()).applyMatrix4(inv);
  for(const m of [].concat(o.material)){if(!m?.fKante||m.userData.hohler82)continue;m.userData.hohler82=true;m.fAlt.value=0;m.fKante.value=.09;m.emissive?.setRGB(1,1,1);m.emissiveIntensity=1;m.envMapIntensity=.45;
   const vor=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m);
   m.onBeforeCompile=function(q,r){vor.call(this,q,r);Object.assign(q.uniforms,U);
    q.vertexShader='uniform float hoZeit,hoRiss;uniform vec3 hoM;varying vec4 vHo;\n'+q.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
    {float ma=dot(skinWeight,vec4(equal(skinIndex,vec4(${i}.)))),sp=dot(skinWeight,vec4(equal(skinIndex,vec4(${j}.))));vec3 d=position-hoM;float zk=.014*sin(d.y*31.)+.020*sign(sin(d.y*23.+1.))*.5;
     vHo=vec4(d.x-zk,d.y,ma,sp);
     if(ma+sp>.5){float t=hoZeit;transformed.y+=.020*sin(t*1.35);transformed.x+=.007*sin(t*.83+1.);float a=.035*sin(t*.97);transformed.xy+=vec2(-d.y,d.x)*a;
      if(ma>.5){float w=sign(d.x-zk)*hoRiss;transformed.x+=w*(.030+.012*sin(t*2.1));transformed.y+=w*.018;transformed.z+=abs(w)*.012-w*d.y*.10;}
      else{vec3 n=normalize(d+vec3(0.,0.,.001));transformed+=n*(.030*sin(t*1.7+d.x*9.+d.y*7.)+.012+.075*hoRiss);transformed+=vec3(-n.y,n.x,0.)*.030*sin(t*.9+d.y*8.);}}}`);
    q.fragmentShader='uniform float hoZeit,hoRiss,hoGlut,hoKragen;uniform vec3 hoStimme,hoTon;varying vec4 vHo;\n'+q.fragmentShader.replace('#include <map_fragment>',`if(vHo.z>.5&&hoRiss>.02&&abs(vHo.x)<.0035+.006*hoRiss)discard;
#include <map_fragment>
 {vec2 hu=vMapUv;hu.y=1.-hu.y;if(hu.y<.30&&hu.x<.54)diffuseColor.rgb*=vec3(.66,.61,.55);else if(hu.y<.30&&hu.x>.66&&hu.x<.902)diffuseColor.rgb*=vec3(1.05,.80,.62);else{float l=dot(diffuseColor.rgb,vec3(.33));diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.10,.095,.09),smoothstep(.10,.42,l)*.5)*vec3(1.,.90,.80);}}`).replace(' {float fWest=',`{vec2 hu=vEmissiveMapUv;hu.y=1.-hu.y;float g=totalEmissiveRadiance.g,n=fN(fRuhe*13.+vec3(0.,-hoZeit*.22,0.));vec3 heiss=vec3(1.,.16+.12*g,.022);float puls=.62+.38*sin(hoZeit*1.5+fRuhe.y*5.);
  vec3 e=heiss*g*(.35+.65*n)*puls*hoGlut;
  if(hu.y<.30){
   if(hu.x<.54){float art=floor(hu.x/.18);float st=art<.5?hoStimme.y:art<1.5?hoStimme.x:hoStimme.z;e=mix(heiss*.55,hoTon,hoRiss)*g*(vHo.z>.5?.62+.25*hoRiss:.10+st*1.15)*(.55+.45*n+.25*sin(hoZeit*6.+n*4.));
    if(vHo.z>.5)e+=hoTon*hoRiss*1.1*exp(-abs(vHo.x)*85.)*(.6+.6*n);}
   else if(hu.x>.902&&hu.y<.092){vec2 c=(hu-vec2(.95,.045))/.043;float r=length(c),f=fN(vec3(c*2.6,hoZeit*.55))*.6+fN(vec3(c*6.,hoZeit*.9))*.4;e=hoTon*(1.-smoothstep(.15,1.05,r+.7*(f-.5)))*(.18+.75*smoothstep(.42,.72,f))*hoKragen;}
  }
  totalEmissiveRadiance=e;}
 {float fWest=`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=max(roughnessFactor,.56);').replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\n material.specularColor*=vec3(.62,.54,.46);material.diffuseColor*=.86;');};
   m.customProgramCacheKey=()=>key()+'|hohler';m.needsUpdate=true;}});
}
// stimme: -1 vor dem Bruch, sonst 0 Soldat, 1 Kind, 2 Mutter
export function hohlerTick(dt,{riss=0,stimme=-1,schlag=0}={}){if(!U.hoTon.value)return;U.hoZeit.value=(U.hoZeit.value+dt)%600;const k=1-Math.exp(-dt*3.2),s=U.hoStimme.value,f=TOENE[Math.max(0,stimme)],t=U.hoTon.value;
 U.hoRiss.value+=(riss-U.hoRiss.value)*(1-Math.exp(-dt*(riss>U.hoRiss.value?9:3)));for(let i=0;i<3;i++)s.setComponent(i,s.getComponent(i)+((i===stimme?1:0)-s.getComponent(i))*k);
 t.x+=(f[0]-t.x)*k;t.y+=(f[1]-t.y)*k;t.z+=(f[2]-t.z)*k;U.hoGlut.value+=((.55+.55*schlag)-U.hoGlut.value)*(1-Math.exp(-dt*7));U.hoKragen.value+=((.55+.35*riss+.3*schlag)-U.hoKragen.value)*k;}
