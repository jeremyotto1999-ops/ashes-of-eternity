// Startbildschirm (ab V. 0.9.37): Die Gekrönte vor dem Mond. Das Bild und seine Tiefe sind selbst in Blender gerendert.
// Eine einzige kleine Zeichnung legt darüber: Raumtiefe, ziehenden Dunst, flackernde Kerzen, wehende Fahnen und Glut.
// Variante a: Ruine unter dem Mond. Variante b: Thron im zerbrochenen Kirchenschiff (?start=b oder im TEST-Bereich der Einstellungen).
// Sobald das Spiel lädt, wird alles wieder freigegeben. Vergleich mit dem bisherigen Bild: ?start=alt
const SUCHE=new URLSearchParams(location.search).get('start'),MERK='aoeStartbild82';
export const START_NEU=SUCHE!=='alt';
const BILDER={
 a:{name:'Ruine unter dem Mond',mitte:.70,mond:[.7435,.245],fahnen:[[.095,.20,.19,.66],[.315,.462,.36,.70],[.955,.19,1.01,.62]]},
 b:{name:'Thron im Kirchenschiff',mitte:.76,mond:[.77,.22],fahnen:[[.03,.10,.168,.66],[.503,.28,.52,.66],[.865,.28,.90,.66]]}
};
const CSS=`
#menu.screen,#menu.screen[data-page59=home]{background:#0a080c!important}
#menu>canvas.start82{position:absolute;inset:0;width:100%;height:100%;z-index:-1;pointer-events:none}
#menu>.start82bild{position:absolute;inset:0;z-index:-2;pointer-events:none;background-size:cover}
#menu:before{display:none!important}
#menuAsh{display:none!important}
#menu.screen[data-page59=home]{padding:max(clamp(14px,6vh,44px),env(safe-area-inset-top)) max(24px,env(safe-area-inset-right)) max(clamp(12px,4.6vh,34px),env(safe-area-inset-bottom)) max(clamp(26px,4.6vw,64px),env(safe-area-inset-left));gap:0 24px}
#menu[data-page59=home] h1{align-self:start;color:#e9dfce;text-shadow:0 0 28px #000,0 2px 3px #000}
#menu[data-page59=home] h1 span{font:400 clamp(14px,4.5vh,25px)/1 'Pirata One',Georgia,serif;letter-spacing:.34em;color:#b9a9a4;margin:0 0 clamp(1px,.8vh,6px) .14em}
#menu[data-page59=home] h1 strong{font:400 clamp(46px,17.6vh,112px)/.86 'Pirata One',Georgia,serif;letter-spacing:.015em;background:linear-gradient(180deg,#fbf3e2 8%,#cdbfae 46%,#8d7770 78%,#a2292d 104%);-webkit-background-clip:text;background-clip:text;color:transparent;text-shadow:none;filter:drop-shadow(0 3px 2px #000) drop-shadow(0 0 22px rgba(0,0,0,.8));padding:0 .08em .06em 0}
#menu[data-page59=home] #home59{align-self:start;justify-self:start;text-align:left;padding:0;margin-top:clamp(3px,1.6vh,12px)}
#menu[data-page59=home] #home59 .eyebrow59{display:none}
#menu[data-page59=home] #home59 p{font:italic clamp(12px,3.6vh,17px)/1.3 Georgia,serif;color:#cabdb4;text-shadow:0 1px 5px #000;margin:0;display:flex;align-items:center;gap:12px}
#menu[data-page59=home] #home59 p::before{content:'';flex:none;width:clamp(24px,4vw,44px);height:1px;background:linear-gradient(90deg,#b3262c,transparent)}
#menu[data-page59=home] #fullscreen82,#menu[data-page59=home] #vollbild82{background:rgba(23,19,22,.6)!important;border-color:#ffffff2b!important;border-radius:3px}
#menu[data-page59=home] #save59{font:clamp(11.5px,3.1vh,14px)/1.35 Georgia,serif;color:#a89c96;text-shadow:0 1px 4px #000;margin:clamp(3px,1.4vh,10px) 0 0!important;padding:0;text-align:left;justify-content:flex-start!important}
#menu[data-page59=home] #menuFooter{align-self:end;justify-content:flex-end;gap:clamp(5px,1.9vh,10px);max-width:min(330px,40vw);width:100%;margin-bottom:clamp(2px,1.2vh,10px)}
#menu[data-page59=home] #menuFooter button{min-height:clamp(42px,12.4vh,54px)!important;display:flex;align-items:center;padding:4px 18px;border:1px solid #ffffff1f!important;border-left:3px solid #6d5f5c!important;border-radius:3px;background:linear-gradient(95deg,rgba(23,19,22,.86),rgba(23,19,22,.46))!important;color:#e6dbd0;font:400 clamp(17px,5.2vh,24px)/1 'Pirata One',Georgia,serif;letter-spacing:.025em;text-shadow:0 1px 3px #000}
#menu.screen[data-page59=home] #menuFooter:not(:has(#continue:not(.hide))) #new59,#menu.screen[data-page59=home] #menuFooter #continue:not(.hide),#menu.screen[data-page59=class] #menuFooter #start{border-color:#a5534c!important;border-left-color:#d8463f!important;background:linear-gradient(95deg,#74161a 0,#4b1014 62%,rgba(45,10,15,.72))!important;color:#fff0dc;box-shadow:0 5px 26px rgba(0,0,0,.5),inset 0 0 26px rgba(255,90,60,.09)}
#menu[data-page59=home] #menuFooter button:active{filter:brightness(1.4)}
#menu[data-page59=home] #menuFooter button:focus-visible{outline:2px solid #d8a06a;outline-offset:2px}
#menu.screen[data-page59=home]>h1+div{position:absolute;left:auto;top:auto;right:max(20px,env(safe-area-inset-right));bottom:max(9px,calc(env(safe-area-inset-bottom) + 2px));margin:0;padding:0;width:auto;font:11px/1.2 Georgia,serif;letter-spacing:.07em;color:#b3a6a2;text-shadow:0 1px 3px #000,0 0 8px #000;z-index:2}
#menu.screen[data-page59=class]{background:#0a080c!important}
#menu.screen[data-page59=home] #save59 button{background:rgba(23,19,22,.62)!important;border:1px solid #ffffff22!important;border-radius:3px;color:#cfc3b8!important;font:clamp(12px,3.4vh,14px) Georgia,serif;min-height:clamp(30px,8.6vh,36px)}
#menu.screen[data-page59=home] #save59 button[aria-pressed=true]{border-color:#a5534c!important;color:#fbe6cf!important}
#menu[data-page59=class] #portrait{background:radial-gradient(ellipse 62% 60% at 50% 56%,rgba(128,96,150,.34),rgba(110,22,26,.20) 52%,transparent 76%)!important}
#menu[data-page59=class] #homeBack59{background:rgba(23,19,22,.8)!important;border:1px solid #ffffff22!important;border-radius:3px}
#menu.screen[data-page59=class] #selection #classes .class{background:rgba(23,19,22,.74);border:1px solid #ffffff1c;border-left:3px solid #6d5f5c;border-radius:3px}
#menu.screen[data-page59=class] #selection #classes .class.selected{background:linear-gradient(100deg,#64161a,#2e0f13)!important;border-color:#a5534c!important;border-left-color:#d8463f!important}
body:has(#menu:not(.hide)) #settingsPanel{background:rgba(8,6,9,.78)!important}
body:has(#menu:not(.hide)) #settingsPanel .settingsInner{background:linear-gradient(150deg,#1e181c,#141115 55%,#0f0d10)!important;border:1px solid #6b5535!important;box-shadow:0 0 0 3px #0a090b,0 0 0 4px #3a2e1f,0 24px 80px #000,inset 0 0 70px rgba(120,16,20,.13)!important}
/* Mit Spielständen: Helden als Raster, darunter Fortsetzen über die ganze Breite, Neues Spiel und Einstellungen nebeneinander. So passt alles ab 320 Punkten Höhe. */
#menu.screen[data-page59=home]:has(#continue:not(.hide)){grid-template-columns:min(410px,49vw) minmax(0,1fr)!important;grid-template-rows:auto auto 1fr!important}
#menu[data-page59=home]:has(#continue:not(.hide)) #home59{width:100%;justify-self:stretch}
#menu.screen[data-page59=home]:has(#continue:not(.hide)) #save59{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));gap:clamp(5px,1.6vh,8px)!important;width:100%;max-width:none;margin-top:clamp(5px,2.4vh,14px)!important}
#menu.screen[data-page59=home] #save59[data-zahl="1"]{grid-template-columns:minmax(0,1fr)!important}
#menu.screen[data-page59=home] #save59:is([data-zahl="5"],[data-zahl="6"],[data-zahl="7"]){grid-template-columns:repeat(3,minmax(0,1fr))!important}
#menu.screen[data-page59=home] #save59 button{display:flex!important;align-items:center;justify-content:space-between;gap:6px;width:100%!important;min-width:0;min-height:clamp(36px,11vh,46px)!important;margin:0!important;padding:3px 10px!important;text-align:left;background:rgba(23,19,22,.80)!important;border-left:3px solid #6d5f5c!important}
#menu.screen[data-page59=home] #save59 button b{font:400 clamp(14px,4.3vh,18px)/1.05 'Pirata One',Georgia,serif;letter-spacing:.02em;min-width:0;overflow:hidden;text-overflow:ellipsis;white-space:nowrap}
#menu.screen[data-page59=home] #save59 button small{flex:none;font:clamp(10.5px,2.9vh,12.5px)/1.1 Georgia,serif;color:#a89c96;pointer-events:none}
#menu.screen[data-page59=home] #save59:is([data-zahl="5"],[data-zahl="6"],[data-zahl="7"]) button{flex-direction:column;align-items:flex-start;justify-content:center;gap:1px;padding:2px 8px!important}
#menu.screen[data-page59=home] #save59 button[aria-pressed=true]{border-left-color:#d8463f!important;background:linear-gradient(95deg,rgba(100,22,26,.86),rgba(46,15,19,.80))!important}
#menu.screen[data-page59=home] #save59 button[aria-pressed=true] small{color:#dcb9a4}
#menu.screen[data-page59=home]:has(#continue:not(.hide)) #menuFooter{display:grid!important;grid-template-columns:repeat(2,minmax(0,1fr));max-width:none!important;width:100%}
#menu.screen[data-page59=home]:has(#continue:not(.hide)) #menuFooter #continue{grid-column:1/-1}
#menu.screen[data-page59=home]:has(#continue:not(.hide)) #menuFooter button{width:100%;min-width:0;padding:4px 14px}
@media(max-width:720px){#menu.screen[data-page59=home] #save59 button{flex-direction:column;align-items:flex-start;justify-content:center;gap:1px}#menu.screen[data-page59=home] #save59 button b{max-width:100%}}
@media(max-width:600px){#menu[data-page59=class] #classStats59{display:none}}
@media(max-height:345px){#menu[data-page59=home]:has(#continue:not(.hide)) #home59 p{display:none}#menu.screen[data-page59=home]{row-gap:0}#menu.screen[data-page59=home] #menuFooter button{min-height:38px!important}#menu[data-page59=home]:has(#continue:not(.hide)) h1 strong{font-size:44px}}
#start82wahl{display:flex;flex-wrap:wrap;align-items:center;justify-content:center;gap:6px;font:12px Georgia,serif;color:#b9ab96;margin:6px 0}
#start82wahl button{font:12px Georgia,serif;padding:7px 11px;min-height:36px;border-radius:3px;border:1px solid #ffffff22;background:#1a171b;color:#d9cfba}
#start82wahl button[aria-pressed=true]{background:#5d171b;border-color:#c9a25d;color:#fbe9c6}
`;
const RAUM=`precision mediump float;varying vec2 q;uniform sampler2D bild,tief,rau;uniform vec4 lage;uniform vec2 blick,mond;uniform float zeit,dunkel,an,seite;uniform vec4 f0,f1,f2;
float fahne(vec4 k,vec2 u){float o=smoothstep(k.x-.012,k.x+.006,u.x)*(1.-smoothstep(k.z-.006,k.z+.012,u.x))*step(k.y,u.y)*(1.-smoothstep(k.w,k.w+.06,u.y));return o*(u.y-k.y)/max(.01,k.w-k.y);}
void main(){
 vec2 u=lage.xy+q*lage.zw;float t=texture2D(tief,u).r;
 // Raumtiefe: Nahes bewegt sich mehr als Fernes
 vec2 v=u+blick*(.35-t)*.020;t=texture2D(tief,v).r;v=u+blick*(.35-t)*.020;
 float w=fahne(f0,v)+fahne(f1,v)+fahne(f2,v);float boe=.6+.4*sin(zeit*.31);v.x+=w*boe*(.0042*sin(zeit*1.15+v.y*9.+v.x*6.)+.0016*sin(zeit*2.7+v.y*23.));
 v=clamp(v,.002,.998);vec3 c=texture2D(bild,v).rgb;c*=c;
 // Kerzen flackern, jede für sich
 float warm=smoothstep(.02,.22,c.r-c.b*1.55)*smoothstep(.40,.62,v.y);vec2 z=floor(v*vec2(34.,13.));float eig=fract(sin(dot(z,vec2(12.98,78.23)))*437.5);
 float fl=.5*sin(zeit*7.3+eig*40.)+.3*sin(zeit*12.7+eig*90.)+.2*sin(zeit*3.1+eig*17.);c*=1.+warm*fl*.16;
 // Mondschein atmet
 float m=length((v-mond)*vec2(2.,1.));c+=vec3(.120,.075,.165)*exp(-m*3.6)*(.36+.09*sin(zeit*.42));
 // Dunst: zwei Schichten, weit hinten dichter, am Boden am dichtesten
 vec2 g=v*vec2(1.7,1.05);float a=texture2D(rau,g*.55+vec2(zeit*.0052,zeit*.0008)).r,b=texture2D(rau,g*1.25+vec2(-zeit*.0085,.37+zeit*.0014)).r,d=texture2D(rau,g*2.6+vec2(zeit*.013,.1)).r;
 float n=smoothstep(.36,.78,a*.55+b*.32+d*.13),tiefe=1.-smoothstep(.04,.52,t),bod=smoothstep(.22,.84,v.y);
 float nebel=n*(.10+.62*bod)*(.30+.70*tiefe);vec3 nf=mix(vec3(.060,.046,.082),vec3(.115,.082,.120),n);nf+=vec3(.16,.022,.018)*smoothstep(.42,.05,length((v-vec2(.74,.86))*vec2(1.6,1.)));
 c=mix(c,nf,nebel*.42);
 // Farben: Grau bleibt grau, Rot wird tief
 float l=dot(c,vec3(.3,.55,.15)),rot=clamp((c.r-max(c.g,c.b))/max(c.r,.001),0.,1.);float nah=smoothstep(.10,.24,t);c=mix(vec3(l),c,mix(1.02,.34,nah)*(1.-rot)+1.42*rot);l=max(l,.0001);c*=pow(l/.10,.26)*.98;c*=mix(1.,.90,rot);
 // Ruhiger Grund für die Schrift: sehr weich, kein Balken
 float s=smoothstep(.62,.0,q.x*seite+(1.-seite)*.0);c*=1.-.52*s*s;c*=1.-.34*pow(length((q-.5)*vec2(1.05,1.15))*1.25,3.);c*=1.-dunkel*.86;
 c=sqrt(max(c,0.));c+=(fract(sin(dot(gl_FragCoord.xy,vec2(12.9898,78.233)))*43758.5)-.5)/255.;gl_FragColor=vec4(c*an,1.);}`;
