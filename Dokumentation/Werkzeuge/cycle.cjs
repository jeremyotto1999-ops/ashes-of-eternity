module.exports=async({run,pg,wait})=>{
 await run('introSeen=true;sel=0;reset(false)');
 console.log('cases',await run(`(async()=>{
  paused=true;dev=false;bossDead=true;buildChapter2();found700.add('ilar.79');let result=[],count=0;
  for(let id of [0,4]){sel=id;
   for(let i=0;i<10;i++){
    const on=i%2===0;
    const ok=await dress79(p,++knightGeneration,on);
    found700[on?'add':'delete']('wear79.'+sel);
    const n=p.userData.body.children.filter(o=>o.visible).length;
    if(!ok||n!==1)throw Error('mounts '+n);
    count++
   }
  }
  sel=0;await dress79(p,++knightGeneration,true);found700.add('wear79.0');
  p.position.set(300,0,0);p.rotation.y=Math.PI/2;active=true;paused=false;enemyOn=false;
  const n=sideEnemies.length;const team=[[301,0],[302.4,1],[301.8,-1],[299,0],[303.5,0]].map(([x,z],i)=>{
    const g=new T.Group();g.position.set(x,0,z);const e={g,i:sideEnemies.length,chapter750:true,life:500,hp:500,elite:i===1};sideEnemies.push(e);return e
  });
  st=mp=100;cd=dash=anim=0;echo79=2;special();p.userData.impact?.fn();
  result.push(team.map(e=>[e.life,e.g.position.x]));sideEnemies.splice(n);p.userData.impact=null;paused=true;
  const ok=[];for(let x=290;x<307;x+=.25)if(!walkable701(x,0)||blocked(x,0))ok.push(x);
  return JSON.stringify([count,result,ok,library79.size,rigs79.size])
 })()`))
}
