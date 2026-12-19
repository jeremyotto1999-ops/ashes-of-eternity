insert("let sideCleared=[],sideClaimed=false,sideEnemies=[];",read('quest.js')+'\n')
insert('</style>\n' if False else '*{box-sizing:border-box;', """#jorin760:not([hidden]){position:fixed;inset:0;display:grid;place-items:center;pointer-events:auto;background:rgba(7,11,12,.64);z-index:999999}
#jorin760 article{background:linear-gradient(130deg,#232827,#14181a 85%);width:min(590px,88vw);padding:clamp(12px,4vh,30px) 5%;max-height:94dvh;overflow:auto;touch-action:pan-y;color:#f6ead3;box-shadow:0 10px 60px #000b;border:1px solid #988359;text-align:left}
#jorin760 small{font:11px system-ui;letter-spacing:.21em;color:#d4b989}#jorin760 h2{color:#ffe0a2;font:clamp(23px,6vh,36px) 'Pirata One',serif;margin:4px 0}
#jorin760 p{white-space:pre-line;font:clamp(15px,3.8vh,19px)/1.34 Georgia,serif;margin:8px 0 15px;touch-action:pan-y}
#jorin760 footer{display:flex;gap:6px;flex-wrap:wrap}#jorin760 button{position:static;min-height:44px;background:#302d24;color:#ffdfaa;padding:7px 12px;border:1px solid #967747;font:15px Georgia;flex:auto;width:auto;height:auto;touch-action:manipulation}
""")
rep("function press750(id){","function press750(id){if(!pane760.hidden){choice760(id==='heavy'?1:id==='pause'?options760.length-1:id==='interact'||id==='light'?0:-1);return;}")
rep("window.addEventListener('keydown',e=>{if(!active","window.addEventListener('keydown',e=>{if(!pane760.hidden){e.preventDefault();if(!e.repeat)choice760(({KeyE:0,Enter:0,Space:0,Digit1:0,Digit2:1,Digit3:2,Escape:options760.length-1})[e.code]);return;}if(!active")
rep("target.visible=false;const link=nearLink710();$('interact').classList.toggle('hide',nearestFire()<0&&!link);$('interact').textContent=link?'Abkürzung öffnen':'Rasten';","target.visible=false;const link=nearLink710(),job=action760();$('interact').classList.toggle('hide',nearestFire()<0&&!link&&!job);$('interact').textContent=link?'Abkürzung öffnen':job?.label||'Rasten';")
rep("if(link){openLink710(link);return;}if(questAction664())","if(link){openLink710(link);return;}const job=action760();if(job){use760(job);return;}if(questAction664())")
rep("add('Der letzte Name',questHint664());","add('Der letzte Name',questHint664());if(bossDead)add('Die letzte Überfahrt',note760());")
rep("function updateSide(dt,t){if(!active)return;","function updateSide(dt,t){if(!active)return;tickPlaces760(dt,t);")
rep("body.scale.setScalar(sel===1||sel===3?.65:1)","body.scale.setScalar(!p.userData.knight&&(sel===1||sel===3)?.65:1)")
rep("async function reset(resume=false){if(loading)return;","async function reset(resume=false){if(loading)return;pane760.hidden=true;options760=[];if(scene760)scene760.visible=false;")
rep('if(e.g.visible&&e.x<=-150&&!undeadLive.has(e.g))','if(e.g.visible&&e.x<=-150&&e.g.position.distanceToSquared(p.position)<=484&&!undeadLive.has(e.g))')
rep('{"x":155,"z":17,"name":"Ausgemergelter Wächter"','{"x":154,"z":17,"name":"Ausgemergelter Wächter"')
# Keep the boundary away from float32 frame bleed in AnimationUtils.subclip.
rep('Death:[8.85,9.7083333]','Death:[8.85,9.666667]')
rep('Death:[14.4,15.54]','Death:[14.4,15.458333]')
rep("const c=T.AnimationUtils.subclip(src,name,Math.round(lo*24),Math.round(hi*24),24);\n  if(!c.tracks", "const c=T.AnimationUtils.subclip(src,name,Math.round(lo*24),Math.round(hi*24)+(name==='Death'?.5:0),24);\n  if(!c.tracks")
rep("g.position.distanceToSquared(p.position)<81);","g.position.distanceToSquared(p.position)<81);")
rep("if(!e.chapter750)continue;const g=e.g", "if(!e.chapter750)continue;const g=e.g")
rep("const aggro=d<8.5&&height<1.6","const aggro=d<8.5&&height<1.6&&Math.hypot(p.position.x-126,p.position.z-5)>2.35")
rep("if(active&&d<e.reach750&&height<1.2", "if(active&&Math.hypot(p.position.x-126,p.position.z-5)>2.35&&d<e.reach750&&height<1.2")
rep('if(active&&e.life>0&&inv<=0&&nearestFire()<0','if(active&&e.life>0&&inv<=0&&Math.hypot(b.x-126,b.z-5)>2.35&&nearestFire()<0')
rep('let jorin760,loadJ760,beacons760=[],gest760=0,scene760;', 'let jorin760,loadJ760,beacons760=[],gest760=0,scene760;')
rep('held.position.set(0,.08,-.035);held.rotation.x=1.57;',"""held.position.set(0,.08,-.035);held.rotation.x=1.57;
 const wick=new T.Sprite(new T.SpriteMaterial({map:glow760(),color:0xffba57,transparent:true,opacity:.92,depthWrite:false,blending:T.AdditiveBlending}));wick.scale.set(.74,.74,1);wick.position.y=.2;held.add(wick);""")
