// Ysoldes Bühne (V. 0.9.55, Entwurf): Totenglocken, die aus den Wolken hängen, und ihr eigener Wandel in der zweiten Gestalt.
// Die Glocken kommen mit ihrem Auftritt, schlagen mit ihr, brennen in der zweiten Gestalt und stürzen vor der dritten.
// Alle Glocken sind ein einziger Zeichenaufruf.
import {ysoldeStoff,SCHWINGE} from './ysolde-stoff.js';
const {sin,cos,hypot,min,max,PI,random,abs}=Math;
export function buehne(T,K,[OX,OZ,OR]){
 const {api,kreis,treffe,glatt}=K,bod=(x,z)=>api.boden(x,z),RAND=8,FALL=6,N=RAND+FALL,SEIL=15,hilf=new T.Object3D(),V=T.Vector3;
 let g=null,netz=null,seile=null,u=null,brand=0,ziel=0,uhr=0;
 const gl=[...Array(N)].map((_,i)=>{const w=i<RAND?PI+(i-(RAND-1)/2)/RAND*4.1:0; /* nur im Norden: davor stünden die Seile vor der Kamera */return {rand:i<RAND,x:sin(w)*(OR+1.1+(i%2)*1.6),z:cos(w)*(OR+1.1+(i%2)*1.6),y:SEIL,zy:SEIL,z0:'weg',t:0,a:0,v:0,w:random()*6.3,gr:i<RAND?1.05+.35*random():1.15};});
 function bauen(gruppe){g=gruppe;const p=[[0,.0],[.16,-.02],[.27,-.10],[.33,-.24],[.36,-.55],[.42,-.86],[.54,-1.10],[.66,-1.24],[.62,-1.27],[.50,-1.12],[.36,-.80],[.28,-.30],[.0,-.2]].map(q=>new T.Vector2(q[0],q[1])).reverse(),l=new T.LatheGeometry(p,16),s=new T.CylinderGeometry(.026,.03,SEIL,5,1,true);s.translate(0,SEIL/2-.05,0);
  // Seile sind ein eigener Aufruf: Eine gefallene Glocke steht ohne Seil da
  {const m=new T.MeshStandardMaterial({color:0x3a2c1f,roughness:.95,name:'Glockenseil'});seile=new T.InstancedMesh(s,m,N);seile.frustumCulled=false;seile.position.set(OX,0,OZ);seile.userData.ohneSchatten82=true;seile.visible=false;g.add(seile);}
  const teile=[l.toNonIndexed()],pos=[],nor=[],far=[];for(const [i,t] of teile.entries()){pos.push(...t.attributes.position.array);nor.push(...t.attributes.normal.array);const q=t.attributes.position;for(let k=0;k<q.count;k++){const y=q.getY(k);if(i)far.push(.070,.052,.036);else{const b=abs(y+.62)<.05||abs(y+.95)<.03||y<-1.2?2.6:1,n=.8+.4*random();far.push(.052*b*n,.040*b*n,.024*b*n);}}t.dispose();}l.dispose();
  const f=new T.BufferGeometry();f.setAttribute('position',new T.Float32BufferAttribute(pos,3));f.setAttribute('normal',new T.Float32BufferAttribute(nor,3));f.setAttribute('color',new T.Float32BufferAttribute(far,3));f.boundingBox=new T.Box3(new V(-.7,-1.3,-.7),new V(.7,.1,.7));
  netz=new T.InstancedMesh(f,new T.MeshStandardMaterial({vertexColors:true,roughness:.5,metalness:.2,side:T.DoubleSide,name:'Totenglocke'}),N);netz.frustumCulled=false;netz.position.set(OX,0,OZ);netz.userData.ohneSchatten82=true;api.stoff?.(netz,.5);if(netz.material.fKante)netz.material.fKante.value=.55;u=ysoldeStoff(netz,{bild:false,an:0,feuer:.5});
  netz.visible=false;g.add(netz);legen();}
 function legen(){for(const [i,o] of gl.entries()){hilf.position.set(o.x,(o.b??=0)+o.y+1.27*o.gr,o.z);hilf.rotation.set(o.a,o.w,o.a*.5);if(abs(o.a)>.001&&o.z0!=='steht'){const h=SEIL*.9;hilf.position.x+=sin(o.w)*sin(o.a)*h*.25;hilf.position.z+=cos(o.w)*sin(o.a)*h*.25;}hilf.scale.setScalar(o.z0==='weg'?0:o.gr);hilf.updateMatrix();netz.setMatrixAt(i,hilf.matrix);if(o.z0==='steht'||o.z0==='faellt'){const h=(o.los+=.35);hilf.position.y+=h;if(h>14)hilf.scale.setScalar(0);}else{o.los=0;const k=hilf.scale.x?1:0;hilf.scale.set(k,k,k);}hilf.updateMatrix();seile.setMatrixAt(i,hilf.matrix);}netz.instanceMatrix.needsUpdate=seile.instanceMatrix.needsUpdate=true;}
 function leer(){ziel=brand=0;if(u)u.an.value=0;for(const o of gl){o.z0='weg';o.y=SEIL;o.a=o.v=0;}if(netz)netz.visible=seile.visible=false;}
 function probe(an){if(netz)netz.visible=seile.visible=an;if(!an)leer();}
 const boden=o=>o.b=bod(OX+o.x,OZ+o.z);
 // Die Randglocken senken sich eine nach der anderen aus den Wolken
 function herab(){gl.slice(0,RAND).forEach((o,i)=>{boden(o);const n=(i*3)%RAND;Object.assign(o,{z0:'senkt',t:-n*.30,y:SEIL,zy:3.1+.9*random(),a:0,v:0});});}
 // Sie schlagen mit ihr
 function laeuten(k=1){for(const o of gl)if(o.z0==='haengt'||o.z0==='steht')o.v+=(o.z0==='steht'?.5:1.2)*k*(random()<.5?-1:1);}
 // Vor der dritten Gestalt reißen die Seile, n Glocken auf einmal
 function stuerzen(n){const l=gl.filter(o=>o.rand&&(o.z0==='haengt'||o.z0==='senkt'));for(const o of l.slice(0,n))Object.assign(o,{z0:'faellt',t:0,v0:0,ruhig:true});}
 // Angriff: Eine Glocke fällt in ihr Zeichen und bleibt eine Weile stehen
 function glocke(x,z,s,T0,bleibt=9){if(api.versperrt(x,z))return;const o=gl.find(o=>!o.rand&&o.z0==='weg');if(!o)return;Object.assign(o,{x:x-OX,z:z-OZ,z0:'wartet',t:-(T0-.34),y:SEIL,s,bleibt,a:0,v:0,w:random()*6.3});boden(o);kreis(x,z,1.75,T0,()=>{treffe(x,z,1.75,s);},['bruch','geluebde']);}
 const stehende=()=>gl.filter(o=>!o.rand&&o.z0==='steht').map(o=>[OX+o.x,OZ+o.z]);
 function weg(){for(const o of gl)if(!o.rand&&o.z0!=='weg'){o.z0='steigt';o.t=0;}}
 function tick(dt,q){uhr+=dt;if(!netz)return;let da=false;brand+=max(-dt*.6,min(dt*.32,ziel-brand));u.an.value=brand;
  for(const o of gl){if(o.z0==='weg')continue;da=true;o.t+=dt;
   if(o.z0==='senkt'){if(o.t>0){const k=glatt(o.t/1.5);o.y=SEIL+(o.zy-SEIL)*k;if(o.t>1.5){o.z0='haengt';o.v=.35;if(random()<.6)api.klang2('ysolde_glocke',.16,OX+o.x,OZ+o.z);}}}
   else if(o.z0==='wartet'){if(o.t>0){const k=min(1,o.t/.34);o.y=SEIL*(1-k*k);if(k>=1)auf(o,.8);}}
   else if(o.z0==='faellt'){o.v0+=dt*22;o.y-=o.v0*dt;if(o.y<=0){o.y=0;auf(o,1);}}
   else if(o.z0==='steht'){const d=hypot(q.x-OX-o.x,q.z-OZ-o.z);if(d<1.05)api.stoss({x:OX+o.x+.013,z:OZ+o.z-.02},.4);if(!o.rand&&o.t>o.bleibt){o.z0='steigt';o.t=0;}}
   else if(o.z0==='steigt'){o.y=SEIL*glatt(o.t/1.2);if(o.t>1.2){o.z0='weg';o.y=SEIL;}}
   const steif=o.z0==='steht'?60:16;o.v+=(-steif*o.a)*dt;o.v*=Math.exp(-dt*(o.z0==='steht'?5:.7));o.a+=o.v*dt;if(o.z0==='haengt')o.a+=.0006*sin(uhr*1.3+o.w);}
  netz.visible=seile.visible=da;if(da)legen();}
 function auf(o,k){o.z0='steht';o.y=0;o.t=0;o.v=1.1*(random()<.5?-1:1);const x=OX+o.x,z=OZ+o.z;api.klang2('ysolde_glocke',.55*k,x,z);api.beben(.16*k);api.wirbel?.(x,o.b,z,12,1.3);if(!o.rand)api.einschlag?.(x,o.b,z,1.3);if(brand>.2)api.gluehen?.(x,z,8);}
 return {bauen,leer,probe,tick,herab,laeuten,stuerzen,glocke,stehende,weg,feuer:v=>ziel=v,get da(){return gl.some(o=>o.rand&&o.z0!=='weg');}};
}
// ---------- Ihr eigener Wandel: Risse im Gewand, dann brechen die ersten Schwingen aus dem Rücken ----------
export function wandel(T){
 const fl=[];let an=null;
 function schwingen(e,knochen){if(e.g.userData.fl82?.[0]?.parent)return e.g.userData.fl82;const R=SCHWINGE.rueck,b=knochen(e,'spine_03');if(!R||!b||!SCHWINGE.teile)return null;
  const f=R.hoch/SCHWINGE.hoch,basis=new T.Group();basis.name='Schwingen';basis.matrixAutoUpdate=false;basis.matrix.copy(R.inv).multiply(new T.Matrix4().makeTranslation(R.wo.x,R.wo.y+R.hoch*.075,R.wo.z-R.hoch*.045));b.add(basis);
  return e.g.userData.fl82=SCHWINGE.teile.map((q,i)=>{const m=new T.Mesh(q,SCHWINGE.stoff);m.position.set((i?-1:1)*R.breit*.16,0,0);m.userData.f=f;m.userData.ohneSchatten82=true;m.frustumCulled=false;m.visible=false;basis.add(m);return m;});}
 // k: 0 keine, 1 voll. schlag: -1 weit ausgeholt, 1 nach vorn geschlagen
 function stellen(e,knochen,k,uhr,schlag=0){const l=k>.01?schwingen(e,knochen):e.g.userData.fl82;if(!l)return;l.forEach((m,i)=>{const s=i?-1:1;m.visible=k>.01;if(!m.visible)return;const w=.05*Math.sin(uhr*1.7+i*.4)+.03*Math.sin(uhr*4.3+i);m.scale.setScalar(m.userData.f*(.12+.60*k));m.rotation.set(-.25*(1-k)+.10*schlag,s*(-.45*(1-k)+w-.55*schlag),s*(-.55*(1-k)+.40*k+w*.6-.22*schlag),'YXZ');});}
 return {stellen};
}
