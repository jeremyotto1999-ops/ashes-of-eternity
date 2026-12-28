// Lebendiges Feuer am Streitross (seit V. 0.9.73): Mähne und Schweif sind keine Streifen mehr, sondern viele einzelne Flammenzungen, Funken und Rauch.
// Jede Zunge wächst aus einem Punkt am Hals oder Schweif, züngelt, reißt ab und verglimmt. Im Galopp legt der Fahrtwind sie nach hinten.
// Seit V. 0.9.73 schwelt dasselbe Feuer aus Kragen und Schultern des Hohlen Anführers.
// Alle zusammen brauchen einen Zeichenaufruf. Die Ankerpunkte stammen aus dem Modell selbst (alte Streifen mit U über 1.2).
const ANKER={kamm:[],schweif:[]},{sin,cos,min,max,floor,hypot}=Math,ROSSE=4,ZUNGEN=72,FUNKEN=12,RAUCH=8,JE=ZUNGEN+FUNKEN+RAUCH;
const zu=(i,k)=>{const s=sin(i*127.1+k*311.7+.5)*43758.5453;return s-floor(s);};
// Beim Laden: Ankerpunkte im Raum ihres Knochens merken und die Papierstreifen aus dem Netz nehmen (auch aus dem Schatten)
export function feuerMerken(T,wurzel){wurzel.traverse(o=>{if(!o.isSkinnedMesh)return;const g=o.geometry,u=g.attributes.uv,p=g.attributes.position,si=g.attributes.skinIndex,sw=g.attributes.skinWeight,ix=g.index;if(!ix)return;const rest=[],paar=new Map();let n=0;
  for(let i=0;i<ix.count;i+=3){const d=[ix.getX(i),ix.getX(i+1),ix.getX(i+2)];if(u.getX(d[0])<=1.2){rest.push(...d);continue;}n++;for(const [a,b] of [[0,1],[1,2],[2,0]])if(u.getY(d[a])<.02&&u.getY(d[b])<.02&&d[a]!==d[b])paar.set(min(d[a],d[b])+'-'+max(d[a],d[b]),[d[a],d[b]]);}
  if(!n)return;const v=new T.Vector3(),w=new T.Vector3();ANKER.kamm.length=ANKER.schweif.length=0;
  for(const [a,b] of paar.values()){v.fromBufferAttribute(p,a).add(w.fromBufferAttribute(p,b)).multiplyScalar(.5);const W=['getX','getY','getZ','getW'];let k=0;for(let c=1;c<4;c++)if(sw[W[c]](a)>sw[W[k]](a))k=c;const bi=si[W[k]](a),name=o.skeleton.bones[bi].name,ruhe=v.clone().applyMatrix4(o.bindMatrix),l=ruhe.clone().applyMatrix4(o.skeleton.boneInverses[bi]);(/schweif/.test(name)?ANKER.schweif:ANKER.kamm).push({name,l,ruhe});}
  ANKER.schweif.sort((a,b)=>b.ruhe.y-a.ruhe.y);ANKER.kamm.sort((a,b)=>b.ruhe.y+b.ruhe.z-a.ruhe.y-a.ruhe.z);const I=ix.array.constructor;g.setIndex(new T.BufferAttribute(new I(rest),1));});}
