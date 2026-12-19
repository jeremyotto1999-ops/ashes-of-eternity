import re
from pathlib import Path
s=Path('base/index.html').read_text()
def rep(a,b,n=1):
 global s
 assert s.count(a)==n,(a,s.count(a))
 s=s.replace(a,b)
def between(a,b,w):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+w+s[j:]
def css(w):
 global s
 i=s.index('<script type="importmap">');s=s[:i]+'<style>'+w+'</style>'+s[i:]
def commit():
 Path('game/index.html').write_text(s)
 Path('build.mjs').write_text(re.search(r'<script type="module">(.*?)</script>',s,re.S)[1])
rep("!e.target.closest('#rpg')&&!e.target.closest('#menu')","!e.target.closest('#rpg,#menu,#jorin760,#pause60,#settingsPanel,input,select,summary,[role=dialog]')")
rep("paused=true;dx=dz=0;stickID=null;keys750.clear();pane760.hidden=false;","paused=true;clearInput534();keys750.clear();pane760.hidden=false;pane760.querySelector('p').scrollTop=0;")
rep("a.onclick=()=>choice760(i);row.append(a);", "a.type='button';a.onclick=()=>{if(options760===opts)choice760(i)};row.append(a);")
rep("function choice760(i){", """const close770=document.createElement('button');close770.className='close770';close770.textContent='×';close770.setAttribute('aria-label','Gespräch schließen');pane760.querySelector('article').append(close770);
pane760.setAttribute('aria-modal','true');pane760.setAttribute('aria-label','Die letzte Überfahrt');
function dismiss770(){if(pane760.hidden)return;options760=[];pane760.hidden=true;paused=false;clearInput534();keys750.clear();}
close770.onclick=dismiss770;
function choice760(i){""")
rep("options760=[];pane760.hidden=true;paused=false;keys750.clear();if(act)act();","dismiss770();if(act)act();")
rep("if(!pane760.hidden){choice760(id==='heavy'?1:id==='pause'||id==='dodge'?options760.length-1:", "if(!pane760.hidden){if(id==='pause'||id==='dodge')return dismiss770();choice760(id==='heavy'?1:")
rep("if(!pane760.hidden){e.preventDefault();if(!e.repeat)choice760(","if(!pane760.hidden){if(e.code==='Escape')return dismiss770();if(e.code==='Tab'){e.preventDefault();const bs=[...pane760.querySelectorAll('button')];bs[(bs.indexOf(document.activeElement)+(e.shiftKey?-1:1)+bs.length)%bs.length].focus();return}if(['Enter','Space'].includes(e.code)&&pane760.contains(document.activeElement))return;e.preventDefault();if(!e.repeat)choice760(")
css("""#jorin760 article{position:relative;display:flex;flex-direction:column;overflow:hidden;padding:clamp(10px,4vh,24px) clamp(14px,4vw,36px);max-height:92vh;max-height:92dvh}
#jorin760 h2{padding-right:36px;font-weight:400}#jorin760 p{overflow-y:auto;overscroll-behavior:contain;color:#ebe3cf}#jorin760 footer,#jorin760 h2,#jorin760 small{flex:none}
#jorin760 button.close770{position:absolute;top:3px;right:4px;width:44px;background:transparent;border:0;font:26px Georgia}
#jorin760 button:focus-visible,#jorin760 button:active{outline:2px solid #ffc96e;outline-offset:-3px;background:#584129}
#jorin760 footer button:first-child{background:linear-gradient(115deg,#51422c,#372f22)}
""")
commit()
between('function blocked(x,z)','function collide(old)',Path('perf.js').read_text())
rep('function enemyRender531(){for(const g of [b,...sideEnemies.map(e=>e.g)]){','function enemyRender531(){for(let i=-1;i<sideEnemies.length;i++){const e=sideEnemies[i],g=e?e.g:b;')
rep('&&!sideEnemies.some(e=>e.g===g&&e.chapter750)','&&!e?.chapter750')
rep('let g=sideModel(a.elite,i);','let g=sideModel(a.elite,i);g.userData.sideIndex770=i;')
rep('sideEnemies.find(x=>x.g===g)','sideEnemies[g.userData.sideIndex770]')
rep('sideEnemies.find(e=>e.g===g)?.elite','sideEnemies[g.userData.sideIndex770]?.elite')
rep("function hud(){","function write770(el,v){if(el.textContent!==v)el.textContent=v;}function hud(){")
rep("+ash+' Asche'}\nlet loading","+ash+' Asche';}\nlet loading")
for el in ['interact','hpText']:
 s=re.sub(r"\$\('"+el+r"'\)\.textContent=(?!=)([^;]+);",r"write770($('"+el+r"'),\1);",s)
