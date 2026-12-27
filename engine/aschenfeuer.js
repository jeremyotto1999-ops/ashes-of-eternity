// Aschenfeuer: erst ein dunkler Aschehaufen mit schwacher Glut, nach dem Entfachen eine blaue Flamme.
//
// Zwei Sätze (Haufen, Flamme, Funken, Rauch, Schein am Boden) wandern zu den zwei nächsten Feuern. Es kostet also
// gleich viel, egal wie viele Feuer es gibt. Kein Licht kommt in die Szene: je Feuer ein Eintrag in logicalLights.
// Blau leuchtet in der ganzen Welt nur ein entfachtes Aschenfeuer. Vergleich mit dem alten Stand: ?feuer=alt
//
// Flamme und Glutsaum kommen aus zwei Bilderbögen (assets/feuer), leuchtend eingeblendet: acht Karten in verschiedener
// Tiefe, Phase und Geschwindigkeit, damit weder eine flache Karte noch die Schleife zu sehen ist. Fehlen die Dateien,
// brennt die gerechnete Flamme weiter (auch mit ?flamme=gerechnet).
//
// Reihenfolge nie ändern, nur anhängen: Der Platz in der Liste steht in den Spielständen (discovered694, checkpointIndex).
export const FEUER=[
 [-166,3.2,'Vergessener Friedhof'],
 [-15.4,3.4,'Garrans Vorhof'],
 [20,2.4,'Pilgerweg'],
 [76.4,2.9,'Aquädukt'],
 [146,2.5,'Pilgersiedlung'],          // Jorins Aufgabe nennt den Brunnen „nördlich vom Feuer im Dorf": bleibt hier
 [176,2.6,'Abteivorhof'],
 [229.6,3.2,'Verbotene Gewölbe'],
 [290,2.5,'Heiligtum'],
 [-101,3.2,'Gräberfeld'],
 [-61.4,12.6,'Hinter der Krypta'],    // abseits
 [44.6,-33.4,'Alte Terrasse'],        // abseits
 [285.6,-33.6,'Oberer Umgang'],       // abseits
 [403.6,-1.2,'Roter Wald, Waldrand'], // Gebiet 3 (Entwurf)
 [468,-1.7,'Lichtung der Namen'],
 [590.2,-1.8,'Vor dem Nest'],
 [523.2,-1.9,'Wo der Weg sich findet'],
 [557,-2,'Ende des Jagdpfads'],
 [705,-1.8,'Aschenrand'],
 [826,-2.2,'Zerbrochenes Heerlager'],
 [842,-30,'Feldlazarett'],
 [880,-2,'Vor dem Gelübde'],
 [934,-1.5,'Weg zum Archiv'],
];
const BLAU=[.16,.42,1.],HELL=[.62,.82,1.],WEIT=30,DAUER=2.9;

const RAUSCH=`float h21(vec2 p){p=fract(p*vec2(123.34,345.45));p+=dot(p,p+34.345);return fract(p.x*p.y);}
float rausch(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(h21(i),h21(i+vec2(1,0)),f.x),mix(h21(i+vec2(0,1)),h21(i+vec2(1,1)),f.x),f.y);}`;

// Karten: x, z (Meter), Breite, Höhe, Art (0 Flamme, 1 Glutsaum), Bilder je Sekunde, Startbild, gespiegelt
const KARTEN=[[-.42,-.34,1.05,1.30,0,15.5,29,1],[.40,-.26,.98,1.42,0,19,13,0],[-.10,-.52,1.30,.62,1,15,41,1],[0,.02,1.50,2.12,0,17,0,0],
 [-.62,.10,1.00,.58,1,17,8,0],[.62,.14,1.02,.55,1,14,52,1],[.20,.30,.92,1.02,0,21,37,1],[.02,.50,1.42,.60,1,16,23,0]];

