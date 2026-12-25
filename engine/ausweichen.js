// Ausweichen ab V. 0.9.34: Sarens Blutschritt und die Bodenrolle der anderen Formen.
// Hier steht nur das Bild. Weite (9 m/s über 0,27 s), Unverwundbarkeit (0,32 s) und Ausdauer stehen in dodge() in index.html.
// Kein neues Licht, alles wird beim Laden einmal gebaut. ?ausweichen=alt zeigt die frühere Drehung.

// ---- Zeiten in Sekunden ----
export const SCHRITT={weg:.075,zurueck:.215,ganz:.37,ende:.80};     // zerfließen bis, zusammensetzen ab, wieder ganz, letzte Fäden fort
export const ROLLE={dauer:.50,
 // Anteil der Dauer -> Sekunde im Clip „Roll“ (Quaternius, CC0). Der Hechtsprung am Anfang (0 bis 0,34) fehlt mit Absicht.
 kurve:[[0,.43],[.16,.50],[.34,.60],[.50,.72],[.64,.82],[.80,.94],[1,1.10]],staub:[.09,.34]};
const linie=(k,x)=>{for(let i=1;i<k.length;i++)if(x<=k[i][0]){const [a,b]=k[i-1],[c,d]=k[i];return b+(d-b)*(x-a)/(c-a);}return k.at(-1)[1];};
export const clipZeit=f=>linie(ROLLE.kurve,Math.min(1,Math.max(0,f)));
// 0 = Figur ganz, 1 = ganz zu Blut geworden
export const fluss=t=>{const s=x=>{x=Math.min(1,Math.max(0,x));return x*x*(3-2*x);};return t<SCHRITT.zurueck?s(t/SCHRITT.weg):1-s((t-SCHRITT.zurueck)/(SCHRITT.ganz-SCHRITT.zurueck));};

// Wie weit schwebt die Figur an jeder Stelle des Clips über dem Boden? Gemessen an den Knochen samt Körperdicke,
// damit immer ein Körperteil aufliegt. Der Mantel zählt nicht, er darf am Boden schleifen.
const DICKE=[[/toe/i,.03],[/foot|an(k|kl)e_/i,.08],[/knee|calf/i,.08],[/hips|pelvis/i,.15],[/spine|chest/i,.16],[/neck|head/i,.13],[/shoulder|clavicle|arm_/i,.10],[/elbow/i,.06]];
export function vermessen(T,k){
 const clip=k.clips.find(c=>c.name==='Roll'),ruhe=k.clips.find(c=>/Idle/.test(c.name));if(!clip||!ruhe)return null;
 const teile=[];k.model.traverse(o=>{if(!o.isBone)return;const d=DICKE.find(([r])=>r.test(o.name));if(d)teile.push([o,d[1]]);});if(teile.length<8)return null;
 const v=new T.Vector3(),N=14,von=ROLLE.kurve[0][1],bis=ROLLE.kurve.at(-1)[1],hoch=[];k.mixer.stopAllAction();
 const tief=()=>{k.mixer.update(0);k.wrap.updateWorldMatrix(true,true);let y=9;for(const [o,d] of teile){o.getWorldPosition(v);k.wrap.worldToLocal(v);y=Math.min(y,v.y*k.wrap.scale.y-d);}return y;};
 k.mixer.clipAction(ruhe).reset().setEffectiveWeight(1).play();const stand=tief();k.mixer.stopAllAction();
 const a=k.mixer.clipAction(clip);a.reset().setEffectiveWeight(1).play();for(let i=0;i<=N;i++){a.time=von+(bis-von)*i/N;hoch.push(tief()-stand);}
 k.mixer.stopAllAction();
 return zeit=>{const x=Math.min(N,Math.max(0,(zeit-von)/(bis-von)*N)),i=Math.min(N-1,Math.floor(x));return hoch[i]+(hoch[i+1]-hoch[i])*(x-i);};
}

