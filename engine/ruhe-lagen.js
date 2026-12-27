// Ruhende Lagen: Three.js rechnet sonst in jedem Bild die Lage aller rund 4500 Teile der Welt neu aus,
// auch die der Mauern und die der versteckten Figuren. Hier rechnet nur, was sich seit dem letzten Bild bewegt hat.
// Das Bild ist Punkt für Punkt gleich. ?lagen=alt schaltet es ab.
//
// Verstecktes (visible=false) wird beim Zeichnen übersprungen und der Reihe nach alle 24 Bilder nachgezogen,
// damit Prüfungen auf versteckte Teile (engine/speicher.js) stimmen. Beim Einblenden rechnet es im selben Bild neu.
export function ruheLagen(T,{renderer,scene}){
 const P=T.Object3D.prototype,TAKT=24;let imBild=false,runde=0;
 class Lage{constructor(){this.x=NaN;this.y=this.z=this.a=this.b=this.c=this.d=this.u=this.v=this.w=0;this.eltern=undefined;}}
 // Auch lookAt und getWorldPosition rechnen die Lage neu, an der Prüfung unten vorbei. Darum merkt sich jede Berechnung selbst,
 // für welche Lage sie gilt. Bis V. 0.9.49 sprang die Kamera sonst in Bossszenen zurück, sobald sie dort still stand.
 const rechnen=P.updateMatrix;
 P.updateMatrix=function(){rechnen.call(this);const m=this._lage82;if(m!==undefined){const p=this.position,q=this.quaternion,s=this.scale;m.x=p.x;m.y=p.y;m.z=p.z;m.a=q._x;m.b=q._y;m.c=q._z;m.d=q._w;m.u=s.x;m.v=s.y;m.w=s.z;}};
 P.updateMatrixWorld=function(force){
  let m=this._lage82;if(m===undefined)Object.defineProperty(this,'_lage82',{value:m=new Lage(),configurable:true});
  if(this.matrixAutoUpdate){
   const p=this.position,q=this.quaternion,s=this.scale;
   if(m.x!==p.x||m.y!==p.y||m.z!==p.z||m.a!==q._x||m.b!==q._y||m.c!==q._z||m.d!==q._w||m.u!==s.x||m.v!==s.y||m.w!==s.z){
    m.x=p.x;m.y=p.y;m.z=p.z;m.a=q._x;m.b=q._y;m.c=q._z;m.d=q._w;m.u=s.x;m.v=s.y;m.w=s.z;this.updateMatrix();
   }
  }
  const eltern=this.parent;
  if(this.matrixWorldNeedsUpdate||force||m.eltern!==eltern){
   m.eltern=eltern;
   if(eltern===null)this.matrixWorld.copy(this.matrix);else this.matrixWorld.multiplyMatrices(eltern.matrixWorld,this.matrix);
   this.matrixWorldNeedsUpdate=false;force=true;
  }
  const kinder=this.children;
  for(let i=0,l=kinder.length;i<l;i++){const k=kinder[i];
   if(imBild&&!k.visible&&(i+runde)%TAKT){if(force)k.matrixWorldNeedsUpdate=true;continue;}
   if(k.matrixWorldAutoUpdate===true||force===true)k.updateMatrixWorld(force);}
 };
 // Knochen aller Figuren hochladen, bevor das erste Teil gezeichnet wird. Sonst unterbricht jede Figur das Zeichnen mitten im
 // Bild, und auf Apple-Grafikkarten ist so eine Unterbrechung teuer. Drei Bilder im Wechsel, damit nie auf eines gewartet wird,
 // das die Grafikkarte noch liest. ?schnell=alt schaltet es ab.
 if(new URLSearchParams(location.search).get('schnell')!=='alt'){
  const S=T.Skeleton.prototype,update=S.update,neu=[],SM=renderer.shadowMap,schatten=SM.render;
  // Wird eine der drei gelöscht (Figur weg, Gebietswechsel), gehen die beiden anderen mit. Sonst sammeln sie sich auf der Grafikkarte.
  const binden=(s,t)=>{t.addEventListener('dispose',()=>{const r=s._ring82;if(!r?.includes(t))return;s._ring82=undefined;if(r.includes(s.boneTexture))s.boneTexture=null;for(const q of r)if(q!==t)q.dispose();});return t;};
  S.update=function(){
   if(!imBild)return update.call(this);
   if(this._bild82===runde)return;this._bild82=runde;if(this.boneTexture===null)this.computeBoneTexture();
   let r=this._ring82;if(!r||r[0].image.data!==this.boneMatrices)r=this._ring82=[binden(this,this.boneTexture)];
   if(r.length<3){const a=r[0],t=new T.DataTexture(this.boneMatrices,a.image.width,a.image.height,a.format,a.type);r.push(binden(this,t));this._platz82=r.length-1;}else this._platz82=(this._platz82+1)%3;
   this.boneTexture=r[this._platz82];update.call(this);neu.push(this);
  };
  SM.render=function(...a){for(const s of neu)if(s.boneTexture)renderer.initTexture(s.boneTexture);neu.length=0;return schatten.apply(SM,a);};
 }
 const roh=renderer.render;
 renderer.render=function(s,c){if(s!==scene)return roh.call(this,s,c);imBild=true;runde++;try{return roh.call(this,s,c);}finally{imBild=false;}};
}
