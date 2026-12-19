from pathlib import Path
import re,json
s=Path('full/index.html').read_text()
def rep(a,b,n=1):
 global s
 c=s.count(a)
 if not c or (n>0 and c!=n):raise ValueError((a[:100],c))
 s=s.replace(a,b)
def between(a,b,w):
 global s
 i=s.index(a);j=s.index(b,i+len(a));s=s[:i]+w+s[j:]
def insert(a,b):rep(a,b+a)
def read(n):return Path(n).read_text()
rep('v0.74.0</title>','v0.76.0 RC</title>')
rep('INTERWOVEN WORLD · v0.75.0 RC · BUILD 7500','DIE VERSTUMMTE WACHT · v0.76.0 RC · BUILD 7600')
rep('v0.75.0 RC · Build 7500','v0.76.0 RC · Build 7600')
rep('sentinel={build:7500','sentinel={build:7600')
for a,b in [('https://cdn.jsdelivr.net/npm/three@0.160.0/build/three.module.js','./engine/three.module.js'),('https://cdn.jsdelivr.net/npm/three@0.160.0/examples/jsm/','./engine/'),('tree_stump_01.glb','world583/tree-stump.glb'),('fern_02.glb','assets/worldquality/v0730/models/fern.glb'),('rock_moss_set_01.glb','assets/worldquality/v0730/models/rock.glb')]:rep(a,b,-1)
# bridge
between('if(k===1){const bridgeMat=','for(let x=start+4;x<start+len;x+=8)',"""if(k===1){
 const bridgeMat=cobble720.clone();bridgeMat.name='7600 Aquädukt · einziges Deck';
 for(const key of ['map','normalMap','roughnessMap','aoMap'])if(bridgeMat[key]){
 const tx=bridgeMat[key]=bridgeMat[key].clone();tx.repeat.set(12,6.25);tx.needsUpdate=true;}
 bridgeMat.color.setHex(0xbdb7a6);
 box(bridgeMat,mid,-.35,0,len,.7,25,g);
 """)
rep("plain,x,-8,z,3,8,7,g","plain,x,-8.25,z,3,7.85,7,g")
rep('rock,x,-8,z,5+r()*4,6+r()*4,7,g','rock,x,-8.45,z,5+r()*4,5.2+r()*2.2,7,g')
rep('box(water,x,.012,-7.8','box(water,x,.036,-7.8')
rep('for(let x=start+3;x<start+len;x+=6)for(let side of [-1,1]){model(\'Wall_Broken\'',"""for(let x=start+3;x<start+len;x+=6)for(let side of [-1,1]){
 if([179,215,221,263,269,305].includes(x)){
 for(const sign of [-1,1])model('Column_Round',plain,x+sign*2.52,0,side*10,.69,2.7,.69,g,true,true);
 continue;
 }model('Wall_Broken'""")
# pairs adjacent have shared posts; keep sightlines across the arch
rep('for(const sign of [-1,1])model(\'Column_Round\',plain,x+sign*2.52','for(const sign of [-1,1])if(!([215,263].includes(x)&&sign===1)&&!([221,269].includes(x)&&sign===-1))model(\'Column_Round\',plain,x+sign*2.52')
# unique horizontal slab for each interval, abutting approaches
between('const deck=stone.clone();deck.color.setHex(0x858074);','for(let x=l.a+4;x<l.b-3;x+=7)',"""const a=l.a-2.5,end=links710.find(q=>q.z===l.z&&q.a>l.a&&q.a<l.b)?.a,stop=end?end-2.5:l.b+2.5;
 const deck=stone.clone();deck.color.setHex(0x928e81);deck.map=stone.map.clone();deck.map.repeat.set((stop-a)/4,1.25);deck.map.needsUpdate=true;
 box(deck,(a+stop)/2,-.18,l.z,stop-a,.36,5,g);
 for(const x of [l.a,l.b]){const edge=x>=74&&x<122?12.5:23.8,len=Math.abs(l.z)-edge-2.5;
 const m=deck.clone();m.map=deck.map.clone();m.map.repeat.set(1.25,len/4);m.map.needsUpdate=true;
 box(m,x,-.18,Math.sign(l.z)*(edge+len/2),5,.36,len,g);}
 """)
