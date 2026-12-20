const geoIndex780=new Map(),fogParts780=new WeakMap(),fading780=new Map();
function reduce780(o){
 if(!o.isMesh||o.isSkinnedMesh)return;
 const g=o.geometry;if(!g?.index||g.groups.length)return;
 const key=g.attributes.position.count+'_'+g.index.count;
 if(!data780[key])return;
 let b=geoIndex780.get(key);
 if(!b){const src=atob(data780[key]),a=new Uint8Array(src.length);
 for(let i=0;i<a.length;i++)a[i]=src.charCodeAt(i);
 b=new T.BufferAttribute(new Uint16Array(a.buffer),1);geoIndex780.set(key,b);}
 g.setIndex(b);
}
function veil780(root){
 const now=performance.now();
 if(fading780.has(root)){fading780.get(root).seen=now;return;}
 const parts=[];
 root.traverse(m=>{
  if(!m.isMesh||!m.material||m.isInstancedMesh)return;
  let v=fogParts780.get(m);
  if(!v||v.original!==m.material){
   if(v&&v.out===m.material)return;
   const mats=Array.isArray(m.material)?m.material:[m.material];
   if(mats.some(k=>!k.visible||k.isShaderMaterial))return;
   const copies=mats.map(k=>{const c=k.clone();c.onBeforeCompile=k.onBeforeCompile;c.customProgramCacheKey=k.customProgramCacheKey;
   c.transparent=true;c.depthWrite=false;c.forceSinglePass=true;return c;});
   v={m,original:m.material,mats,copies,out:Array.isArray(m.material)?copies:copies[0]};fogParts780.set(m,v);
  }
  m.material=v.out;parts.push(v);
 });
 if(parts.length)fading780.set(root,{parts,seen:now,last:now,value:1});
}
function reveal780(){
 const now=performance.now();
 for(const [root,v] of fading780){
  const front=now-v.seen<145,dt=Math.min(80,now-v.last);v.last=now;
  v.value=Math.max(.105,Math.min(1,v.value+dt/(front?-142:320)));
  for(const a of v.parts){
   if(a.m.material!==a.out)continue;
   if(v.value===1&&!front)a.m.material=a.original;
   else for(let j=0;j<a.mats.length;j++)a.copies[j].opacity=a.mats[j].opacity*v.value;
  }
  if(v.value===1&&!front)fading780.delete(root);
 }
}
const view780=new T.Frustum(),vp780=new T.Matrix4(),sphere780=new T.Sphere(new T.Vector3(),3.6);