function haufen(T){
 let s=8123;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296),nah=(a,b)=>a+(b-a)*r();
 const pos=[],nor=[],col=[],glut=[],M=new T.Matrix4(),V=new T.Vector3(),E=new T.Euler(),Q=new T.Quaternion();
 function dazu(g,farbe,heiss,{x=0,y=0,z=0,rx=0,ry=0,rz=0,sx=1,sy=1,sz=1}={}){
  g=g.index?g.toNonIndexed():g;g.applyMatrix4(M.compose(V.set(x,y,z).clone(),Q.setFromEuler(E.set(rx,ry,rz)),new T.Vector3(sx,sy,sz)));g.computeVertexNormals();
  const p=g.attributes.position,n=g.attributes.normal;for(let i=0;i<p.count;i++){const a=p.getX(i),b=p.getY(i),c=p.getZ(i);pos.push(a,b,c);nor.push(n.getX(i),n.getY(i),n.getZ(i));col.push(...farbe(a,b,c));glut.push(heiss(a,b,c));}
 }
 const w=(x,z)=>Math.sin(x*7.1+z*3.3)*Math.sin(z*8.7-x*2.1),kalt=()=>0;
 // Aschehaufen: weich, in der Mitte höher, mit Rinnen
 {const ringe=9,seiten=26,punkt=(i,k)=>{const R=1.22*i/ringe,a=k/seiten*6.2832,u=R*(1+.09*Math.sin(a*3+1)+.05*Math.sin(a*7)),x=Math.cos(a)*u,z=Math.sin(a)*u,h=.27*Math.pow(Math.max(0,Math.cos(Math.min(1,i/ringe)*1.5708)),1.25);return [x,h+(i&&i<ringe?w(x,z)*.03:0)+(i===ringe?-.06:0),z];},p=[];
  for(let i=0;i<ringe;i++)for(let k=0;k<seiten;k++){const a=punkt(i,k),b=punkt(i,k+1),c=punkt(i+1,k),d=punkt(i+1,k+1);p.push(...a,...d,...c);if(i)p.push(...a,...b,...d);}
  const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));
  dazu(g,(x,y,z)=>{const d=Math.hypot(x,z),v=.5+.5*w(x*1.7,z*1.7),k=Math.min(1,d/.95),t=.03+.062*k*(.5+.5*v);return [t*1.02,t,t*.98];},(x,y,z)=>Math.max(0,1-Math.hypot(x,z)/.74)*(.55+.45*w(x*2.3+1,z*2.1)));}
 // Steinkranz, an zwei Stellen offen
 for(let i=0;i<13;i++){if(i===4||i===9)continue;const a=i/13*6.2832+nah(-.1,.1),R=nah(1.02,1.2),g=new T.IcosahedronGeometry(1,1),p=g.attributes.position,k=r()*9;for(let j=0;j<p.count;j++){const f=1+.17*Math.sin(p.getX(j)*3.1+k)+.13*Math.sin(p.getY(j)*4.3+k*2)+.1*Math.sin(p.getZ(j)*3.7+k);p.setXYZ(j,p.getX(j)*f,p.getY(j)*f,p.getZ(j)*f);}
  const t=nah(.075,.14);dazu(g,(x,y,z)=>{const innen=Math.max(0,1.12-Math.hypot(x,z)),q=t*(1-Math.min(.75,innen*2.4))*(.8+.2*w(x*3,y*5+z*3));return [q,q*1.01,q*1.03];},kalt,{x:Math.cos(a)*R,y:nah(.04,.1),z:Math.sin(a)*R,rx:r()*3,ry:r()*6,rz:r()*3,sx:nah(.16,.27),sy:nah(.12,.19),sz:nah(.15,.23)});}
 // Verkohlte Balken, in sich zusammengefallen
 for(let i=0;i<6;i++){const a=i*1.13+nah(-.2,.2),l=nah(.62,.98),g=new T.CylinderGeometry(nah(.03,.05),nah(.055,.08),l,6,3),p=g.attributes.position;for(let j=0;j<p.count;j++)p.setX(j,p.getX(j)+.03*Math.sin(p.getY(j)*6+i));
  dazu(g,(x,y,z)=>{const q=.028+.03*Math.max(0,w(x*4,z*4+y*6));return [q*1.08,q,q*.94];},(x,y,z)=>Math.max(0,.8-Math.hypot(x,z)*1.7)*(.4+.6*Math.max(0,w(x*5,y*9+z*4))),{x:Math.cos(a)*.26,y:.27+.05*(i%2),z:Math.sin(a)*.26,ry:-a,rz:1.05+nah(-.14,.2)});}
 // Drei Eisenstäbe mit Namensmarken: daran erkennt man den Ort, bevor er brennt
 for(const [x,z,h,rx,rz] of [[-.86,-.84,1.18,.09,.13],[.1,-1.2,1.42,.13,-.05],[.95,-.68,.94,.05,-.2]]){
  dazu(new T.CylinderGeometry(.018,.026,h,5),()=>[.07,.062,.058],kalt,{x,y:h/2-.04,z,rx,rz});const ox=x-Math.sin(rz)*h*.46,oz=z+Math.sin(rx)*h*.46;
  dazu(new T.TorusGeometry(.055,.011,4,8),()=>[.09,.075,.066],kalt,{x:ox,y:h-.09,z:oz+.02,ry:r()*2});
  for(let j=0;j<2;j++)dazu(new T.BoxGeometry(.085,.15,.012),(a,b)=>{const q=.1+.03*Math.sin(b*60);return [q*1.15,q*.95,q*.84];},kalt,{x:ox+nah(-.05,.05),y:h-.24-j*.12,z:oz+.045+j*.018,ry:nah(-.6,.6),rz:nah(-.2,.2)});}
 const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(pos,3));g.setAttribute('normal',new T.Float32BufferAttribute(nor,3));g.setAttribute('color',new T.Float32BufferAttribute(col,3));g.setAttribute('glut',new T.Float32BufferAttribute(glut,1));g.computeBoundingSphere();return g;
}