export function feuerBauen(T,{scene,figur}){
 const N=ROSSE*JE,geo=new T.InstancedBufferGeometry();geo.setAttribute('position',new T.Float32BufferAttribute([-1,0,0,1,0,0,1,1,0,-1,1,0],3));geo.setIndex([0,1,2,0,2,3]);geo.instanceCount=0;
 const A=['ort','zug','werte'].map(n=>{const a=new T.InstancedBufferAttribute(new Float32Array(N*4),4);a.setUsage(T.DynamicDrawUsage);geo.setAttribute(n,a);return a;});
 // Rauschen, das sich nahtlos wiederholt
 const G=64,d=new Uint8Array(G*G*4),netz=k=>{const a=Array.from({length:k*k},()=>Math.random());return (x,y)=>{x*=k;y*=k;const i=floor(x),j=floor(y),f=x-i,h=y-j,s=f*f*(3-2*f),t=h*h*(3-2*h),q=(m,n)=>a[(n%k)*k+m%k];return (q(i,j)*(1-s)+q(i+1,j)*s)*(1-t)+(q(i,j+1)*(1-s)+q(i+1,j+1)*s)*t;};},r1=[netz(4),netz(8),netz(16)],r2=[netz(8),netz(16),netz(32)];
 for(let y=0;y<G;y++)for(let x=0;x<G;x++){const i=(y*G+x)*4,u=x/G,v=y/G,m=l=>255*(l[0](u,v)*.52+l[1](u,v)*.31+l[2](u,v)*.17);d[i]=m(r1);d[i+1]=m(r2);d[i+3]=255;}
 const bild=new T.DataTexture(d,G,G);bild.wrapS=bild.wrapT=T.RepeatWrapping;bild.magFilter=T.LinearFilter;bild.minFilter=T.LinearMipmapLinearFilter;bild.generateMipmaps=true;bild.needsUpdate=true;
 const stoff=new T.ShaderMaterial({name:'Rossfeuer',uniforms:{bild:{value:bild},zeit:{value:0}},transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation,
  vertexShader:`attribute vec4 ort,zug,werte;varying vec2 q;varying vec4 vW;void main(){q=position.xy;vW=werte;vec4 mv=viewMatrix*vec4(ort.xyz,1.);vec3 z=(viewMatrix*vec4(zug.xyz,0.)).xyz;float l=length(z.xy);vec2 d=l>.001?z.xy/l:vec2(0.,1.);
   if(werte.x>1.5)mv.xy+=vec2(q.x,q.y*2.-1.)*ort.w;else mv.xyz+=vec3(vec2(-d.y,d.x)*q.x*zug.w,0.)+(q.y-(werte.x>.5?.5:.10))*vec3(d*max(l,ort.w*.55),z.z);mv.z+=.05;gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform sampler2D bild;uniform float zeit;varying vec2 q;varying vec4 vW;void main(){float art=vW.x,s=vW.y,t=vW.z,k=vW.w;if(k<.01)discard;
   if(art>1.5){vec2 p=vec2(q.x,q.y*2.-1.);float r=dot(p,p),n=texture2D(bild,p*.22+vec2(s*3.7,s-t*.25)).r;float a=(1.-r)*smoothstep(.36,.72,n+.18*(1.-r))*k;if(a<.01)discard;gl_FragColor=vec4(vec3(.020,.015,.013)*a+vec3(.20,.03,.004)*a*(1.-t)*(1.-t)*n,a*.75);return;}
   if(art>.5){float a=max(0.,1.-abs(q.x))*smoothstep(0.,.7,q.y)*smoothstep(1.,.86,q.y)*k;gl_FragColor=vec4(vec3(1.3,.42,.06)*a,a*.4);return;}
   float y=q.y,n1=texture2D(bild,vec2(s*7.3+q.x*.10,y*.34-zeit*.85+s*3.)).r-.5,n2=texture2D(bild,vec2(q.x*.30+s*5.1,y*.42-zeit*1.25+s*9.)).g;
   float x=q.x+n1*2.1*y*(.4+y)+sin(y*5.+s*40.+zeit*6.)*.14*y,w=pow(smoothstep(0.,.30,y),.6)*pow(max(0.,1.-y),.72)*.92+.001,f=1.-abs(x)/w;
   f-=(n2-.22)*(.75+1.5*y+1.7*t*t);float a=smoothstep(.0,.22,f)*k;if(a<.012)discard;
   float h=clamp(f*1.05*(1.12-.80*y)-.55*t,0.,1.);vec3 c=mix(vec3(.26,.016,.002),vec3(.95,.17,.012),smoothstep(.02,.34,h));c=mix(c,vec3(1.22,.60,.10),smoothstep(.26,.66,h));gl_FragColor=vec4(c*a,a*(.62+.25*h));}`});
 const m=new T.Mesh(geo,stoff);m.name='Rossfeuer';m.frustumCulled=false;m.renderOrder=5;m.visible=false;scene.add(m);
 // Kragen und Schultern des Hohlen: Punkte auf der Linie von Schulter zu Schulter, leicht hinter dem Hals
 const schultern=(b,w)=>{const l=[];w.updateWorldMatrix(true,true);const hol=n=>b[n]&&new T.Vector3().setFromMatrixPosition(b[n].matrixWorld),br=b.spine_03,a=hol('upperarm_l'),c=hol('upperarm_r'),h=hol('neck_01');if(!br||!a||!c||!h)return l;const zu=br.matrixWorld.clone().invert(),hoch=h.y-new T.Vector3().setFromMatrixPosition(br.matrixWorld).y,m=a.clone().lerp(c,.5);
  for(const t of [.08,.26,.40,.5,.60,.74,.92]){const p=a.clone().lerp(c,t);p.y+=(h.y-m.y)*(1-Math.abs(t-.5)*1.7)+hoch*.18;l.push({name:'spine_03',l:p.applyMatrix4(zu)});}return l;};
 const merk=new WeakMap(),v=new T.Vector3(),z=new T.Vector3(),o=new T.Vector3();
 // l: lebende und eben gefallene Rösser. Stärke 1 im Leben, nach dem Fall sinkt das Feuer in sich zusammen
 function tick(dt,uhr,l,ort){let n=0;stoff.uniforms.zeit.value=uhr;for(const e of l){if(e.art82==='streitross'&&!ANKER.kamm.length)continue;if(n+JE>N)break;let q=merk.get(e);const w=figur(e.g)||q?.w;if(!w||!w.parent||e.life>0&&!e.g.visible||hypot(w.position.x-ort.x,w.position.z-ort.z)>30)continue;
   if(!q||q.w!==w){const b={};w.traverse(k=>{if(k.isBone)b[k.name]=k;});q={w,b,k:0,v:new T.Vector3(),alt:w.position.clone(),hohl:e.art82==='hohler'};q.L=q.hohl?schultern(b,w):[...ANKER.kamm,...ANKER.schweif];q.K=q.hohl?q.L.length:ANKER.kamm.length;q.P=q.L.map(()=>new T.Vector3());merk.set(e,q);}
   q.k+=((e.life>0?1:0)-q.k)*(1-Math.exp(-dt*(e.life>0?3:1.5)));if(q.k<.03)continue;
   z.subVectors(w.position,q.alt).divideScalar(max(.001,dt));if(z.lengthSq()>900)z.set(0,0,0);q.v.lerp(z,1-Math.exp(-dt*7));q.alt.copy(w.position);
   const {L,K}=q,S=L.length-K,hohl=q.hohl,kraft=hohl?(e.n82?.zwei?1:.72):1;if(K<2)continue;L.forEach((a,i)=>q.b[a.name]&&q.P[i].copy(a.l).applyMatrix4(q.b[a.name].matrixWorld));
   const lauf=min(1,hypot(q.v.x,q.v.z)/12);
   for(let i=0;i<JE;i++){const h=zu(i,1),art=i<ZUNGEN?0:i<ZUNGEN+FUNKEN?1:2,dauer=art===0?.38+.34*h:art===1?.7+.6*h:1.0+.7*h,c=uhr/dauer+zu(i,2)*9,runde=floor(c),t=c-runde,g=j=>zu(i+(runde%97)*3.7,j),hinten=!hohl&&(art===0?i%2>0:g(9)<.4),f=art===0?((i*.618+g(3)*.10)%1):g(3);
    // Punkt auf der Linie der Anker, zwischen zweien gemischt
    const a0=hinten?K:0,m0=hinten?S:K,x=f*(m0-1),j=min(m0-2,floor(x));o.copy(q.P[a0+j]).lerp(q.P[a0+j+1],x-j);const weit=hinten?.055+.05*f:.035;o.x+=(g(4)-.5)*2*weit;o.z+=(g(5)-.5)*2*weit;o.y+=(g(6)-.5)*weit;
    v.set(0,hinten?.52:1,0).addScaledVector(q.v,-(hinten?.09:.105));if(hinten){z.subVectors(q.P[K+min(S-1,j+2)],q.P[K+max(0,j-1)]);const zl=z.length()||1;v.addScaledVector(z,1.35/zl);}v.x+=sin(uhr*2.1+i)*.16+.16;v.z+=cos(uhr*1.7+i*2.)*.12;
    const mass=hohl?1.35:1,gr=mass*(art===0?(hinten?.40-.10*f:.30+.16*sin(f*3.1))*(.62+.76*g(7)):art===1?.10:.16+.14*g(7));
    if(art===0){const st=min(1,t*5)*(1-t*t*t)*q.k*kraft;v.multiplyScalar(gr*(.75+.6*t)*(1+.35*lauf)*(.4+.6*q.k));o.addScaledVector(v,t*t*.75);A[0].setXYZW(n,o.x,o.y,o.z,gr);A[1].setXYZW(n,v.x,v.y,v.z,gr*(.40-.14*t));A[2].setXYZW(n,0,h,t,st);}
    else{const s=t*dauer;o.x+=v.x*s*.7+sin(s*7+i)*.07*s;o.y+=(.55+.7*g(8))*s*(art===1?1.5:.9);o.z+=v.z*s*.7+cos(s*6+i)*.07*s;A[0].setXYZW(n,o.x,o.y,o.z,gr*(art===2?.8+1.5*t:1));A[1].setXYZW(n,v.x*.05,.05+.03*g(8),v.z*.05,.011);A[2].setXYZW(n,art,h,t,art===1?min(1,t*8)*(1-t)*q.k:min(1,t*4)*(1-t)*.62*q.k);}
    n++;}}
  geo.instanceCount=n;m.visible=n>0;if(n)for(const a of A)a.needsUpdate=true;}
 function probe(an,p){m.visible=an;if(!an){geo.instanceCount=0;return;}geo.instanceCount=3;for(let i=0;i<3;i++){A[0].setXYZW(i,p.x,p.y+.3,p.z,.2);A[1].setXYZW(i,0,.2,0,.1);A[2].setXYZW(i,i,.4,.3,.5);}for(const a of A)a.needsUpdate=true;}
 return {tick,probe,netz:m};}
