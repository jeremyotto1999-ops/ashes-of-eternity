// Die letzte Überfahrt. All persistent state lives in found700 like gates & finds.
const way760={npc:[126,5],well:[146,-5],wick:[106,23],cache:[184,-32]};
const has760=n=>found700.has('jorin-'+n);
const step760=()=>has760('done')?4:has760('light')||has760('dark')?3:has760('read')?2:has760('ask')?1:0;
const note760=()=>[
 'Am Fuß des Aquädukts wartet ein Mann mit einer Laterne auf der Dorfseite.',
 'Untersuche den Brunnen nördlich des Aschenfeuers in der Siedlung.',
 'Prüfe die Laterne südlich des Aquädukts, jenseits des Wartungstors. Ist es verriegelt, folge dem südlichen Außenweg der Gewölbe nach Westen.',
 'Kehre zu Jorin am westlichen Rand der Siedlung zurück.',
 'Abgeschlossen · '+(has760('light')?'Der Rückweg ist beleuchtet.':'Das falsche Licht ist erloschen.')][step760()];
let jorin760,loadJ760,beacons760=[],gest760=0,scene760;
function lamp760(src,h){
 const m=src.clone(true);m.updateMatrixWorld(true);
 const b=new T.Box3().setFromObject(m,true),k=h/(b.max.y-b.min.y),c=b.getCenter(new T.Vector3());
 m.scale.multiplyScalar(k);m.position.add(new T.Vector3(-c.x*k,-b.min.y*k,-c.z*k));
 const root=new T.Group();root.add(m);return root;
}
async function places760(){
 const [k,lamp]=await Promise.all([outfit760(4),file760('lamp')]);
 const base=new T.Group();base.add(k.wrap);base.position.set(126,0,5);base.rotation.y=Math.PI;
 const held=lamp760(lamp.scene,.42);held.position.set(0,.08,-.035);held.rotation.x=1.57;
 k.model.getObjectByName('hand_r').add(held);jorin760={...k,base};
 scene760=new T.Group();scene760.add(base);scene.add(scene760);
 for(const id of ['npc','well','wick','cache']){
 const [x,z]=way760[id];const node=new T.Group();node.position.set(x,0,z);scene760.add(node);
 if(id==='wick'||id==='cache'){const lamp=lamp760(lampScene760(),.82);lamp.position.x=.98;node.add(lamp);}
 function lampScene760(){return lamp.scene;}
 const halo=new T.Sprite(new T.SpriteMaterial({map:glow760(),transparent:true,opacity:.83,depthWrite:false,blending:T.AdditiveBlending}));
 halo.position.set(id==='wick'||id==='cache'?.98:0,id==='npc'?2.41:id==='well'?1.85:.47,0);node.add(halo);
 beacons760.push({node,halo,id});
 }
}
let glowMap760;
function glow760(){if(!glowMap760){const c=document.createElement('canvas');c.width=c.height=64;const g=c.getContext('2d'),r=g.createRadialGradient(32,32,0,32,32,32);for(const [p,a] of [[0,1],[.12,.96],[.32,.37],[1,0]])r.addColorStop(p,'rgba(255,255,255,'+a+')');g.fillStyle=r;g.fillRect(0,0,64,64);glowMap760=new T.CanvasTexture(c);}return glowMap760;}
let retryJ760=0;
function tickPlaces760(dt,t){
 const enabled=(bossDead||travelPreview694)&&p.position.x>76;
 if(!scene760&&enabled&&!loadJ760&&performance.now()>retryJ760)loadJ760=places760().catch(err=>{retryJ760=performance.now()+8000;loadJ760=null;sentinelEvent('760 Jorin',String(err));});
 if(!scene760)return;scene760.visible=enabled;if(!enabled)return;
 const d=jorin760.base.position.distanceTo(p.position);jorin760.base.visible=d<25;
 if(d<25){if(d<4)face43(jorin760.base,p.position.x,p.position.z,dt);
 const k=jorin760;gest760-=dt;
 const next=gest760>0?'Interact':'Idle_Lantern_Loop';
 if(k.key!==next){const a=k.mixer.clipAction(k.clips.find(c=>c.name===next));k.action.fadeOut(.16);a.reset().fadeIn(.16).play();k.action=a;k.key=next;}
 k.mixer.update(dt);}
 for(const {node,halo,id} of beacons760){
 node.visible=node.position.distanceToSquared(p.position)<625;if(!node.visible)continue;
 halo.visible=id==='npc'?step760()<4:id==='well'?step760()===1:id==='wick'?!has760('dark'):!has760('cache');
 halo.material.color.setHex(id==='wick'&&!has760('light')?0xde5829:id==='well'||id==='cache'?0x9fe5f5:0xffc367);
 const sc=(id==='wick'&&has760('light')?1.95:.83)+Math.sin(t*3)*.09;halo.scale.set(sc,sc,1);}
}
function action760(){
 if(!bossDead||!active||!scene760)return null;
 for(const id of Object.keys(way760)){
 const [x,z]=way760[id];if(Math.hypot(p.position.x-x,p.position.z-z)>(id==='well'?2.65:2.1))continue;
 if(id==='cache'&&has760('cache'))continue;
 return {id,label:{npc:'Jorin',well:'Brunnen',wick:'Weglicht',cache:'Versteck'}[id]};}return null;
}
const pane760=document.createElement('section');pane760.id='jorin760';pane760.setAttribute('role','dialog');pane760.hidden=true;
pane760.innerHTML='<article><small>DIE LETZTE ÜBERFAHRT</small><h2></h2><p></p><footer></footer></article>';
document.body.appendChild(pane760);
let options760=[];
function say760(who,text,opts=[['Weiter',null]]){
 paused=true;dx=dz=0;stickID=null;keys750.clear();pane760.hidden=false;
 pane760.querySelector('h2').textContent=who;pane760.querySelector('p').textContent=text;
 const row=pane760.querySelector('footer');row.replaceChildren();options760=opts;
 opts.forEach(([label],i)=>{const a=document.createElement('button');a.textContent=label;a.onclick=()=>choice760(i);row.append(a);});
}
function choice760(i){
 if(pane760.hidden||!options760[i])return;
 const act=options760[i][1];options760=[];pane760.hidden=true;paused=false;keys750.clear();if(act)act();
}
function mark760(n){found700.add('jorin-'+n);save();}
function use760(a){
 const s=step760(),light=has760('light');sample61(['cloth1'],.17,.92);
 if(a.id==='cache'){if(has760('cache'))return;ash+=115;materials+=2;mark760('cache');say760('Unter der Weglaterne','Ein in Öltuch geschlagenes Bündel. Auf dem Knoten ist noch das Zeichen der Aschewanderer zu erkennen. · 115 Asche und 2 Schmiedematerial');return;}
 if(a.id==='npc'){
 gest760=1.06;
 if(s===0)return say760('Jorin · Aschewanderer','Ich setzte die Leute über, ehe wir wieder über die Brücke konnten. Meine Schwester hielt die Lampe. Jetzt steht sie drüben im Dunkeln und fragt mich jede Nacht, wer ich bin.',[
 ['Was ist geschehen?',()=>say760('Jorin','Ich habe ihr das Licht an den Wartungsgang gestellt. Seither kommen andere. Sie starren auf unsere Hände, als sähen sie durch die Haut. Sieh am Dorfbrunnen nach. Dort haben wir unsere Zeichen eingeritzt.',[['Ich sehe nach',()=>mark760('ask')],['Später',null]])],['Gehen',null]]);
 if(s===1)return say760('Jorin','Der Brunnen liegt gleich nördlich vom Feuer im Dorf. Fühl unter dem Rand nach den Kerben. Ihre waren immer tiefer als meine.');
 if(s===2)return say760('Jorin','Hinter dem südlichen Wartungstor am Aquädukt steht die Laterne. Kommst du von hier nicht durch, geh außen südlich um die Gewölbe. Der steinerne Gang führt nach Westen zurück.');
 if(s===3)return say760('Jorin',light?'Du hast den Schirm zum Dorf gedreht. Zum ersten Mal seit Wochen ist jemand über die Brücke gekommen, der seinen Namen noch wusste. Sie war nicht dabei.':'Du hast das Licht gelöscht. Heute Nacht habe ich am Ufer nur das Wasser gehört. Ich hatte vergessen, wie laut es ist.',[
 ['Und jetzt?',()=>{if(step760()!==3)return;found700.add('jorin-done');gift760('jorin','Knoten des Fährmanns','Talisman',.021,.014,8);materials+=2;save();say760('Jorin','Ich warte noch ein wenig. Nimm meinen Knoten. Er hielt das Boot selbst bei Hochwasser.\n\nKnoten des Fährmanns · 2 Schmiedematerial');}]]);
 return say760('Jorin', (light?'Man sieht das Dorf wieder von der Brücke aus.':'In der Dunkelheit bleibt der Weg still.')+(has760('cache')?' Du hast den alten Vorrat gefunden. Gut.':' Am nördlichen Außengang der Abtei liegt noch unser Vorrat. Such die Laterne am Zugang zum Hof.'));
 }
 if(a.id==='well'){
 if(s===0)return say760('Am Brunnen','In den Stein sind ein Boot und zwei Laternen geritzt. Auf der westlichen Dorfseite trägt ein Mann eine Laterne.');
 if(s===1)mark760('read');
 return say760('Unter dem Brunnenrand','„Ein Licht zum Wasser ruft die Fähre. Ein Licht zum Dorf weist heim.“ Darunter eine frische Kerbe. „Nicht mehr rufen. Die Hungrigen kommen zuerst.“\n\nSüdlich des Aquädukts liegt das Weglicht. Hinter dem verschlossenen Tor kommst du vom südlichen Außenweg der Gewölbe heran.');
 }
 if(s<2)return say760('Am Wartungsgang','Der Schirm der Laterne zeigt zum Wasser. Im Ruß ist das Zeichen eines Brunnens zu sehen.');
 if(s>=3)return say760('Am Wartungsgang',light?'Warmes Licht fällt über den Rückweg.':'Der Docht ist kalt.');
 const resolve=n=>{if(step760()!==2)return;mark760(n);sample61([n==='light'?'bell':'cloth2'],.26,.78);say760('Wartungsgang',n==='light'?'Du drehst die Blende zum Dorf. Das Wasser liegt im Dunkeln. Berichte Jorin davon.':'Du drückst den Docht nieder. Der Ruf über das Wasser verstummt. Berichte Jorin davon.');};
 say760('Ein letzter Ruf','Die Flamme ist kaum größer als ein Fingernagel. Ihr Schein fällt weit hinaus aufs Wasser. Was soll einem Heimkehrer den Weg weisen?',[
 ['Zum Dorf drehen',()=>resolve('light')],['Löschen',()=>resolve('dark')],['Warten',null]]);
}
