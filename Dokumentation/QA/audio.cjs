module.exports=async({run,pg,wait})=>{
 await pg.locator('#new59').tap();await run('unlockAudio();audio.resume()');await run('prime82().then(()=>true)');
 console.log('bank',await run("JSON.stringify([audio.state,bank82.buffer.duration,Object.keys(cues82).length,Object.values(cues82).flat().every(([t,d])=>t+d<=bank82.buffer.duration+.001)])"))
 await run('introSeen=true;sel=4;reset(false)');await run('paused=true;true');
 for(let n of ['blood','read','tide','clash','chain','stone'])console.log(n,await run("cue82('"+n+"',.14);cue82('"+n+"',.14);[bank82.last."+n+",voices61.size]"))
 await wait(4800);console.log('end',await run('voices61.size'))
}
