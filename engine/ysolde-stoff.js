// Ysoldes brennender Stoff (V. 0.9.55): scharfe, gerechnete Glutrisse, dunklere Kohle und Feuerschein von unten.
// Die dritte Gestalt trägt ihn ganz, die ersten beiden bekommen ihn mit „an" langsam eingeblendet.
export const YZEIT={value:0},YWANDEL={u:null};
const TEIL=(bild)=>`{
 float yn=yAn;ySchwarz=0.;if(yn>.001){
  vec3 yq=fRuhe;float yg=fN(yq*64.)*.55+fN(yq*150.)*.45,yl=dot(diffuseColor.rgb,vec3(.3,.59,.11));
  float yz=fN(yq*4.+2.);
  ${bild?`float ym=smoothstep(.02,.55,totalEmissiveRadiance.r),yk=1.-smoothstep(.05,.30,yl);`
        :`float yh=clamp((yHoch-fRuheY)/max(.001,yHoch-yTief),0.,1.),ym=smoothstep(.14,.80,yh+.45*(yz-.5)+(yn-1.)*.8)*.95+.5*yn*smoothstep(.62,.75,yz)*step(.12,yh),yk=smoothstep(.32,.95,yh+.35*(yz-.5)+(yn-1.)*.7);`}
  ${bild?`diffuseColor.rgb*=mix(1.,.30,yk)*(.58+.80*yg);diffuseColor.rgb=mix(diffuseColor.rgb,diffuseColor.rgb*vec3(1.06,.96,.86),1.-yk);`
        :`diffuseColor.rgb*=mix(1.,(.75+.5*yg),yn);diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.030,.026,.024)*(.5+1.1*yg),yk*.94);`}
  ySchwarz=yk*yn;
  float y1=abs(fN(yq*11.+3.)-.5),y2=abs(fN(yq*26.+8.)-.5);
  float yr=(1.-smoothstep(.004,.034,y1))+.65*(1.-smoothstep(.004,.05,y2))*(1.-smoothstep(.02,.22,y1));
  float yp=.72+.28*sin(yZeit*1.8+yz*11.);
  totalEmissiveRadiance=${bild?'vec3(1.,.30,.05)*totalEmissiveRadiance.g*(.7+.5*yg)*yp':'totalEmissiveRadiance'}+(vec3(1.,.27,.04)*yr*1.7+vec3(1.,.50,.14)*yr*yr*.45)*ym*yp*yn;
  vec3 yw=inverseTransformDirection(normalize(normal),viewMatrix);float yu=clamp(.30-yw.y*.85,0.,1.),yf=pow(1.-clamp(dot(normalize(normal),normalize(vViewPosition)),0.,1.),2.2);
  totalEmissiveRadiance+=(diffuseColor.rgb*vec3(.95,.33,.09)*yu*mix(.42,1.,yk)+vec3(.62,.17,.03)*yf*yu*.55)*yn*yFeuer;
 }
}
 {float fWest=`;
// an: 0 bis 1, feuer: Stärke des Scheins von unten
export function ysoldeStoff(s,{bild=true,an=1,feuer=1,kante=.08}={}){
 const u={an:{value:an},feuer:{value:feuer}};
 s.traverse(o=>{if(!o.isMesh)return;const g=o.geometry;if(!g.boundingBox)g.computeBoundingBox();
  for(const m of [].concat(o.material)){if(!m?.fKante||m.userData.ysolde82)continue;m.userData.ysolde82=true;if(bild){m.fAlt.value=0;m.fKante.value=kante;}
   const vor=m.onBeforeCompile,key=m.customProgramCacheKey.bind(m),hoch={value:g.boundingBox.max.y},tief={value:g.boundingBox.min.y};
   m.onBeforeCompile=function(q,r){vor.call(this,q,r);q.uniforms.yAn=u.an;q.uniforms.yFeuer=u.feuer;q.uniforms.yZeit=YZEIT;q.uniforms.yHoch=hoch;q.uniforms.yTief=tief;
    q.vertexShader='varying float fRuheY;\n'+q.vertexShader.replace(' fRuhe=position*fMass;',' fRuhe=position*fMass;fRuheY=position.y;');
    q.fragmentShader='varying float fRuheY;float ySchwarz;uniform float yAn,yFeuer,yZeit,yHoch,yTief;\n'+q.fragmentShader.replace(' {float fWest=',()=>TEIL(bild)).replace('#include <lights_physical_fragment>','#include <lights_physical_fragment>\nmaterial.specularColor*=1.-.85*ySchwarz;');};
   m.customProgramCacheKey=()=>key()+'|ysolde'+(bild?1:0);m.needsUpdate=true;}});
 return u;}
// ---------- Erste verkohlte Schwingen für die zweite Gestalt: Form und Stoff kommen aus dem Modell der dritten ----------
export const SCHWINGE={teile:null,stoff:null,rueck:null,faktor:1};
const ruhelage=s=>{s.updateMatrixWorld(true);const b={};let haut=null;s.traverse(o=>{if(o.isBone)b[o.name]=o;if(o.isSkinnedMesh)haut=o;});return {b,haut};};
export function schwingeMerken(T,s){const {b,haut}=ruhelage(s);if(!haut||!b.fl1_l)return;const g=haut.geometry,P=g.attributes.position,U=g.attributes.uv,I=g.attributes.skinIndex,W=g.attributes.skinWeight,ix=g.index,sk=haut.skeleton;
 const ns=sk.bones.map(q=>/^f(l1|l2|a|b|c)_[lr]$/.test(q.name)?q.name.slice(-1):''),m=sk.bones.map((q,i)=>new T.Matrix4().multiplyMatrices(q.matrixWorld,sk.boneInverses[i]).multiply(haut.bindMatrix)),v=new T.Vector3(),kopf=new T.Vector3().setFromMatrixPosition(b.Head.matrixWorld),fuss=new T.Vector3().setFromMatrixPosition(b.foot_l.matrixWorld);
 const seite=i=>{let k=0,w=-1;for(const j of ['getX','getY','getZ','getW']){const q=W[j](i);if(q>w){w=q;k=I[j](i);}}return [ns[k],k];};
 SCHWINGE.teile=['l','r'].map(c=>{const wo=new T.Vector3().setFromMatrixPosition(b['fl1_'+c].matrixWorld),nr=new Map(),p=[],u=[],x=[];for(let t=0;t<ix.count;t+=3){const d=[0,1,2].map(k=>ix.getX(t+k));if(!d.every(i=>seite(i)[0]===c))continue;for(const i of d){if(!nr.has(i)){nr.set(i,p.length/3);v.fromBufferAttribute(P,i).applyMatrix4(m[seite(i)[1]]).sub(wo);p.push(v.x,v.y,v.z);u.push(U.getX(i),U.getY(i));}x.push(nr.get(i));}}
  const q=new T.BufferGeometry();q.setAttribute('position',new T.Float32BufferAttribute(p,3));q.setAttribute('uv',new T.Float32BufferAttribute(u,2));q.setIndex(x);q.computeVertexNormals();return q;});
 SCHWINGE.hoch=kopf.y-fuss.y;SCHWINGE.stoff=[].concat(haut.material)[0];}
export function rueckenMerken(T,s){const {b}=ruhelage(s);if(!b.spine_03)return;const p=n=>new T.Vector3().setFromMatrixPosition(b[n].matrixWorld);SCHWINGE.rueck={inv:b.spine_03.matrixWorld.clone().invert(),wo:p('spine_03'),hoch:p('Head').y-p('foot_l').y,breit:Math.abs(p('upperarm_l').x-p('upperarm_r').x)};}