rep('function tickChapterEnemies750(dt,t){','let gap770=0;function tickChapterEnemies750(dt,t){gap770=Math.max(0,gap770-dt);')
rep('let attacking=sideEnemies.some','let attacking=gap770>0||sideEnemies.some')
rep("sound760(e,'attack');e.clock", "gap770=.48;sound760(e,'attack');e.clock")
rep("e.key750==='monster750'?1.20:.70;attacking=false;","e.key750==='monster750'?1.20:.70;attacking=true;gap770=.45;")
rep("const walking=u.speed43>.16;","const walking=u.speed43>(['Walk','Run'].includes(u.name)?.12:.24);")
rep("&&u.speed43>1.55)","&&u.speed43>(u.name==='Run'?1.38:1.72))")
rep("if(d<9||u.acc>=1/24)","if(d<9||wind||u.hit>0||u.acc>=(d<16?1/24:1/15))")
commit()
rep('let sideCleared=[],',"""sideSites.push({x:46,z:-13,name:'Grabhund',hp:58,elite:false,chapter750:true,key750:'hound',role760:'hound',id750:'watch770-pack',scale750:1,phase750:2.1,patrol750:1.38,speed750:2.65,flank770:true});
"""+Path('fauna.js').read_text()+'let sideCleared=[],')
rep('function resetSide(){','function resetSide(){gap770=0;quiet770();')
rep('tickPlaces760(dt,t);let near=', 'tickPlaces760(dt,t);tickGrove770(dt,t);let near=')
rep('function defend760(e,n){',"function defend760(e,n){if(e.role760==='hart'&&n>0&&!e.provoked770){e.provoked770=true;e.clock=Math.max(.56,e.clock);sound760(e,'windup');}")
rep('const chase=aggro&&atHome<9.5;',"""if(role==='hart'&&d>12&&atHome<2.1)e.provoked770=false;
 if(role==='hound')aggro=pack770(e,d,aggro,dt);
 const chase=aggro&&!neutral770(e)&&atHome<9.5;""")
rep('if(d<9&&d<nearD)', 'if(!neutral770(e)&&d<9&&d<nearD)')
rep("if(!enabled||home>26||e.life<=0||sideCleared[e.i]){","if(!enabled||home>26||e.life<=0||sideCleared[e.i]){e.provoked770=e.tracking770=false;e.call770=0;")
rep("if(role==='pike'&&d<1.6","""if(role==='hound'&&(busy||e.flank770&&d>3.1)&&sideEnemies.some(o=>o!==e&&o.role760==='hound'&&o.life>0&&o.g.visible&&o.g.position.distanceToSquared(a)<100)){
   const turn=Math.atan2(e.x-q.x,e.z-q.z)+(e.flank770?1.03:-.86),r=busy?3.15:2.32;
   tx=q.x+Math.sin(turn)*r;tz=q.z+Math.cos(turn)*r;speed*=.84;
   if(!canStep760(e,tx,tz)){tx=q.x;tz=q.z;}
  }else if(role==='pike'&&d<1.6""")
rep('else if(canStep760(e,a.x,zz))a.z=zz;',"""else if(canStep760(e,a.x,zz)&&Math.abs(zz-a.z)>.001)a.z=zz;
 else{const heading=Math.atan2(tx-a.x,tz-a.z);for(const off of [.65,-.65,1.26,-1.26,1.69,-1.69]){
 const x=a.x+Math.sin(heading+off)*dt*speed,z=a.z+Math.cos(heading+off)*dt*speed;if(canStep760(e,x,z)){a.x=x;a.z=z;break;}}}""")
rep("else if(canStep760(e,xx,a.z))","else if(Math.abs(xx-a.x)>.001&&canStep760(e,xx,a.z))")
for t in ['e=>e.chapter750&&e.g.visible&&e.life>0&&(e.wind','e=>e.g.visible&&e.g.position.distanceTo(p.position)<8','e=>e.g.visible&&e.life>0&&e.g.position.distanceTo(p.position)<5']:
 rep(t,t.replace('e=>','e=>!neutral770(e)&&'))
