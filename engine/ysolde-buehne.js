// Ysoldes Bühne (V. 0.9.55, Entwurf): Totenglocken, die aus den Wolken hängen, und ihr eigener Wandel in der zweiten Gestalt.
// Die Glocken kommen mit ihrem Auftritt, schlagen mit ihr, brennen in der zweiten Gestalt und stürzen vor der dritten.
// Seit V. 0.9.74 echte Glocken: Krone, Holzjoch, Schriftband, Riss, ausgebrochener Rand, Klöppel. Sie hängen an Ketten und liegen nach dem Sturz schief im Schlamm.
// Glocken, Ketten und Erdwälle sind je ein Zeichenaufruf.
import {SCHWINGE,YZEIT} from './ysolde-stoff.js';
const {sin,cos,hypot,min,max,PI,random,abs}=Math;
export function buehne(T,K,[OX,OZ,OR]){
 const {api,kreis,treffe,glatt}=K,bod=(x,z)=>api.boden(x,z),RAND=8,FALL=6,N=RAND+FALL,SEIL=15,hilf=new T.Object3D(),V=T.Vector3;
 let g=null,netz=null,seile=null,wall=null,u=null,brand=0,ziel=0,uhr=0;
 const gl=[...Array(N)].map((_,i)=>{const w=i<RAND?PI+(i-(RAND-1)/2)/RAND*4.1:0; /* nur im Norden: davor stünden die Seile vor der Kamera */return {rand:i<RAND,x:sin(w)*(OR+1.1+(i%2)*1.6),z:cos(w)*(OR+1.1+(i%2)*1.6),y:SEIL,zy:SEIL,z0:'weg',t:0,a:0,v:0,w:random()*6.3,gr:i<RAND?1.05+.35*random():1.15,sf:0,schief:.4,richt:0,sinkt:.4};});
 // Bild der Glocke, einmal gerechnet: Rot = Höhe (Schriftband, Bögen mit Kerzen), Grün = Flecken, Blau = Schrift allein
 function prägung(){const b=1024,h=512,neu=()=>{const c=document.createElement('canvas');c.width=b;c.height=h;return c;},a=neu(),q=a.getContext('2d',{willReadFrequently:true}),y=v=>-v/1.28*h;q.fillStyle='#000';q.fillRect(0,0,b,h);q.fillStyle='#fff';q.strokeStyle='#fff';q.textBaseline='middle';q.font='bold 50px "Palatino Linotype","Book Antiqua",Palatino,Georgia,serif';
  const satz='LEG DICH HIN ✠ ES IST GLEICH VORBEI ✠ ',m=q.measureText(satz).width;q.save();q.scale(b/m,1);q.fillText(satz,0,y(-.352));q.restore();const schrift=q.getImageData(0,0,b,h).data;
  q.lineWidth=5;q.lineCap='round';for(let i=0;i<14;i++){const x=(i+.5)*b/14,o=y(-.56),u=y(-.90);q.beginPath();q.moveTo(x-28,u);q.lineTo(x-28,o+34);q.quadraticCurveTo(x-26,o+8,x,o-6);q.quadraticCurveTo(x+26,o+8,x+28,o+34);q.lineTo(x+28,u);q.stroke();if(i%2){q.fillRect(x-5,o+62,10,u-o-62);q.beginPath();q.moveTo(x,o+26);q.quadraticCurveTo(x+13,o+48,x,o+58);q.quadraticCurveTo(x-13,o+48,x,o+26);q.fill();}else{q.beginPath();q.arc(x,o+42,10,0,7);q.fill();q.beginPath();q.moveTo(x,o+54);q.lineTo(x+17,u);q.lineTo(x-17,u);q.fill();}}
  const w=neu(),z=w.getContext('2d',{willReadFrequently:true});z.filter='blur(1.6px)';z.drawImage(a,0,0);const hoch=z.getImageData(0,0,b,h).data,Z=[...Array(4096)].map(random),ra=(x,y,p)=>{const X=Math.floor(x),Y=Math.floor(y),u=x-X,v=y-Y,U=u*u*(3-2*u),V=v*v*(3-2*v),g=(i,j)=>Z[((i%p+p)%p*37+j*71)&4095];return (g(X,Y)*(1-U)+g(X+1,Y)*U)*(1-V)+(g(X,Y+1)*(1-U)+g(X+1,Y+1)*U)*V;};
  const d=new Uint8Array(b*h*4);for(let y0=0;y0<h;y0++)for(let x=0;x<b;x++){const i=y0*b+x,f=ra(x/64,y0/110,16)*.42+ra(x/16,y0/34,64)*.33+ra(x/4,y0/6,256)*.25,o=((h-1-y0)*b+x)*4;d[o]=min(255,hoch[i*4]*.72+f*70);d[o+1]=f*255;d[o+2]=schrift[i*4];d[o+3]=255;}
  const t=new T.DataTexture(d,b,h);t.wrapS=T.RepeatWrapping;t.wrapT=T.MirroredRepeatWrapping;t.magFilter=T.LinearFilter;t.minFilter=T.LinearMipmapLinearFilter;t.generateMipmaps=true;t.anisotropy=4;t.needsUpdate=true;return t;}
 function bauen(gruppe){g=gruppe;
  const profil=[[0,.0],[.14,-.01],[.23,-.04],[.29,-.10],[.318,-.17],[.345,-.195],[.345,-.225],[.326,-.250],[.330,-.35],[.344,-.445],[.368,-.465],[.368,-.495],[.348,-.520],[.358,-.68],[.384,-.82],[.415,-.915],[.448,-.940],[.450,-.968],[.436,-.990],[.490,-1.08],[.565,-1.17],[.640,-1.235],[.660,-1.262],[.640,-1.282],[.595,-1.268],[.50,-1.13],[.41,-.97],[.345,-.78],[.305,-.45],[.26,-.20],[.12,-.09],[0,-.08]],AUSSEN=24;
  const teile=[],dazu=(t,art,uvs)=>{const q=t.index?t.toNonIndexed():t,n=q.attributes.position.count;if(uvs)for(let i=0;i<n;i++)q.attributes.uv.setXY(i,q.attributes.position.getX(i)*1.3+q.attributes.position.getZ(i),1+q.attributes.position.getY(i)*.7);teile.push([q,art,n]);};
  {const l=new T.LatheGeometry(profil.map(q=>new T.Vector2(...q)).reverse(),28),n=l.attributes.position.count,P=l.attributes.position,U=l.attributes.uv,k=profil.length;for(let i=0;i<n;i++)U.setY(i,1+P.getY(i)/1.28);const q=l.toNonIndexed(),m=q.attributes.position.count,a=new Float32Array(m);
   // Innen ist, was im Umriss nach dem Rand kommt
   for(let i=0;i<m;i++){const x=q.attributes.position,rr=hypot(x.getX(i),x.getZ(i)),yy=x.getY(i);let best=9,art=0;profil.forEach((p,j)=>{const e=abs(p[0]-rr)+abs(p[1]-yy);if(e<best){best=e;art=j>=AUSSEN?1:0;}});a[i]=art;}teile.push([q,a,m]);}
  for(let i=0;i<3;i++){const t=new T.TorusGeometry(.115,.034,6,9,PI);t.rotateY(i*PI/3+.3);t.translate(0,-.02,0);dazu(t,3,true);}
  {const j=new T.BoxGeometry(.98,.17,.19,6,1,1),P=j.attributes.position;for(let i=0;i<P.count;i++){const x=P.getX(i);P.setY(i,P.getY(i)*(1-.35*abs(x)*abs(x)*2)+.185+.02*sin(x*7));P.setZ(i,P.getZ(i)*(1-.25*abs(x)));}j.computeVertexNormals();dazu(j,2,true);
   for(const x of [-.17,.17]){const e=new T.BoxGeometry(.05,.21,.23);e.translate(x,.185,0);dazu(e,3,true);}}
  {const l=new T.LatheGeometry([[0,-1.40],[.07,-1.38],[.115,-1.29],[.10,-1.20],[.04,-1.12],[.026,-.9],[.024,-.1]].map(q=>new T.Vector2(...q)),9);dazu(l,3,true);}
  const ges=teile.reduce((n,t)=>n+t[2],0),pos=new Float32Array(ges*3),nor=new Float32Array(ges*3),uv=new Float32Array(ges*2),art=new Float32Array(ges);let o=0;for(const [t,a,n] of teile){pos.set(t.attributes.position.array,o*3);nor.set(t.attributes.normal.array,o*3);uv.set(t.attributes.uv.array,o*2);typeof a==='number'?art.fill(a,o,o+n):art.set(a,o);o+=n;t.dispose();}
  const f=new T.BufferGeometry();f.setAttribute('position',new T.BufferAttribute(pos,3));f.setAttribute('normal',new T.BufferAttribute(nor,3));f.setAttribute('uv',new T.BufferAttribute(uv,2));f.setAttribute('teil',new T.BufferAttribute(art,1));f.setAttribute('saat',new T.InstancedBufferAttribute(new Float32Array(gl.map((q,i)=>(i*.618+.13)%1)),1));f.boundingBox=new T.Box3(new V(-.7,-1.4,-.7),new V(.7,.3,.7));
  const bild=prägung(),mat=new T.MeshStandardMaterial({color:0xffffff,roughness:.62,metalness:.25,side:T.DoubleSide,bumpMap:bild,bumpScale:2.2,name:'Totenglocke'});
  netz=new T.InstancedMesh(f,mat,N);netz.frustumCulled=false;netz.position.set(OX,0,OZ);netz.userData.ohneSchatten82=true;api.stoff?.(netz,.5);if(mat.fKante)mat.fKante.value=.18;u={an:{value:0}};
  {const vor=mat.onBeforeCompile,key=mat.customProgramCacheKey.bind(mat);mat.onBeforeCompile=function(q,re){vor?.call(this,q,re);q.uniforms.glAn=u.an;q.uniforms.glZeit=YZEIT;q.uniforms.glBild={value:bild};
    q.vertexShader='attribute float teil,saat;varying float gTeil,gSaat;varying vec3 gO;varying vec2 gU;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gTeil=teil;gSaat=saat;gO=position;gU=uv;');
    q.fragmentShader='uniform float glAn,glZeit;uniform sampler2D glBild;varying float gTeil,gSaat;varying vec3 gO;varying vec2 gU;float gRiss,gGlut;\n'+q.fragmentShader.replace('#include <map_fragment>',`#include <map_fragment>
     vec4 gB=texture2D(glBild,gU);float gN=texture2D(glBild,gU*vec2(3.,1.7)+gSaat).g,gH=gO.y+1.28,gMantel=1.-step(1.5,gTeil),gInnen=step(.5,gTeil)*gMantel;gRiss=0.;
     {float w=fract(atan(gO.x,gO.z)/6.2832-gSaat*7.3)-.5,z1=texture2D(glBild,vec2(gH*.55+gSaat*3.,gSaat)).g,z2=texture2D(glBild,vec2(gH*2.1,gSaat+.31)).g,mitte=(z1-.5)*.16+(z2-.5)*.05;
      // Der Rand ist bei der Hälfte der Glocken ausgebrochen, von dort läuft ein Riss nach oben
      float gross=step(.42,gSaat)*(.22+.30*gSaat),luecke=gross*(1.-abs(w-mitte*.5)/(.055+.05*gSaat))+(gN-.5)*.16-gH;if(gMantel>.5&&gross>0.&&luecke>0.)discard;float bruch=smoothstep(-.045,0.,luecke)*step(.01,gross);
      float lang=.55+.40*gSaat,br=.0055*(1.-gH/lang);gRiss=gMantel*(smoothstep(br+.004,br*.4,abs(w-mitte))*step(gH,lang)+bruch);}
     float kup=smoothstep(.42,.66,gB.g*.62+gN*.38+.10*smoothstep(.0,.5,gH-.7)),lauf=smoothstep(.50,.72,texture2D(glBild,vec2(gU.x*5.,gU.y*.16+gSaat)).g),blank=smoothstep(.50,.80,gB.r)*(1.-kup*.6);
     vec3 erz=mix(vec3(.040,.027,.016),vec3(.094,.062,.032),gN);erz=mix(erz,vec3(.034,.062,.050),max(kup*.72,lauf*.45));erz=mix(erz,vec3(.150,.104,.056),blank*.55);erz*=mix(.55,1.,smoothstep(.0,.35,gH+(gN-.5)*.3));erz=mix(erz,vec3(.020,.014,.010),gInnen*.9);
     vec3 holz=vec3(.052,.036,.024)*(.55+.9*texture2D(glBild,vec2(gO.y*2.,gO.x*.25)).g),eisen=vec3(.030,.027,.025)*(.6+.8*gN)+vec3(.05,.018,.006)*smoothstep(.55,.75,gN);
     diffuseColor.rgb=gTeil>2.5?eisen:gTeil>1.5?holz:erz;diffuseColor.rgb*=1.-.92*gRiss;
     float gA=atan(gO.x,gO.z)/6.2832,gW=texture2D(glBild,vec2(gA*2.+gSaat,gH*.75+glZeit*.05)).g,gX=texture2D(glBild,vec2(gA*5.-gSaat,gH*1.9)).g,gGl2=smoothstep(.055,.0,abs(gX-.47))*smoothstep(.36,.60,gW)*.75+smoothstep(.50,.74,gW)*smoothstep(.95,.25,gH)*.16+.035;
     gGlut=glAn*(gRiss*(.7+.5*gN)*(1.-gInnen)+gMantel*(1.-gInnen)*gB.b*smoothstep(.30,.62,gN+.18*sin(glZeit*1.7+gU.x*19.+gSaat*30.))*.55+gInnen*gGl2);`)
     .replace('#include <emissivemap_fragment>','#include <emissivemap_fragment>\n totalEmissiveRadiance+=vec3(1.,.235,.032)*gGlut*1.25;').replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=gTeil>1.5&&gTeil<2.5?.95:mix(.52,.90,max(kup,gInnen));');};
   mat.customProgramCacheKey=()=>key()+'|totenglocke2';mat.needsUpdate=true;}
  netz.visible=false;g.add(netz);
  // Kette: zwei gekreuzte Streifen, die Glieder schneidet der Schatzierer aus. Nach oben löst sie sich in den Wolken auf
  {const a=new T.PlaneGeometry(.17,SEIL),c=a.clone();c.rotateY(PI/2);const p=[...a.attributes.position.array,...c.attributes.position.array],kg=new T.BufferGeometry();kg.setAttribute('position',new T.Float32BufferAttribute(p.map((v,i)=>i%3===1?v+SEIL/2+.24:v),3));kg.setAttribute('normal',new T.Float32BufferAttribute([...a.attributes.normal.array,...c.attributes.normal.array],3));
   kg.setAttribute('kette',new T.Float32BufferAttribute([...Array(8)].flatMap((_,i)=>[(i%2?.5:-.5)*.17,p[i*3+1]+SEIL/2,i>3?1:0]),3));kg.setIndex([0,2,1,2,3,1,4,6,5,6,7,5]);
   const m=new T.MeshStandardMaterial({color:0x2a2521,roughness:.7,metalness:.2,side:T.DoubleSide,name:'Glockenkette'});m.onBeforeCompile=q=>{q.vertexShader='attribute vec3 kette;varying vec3 vKe;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n vKe=kette;');
    q.fragmentShader='varying vec3 vKe;\n'+q.fragmentShader.replace('#include <map_fragment>',`{float k=fract(vKe.y/.40+vKe.z*.5)-.5,y=k*.40;vec2 e=vec2(vKe.x,y-clamp(y,-.075,.075));float glied=abs(length(e)-.052)-.018,quer=max(abs(vKe.x)-.018,.128-abs(y));if(min(glied,quer)>0.)discard;
      float ab=smoothstep(5.,13.,vKe.y);if(fract(sin(dot(floor(vec2(vKe.x*90.,vKe.y*40.)),vec2(12.9,78.2)))*43758.5)<ab)discard;diffuseColor.rgb*=.7+.8*smoothstep(.0,-.016,min(glied,quer));}`);};m.customProgramCacheKey=()=>'glockenkette';
   seile=new T.InstancedMesh(kg,m,N);seile.frustumCulled=false;seile.position.set(OX,0,OZ);seile.userData.ohneSchatten82=true;seile.visible=false;g.add(seile);}
  // Aufgeworfene Erde um eine gefallene Glocke
  {const p=[],uvs=[],ix=[],S=30,R=[[.40,-.14],[.54,.06],[.68,.17],[.82,.17],[.98,.09],[1.18,.02],[1.42,-.05]];for(let j=0;j<R.length;j++)for(let i=0;i<S;i++){const w=i/S*2*PI,a=sin(i*1.9+j)*.5+sin(i*4.4+j*2.7)*.5,k=.5+.4*sin(i*1.05+1)+.45*a,rr=R[j][0]*(1+.07*a);p.push(sin(w)*rr,R[j][1]*(j&&j<5?max(.15,.45+.75*k):1),cos(w)*rr);uvs.push(j/(R.length-1),0);if(j){const b=(j-1)*S,c=j*S,n=(i+1)%S;ix.push(b+i,c+i,b+n,b+n,c+i,c+n);}}
   const e=new T.BufferGeometry();e.setAttribute('position',new T.Float32BufferAttribute(p,3));e.setAttribute('uv',new T.Float32BufferAttribute(uvs,2));e.setIndex(ix);e.computeVertexNormals();const m=new T.MeshStandardMaterial({color:0xffffff,roughness:.7,name:'Glockenerde'});
   m.onBeforeCompile=q=>{q.uniforms.glBild={value:bild};q.vertexShader='varying vec3 gO;varying float gRd;varying vec2 gWo;\n'+q.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\n gO=position;gRd=uv.x;gWo=(modelMatrix*instanceMatrix*vec4(position,1.)).xz;');
    q.fragmentShader='uniform sampler2D glBild;varying vec3 gO;varying float gRd;varying vec2 gWo;float gK;\n'+q.fragmentShader.replace('#include <map_fragment>',`{float a=texture2D(glBild,gWo*vec2(.42,.84)).g,b=texture2D(glBild,gWo*vec2(1.5,3.)+.3).g,c=texture2D(glBild,gWo*vec2(2.9,5.8)).g;gK=a*.45+b*.35+c*.20;if(gRd>.52+gK*.72)discard;
      diffuseColor.rgb=mix(vec3(.016,.011,.008),vec3(.085,.060,.042),smoothstep(.34,.64,gK))*mix(.55,1.,smoothstep(-.05,.14,gO.y));}`).replace('#include <normal_fragment_maps>',`#include <normal_fragment_maps>
      {vec3 dx=dFdx(vViewPosition),dy=dFdy(vViewPosition);vec3 r1=cross(dy,normal),r2=cross(normal,dx);float de=dot(dx,r1);vec2 dh=vec2(dFdx(gK),dFdy(gK))*.10;normal=normalize(abs(de)*normal-sign(de)*(dh.x*r1+dh.y*r2));}`).replace('#include <roughnessmap_fragment>','#include <roughnessmap_fragment>\n roughnessFactor=mix(.45,.95,smoothstep(.36,.58,gK));');};m.customProgramCacheKey=()=>'glockenerde';
   wall=new T.InstancedMesh(e,m,N);wall.frustumCulled=false;wall.position.set(OX,0,OZ);wall.userData.ohneSchatten82=true;wall.visible=false;g.add(wall);}
  legen();}
 const qT=new T.Quaternion(),qY=new T.Quaternion(),achse=new V(),auf0=new V(),OBEN=new V(0,1,0);
 function legen(){for(const [i,o] of gl.entries()){const liegt=o.sf>.001;hilf.position.set(o.x,(o.b??=0)+o.y+1.27*o.gr,o.z);hilf.rotation.set(o.a,o.w,o.a*.5);
   if(liegt){// Schief im Schlamm: um den Rand gekippt, die tiefe Seite steckt in der Erde
    const w=o.schief*o.sf+o.a*.5,si=sin(w);achse.set(cos(o.richt),0,-sin(o.richt));qT.setFromAxisAngle(achse,w);qY.setFromAxisAngle(OBEN,o.w);auf0.copy(OBEN).applyQuaternion(qT);hilf.quaternion.copy(qT).multiply(qY);const h=1.27*o.gr,mitte=.55*si;hilf.position.set(o.x+auf0.x*h*(1-mitte),o.b+o.y+auf0.y*h+.64*o.gr*abs(si)*(1-o.sinkt)-.06*o.sf,o.z+auf0.z*h*(1-mitte));}
   else if(abs(o.a)>.001){const h=SEIL*.9;hilf.position.x+=sin(o.w)*sin(o.a)*h*.25;hilf.position.z+=cos(o.w)*sin(o.a)*h*.25;}
   hilf.scale.setScalar(o.z0==='weg'?0:o.gr);hilf.updateMatrix();netz.setMatrixAt(i,hilf.matrix);
   if(o.z0==='steht'||o.z0==='faellt'){hilf.rotation.set(0,o.w,0);const h=(o.los+=.35);hilf.position.y+=h;if(h>14)hilf.scale.setScalar(0);}else{o.los=0;const k=hilf.scale.x?1:0;hilf.scale.set(k,k,k);}hilf.updateMatrix();seile.setMatrixAt(i,hilf.matrix);
   const e=o.z0==='steht'||o.z0==='steigt'?o.sf:0;hilf.position.set(o.x,o.b-.02,o.z);hilf.rotation.set(0,o.w*3,0);hilf.scale.set(o.gr*(.6+.4*e),o.gr*e,o.gr*(.6+.4*e));if(e<.01)hilf.scale.setScalar(0);hilf.updateMatrix();wall.setMatrixAt(i,hilf.matrix);}
  netz.instanceMatrix.needsUpdate=seile.instanceMatrix.needsUpdate=wall.instanceMatrix.needsUpdate=true;}
 function leer(){ziel=brand=0;if(u)u.an.value=0;for(const o of gl){o.z0='weg';o.y=SEIL;o.a=o.v=o.sf=0;}if(netz)netz.visible=seile.visible=wall.visible=false;}
 function probe(an){if(netz)netz.visible=seile.visible=wall.visible=an;if(!an)leer();}
 const boden=o=>o.b=bod(OX+o.x,OZ+o.z);
 // Die Randglocken senken sich eine nach der anderen aus den Wolken
 function herab(){gl.slice(0,RAND).forEach((o,i)=>{boden(o);const n=(i*3)%RAND;Object.assign(o,{z0:'senkt',t:-n*.30,y:SEIL,zy:3.1+.9*random(),a:0,v:0});});}
 // Sie schlagen mit ihr
 function laeuten(k=1){for(const o of gl)if(o.z0==='haengt'||o.z0==='steht')o.v+=(o.z0==='steht'?.5:1.2)*k*(random()<.5?-1:1);}
 // Vor der dritten Gestalt reißen die Seile, n Glocken auf einmal
 function stuerzen(n){const l=gl.filter(o=>o.rand&&(o.z0==='haengt'||o.z0==='senkt'));for(const o of l.slice(0,n))Object.assign(o,{z0:'faellt',t:0,v0:0,ruhig:true});}
 // Angriff: Eine Glocke fällt in ihr Zeichen und bleibt eine Weile stehen
 function glocke(x,z,s,T0,bleibt=9){if(api.versperrt(x,z))return;const o=gl.find(o=>!o.rand&&o.z0==='weg');if(!o)return;Object.assign(o,{x:x-OX,z:z-OZ,z0:'wartet',t:-(T0-.34),y:SEIL,s,bleibt,a:0,v:0,sf:0,w:random()*6.3});boden(o);kreis(x,z,1.75,T0,()=>{treffe(x,z,1.75,s);},['bruch','geluebde']);}
 const stehende=()=>gl.filter(o=>!o.rand&&o.z0==='steht').map(o=>[OX+o.x,OZ+o.z]);
 function weg(){for(const o of gl)if(!o.rand&&o.z0!=='weg'){o.z0='steigt';o.t=0;}}
 function tick(dt,q){uhr+=dt;if(!netz)return;let da=false;brand+=max(-dt*.6,min(dt*.32,ziel-brand));u.an.value=brand;
  for(const o of gl){if(o.z0==='weg')continue;da=true;o.t+=dt;
   if(o.z0==='senkt'){if(o.t>0){const k=glatt(o.t/1.5);o.y=SEIL+(o.zy-SEIL)*k;if(o.t>1.5){o.z0='haengt';o.v=.35;if(random()<.6)api.klang2('ysolde_glocke',.16,OX+o.x,OZ+o.z);}}}
   else if(o.z0==='wartet'){if(o.t>0){const k=min(1,o.t/.34);o.y=SEIL*(1-k*k);if(k>=1)auf(o,.8);}}
   else if(o.z0==='faellt'){o.v0+=dt*22;o.y-=o.v0*dt;if(o.y<=0){o.y=0;auf(o,1);}}
   else if(o.z0==='steht'){const d=hypot(q.x-OX-o.x,q.z-OZ-o.z);if(d<1.05)api.stoss({x:OX+o.x+.013,z:OZ+o.z-.02},.4);if(!o.rand&&o.t>o.bleibt){o.z0='steigt';o.t=0;}}
   else if(o.z0==='steigt'){o.y=SEIL*glatt(o.t/1.2);if(o.t>1.2){o.z0='weg';o.y=SEIL;}}
   o.sf+=((o.z0==='steht'?1:0)-o.sf)*min(1,dt*(o.z0==='steht'?13:3));if(o.sf<.002)o.sf=0;
   const steif=o.z0==='steht'?60:16;o.v+=(-steif*o.a)*dt;o.v*=Math.exp(-dt*(o.z0==='steht'?5:.7));o.a+=o.v*dt;if(o.z0==='haengt')o.a+=.0006*sin(uhr*1.3+o.w);}
  netz.visible=seile.visible=wall.visible=da;if(da)legen();}
 function auf(o,k){{const l=random()<.4;o.schief=l?1.30+.15*random():.24+.30*random();o.sinkt=l?.30:.55;o.richt=l?PI+(random()-.5)*2.2:random()*6.3;}o.z0='steht';o.y=0;o.t=0;o.v=1.1*(random()<.5?-1:1);const x=OX+o.x,z=OZ+o.z;api.klang2('ysolde_glocke',.55*k,x,z);api.beben(.16*k);api.wirbel?.(x,o.b,z,12,1.3);if(!o.rand)api.einschlag?.(x,o.b,z,1.3);if(brand>.2)api.gluehen?.(x,z,8);}
 return {bauen,leer,probe,tick,herab,laeuten,stuerzen,glocke,stehende,weg,feuer:v=>ziel=v,get da(){return gl.some(o=>o.rand&&o.z0!=='weg');}};
}
// ---------- Ihr eigener Wandel: Risse im Gewand, dann brechen die ersten Schwingen aus dem Rücken ----------
export function wandel(T){
 const fl=[];let an=null;
 function schwingen(e,knochen){if(e.g.userData.fl82?.[0]?.parent)return e.g.userData.fl82;const R=SCHWINGE.rueck,b=knochen(e,'spine_03');if(!R||!b||!SCHWINGE.teile)return null;
  const f=R.hoch/SCHWINGE.hoch,basis=new T.Group();basis.name='Schwingen';basis.matrixAutoUpdate=false;basis.matrix.copy(R.inv).multiply(new T.Matrix4().makeTranslation(R.wo.x,R.wo.y+R.hoch*.075,R.wo.z-R.hoch*.045));b.add(basis);
  return e.g.userData.fl82=SCHWINGE.teile.map((q,i)=>{const m=new T.Mesh(q,SCHWINGE.stoff);m.position.set((i?-1:1)*R.breit*.16,0,0);m.userData.f=f;m.userData.ohneSchatten82=true;m.frustumCulled=false;m.visible=false;basis.add(m);return m;});}
 // k: 0 keine, 1 voll. schlag: -1 weit ausgeholt, 1 nach vorn geschlagen
 function stellen(e,knochen,k,uhr,schlag=0){const l=k>.01?schwingen(e,knochen):e.g.userData.fl82;if(!l)return;l.forEach((m,i)=>{const s=i?-1:1;m.visible=k>.01;if(!m.visible)return;const w=.05*Math.sin(uhr*1.7+i*.4)+.03*Math.sin(uhr*4.3+i);m.scale.setScalar(m.userData.f*(.12+.60*k));m.rotation.set(-.25*(1-k)+.10*schlag,s*(-.45*(1-k)+w-.55*schlag),s*(-.55*(1-k)+.40*k+w*.6-.22*schlag),'YXZ');});}
 return {stellen};
}
