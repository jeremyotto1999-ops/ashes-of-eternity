from pathlib import Path
import re
s=Path('base/index.html').read_text()
def rep(a,b,n=1):
 global s
 assert s.count(a)==n,(a,s.count(a))
 s=s.replace(a,b)
def between(a,b,w):
 global s
 i=s.index(a);j=s.index(b,i);s=s[:i]+w+s[j:]
def js(name):return Path(name+'.js').read_text()+'\n'
def commit():
 Path('game/index.html').write_text(s)
 Path('build.mjs').write_text(re.search(r'<script type="module">(.*?)</script>',s,re.S)[1])
rep('0.77.0 RC','0.78.0 RC',3);rep('BUILD 7700','BUILD 7800');rep('Build 7700','Build 7800');rep('SPUREN IM HAIN','BLUT UND GELÜBDE')
rep('./assets/models/forged-iron-lantern.glb','./assets/780/weglicht.glb')
rep('assets/models/forged-iron-lantern.glb','assets/780/weglicht.glb')
rep('assets/models/standing-dead-512.glb','assets/worldquality/v0730/models/deadTree.glb')
rep("3:'scythe_demon'","3:'scythe_demon',5:'staff_magma'")
rep("'./assets/760/'+n+'.glb'","(n==='staff_magma'?'./assets/780/':'./assets/760/')+n+'.glb'")
rep("const k=await outfit760(index);","const k=await outfit760(index===4?5:index);")
rep("outfit760(index).then","outfit760(index===4?5:index).then")
rep('0xed837a,0xe7be86','0xed837a,0xe7be86,0xffffff')
rep('equip760(model,index);',"""if(index===5){
 model.traverse(o=>{if(!o.isMesh)return;const hood=/Hood|Bracer/i.test(o.name);
 for(const m of Array.isArray(o.material)?o.material:[o.material]){
 m.color.setHex(hood?0xc43945:/Belt|Pauldron/i.test(o.name)?0xf0bc72:0x747080);
 if(hood){m.emissive.setHex(0x430515);m.emissiveIntensity=.46;}}});
 }
 equip760(model,index);
 if(index===5){const grip=model.getObjectByName('Grip770');grip.rotation.z=-.22;
 grip.children[0].traverse(o=>{if(o.isMesh){o.material=o.material.clone();o.material.emissive.setHex(0x6a061f);o.material.emissiveIntensity=.5;}});
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow760(),color:0xff194a,transparent:true,opacity:.8,depthWrite:false,blending:T.AdditiveBlending}));halo.position.y=.99;halo.scale.setScalar(.43);grip.add(halo);}""")
rep("'Sense / Blutmagie']];","'Sense / Blutmagie'],['Saren · Blutweber',121,3.72,16,31,7.4,0xa82042,'Rückfluss','Aderstab']];")
rep('C.forEach((c,i)=>{','C.forEach((c,i)=>{if(i!==0&&i!==4)return;')
rep("a.classList.toggle('selected',i===j)","a.classList.toggle('selected',a===b)")
rep("['Blutsense','Adermond']","['Blutsense','Adermond'],['Aderstab','Schlagader']")
rep("'Blutornat'];","'Blutornat','Reisemantel des Blutwebers'];")
rep("['✦','◇','❧','♜']","['✦','◇','❧','♜','◈']")
rep('[0,125,78,95]','[0,125,78,95,96]');rep("'magic','nature','scythe'","'magic','nature','scythe','magic'")
rep('v.sel<4','v.sel<5');rep('Math.min(3,saved.sel|0)','Math.min(4,saved.sel|0)')
rep('function save(){try{',js('slots')+'function save(){try{')
between("const old=localStorage.getItem('aoe09');","$('continue').classList.remove('hide');saveNotice60",'''const key=slotKey780(sel),old=localStorage.getItem(key);
 if(old&&validSave60(old))localStorage.setItem(key+'.bak',old);
 localStorage.setItem(key,data);selected780=sel;localStorage.setItem('aoe780.last',String(sel));''')
