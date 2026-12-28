// Verwandlungsszene für alle Siegelgestalten auf dem Heldenkern (ab V. 0.9.53): Jäger, dann alle weiteren Siegel.
// Die alte und die neue Figur spielen dieselbe Haltung, die Kante läuft von den Füßen nach oben, danach bricht die neue Gestalt hervor.
// Jedes Siegel bringt eigene Farbe, eigene Schritte und eigenes Bild je Zeitpunkt mit. Zustand und Speichern macht das Hauptprogramm.
const ss=(a,b,x)=>{x=Math.min(1,Math.max(0,(x-a)/(b-a)));return x*x*(3-2*x);},zf=Math.random;
const STIL=`#siegelname83{position:fixed;left:0;right:0;bottom:13%;z-index:30;text-align:center;pointer-events:none;opacity:0;font-family:Georgia,serif;text-shadow:0 2px 14px #000,0 0 3px #000}
#siegelname83 small{display:block;letter-spacing:.42em;font-size:clamp(10px,1.35vw,14px);color:#cdbfa6;margin-bottom:.5em;padding-left:.42em}#siegelname83 b{font-weight:400;font-size:clamp(26px,4.6vw,46px);letter-spacing:.05em}
#siegelname83::before{content:"";position:absolute;inset:-60% 0 -90%;z-index:-1;background:radial-gradient(ellipse 46% 50% at 50% 50%,#070406c0,transparent)}`;
export function siegelName(){
 let e=document.getElementById('siegelname83');if(!e){const s=document.createElement('style');s.textContent=STIL;document.head.append(s);e=document.createElement('div');e.id='siegelname83';e.setAttribute('aria-live','polite');e.innerHTML='<small></small><b></b>';document.body.append(e);}
 return {zeige(klein,gross,farbe){e.children[0].textContent=klein;e.children[1].textContent=gross;e.children[1].style.color=farbe;},sicht(k){e.style.opacity=k.toFixed(3);e.style.letterSpacing='';},weg(){e.style.opacity=0;}};
}
/** W: {T,camera,licht,V,beben(n),ort()} · o:
 *  alt/neu {s,clip} Figuren aus heldKern; beide Bewegungen beginnen gleich · dauer in Sekunden der Bewegung, tempo Abspielgeschwindigkeit
 *  form [von,bis] Zeitraum der Kante · bruch Augenblick des Hervorbrechens · farbe {licht: Hex, wirkung: Name aus PALETTE}
 *  zoom Annäherung der Kamera · name [klein, groß, Farbe] · schritte [[Zeit, Funktion]] · tausch() sobald die neue Figur allein steht
 *  bild(dt,t) je Bild · gut() false bricht ab */
