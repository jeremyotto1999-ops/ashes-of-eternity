// Zerfließen zu Blut (Blutschritt, Verwandlung): zieht den Stoff einer Figur gegen eine Richtung zu Strähnen und löst ihn auf.
// Aus engine/saren-neu.js herausgelöst (V. 0.9.58), damit auch die Rotvesper es nutzt. stand.fliess: 0 = ganz, 1 = fort.
export const fliessStand=T=>({fliess:{value:0},richtung:{value:new T.Vector3(1,0,0)},ort:{value:new T.Vector3()}});
export function fliessStoff(s,stand){
 const vor=s.onBeforeCompile,key=s.customProgramCacheKey();
 s.onBeforeCompile=function(p,r){vor.call(this,p,r);p.uniforms.fliess82=stand.fliess;p.uniforms.fliessR82=stand.richtung;p.uniforms.fliessO82=stand.ort;
  const N=`float flh(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float fln(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(flh(i),flh(i+vec3(1.,0.,0.)),f.x),mix(flh(i+vec3(0.,1.,0.)),flh(i+vec3(1.,1.,0.)),f.x),f.y),mix(mix(flh(i+vec3(0.,0.,1.)),flh(i+vec3(1.,0.,1.)),f.x),mix(flh(i+vec3(0.,1.,1.)),flh(i+vec3(1.)),f.x),f.y),f.z);}\n`;
  p.vertexShader='uniform float fliess82;uniform vec3 fliessR82,fliessO82;varying vec3 vFliess;\n'+N+p.vertexShader.replace('#include <project_vertex>',`#include <project_vertex>
  vFliess=vec3(0.);if(fliess82>.001){vec3 fw=(modelMatrix*vec4(transformed,1.)).xyz-fliessO82;vFliess=fw;float fk=fln(fw*5.+3.);
   // Die Gestalt wird gegen die Laufrichtung zu Strähnen gezogen und sackt etwas ab
   vec3 fz=-fliessR82*fliess82*fliess82*(.10+.75*fk*fk);fz.y-=fliess82*fliess82*.22*fk*clamp(fw.y,0.,1.6);
   mvPosition.xyz+=(viewMatrix*vec4(fz,0.)).xyz;gl_Position=projectionMatrix*mvPosition;}`);
  p.fragmentShader='uniform float fliess82;varying vec3 vFliess;\n'+N.replaceAll('flh','fmh').replaceAll('fln','fmn')+p.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
  float fliessRand=0.;if(fliess82>.001){vec3 fp=vFliess*vec3(1.,.42,1.);float fq=fmn(fp*9.)*.55+fmn(fp*27.+4.)*.45,fr=smoothstep(.12,.88,fq)-fliess82*1.04;if(fr<0.)discard;
   fliessRand=clamp(max(1.-smoothstep(0.,.30,fr),fliess82*1.5),0.,1.);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.050,.002,.004),fliessRand);}`).replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
  totalEmissiveRadiance=mix(totalEmissiveRadiance,vec3(.020,.0008,.0012),fliessRand);`).replace('#include <roughnessmap_fragment>',`#include <roughnessmap_fragment>
  roughnessFactor=mix(roughnessFactor,.62,fliessRand);`);};
 s.customProgramCacheKey=()=>key+'-fliess';return s;
}
