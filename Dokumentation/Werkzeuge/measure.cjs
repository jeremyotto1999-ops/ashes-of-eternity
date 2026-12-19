const fs=require('fs');
module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(126,0,4);chapter2Tick();tickPlaces760(0,0)');
 console.log('resources',await run('Promise.all([...Object.keys(actorSpec760).map(enemyAsset760),loadVhal572(),loadExp750(),loadJ760]).then(()=>[!!scene760,[...undeadAssets.keys()]])'));
 console.log('profile',JSON.stringify(await run(`(async()=>{
 const rows=[],out=()=>({objects:scene.children.length,models:undeadLive.size,tex:textureStats5312(),heap:performance.memory?.usedJSHeapSize});
 if(typeof grove770!=='undefined')await Promise.all(grove770.map(w=>w.wait||wildlife770(w)));
 for(let pass=0;pass<2;pass++)for(let [x,z] of [[35,10],[47,-12],[108,0],[135,-15],[196,12],[245,14]]){
 p.position.set(x,0,z);onGround750(p);chapter2Tick();world();inv=100;
 const times=[];let calls=0,tris=0;
 for(let i=0;i<241;i++){const start=performance.now();updateSide(.016,i/60);tickUndead(.016);enemyRender531();const dt=performance.now()-start;if(i>0)times.push(dt);}
 times.sort((a,b)=>a-b);
 scene.traverseVisible(o=>{if(!o.isMesh)return;calls+=(Array.isArray(o.material)?o.geometry.groups.length:1);tris+=(o.geometry.index?.count||o.geometry.attributes.position.count)/3*(o.count||1)});
 rows.push({pass,x,z,calls,tris:Math.round(tris),p95:times[227],max:times[239],...out()});
 }return rows;
})()`)))
}
