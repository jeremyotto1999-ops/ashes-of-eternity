const src=await loader.loadAsync('/pool/UAL2_Standard.glb');
const V=()=>new T.Vector3(),Q=()=>new T.Quaternion(),W=o=>o.getWorldQuaternion(Q()),P=o=>o.getWorldPosition(V()),D=(a,b)=>P(b).sub(P(a)).normalize();
for(const name of ['strong_knight','paladin','cultist_tpose','skeleton_lord']){
 const target=(await loader.loadAsync('/pool/'+name+'.glb')).scene,S=clone(src.scene);
 const s={},t={};S.traverse(b=>{if(b.isBone)s[b.name]=b});target.traverse(b=>{if(b.isBone)t[b.name.replace(/_0\d+$/,'').replace('_anke','_ankle')]=b});
 S.updateMatrixWorld(true);target.updateMatrixWorld(true);
 let map=[];function add(tn,sn,child,tip,extra){
 const a=t[tn],b=s[sn],rot=child?Q().setFromUnitVectors(D(a,t[child]),D(b,s[tip])):extra||Q();
 map.push({a,b,offset:W(b).invert().multiply(rot).multiply(W(a)),rot,tn});
 return rot
 }
 add('hips','pelvis');add('spine','spine_01');add('chest','spine_03');add('neck','neck_01');add('head','Head');
 for(let k of ['L','R']){
 const l='_'+k.toLowerCase(),y=k+'_';
 add(y+'leg','thigh'+l,y+'knee','calf'+l);
 add(y+'knee','calf'+l,y+'ankle','foot'+l);add(y+'ankle','foot'+l);
 add(y+'shoulder','clavicle'+l);add(y+'arm','upperarm'+l,y+'elbow','lowerarm'+l);
 const rt=add(y+'elbow','lowerarm'+l,y+'wrist','hand'+l);
 add(y+'wrist','hand'+l,undefined,undefined,rt);
 }
 let mix=new T.AnimationMixer(S),orig=P(s.pelvis),h=P(t.hips),out={};
 for(let nm of ['Idle_Shield_Loop','Shield_OneShot','Sword_Block','Shield_Dash','Sword_Regular_A','Sword_Regular_B','Sword_Regular_C','Sword_Heavy_Combo','Melee_Hook','OverhandThrow','Idle_Lantern_Loop','Hit_Knockback','Consume']){
  let clip=src.animations.find(c=>c.name===nm);const action=mix.clipAction(clip);action.reset().setLoop(T.LoopOnce,1).play();action.clampWhenFinished=true;
  const n=Math.ceil(clip.duration*18),keyed={};let z=0;
  const addTrack=(key,v)=>{(keyed[key]??=[]).push(...v.toArray().map(a=>Math.round(a*10000)))};
  for(let i=0;i<=n;i++){
   action.time=Math.min(clip.duration-.00001,i/n*clip.duration);mix.update(0);S.updateMatrixWorld(true);
   let pos=P(s.pelvis).sub(orig).multiplyScalar(h.y/orig.y);pos.z*=.67;pos.add(h);
   t.hips.position.copy(t.hips.parent.worldToLocal(pos));
   for(const {a,b,offset,tn}of map){
    const q=W(a.parent).invert().multiply(W(b)).multiply(offset);
    a.quaternion.copy(q).normalize();
    addTrack(a.name+'.quaternion',a.quaternion)
   }
   let floor=Math.min(...['L','R'].map(k=>P(t[k+'_foot']).y));
   if(['Idle_Loop','Walk_Loop','Jog_Fwd_Loop','Sword_Idle','Idle_Torch_Loop','Spell_Simple_Shoot','Sword_Attack','Spell_Simple_Enter','Spell_Simple_Exit'].includes(nm)){
   let adjusted=P(t.hips);adjusted.y+=T.MathUtils.clamp(.067-floor,-.08,.12);t.hips.position.copy(t.hips.parent.worldToLocal(adjusted));}
   addTrack(t.hips.name+'.position',t.hips.position);
   if(nm==='Idle_Loop'&&i===0)console.log(name,P(t.R_wrist).toArray(),P(t.L_wrist).toArray(),P(t.head).toArray(),floor)
  }
  action.stop();out[nm]=[+clip.duration.toFixed(5),n,keyed];
 }
 await writeData(name,out);
}
