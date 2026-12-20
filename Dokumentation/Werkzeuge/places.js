const cuts780=new Map();
function cut780(o,n,w,h,d){
 if(!['Wall_Broken','Column_Round','Arch_Gothic','Column_BridgeSupport','Window_Open'].includes(n))return;
 const geo=o.geometry,key=[geo.uuid,w,h,d].join('/');
 if(!geo.attributes.normal||!geo.attributes.uv||!o.material.map||o.material.map.wrapS!==T.RepeatWrapping)return;
 if(!cuts780.has(key)){
  const g=geo.clone(),{position:p,normal:a,uv:u}=g.attributes;
  const pitch=2.25*Math.max(.25,o.material.map.repeat.x);
  for(let i=0;i<p.count;i++){
   const x=Math.abs(a.getX(i)/w),y=Math.abs(a.getY(i)/h),z=Math.abs(a.getZ(i)/d);
   u.setXY(i,(x>z&&x>y?p.getZ(i)*d:p.getX(i)*w)/pitch,(y>z&&y>x?p.getZ(i)*d:p.getY(i)*h)/pitch);
  }
  cuts780.set(key,g);
 }
 o.geometry=cuts780.get(key);
}
const notes780=[
 ['crypt','Pilgergrab','Nur eine Grabplatte. Die übrigen Gaben liegen entlang der Wände.'],
 ['relic','Opferstelle','In der Schale hat sich Regen gesammelt. Die Asche liegt darunter.'],
 ['camp','Rastplatz','Am Karren liegt noch trockenes Holz. Hier hätte jemand die Nacht verbringen wollen.'],
 ['hide','Am Saum des Hains','Der Beutel war vom Weg aus nicht zu sehen. Wer ihn ablegte, kannte den Hain.'],
 ['village','Vorratshof','Die Säcke blieben unter der Mauer zurück. Kein Wagen hat sie abgeholt.'],
 ['cave','Unterschlupf','Zwischen den Steinen war Platz für ein Lager. Aufrecht stehen konnte man nur am Eingang.'],
 ['abbey','Am Abteihof','Neben der Gabe ist der Stein glatt gerieben. Wie viele Hände haben hier gelegen?'],
 ['abbey2','Wachstube','Der Blick vom Posten fällt auf den Weg zur Abtei. In den Vorräten lag noch Asche.']
];
function accents780(z){
 const add=(name,x,y,h,r=0)=>{const a=[x,y,h,r,0,'low'];if(wqAllow730(name,a))(z.batches[name]??=[]).push(a);};
 function group(x,y,rows){
  for(const [name,dx,dy,h,r] of rows)add(name,x+dx,y+dy,h,r);
 }
 const blue=[['periwinkle',0,0,.38,.2],['periwinkle',.5,-.4,.28,2.4],['fern',-.54,-.58,.48,-1],['moss',.28,.25,.13]];
 const red=[['flowerGroup',0,0,.48,-.4],['flowerGroup',-.74,.4,.3,1.3],['grass',-.29,-.45,.32,2]];
 const grave=[['urn',0,0,.55,.3],['urn',.5,.1,.33,-.4],['moss',-.3,-.17,.13]];
 const fuel=[['firewood',0,0,.5,-.3],['basket',.78,.42,.42,.2],['sack',.86,-.26,.57,.6]];
 switch(z.id){
 case 'start':group(-165,-4.4,blue);group(-160,5.1,blue);break;
 case 'vorhof':group(-146,8.8,grave);group(-143.35,8.45,blue);group(-149,-7.2,blue);break;
 case 'kapelle':group(-111.9,-7.2,red);group(-112,-10.7,red);group(-128.8,-11.4,blue);break;
 case 'friedhof':group(-100,8,grave);group(-93,-10,blue);break;
 case 'krypta':group(-67.4,-12.1,grave);group(-62,-10.9,grave);group(-77,11,grave);break;
 case 'waldweg':group(-51,4.8,red);group(-38,-6,red);break;
 case 'garran':group(-17,-5.7,fuel);group(9,-5.2,red);break;
 case 'tor':group(24,5.3,red);group(29,6,red);break;
 case 'pilgerwald':group(37.4,-14,grave);group(42.4,-14,grave);group(59.3,-17,blue);group(50,18.3,fuel);group(55,19,blue);break;
 case 'aqueduct':group(76,3.8,blue);group(118,-3.3,blue);group(123,6.6,blue);break;
 case 'pilgersiedlung':group(152,-16,fuel);group(151,20.2,fuel);group(148,-15.7,[['wheat',0,0,.79],['wheatYoung',.56,.42,.61,.8],['wheat',-.63,.2,.77,.3]]);break;
 case 'abteihof':group(201,-16,grave);group(197,-16,red);group(204,19.1,fuel);group(194,12.7,red);break;
 case 'gewoelbe':group(242.8,17,grave);group(247.5,17,grave);group(234,-14,blue);break;
 case 'heiligtum':group(282,-13,blue);group(288,-11,blue);group(293,7,grave);break;
 }
}
