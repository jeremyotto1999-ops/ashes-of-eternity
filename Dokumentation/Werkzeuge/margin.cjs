module.exports=async({run})=>{
 await run('introSeen=true;sel=4;reset(false)');
 await run('paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(300,0,0);chapter2Tick();prepare79().then(()=>true)');
 console.log(await run(`(()=>{
 active=true;dev=false;travelPreview694=false;abbey79(.02,0);const e=ilar79;sideHit(e,80);let v=e.life,ans=[];
 for(let [x,z] of [[293,0],[292,0],[298,6],[298,-6],[299,-8],[290,2.5],[266,0],[297,0]]){
 p.position.set(x,0,z);inv=80;for(let i=0;i<320;i++)abbey79(.016,i/60);
 ans.push([x,z,e.life,!!e.away,ilar79===e,$('word79').textContent]);if(ilar79!==e||e.life!==v)throw Error('forgot')
 }
 rest();return JSON.stringify([ans,!ilar79,!won79()])})()`))
}
