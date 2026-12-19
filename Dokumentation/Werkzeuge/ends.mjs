import fs from 'node:fs';import * as T from './engine/three.module.js';import {GLTFLoader} from './engine/loaders/GLTFLoader.js';
globalThis.self=globalThis;globalThis.createImageBitmap=async()=>({width:1,height:1});globalThis.ProgressEvent=class{};
for(const [f,lo,hi] of [['src/monster',15.16,15.72],['src/ghoul',9.39,9.79],['game/vhal-overlord',15.3,15.93]]){
 const a=await new GLTFLoader().parseAsync(Uint8Array.from(fs.readFileSync(f+'.glb')).buffer,'');const m=a.scene;let bb=()=>{m.updateMatrixWorld(true);return new T.Box3().setFromObject(m,true)};let b=bb(),size=b.getSize(new T.Vector3()),mix=new T.AnimationMixer(m),ac=mix.clipAction(a.animations[0]);ac.play();console.log(f,b.min.y.toFixed(2),size.y.toFixed(2));
 for(let t=Math.round(lo*24);t<hi*24;t++){mix.setTime(t/24);const b=bb();console.log(t,(t/24).toFixed(3),b.min.y.toFixed(2),b.max.y.toFixed(2));}
}
