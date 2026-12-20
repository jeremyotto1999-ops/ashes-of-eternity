(()=>{
 const results=[];const test=(key,v)=>results.push([key,!!v]);dev=false;paused=false;active=true;inv=0;
 const hero=p.userData.knight;test('model',hero?.model.getObjectByName('Grip770'));
 const at=x=>p.position.set(x,0,0);at(-169);for(const q of sideEnemies)q.g.visible=false;
 enemyOn=true;stage=0;state='idle';b.position.set(-164,0,0);b.visible=true;bhp=enemyMax=500;rare=false;hp=60;st=100;mp=40;
 const fire=i=>{cd=dash=0;st=100;anim=0;p.userData.reaction=p.userData.healing=0;cast780(i);animateKnight(.016);const a=p.userData.impact;if(a){p.userData.impact=null;a.fn();}for(let j=0;j<52;j++)tick780(.016);return !!a;};
 test('unmarked',!fire(2));test('pulse',fire(0)&&bhp<500&&mp===48&&marks780.get(b)?.n===1);test('stack',fire(0)&&marks780.get(b)?.n===2);
 test('return',fire(2)&&hp===70&&mp===16&&!marks780.has(b));test('cooldown',!fire(2));test('cost',fire(1)&&hp===64);hp=5;test('safe',!fire(1)&&hp===5);
 mp=80;hp=60;fire(0);const v=bhp;test('lance',fire(1)&&v-bhp>=40&&!marks780.has(b));
 fire(0);tick780(5.1);test('expired',!marks780.size);
 b.position.x=-157;test('range',!fire(0));b.position.x=-164;
 const o={x:-166,z:0,w:.25,d:4};obstacles.push(o);test('blocked',!fire(0));o.disabled=true;
 cast780(0);const a=p.userData.impact;if(a){a.fn();p.userData.impact=null;}o.disabled=false;const pre=bhp;tick780(1);test('gate',a&&bhp===pre&&darts780.length===0);o.disabled=true;
 enemyOn=false;b.visible=false;const e=sideEnemies[0];e.g.position.set(-164,0,0);e.g.visible=true;const life=e.life;
 test('side',fire(0)&&e.life<life);test('marks',marks780.size>0);clear780();test('clean',!marks780.size&&!darts780.length);
 return {results,remaining:bhp};
})()
