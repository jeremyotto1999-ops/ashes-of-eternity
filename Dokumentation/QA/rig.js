(()=>{
 const k=p.userData.knight,bone=k.model.getObjectByName('hand_r')||k.model.getObjectByName('R_wrist_041'),grip=k.model.getObjectByName('Grip770')||k.blade,v=new T.Vector3(),q=new T.Vector3();
 paused=false;active=true;dev=false;hp=maxHP();p.userData.reaction=p.userData.healing=anim=dash=0;
 const seen=new Set(),problems=new Set();let max=0,steps=0;
 for(let i=0;i<3600;i++){
 const n=i%360;motion41.walk=n>=90&&n<230;motion41.speed=motion41.walk?(n>=160?3.5:1.55):0;motion41.jog=n>=160&&n<230;
 if(n===230){cd=0;st=100;attack(i%720>360);}
 if(n===285)dash=.26;if(n===317)p.userData.reaction=.32;
 animateKnight(1/60);
 dash=Math.max(0,dash-1/60);anim=Math.max(0,anim-1/60);p.userData.reaction=Math.max(0,p.userData.reaction-1/60);
 seen.add(k.key);if(!k.action||!Number.isFinite(k.action.time)||!k.action.getClip().tracks.length)problems.add(k.key);
 if(n===85&&!k.action.isRunning())problems.add('idle stopped');
 if(bone&&grip){max=Math.max(max,bone.getWorldPosition(v).distanceTo(grip.getWorldPosition(q)));steps++;}
 }
 return {sel,seen:[...seen],problems:[...problems],steps,max,hand:!!bone};
})()