rep('for(let x=l.a+4;x<l.b-3;x+=7)','for(let x=l.a+4;x<stop-2;x+=7)')
rep('box(stone,x,-4,l.z,1.8,8,3,g)','box(stone,x,-4.2,l.z,1.8,7.8,3,g)')
rep('x>=l.a-2&&x<=l.b+2&&','x>=l.a-2.25&&x<=l.b+2.25&&')
rep('function rise750(x,z){if(x<26||x>=74&&x<122||linkFloor710(x,z))return 0;',"""function linkDistance760(x,z){let d=1e3;for(const l of links710){if(Math.sign(z)!==Math.sign(l.z))continue;
 d=Math.min(d,Math.max(l.a-x,x-l.b,Math.abs(z-l.z))-2.5,Math.max(Math.min(Math.abs(x-l.a),Math.abs(x-l.b)),Math.abs(z)-32)-2.5);}return d;}
function rise750(x,z){if(x<26||x>=74&&x<122)return 0;""")
rep('y=Math.max(y,q.height*f*u);}return y;', 'y=Math.max(y,q.height*f*u);}return y*smooth740(0,6,linkDistance760(x,z));')
rep('if(!bridge&&linkFloor710(x,z))return -.08;', 'if(!bridge&&Math.abs(z)>19&&linkDistance760(x,z)<=1.4)return -.095+rise750(x,z);')
rep('Math.min(7,edge*.49)*','Math.min(7,edge*.49)*smooth740(1.4,5.5,linkDistance760(x,z))*',2)
routes=json.loads(read('routes.json'));orig=json.loads(s.split('const wqBranches730=')[1].split(';')[0])
for i,pts in enumerate(orig[:8]):
 a=json.dumps(pts,separators=(',',':'));b=json.dumps(routes[19+i][1],separators=(',',':'))
 for key in ['pg','vg','ag']:
  if 'trail('+key+','+a+')' in s:rep('trail('+key+','+a+')','trail('+key+','+b+')')
between('const wqBranches730=',';', 'const wqBranches730='+json.dumps([r[1] for r in routes[19:]+routes[:19]],separators=(',',':')))
between('const routes750=',';', 'const routes750='+json.dumps(routes[:19],separators=(',',':')))
rep('for(const [i,pts] of routes750) trail','for(const [i,pts] of routes750) if(i!==2)trail')
# death
for a,b in [('Death:[49,50.25]','Death:[14.67,15.75]'),('Death:[8.85,9.79]','Death:[8.85,9.7083333]'),('Death:[14.4,15.75]','Death:[14.4,15.54]')]:rep(a,b)
rep('function undeadPlay(u,name,duration=0){','function undeadPlay(u,name,duration=0){if(u.terminal760&&name!=="Death")return;if(name==="Death"&&!u.clips.has(name))return;')
rep('if(dead){syncUndead(g,u);undeadLive.delete(g);','if(dead){syncUndead(g,u);undeadLive.delete(g);u.terminal760=true;u.hit=0;u.mixer.stopAllAction();u.action=u.retiring=null;u.name="";')
rep("if(enemyOn&&b.visible&&stage<=3)","if(enemyOn&&bhp>0&&b.visible&&stage<=3&&!(stage<3?killed[stage]:bossDead))")
rep("function spawn(){clearUndead(b);clearRoot();if(stage>3)","function spawn(){clearUndead(b);clearRoot();if(stage>3||stage<3&&killed[stage])")
rep("function damage(n){if(!active||!enemyOn||bhp<=0","function damage(n){if(!active||!enemyOn||bhp<=0||(stage===3?bossDead:stage<3&&killed[stage])")
rep("if(bhp<=0){bhp=0;hud();","if(bhp<=0){bhp=0;state='dead';timer=0;enemyOn=false;hud();")
rep("if(e.chapter750||!e.g.visible||(!door664","if(e.chapter750||e.dead760||e.life<=0||sideCleared[e.i]||!e.g.visible||(!door664")
rep("if(!e.g.visible||e.life<=0)return;impactAudio750();","if(!active||sideEnemies[e.i]!==e||!e.g.visible||e.dead760||sideCleared[e.i]||e.life<=0)return;impactAudio750();")
rep("if(e.life<=0)enemy61(e,'death');","if(e.life<=0){e.life=0;e.wind=e.recover541=false;e.dead760=sideCleared[e.i]=true;enemy61(e,'death');}")
if Path('content.py').exists():exec(read('content.py'))
Path('game/index.html').write_text(s)
Path('build.mjs').write_text(re.search(r'<script type="module">(.*?)</script>',s,re.S)[1])
