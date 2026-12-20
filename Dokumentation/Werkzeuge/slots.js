let selected780=0;
try{selected780=Number(localStorage.getItem('aoe780.last')||0)}catch{}
function slotKey780(i){return 'aoe780.slot.'+i}
function slot780(i){
 try{for(const key of [slotKey780(i),slotKey780(i)+'.bak','aoe09','aoe09backup60']){
 const v=validSave60(localStorage.getItem(key));if(v&&v.sel===i)return v;}}catch{}
 return null;
}
function available780(){return [0,4,1,2,3].map(slot780).filter(Boolean).sort((a,b)=>(b.savedAt||0)-(a.savedAt||0))}
function showSlots780(){
 const host=$('save59'),slots=available780();host.replaceChildren();
 $('continue').classList.toggle('hide',!slots.length);
 if(!slots.length){host.textContent='Noch keine gespeicherte Reise';return;}
 if(!slots.some(v=>v.sel===selected780))selected780=slots[0].sel;
 for(const v of slots){const m=document.createElement('button');m.dataset.slot=v.sel;m.setAttribute('aria-pressed',String(selected780===v.sel));
 m.textContent=C[v.sel][0].split(' · ')[0]+' · Stufe '+v.level+(v.sel!==0&&v.sel!==4?' · Archiv':'');
 m.onclick=()=>{selected780=v.sel;showSlots780();};host.append(m);}
}
