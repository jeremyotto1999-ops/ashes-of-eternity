// All colliders are appended, not replaced. Door/gate flags stay live on their original objects.
const cells770=new Map();
let indexed770=0;
function blocked(x,z){
 while(indexed770<obstacles.length){
  const o=obstacles[indexed770++],r=o.w/2+(o.margin??.25),d=o.d/2+(o.margin??.25);
  for(let i=Math.floor((o.x-r)/4);i<=Math.floor((o.x+r)/4);i++)
  for(let j=Math.floor((o.z-d)/4);j<=Math.floor((o.z+d)/4);j++){
   const k=i*65536+j;let list=cells770.get(k);if(!list)cells770.set(k,list=[]);list.push(o);
  }
 }
 const list=cells770.get(Math.floor(x/4)*65536+Math.floor(z/4));if(!list)return false;
 for(const o of list)if(!o.disabled&&Math.abs(x-o.x)<o.w/2+(o.margin??.25)&&Math.abs(z-o.z)<o.d/2+(o.margin??.25))return true;
 return false;
}
