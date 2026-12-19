// 7600. Cache the original scenes, bind gear only to cloned skeletons.
const library760=new Map(), sizes760={hound:1.04,hart:3.26,pike:2.08,vow:1.96,reeve:2.48};
const gear760={pike:'iron_halberd',vow:'staff_necromancer',reeve:'iron_battleaxe',1:'staff_mage',2:'staff_forest',3:'scythe_demon'};
const actorSpec760={
 hound:['Wolf',{Idle:'Idle_2_HeadLow',Walk:'Walk',Run:'Gallop',Attack:'Attack',Hit:'Idle_HitReact_Left',Death:'Death'}],
 hart:['Stag',{Idle:'Idle_Headlow',Walk:'Walk',Run:'Gallop',Attack:'Attack_Headbutt',Kick:'Attack_Kick',Hit:'Idle_HitReact_Right',Death:'Death'}],
 pike:['runner',{Idle:'Sword_Idle',Walk:'Walk',Run:'Run',Attack:'Attack2',Hit:'Hit',Death:'Death'}],
 vow:['rotten',{Idle:'Cast_Idle',Walk:'Zombie_Walk',Run:'Run',Attack:'Cast',Hit:'Hit_Head',Death:'Death'}],
 reeve:['elite',{Idle:'Sword_Idle',Walk:'Walk',Run:'Run',Attack:'Attack_Heavy',Sweep:'Attack3',Block:'Block',Hit:'Hit',Death:'Death'}]
};
function file760(n){
 if(!library760.has(n))library760.set(n,(async()=>{
 const {GLTFLoader}=await import('./engine/loaders/GLTFLoader.js');const loader=new GLTFLoader();
 undeadClone??=(await import('./engine/utils/SkeletonUtils.js')).clone;
 if(n==='ranger')return knightFile5412(loader,knightFiles5412[0]);
 return deadline493(capGLTF5313(loader.loadAsync(n==='lamp'?'./assets/models/forged-iron-lantern.glb':'./assets/760/'+n+'.glb')),30000);
 })().catch(err=>{library760.delete(n);throw err;}));
 return library760.get(n);
}
const props760=new Map();
async function gearReady760(k){
 const a=gear760[k];if(a)props760.set(a,(await file760(a)).scene);
 if(k==='reeve')props760.set('shield_knight',(await file760('shield_knight')).scene);
}
function equip760(m,k){
 const tool=gear760[k];if(!tool)return;
 const hand=m.getObjectByName('hand_r'),blade=props760.get(tool).clone(true);
 const mount=new T.Group();mount.position.set(-.018,.075,.025);mount.rotation.set(Math.PI/2,0,k==='pike'?-.2:0);
 blade.position.y=-(k==='reeve'?.24:k==='pike'?.61:.56);mount.add(blade);hand.add(mount);
 if(k==='reeve'){
 const shield=props760.get('shield_knight').clone(true),guard=new T.Group();
 shield.position.y=-.42;guard.add(shield);guard.position.set(.03,.065,.09);
 guard.rotation.set(-.3,1.08,-.24);m.getObjectByName('hand_l').add(guard);
 }
}
const pending760=new Map(),retry760=new Map();
function enemyAsset760(k){
 if(undeadAssets.has(k))return Promise.resolve(true);
 if(pending760.has(k))return pending760.get(k);
 if(performance.now()<(retry760.get(k)||0))return Promise.resolve(false);
 const job=(async()=>{
 const [file,map]=actorSpec760[k];
 if(enemyFiles5611[file]&&!undeadAssets.has(file))await loadUndead();
 const a=enemyFiles5611[file]?undeadAssets.get(file):await file760(file);if(!a)throw Error('Rig '+file);
 await gearReady760(k);
 const clips=Object.entries(map).map(([name,n])=>{const c=a.animations.find(t=>t.name===n)?.clone();if(!c||!c.tracks.length)throw Error(file+'/'+n);c.name=name;return c;});
 undeadAssets.set(k,{scene:a.scene,animations:clips});return true;
 })().catch(err=>{sentinelEvent('760 actor',k+' '+err);retry760.set(k,performance.now()+12000);return false;}).finally(()=>pending760.delete(k));
 pending760.set(k,job);return job;
}
async function outfit760(index){
 const [a]=await Promise.all([file760('ranger'),gearReady760(index)]);
 const model=undeadClone(a.scene),wrap=new T.Group();wrap.add(model);model.updateMatrixWorld(true);
 const bb=new T.Box3().setFromObject(model,true),scale=(index===4?1.98:2.09)/(bb.max.y-bb.min.y),center=bb.getCenter(new T.Vector3());
 wrap.scale.setScalar(scale);wrap.position.set(-center.x*scale,-bb.min.y*scale,-center.z*scale);
 const tint=[0xffffff,0x93bdff,0xa4cd86,0xed837a,0xe7be86][index];
 model.traverse(o=>{if(o.isMesh){o.frustumCulled=false;o.castShadow=false;const dye=m=>{const t=m.clone();t.color.multiply(new T.Color(tint));t.roughness=.84;return t;};o.material=Array.isArray(o.material)?o.material.map(dye):dye(o.material);}});
 equip760(model,index);
 const mixer=new T.AnimationMixer(model),clips=a.animations;
 const first=index===4?'Idle_Lantern_Loop':index===3?'Sword_Idle':'Spell_Simple_Idle_Loop';
 const action=mixer.clipAction(clips.find(c=>c.name===first));action.play();mixer.update(.01);
 return {wrap,model,mixer,clips,key:first,action,serial:-1};
}
async function class760(g,index,token){
 try{const k=await outfit760(index);if(g!==p||token!==knightGeneration)return false;
 k.model.traverse(o=>{if(o.isMesh)o.geometry=o.geometry.clone()});
 for(const o of g.userData.body.children)o.visible=false;
 g.userData.body.add(k.wrap);g.userData.knight=k;$('modelStatus').textContent=C[index][0]+' · '+k.clips.length+' Animationen';return true;
 }catch(err){sentinelEvent('760 class',String(err));$('modelStatus').textContent='Ausrüstung konnte nicht geladen werden';return false;}
}
const preparing760=new Set();
function preview760(index){
 if(previewAlt750.has(index))return previewAlt750.get(index);
 if(!preparing760.has(index)){preparing760.add(index);outfit760(index).then(k=>{const root=new T.Group();root.add(k.wrap);const v=previewStage750(root);v.mixer=k.mixer;previewAlt750.set(index,v);}).catch(e=>{sentinelEvent('760 preview',String(e));setTimeout(()=>preparing760.delete(index),8000);});}return null;
}
