// Friedhof-Atmosphäre: Bodennebel, Fernnebel mit Farbverlauf, fallende Asche,
// Glut an Feuerstellen, Leuchten an Lichtquellen und Vignette.
//
// Wirkt nur westlich von WERTE.osten und nicht in der Kapelle, wie das Friedhof-Licht.
// Jeder Effekt hat einen Schalter in den Einstellungen. Zum Vergleichen per Adresse:
//   ?atmo=aus            alles aus, Shader wie bisher
//   ?ohne=nebel,asche    einzelne Effekte aus (nebel, ferne, asche, glut, leuchten, vignette)
//
// Nebel wird in den vorhandenen Materialien gerechnet und kostet keinen Zeichenaufruf.
// Asche, Glut und Leuchten sind je ein Zeichenaufruf mit Punkten.

import {FLAMMEN} from './totenwacht-welt.js';
import {stimmungGLSL,stimmungsGeber,stimmungWerte} from './totenweg-stimmung.js';
import {bluetenGLSL,BLUETEN} from './neonblueten.js';
// ?welt=alt: Wirkung wie bis V. 0.9.7 nur westlich von x=-81, sonst der ganze Abschnitt bis zum Osttor.
const BISHER=new URLSearchParams(location.search).get('welt')==='alt';
const HELL=!BISHER&&new URLSearchParams(location.search).get('hell')!=='alt';
export const WERTE={
 voll:BISHER?-87:10.5,osten:BISHER?-81:14,
 nebelStaerke:.6,nebelHoehe:.7,       // Anteil am Boden, Höhe in Metern, in der er auf 1/e fällt
 nebelFarbe:[.27,.35,.44],          // Bildschirmfarbe 0..1
 ferneFarbe:[.27,.32,.44],ferneAb:14,ferneBis:36,ferneStaerke:.9,
 asche:80,glut:30,
 leuchten:.2,vignette:.42,
 ...(HELL?{nebelStaerke:.30,nebelHoehe:.6,nebelFarbe:[.25,.23,.27],ferneFarbe:[.215,.195,.235],vignette:.26}:{})
};
const EFFEKTE=[['nebel','Bodennebel'],['ferne','Fernnebel'],['asche','Fallende Asche'],['glut','Glut'],['leuchten','Leuchten'],['vignette','Vignette']];
// x, Höhe, z, Größe des Scheins
const LICHTER=[[-166,.7,3.2,4.6],...(BISHER?[[-103,2.5,-3.6,2.6],[-103,2.5,3.6,2.6],[-91,2.5,-3.6,2.6],[-91,2.5,3.6,2.6],[-84,2.5,-3.6,2.6],[-84,2.5,3.6,2.6]]:[...FLAMMEN.map(([x,y,z])=>[x,y-.1,z,2.3]),[-139.9,1.4,-9.4,2.6]]),
 [-123.8,.5,-3.1,2],[-116.2,.5,-3.1,2],[-168,.4,5.6,1.9],[-144,.35,7,1.7],[-151,.3,-6.8,1.7],[-103,.5,-5,1.9],[-91,.5,5,1.9]];
const FEUER=[-166,.25,3.2];
const MERKER='aoeAtmosphaere82';