export function siegelWandel(W,o){
 const {T,camera,licht,V}=W,{alt,neu,dauer,tempo=1,form:[f0,f1],bruch,farbe,zoom=.36,schritte=[]}=o,zoom0=camera.zoom,heim=licht.color.clone(),hell=licht.intensity,ton=new T.Color(farbe.licht),name=o.name?siegelName():null,offen=[...schritte].sort((a,b)=>a[0]-b[0]);
 const v=new T.Vector3(),kreis=V.flaechen[3];let t=0,letzt=performance.now(),getauscht=false,gebrochen=false,wirbel=0,riss=0;
 // Während der Szene verschwindet die alte und erscheint die neue Gestalt, egal welche von beiden das Siegel ist
 const seiten=[[alt,0],[neu,1]].flatMap(([g,x])=>Object.values(g.s.netze||{}).map(n=>n?.material?.userData?.held?.hkAn).filter(Boolean).map(h=>{const vor=h.value;h.value=x;return [h,vor];}));
 alt.s.u.form.value=0;neu.s.u.form.value=0;
 // Die Farbe der Kante gehört der neuen Gestalt, auch an der alten Figur
 const altKante=alt.s.netze?.grund?.material.userData.held?.hkKante.value,altWert=altKante?.clone();if(altKante&&neu.s.netze?.grund?.material.userData.held)altKante.copy(neu.s.netze.grund.material.userData.held.hkKante.value);
 alt.s.spiele(alt.clip,{blende:.14,serie:'w'+letzt});neu.s.spiele(neu.clip,{blende:.001,serie:'w'+letzt});if(o.name)name.zeige(...o.name);
 const ende=()=>{for(const [h,vor] of seiten)h.value=vor;camera.zoom=zoom0;camera.updateProjectionMatrix();licht.color.copy(heim);licht.intensity=hell;if(altKante)altKante.copy(altWert);name?.weg();if(kreis.art===0&&kreis.ziel)V.flaeche(3,null,kreis.r,0,{glut:.05,farbe:farbe.wirkung,schnell:3});};
 return new Promise((ja,nein)=>{const bild=jetzt=>{try{
  if(o.gut&&!o.gut()){ende();return ja(false);}
  const roh=Math.min(.05,Math.max(0,(jetzt-letzt)/1000)),dt=roh*tempo;letzt=jetzt;t+=dt;const q=W.ort(),zieh=ss(.1,bruch,t)*(t<bruch?1:0),nach=t>=bruch?Math.exp(-(t-bruch)*3.4):0,bogen=Math.sin(Math.PI*Math.min(1,t/dauer));
  while(offen.length&&offen[0][0]<=t)offen.shift()[1]();
  const f=ss(0,1,(t-f0)/(f1-f0));for(const g of [alt,neu]){if(g===alt&&getauscht)continue;g.s.u.form.value=f;g.s.mixer.update(dt);g.s.nach(dt,{luft:.5+1.6*zieh+2.6*nach});}
  if(!getauscht&&f>=1){getauscht=true;o.tausch?.();}
  // Vorher: Funken und Asche kreisen von außen heran, der Boden glüht auf
  if(t<bruch){V.flaeche(3,q,1.25+.35*zieh,.95*ss(.05,.5,t),{glut:(.3+1.5*zieh)*(farbe.glut??1),farbe:farbe.wirkung,schnell:9});wirbel-=roh;while(wirbel<=0){wirbel+=.024;const w=t*4.6+zf()*2.2,r=2.0-.7*zieh,x=Math.sin(w),z=Math.cos(w);V.hauch(q.x+x*r,q.y+.05+zf()*.5,q.z+z*r,{vx:-x*3+z*2.2,vz:-z*3-x*2.2,vy:.7+zf()*1.4,gross:.38,leben:.8,steigt:.4,staerke:.40+.25*zieh});
    for(let j=2;j--;)V.hauch(q.x+x*r*(.7+zf()*.4),q.y+zf()*1.3,q.z+z*r*(.7+zf()*.4),{vx:-x*2.6+z*1.6,vz:-z*2.6-x*1.6,vy:.8+zf()*2,gross:.024+zf()*.024,leben:.8,art:1,farbe:farbe.wirkung,staerke:1,steigt:.6});}
   if((riss-=roh)<=0&&t>f0*.6){riss=.09;W.beben(.03+.09*zieh);}}
  else if(!gebrochen){gebrochen=true;W.beben(.34);v.copy(q);V.ring(v,3.0,{dauer:.62,farbe:farbe.wirkung,staerke:1});V.ring(v,2.0,{dauer:.45,staerke:.9});V.wolke(q,16,{gross:.62,leben:1.1,weg:4.4,hoch:1.2,staerke:.7});
    for(let j=26;j--;){const w=zf()*6.283,g=2+zf()*5;V.hauch(q.x,q.y+.6+zf()*.8,q.z,{vx:Math.sin(w)*g,vz:Math.cos(w)*g,vy:1+zf()*4.5,gross:j%2?.045:.06,leben:.7+zf()*.6,art:j%2?1:2,farbe:j%2?farbe.wirkung:'staub',staerke:1,steigt:j%2?-1.5:5});}}
  camera.zoom=zoom0*(1+zoom*ss(0,bruch*.9,t)*(1-ss(dauer-.75,dauer,t))-.05*nach);camera.updateProjectionMatrix();licht.color.copy(heim).lerp(ton,.85*Math.min(1,bogen*1.6));licht.intensity=hell+zieh*5+nach*15+bogen*1.2;
  if(name)name.sicht(ss(bruch+.35,bruch+.85,t)*(1-ss(dauer-.45,dauer-.05,t)));
  o.bild?.(roh,t);V.tick(roh);
  if(t>=dauer){ende();ja(true);}else requestAnimationFrame(bild);
 }catch(e){ende();nein(e);}};requestAnimationFrame(bild);});
}
