// Licht, Nebel und Wind je Abschnitt. Das erste Gebiet behält seine Werte, Kapitel II wechselt weich von Ort zu Ort.
// von/bis: Bereich in Metern mit voller Wirkung, dazwischen wird überblendet.
// fern und dunst sind Bildschirmfarben 0..1, boden = Stärke des Bodennebels, hoehe = Meter, in denen er abnimmt.
// grau (0..1): Anteil der Farbe, der in der Umgebung wegfällt. .5 = halb so kräftig, dazu etwas mehr Kontrast (Stilregel in STIL.md).
const F=(himmel,nebel,mond,mondStaerke,fuell,fuellStaerke,oben,unten,umgebung,spieler,flammen)=>({himmel,nebel,mond,mondStaerke,fuell,fuellStaerke,oben,unten,umgebung,spieler,flammen});
// Düster und entsättigt rund um die Seelenfalter. ?falter=aus zeigt die blauere Stimmung bis V. 0.9.22.
const FALTER=typeof location==='undefined'||new URLSearchParams(location.search).get('falter')!=='aus';
// Seit V. 0.9.43 gilt in Gebiet 1 und 2 wieder das Bild von V. 0.9.30: blaue Nacht, dichter Bodennebel, dunkle Ferne.
// ?look=42 zeigt zum Vergleich das hellere, graubraune Bild von V. 0.9.36 bis 0.9.42.
export const HELL=typeof location!=='undefined'&&new URLSearchParams(location.search).get('look')==='42';
export const STIMMUNGEN=[
 HELL?{name:'Totenwacht',von:-999,bis:10,...F(0x17151e,.021,0xc4cfe6,6.6,0x7d6f86,1.35,0x8c8a9c,0x574534,1.12,1.25,1.9),fern:[.215,.195,.235],boden:.30,hoehe:.6,wind:1}:
 {name:'Totenwacht',von:-999,bis:10,...F(0x161f2e,.027,0x8fb4f6,5.2,0x6688c4,1.25,0x8ea6d2,0x34363d,.95,.62,1.6),fern:[.27,.32,.44],boden:.6,hoehe:.7,wind:1},
 HELL?{name:'Pilgerweg',von:22,bis:66,...F(0x1e1f22,.032,0xc9c8c4,4.7,0x7d7a78,1.35,0x9a9792,0x4d3d2c,1.06,.8,1.8),fern:[.285,.28,.27],boden:.62,hoehe:1.05,wind:.7}:
 {name:'Pilgerweg',von:22,bis:66,...F(0x1d2734,.036,0x8fabd8,4.1,0x67809f,1.35,0x90a3bd,0x35383a,1.02,.66,1.7),fern:[.29,.345,.41],boden:.86,hoehe:1.15,wind:.7},
 FALTER?{name:'Aquädukt',von:78,bis:117,...F(0x141618,.022,0xc3c9d0,5.0,0x7b8086,.92,0x8d9297,0x25272a,.76,.70,1.7),fern:[.186,.194,.203],boden:.2,hoehe:.6,wind:1.6,grau:.50}:
 {name:'Aquädukt',von:80,bis:116,...F(0x172740,.017,0x9cc2ff,6.3,0x5f8ad2,1.35,0x8fb0e6,0x2f3643,.95,.6,1.5),fern:[.23,.32,.47],boden:.14,hoehe:.5,wind:3.2},
 HELL?{name:'Siedlung',von:128,bis:165,...F(0x16181b,.026,0xb2bac6,4.6,0x757c86,1.02,0x8f959d,0x2c2c2d,.84,.66,1.9),fern:[.215,.225,.24],boden:.38,hoehe:.75,wind:.9,grau:.46}:
 {name:'Siedlung',von:128,bis:165,...F(0x191d24,.029,0x96a9c8,4.3,0x6d7a90,1.15,0x8f9bb0,0x38352f,.9,.62,1.95),fern:[.255,.275,.315],boden:.5,hoehe:.8,wind:.8},
 {name:'Abtei',von:178,bis:212,...F(0x13213a,.024,0xa9caff,6,0x5f86cc,1.3,0x8cabe2,0x2d3542,.9,.58,1.5),fern:[.215,.30,.45],boden:.36,hoehe:.55,wind:1.3},
 {name:'Gewölbe',von:230,bis:253,...F(0x080c13,.036,0x7f9bd0,3.9,0x40557c,.62,0x57698c,0x201d1e,.5,.8,2.1),fern:[.075,.09,.13],boden:.3,hoehe:.45,wind:.15},
 HELL?{name:'Heiligtum',von:270,bis:330,...F(0x1b161d,.020,0xdccfd6,5.5,0x86707c,1.25,0xa2949c,0x523d31,1.0,.78,2.2),fern:[.25,.215,.24],boden:.26,hoehe:.6,wind:.6}:
 {name:'Heiligtum',von:270,bis:330,...F(0x172030,.021,0xb4c6f0,5.1,0x6f7fae,1.2,0x98a6c6,0x3b3634,.95,.62,2.2),fern:[.235,.265,.35],boden:.32,hoehe:.6,wind:.6},
 // Roter Wald: heller grauvioletter Nebel hinter tiefschwarzen Bäumen, kein Blau
 {name:'Roter Wald',von:380,bis:640,...F(0x43353f,.0275,0xf4e6ea,5.6,0x7d6678,.95,0x8f7c88,0x2c1c20,.74,1.8,2.1),fern:[.42,.335,.395],boden:.16,hoehe:.8,wind:1.1},
 {name:'Aschefelder',von:690,bis:9999,...F(0x15181c,.0205,0xc9d3e0,6.4,0x5d6875,.75,0x76818c,0x241e1a,.56,3.4,2.5),fern:[.165,.176,.196],boden:.14,hoehe:1.0,wind:2.4}
];
const FARBEN=['himmel','mond','fuell','oben','unten'],ZAHLEN=['nebel','mondStaerke','fuellStaerke','umgebung','spieler','flammen','wind'];
// Liefert immer dasselbe Objekt, damit je Bild nichts neu angelegt wird.
export function stimmungsGeber(T){
 const S=STIMMUNGEN.map(s=>({...s,...Object.fromEntries(FARBEN.map(k=>[k,new T.Color(s[k])]))})),aus=Object.fromEntries(FARBEN.map(k=>[k,new T.Color()]));
 return x=>{let i=0;while(i<S.length-1&&x>=S[i+1].von)i++;const a=S[i],b=S[Math.min(i+1,S.length-1)],t=x<=a.bis||a===b?0:Math.min(1,(x-a.bis)/(b.von-a.bis)),w=t*t*(3-2*t);
  for(const k of FARBEN)aus[k].copy(a[k]).lerp(b[k],w);for(const k of ZAHLEN)aus[k]=a[k]+(b[k]-a[k])*w;return aus;};
}
// Dieselbe Überblendung in Zahlen: v = Fernfarbe und Bodennebel, h.z und h.w = Höhe und Grau
export function stimmungWerte(x,v,h){const S=STIMMUNGEN;v.set(...S[0].fern,S[0].boden);h.z=S[0].hoehe;h.w=S[0].grau||0;
 for(let i=1;i<S.length;i++){const s=S[i],a=S[i-1].bis;if(x<=a)break;let w=Math.min(1,(x-a)/(s.von-a));w=w*w*(3-2*w);v.x+=(s.fern[0]-v.x)*w;v.y+=(s.fern[1]-v.y)*w;v.z+=(s.fern[2]-v.z)*w;v.w+=(s.boden-v.w)*w;h.z+=(s.hoehe-h.z)*w;h.w+=((s.grau||0)-h.w)*w;}}
// Dieselbe Überblendung für die Shader: vec4 aus Fernfarbe und Bodennebel, dazu vec2 aus Höhe und Grau
export function stimmungGLSL(){const f=v=>Number(v).toFixed(4);let farbe='vec4 fernStimmung82(float x){vec4 v=vec4('+[...STIMMUNGEN[0].fern,STIMMUNGEN[0].boden].map(f)+');',hoehe='vec2 hoeheStimmung82(float x){vec2 v=vec2('+f(STIMMUNGEN[0].hoehe)+','+f(STIMMUNGEN[0].grau||0)+');';
 for(let i=1;i<STIMMUNGEN.length;i++){const s=STIMMUNGEN[i],w='smoothstep('+f(STIMMUNGEN[i-1].bis)+','+f(s.von)+',x)';farbe+='v=mix(v,vec4('+[...s.fern,s.boden].map(f)+'),'+w+');';hoehe+='v=mix(v,vec2('+f(s.hoehe)+','+f(s.grau||0)+'),'+w+');';}
 return farbe+'return v;}\n'+hoehe+'return v;}\n';}