between('function load(){try{return validSave60','let saveTimer60;',"""function load(){return slot780(selected780)||available780()[0]||null;}""")
rep("if(load()){$('newFate611')","if(slot780(sel)){$('newFate611')")
rep('Deine bisherige Reise wird enden.</p><p>Dein aktueller Spielstand wird ersetzt.','Die Reise dieser Figur beginnt von vorn.</p><p>Nur ihr aktueller Platz wird ersetzt. Andere Reisen bleiben erhalten.')
between("sync59();const saved=load();$('save59')","function sync59()", "sync59();showSlots780();}\n")
rep("'Ein Herrscher über das vergossene Blut.'","'Ein Herrscher über das vergossene Blut.', 'Als Wundarzt merkte Saren sich die Namen der Reisenden. Seinen eigenen fand er auf einer Totenliste. Jetzt sucht er den Schreiber.'")
rep("Ein gefallener Krieger, von der Asche zurückgerufen.","Ein gefallener Krieger erwacht zwischen offenen Gräbern. Hinter dem Tor sucht er den Grund seiner Rückkehr.",2)
rep("function sync59(){", "function sync59(){$('menu').dataset.hero=sel;")
rep("·  '+C[sel][7];","·  '+C[sel][7]+(sel===4?' · Fernkampf, wenig Schutz':' · Nahkampf, hohe Standkraft');")
rep("'Aktuelles Spielmodell'","'Blutweber · Aderstab'",3)
rep("if(previewRenderer&&v){","""if(!v){$('previewStatus').textContent=preparing760.has(sel)&&sel===4?'Aderstab wird vorbereitet …':'Figur wird geladen …';}
  $('portrait').classList.toggle('pending780',!v);
  if(previewRenderer&&v){""")
rep("v.mixer=k.mixer;previewAlt750", "if(index===4){v.world.children.at(-1).color.setHex(0xff5174);v.world.children.at(-1).intensity=3.45;}v.mixer=k.mixer;previewAlt750")
rep("if(starterClaimed5425||sel!==0)return;","if(starterClaimed5425||(sel!==0&&sel!==4))return;")
rep("starterChest5425.visible=sel===0&&!starterClaimed5425","starterChest5425.visible=(sel===0||sel===4)&&!starterClaimed5425")
rep("name:'Estoc',relicType:'estoc',power:.09","name:sel===4?'Aderstab des Wundarztes':'Estoc',relicType:sel===4?undefined:'estoc',power:.09")
rep("if(sel===3)scores[2]", "if(sel===4){scores[2]*=1.18;scores[3]*=1.16;}if(sel===3)scores[2]")
rep("if(bossDead){add('II", """if(sel===4){add('Saren · Die Liste','Am Pilgerweg verband ich ihre Wunden und schrieb ihre Namen auf. Dann las ich meinen eigenen. Die Schrift war nicht meine.');add('Aderstab','Puls setzt bis zu drei Zeichen für fünf Sekunden. Lanze kostet 24 Reserve und löst Zeichen für zusätzlichen Schaden aus. Fehlt Reserve, kostet sie 6 LP. Rückfluss braucht zwei Zeichen und 40 Reserve. Ein Treffer heilt bis zu 10 LP. Willenskraft stärkt den Schaden.');}if(bossDead){add('II""")
rep('Seelenenergie<div class="bar">','<span id="resource780">Seelenenergie</span><div class="bar">')
rep("function hud(){","function hud(){bloodHud780();")
rep("function attack(h){","function attack(h){if(sel===4)return cast780(h?1:0);")
rep("function special(){","function special(){if(sel===4)return cast780(2);")
rep("function update(dt,t){","function update(dt,t){tick780(dt);")
rep('mp=Math.min(100,mp+dt*4);','mp=Math.min(100,mp+dt*(sel===4?2:4));')
rep("function respawn(){","function respawn(){clear780();")
rep('function reset(resume=false){if(loading)return;','function reset(resume=false){if(loading)return;clear780();')
rep('function end(win){','function end(win){clear780();')
rep('function grantStarter5425()',js('blood')+'function grantStarter5425()')
rep("else if(m.walk)key=m.jog?'Jog_Fwd_Loop':'Walk_Loop';","else if(m.walk)key=m.jog?(sel===4?'Sprint_Loop':'Jog_Fwd_Loop'):'Walk_Loop';")
rep("const locomotion=n=>n==='Walk_Loop'||n==='Jog_Fwd_Loop'","const locomotion=n=>n==='Walk_Loop'||n==='Jog_Fwd_Loop'||n==='Sprint_Loop'")
rep("k.key==='Jog_Fwd_Loop'?3.5:1.6","k.key!=='Walk_Loop'?3.5:1.6",2)
s+='<style>'+Path('style.css').read_text()+'</style>'
rep("function capScene5313(root){root.traverse(o=>{",'const data780='+Path('indices.json').read_text()+';\n'+js('visibility')+'function capScene5313(root){root.traverse(o=>{reduce780(o);')
rep("function fitted(source,h){const m=source.clone(true);","function fitted(source,h){const m=source.clone(true);m.traverse(reduce780);")
rep('function beforeRender5313(now){',"""function beforeRender5313(now){reveal780();
 if(active){const x=p.position.x,dark=(x>=-102&&x<-47)||(x>=218&&x<266);
 playerFill.intensity+=((dark?8.6:7.45)-playerFill.intensity)*.055;}""")