// Bodenhaftung für alle übrigen Bewegungen ab V. 0.9.41. Die Clips kennen nur Drehungen, die Hüfte bleibt immer auf Standhöhe:
// Saren lief dadurch 13 bis 26 cm über dem Weg und lag im Tod fast einen Meter hoch in der Luft, der Gebrochene sank beim Hieb 11 cm ein.
// Gibt je Clip und Zeit an, wie weit die Figur abgesenkt werden muss (negativ: angehoben).
const GLIED=[[/toe|ball(?!_leaf)/i,.03],[/foot|an(k|kl)e/i,.07],[/calf|knee/i,.06],[/thigh/i,.09],[/pelvis|hips|spine/i,.13],[/head/i,.11],[/hand|wrist/i,.04],[/lowerarm|elbow/i,.05],[/upperarm|shoulder/i,.07]];
const gemessen=new Map();
export function boden(T,k,saren){
 const key=saren?'saren':(k.kind79||'ranger')+k.clips.length;if(gemessen.has(key))return gemessen.get(key);
 const ruhe=k.clips.find(c=>c.name==='Idle_Loop'),teile=[];k.model.traverse(o=>{if(!o.isBone)return;const d=GLIED.find(([r])=>r.test(o.name));if(d)teile.push([o,d[1]]);});if(!ruhe||teile.length<8)return null;
 const v=new T.Vector3(),N=18,kurven={};k.mixer.stopAllAction();
 const tief=()=>{k.mixer.update(0);k.wrap.updateWorldMatrix(true,true);let y=9;for(const [o,d] of teile){o.getWorldPosition(v);k.wrap.worldToLocal(v);y=Math.min(y,v.y*k.wrap.scale.y-d);}return y;};
 const messen=(c,n)=>{const a=k.mixer.clipAction(c),r=[];a.reset().setEffectiveWeight(1).play();for(let i=0;i<=n;i++){a.time=c.duration*Math.min(.999,i/n);r.push(tief());}a.stop();return r;};
 const stand=messen(ruhe,1)[0];
 for(const c of k.clips){if(!(saren?/^(Walk_Loop|Jog_Fwd_Loop|Death01|Hit_Chest)$/:/^(Hit_Chest|Consume|Death01|Sword_Regular_A|Sword_Regular_B|Sword_Attack)$/).test(c.name))continue;
  kurven[c.name]=messen(c,N).map((y,i)=>{y-=stand;if(!saren)return Math.min(0,y);
   // Beim Laufen darf die Figur zwischen zwei Schritten kurz fliegen, die Hüfte wippt dabei weich.
   return c.name==='Jog_Fwd_Loop'?Math.min(y,.17+.045*Math.cos(i/N*4*Math.PI)):y;});}
 k.mixer.stopAllAction();
 const wert=a=>{if(!a?.isScheduled())return 0;const c=a.getClip(),w=kurven[c.name];if(!w)return 0;const x=Math.min(N,Math.max(0,a.time/c.duration*N)),i=Math.min(N-1,Math.floor(x));return (w[i]+(w[i+1]-w[i])*(x-i))*Math.min(1,a.getEffectiveWeight());};
 gemessen.set(key,wert);return wert;
}

const RAUSCH=`float hz(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float rs(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(hz(i),hz(i+vec2(1.,0.)),f.x),mix(hz(i+vec2(0.,1.)),hz(i+vec2(1.,1.)),f.x),f.y);}
float fb(vec2 p){return rs(p)*.55+rs(p*2.13+7.1)*.30+rs(p*4.31-3.7)*.15;}`;

