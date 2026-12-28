// Aschengeister toter Tiere für den Wildhüter (ab V. 0.9.60): Wolf, Bär und Hirsch als Körper aus Asche und Glut.
// Sie sind keine Begleiter: jeder erscheint für einen Augenblick, schlägt zu und strömt in ihn hinein oder verweht.
// Ein Geist kostet zwei Zeichnungen und rund 9.000 Dreiecke, nur solange er zu sehen ist. Keine Lichter.
export const DATEI='assets/figuren/tiergeister.glb',ARTEN=['wolf','baer','hirsch'];
// asche dunkel/hell, glut, auge (linear) · hinten: ab hier (z vor/hinter der Mitte) löst sich der Leib in Rauch auf
const STIL={wolf:{asche:[[.045,.053,.068],[.48,.55,.67]],glut:[.55,.73,1.0],auge:[1.8,2.1,2.5],hinten:[-.20,-1.0],gross:1.46,rauch:'geist'},
 baer:{asche:[[.026,.018,.014],[.34,.24,.18]],glut:[1.25,.36,.07],auge:[3.2,1.25,.30],hinten:[-.35,-1.25],gross:1.32,rauch:'glut'},
 hirsch:{asche:[[.036,.031,.022],[.46,.41,.30]],glut:[1.0,.76,.34],auge:[2.6,2.1,1.0],hinten:[-.30,-1.20],gross:1.02,rauch:'gold'}};
const kl=(v,a,b)=>Math.max(a,Math.min(b,v)),zf=Math.random;
const RAUSCH=`float h31(vec3 p){p=fract(p*.3183+.1);p*=17.;return fract(p.x*p.y*p.z*(p.x+p.y+p.z));}
 float ns(vec3 x){vec3 i=floor(x),f=fract(x);f=f*f*(3.-2.*f);return mix(mix(mix(h31(i),h31(i+vec3(1,0,0)),f.x),mix(h31(i+vec3(0,1,0)),h31(i+vec3(1,1,0)),f.x),f.y),mix(mix(h31(i+vec3(0,0,1)),h31(i+vec3(1,0,1)),f.x),mix(h31(i+vec3(0,1,1)),h31(i+vec3(1,1,1)),f.x),f.y),f.z);}`;
const VS=`#include <common>
 #include <skinning_pars_vertex>
 uniform float zeit,huelle,da,sog,schnell;uniform vec2 hinten;uniform vec3 ziel;varying vec3 vR,vN,vW;varying float vH,vZ,vS;${RAUSCH}
 void main(){
  #include <beginnormal_vertex>
  #include <skinbase_vertex>
  #include <skinnormal_vertex>
  #include <begin_vertex>
  vR=position;vH=smoothstep(hinten.x,hinten.y,position.z);float n=ns(position*3.1+vec3(0.,-zeit*.9,zeit*1.6)),m=ns(position*7.3+vec3(zeit*1.1,-zeit*1.7,0.));vZ=n;
  // Der hintere Leib weht in Fahnen nach hinten und oben, die Hülle steht wie rauchendes Fell ab
  transformed+=objectNormal*(huelle*(.016+.075*n*n)+vH*(n-.35)*.20);
  #include <skinning_vertex>
  vec3 weh=vec3(m-.5,.35+n*.5,-1.1-1.3*n*schnell)*vH*vH*(.22+.30*schnell);transformed+=weh;
  vec4 w=modelMatrix*vec4(transformed,1.);
  float s=smoothstep(0.,1.,clamp(sog*1.9-ns(position*2.3)*.9,0.,1.));vS=s;vec3 q=ziel-w.xyz;w.xyz+=q*s+cross(normalize(q+1e-4),vec3(0.,1.,0.))*sin(s*3.14159)*(n-.5)*1.3+vec3(0.,sin(s*3.14159)*.45*n,0.);
  vW=w.xyz;vN=normalize(mat3(modelMatrix)*objectNormal);gl_Position=projectionMatrix*viewMatrix*w;}`;
