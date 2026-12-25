// Ruhende Lagen: Three.js rechnet sonst in jedem Bild die Lage aller rund 4500 Teile der Welt neu aus,
// auch die der Mauern und die der versteckten Figuren. Hier rechnet nur, was sich seit dem letzten Bild bewegt hat.
// Das Bild ist Punkt für Punkt gleich. ?lagen=alt schaltet es ab.
//
// Verstecktes (visible=false) wird beim Zeichnen übersprungen und der Reihe nach alle 24 Bilder nachgezogen,
// damit Prüfungen auf versteckte Teile (engine/speicher.js) stimmen. Beim Einblenden rechnet es im selben Bild neu.
export function ruheLagen(T,{renderer,scene}){
 const P=T.Object3D.prototype,TAKT=24;let imBild=false,runde=0;
 class Lage{constructor(){this.x=NaN;this.y=this.z=this.a=this.b=this.c=this.d=this.u=this.v=this.w=0;this.eltern=undefined;}}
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
 const roh=renderer.render;
 renderer.render=function(s,c){if(s!==scene)return roh.call(this,s,c);imBild=true;runde++;try{return roh.call(this,s,c);}finally{imBild=false;}};
}
