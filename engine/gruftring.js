// Der Ring unter den Gräbern (Entwurf): kleiner runder Raum mit einem versteckten Boss.
// Hinein führt nur der offene Sarg ohne Namen in der Grablege der Äbte. Heraus führt derselbe Weg,
// sobald der bleiche Hüter gefallen ist. Mauern: kammer() in totenweg-welt.js, Verhalten: totenweg-gegner.js.
export const RING={x:342,z:-80,r:8.05,start:[342,-74.6],sarg:[251.6,-19.6],davor:[251.6,-17.4]};
export const imRing=(x,z)=>Math.hypot(x-RING.x,z-RING.z)<RING.r;
const FARBE=0x3fae7a;

export function gruftring(T,Q){
 // Q: scene, stein() Material, licht, held(), hueter() Gegner oder null, geladen(), laden(), besiegt(), musik(an), klang, blende(fn), sagen
 const g=new T.Group();g.name='Gruftring';Q.scene.add(g);const {x:X,z:Z}=RING;let uhr=0,drin=false,gebaut=false,wechsel=false,war=true,nebelStoff=null,boden=null,zeichen=null,tor=null,dunst=null;const lichter=[];
 const nebel=()=>new T.ShaderMaterial({transparent:true,depthWrite:false,blending:T.AdditiveBlending,side:T.DoubleSide,uniforms:{t:{value:0},k:{value:1},farbe:{value:new T.Color(FARBE)}},
  vertexShader:'varying vec2 u;void main(){u=uv*2.-1.;gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);}',
  fragmentShader:'uniform float t,k;uniform vec3 farbe;varying vec2 u;void main(){float r=length(u),a=atan(u.y,u.x);float w=sin(a*3.+r*9.-t*1.7)*.5+.5;w*=sin(a*5.-r*7.+t*1.1)*.5+.5;float rand=smoothstep(0.,.35,1.-r);float kern=exp(-r*r*5.);gl_FragColor=vec4(farbe*(w*.85+kern*.55)*rand*k,1.);}'});
 function runen(){const c=document.createElement('canvas');c.width=c.height=512;const q=c.getContext('2d');let s=9;const r=()=>(s=(s*16807)%2147483647)/2147483647;q.translate(256,256);q.strokeStyle='#fff';q.lineCap='round';
  for(const [ra,l] of [[244,3],[206,2],[92,3],[78,1.5]]){q.lineWidth=l;q.beginPath();q.arc(0,0,ra,0,7);q.stroke();}
  // 24 leere Namensfelder, eins ist ausgekratzt
  for(let i=0;i<24;i++){q.save();q.rotate(i/24*Math.PI*2);q.lineWidth=2.4;if(i===12){for(let k=0;k<9;k++){q.beginPath();q.moveTo(-18+r()*36,-238+r()*28);q.lineTo(-18+r()*36,-238+r()*28);q.stroke();}}else for(let k=0;k<4;k++){const x=-19+k*12;q.beginPath();q.moveTo(x,-236);q.lineTo(x+(r()-.5)*4,-214);q.moveTo(x,-232+r()*12);q.lineTo(x+4+r()*4,-232+r()*14);q.stroke();}q.restore();}
  q.lineWidth=2;for(let i=0;i<8;i++){q.save();q.rotate(i/8*Math.PI*2);q.beginPath();q.moveTo(0,-92);q.lineTo(0,-206);q.stroke();q.restore();}
  const t=new T.CanvasTexture(c);t.colorSpace=T.SRGBColorSpace;t.anisotropy=4;return t;}
 function bauen(){
  if(gebaut)return;gebaut=true;
  const f=new T.CircleGeometry(9.6,48);f.rotateX(-Math.PI/2);const uv=f.attributes.uv,p=f.attributes.position,c=new Float32Array(p.count*3);for(let i=0;i<p.count;i++){uv.setXY(i,p.getX(i)*.34,p.getZ(i)*.34);c.fill(1,i*3,i*3+3);}f.setAttribute('color',new T.BufferAttribute(c,3));
  boden=new T.Mesh(f,Q.stein());boden.position.set(X,0,Z);boden.receiveShadow=true;boden.name='Gruftring_Boden';
  const z=new T.PlaneGeometry(14.6,14.6);z.rotateX(-Math.PI/2);zeichen=new T.Mesh(z,new T.MeshBasicMaterial({map:runen(),color:FARBE,transparent:true,opacity:.5,depthWrite:false,blending:T.AdditiveBlending,polygonOffset:true,polygonOffsetFactor:-3}));zeichen.position.set(X,.03,Z);
  nebelStoff=nebel();tor=new T.Mesh(new T.PlaneGeometry(2.3,3),nebelStoff);tor.position.set(X,1.45,Z-6.9);tor.visible=false;
  const d=new T.PlaneGeometry(1.3,2.3);d.rotateX(-Math.PI/2+.5);dunst=new T.Mesh(d,nebelStoff);dunst.position.set(RING.sarg[0],Q.boden(...RING.sarg)+1.0,RING.sarg[1]);
  g.add(boden,zeichen,tor,dunst);
  lichter.push(Q.licht(FARBE,0,13,X,2.1,Z-1.5),Q.licht(0xa9c4b4,0,12,X,3.4,Z+5),Q.licht(FARBE,0,5.5,RING.sarg[0],Q.boden(...RING.sarg)+1.2,RING.sarg[1]+.6));
 }
 const amSarg=q=>gebaut&&Math.hypot(q.x-RING.sarg[0],q.z-RING.sarg[1]-1.1)<2.8;
 const frei=()=>Q.besiegt()||!Q.hueter()||drin&&!Q.geladen()&&!wechsel;   // ohne Gegner nie einsperren
 const amTor=q=>drin&&frei()&&Math.hypot(q.x-X,q.z-Z+6.9)<2.1;
 async function hinein(){
  if(wechsel)return;wechsel=true;Q.klang('auf');
  await Q.blende(async()=>{await Q.laden();Q.held().position.set(RING.start[0],0,RING.start[1]);Q.held().rotation.y=Math.PI;drin=true;war=Q.besiegt();});
  wechsel=false;
 }
 async function hinaus(){if(wechsel)return;wechsel=true;Q.klang('zu');await Q.blende(async()=>{Q.musik(false);const [x,z]=RING.davor;Q.held().position.set(x,0,z);drin=false;});wechsel=false;}
 return {RING,bauen,imRing,hinein,hinaus,get drin(){return drin;},get gebaut(){return gebaut;},
  nahe:q=>wechsel?null:amSarg(q)?{id:'sarg',label:'Hineinsehen'}:amTor(q)?{id:'ausgang',label:'Zurück'}:null,
  tick(dt,q){
   if(!gebaut)return;const da=imRing(q.x,q.z),beim=q.x>228&&q.x<270&&q.z<4;if(drin&&!da&&!wechsel){drin=false;Q.musik(false);}if(da)drin=true;
   g.visible=da||beim;boden.visible=zeichen.visible=da;dunst.visible=beim;tor.visible=da&&frei();if(!g.visible){for(const l of lichter)l.intensity=0;return;}
   uhr+=dt;nebelStoff.uniforms.t.value=uhr;const e=Q.hueter(),wach=e&&e.life>0&&e.n82&&e.n82.z!=='lauer',wild=wach&&e.life<e.hp*.5,puls=.5+.5*Math.sin(uhr*(wild?3.4:1.3));
   nebelStoff.uniforms.k.value=da?1.1:(Q.besiegt()?.35:.8);zeichen.material.opacity=(wach?.55:.28)+puls*(wild?.35:.12);zeichen.rotation.y=wach?uhr*.03:0;
   lichter[0].intensity=da?(wach?19:12)+puls*(wild?9:2):0;lichter[1].intensity=da?11:0;lichter[2].intensity=beim?(Q.besiegt()?1.5:4+puls*1.4):0;
   if(da){Q.musik(!!wach);
    if(!war&&Q.besiegt()){war=true;Q.musik(false);Q.sieg();}}
  },
  probe(an,q){if(!gebaut)return;if(an){g.visible=boden.visible=zeichen.visible=tor.visible=dunst.visible=true;for(const [o,d] of [[boden,0],[zeichen,.1],[tor,1.4],[dunst,1]]){o.userData.ort=o.position.clone();o.position.set(q.x,q.y+d,q.z);}}else for(const o of [boden,zeichen,tor,dunst])if(o.userData.ort){o.position.copy(o.userData.ort);delete o.userData.ort;}}
 };
}