// Der Nebel braucht zwei Werte mehr, als Three.js für FogExp2 liefert. Three.js schreibt fogNear und
// fogFar in jedes Material, wenn scene.fog auch isFog trägt. fogNear ist hier die Dichte, fogFar trägt
// Zeit und Schalter: Schalter*1000 + Sekunden (1 = Bodennebel, 2 = Fernnebel).
// ?schnell=alt rechnet die Stimmung wie bis V. 0.9.41 in jedem Eckpunkt. Sonst steht sie einmal je Bild in fogNear und fogFar (je vier Zahlen).
const SCHNELL=new URLSearchParams(location.search).get('schnell')!=='alt';
function shaderAnpassen(T,weiter){const je=weiter&&!SCHNELL,ein=weiter&&SCHNELL;
 const S=T.ShaderChunk,f=v=>Number(v).toFixed(4),v3=a=>`vec3(${a.map(f).join()})`,W=WERTE;
 const teile=[['fog_pars_vertex','varying float vFogDepth;'],['fog_vertex','vFogDepth = - mvPosition.z;'],['fog_pars_fragment','uniform float fogDensity;'],
  ['fog_fragment','float fogFactor = 1.0 - exp( - fogDensity * fogDensity * vFogDepth * vFogDepth );'],['fog_fragment','gl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );']];
 if(!teile.every(([n,t])=>S[n].includes(t)))throw Error('Three.js-Shader passen nicht zur Friedhof-Atmosphäre');
 const tausche=(n,a,b)=>{S[n]=S[n].replace(a,()=>b);};
 tausche('fog_pars_vertex',teile[0][1],'varying float vFogDepth;\n\tvarying vec3 nebelOrt82;'+(je?'\n\tvarying vec4 stimmung82;\n\tvarying vec2 dunst82;\n'+stimmungGLSL():''));
 // Weltposition aus der Kamerasicht zurückrechnen: gilt auch für Bündel und Figuren.
 tausche('fog_vertex',teile[1][1],'vFogDepth = - mvPosition.z;\n\tnebelOrt82 = mvPosition.xyz * mat3( viewMatrix ) + cameraPosition;'+(je?'\n\tstimmung82 = fernStimmung82( cameraPosition.x );\n\tdunst82 = hoeheStimmung82( cameraPosition.x );':''));
 tausche('fog_pars_fragment',teile[2][1],(ein?'uniform vec4 fogNear;\n\t\tuniform vec4 fogFar;\n\t\t#define stimmung82 fogFar\n\t\t#define dunst82 fogNear.zw\n\t\tvarying vec3 nebelOrt82;\n':'uniform float fogNear;\n\t\tuniform float fogFar;\n\t\tvarying vec3 nebelOrt82;'+(weiter?'\n\t\tvarying vec4 stimmung82;\n\t\tvarying vec2 dunst82;\n':''))+(weiter&&BLUETEN?bluetenGLSL():''));
 // Kapitel II: Farben und Stärke kommen aus der Stimmung des Abschnitts, im Gewölbe zählt die Höhe ab seinem Boden
 const NAH=ein?'fogNear.x':'fogNear',WEIT=ein?'fogNear.y':'fogFar';
 const FERNE=weiter?'stimmung82.rgb':v3(W.ferneFarbe),DUNST=weiter?'mix( '+v3(W.nebelFarbe)+', stimmung82.rgb * 1.04, smoothstep( 10., 22., cameraPosition.x ) )':v3(W.nebelFarbe),STARK=weiter?'stimmung82.a':f(W.nebelStaerke),HOCH=weiter?'dunst82.x':f(W.nebelHoehe),Y=weiter?'( nebelOrt82.y + 3.2 * smoothstep( 219., 227., nebelOrt82.x ) * ( 1. - smoothstep( 256., 264., nebelOrt82.x ) ) )':'nebelOrt82.y';
 // Orte mit einer einzigen satten Farbe: Stein, Moos, Holz und Figuren behalten gedämpfte natürliche Farben
 // (grau = Anteil, der wegfällt) und bekommen mehr Kontrast. Kräftige Farben (Treffer, Augen, Blut), warmes Laternenlicht
 // und die Umgebung des Aschenfeuers bleiben. Danach kommt der Schein der Blüten dazu.
 // Nur beleuchtete Materialien: Flammen, Anzeigen und Angriffsflächen behalten ihre Farbe.
 const GRAU=weiter?`#if ( defined( STANDARD ) || defined( LAMBERT ) || defined( PHONG ) ) && defined( TONE_MAPPING )
	if ( dunst82.y > .003 && toneMappingExposure > 0. ) {
		vec3 c82 = gl_FragColor.rgb;
		float hell82 = dot( c82, vec3( .30, .59, .11 ) ), bunt82 = max( c82.r, max( c82.g, c82.b ) ) - min( c82.r, min( c82.g, c82.b ) );
		float da82 = min( 1., dunst82.y * 2. ), warm82 = smoothstep( .10, .26, c82.r - c82.b ) * smoothstep( .20, .45, c82.r );
		#ifdef STANDARD
		float glas82 = smoothstep( .02, .20, totalEmissiveRadiance.r ) * step( totalEmissiveRadiance.b, totalEmissiveRadiance.r );
		warm82 = max( warm82, glas82 );
		c82 *= mix( vec3( 1. ), vec3( 1., .74, .36 ), glas82 * da82 );
		#endif
		float g82 = dunst82.y * ( 1. - warm82 ) * ( 1. - smoothstep( .34, .60, bunt82 ) ) * ( 1. - smoothstep( .015, .10, c82.b - max( c82.r, c82.g ) ) * ( 1. - smoothstep( 3.6, 7., distance( nebelOrt82.xz, vec2( 76.4, 2.9 ) ) ) ) );
		// Laternenglas: überstrahltes Weiß bekommt den warmen Ton der Flamme zurück
		float glut82 = da82 * smoothstep( .70, .92, hell82 ) * smoothstep( .01, .05, c82.r - c82.b ) * step( 1.2, nebelOrt82.y );
		c82 *= mix( vec3( 1. ), vec3( 1., .77, .42 ), glut82 );
		// Nasse Stellen am Boden spiegeln sonst bläulich, Blau gehört dem Aschenfeuer
		g82 = max( g82, da82 * .86 * smoothstep( .012, .07, c82.b - max( c82.r, c82.g ) ) * step( nebelOrt82.y, .09 ) * smoothstep( 3.6, 7., distance( nebelOrt82.xz, vec2( 76.4, 2.9 ) ) ) );
		g82 = max( g82, da82 * .80 * ( 1. - smoothstep( .07, .24, hell82 ) ) * step( nebelOrt82.y, .09 ) );
		gl_FragColor.rgb = mix( c82, vec3( hell82 ), g82 ) * mix( 1., .80 + .62 * hell82, da82 * ( 1. - warm82 ) );
		${BLUETEN?`float gelb82 = bluetenSchein82( nebelOrt82 ) * da82;\n\t\tgelb82 = min( gelb82, 1. );\n\t\tgl_FragColor.rgb = mix( gl_FragColor.rgb, vec3( 1., .76, .10 ) * ( .02 + hell82 * ( .95 + .55 * gelb82 ) ), gelb82 * .50 );`:''}
	}
	#endif
	`:'';
 tausche('fog_fragment',teile[3][1],GRAU+`float fogFactor = 1.0 - exp( - ${NAH} * ${NAH} * vFogDepth * vFogDepth );
		vec3 nebelFarbe82 = fogColor;
		#if defined( TONE_MAPPING )
		float anteil82 = toneMappingExposure;
		if ( anteil82 > 0. && ${WEIT} >= 1000. ) {
			float schalter82 = floor( ${WEIT} / 1000. ), zeit82 = ${WEIT} - schalter82 * 1000.;
			if ( schalter82 >= 2. ) nebelFarbe82 = mix( fogColor, ${FERNE}, anteil82 * ${f(W.ferneStaerke)} * smoothstep( ${f(W.ferneAb)}, ${f(W.ferneBis)}, vFogDepth ) );
			if ( mod( schalter82, 2. ) > .5 && nebelOrt82.y < 3. ) {
				vec2 q82 = nebelOrt82.xz;
				float n82 = .5 + .25 * sin( q82.x * .31 + zeit82 * .16 + 1.7 * sin( q82.y * .23 - zeit82 * .07 ) ) + .25 * sin( q82.y * .47 - q82.x * .19 + zeit82 * .11 );
				float frei82 = smoothstep( 1.6, 7.5, distance( q82, cameraPosition.xz - vec2( 0., 10. ) ) );
				float d82 = anteil82 * ${STARK} * exp( - max( ${Y}, 0. ) / ${HOCH} ) * ( .12 + .88 * smoothstep( .38, .86, n82 ) ) * ( .3 + .7 * frei82 );
				gl_FragColor.rgb = mix( gl_FragColor.rgb, ${DUNST}, min( d82, ${weiter?'.72':'.6'} ) );
			}
		}
		#endif`);
 tausche('fog_fragment',teile[4][1],'#ifdef FOG_EXP2\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, nebelFarbe82, fogFactor );\n\t#else\n\tgl_FragColor.rgb = mix( gl_FragColor.rgb, fogColor, fogFactor );\n\t#endif');
}

