const fs=require('fs'),{MeshoptSimplifier:S}=require('./opt/package');
(async()=>{await S.ready;let all={},report=[];
for(let f of fs.readdirSync('base').filter(n=>n.endsWith('512.glb')||['knight-visored-helmet.glb','medieval-lantern.glb'].includes(n))){
 const b=fs.readFileSync('base/'+f),end=20+b.readUInt32LE(12),d=JSON.parse(b.slice(20,end)),p=d.meshes[0].primitives[0];
 function arr(i){let a=d.accessors[i],v=d.bufferViews[a.bufferView];let T={5126:Float32Array,5123:Uint16Array,5125:Uint32Array}[a.componentType];return new T(b.buffer,b.byteOffset+end+8+(v.byteOffset||0)+(a.byteOffset||0),a.count*(a.type==='VEC3'?3:1))}
 const idx=arr(p.indices),pos=arr(p.attributes.POSITION);
 let [o,err]=S.simplify(new Uint32Array(idx),pos,3,3*Math.floor(idx.length*.26/3),.0025);
 if(o.length>=idx.length*.91)continue;
 const out=new Uint16Array(o);if(!out.every(x=>x<pos.length/3))throw Error(f);
 all[pos.length/3+'_'+idx.length]=Buffer.from(out.buffer).toString('base64');report.push([f,idx.length/3,o.length/3,err]);
}
fs.writeFileSync('indices.json',JSON.stringify(all));fs.writeFileSync('meshes.json',JSON.stringify(report));console.log(report)})();
