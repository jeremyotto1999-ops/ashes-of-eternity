module.exports=async({run,pg,wait})=>{
 await pg.locator('#new59').tap();await run('unlockAudio();audio.resume()');await run('prime82().then(()=>true)');
 console.log('sound',await run("JSON.stringify([audio.state,bank82.buffer.duration,Object.keys(cues82).length,Object.values(cues82).flat().every(([t,d])=>t+d<=bank82.buffer.duration+.001)])"))
 console.log('tracks',await run(`(async()=>{const result=[];for(let n of ['Unraveling','MarchOfMidnight','Incantation']){let b=await decode82(n+'.mp3');result.push([n,b.duration,b.numberOfChannels])}return result})()`))
 await run('introSeen=true;sel=4;reset(false)');await run('paused=true;true');
 for(let n of ['blood','read','tide','clash','chain','stone'])console.log(n,await run("cue82('"+n+"',.14);cue82('"+n+"',.14);[bank82.last."+n+",voices61.size]"))
 await wait(4800);console.log('end',await run('voices61.size'))
 console.log('states',await run(`(async()=>{paused=false;p.position.x=-87;musicTick();score82.since=-2;musicTick();paused=true;return score82.wanted})()`));
 for(let w of [896,667,568]){
 await pg.setViewportSize({width:w,height:w===896?414:320});
 console.log('HUD',w,await run(`(()=>{paused=true;$('hud').classList.remove('hide');$('bossbar').classList.remove('enemyHidden534');$('enemyName').textContent='GARRAN – WÄCHTER DER LETZTEN GRÄBER';$('prompt79').hidden=false;$('prompt79').textContent='Rückruf · 1.8';const a=$('prompt79').getBoundingClientRect(),b=$('enemyName').getBoundingClientRect();return [a.width,b.width,b.top-a.bottom]})()`))
 }
}