export function ausweichen(T,{scene,renderer,camera}){
 const g=new T.Group();g.name='Ausweichen';g.userData.beweglich=true;g.visible=false;scene.add(g);
 const zufall=(()=>{let s=4711;return()=>(s=(s*16807)%2147483647)/2147483647;})();
 const u={alter:{value:9},start:{value:new T.Vector3()},kopf:{value:new T.Vector3()},pixel:{value:600}};
 const stoff=(name,uniforms,vs,fs)=>{const m=new T.ShaderMaterial({uniforms,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});m.name=name;return m;};

 // ---- Schleier und Fäden: ein Netz aus Bahnen, die vom Start zum Kopf laufen ----
 const SCHLEIER=7,FAEDEN=20,GLIEDER=20,schleier=(()=>{
  const p=[],q=[],ix=[];for(let b=0;b<SCHLEIER+FAEDEN;b++){const o=p.length/3,art=b<SCHLEIER?0:1,saat=zufall();for(let i=0;i<=GLIEDER;i++)for(const v of [-1,1]){p.push(i/GLIEDER,v,0);q.push(saat,art,art?(b-SCHLEIER+.5)/FAEDEN:(b+.5)/SCHLEIER);}for(let i=0;i<GLIEDER;i++){const a=o+i*2;ix.push(a,a+1,a+2,a+1,a+3,a+2);}}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('bahn',new T.Float32BufferAttribute(q,3));geo.setIndex(ix);
  const m=stoff('Blutschritt Schleier',u,`attribute vec3 bahn;uniform float alter;uniform vec3 start,kopf;varying vec2 q;varying float vArt,vSaat,vWeit;
   void main(){float s=bahn.x,art=bahn.y,lage=bahn.z,u=position.x;vec3 weg=kopf-start;float L=max(length(weg),.02);vec3 d=weg/L;
    // Das Ende der Spur holt den Kopf ein, jede Bahn etwas anders
    float ende=smoothstep(.13+.10*s,.56+.20*s,alter),t=mix(ende*(.72+.2*s)-.10*s*(1.-ende),1.-(1.-smoothstep(.20,.40,alter))*.14*fract(s*61.3)*min(1.,L),u),bauch=sin(3.1416*clamp(u,0.,1.));
    vec3 m=mix(start,kopf,t),quer=normalize(vec3(-d.z,0.,d.x)+vec3(.0001));
    float hoch=art<.5?.30+1.05*lage:.12+1.45*lage,seit=(fract(s*37.7)-.5)*(art<.5?.42:.80)*(.35+.65*bauch);
    float welle=sin(u*7.+s*31.-alter*15.)*(art<.5?.07:.10)*(1.-.4*u),auf=sin(u*5.+s*17.-alter*11.)*(art<.5?.06:.09);
    m+=quer*(seit+welle);m.y+=hoch+auf-(1.-u)*alter*alter*(1.1+1.3*s);m.y=max(m.y,min(start.y,kopf.y)+.03);
    vec3 blick=normalize(cameraPosition-m),q3=normalize(cross(d+vec3(0.,.001,0.),blick));
    float br=art<.5?(.05+.24*pow(max(bauch,0.),.8))*(.7+.6*fract(s*23.)):(.006+.010*fract(s*91.))*(.35+.65*bauch);
    m+=q3*position.y*br;q=vec2(u,position.y);vArt=art;vSaat=s;vWeit=L;gl_Position=projectionMatrix*viewMatrix*vec4(m,1.);}`,
   `uniform float alter;varying vec2 q;varying float vArt,vSaat,vWeit;${RAUSCH}
   void main(){float an=smoothstep(0.,.05,alter),aus=1.-smoothstep(.34+.14*vSaat,.62+.18*vSaat,alter),al;vec3 f;
    if(vArt<.5){float n=fb(vec2(q.x*vWeit*1.5-alter*4.5+vSaat*19.,q.y*1.5+vSaat*7.)),fein=fb(vec2(q.x*vWeit*3.4-alter*7.+vSaat*5.,q.y*5.5));
     float rand=1.-q.y*q.y;al=rand*rand*smoothstep(.38,.80,n*.72+fein*.40+.10*rand)*smoothstep(0.,.45,q.x)*(1.-smoothstep(.90,1.,q.x)*.8)*.72;
     f=mix(vec3(.040,.002,.005),vec3(.20,.009,.014),smoothstep(.42,.80,fein))+vec3(.13,.010,.012)*smoothstep(.72,.90,fein)*rand;}
    else{al=(1.-q.y*q.y)*smoothstep(0.,.25,q.x)*(1.-smoothstep(.93,1.,q.x))*.85;f=mix(vec3(.14,.004,.008),vec3(.36,.016,.020),fract(vSaat*53.));}
    al*=an*aus;if(al<.004)discard;gl_FragColor=vec4(f*al,al);}`);
  const o=new T.Mesh(geo,m);o.name='Blutschleier';o.frustumCulled=false;o.renderOrder=7;return o;})();

 // ---- Weiche Tropfennebel: lösen sich aus der Gestalt, ziehen mit und sammeln sich wieder ----
 const NEBEL=84,nebel=(()=>{const p=[],w=[];for(let i=0;i<NEBEL;i++){p.push(zufall(),zufall(),zufall());w.push(zufall(),i/NEBEL<.62?0:1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('sorte',new T.Float32BufferAttribute(w,2));
  const m=stoff('Blutschritt Nebel',u,`attribute vec2 sorte;uniform float alter,pixel;uniform vec3 start,kopf;varying float vA,vS;
   void main(){float s=sorte.x,tropf=sorte.y;vec3 z=position;float w=z.x*6.2832,r=sqrt(z.y);vec3 d=kopf-start;
    vec3 leib=vec3(sin(w)*.24*r,.12+1.60*z.z,cos(w)*.20*r);
    // erst Gestalt, dann mitgezogen, dann wieder Gestalt
    float zieh=smoothstep(.10*s,.10+.14*s,alter),bleibt=tropf>.5?.25+.6*z.y:1.;
    vec3 m=start+d*zieh*bleibt+leib*vec3(1.+.6*sin(3.1416*zieh),1.,1.+.6*sin(3.1416*zieh))*(tropf>.5?vec3(1.3,.75,1.3):vec3(1.));
    m.y+=(tropf>.5?-2.6*alter*alter*(.4+s):.05*sin(alter*12.+w));m.y=max(m.y,mix(start.y,kopf.y,zieh)+.03);
    float ein=smoothstep(0.,.05,alter),aus=1.-smoothstep(tropf>.5?.30:.26+.08*s,tropf>.5?.62:.44+.10*s,alter);vA=ein*aus*(tropf>.5?.62:.34);vS=s;
    vec4 mv=viewMatrix*vec4(m,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(tropf>.5?.030+.035*s:.24+.26*s)*pixel/-mv.z;}`,
   `varying float vA,vS;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;float al=(1.-r)*(1.-r)*vA;gl_FragColor=vec4(mix(vec3(.055,.002,.005),vec3(.19,.008,.012),vS)*al,al);}`);
  const o=new T.Points(geo,m);o.name='Blutnebel';o.frustumCulled=false;o.renderOrder=6;return o;})();

 // ---- Staub der Bodenrolle: zwei Stöße, Schulter und Füße ----
 const us={alter:{value:new T.Vector2(9,9)},ortA:{value:new T.Vector3()},ortB:{value:new T.Vector3()},richtung:{value:new T.Vector3(1,0,0)},pixel:u.pixel,hell:{value:1}},STAUB=52,staub=(()=>{
  const p=[],w=[];for(let i=0;i<STAUB;i++){p.push(zufall(),zufall(),zufall());w.push(zufall(),i<STAUB*.6?0:1);}
  const geo=new T.BufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute(p,3));geo.setAttribute('sorte',new T.Float32BufferAttribute(w,2));
  const m=stoff('Bodenrolle Staub',us,`attribute vec2 sorte;uniform vec2 alter;uniform vec3 ortA,ortB,richtung;uniform float pixel;varying float vA,vS;
   void main(){float zwei=sorte.y,a=zwei>.5?alter.y:alter.x,s=sorte.x,l=.55+.45*s,t=clamp(a/l,0.,1.),w=position.x*6.2832,weit=(.16+.62*sqrt(position.y))*(1.-pow(1.-t,2.4));
    vec3 m=(zwei>.5?ortB:ortA)+vec3(sin(w)*weit,.05+(.10+.34*position.z)*t,cos(w)*weit*.8)-richtung*(.10+.38*position.z)*t;
    vA=a<0.?0.:smoothstep(0.,.08,t)*(1.-t)*(1.-t)*.50;vS=s;vec4 mv=viewMatrix*vec4(m,1.);gl_Position=projectionMatrix*mv;gl_PointSize=(.16+.38*t+.14*s)*pixel/-mv.z;}`,
   `uniform float hell;varying float vA,vS;void main(){vec2 c=gl_PointCoord*2.-1.;float r=dot(c,c);if(r>1.)discard;float al=(1.-r)*(1.-r)*vA;gl_FragColor=vec4(mix(vec3(.37,.355,.335),vec3(.50,.48,.45),vS)*hell*al,al);}`);
  const o=new T.Points(geo,m);o.name='Rollstaub';o.frustumCulled=false;o.renderOrder=6;return o;})();
 g.add(schleier,nebel,staub);schleier.visible=nebel.visible=staub.visible=false;

 const bild=new T.Vector2();let art=null,uhr=9,held=null,wurf=0,schatten=null;
 const masse=()=>{renderer.getDrawingBufferSize(bild);u.pixel.value=bild.y/(2*Math.tan(camera.fov*Math.PI/360));};
 const schattenZurueck=()=>{if(schatten){for(const o of schatten)o.castShadow=true;schatten=null;}};
 function start(blut,figur,saren,richtung){
  ende();art=blut?'blut':'rolle';uhr=0;held=saren;wurf=0;masse();g.visible=true;
  if(blut){u.alter.value=0;u.start.value.copy(figur.position);u.kopf.value.copy(figur.position);schleier.visible=nebel.visible=true;held?.fliessen(0,richtung,figur.position.y);}
  else{us.alter.value.set(-1,-1);us.richtung.value.copy(richtung);}
 }
 function ende(){schattenZurueck();held?.fliessen(0);held=null;art=null;uhr=9;g.visible=schleier.visible=nebel.visible=staub.visible=false;}
 // figur: Gruppe des Helden · laeuft: Der Schritt bewegt ihn noch
 function tick(dt,figur,laeuft){
  if(!art)return;uhr+=dt;
  if(art==='blut'){
   u.alter.value=uhr;if(laeuft||uhr<SCHRITT.ganz)u.kopf.value.copy(figur.position);
   if(held){const f=fluss(uhr);
    if(f>.5&&!schatten){schatten=[];figur.traverse(o=>{if(o.isMesh&&o.castShadow){o.castShadow=false;schatten.push(o);}});}else if(f<.5&&uhr>.2)schattenZurueck();}
   if(uhr>=SCHRITT.ende)ende();
  }else{
   const a=us.alter.value;for(const [i,z] of ROLLE.staub.entries())if(wurf===i&&uhr>=z){wurf++;staub.visible=true;(i?us.ortB:us.ortA).value.copy(figur.position);a.setComponent(i,0);}
   if(wurf>0)a.x+=dt;if(wurf>1)a.y+=dt;if(uhr>1.5)ende();
  }
 }
 // Nach der Bewegung der Figur, damit sich Bänder und Fäden nicht wieder einschalten
 const nach=()=>{if(art==='blut')held?.fliessen(fluss(uhr));};
 // Im Ladebildschirm einmal alles zeigen, damit beim ersten Ausweichen kein Shader mehr entsteht
 function probe(an,ort){if(art)return;g.visible=an;schleier.visible=nebel.visible=staub.visible=an;if(an){masse();u.alter.value=.2;u.start.value.copy(ort);u.kopf.value.copy(ort).x+=2;us.alter.value.set(.2,.2);us.ortA.value.copy(ort);us.ortB.value.copy(ort);}else ende();}
 return {start,tick,nach,ende,probe,get verhuellt(){return art==='blut'&&fluss(uhr)>.15;},get art(){return art;},get uhr(){return uhr;},rollt:()=>art==='rolle'&&uhr<ROLLE.dauer,g};
}