export function friedhofAtmosphaere(T,{scene,renderer,kapitel2=false,altesFeuer=true}){
 shaderAnpassen(T,kapitel2);const stimmung=stimmungsGeber(T);let wind=1,windZeit=0,vorher=0;
 const W=WERTE,fog=scene.fog;let fern=0;fog.isFog=true;
 const kurz=kapitel2&&SCHNELL,vier=new T.Vector4(),farbe4=new T.Vector4();
 Object.defineProperties(fog,kurz?{near:{get(){vier.x=this.density;vier.y=fern;return vier;}},far:{get(){return farbe4;}}}:{near:{get(){return this.density;}},far:{get(){return fern;}}});
 if(kurz)stimmungWerte(0,farbe4,vier);

 // ---- Schalter ----
 const an=Object.fromEntries(EFFEKTE.map(([k])=>[k,true]));
 try{const alt=JSON.parse(localStorage.getItem(MERKER)||'{}');for(const k in an)if(alt[k]===false)an[k]=false;}catch(_){}
 const ohne=(new URLSearchParams(location.search).get('ohne')||'').split(',');
 const gesperrt=new Set(),aktiv=k=>an[k]&&!ohne.includes(k)&&!gesperrt.has(k);
 // Grafikstufe (engine/grafik.js): sperrt einzelne Effekte, die Schalter des Spielers bleiben
 function stufe(s){gesperrt.clear();if(!s.bodennebel)gesperrt.add('nebel');if(!s.vignette)gesperrt.add('vignette');asche.geometry.setDrawRange(0,Math.ceil(W.asche*s.asche));}
 const innen=document.querySelector('#settingsPanel .settingsInner');
 if(innen){
  const kasten=document.createElement('details');kasten.style.cssText='font:12px Georgia;color:#ebdaba';
  const titel=document.createElement('summary');titel.textContent='Atmosphäre am Friedhof';kasten.append(titel);
  const gitter=document.createElement('div');gitter.style.cssText='display:grid;grid-template-columns:1fr 1fr;text-align:left';kasten.append(gitter);
  for(const [k,name] of EFFEKTE){const l=document.createElement('label'),i=document.createElement('input');l.style.cssText='display:flex;align-items:center;gap:8px;min-height:40px';
   i.type='checkbox';i.id='atmo82-'+k;i.checked=an[k];i.style.cssText='width:20px;height:20px';
   i.addEventListener('change',()=>{an[k]=i.checked;try{localStorage.setItem(MERKER,JSON.stringify(an));}catch(_){}});l.append(i,name);gitter.append(l);}
  innen.insertBefore(kasten,[...innen.children].find(e=>e.tagName==='DETAILS')||null);
 }

 // ---- Vignette: eine feste Fläche über dem Bild, unter der Anzeige ----
 const rand=document.createElement('div');rand.style.cssText=`position:fixed;inset:0;pointer-events:none;display:none;background:radial-gradient(ellipse 72% 78% at 50% 52%,transparent 52%,rgba(3,6,12,${W.vignette*.45}) 80%,rgba(3,6,12,${W.vignette*1.6}) 118%)`;
 renderer.domElement.after(rand);let randWert=-1;

 // ---- Punkte: Asche, Glut, Leuchten ----
 const pixel={value:1},zeit={value:0};
 function punkte(anzahl,attribute,vertex,fragment,mischung){
  const g=new T.BufferGeometry();for(const [n,a] of Object.entries(attribute))g.setAttribute(n,new T.Float32BufferAttribute(a,a.length/anzahl));
  const m=new T.ShaderMaterial({transparent:true,depthWrite:false,blending:mischung,uniforms:{zeit,pixel,staerke:{value:0},wehen:{value:0}},
   vertexShader:'uniform float zeit,pixel,staerke,wehen;varying float wert;\n'+vertex,fragmentShader:'varying float wert;\n'+fragment});
  const o=new T.Points(g,m);o.frustumCulled=false;o.visible=false;scene.add(o);return o;
 }
 const zufall=(n,k)=>Array.from({length:n*k},()=>Math.random());
 const asche=punkte(W.asche,{position:zufall(W.asche,3),saat:zufall(W.asche,1)},`attribute float saat;
  void main(){
   // Flocken laufen endlos durch einen Kasten von 26 x 6 x 20 Metern um den Helden.
   vec3 kasten=vec3(26.,6.,20.),mitte=modelMatrix[3].xyz;
   vec3 q=position*kasten+vec3(wehen*(.22+saat*.3),-zeit*(.26+saat*.3),wehen*.08);
   q.xz+=vec2(sin(zeit*.7+saat*40.),cos(zeit*.55+saat*30.))*.35;
   q.xz=mod(q.xz-mitte.xz,kasten.xz)-kasten.xz*.5+mitte.xz;q.y=mod(q.y,kasten.y);float hoch=q.y;q.y+=mitte.y;
   vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;
   wert=staerke*smoothstep(0.,.5,hoch)*(1.-smoothstep(4.6,6.,hoch))*(.55+.45*saat);
   gl_PointSize=clamp((.035+.04*saat)*pixel/-mv.z,2.,8.);
  }`,`void main(){float d=length((gl_PointCoord-.5)*vec2(1.,1.5));gl_FragColor=vec4(.74,.77,.8,wert*(1.-smoothstep(.2,.5,d)));}`,T.NormalBlending);
 const glut=punkte(W.glut,{position:zufall(W.glut,3)},`void main(){
   float t=fract(position.x+zeit*(.16+.16*position.y)),a=position.z*6.283;
   vec3 q=vec3(${FEUER.map(v=>v.toFixed(2)).join()})+vec3(cos(a)*.38*(1.-.4*t)+sin(zeit*1.3+a*3.)*.28*t+.35*t*t,t*(1.7+1.5*position.y),sin(a)*.38*(1.-.4*t)+cos(zeit*1.1+a*5.)*.24*t);
   vec4 mv=viewMatrix*vec4(q,1.);gl_Position=projectionMatrix*mv;
   wert=staerke*smoothstep(0.,.06,t)*(1.-smoothstep(.45,1.,t))*(.7+.3*sin(zeit*9.+a*7.));
   gl_PointSize=clamp((.05+.045*position.y)*pixel/-mv.z,1.5,8.);
  }`,`void main(){float d=length(gl_PointCoord-.5);gl_FragColor=vec4(1.,.42+.3*wert,.12,wert*(1.-smoothstep(.12,.5,d)));}`,T.AdditiveBlending);
 if(!altesFeuer&&LICHTER[0][0]===FEUER[0])LICHTER.shift();let leuchten=leuchtBauen(LICHTER);
 function leuchtBauen(L){return punkte(L.length,{position:L.flatMap(l=>l.slice(0,3)),groesse:L.map(l=>l[3])},`attribute float groesse;
  void main(){vec4 mv=viewMatrix*vec4(position,1.);gl_Position=projectionMatrix*mv;
   wert=staerke*(.93+.07*sin(zeit*5.+position.x*3.))*(1.-smoothstep(24.,40.,-mv.z));gl_PointSize=wert>0.?groesse*pixel/-mv.z:0.;}`,
  `void main(){float d=1.-min(1.,length(gl_PointCoord-.5)*2.);gl_FragColor=vec4(1.,.6,.27,wert*d*d);}`,T.AdditiveBlending);}

 function tick(ort,drinnen,kamera){
  const w=drinnen?0:kapitel2?1:1-T.MathUtils.smoothstep(ort.x,W.voll,W.osten),jetzt=performance.now()/1000;
  if(kapitel2){wind+=(stimmung(ort.x).wind-wind)*.02;windZeit+=Math.min(.1,jetzt-vorher)*wind;vorher=jetzt;}else windZeit=jetzt%3600;asche.material.uniforms.wehen.value=windZeit%3600;
  zeit.value=jetzt%3600;
  // Pixel je Meter in einem Meter Abstand
  pixel.value=renderer.domElement.height*.5*kamera.projectionMatrix.elements[5];
  if(kurz)stimmungWerte(kamera.position.x,farbe4,vier);
  fern=(aktiv('nebel')?1000:0)+(aktiv('ferne')?2000:0);if(fern)fern+=jetzt%900;
  asche.visible=w>0&&aktiv('asche');asche.position.set(ort.x,kapitel2?ort.y:0,ort.z-2);asche.material.uniforms.staerke.value=w;
  glut.visible=altesFeuer&&w>0&&aktiv('glut')&&Math.abs(ort.x-FEUER[0])<24;glut.material.uniforms.staerke.value=w;
  leuchten.visible=w>0&&aktiv('leuchten');leuchten.material.uniforms.staerke.value=w*W.leuchten;
  const v=aktiv('vignette')?Math.round(w*20)/20:0;
  if(v!==randWert){randWert=v;rand.style.display=v?'block':'none';rand.style.opacity=v;}
 }
 // Laternen und Kerzen aus Kapitel II: eigenes Bündel mit demselben Schein
 function lichter(liste){const neu=leuchtBauen([...LICHTER,...liste.map(([x,y,z])=>[x,y,z,2.3])]);leuchten.removeFromParent();leuchten.geometry.dispose();leuchten=neu;}
 return {tick,an,lichter,stufe};
}
