// Der Stein der Ewigkeit (V. 0.9.43): Ewigkeitsfragmente und Herzsplitter sehen in der Welt und im Fund-Fenster genau gleich aus.
// Ein roh behauener Stein, violettes Licht in den Rissen, feiner Staub darum. Gerechnet ohne Lichter und Texturen,
// darum gleicht er sich überall und braucht nur einen Shader. Violett gehört im Spiel allein diesen Steinen.
export function ewigstein(T){
 const uhr={value:0},punkt={value:400};
 const form=(()=>{const g=new T.IcosahedronGeometry(1,2),p=g.attributes.position,E=[];
  // Bruchflächen: Der Stein wird an festen Ebenen abgeschlagen, so entstehen große klare Kanten statt einer Kugel
  let s=77;const z=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);
  for(let i=0;i<15;i++){const y=1-2*(i+.5)/15,r=Math.sqrt(1-y*y),a=i*2.39996+z()*.5;E.push([Math.cos(a)*r,y,Math.sin(a)*r,.70+z()*.17]);}
  const v=new T.Vector3();for(let i=0;i<p.count;i++){v.fromBufferAttribute(p,i).normalize();let k=1;for(const [x,y,c,d] of E){const n=v.x*x+v.y*y+v.z*c;if(n>.05)k=Math.min(k,d/n);}v.multiplyScalar(k);const h=v.y;v.x*=.37*(1-.30*h*h+.10*h);v.z*=.33*(1-.30*h*h-.06*h);v.y*=.60;v.x+=h*.05;p.setXYZ(i,v.x,v.y,v.z);}
  g.computeVertexNormals();g.deleteAttribute('uv');g.computeBoundingSphere();return g;})();
 const stoff=new T.ShaderMaterial({uniforms:{uhr},name:'Ewigstein',
  vertexShader:'varying vec3 vP,vN,vS;void main(){vP=position;vN=normalize(normalMatrix*normal);vec4 m=modelViewMatrix*vec4(position,1.);vS=normalize(-m.xyz);gl_Position=projectionMatrix*m;}',
  fragmentShader:`uniform float uhr;varying vec3 vP,vN,vS;
  float h(vec3 p){p=fract(p*vec3(.1031,.1030,.0973));p+=dot(p,p.yxz+33.33);return fract((p.x+p.y)*p.z);}
  float n(vec3 p){vec3 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(mix(h(i),h(i+vec3(1,0,0)),f.x),mix(h(i+vec3(0,1,0)),h(i+vec3(1,1,0)),f.x),f.y),mix(mix(h(i+vec3(0,0,1)),h(i+vec3(1,0,1)),f.x),mix(h(i+vec3(0,1,1)),h(i+vec3(1,1,1)),f.x),f.y),f.z);}
  void main(){
   vec3 N=normalize(vN),V=normalize(vS);float sicht=max(0.,dot(N,V)),rand=pow(1.-sicht,2.6);
   float puls=.78+.22*sin(uhr*1.9),tief=n(vP*7.5+2.),korn=n(vP*38.);
   // Risse: dünn und hell, das Licht wandert langsam darin
   float a=abs(n(vP*4.6+vec3(0.,uhr*.05,7.))*2.-1.),b=abs(n(vP*9.5+vec3(4.,-uhr*.07,1.))*2.-1.);
   float riss=smoothstep(.14,.0,a)+.55*smoothstep(.12,.0,b)*smoothstep(.55,.1,a),hof=smoothstep(.62,.0,a);
   float licht=.30+.55*max(0.,dot(N,normalize(vec3(-.45,.75,.55))))+.22*max(0.,dot(N,normalize(vec3(.8,-.2,.35))));
   vec3 c=vec3(.085,.040,.165)*licht*(.65+.7*tief)*(.8+.4*korn);
   c+=vec3(.20,.045,.62)*pow(sicht,1.7)*(.35+.65*tief)*puls*.75;                       // Glühen aus der Tiefe
   c+=vec3(.36,.10,1.05)*hof*.42*puls+vec3(1.15,.74,2.1)*riss*(.75+.5*puls);              // Risse
   c+=vec3(.50,.26,1.15)*rand*(.55+.3*puls);                                              // Kante
   float glanz=pow(max(0.,dot(reflect(-V,N),normalize(vec3(-.4,.8,.5)))),26.);c+=vec3(.85,.78,1.)*glanz*.55;
   gl_FragColor=vec4(c,1.);
   #include <tonemapping_fragment>
   #include <colorspace_fragment>
  }`});
 // Feiner Staub: Ort, Größe und Leuchten rechnet die Grafikkarte
 const N=46,sg=new T.BufferGeometry();{const p=new Float32Array(N*3),q=new Float32Array(N*4);let s=19;const z=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);for(let i=0;i<N;i++)q.set([z(),z(),z(),z()],i*4);sg.setAttribute('position',new T.BufferAttribute(p,3));sg.setAttribute('q',new T.BufferAttribute(q,4));}
 const staubStoff=new T.ShaderMaterial({uniforms:{uhr,punkt},name:'Ewigstaub',transparent:true,depthWrite:false,blending:T.AdditiveBlending,
  vertexShader:`attribute vec4 q;uniform float uhr,punkt;varying float k;void main(){float l=fract(q.x+uhr*(.055+.06*q.y)),w=q.z*6.283+uhr*(.25+.5*q.w)*(q.y>.5?1.:-1.),r=.34+.42*q.w+.10*sin(uhr*.9+q.x*30.);
   vec3 p=vec3(cos(w)*r,-.62+1.45*l+.05*sin(uhr*1.3+q.z*20.),sin(w)*r);k=sin(l*3.1416)*(.45+.55*sin(uhr*(1.5+2.*q.y)+q.x*40.));vec4 m=modelViewMatrix*vec4(p,1.);gl_PointSize=max(1.5,(.020+.030*q.y*q.y)*projectionMatrix[1][1]*punkt/-m.z);gl_Position=projectionMatrix*m;}`,
  fragmentShader:`varying float k;void main(){float d=length(gl_PointCoord-.5)*2.,a=max(0.,k)*(pow(max(0.,1.-d),2.)+.6*smoothstep(.35,.1,d));if(a<.01)discard;gl_FragColor=vec4(vec3(.62,.40,1.)*a,1.);
   #include <colorspace_fragment>
  }`});
 const scheinBild=(()=>{const c=document.createElement('canvas');c.width=c.height=128;const x=c.getContext('2d'),g=x.createRadialGradient(64,64,2,64,64,63);for(const [o,a] of [[0,.95],[.18,.55],[.42,.18],[.72,.045],[1,0]])g.addColorStop(o,`rgba(255,255,255,${a})`);x.fillStyle=g;x.fillRect(0,0,128,128);const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;return t;})();
 const scheinStoff=()=>new T.SpriteMaterial({map:scheinBild,color:0x6a2cf0,transparent:true,opacity:.6,depthWrite:false,blending:T.AdditiveBlending,fog:false});
 // Ein Stein: schwebt, dreht sich, pulsiert. stein.tick(zeit) einmal je Bild
 function bauen(){
  const g=new T.Group(),kern=new T.Mesh(form,stoff),staub=new T.Points(sg,staubStoff),schein=new T.Sprite(scheinStoff());g.name='Ewigstein';
  staub.frustumCulled=false;schein.scale.setScalar(2.5);schein.renderOrder=-1;g.add(schein,kern,staub);for(const o of [staub,schein,kern])o.userData.ohneSchatten82=true;
  g.tick=t=>{const puls=.5+.5*Math.sin(t*1.9);kern.position.y=Math.sin(t*1.15)*.07;kern.rotation.set(Math.sin(t*.7)*.07,t*.55,.16+Math.sin(t*.9)*.05);kern.scale.setScalar(1+.025*puls);schein.position.y=kern.position.y;schein.material.opacity=.40+.24*puls;schein.scale.setScalar(2.35+.3*puls);};return g;
 }

 // ---- Derselbe Stein im Fund-Fenster ----
 // Der Hauptrenderer zeichnet ihn unter die undurchsichtige Karte und kopiert das kleine Quadrat in eine Leinwand auf der Karte.
 // So braucht es keinen zweiten Renderer und keinen neuen Shader.
 const buehne=new T.Scene(),auge=new T.PerspectiveCamera(26,1,.1,20),stein=bauen();buehne.add(stein);auge.position.set(0,.10,3.9);auge.lookAt(0,.02,0);
 const altV=new T.Vector4(),altS=new T.Vector4(),altF=new T.Color(),gr=new T.Vector2();
 function malen(renderer,karte,ziel,zeit){
  const r=karte.getBoundingClientRect(),c=renderer.domElement,b=c.getBoundingClientRect(),pr=c.height/Math.max(1,b.height),S=Math.floor((r.height-10)*pr);if(S<24)return;
  const x=Math.round((r.left+5-b.left)*pr),oben=Math.round((r.top+5-b.top)*pr);if(x<0||oben<0||x+S>c.width||oben+S>c.height)return;
  if(ziel.width!==S)ziel.width=ziel.height=S;const punktAlt=punkt.value;uhr.value=zeit;punkt.value=S*.5;stein.tick(zeit);
  renderer.getViewport(altV);renderer.getScissor(altS);const test=renderer.getScissorTest(),auto=renderer.autoClear,A=renderer.getClearAlpha();renderer.getClearColor(altF);
  const q=renderer.getPixelRatio(),y=c.height-oben-S;renderer.setViewport(x/q,y/q,S/q,S/q);renderer.setScissor(x/q,y/q,S/q,S/q);renderer.setScissorTest(true);renderer.setClearColor(0x000000,1);renderer.autoClear=true;
  const schatten=renderer.shadowMap.autoUpdate;renderer.shadowMap.autoUpdate=false;
  try{renderer.render(buehne,auge);const k=ziel.getContext('2d');k.globalCompositeOperation='copy';k.drawImage(c,x,oben,S,S,0,0,S,S);}
  finally{renderer.shadowMap.autoUpdate=schatten;renderer.setViewport(altV);renderer.setScissor(altS);renderer.setScissorTest(test);renderer.setClearColor(altF,A);renderer.autoClear=auto;punkt.value=punktAlt;}
 }
 return {bauen,malen,uhr,punkt,buehne,groesse:renderer=>{renderer.getDrawingBufferSize(gr);punkt.value=gr.y*.5;}};
}