const FS=`uniform float zeit,huelle,da,sog,blitz;uniform vec3 dunkel,hell,glut,augeF,augeO;uniform vec4 frei[6];varying vec3 vR,vN,vW;varying float vH,vZ,vS;${RAUSCH}
 // Wo der Leib vor dem Helden oder einem Gegner steht, wird er dünn wie Rauch: niemand wird verdeckt
 float offen(){float ab=length(vW-cameraPosition),m=0.;vec3 d=(vW-cameraPosition)/ab;for(int i=0;i<6;i++){if(frei[i].w<.01)continue;vec3 e=frei[i].xyz-cameraPosition;float t=dot(e,d);if(t<ab-.15)continue;vec3 q=e-d*t;q.y*=.62;m=max(m,1.-smoothstep(frei[i].w*.62,frei[i].w,length(q)));}return m;}
 void main(){vec3 b=normalize(cameraPosition-vW),n=normalize(vN);float durch=1.-.88*offen();if(!gl_FrontFacing)n=-n;float f=1.-abs(dot(b,n));
  float a=ns(vR*4.7+vec3(0.,-zeit*.55,zeit*.35)),c=ns(vR*11.5+vec3(zeit*.3,-zeit*1.2,0.)),d=ns(vR*27.),r=a*.55+c*.30+d*.15;
  // Verwehen: hinten immer, überall wenn er kommt, geht oder in ihn strömt
  float weg=vH*.62+(1.-da)*1.05+sog*.42+vS*.55,s=r-weg*.86;if(s<.0)discard;float saum=1.-smoothstep(.0,.085,s);
  if(huelle>.5){float st=ns(vec3(vR.x*15.,vR.y*15.-zeit*1.4,vR.z*4.+zeit*2.4)),al=pow(f,1.6)*smoothstep(.42,.80,st*.65+a*.45)*da*(1.-.7*vH)*.55*durch;gl_FragColor=vec4(mix(hell*.9,glut*.9,.35+.45*st)*al,al*.35);return;}
  float gl=smoothstep(.40,.72,ns(vR*2.1+vec3(0.,-zeit*.35,3.7))+.35*vH),ri=(smoothstep(.478,.50,a)*(1.-smoothstep(.50,.522,a))*1.5+smoothstep(.40,.50,a)*(1.-smoothstep(.50,.60,a))*.16)*gl,oben=.5+.5*n.y,rand=pow(f,3.4),korn=ns(vR*vec3(58.,58.,19.));
  vec3 k=mix(dunkel,hell,(.10+.62*oben*oben)*(.35+.80*c)*(.62+.76*korn)+.10*d);k+=glut*(ri*(.75+.9*c)*(.6+.8*vH)+rand*.55+saum*1.1*step(.02,weg)+blitz*(.35+rand));
  vec3 e=vec3(abs(vR.x),vR.y,vR.z)-augeO;float au=exp(-dot(e,e)*1500.)*1.6+exp(-dot(e,e)*190.)*.28;k+=augeF*au;
  float al=clamp(.90+rand*.1+au,0.,1.)*mix(1.,.62,vH)*smoothstep(0.,.35,da)*(1.-.75*vS)*durch;gl_FragColor=vec4(k*al,al);}`;
