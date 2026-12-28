// Heldenlicht (ab V. 0.9.57): Der eigene Held bleibt aus der Spielkamera immer erkennbar, auch zwischen vielen Gegnern.
// Kein Licht in der Szene, nur ein Zusatz im Stoff der Figur, die gerade gespielt wird:
//  Saum   heller Rand von oben links hinten, wie Mondlicht auf einer Kante. So hell trägt ihn sonst niemand im Spiel.
//  Gegen  schmaler, kühler Rand auf der anderen Seite, damit sich dunkle Stoffe vom dunklen Boden lösen.
//  Fülle  hebt die Farben des Stoffs an, oben mehr als unten. Schwarz bleibt schwarz, aber die Form ist lesbar.
// Mit ?heldenlicht=aus in der Adresse sieht man den Unterschied.
const AUS=new URLSearchParams(location.search).get('heldenlicht')==='aus';
// Ton des Saums je Held (linear) und Füllung: grund, siegel
const TON={0:[[1,.88,.72],.62],1:[[1,.80,.58],.05],4:[[1,.80,.76],.50],5:[[.95,.86,1],.42],6:[[1,.88,.62],.62],41:[[.60,.060,.045],.30,[.50,.13,.20]],51:[[.40,.29,.72],.10,[.30,.30,.62]],61:[[1,.66,.36],.17],62:[[.74,.47,.22],.07]};
export function heldenlicht(T,{camera}){
 const u={hlTon:{value:new T.Vector3(1,.88,.72)},hlKalt:{value:new T.Vector3(.55,.70,1)},hlWerte:{value:new T.Vector4(AUS?0:1,.30,.5,0)},hlSaum:{value:new T.Vector3()},hlGegen:{value:new T.Vector3()},hlOben:{value:new T.Vector3()}},fertig=new WeakSet();
 const saum=new T.Vector3(-.55,.62,-.56).normalize(),gegen=new T.Vector3(.80,.10,-.45).normalize(),oben=new T.Vector3(0,1,0);let kraft=1,ziel=1;
 // Vor dem ersten Übersetzen aufrufen (shader-wache.js: vorher)
 function an(m){
  if(!m?.isMeshStandardMaterial||fertig.has(m)||m.userData.ohneHeldenlicht)return;fertig.add(m);const vor=m.onBeforeCompile,key=m.customProgramCacheKey;
  m.onBeforeCompile=function(s,r){vor.call(this,s,r);Object.assign(s.uniforms,u);
   s.fragmentShader='uniform vec3 hlTon,hlKalt,hlSaum,hlGegen,hlOben;uniform vec4 hlWerte;\n'+s.fragmentShader.replace('#include <opaque_fragment>',`
   {vec3 hN=normalize(mix(nonPerturbedNormal,normal,.40));float hR=1.-abs(dot(hN,normalize(vViewPosition))),hO=dot(hN,hlOben)*.5+.5;
    float hS=smoothstep(.26,.74,hR)*smoothstep(-.30,.50,dot(hN,hlSaum)),hG=smoothstep(.42,.85,hR)*smoothstep(-.10,.55,dot(hN,hlGegen));
    vec3 hA=diffuseColor.rgb;float hL=dot(hA,vec3(.3,.59,.11)),hT=1.;
    #ifdef HL_TEIL
    hT=HL_TEIL;   // Stellen, die der Stoff selbst dunkel halten will
    #endif
    outgoingLight+=hlWerte.x*hT*((hlTon*hS*hlWerte.y+hlKalt*hG*hlWerte.y*.45)*(.60+.8*sqrt(hL))+(hA*1.35+vec3(.008,.0085,.010)+hA/(hL+.05)*.022)*hlWerte.z*(.30+.70*hO*hO));}
   #include <opaque_fragment>`);};
  m.customProgramCacheKey=function(){return key.call(this)+'-held83';};m.needsUpdate=true;
 }
 const alle=o=>{for(const m of Array.isArray(o.material)?o.material:[o.material])an(m);};
 // sel, siegel (Nummer, 0 ohne): wer steht da · x: Gebiet
 function tick(dt,{sel=0,siegel=false,x=0,verborgen=0}={}){
  const [ton,fuell,kalt]=TON[siegel?sel*10+Number(siegel):sel]||TON[0];u.hlKalt.value.set(...(kalt||[.55,.70,1]));u.hlTon.value.fromArray(ton);
  const feld=x>660,wald=x>380&&!feld;u.hlWerte.value.y=feld?.86:wald?.95:.90;u.hlWerte.value.z=fuell*(feld?.55:wald?1.05:1);
  ziel=AUS?0:1-verborgen;kraft+=(ziel-kraft)*Math.min(1,dt*8);u.hlWerte.value.x=kraft;
  const v=camera.matrixWorldInverse;u.hlSaum.value.copy(saum).transformDirection(v);u.hlGegen.value.copy(gegen).transformDirection(v);u.hlOben.value.copy(oben).transformDirection(v);
 }
 return {an,alle,tick,u};
}