rep('return out.sort((a,b)=>a.g.position.distanceToSquared(p.position)-b.g.position.distanceToSquared(p.position));','return out.sort((a,b)=>Number(neutral770(a.e))-Number(neutral770(b.e))||a.g.position.distanceToSquared(p.position)-b.g.position.distanceToSquared(p.position));')
rep('.sort((a,b)=>a.g.position.distanceTo(p.position)-b.g.position.distanceTo(p.position))[0]', '.sort((a,b)=>Number(neutral770(a))-Number(neutral770(b))||a.g.position.distanceToSquared(p.position)-b.g.position.distanceToSquared(p.position))[0]')
commit()
rep("function recommendation(){let a=attrs,main=","function recommendation(a=attrs){let main=")
rep("function cost(){return Math.round(100*Math.pow(1.23,level-1))}","function cost(lv=level){return Math.round(100*Math.pow(1.23,lv-1))}")
rep("function renderRpg(tab){",Path('level.js').read_text()+"function renderRpg(tab){")
between("if(tab==='level'&&!atFire)","else{if(!bag.length)list.textContent","if(tab==='level'){levels770(rows);return;}")
rep("textContent='Auto: '+(autoEquip?", "textContent='Auto-Ausrüstung · '+(autoEquip?")
rep('>Quest</button>','>Journal</button>')
rep("if(nav[tab])$(nav[tab]).classList.add('current');","if(nav[tab]){const n=$(nav[tab]);n.classList.add('current');const v=$('rpgNav5422');v.scrollLeft=Math.max(0,n.offsetLeft-v.clientWidth/2+n.offsetWidth/2);}")
s+='\n<style>'+Path('level.css').read_text()+'</style>'
rep('0.76.0 RC','0.77.0 RC',3)
rep('BUILD 7600','BUILD 7700')
rep('Build 7600','Build 7700')
rep('DIE VERSTUMMTE WACHT','SPUREN IM HAIN')
rep('<strong>WÄCHTER GEFALLEN</strong>','')
rep('<span>Die Totenwacht ist befreit</span>', '<span>Das Tor zum Pilgerweg öffnet sich</span>')
rep('Die Totenwacht ist bezwungen. Das Tor ist offen. Folge dem Weg zur Abtei der gebrochenen Gelübde.', 'Geh durch das Osttor auf den Pilgerweg.')
rep("bossDead?'Garran wurde bezwungen. '+nextGoal():nextGoal()", "bossDead?'Garrans Tor ist offen.':nextGoal()")
rep("if(bossDead)add('Die letzte Überfahrt',note760());","if(bossDead){add('II · Abtei der gebrochenen Gelübde',nextGoal());add('Die letzte Überfahrt',note760());}")
rep('Das Heiligtum ist eine Weltbau-Vorschau; der zweite Boss folgt später. Kehre über einen Aschenfeuerpunkt zurück.', 'Am Heiligtum endet der begehbare Weg. Nutze das Aschenfeuer für die Rückreise.')
rep("notify('Gerastet · Besiegte Gegner bleiben tot')","notify('Kräfte und Heilungen erneuert')")
rep("notify('Garran · Die Pflicht');","")
rep("notify('Garran · Die Erinnerung');","")
rep("Am Fuß des Aquädukts wartet ein Mann mit einer Laterne auf der Dorfseite.","Auf der Dorfseite des Aquädukts steht ein Mann mit einer Laterne.")
rep('Auf der westlichen Dorfseite trägt ein Mann eine Laterne.', 'Am westlichen Dorfrand steht ein Mann mit einer Laterne.')
rep('Sieh am Dorfbrunnen nach. Dort haben wir unsere Zeichen eingeritzt.', 'Fühl unter den Rand des Dorfbrunnens. Dort haben wir unsere Zeichen eingeritzt.')
rep('Die Flamme ist kaum größer als ein Fingernagel. Ihr Schein fällt weit hinaus aufs Wasser. Was soll einem Heimkehrer den Weg weisen?', 'Das Licht fällt aufs Wasser. Der Schirm lässt sich zum Dorf drehen.')
rep('Ich warte noch ein wenig. Nimm meinen Knoten. Er hielt das Boot selbst bei Hochwasser.', 'Ich bleibe noch. Hier, nimm den Knoten. Er hat mein Boot durch jedes Hochwasser gehalten.')
rep('2 Schmiedematerial','2 Schmiedesplitter',2)
commit()
rep("const once=!key.endsWith('_Loop');","const once=key!=='Sword_Idle'&&!key.endsWith('_Loop');")
rep("function notify(t,kind='small',item=null){const el=$('lootNotice');","function notify(t,kind='small',item=null){const el=$('lootNotice');if(kind==='small'&&!item&&t===el.textContent&&performance.now()<noticeUntil)return;")
rep("const mount=new T.Group();mount.position.set(-.018", "const mount=new T.Group();mount.name='Grip770';mount.position.set(-.018")
rep("if(aggro&&!e.tracking770){","if(aggro&&!e.tracking770&&!e.call770){")
rep("e.tracking770=aggro;", "e.tracking770=aggro;if(aggro)e.call770=3;")
rep("function rest(){stDelay750=0;", "function rest(){for(const e of sideEnemies)if(e.role760==='hart'&&e.life>0){e.provoked770=false;cancel760(e);e.wind=false;e.clock=1;}stDelay750=0;")
rep("if(!pane760.hidden){if(e.code==='Escape')return dismiss770();","if(!pane760.hidden){if(e.code==='Escape'){e.preventDefault();return dismiss770();}")
rep("if(['Enter','Space'].includes(e.code)&&pane760.contains(document.activeElement))return;","if(['Enter','Space'].includes(e.code)&&pane760.contains(document.activeElement)){e.preventDefault();if(!e.repeat)document.activeElement.click();return;}")
commit()
