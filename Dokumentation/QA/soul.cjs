module.exports=async({run,pg,wait})=>{
for (let hero of [0,4]){
 await run("introSeen=true;sel="+hero+";reset(false)");
 console.log('base',await run("paused=true;bossDead=true;gate.position.y=8;buildChapter2();p.position.set(300,0,0);chapter2Tick();onGround750(p);prepare79().then(()=>[active,sel,p.userData.knight?.kind79,p.userData.knight?.key,!!model79,clearRay780(p.position,new T.Vector3(302,0,0))])"));
 console.log('test',await run(`(()=>{
 let out={};dev=false;travelPreview694=true;abbey79(.02,0);out.lock=!ilar79;travelPreview694=false;
 abbey79(.02,0);const e=ilar79;out.spawn=e?.live;
 paused=false;inv=0;hp=maxHP();const before=hp;
 for(let i=0;i<185;i++)abbey79(1/60,i);
 out.contact=[hp<before,e.mode,e.life];inv=0;hp=maxHP();sideHit(e,1000);out.half=e.life===310&&e.phase===2;sideHit(e,1000);out.protected=e.life===310;
 for(let i=0;i<110;i++)abbey79(1/60,i);
 out.ruf=e.kind===1;let at=e.at.clone();p.position.z+=2.5;
 for(let i=0;i<83;i++)abbey79(1/60,i);
 out.repeat=e.kind===2&&e.at.equals(at)&&hp===maxHP();
 let prev=ash;sideHit(e,1000);sideHit(e,1000);out.unique=ash-prev===680&&won79();
 for(let i=0;i<123;i++)abbey79(1/60,i);
 out.unlocked=!pane760.hidden&&paused&&!ilar79;choice760(0);showRpg(true,'level');out.button=!$('seal79').classList.contains('hide');return out})()`));
 console.log('button',await run("(()=>{const a=$('seal79'),r=a.getBoundingClientRect();return [r.x,r.y,r.width,r.height,document.elementFromPoint(r.x+4,r.y+4)?.id]})()"));
 await run("describe79();choice760(0)");await pg.waitForFunction(()=>window.qaEval("!swapping79"),null,{timeout:95000});
 console.log('shape',await run("paused=true;[form79(),p.userData.knight.kind79,$('heavy').textContent,scene.children.length]"));
 console.log('skill',await run(`(()=>{
 paused=false;dev=false;cd=anim=dash=inv=0;specialCD=0;p.userData.reaction=p.userData.healing=0;mp=st=100;hp=65;p.position.set(300,0,0);p.rotation.y=Math.PI/2;
 const g=new T.Group();g.position.set(302,0,0);const e={g,i:sideEnemies.length,chapter750:true,life:500,hp:500,elite:true};sideEnemies.push(e);let out={};
 if(!sel){attack(true);out.cost=st===82;hurt(23,g.position);out.caught=hp===65&&echo79===4;cd=0;special();p.userData.impact?.fn();out.reply=e.life<500&&echo79===0;cd=0;attack(true);hurt(15,new T.Vector3(299,0,0));out.back=hp<65&&echo79===0}
 else{for(const t of [0,0,1]){cd=anim=0;cast780(t);p.userData.impact?.fn();for(let i=0;i<22;i++)tick780(1/60)}
 out.anchor=!!anchor79;cd=0;let m=mp;let life=e.life;special();for(let i=0;i<33;i++)thread79(1/60);out.recall=[!!flight79,e.life<life,hp===73,m-mp,specialCD]}
 sideEnemies.pop();p.userData.impact=null;paused=true;save();return out})()`));
 await run('paused=false;reset(true)');console.log('load',await run("paused=true;[active,sel,won79(),form79(),p.userData.knight?.kind79,p.userData.knight?.key]"));
 console.log('rest',await run("rest();[won79(),form79(),!anchor79,!echo79,!ilar79]"));
 await run("atFire=true;toggle79()");console.log('base return',await run("paused=true;[form79(),p.userData.knight?.kind79,p.userData.knight?.key]"));
}
}