export async function geisterBauen(T,laden,{scene,V,klang=()=>{}}={}){
 const d=await laden(DATEI),alle=new T.Group();alle.name='Tiergeister';alle.userData.beweglich=true;scene.add(alle);const tiere={},w=new T.Vector3(),z=new T.Vector3();let uhr=0;const freiU={value:[...Array(6)].map(()=>new T.Vector4())};
 for(const art of ARTEN){const q=d.scene.getObjectByName(art),S=STIL[art],g=new T.Group();let netz=null;g.name='Geist '+art;g.add(q);q.position.set(0,0,0);q.traverse(o=>{if(o.isSkinnedMesh)netz=o;});
  const v3=a=>({value:new T.Vector3(...a)}),u={zeit:{value:0},da:{value:0},sog:{value:0},schnell:{value:0},blitz:{value:0},hinten:{value:new T.Vector2(...S.hinten)},ziel:{value:new T.Vector3()},dunkel:v3(S.asche[0]),hell:v3(S.asche[1]),glut:v3(S.glut),augeF:v3(S.auge),augeO:v3(q.userData.auge||[0,0,9]),frei:freiU};
  const stoff=h=>{const m=new T.ShaderMaterial({uniforms:{...u,huelle:{value:h}},vertexShader:VS,fragmentShader:FS,transparent:true,depthWrite:!h,side:h?T.FrontSide:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});m.name='Geist '+(h?'Hülle':'Leib');return m;};
  netz.material=stoff(0);const h=new T.SkinnedMesh(netz.geometry,stoff(1));h.position.copy(netz.position);h.quaternion.copy(netz.quaternion);h.scale.copy(netz.scale);h.bind(netz.skeleton,netz.bindMatrix);netz.parent.add(h);for(const [o,r] of [[netz,4],[h,5]]){o.frustumCulled=false;o.castShadow=o.receiveShadow=false;o.renderOrder=r;}
  const mixer=new T.AnimationMixer(g),clips={};for(const c of d.animations)if(c.name.startsWith(art))clips[c.name.slice(art.length+1)]=c;g.visible=false;alle.add(g);
  const auge=u.augeO.value.clone();tiere[art]={art,g,u,mixer,clips,auge,S,an:null,rauch:0,netz};}
 /** Einen Geist rufen. bahn(f,t,o) setzt o.ort, o.blick, o.neig; ereignisse [[t,fn]]; sog(o) liefert den Punkt, in den er am Ende strömt */
 function ruf(art,clip,{dauer=1,tempo=1,ab=0,gross=1,kommt=.16,geht=.30,bahn=null,sog=null,ereignisse=[],rund=false,schnell=.5,rauch=1,ort=null,blick=0}={}){
  const t=tiere[art];if(!t||!t.clips[clip])return null;t.mixer.stopAllAction();const a=t.mixer.clipAction(t.clips[clip]);a.reset();a.setLoop(rund?T.LoopRepeat:T.LoopOnce,Infinity);a.clampWhenFinished=true;a.timeScale=tempo;a.time=ab;a.play();
  const o={t:0,dauer,kommt,geht,bahn,sog,ereignisse:ereignisse.map(e=>({t:e[0],fn:e[1]})),ort:new T.Vector3(),blick,neig:0,gross:gross*t.S.gross,schnell,rauch,tier:t};if(ort)o.ort.copy(ort);t.an=o;t.u.sog.value=0;t.u.da.value=0;t.u.schnell.value=schnell;bewegen(t,0);t.mixer.update(0);t.g.visible=true;return o;}
 function bewegen(t,dt){const o=t.an;o.t+=dt;const f=kl(o.t/o.dauer,0,1);o.bahn?.(f,o.t,o);t.g.position.copy(o.ort);t.g.rotation.set(o.neig,o.blick,0,'YXZ');t.g.scale.setScalar(o.gross*(.72+.28*kl(o.t/Math.max(.01,o.kommt),0,1)));}
 function tick(dt){uhr+=dt;for(const art of ARTEN){const t=tiere[art],o=t.an;if(!o)continue;bewegen(t,dt);t.mixer.update(dt);const u=t.u;u.zeit.value=uhr;u.blitz.value*=Math.exp(-dt*6);
   const rest=o.dauer-o.t,aus=kl(rest/o.geht,0,1);if(o.sog){o.sog(u.ziel.value);u.sog.value=1-aus;u.da.value=kl(o.t/o.kommt,0,1)*kl(rest/(o.geht*.35),0,1);}else u.da.value=Math.min(kl(o.t/o.kommt,0,1),aus);
   for(const e of o.ereignisse)if(!e.weg&&o.t>=e.t){e.weg=true;e.fn(o);if(t.an!==o)break;}if(t.an!==o)continue;
   // Rauchfahne am Hinterleib, Funken aus dem Fell
   if((t.rauch-=dt*o.rauch)<=0&&V){t.rauch=.034;const s=Math.sin(o.blick),c=Math.cos(o.blick),b=o.gross*(.35+zf()*.6);w.set(o.ort.x-s*b+(zf()-.5)*.4,o.ort.y+o.gross*(.35+zf()*.55),o.ort.z-c*b+(zf()-.5)*.4);V.hauch(w.x,w.y,w.z,{vx:-s*1.1+(zf()-.5)*.5,vy:.3+zf()*.5,vz:-c*1.1+(zf()-.5)*.5,gross:.20+zf()*.16,leben:.7+zf()*.4,steigt:.35,staerke:.42});if(zf()<.75)V.hauch(w.x,w.y+.1,w.z,{vx:-s*1.6+(zf()-.5),vy:.5+zf(),vz:-c*1.6+(zf()-.5),gross:.022+zf()*.022,leben:.7,art:1,farbe:t.S.rauch,staerke:.95,steigt:.4});}
   if(rest<=0)ende(t);}}
 function ende(t){t.an=null;t.g.visible=false;t.mixer.stopAllAction();}
 const weg=art=>{const o=tiere[art]?.an;if(o&&o.dauer-o.t>.22){o.dauer=o.t+.22;o.geht=.22;}};
 return {ruf,tick,weg,tiere,alle,
  /** Wer sichtbar bleiben muss: liste aus [x,y Mitte,z,Umkreis], höchstens sechs */
  freihalten(liste){freiU.value.forEach((q,i)=>liste[i]?q.set(...liste[i]):q.set(0,0,0,0));},leer(){for(const a of ARTEN)if(tiere[a].an)ende(tiere[a]);},blitz(art,x=1){tiere[art].u.blitz.value=x;},laeuft:a=>a?!!tiere[a].an:ARTEN.some(q=>tiere[q].an),
  probe(an,ort){for(const a of ARTEN){const t=tiere[a];t.g.visible=an;if(an){t.g.position.copy(ort);t.g.position.y-=25;t.u.da.value=1;t.u.sog.value=0;}else t.an=null;}}};
}
