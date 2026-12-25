// Schritte durch Pfützen: kleine Ringe und ein paar Spritzer an den Füßen, die schnell verblassen.
//
// Ein Vorrat von 60 kleinen Flächen (Ringe und Tropfen) in einem einzigen Zeichenaufruf. Bewegung und Verblassen
// rechnet die Grafikkarte, je Schritt werden nur wenige Zahlen geschrieben. Ohne Schritte im Nassen wird nichts gezeichnet.
const PLAETZE=60,RING=.62,TROPFEN=.34,SCHRITT=.60;

export function pfuetzen(T,Q){
 // Q: scene, nass(x,z) → null oder Höhe des Wassers über dem Fuß, wenig()
 const zeit={value:0},g=new T.InstancedBufferGeometry();
 g.setAttribute('position',new T.Float32BufferAttribute([-1,-1,0,1,-1,0,-1,1,0,1,1,0],3));g.setIndex([0,1,2,2,1,3]);
 const ort=new T.InstancedBufferAttribute(new Float32Array(PLAETZE*4),4),flug=new T.InstancedBufferAttribute(new Float32Array(PLAETZE*4),4);for(const a of [ort,flug])a.setUsage(T.DynamicDrawUsage);
 for(let i=0;i<PLAETZE;i++)ort.setW(i,-99);g.setAttribute('ort',ort);g.setAttribute('flug',flug);g.instanceCount=PLAETZE;
 // ort: Platz und Startzeit · flug: Ring = (Größe, Kraft, 0, 0), Tropfen = (Geschwindigkeit x y z, Größe > 0)
 const m=new T.ShaderMaterial({uniforms:{...T.UniformsUtils.clone(T.UniformsLib.fog),zeit},fog:true,transparent:true,depthWrite:false,side:T.DoubleSide,forceSinglePass:true,polygonOffset:true,polygonOffsetFactor:-2,vertexShader:`attribute vec4 ort,flug;uniform float zeit;varying vec2 q;varying float t,art,kraft;
  #include <common>
  #include <fog_pars_vertex>
  void main(){
   art=step(.0001,flug.w);float alter=zeit-ort.w;t=alter/mix(${RING},${TROPFEN},art);q=position.xy;kraft=flug.y;vec3 w=ort.xyz;vec4 mvPosition;
   if(art<.5){float r=flug.x*(.22+.78*sqrt(clamp(t,0.,1.)));w.xz+=position.xy*r;mvPosition=viewMatrix*vec4(w,1.);}
   else{w+=flug.xyz*alter-vec3(0.,4.9,0.)*alter*alter;mvPosition=viewMatrix*vec4(w,1.);vec2 v=(viewMatrix*vec4(flug.x,flug.y-9.8*alter,flug.z,0.)).xy,l=normalize(v+vec2(1e-4));mvPosition.xy+=(l*position.y*1.9+vec2(-l.y,l.x)*position.x)*flug.w;}
   gl_Position=t<0.||t>1.?vec4(2.,2.,2.,1.):projectionMatrix*mvPosition;
   #include <fog_vertex>
  }`,fragmentShader:`varying vec2 q;varying float t,art,kraft;
  #include <common>
  #include <fog_pars_fragment>
  void main(){float r=length(q),a;vec3 c=vec3(.20,.212,.225);
   if(art<.5){float weg=(1.-t)*(1.-t),b=mix(.13,.07,t),hell=1.-smoothstep(0.,b,abs(r-.86)),innen=1.-smoothstep(0.,b,abs(r-.52));float dunkel=1.-smoothstep(0.,b*1.3,abs(r-.70));a=max(max(hell,innen*.5),dunkel*.35)*weg*.62*kraft;c*=max(hell,innen*.5)/max(max(hell,innen*.5)+dunkel*.35,.001);}
   else a=(1.-smoothstep(.35,1.,r))*(1.-t*t)*.75;
   if(a<.01)discard;gl_FragColor=vec4(c,a);
   #include <colorspace_fragment>
   #include <fog_fragment>
  }`});m.name='Pfützenringe';
 const netz=new T.Mesh(g,m);netz.name='Pfützenringe';netz.frustumCulled=false;netz.renderOrder=3;netz.visible=false;netz.userData.ohneSchatten82=true;Q.scene.add(netz);
 let i=0,ende=-1;const stand=new WeakMap();
 function setze(x,y,z,a,b,c,d,dauer){ort.setXYZW(i,x,y,z,zeit.value);flug.setXYZW(i,a,b,c,d);i=(i+1)%PLAETZE;ende=Math.max(ende,zeit.value+dauer);ort.needsUpdate=flug.needsUpdate=true;}
 function schritt(x,y,z,vx,vz,tempo){
  setze(x,y,z,.24+.10*tempo,.75+.25*tempo,0,0,RING);
  const n=(Q.wenig?.()?1:2)+(tempo>.6?2:0);for(let k=0;k<n;k++){const a=Math.random()*6.283,s=.28+.45*Math.random();setze(x+Math.cos(a)*.05,y+.01,z+Math.sin(a)*.05,Math.cos(a)*s+vx*.16,.75+.75*Math.random()*(.5+.5*tempo),Math.sin(a)*s+vz*.16,.012+.010*Math.random(),TROPFEN);}
 }
 // figuren: Gruppen mit position, die erste ist der Held
 function tick(dt,held,figuren){
  zeit.value+=dt;if(zeit.value>3000){zeit.value=0;ende=-1;for(let k=0;k<PLAETZE;k++)ort.setW(k,-99);ort.needsUpdate=true;}
  let n=0;for(const f of figuren){const p=f.position;if(!f.visible||Math.abs(p.x-held.x)>8||Math.abs(p.z-held.z)>9)continue;if(n++>4)break;
   let s=stand.get(f);if(!s){stand.set(f,{x:p.x,z:p.z,weg:0,seite:1});continue;}
   const dx=p.x-s.x,dz=p.z-s.z,l=Math.hypot(dx,dz);s.x=p.x;s.z=p.z;if(l>1.2||l<1e-5){if(l>1.2)s.weg=0;continue;}
   s.weg+=l;if(s.weg<SCHRITT)continue;s.weg%=SCHRITT;s.seite=-s.seite;const rx=dx/l,rz=dz/l,x=p.x-rz*.13*s.seite+rx*.10,z=p.z+rx*.13*s.seite+rz*.10,h=Q.nass(x,z);if(h===null)continue;
   const v=l/Math.max(dt,.004);schritt(x,p.y+h,z,rx*Math.min(v,4),rz*Math.min(v,4),Math.min(1,v/4.2));}
  netz.visible=zeit.value<ende;
 }
 return {tick,schritt,probe(an){netz.visible=an;},netz};
}
