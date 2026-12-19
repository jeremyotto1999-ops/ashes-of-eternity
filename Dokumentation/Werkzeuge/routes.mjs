import fs from 'node:fs';
import vm from 'node:vm';
const checked=[];
class V {constructor(x=0,y=0,z=0){this.set(x,y,z)}set(x=0,y=0,z=0){this.x=x;this.y=y;this.z=z;return this}setScalar(x){return this.set(x,x,x)}copy(a){return this.set(a.x,a.y,a.z)}}
class C {constructor(x){this.x=x}setHex(x){this.x=x;return this}multiplyScalar(){return this}}
class Node {constructor(){this.position=new V;this.scale=new V(1,1,1);this.rotation=new V;this.children=[];this.userData={};this.visible=true;this.matrix={};}
 add(...ns){for(const n of ns){this.children.push(n);n.parent=this}}remove(n){this.children=this.children.filter(x=>x!==n)}updateMatrixWorld(){}updateMatrix(){}traverse(fn){fn(this);for(const n of this.children)n.traverse(fn)}}
class Attribute {constructor(a,n){this.array=a;this.itemSize=n;this.count=a.length/n;if(!Number.isInteger(this.count))throw Error('attribute length');}getX(i){return this.array[i*this.itemSize]}getZ(i){return this.array[i*this.itemSize+2]}getY(i){return this.array[i*this.itemSize+1]}setY(i,v){this.array[i*this.itemSize+1]=v}setXY(i,x,y){this.array[i*this.itemSize]=x;this.array[i*this.itemSize+1]=y}}
class Geo {constructor(){this.attributes={};this.groups=[]}setAttribute(n,a){this.attributes[n]=a;return this}setIndex(a){this.index=a;return this}addGroup(start,count,materialIndex){this.groups.push({start,count,materialIndex})}computeVertexNormals(){const p=this.attributes.position;if(p){if(!Array.from(p.array).every(Number.isFinite))throw Error('invalid vertex');if(this.index&&this.index.some(i=>i<0||i>=p.count))throw Error('bad index');for(const a of Object.values(this.attributes))if(a.count!==p.count)throw Error('attr vertex mismatch');checked.push({verts:p.count,triangles:this.index?this.index.length/3:p.count/3})}}rotateX(){}}
class Plane extends Geo {constructor(w,h,n=1,m=1){super();let a=[],uv=[];for(let j=0;j<=m;j++)for(let i=0;i<=n;i++){a.push((i/n-.5)*w,0,(j/m-.5)*h);uv.push(i/n,j/m)}this.setAttribute('position',new Attribute(a,3));this.setAttribute('uv',new Attribute(uv,2));}}
class Texture{constructor(im){this.image=im;this.repeat={set(){}};}clone(){return new Texture(this.image)}dispose(){}}
class Material{constructor(o){this.onBeforeCompile=()=>{};Object.assign(this,o);this.color=new C(o?.color);this.name=o?.name||'';}clone(){return new Material({...this,color:this.color.x})}}
class Mesh extends Node{constructor(geometry,material){super();this.geometry=geometry;this.material=material;this.isMesh=true}}
class Instanced extends Mesh{constructor(g,m,count){super(g,m);this.count=count;}setMatrixAt(){}computeBoundingSphere(){}}
const T={Color:C,Vector2:V,Vector3:V,MeshStandardMaterial:Material,MeshBasicMaterial:Material,SpriteMaterial:Material,Mesh,Sprite:class extends Node{constructor(m){super();this.material=m}},Group:Node,Object3D:Node,PointLight:Node,BufferGeometry:Geo,Float32BufferAttribute:Attribute,PlaneGeometry:Plane,CanvasTexture:Texture,TextureLoader:class{load(){return new Texture}},BoxGeometry:Geo,IcosahedronGeometry:Geo,CylinderGeometry:Geo,ConeGeometry:Geo,InstancedMesh:Instanced,Box3:class{setFromObject(){return this}},MathUtils:{clamp:(v,a,b)=>Math.max(a,Math.min(v,b))}};
function run(path){
 const src=fs.readFileSync(path,'utf8');
 const start=src.indexOf('let chapter2Root=null'),end=src.indexOf('const chapter2Ray=new T.Ray',start);
 const props=JSON.parse(fs.readFileSync('docs/0004/Dokumentation/Kollisionsraster_730.json','utf8')).updated.estimatedPropColliders;const context={T,console,Math,performance,Set,Map,Promise,props,document:{createElement(){return {getContext(){return {fillRect(){}}}}}}};
 vm.createContext(context);
 const npfx=true?src.slice(src.indexOf('function smooth740'),src.indexOf('function uvGround740'))+'\n'+src.slice(src.indexOf('function blendRegional740'),src.indexOf('function weather740')):"\n";
 const pfx=`const scene=new T.Group(),p=new T.Group(),b=new T.Group(),gate=new T.Group(),obstacles=[],sporeCloud={visible:true},fires=[[-166,3.2],[-8,-2.7],[34,1.8],[98,2.4],[146,2.5],[194,2.5],[242,2.5],[290,2.5]],flames=[],fireSources=[],firePlane=new T.PlaneGeometry(1,1),flameMat=new T.MeshBasicMaterial({}),mistMap=new T.CanvasTexture(),earthTexture=()=>new T.CanvasTexture(),notify=()=>{},save=()=>{};function sentinelEvent(){};function texture740(){return new T.CanvasTexture()}function kit740(key,color){return new T.MeshStandardMaterial({map:texture740(key),color})}function hearthBed740(x,z,y,parent){const g=new T.Group();g.position.set(x,y,z);parent.add(g);return g;};`+npfx;
 const agents=vm.runInNewContext('const sideSites='+src.split('const sideSites=')[1].split(';')[0]+';'+src.slice(src.indexOf('for(const [role,x,z,hp,name,id]'),src.indexOf('const acts760='))+';sideSites').filter(e=>e.chapter750);
 const wq=src.slice(src.indexOf('// World Quality 7300:'),src.indexOf('// Late visual substitution only',src.indexOf('// World Quality 7300:')));
 const test=`
 buildChapter2();
 const counts={sectors:chapter2Sectors.length,caches:caches700.length,links:gates710.length,obstacles:obstacles.length,fireSources:fireSources.length,legacyFlames:flames.length,meshes:0,materials:0};
 chapter2Root.traverse(o=>{if(o.isMesh){counts.meshes++;counts.materials+=Array.isArray(o.material)?o.geometry.groups.length:1;}});
 const propColliders=[];for(const q of chapter2Root.userData.decor720||[]){if(!q.solid)continue;const src=props.find(a=>a.x===q.x&&a.z===q.z);if(!src)throw Error('missing prior prop collider');const ob={...src};propColliders.push(ob);obstacles.push(ob);}
 function blocked720(x,z){return obstacles.some(o=>!o.disabled&&Math.abs(x-o.x)<o.w/2+(o.margin??.25)&&Math.abs(z-o.z)<o.d/2+(o.margin??.25));}
 const westernFinds=[],chapelDoorZ=-2.369,route=[[-174,0],[-162,0],[-153,4],[-144,4],[-135,0],[-126,-3],[-116,-3],[-109,0]];
 function blocked(x,z){return blocked720(x,z);}
 p.position.set(-999,0,0);
 ${wq}
 const worldQualityColliders=[];
 for(const zone of wqZones730){if(!zone.chapter)continue;for(const [name,rows] of Object.entries(zone.batches))for(const row of rows){if(!['tall','solid'].includes(row[5]))continue;const resolved=wqResolve730(name,row);if(resolved){const ob=wqBounds730(name,resolved);obstacles.push(ob);worldQualityColliders.push({zone:zone.id,name,...ob});}}}
 const unit=.5,minX=14,minZ=-50,nx=Math.round((312-minX)/unit)+1,nz=Math.round(100/unit)+1;
 const idx=(x,z)=>Math.round((x-minX)/unit)*nz+Math.round((z-minZ)/unit),get=(i)=>[Math.floor(i/nz)*unit+minX,i%nz*unit+minZ];
 function reach(startX,startZ){
  const found=new Uint8Array(nx*nz),q=[idx(startX,startZ)];found[q[0]]=1;
  for(let i=0;i<q.length;i++){const j=q[i], [x,z]=get(j);for(const [a,b] of [[x+unit,z],[x-unit,z],[x,z+unit],[x,z-unit]]){const k=idx(a,b);if(a<minX||a>312||b<minZ||b>50||found[k]||!walkable701(a,b)||blocked720(a,b))continue;found[k]=1;q.push(k);}}
  const reachable=(x,z,r=1.5)=>{for(let a=x-Math.floor(r/unit)*unit;a<=x+r;a+=unit)for(let b=z-Math.floor(r/unit)*unit;b<=z+r;b+=unit){if(Math.hypot(a-x,b-z)<=r&&found[idx(a,b)])return true;}return false};
  return {reachable,count:q.length};
 }
 let before=reach(15,0);
 const fireResults=fires.slice(2).map(([x,z])=>({x,z,reachable:before.reachable(x,z,1.4)}));
 const cacheResults=caches700.map(q=>({id:q.id,reachable:before.reachable(q.x,q.z,1.45)}));
 const gateResults=gates710.map(q=>{const ax=q.axis720==='z'?0:1,az=q.axis720==='z'?Math.sign(q.z):0;const right=before.reachable(q.x+1.4*ax,q.z+1.4*az,1),left=before.reachable(q.x-1.4*ax,q.z-1.4*az,1); const closed=!q.ob.disabled&&blocked720(q.x,q.z);p.position.set(q.x-1.1*ax,0,q.z-1.1*az);const earlyAllowed=nearLink710()?.id===q.id;p.position.set(q.x+1.1*ax,0,q.z+1.1*az);const interact=nearLink710()?.id===q.id;openLink710(q);return {id:q.id,right,left,closed,earlyAllowed,interact,open:q.ob.disabled&&found700.has(q.id)&&!q.mesh.visible,passable:!blocked720(q.x,q.z)};});
 const all=reach(15,0);
 const spawnResults=${JSON.stringify(agents)}.map(q=>({id:q.id750,x:q.x,z:q.z,walkable:walkable701(q.x,q.z),blocked:blocked720(q.x,q.z),reachable:all.reachable(q.x,q.z,.6)}));
 const tests760=[[126,5],[144,-5],[106,23],[184,-32],[235,23],[235,32],[106,32]].map(([x,z])=>({x,z,closed:before.reachable(x,z,.1),open:all.reachable(x,z,.1)}));
 const trailResults=[...routes750,...wqBranches730.slice(0,8).map(pt=>[0,pt]),...links710.map(l=>[7,[[l.a,Math.sign(l.z)*(exploreEdge700(l.a)-.1)],[l.a,l.z],[l.b,l.z],[l.b,Math.sign(l.z)*(exploreEdge700(l.b)-.1)]]])].map(([sector,pts],i)=>{let n=0,walk=0,centerClear=0,nearClear=0,bad=[];for(let j=1;j<pts.length;j++){let [x,z]=pts[j-1],[a,b]=pts[j];const steps=Math.max(1,Math.ceil(Math.hypot(a-x,b-z)/.10));for(let k=0;k<=steps;k++){const xx=x+(a-x)*k/steps,zz=z+(b-z)*k/steps;n++;if(walkable701(xx,zz))walk++;if(walkable701(xx,zz)&&!blocked720(xx,zz))centerClear++;if(all.reachable(xx,zz,2.1))nearClear++;else bad.push([xx,zz]);}}return {route:i+1,sector,n,walk,centerClear,nearClear,bad};});
 const pocketChecks=typeof sites750==='undefined'?[]:sites750.map(([i,id,x,z])=>({id,x,z,height:rise750(x,z),reachable:before.reachable(x,z)}));globalThis.result={tests760,obstacles,routes750,trailResults,spawnResults,pocketChecks,counts,estimatedPropColliders:propColliders,worldQualityColliders,reachableCellsClosed:before.count,reachableCellsOpen:all.count,fireResults,cacheResults,gateResults};`;
 vm.runInContext(pfx+src.slice(start,end)+test,context,{timeout:90000});
 return context.result;
}
const updated=run('w/build.mjs');
const baseline=null;
console.log(JSON.stringify({baseline,testType:'Isolierter Struktur-/Rastertest mit Testdoubles und konservativem maximalem Zusatzkollisionsmodell, kein echter Three/WebGL- oder Bewegungstest',updated},null,2));