export function aschenfeuer(T,Q){
 // Q: scene, boden(x,z), entfacht(i), lichter (logicalLights), wenig() = Stufe „Niedrig"
 const zeit={value:0},pixel={value:600},saetze=[],lichter=[],start=new Map();let hZeit=0;
 const bilder={flamme:null,glut:null};let laden=null;
 const geo=haufen(T);
 const flaeche=(()=>{const g=new T.BufferGeometry(),p=[],u=[],n=[],ix=[];for(let i=0;i<3;i++){const o=p.length/3;for(const [x,y] of [[-.5,0],[.5,0],[-.5,1],[.5,1]]){p.push(x,y,0);u.push(x+.5,y);n.push(i);}ix.push(o,o+1,o+2,o+2,o+1,o+3);}g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('lage',new T.Float32BufferAttribute(n,1));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.6);return g;})();
 const punktGeo=n=>{const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(Array.from({length:n*3},()=>Math.random()),3));g.boundingSphere=new T.Sphere(new T.Vector3(0,1.5,0),3.4);return g;};
 const funkenGeo=punktGeo(34),rauchGeo=punktGeo(9),kreis=new T.CircleGeometry(3.5,28);kreis.rotateX(-Math.PI/2);
 const nebel=`float tiefe=-mv.z;sicht=1.-smoothstep(17.,34.,tiefe);`;
 function karten(u){
  const g=new T.BufferGeometry(),p=[],a=[],b=[],ix=[];for(const [x,z,w,h,art,takt,von,um] of KARTEN){const o=p.length/3;for(const [i,j] of [[-.5,0],[.5,0],[-.5,1],[.5,1]]){p.push(i,j,0);a.push(x,z,w,h);b.push(art,takt,von,um);}ix.push(o,o+1,o+2,o+2,o+1,o+3);}
  g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('karte',new T.Float32BufferAttribute(a,4));g.setAttribute('film',new T.Float32BufferAttribute(b,4));g.setIndex(ix);g.boundingSphere=new T.Sphere(new T.Vector3(0,1,0),2.8);
  const m=new T.ShaderMaterial({uniforms:{...u,flamme:{value:bilder.flamme},saum:{value:bilder.glut}},transparent:true,depthWrite:false,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
   vertexShader:`attribute vec4 karte,film;uniform float zeit,kraft,stoss,saat;varying vec2 vUv,vBild;varying float vArt,sicht,vHell;
   void main(){
    float art=film.x,ph=saat+film.z,k=max(.001,kraft),n=mix(48.,64.,art),bild=mod(zeit*film.y+film.z+saat*5.,n);vArt=art;vBild=vec2(floor(bild),fract(bild));vUv=vec2(mix(position.x,-position.x,film.w)+.5,position.y);
    float atem=1.+.05*sin(zeit*5.3+ph)+.035*sin(zeit*9.1+ph*2.),b=karte.z*(.55+.45*k)*(1.+.28*stoss),h=karte.w*mix(k,min(1.,k*1.6),art)*(1.+mix(.80,.35,art)*stoss)*atem;
    // Fuß auf dem Boden, oben zur Hälfte zur Kamera gelehnt. So bleibt die Flamme auch von oben gesehen hoch und tief.
    vec4 mv=modelViewMatrix*vec4(karte.x*(.8+.2*k),mix(.10,.05,art),karte.y,1.);vec3 auf=normalize(mix(normalize((viewMatrix*vec4(0.,1.,0.,0.)).xyz),vec3(0.,1.,0.),.45));
    mv.xyz+=auf*position.y*h;mv.x+=position.x*b+.07*sin(zeit*1.7+ph)*position.y*position.y*h;float tiefe=-mv.z;sicht=1.-smoothstep(17.,34.,tiefe);
    vHell=smoothstep(0.,.12,kraft)*mix(1.,.80,art)*(.93+.07*sin(zeit*11.+ph*3.));gl_Position=projectionMatrix*mv;}`,
   fragmentShader:`uniform sampler2D flamme,saum;uniform float zeit,stoss;varying vec2 vUv,vBild;varying float vArt,sicht,vHell;
   vec2 ort(vec2 u,float i,float z){return vec2((mod(i,8.)+u.x)/8.,1.-(floor(i/8.)+1.-u.y)/z);}
   void main(){
    // Leichte Verformung: gleiche Bilder sehen nie gleich aus
    vec2 u=vUv;u.x+=(sin(u.y*7.+zeit*3.1+vArt*2.+vBild.x*.02)*.018+sin(u.y*13.-zeit*4.3)*.009)*u.y;u=clamp(u,.004,.996);float i=vBild.x,l;
    if(vArt<.5){float j=mod(i+1.,48.);vec3 a=texture2D(flamme,ort(u,i,6.)).rgb,b=texture2D(flamme,ort(u,j,6.)).rgb;a=mix(a,b,vBild.y);l=max(a.b,a.g);}
    else{float j=mod(i+1.,64.);vec3 a=texture2D(saum,ort(u,i,8.)).rgb,b=texture2D(saum,ort(u,j,8.)).rgb;a=mix(a,b,vBild.y);l=max(a.b,a.g)*smoothstep(.0,.22,u.y);}
    l*=smoothstep(0.,.07,vUv.x)*(1.-smoothstep(.93,1.,vUv.x))*(1.-smoothstep(.90,1.,vUv.y));
    if(l<.02)discard;
    // Farbe aus der Helligkeit: tiefes Blau, klares Blau, heller Kern. So bleibt es in jeder Karte dasselbe Blau.
    vec3 c=mix(vec3(.008,.045,.42),vec3(.05,.27,1.),smoothstep(.12,.70,l));c=mix(c,vec3(.50,.80,1.),smoothstep(.74,1.,l)*(.62+.38*stoss)*(1.-.55*vArt));
    float al=l*l*(1.45-.45*l)*vHell*sicht*mix(.78,.62,vArt);gl_FragColor=vec4(c*al,al*.16);}`});m.name='Aschenfeuer Flamme';
  const o=new T.Mesh(g,m);o.renderOrder=4;return o;
 }
 function satz(){
  const u={zeit,pixel,kraft:{value:0},stoss:{value:0},glimmen:{value:1},saat:{value:0}},g=new T.Group();g.name='Aschenfeuer';g.visible=false;
  const m=new T.MeshStandardMaterial({vertexColors:true,roughness:.97,metalness:0});m.name='Aschenfeuer';
  m.onBeforeCompile=s=>{Object.assign(s.uniforms,{fzeit:zeit,fkraft:u.kraft,fglimmen:u.glimmen});
   s.vertexShader='attribute float glut;varying float vGlut;varying vec3 vOrt;\n'+s.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vGlut=glut;vOrt=position;');
   s.fragmentShader='varying float vGlut;varying vec3 vOrt;uniform float fzeit,fkraft,fglimmen;\n'+RAUSCH+'\n'+s.fragmentShader
    .replace('#include <color_fragment>','#include <color_fragment>\n float korn=rausch(vOrt.xz*31.+vOrt.y*17.)*.6+rausch(vOrt.zx*74.-vOrt.y*41.)*.4;diffuseColor.rgb*=.62+.76*korn;')
    .replace('#include <emissivemap_fragment>',`#include <emissivemap_fragment>
     float ader=1.-abs(rausch(vOrt.xz*9.+vOrt.y*5.)*2.-1.),puls=.62+.38*sin(fzeit*1.3+rausch(vOrt.xz*3.)*9.);
     float heiss=max(0.,vGlut)*smoothstep(.55,.98,ader)*puls;
     totalEmissiveRadiance+=mix(vec3(.85,.16,.03)*heiss*fglimmen*.85,vec3(.13,.40,1.)*(heiss*2.2+max(0.,vGlut)*.35),clamp(fkraft,0.,1.));`);};
  m.customProgramCacheKey=()=>'aschenfeuer';
  const bett=new T.Mesh(geo,m);bett.receiveShadow=true;g.add(bett);
  const mat=(vs,fs,blend,o={})=>new T.ShaderMaterial({uniforms:u,vertexShader:vs,fragmentShader:fs,transparent:true,depthWrite:false,blending:blend,...o});
  // Flamme: drei Lagen, die sich zur Kamera drehen
  const flamme=new T.Mesh(flaeche,mat(`attribute float lage;uniform float kraft,stoss,zeit;varying vec2 vUv;varying float vLage,sicht;
   void main(){vUv=uv;vLage=lage;float k=max(.001,kraft),b=(1.72-.30*lage)*(.55+.45*k)*(1.+.35*stoss),h=(2.35-.42*lage)*k*(1.+.75*stoss)*(1.+.05*sin(zeit*5.3+lage*2.));
    vec4 mv=modelViewMatrix*vec4((lage-1.)*.13,.12+position.y*h,(lage-1.)*.05,1.);mv.x+=position.x*b;${nebel}gl_Position=projectionMatrix*mv;}`,
   RAUSCH+`uniform float zeit,kraft,stoss,saat;varying vec2 vUv;varying float vLage,sicht;
   void main(){float y=vUv.y,x=vUv.x-.5,t=zeit*(1.+.18*vLage)+saat+vLage*7.3;
    float a=rausch(vec2(x*5.2+vLage*3.,y*2.1-t*1.7)),b=rausch(vec2(x*13.-vLage*2.,y*4.6-t*3.3)),e=rausch(vec2(x*25.,y*9.-t*4.6));
    x+=(a-.5)*.46*y+(b-.5)*.17*y+.05*sin(t*1.7+y*4.)*y;
    float breit=.40*pow(max(0.,1.-y),.62)*(.55+.45*smoothstep(0.,.16,y))+.015,d=abs(x)/breit;
    float form=(1.-smoothstep(.45,1.,d))*smoothstep(0.,.07,y);
    float zungen=smoothstep(y*.92-.05,y*.92+.11,a*.58+b*.34+e*.12-.06+.20*(1.-d));
    float dichte=form*zungen*(.62+.55*smoothstep(.25,.7,b*.6+e*.4+(1.-y)*.25));
    float kern=(1.-smoothstep(0.,.62,d))*pow(1.-y,1.7)*(.6+.4*b);
    vec3 c=mix(vec3(.025,.10,.52),vec3(${BLAU.join()}),smoothstep(.1,.75,dichte));
    c=mix(c,vec3(${HELL.join()}),clamp(kern*1.15+stoss*.35,0.,.92));
    float al=dichte*(.80-.16*vLage)*sicht*smoothstep(0.,.12,kraft);
    gl_FragColor=vec4(c*al,al*.55);}`,T.CustomBlending,{blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation}));flamme.renderOrder=4;g.add(flamme);
  const funken=new T.Points(funkenGeo,mat(`uniform float zeit,pixel,kraft,stoss,glimmen;varying float wert,sicht,warm;
   void main(){float an=clamp(kraft,0.,1.),t=fract(position.x+zeit*(.15+.2*position.y)*(1.+stoss)),a=position.z*6.283,h=mix(.55,2.6+1.4*position.y,an)*(1.+.6*stoss);
    vec3 q=vec3(cos(a)*(.32+.42*t*position.x)+sin(zeit*1.2+a*3.)*.24*t,.22+t*h,sin(a)*(.30+.4*t*position.y)+cos(zeit*1.05+a*5.)*.2*t);
    vec4 mv=modelViewMatrix*vec4(q,1.);${nebel}gl_Position=projectionMatrix*mv;warm=1.-an;
    wert=smoothstep(0.,.05,t)*(1.-smoothstep(.45,1.,t))*(.6+.4*sin(zeit*11.+a*7.))*mix(step(.84,position.y)*.55*glimmen,1.,an);
    gl_PointSize=clamp((.034+.034*position.y)*pixel/-mv.z,1.4,9.);}`,
   `varying float wert,sicht,warm;void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(mix(vec3(.45,.72,1.),vec3(1.,.36,.10),warm),max(0.,wert)*sicht*(1.-smoothstep(.1,.5,d)));}`,T.AdditiveBlending));funken.renderOrder=6;g.add(funken);
  const rauch=new T.Points(rauchGeo,mat(`uniform float zeit,pixel,kraft,stoss;varying float wert,sicht,hoch,dreh;
   void main(){float an=clamp(kraft,0.,1.),t=fract(position.x+zeit*(.075+.05*position.y)),a=position.z*6.283;
    vec3 q=vec3(sin(a)*.16+(.35+.5*position.y)*t*t+sin(zeit*.6+a)*.16*t,mix(.28,1.15,an)+t*mix(1.3,2.3,an),cos(a)*.14-.1*t);
    vec4 mv=modelViewMatrix*vec4(q,1.);${nebel}gl_Position=projectionMatrix*mv;hoch=t;dreh=a+zeit*.15;
    wert=smoothstep(0.,.18,t)*(1.-smoothstep(.4,1.,t))*mix(.13,.20,an)*(1.+stoss);gl_PointSize=min(300.,(.5+1.25*t)*mix(.62,1.,an)*pixel/-mv.z);}`,
   RAUSCH+`uniform float kraft;varying float wert,sicht,hoch,dreh;void main(){vec2 p=gl_PointCoord-.5;float d=length(p)*2.,c=cos(dreh),s=sin(dreh);p=mat2(c,-s,s,c)*p;float n=rausch(p*5.+dreh)*.65+rausch(p*11.-dreh)*.35;
    vec3 f=mix(vec3(.20,.205,.215),vec3(.17,.23,.36),clamp(kraft,0.,1.)*(1.-hoch));gl_FragColor=vec4(f,wert*sicht*(1.-smoothstep(.25,1.,d+(n-.5)*.7)));}`,T.NormalBlending));rauch.renderOrder=5;g.add(rauch);
  // Blauer Schein auf Boden und Steinen
  const schein=new T.Mesh(kreis,mat(`varying vec2 q;varying float sicht;void main(){q=position.xz;vec4 mv=modelViewMatrix*vec4(position.x,.05,position.z,1.);${nebel}gl_Position=projectionMatrix*mv;}`,
   RAUSCH+`uniform float zeit,kraft,stoss;varying vec2 q;varying float sicht;void main(){float d=length(q)/3.5,f=pow(max(0.,1.-d),2.2)*(.88+.12*sin(zeit*7.)+.10*(rausch(vec2(zeit*3.,1.))-.5));
    float netz=.75+.5*rausch(q*2.6+vec2(0.,-zeit*.5));gl_FragColor=vec4(vec3(.05,.16,.50)*f*netz*min(1.7,kraft+stoss*.8)*sicht,1.);}`,T.AdditiveBlending,{polygonOffset:true,polygonOffsetFactor:-2}));schein.renderOrder=2;g.add(schein);
  Q.scene.add(g);return {g,u,i:-1,flamme,funken,rauch,schein,bett};
 }
 saetze.push(satz(),satz());
 // Bilderbögen laden und in beide Sätze einsetzen. Der Ladebildschirm wartet darauf, ein Fehlschlag ändert nichts.
 function vorab(){return laden??=(async()=>{if(new URLSearchParams(location.search).get('flamme')==='gerechnet')return;
  try{const l=new T.TextureLoader(),[a,b]=await Promise.all(['flamme','glut'].map(n=>l.loadAsync('./assets/feuer/'+n+'.webp')));for(const t of [a,b]){t.colorSpace=T.NoColorSpace;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;}bilder.flamme=a;bilder.glut=b;
   for(const s of saetze){const alt=s.flamme;s.flamme=karten(s.u);s.flamme.visible=alt.visible;s.g.add(s.flamme);alt.removeFromParent();alt.material.dispose();}
  }catch(e){console.info('Aschenfeuer: Bilderbögen fehlen, die gerechnete Flamme brennt.');}})();}
 vorab();
 FEUER.forEach(([x,z],i)=>{const l=new T.PointLight(0xff6a2a,0,6,2);l.position.set(x,1,z+.15);lichter.push(l);Q.lichter?.push(l);});

 // Kraft der Flamme: 0 = nur Glut, 1 = brennt. Beim Entfachen zieht sich die Glut zusammen, dann schlägt sie hoch.
 const stand={kraft:0,stoss:0,glimmen:1};
 function lage(i){
  const s=start.get(i);stand.stoss=0;stand.glimmen=1;
  if(s===undefined){stand.kraft=Q.entfacht(i)?1:0;return stand;}
  const t=hZeit-s;if(t>=DAUER){start.delete(i);stand.kraft=1;return stand;}
  if(t<.62){stand.kraft=.05*t/.62;stand.glimmen=1+3.2*(t/.62)*(t/.62);}
  else{const v=t-.62,auf=1-Math.exp(-v*9),ab=Math.exp(-v*1.9);stand.kraft=auf*(1+.32*ab);stand.stoss=auf*ab;stand.glimmen=1;}
  return stand;
 }
 const nahe=[-1,-1];
 function tick(dt,ort,kamera,hoehe){
  hZeit+=dt;zeit.value=hZeit%900;pixel.value=hoehe*.5*kamera.projectionMatrix.elements[5];
  let a=-1,b=-1,da=1e9,db=1e9;FEUER.forEach(([x,z],i)=>{const d=Math.hypot(x-ort.x,z-ort.z);if(d<da){b=a;db=da;a=i;da=d;}else if(d<db){b=i;db=d;}});
  nahe[0]=da<WEIT?a:-1;nahe[1]=db<WEIT?b:-1;
  for(const s of saetze)if(!nahe.includes(s.i)){s.i=-1;s.g.visible=false;}
  for(const i of nahe){if(i<0||saetze.some(s=>s.i===i))continue;const s=saetze.find(s=>s.i<0),[x,z]=FEUER[i];s.i=i;s.g.position.set(x,Q.boden(x,z),z);s.bett.rotation.y=Math.sin(i*2.7)*.35;s.u.saat.value=i*3.71;}
  for(const s of saetze){if(s.i<0)continue;const v=lage(s.i);s.g.visible=Q.da(s.i);s.u.kraft.value=v.kraft;s.u.stoss.value=v.stoss;s.u.glimmen.value=v.glimmen;s.flamme.visible=v.kraft>.002;s.schein.visible=v.kraft>.02;s.funken.geometry.setDrawRange(0,Q.wenig?.()?16:34);s.rauch.visible=!Q.wenig?.()||v.kraft<.5;}
  FEUER.forEach(([x,z],i)=>{const l=lichter[i];if(Math.abs(x-ort.x)>25||!Q.da(i)){l.intensity=0;return;}const v=lage(i),t=hZeit+i;
   l.position.y=Q.boden(x,z)+.6+1.0*Math.min(1,v.kraft);
   if(v.kraft>.06){l.color.setRGB(.13,.36,1.);l.distance=11+3*v.stoss;l.intensity=Math.min(1.3,v.kraft)*24*(1+.11*Math.sin(t*8.3)+.08*Math.sin(t*17.1+Math.sin(t*2.7)*2)+.07*Math.sin(t*3.1)*Math.sin(t*1.3))+v.stoss*30;}
   else{l.color.setRGB(1.,.22,.05);l.distance=4.5;l.intensity=(.8+.25*Math.sin(t*1.3))*v.glimmen;}});
 }

 // ---- Klang: alles gerechnet, keine Datei ----
 let schleife=null;
 function rauschen(ctx,sek,f){const b=ctx.createBuffer(1,ctx.sampleRate*sek|0,ctx.sampleRate),d=b.getChannelData(0);f(d,ctx.sampleRate);return b;}
 function brennen(ctx,ziel,ort,an,rohr=null){
  // Ruhiger Atem mit seltenem Knistern. Ende und Anfang überblenden, damit die Schleife nicht knackt.
  if(!an){if(schleife){try{schleife.o.stop();}catch{}schleife.g.disconnect();schleife=null;}return;}
  let laut=0,kalt=0,seite=0;FEUER.forEach(([x,z],i)=>{const d=Math.hypot(x-ort.x,z-ort.z);if(d>11||!Q.da(i))return;const v=Math.pow(1-d/11,1.4),k=Math.min(1,lage(i).kraft);laut=Math.max(laut,v*k);kalt=Math.max(kalt,v*(1-k));if(v>.02)seite=Math.max(-.7,Math.min(.7,(x-ort.x)/9));});
  if(schleife&&rohr&&!schleife.rohr){try{schleife.o.stop();}catch{}schleife.g.disconnect();schleife=null;}
  if(!schleife&&rohr){if(laut+kalt<.01)return;
   const o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner?.();o.buffer=rohr.b;o.loop=true;o.loopStart=rohr.von;o.loopEnd=rohr.bis;f.type='lowpass';f.frequency.value=1500;g.gain.value=0;o.connect(f).connect(g);p?g.connect(p).connect(ziel):g.connect(ziel);o.start(0,rohr.von);schleife={o,f,g,p,rohr:true};}
  if(!schleife){if(laut+kalt<.01)return;
   const lang=7,rand=.6,b=rauschen(ctx,lang+rand,(d,sr)=>{let a=0,c=0;for(let i=0;i<d.length;i++){const t=i/sr,w=Math.random()*2-1;a+=(w-a)*.018;c+=(w-c)*.10;d[i]=a*3.4*(.72+.28*Math.sin(t*1.7952*2)*Math.sin(t*.8976))+c*.14*(.5+.5*Math.sin(t*4.488));}
    for(let n=0;n<46;n++){const s=Math.random()*(d.length-900)|0,l=60+Math.random()*420,v=Math.pow(Math.random(),2)*.5+.05;for(let i=0;i<l;i++)d[s+i]+=(Math.random()*2-1)*v*Math.exp(-i/l*5);}
    const n=lang*sr|0,m=rand*sr|0;for(let i=0;i<m;i++){const v=i/m;d[i]=d[i]*Math.sqrt(v)+d[n+i]*Math.sqrt(1-v);}});
   const o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain(),p=ctx.createStereoPanner?.();o.buffer=b;o.loop=true;o.loopEnd=lang;f.type='lowpass';f.frequency.value=1500;g.gain.value=0;o.connect(f).connect(g);p?g.connect(p).connect(ziel):g.connect(ziel);o.start();schleife={o,f,g,p};}
  const t=ctx.currentTime;schleife.g.gain.setTargetAtTime(schleife.rohr?laut*1.05+kalt*.22:laut*.30+kalt*.055,t,.25);schleife.f.frequency.setTargetAtTime(schleife.rohr?(laut>kalt?7000:750):laut>kalt?1900:700,t,.3);schleife.p?.pan.setTargetAtTime(seite,t,.2);
 }
 function aufflammen(ctx,ziel){
  const t=ctx.currentTime+.02,aus=ctx.createGain();aus.gain.value=.85;aus.connect(ziel);
  // Einsaugen, dumpfer Schlag, langer Atem
  const b=rauschen(ctx,4.2,d=>{let a=0;for(let i=0;i<d.length;i++){a+=((Math.random()*2-1)-a)*.32;d[i]=a;}}),o=ctx.createBufferSource(),f=ctx.createBiquadFilter(),g=ctx.createGain();o.buffer=b;f.type='lowpass';f.Q.value=1.1;
  f.frequency.setValueAtTime(130,t);f.frequency.exponentialRampToValueAtTime(700,t+.58);f.frequency.exponentialRampToValueAtTime(2600,t+.72);f.frequency.exponentialRampToValueAtTime(210,t+3.6);
  g.gain.setValueAtTime(.0001,t);g.gain.exponentialRampToValueAtTime(.16,t+.56);g.gain.exponentialRampToValueAtTime(.62,t+.70);g.gain.exponentialRampToValueAtTime(.0001,t+3.9);o.connect(f).connect(g).connect(aus);o.start(t);o.stop(t+4);
  for(const [hz,ende,v,l] of [[88,34,.5,1.5],[58,41,.26,3.2]]){const q=ctx.createOscillator(),h=ctx.createGain();q.type='sine';q.frequency.setValueAtTime(hz,t+.6);q.frequency.exponentialRampToValueAtTime(ende,t+.6+l*.6);h.gain.setValueAtTime(.0001,t+.6);h.gain.exponentialRampToValueAtTime(v,t+.65);h.gain.exponentialRampToValueAtTime(.0001,t+.6+l);q.connect(h).connect(aus);q.start(t+.6);q.stop(t+.7+l);}
  setTimeout(()=>aus.disconnect(),4600);
 }
 return {tick,brennen,aufflammen,DAUER,vorab,
  entfachen:i=>start.set(i,hZeit),laeuft:i=>start.has(i),neu(){start.clear();},
  // Beim Laden: beide Sätze ganz zeigen, damit nichts erst unterwegs entsteht
  probe(an,ort){for(const s of saetze){s.i=-1;s.g.visible=an;if(an){s.g.position.set(ort.x,ort.y,ort.z-2);s.u.kraft.value=1;s.flamme.visible=s.schein.visible=s.rauch.visible=true;}}},saetze};
}