rep('function tickUndead(dt){','function tickUndead(dt){camera.updateMatrixWorld();view780.setFromProjectionMatrix(vp780.multiplyMatrices(camera.projectionMatrix,camera.matrixWorldInverse));')
rep('const prev=u.last43;','if(d>8&&u.wrap.visible){sphere780.center.copy(g.position);sphere780.center.y+=1.2;u.wrap.visible=view780.intersectsSphere(sphere780);}const prev=u.last43;')
rep('o.visible=!(near||(hit&&hit.distanceTo(camera.position)<distance-.15));','if(near||(hit&&hit.distanceTo(camera.position)<distance-.15))veil780(o);')
rep('m.visible=false;hidden40.add(m);','veil780(m);hidden40.add(m);')
rep('q.holder.visible=!(at&&at.distanceTo(camera.position)<dist-.2);','if(at&&at.distanceTo(camera.position)<dist-.2)veil780(q.holder);')
rep("r.roof.visible=!(bounds.containsPoint(camera.position)||(hit&&hit.distanceTo(camera.position)<distance-.1));","r.roof.visible=true;if(bounds.containsPoint(camera.position)||(hit&&hit.distanceTo(camera.position)<distance-.1))veil780(r.roof);")
between("$('classStats59').textContent='Leben '","$('sigil59').textContent=", """$('classStats59').textContent=sel===4?'Puls zeichnet · Lanze löst aus · Rückfluss heilt ab zwei Zeichen':'Nahkampf · Hohe Standkraft · Aschenzorn stärkt deine Abwehr';""")
rep('function wqQueue730(z){',js('places')+'function wqQueue730(z){')
rep('if(z.g)return;const parent=z.chapter?', 'if(z.g)return;accents780(z);const parent=z.chapter?')
rep('o.userData.model730=n;return o;', 'if(!villageGeo711[n])cut780(o,n,w,h,d);o.userData.model730=n;return o;')
a=s.index("for(const side of [-1,1]){",s.index('function site(g,id,x,z'))
s=s[:a]+js('sites')+s[s.index('const cache=new T.Group();cache.position.set(x,0,z+.1)',a):]
rep('cache.position.set(x,0,z+.1);','cache.position.set(x,ground,z+.1);')
rep("if(sel===4){add('Saren · Die Liste'", """for(const [id,title,body] of notes780)if(found700.has(id))add(title,body);
 if(found700.has('hunger780'))add('Seelenhunger','Die Klage des Bruders zehrt an meiner Kraft. Ich kann den Kreis verlassen oder den Gesang mit einem Treffer brechen. Wenn der Bruder schnell fällt, kehrt die letzte entzogene Kraft zurück.');
 if(sel===4){add('Saren · Die Liste'""")
rep("lineClear750(a.x,a.z,b.x,b.z))hurt(h.dmg);","""lineClear750(a.x,a.z,b.x,b.z)){
 const before=hp;hurt(h.dmg);
 if(spell&&hp<before&&hp>0&&active){
  e.drain780=Math.min(17,mp);mp-=e.drain780;e.window780=6;
  wave(b,0x88afcf,1.3);hud();
  if(!found700.has('hunger780')){found700.add('hunger780');notify('Seelenhunger · Triff den Bruder während seiner Klage.');save();}
 }
 }""")
