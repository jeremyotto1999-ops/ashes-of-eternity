insert("let sideCleared=[],sideClaimed=false,sideEnemies=[];",read('combat.js')+'\n')
rep('function enemy61(e,event){','function enemy61(e,event){if(e?.role760)return sound760(e,event);')
rep('function resetSide(){for(const e of sideEnemies){',"function resetSide(){for(const e of sideEnemies){cancel760(e);")
rep('impactAudio750();e.life-=dev?', 'impactAudio750();if(e.role760)n=defend760(e,n);e.life-=dev?')
rep("e.dead760=sideCleared[e.i]=true;enemy61", "e.dead760=sideCleared[e.i]=true;cancel760(e);enemy61")
rep("sideCleared[e.i]=true;ash+=e.chapter750?", "sideCleared[e.i]=true;if(e.role760)reward760(e);else{ash+=e.chapter750?")
rep("loot(false,false);if(e.i===0&&e.elite)","loot(false,false);}if(e.i===0&&e.elite)")
rep("if(!enabled||home>26||e.life<=0||sideCleared[e.i]){g.visible=false;","if(!enabled||home>26||e.life<=0||sideCleared[e.i]){if(e.role760)cancel760(e);g.visible=false;")
rep("if(!undeadAssets.has(e.key750)){g.visible=false;continue;}","if(!undeadAssets.has(e.key750)){if(e.role760)enemyAsset760(e.role760);g.visible=false;continue;}")
rep("g.visible=true;g.userData.body.visible=false;\n  const dx=", """g.visible=true;g.userData.body.visible=false;
  if(e.role760&&!e.heard760&&audio){for(const id of audio760[e.role760])request61(id);e.heard760=true;}
  const dx=""")
rep("if(d<9&&d<nearD){nearest=e;nearD=d;}","""if(d<9&&d<nearD){nearest=e;nearD=d;}
  if(e.role760){attacking=tickRole760(e,dt,t,attacking,aggro,d,atHome);continue;}""")
rep("g.position.distanceToSquared(p.position)<36);","g.position.distanceToSquared(p.position)<81);")
rep("if(near)$('hint').textContent=near.wind?", "if(near)$('hint').textContent=near.strike760?.hint|| (near.brace760?'Schild · schwer angreifen!':near.wind?")
rep("?'Gelegenheit zum Gegenangriff':'';if(door664", "?'Gelegenheit zum Gegenangriff':'');if(door664")
rep("const w=p.userData.knight?weapon:p.userData.arms[1]","const w=p.userData.knight?(sel?p.userData.knight.model.getObjectByName('hand_r'):weapon):p.userData.arms[1]")
if Path('quest.py').exists():exec(read('quest.py'))
