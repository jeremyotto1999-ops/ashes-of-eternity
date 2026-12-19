const paths770=[
'M12 21L3 12C-2 4 8 0 12 7C16 0 26 4 21 12Z',
'M3 21L8 16M5 13L11 19M7 15L17 4L21 3L20 7L10 17',
'M12 2L15 9L21 12L15 15L12 22L9 15L3 12L9 9Z M12 9V15',
'M12 2L3 14H11L9 22L21 9H13L15 2Z',
'M3 21L21 3M5 4Q20 4 20 19L5 4ZM15 3H21V9',
'M12 2L21 6V12Q20 18 12 22Q4 18 3 12V6ZM12 3V21',
'M12 12C-2 9 2 0 9 5C13 -2 20 4 12 12C28 4 23 22 15 16C12 25 4 19 12 12ZM12 12L4 21'
];
function levels770(rows){
 const rec=recommendation(),gold=ash,lv=level,price=cost(),main=sel===0||sel===3?1:2;
 const effects=['+12 Basis-LP',main===1?'+4,5 % Basisschaden':'Kein Klassenbonus',sel===3?'+2,5 % Basisschaden':main===2?'+4,5 % Basisschaden':'Kein Klassenbonus',
 '+0,8 Erholung / s','+2,5 % Angriffstempo',defense()>=.55?'Schutz am Limit':('+'+Math.min(1.8,(.55-defense())*100).toLocaleString('de-DE',{maximumFractionDigits:2})+' % Schutz'),attrs[6]>=34?'Beutebonus am Limit':'+0,05 %-Pkt. episch'];
 $('rpgTitle').textContent=C[sel][0]+'  ·  Stufe '+lv+'   |   '+gold+' Asche';
 $('recommend').textContent=(atFire?'Empfohlen · '+attrNames[rec]+'   /   ': 'Aufwerten am Aschenfeuer   /   ')+'Nächste Stufe · '+price+' Asche';
 const buttons=[],values=[];
 let plan=null;
 for(const [group,ids] of [['Körper',[0,3,5]],['Angriff',[1,2,4]],['Fundglück',[6]]]){
  const col=document.createElement('section');col.innerHTML='<h3>'+group+'</h3>';rows.append(col);
  for(const i of ids){
   const b=buttons[i]=document.createElement('button');b.className='stat770';b.dataset.stat=i;b.disabled=!atFire;
   b.innerHTML='<svg viewBox="0 0 24 24" aria-hidden="true"><path d="'+paths770[i]+'"/></svg><span>'+attrNames[i]+'<small>'+effects[i]+'</small></span><b></b>';
   values[i]=b.lastElementChild;b.onclick=()=>select(i);col.append(b);
  }
 }
 const col=rows.lastElementChild,auto=document.createElement('button'),apply=document.createElement('button');
 if(atFire){auto.id='auto770';auto.textContent='Automatisch verteilen';auto.onclick=()=>select(-1);auto.disabled=gold<price;
 apply.id='apply770';apply.setAttribute('aria-live','polite');col.append(auto,apply);}
 function select(i){
  const next=attrs.slice();let total=0,n=0;
  if(atFire){
   if(i<0){while(Number.isFinite(gold)&&gold-total>=cost(lv+n)){total+=cost(lv+n);next[recommendation(next)]++;n++;}}
   else{next[i]++;total=price;n=1;}
  }
  plan={next,n,total};
  buttons.forEach((b,j)=>{
   const up=attrs[j]!==next[j];b.setAttribute('aria-pressed',String(up));values[j].textContent=attrs[j]+(up?' → '+next[j]:'');
  });
  auto.setAttribute('aria-pressed',String(i<0));
  apply.disabled=!n||total>gold;apply.innerHTML=apply.disabled?'Es fehlen '+(price-gold)+' Asche':(i<0?n+(n===1?' Stufe':' Stufen'):attrNames[i]+' +1')+'<small>Für '+total+' Asche bestätigen</small>';
 }
 apply.onclick=()=>{
  if(!atFire||!rows.contains(apply)||!plan||!plan.n||level!==lv||ash!==gold||plan.total>ash||$('rpg').classList.contains('hide'))return;
  ash-=plan.total;level+=plan.n;plan.next.forEach((v,i)=>attrs[i]=v);plan=null;hp=maxHP();save();hud();renderRpg('level');
 };
 select(rec);
}