export function startbild({menue,einstellungen,test=false}){
 if(!START_NEU)return null;
 const stil=document.createElement('style');stil.textContent=CSS;document.head.append(stil);
 let art=SUCHE==='a'||SUCHE==='b'?SUCHE:(()=>{try{return test&&localStorage.getItem(MERK)==='b'?'b':'a';}catch{return 'a';}})();
 const grund=document.createElement('div');grund.className='start82bild';menue.append(grund);
 let G=null,wartet=false,zeit=0,an=0,dunkel=0,versuch=0;const blick=[0,0],ziel=[0,0];
 const pfad=(k,t='')=>new URL('../assets/start/'+k+t+'.webp',import.meta.url).href;
 function standbild(){grund.style.backgroundImage=`url("${pfad(art)}")`;grund.style.backgroundPosition=BILDER[art].mitte*100+'% 60%';}
 const holen=u=>new Promise((j,n)=>{const i=new Image();i.decoding='async';i.onload=()=>(i.decode?i.decode().catch(()=>{}):Promise.resolve()).then(()=>j(i));i.onerror=n;i.src=u;});
 function rauschen(){// weiches, kachelbares Rauschen, einmal gerechnet
  const N=128,o=new Uint8Array(N*N*4),w=new Float32Array(N*N);let s=77;const r=()=>((s=(Math.imul(s,1664525)+1013904223)>>>0)/4294967296);let summe=0;
  for(const [f,k] of [[4,.5],[8,.27],[16,.15],[32,.08]]){const g=Float32Array.from({length:f*f},r);summe+=k;for(let y=0;y<N;y++)for(let x=0;x<N;x++){const a=x/N*f,b=y/N*f,i=Math.floor(a),j=Math.floor(b),u=a-i,v=b-j,h=u*u*(3-2*u),q=v*v*(3-2*v),z=(x,y)=>g[(y%f)*f+x%f];w[y*N+x]+=k*((z(i,j)*(1-h)+z(i+1,j)*h)*(1-q)+(z(i,j+1)*(1-h)+z(i+1,j+1)*h)*q);}}
  for(let i=0;i<N*N;i++){o[i*4]=o[i*4+1]=o[i*4+2]=w[i]/summe*255;o[i*4+3]=255;}return [N,o];}
 async function bauen(){
  if(G||wartet||performance.now()<versuch)return;wartet=true;const k=art;
  try{const [bild,tief]=await Promise.all([holen(pfad(k)),holen(pfad(k,'-tiefe'))]);if(k!==art||!offen){return;}
   const c=document.createElement('canvas');c.className='start82';const g=c.getContext('webgl',{alpha:false,antialias:false,depth:false,stencil:false,powerPreference:'low-power'});if(!g)throw Error('kein WebGL');
   const prog=(v,f)=>{const p=g.createProgram();for(const [t,s] of [[g.VERTEX_SHADER,v],[g.FRAGMENT_SHADER,f]]){const h=g.createShader(t);g.shaderSource(h,s);g.compileShader(h);if(!g.getShaderParameter(h,g.COMPILE_STATUS))throw Error(g.getShaderInfoLog(h)||'Shader');g.attachShader(p,h);}g.linkProgram(p);if(!g.getProgramParameter(p,g.LINK_STATUS))throw Error(g.getProgramInfoLog(p)||'Programm');const o=new Map();return {p,ort:n=>{if(!o.has(n))o.set(n,g.getUniformLocation(p,n));return o.get(n);}};};
   const raum=prog('attribute vec2 e;varying vec2 q;void main(){q=vec2(e.x*.5+.5,.5-e.y*.5);gl_Position=vec4(e,0.,1.);}',RAUM);
   const glut=prog(`attribute vec4 e;uniform float zeit,an;uniform vec2 mass;varying float h;varying float r;void main(){float t=fract(e.x+zeit*(.018+.030*e.z)),x=e.y+.045*sin(zeit*(.3+e.w*.6)+e.x*30.)+t*.10*(e.w-.3),y=-1.06+2.1*t;h=(.35+.65*abs(sin(zeit*(1.+e.w*2.)+e.x*50.)))*smoothstep(0.,.12,t)*(1.-smoothstep(.45,.95,t))*an;r=e.w;gl_Position=vec4(x*2.-1.,y,0.,1.);gl_PointSize=(1.6+5.*e.z*e.z)*mass.x;}`,
    'precision mediump float;varying float h,r;void main(){float d=length(gl_PointCoord-.5)*2.,a=exp(-d*d*3.4)*(1.-smoothstep(.7,1.,d))*h;gl_FragColor=vec4(mix(vec3(1.,.24,.06),vec3(.95,.52,.24),r)*a,0.);}');
   const puffer=d=>{const b=g.createBuffer();g.bindBuffer(g.ARRAY_BUFFER,b);g.bufferData(g.ARRAY_BUFFER,new Float32Array(d),g.STATIC_DRAW);return b;};
   const voll=puffer([-1,-1,3,-1,-1,3]),N=46,punkte=[];for(let i=0;i<N;i++){const x=Math.random();punkte.push(Math.random(),i%3?.42+.62*x:x,Math.random(),Math.random());}const funken=puffer(punkte);
   const tex=(nr,f,wieder,fein)=>{const t=g.createTexture();g.activeTexture(g.TEXTURE0+nr);g.bindTexture(g.TEXTURE_2D,t);f();const w=wieder?g.REPEAT:g.CLAMP_TO_EDGE;g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_S,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_WRAP_T,w);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MAG_FILTER,g.LINEAR);if(fein)g.generateMipmap(g.TEXTURE_2D);g.texParameteri(g.TEXTURE_2D,g.TEXTURE_MIN_FILTER,fein?g.LINEAR_MIPMAP_LINEAR:g.LINEAR);};
   tex(0,()=>g.texImage2D(g.TEXTURE_2D,0,g.RGB,g.RGB,g.UNSIGNED_BYTE,bild),false,true);tex(1,()=>g.texImage2D(g.TEXTURE_2D,0,g.LUMINANCE,g.LUMINANCE,g.UNSIGNED_BYTE,tief));const [n,d]=rauschen();tex(2,()=>g.texImage2D(g.TEXTURE_2D,0,g.RGBA,n,n,0,g.RGBA,g.UNSIGNED_BYTE,d),true);
   c.addEventListener('webglcontextlost',e=>{e.preventDefault();if(G?.c!==c)return;versuch=performance.now()+8000;frei();});menue.append(c);an=0;G={c,g,raum,glut,voll,funken,N,k,seiten:bild.naturalWidth/bild.naturalHeight,w:0,h:0};
  }catch(e){console.warn('Startbild:',e);versuch=performance.now()+30000;}finally{wartet=false;}
 }
 function frei(){if(!G)return;const {c,g}=G;G=null;c.remove();try{g.getExtension('WEBGL_lose_context')?.loseContext();}catch{}c.width=c.height=1;}
 let offen=false;
 function tick(dt,sichtbar){
  offen=sichtbar;if(!sichtbar){if(G)frei();if(grund.style.backgroundImage)grund.style.backgroundImage='';return;}
  if(!grund.style.backgroundImage)standbild();if(!G){bauen();return;}if(document.hidden)return;
  const {c,g,raum,glut}=G,B=BILDER[G.k],bw=menue.clientWidth,bh=menue.clientHeight;if(!bw||!bh)return;dt=Math.min(dt,.05);zeit+=dt;an=Math.min(1,an+dt*1.6);dunkel+=((menue.dataset.page59==='class'?1:0)-dunkel)*(1-Math.exp(-dt*5));
  for(const i of [0,1])blick[i]+=(ziel[i]+.55*Math.sin(zeit*(i?.17:.23)+i)-blick[i])*(1-Math.exp(-dt*1.6));
  const f=Math.min(devicePixelRatio||1,2,1900/bw),w=Math.round(bw*f),h=Math.round(bh*f);if(G.w!==w||G.h!==h){c.width=G.w=w;c.height=G.h=h;}
  // Das Bild füllt immer alles. Bei schmalen Bildschirmen bleibt die Statue im Blick
  const s=bw/bh,rand=.965,lw=(s>G.seiten?1:s/G.seiten)*rand,lh=(s>G.seiten?G.seiten/s:1)*rand,lx=Math.max(.017,Math.min(.983-lw,B.mitte-lw*(s>1.25?.70:.5))),ly=Math.max(.017,Math.min(.983-lh,.52-lh*.5));
  g.viewport(0,0,w,h);g.disable(g.BLEND);g.useProgram(raum.p);const u=(n,...a)=>g['uniform'+a.length+'f'](raum.ort(n),...a);['bild','tief','rau'].forEach((n,i)=>g.uniform1i(raum.ort(n),i));
  u('lage',lx,ly,lw,lh);u('blick',...blick);u('mond',...B.mond);u('zeit',zeit);u('dunkel',dunkel);u('an',an*an*(3-2*an));u('seite',s>1.25?1:.6);B.fahnen.forEach((k,i)=>u('f'+i,...k));
  g.bindBuffer(g.ARRAY_BUFFER,G.voll);let e=g.getAttribLocation(raum.p,'e');g.enableVertexAttribArray(e);g.vertexAttribPointer(e,2,g.FLOAT,false,0,0);g.drawArrays(g.TRIANGLES,0,3);
  g.enable(g.BLEND);g.blendFunc(g.ONE,g.ONE);g.useProgram(glut.p);g.uniform1f(glut.ort('zeit'),zeit);g.uniform1f(glut.ort('an'),an*(1-.8*dunkel));g.uniform2f(glut.ort('mass'),h/390,0);g.bindBuffer(g.ARRAY_BUFFER,G.funken);e=g.getAttribLocation(glut.p,'e');g.enableVertexAttribArray(e);g.vertexAttribPointer(e,4,g.FLOAT,false,0,0);g.drawArrays(g.POINTS,0,G.N);
 }
 menue.addEventListener('pointermove',e=>{ziel[0]=(e.clientX/innerWidth-.5)*1.6;ziel[1]=(e.clientY/innerHeight-.5)*1.2;},{passive:true});menue.addEventListener('pointerup',()=>{ziel[0]=ziel[1]=0;},{passive:true});
 function waehlen(k){if(!BILDER[k]||k===art)return;art=k;try{localStorage.setItem(MERK,k);}catch{}frei();standbild();malen();}
 let malen=()=>{};
 if(test&&einstellungen){const d=document.createElement('div');d.id='start82wahl';d.append('TEST · Startbild');malen=()=>{d.querySelectorAll('button').forEach(b=>b.setAttribute('aria-pressed',b.dataset.k===art));};for(const k of ['a','b']){const b=document.createElement('button');b.type='button';b.dataset.k=k;b.textContent=BILDER[k].name;b.onclick=()=>waehlen(k);d.append(b);}einstellungen.querySelector('h2')?.after(d);malen();}
 return {tick,frei,waehlen,get art(){return art;},get bereit(){return !!G;}};
}
