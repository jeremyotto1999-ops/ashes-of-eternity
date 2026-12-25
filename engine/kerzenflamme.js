// Kerzenflammen: ein sehr leichter Shader für alle Kerzen, warm und orange. Ohne Textur, ohne Licht, ohne Rauschfunktion.
// Zwei Bauarten: „körper" für kleine gedrehte Flammenkörper (Kerzenkreis, Gewölbekerzen) und „fläche" für gekreuzte Flächen.
const zeit={value:0};
export const kerzenZeit=t=>{zeit.value=t%3600;};
const FARBE=`vec3 kerze(float kern,float h){vec3 c=mix(vec3(1.,.20,.022),vec3(1.,.50,.095),smoothstep(.10,.60,kern));c=mix(c,vec3(1.,.83,.46),smoothstep(.52,1.,kern)*(1.-smoothstep(.45,.95,h)));return c;}`;
// hoehe: Attribut flamme82 = Höhe in der Flamme (0..1), Phase, Größe in Metern
export function kerzenKoerper(T){
 const m=new T.ShaderMaterial({uniforms:{zeit},transparent:true,depthWrite:false,vertexShader:`attribute vec3 flamme82;uniform float zeit;varying vec3 vN,vV;varying float vH,vF;
 void main(){
  float h=flamme82.x,ph=flamme82.y;vec3 q=position,n=normal;
  #ifdef USE_INSTANCING
  ph+=instanceMatrix[3].x*7.+instanceMatrix[3].z*11.;q=(instanceMatrix*vec4(q,1.)).xyz;n=mat3(instanceMatrix)*n;
  #endif
  // Die Spitze pendelt, der Docht bleibt stehen. Seltener Luftzug.
  float zug=sin(zeit*.7+ph)*sin(zeit*.43+ph*1.7);vec2 w=vec2(sin(zeit*2.3+ph)+.5*sin(zeit*5.1+ph*2.)+zug,.6*sin(zeit*1.9+ph*1.3));
  q.xz+=w*h*h*flamme82.z*.16;q.y+=h*h*flamme82.z*(.10*sin(zeit*8.7+ph*3.)+.06*sin(zeit*13.+ph));
  vH=h;vF=.90+.10*sin(zeit*9.1+ph*2.);vec4 mv=modelViewMatrix*vec4(q,1.);vN=normalMatrix*n;vV=-mv.xyz;gl_Position=projectionMatrix*mv;}`,
 fragmentShader:`varying vec3 vN,vV;varying float vH,vF;${FARBE}
 void main(){float k=abs(dot(normalize(vN),normalize(vV))),kern=k*(1.-.45*vH)*vF;gl_FragColor=vec4(kerze(kern,vH)*(.75+.45*k),smoothstep(.02,.50,k)*(1.-.45*vH));
 #include <colorspace_fragment>
 }`});m.name='Kerzenflamme';return m;
}
export function kerzenFlaeche(T){
 const m=new T.ShaderMaterial({uniforms:{zeit},transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,vertexShader:`uniform float zeit;varying vec2 vUv;varying float vP;
 void main(){vUv=uv;vP=modelMatrix[3].x*7.+floor(position.x*9.+position.z*13.);gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}`,
 fragmentShader:`uniform float zeit;varying vec2 vUv;varying float vP;${FARBE}
 void main(){float y=vUv.y,p=modelPhase();float hoch=.86+.07*sin(zeit*8.7+p*3.)+.04*sin(zeit*13.+p),h=y/hoch;
  float x=vUv.x-.5-(sin(zeit*2.3+p)+.5*sin(zeit*5.1+p*2.)+sin(zeit*.7+p)*sin(zeit*.43+p*1.7))*.055*h*h;
  // Tropfen: unten rund, oben spitz
  float b=.23*sqrt(clamp(h*5.,0.,1.))*pow(max(0.,1.-h),.62)*1.35+.0001,d=abs(x)/b,k=max(0.,1.-d*d);
  float a=smoothstep(0.,.42,k)*step(h,1.)*smoothstep(0.,.05,h);
  // Weicher Hof um die Flamme
  float hof=max(0.,1.-length(vec2(x*2.3,(y-.36)*1.5)));hof*=hof*.20;
  vec3 c=kerze(k*(1.-.35*h),h);gl_FragColor=vec4(mix(vec3(1.,.36,.06),c,a),max(a*.95,hof));
 #include <colorspace_fragment>
 }`.replace('modelPhase()','floor(vP)')});m.name='Kerzenflamme';return m;
}