rep('if(!scene760)return;scene760.visible=enabled;', 'if(!scene760)return;scene760.visible=enabled;')
rep("if(a.id==='npc'){\n gest760=1.06;", "if(a.id==='npc'){\n gest760=1.06;")
rep("if(!paused){animateKnight(dt);","if(!pane760.hidden&&jorin760)tickPlaces760(dt,now/1000);if(!paused){animateKnight(dt);")
rep("if(!pane760.hidden){choice760(id==='heavy'?1:id==='pause'?options760.length-1:id==='interact'||id==='light'?0:-1);return;}","if(!pane760.hidden){choice760(id==='heavy'?1:id==='pause'||id==='dodge'?options760.length-1:id==='interact'||id==='light'?0:-1);return;}")
# Architectural features embedded in the arcade. Side props use the existing occlusion and instancing system.
insert(" const pg=chapter2Sectors[1].g,", """ const vault760=chapter2Sectors[5].g;
 sitePatch740(245,15,'crypt',vault760);
 model('Arch_Gothic',plain,245,0,10.48,4.35,4.28,.72,vault760,false,true);
 for(const sign of [-1,1]){
 const xx=245+sign*3.1;
 model('Column_Round',plain,xx,0,10.98,1.08,3.8,1.08,vault760,true,true);
 model('Window_Open',plain,245+sign*5.7,.74,10.33,2.4,2.18,.55,vault760,false,true);
 }
 model('Cart',wood,124.4,0,6.85,2.3,1.4,1.4,chapter2Sectors[3].g,true,true);
 model('Bench_1',plain,129.2,0,6.7,1.7,.72,.68,chapter2Sectors[3].g,true,true);
 """)
rep("const critical=[...fires,...westernFinds","const critical=[[126,5],[144,-5],[245,15],[58,17],[154,17],...fires,...westernFinds")
zones=json.JSONDecoder().raw_decode(s.split('const wqZones730=')[1])[0]
def zone(i,k,rows,kind='low'):
 zones[i]['batches'].setdefault(k,[]).extend([[x,z,h,a,0,kind] for x,z,h,a in rows])
zone(12,'sarcophagus',[(239,12.4,1.12,-.16),(251,12.4,1.12,.16)],'solid')
zone(12,'urn',[(239.95,12.2,.72,.2),(250,11.86,.75,-.4),(249.5,12.56,.54,.24)],'solid')
zone(12,'bonePile',[(241,12.3,.24,.46),(250.9,14.4,.28,.7),(247.9,12.36,.21,-.5),(239.8,15.9,.26,-.1)])
zone(12,'periwinkle',[(240,11.35,.27,.25),(240.5,11.6,.35,-.3),(249.1,11.24,.31,.3),(248.35,11.71,.24,.55)])
zone(8,'deadTree',[(62.9,18.75,4.78,.52)],'tall')
zone(8,'fern',[(54.8,14.2,.59,.9),(55.6,14.56,.39,.61),(60.7,13.4,.48,-.4),(60.7,14,.62,-.3),(53.8,20.23,.57,.45)])
zone(8,'flowerGroup',[(55.1,13.6,.46,.5),(55.6,14.05,.34,-.6),(59.55,14.1,.38,.72),(60.1,13.56,.43,-.5),(61.1,13.83,.34,.2),(60.3,19.5,.4,.7),(59.66,19.92,.31,.8),(58.73,20.3,.32,-1.1),(54.67,20.3,.34,-.44)])
zone(10,'sack',[(125.55,7,.6,.3),(125.7,7.6,.44,.74)],'solid')
zone(10,'basket',[(129.88,6.18,.43,-.19)])
between('const wqZones730=',';', 'const wqZones730='+json.dumps(zones,separators=(',',':'),ensure_ascii=False))
rep("['cloth1','cloth2','cloth3']","['cloth1','cloth2']")
rep("['handleCoins','handleCoins2']","['handleCoins']")
rep("names.map(n=>'assets/audio/extra42-'+n+'.mp3')","names.map(n=>'audio61/'+n+'.mp3')")
rep("for(const list of Object.values(samples39))for(const url of list)if(!cache39.has(url))fetchSample39(url);","warm39_760();")
insert("function fetchSample39(url)", """function warm39_760(){
 if(warm39_760.busy)return;warm39_760.busy=true;
 const set=new Set(Object.values(samples39).flat());
 const next=()=>{if(!set.size)return;if(document.hidden||loading){setTimeout(next,500);return;}
 const url=set.values().next().value;set.delete(url);
 fetchSample39(url).finally(()=>setTimeout(next,90));};setTimeout(next,160);
}
""")
rep("const loader=new GLTFLoader(),base=await deadline493(knightFile5412(loader,knightFiles5412[0]),28000);","const loader=new GLTFLoader(),base=await deadline493(knightFile5412(loader,knightFiles5412[0]),60000);")
# The primary actor object is shared. A delayed hit must remember which encounter it targeted.
rep("function damage(n){if(!active","function damage(n,expected760=stage){if(stage!==expected760||!active")
rep("else if(enemyOn&&stage===hit.stage)damage(n);","else if(enemyOn&&stage===hit.stage)damage(n,hit.stage);")
rep("dist()<c[5]+(h?.35:0))damage(n);","dist()<c[5]+(h?.35:0))damage(n,attackStage);")
rep("let e=sideTarget();specialCD=","const owner760=stage;let e=sideTarget();specialCD=")
rep("else if(dist()<3.2)damage(25);","else if(dist()<3.2&&lineClear750(p.position.x,p.position.z,b.position.x,b.position.z))damage(25,owner760);")
rep("shots.push({m,n,t:1.2})","shots.push({m,n,t:1.2,owner760:stage})")
rep("damage(a.n);if(!shots.length)","damage(a.n,a.owner760);if(!shots.length)")
