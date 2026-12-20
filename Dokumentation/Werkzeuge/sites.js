const profiles={
 crypt:[2.15,2.55,1.95,2.8],relic:[.85,1.9,1.52,1.24],camp:[1.25,.84,1.56,1.32],hide:[.73,1.33,.81,.92],
 village:[1.6,1.17,2.05,1.82],cave:[2.35,2.18,2.58,2.82],abbey:[2.95,2.14,2.6,3.28],abbey2:[1.65,2.3,1.96,2.34]
};
const [l,r,back,col]=profiles[id],ground=rise750(x,z);
for(const side of [-1,1]){
 const xx=x+side*4;
 const wall=model('Wall_Broken',plain,xx,ground-.08,z,6,side<0?l:r,.65,g,false,true);
 wall.rotation.y=side*Math.PI/2;obstacles.push({x:xx,z,w:.65,d:6,chapter692:true});
 model('Column_Round',plain,x+side*3,ground-.08,z-3,.85,col*(side<0?1:.86),.85,g,true,true);
}
model('Wall_Broken',plain,x,ground-.08,z+3.5,7,back,.65,g,true,true);
if(kind==='crypt'){
 if(id==='crypt')box(stone,x,ground+.35,z+1.6,2.5,.7,1.3,g,true);
 else model('Cart',wood,x,ground,z+1.6,2.5,1.12,1.3,g,true,true);
 model('Arch_Gothic',plain,x,ground-.04,z-3.1,6.18,3.16,.83,g,false,true);
}else if(kind==='camp'){
 model('Cart',wood,x-2,ground,z+1,2,1.4,1.4,g,true,true);model('Pot2_Broken',plain,x+2,ground,z+1,.8,.7,.8,g);
}else{
 model('Column_Round',plain,x-2,ground,z+1,1,id==='abbey'?2.9:1.04,1,g,true,true);
 model('Pot2_Broken',plain,x-1.42,ground,z+1.49,.54,.48,.54,g);
}