rep("const g=e.g,a=g.position,q=p.position,role=e.role760;","""const g=e.g,a=g.position,q=p.position,role=e.role760;
 if(e.window780>0)e.window780=Math.max(0,e.window780-dt);""")
rep('e.dead760=sideCleared[e.i]=true;',"""e.dead760=sideCleared[e.i]=true;
 if(e.role760==='vow'&&e.window780>0&&e.drain780>0){mp=Math.min(100,mp+e.drain780);e.drain780=e.window780=0;wave(p.position,0xc3ebff,.68);hud();}""")
rep("function clear780(){for(const g", "function clear780(){for(const e of sideEnemies)e.drain780=e.window780=0;for(const g")
rep('Klage · Kreis verlassen','Klage · Kreis verlassen oder unterbrechen')
rep("for(const name of ['Walk_Loop','Jog_Fwd_Loop'])","for(const name of (sel===4?['Walk_Loop','Sprint_Loop']:['Walk_Loop','Jog_Fwd_Loop']))")
rep("sel===1||sel===2?6:sel===3?4.8:2.6","sel===4?7.4:sel===1||sel===2?6:sel===3?4.8:2.6")
rep("if(!enabled||home>26||e.life<=0||sideCleared[e.i]){","if(!enabled||home>26||e.life<=0||sideCleared[e.i]){e.window780=e.drain780=0;")
rep("0x43535c,0xe9d9b7,2.65,.026,.95","0x455664,0xffdbac,2.74,.026,1.08")
rep("0x363f49,0xc8d7e2,2.0,.033,.85","0x344354,0xceddec,2.18,.031,1.07")
rep("0x314647,0xd7e9d8,2.4,.035,1.08","0x2d4746,0xe0f3d9,2.48,.033,1.08")
rep("0x344c50,0xd2e5e5,2.65,.032,1.15","0x304c4a,0xe4f0d7,2.74,.03,1.21")
rep("0x687d87,0xe3e5e0,3.15,.024,1.35","0x607a8a,0xdce9f5,3.11,.022,1.35")
rep("0x605850,0xe9cba7,2.95,.026,1.10","0x66594c,0xf6cca0,3.0,.026,1.16")
rep("0x525e5b,0xe1d7bc,2.90,.027,1.12","0x4a565e,0xefe1c4,2.94,.027,1.22")
rep("0x3a4558,0xbcd2ef,2.15,.031,1.05","0x34465e,0xc5d9fa,2.37,.029,1.21")
rep("0x60534a,0xf0d4a9,2.80,.028,1.15","0x60504b,0xffd5a2,2.89,.027,1.18")
rep("const blend=T.MathUtils.smoothstep(p.position.x,14,54);scene.background.setHex(0x222b29).lerp(chapter2Sky,blend);scene.fog.color.copy(scene.background);scene.fog.density=T.MathUtils.lerp(.044,.021,blend);sun.color.setHex(0xe5b78a).lerp(chapter2Sun,blend);sun.intensity=T.MathUtils.lerp(2.45,3.35,blend);fillMoon.intensity=T.MathUtils.lerp(.85,1.65,blend);","")
rep("const ranked=logicalLights.filter(l=>l.intensity>0).map(l=>({l,d:l.position.distanceTo(p.position)})).filter(a=>a.d<22).sort((a,b)=>a.d-b.d);","""const ranked=rank780;ranked.length=0;
 for(const l of logicalLights){if(l.intensity<=0)continue;const d=l.position.distanceToSquared(p.position);if(d>=484)continue;
 let i=ranked.length;while(i>0&&ranked[i-1].userData.dist780>d)i--;if(i>=localPool.length)continue;
 l.userData.dist780=d;ranked.splice(i,0,l);if(ranked.length>localPool.length)ranked.pop();}""")
rep("function localLighting(){","const rank780=[];function localLighting(){")
rep('src=ranked[i]?.l;if(!src)', 'src=ranked[i];if(!src)')
rep("if(e.role760==='vow'&&e.window780>0&&e.drain780>0)","if(e.role760==='vow'&&e.window780>0&&e.drain780>0)")
commit()
