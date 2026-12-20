module.exports=async({run,pg,wait})=>{
 let n=0;let bad=0;await pg.route("**/vhal-overlord.glb*",r=>++bad===1?r.fulfill({status:200,body:"bad"}):r.continue());
 const fail=r=>{n++;return r.fulfill({status:404,body:'not found'})};
 await pg.route('**/enemy-grave-skeleton.glb*',fail);
 await run('introSeen=true;sel=0;reset(false)');
 await run('paused=true;loadUndead()');
 console.log('permanent',n,await run("[active,...undeadAssets.keys()]"));
 console.log('koloss',await run("p.position.set(-21,0,0);selectEncounter();repairEnemyModels5314(.6);enemyRender531();[stage,enemyOn,b.userData.body.visible,undeadLive.get(b)?.key]"));
 // persistent failure through end
 await run("p.position.set(1,0,0);selectEncounter();repairEnemyModels5314(.6);loadVhal572()");
 console.log('garran',bad,await run("repairEnemyModels5314(.6);enemyRender531();hudLast535=-100;updateEnemyHUD534(null);[stage,enemyOn,undeadLive.get(b)?.key,b.userData.body.visible,$('bossbar').classList.contains('enemyHidden534'),state]"));
}
