// Wildwuchs (ab V. 0.9.36): trockene Gräser, Farne, Stauden und Heide statt der glatten grünen Pflanzen.
//
// Alles ist selbst gerechnet, ohne Texturen. Je 20 Meter Weg ein einziges Netz, also zwei bis drei Zeichenaufrufe im Bild.
// Wind und das Ausweichen vor Figuren rechnet die Grafikkarte.
// Seit V. 0.9.43 stehen in Gebiet 1 und 2 wieder die Pflanzen von V. 0.9.30. ?look=42 zeigt diese hier zum Vergleich.
const NEU=typeof location!=='undefined'&&new URLSearchParams(location.search).get('look')==='42';
export {NEU};
const WEG_DAMIT=['fern','periwinkle','celandine','flowerGroup','grass','grassTall'];
const BREIT=20;

// Farben (linear): unten, oben. Der Friedhof trägt Ocker, Rost und Weinrot, die Terrasse Kupfer, der Obere Umgang Altrosa und Silber.
const TON={
 friedhof:{gras:[[.075,.055,.024],[.74,.54,.21]],gras2:[[.035,.038,.016],[.30,.31,.115]],farn:[[.035,.016,.008],[.36,.125,.035]],heide:[[.018,.012,.010],[.36,.020,.040]],staude:[[.040,.030,.020],[.42,.31,.19]],anteil:[.50,.17,.11,.12]},
 grau:{gras:[[.045,.040,.030],[.40,.35,.25]],gras2:[[.016,.017,.015],[.13,.13,.105]],farn:[[.022,.014,.010],[.17,.085,.045]],heide:[[.018,.014,.012],[.16,.12,.09]],staude:[[.025,.022,.018],[.20,.18,.15]],anteil:[.55,.20,.0,.18]},
 terrasse:{gras:[[.060,.040,.014],[.78,.50,.13]],gras2:[[.024,.022,.010],[.24,.19,.06]],farn:[[.040,.016,.006],[.50,.150,.028]],heide:[[.020,.012,.008],[.88,.225,.022]],staude:[[.032,.022,.014],[.33,.21,.11]],anteil:[.34,.18,.38,.08]},
 umgang:{gras:[[.050,.042,.040],[.64,.55,.47]],gras2:[[.020,.018,.020],[.21,.17,.19]],farn:[[.030,.012,.014],[.28,.070,.075]],heide:[[.018,.010,.016],[.52,.085,.26]],staude:[[.028,.022,.022],[.33,.28,.25]],anteil:[.36,.12,.40,.10]}
};
export const ort82=(x,z)=>x<14?'friedhof':x<72&&Math.abs(z)>20?'terrasse':x>262&&Math.abs(z)>12?'umgang':'grau';

export function wildwuchs(T,{scene,zonen,versperrt,begehbar,boden,wege,wenig=()=>false}){
 // Plätze der alten Pflanzen übernehmen und die alten Bündel streichen
 const alt=[];
 for(const z of zonen)for(const k of WEG_DAMIT)if(z.batches[k]){for(const [x,zz,h] of z.batches[k])alt.push([x,zz,k==='fern'?1:0,h]);delete z.batches[k];}
 function statt(k,l){if(!WEG_DAMIT.includes(k))return false;for(const [x,zz,h] of l)alt.push([x,zz,k==='fern'?1:0,h]);return true;}
 let same=4711;const r=()=>((same=(Math.imul(same,1664525)+1013904223)>>>0)/4294967296),nah=(a,b)=>a+(b-a)*r();
 const U={zeit:{value:0},figur:{value:Array.from({length:4},()=>new T.Vector4(0,0,0,0))}};
 const stoff=new T.MeshLambertMaterial({vertexColors:true,side:T.DoubleSide});stoff.name='Wildwuchs';
 stoff.onBeforeCompile=s=>{s.uniforms.zeitW=U.zeit;s.uniforms.figurW=U.figur;
  s.vertexShader='attribute vec2 halm;uniform float zeitW;uniform vec4 figurW[4];\n'+s.vertexShader.replace('#include <begin_vertex>',`#include <begin_vertex>
   vec3 ortW=(modelMatrix*vec4(position,1.)).xyz;float hW=halm.x,boe=.35+.65*smoothstep(-.35,.95,sin(ortW.x*.42+ortW.z*.23-zeitW*.95)+.4*sin(ortW.x*.17-zeitW*.37));
   transformed.xz+=(vec2(.42,.12)*boe+vec2(sin(zeitW*1.9+halm.y),.6*sin(zeitW*1.55+halm.y*1.7))*(.12+.24*boe))*hW*hW*.30;
   for(int i=0;i<4;i++){vec2 d=ortW.xz-figurW[i].xy;float l=length(d),a=figurW[i].z*(1.-smoothstep(.15,.95,l));transformed.xz+=d/max(l,.08)*a*hW*.62;transformed.y-=a*hW*.34;}`)
   // Beide Seiten eines Halms bekommen dasselbe Licht, sonst flackert die Wiese
   ;s.fragmentShader=s.fragmentShader.replace('#include <normal_fragment_begin>','#include <normal_fragment_begin>\n#ifdef DOUBLE_SIDED\nnormal*=faceDirection;\n#endif');};
 stoff.customProgramCacheKey=()=>'wildwuchs82';
 // ---- Pflanzen ----
 let P,N,C,H,phase=0;
 const misch=(a,b,t)=>[a[0]+(b[0]-a[0])*t,a[1]+(b[1]-a[1])*t,a[2]+(b[2]-a[2])*t];
 function punkt(x,y,z,f,h,nx=0,nz=0){P.push(x,y,z);const l=Math.hypot(nx,1,nz);N.push(nx/l,1/l,nz/l);C.push(f[0],f[1],f[2]);H.push(Math.max(0,h),phase);}
 const dreieck=(a,b,c)=>{punkt(...a);punkt(...b);punkt(...c);};
 function gras(x,y,z,s0,[u,o]){const s=s0*1.32,n=13+r()*7|0;for(let i=0;i<n;i++){const a=nah(0,6.283),q=nah(0,.17)*s,h=nah(.22,.58)*s*(1-.35*q/(.17*s)),l=nah(.12,.62)*h,b=nah(.010,.019)*Math.sqrt(s)*1.25,ca=Math.cos(a),sa=Math.sin(a),px=x+ca*q,pz=z+sa*q,k=nah(.55,1.12),f0=misch(u,o,.05),f1=misch(u,o,.42*k),f2=misch(u,o,k),nx=ca*.5,nz=sa*.5+.25;
   const A=[px-sa*b,y,pz+ca*b,f0,0,nx,nz],B=[px+sa*b,y,pz-ca*b,f0,0,nx,nz],m=.55,mx=px+ca*l*.32,mz=pz+sa*l*.32,D=[mx-sa*b*.8,y+h*m,mz+ca*b*.8,f1,h*m,nx,nz],E=[mx+sa*b*.8,y+h*m,mz-ca*b*.8,f1,h*m,nx,nz],S=[px+ca*l,y+h*(1-.22*l/h),pz+sa*l,f2,h,nx,nz];dreieck(A,B,D);dreieck(B,E,D);dreieck(D,E,S);}}
 function farn(x,y,z,s,[u,o]){const n=6+r()*3|0,da=nah(0,6.28);for(let i=0;i<n;i++){const a=da+i/n*6.283+nah(-.3,.3),L=nah(.42,.72)*s,hoch=nah(.5,.95),ca=Math.cos(a),sa=Math.sin(a),k=nah(.6,1.15);let alt3=null;const M=7;
   for(let j=0;j<=M;j++){const t=j/M,w=L*(t*.92),yy=y+L*hoch*(1.15*t-1.02*t*t),b=L*.235*Math.sin(Math.min(1,t*.9+.16)*3.0)*(1-t*.25)*(r()<.08?.25:1),cx=x+ca*w,cz=z+sa*w,p=[cx,yy,cz,misch(u,o,.25+.4*t*k),Math.max(.02,yy-y),ca*.3,sa*.3+.2];
    if(alt3&&j<M+1){for(const q of [1,-1]){const v=L*.10;punkt(...alt3);punkt(...p);punkt(cx-sa*b*q-ca*-v*.5,yy-b*.30,cz+ca*b*q+sa*v*.5,misch(u,o,Math.min(1.1,(.45+.6*t)*k)),Math.max(.02,yy-y),-sa*q*.4,ca*q*.4+.2);}}alt3=p;}}}
 function heide(x,y,z,s,[u,o]){const n=8+r()*5|0,gruen=misch(u,[.10,.095,.045],.7);for(let i=0;i<n;i++){const a=nah(0,6.283),q=nah(.02,.12)*s,h=nah(.20,.46)*s,l=nah(.05,.30)*h,ca=Math.cos(a),sa=Math.sin(a),px=x+ca*q,pz=z+sa*q,b=.006;
   dreieck([px-b,y,pz,u,0,ca*.4,.3],[px+b,y,pz,u,0,ca*.4,.3],[px+ca*l,y+h,pz+sa*l,gruen,h,ca*.4,.3]);
   const m=5+r()*3|0;for(let j=0;j<m;j++){const t=.36+.64*(j+r()*.6)/m,g=nah(.016,.030)*Math.sqrt(s)*(1.25-.5*t),w=nah(0,6.283),bx=px+ca*l*t+Math.cos(w)*g*.9,by=y+h*t,bz=pz+sa*l*t+Math.sin(w)*g*.9,f=misch(u,o,nah(.45,1.2)),f2=misch(u,o,nah(.25,.6));
    dreieck([bx-g,by,bz,f,h*t,ca*.4,.5],[bx+g*.2,by-g*.9,bz+g*.3,f2,h*t,ca*.4,.5],[bx+g*.75,by+g*.95,bz-g*.2,f,h*t,ca*.4,.5]);dreieck([bx-g*.2,by+g*.9,bz,f,h*t,0,.6],[bx-g*.6,by-g*.6,bz+g*.4,f2,h*t,0,.6],[bx+g,by-g*.1,bz+g*.3,f,h*t,0,.6]);}}}
 function staude(x,y,z,s,[u,o]){const n=2+r()*3|0;for(let i=0;i<n;i++){const a=nah(0,6.283),h=nah(.45,.95)*s,l=nah(.05,.26)*h,ca=Math.cos(a),sa=Math.sin(a),px=x+ca*.07*s*i,pz=z+sa*.07*s*i,ex=px+ca*l,ez=pz+sa*l,b=.008,m=misch(u,o,.6);
   dreieck([px-b,y,pz,u,0,0,.3],[px+b,y,pz,u,0,0,.3],[ex,y+h,ez,m,h,0,.3]);const w=8,R=nah(.05,.10)*s;for(let j=0;j<w;j++){const v=j/w*6.283+r()*.4,q=R*nah(.6,1.1),c=Math.cos(v),d=Math.sin(v),e=.011;dreieck([ex,y+h-.02,ez,m,h,0,.3],[ex+c*q-d*e,y+h+.045*s,ez+d*q*.8+c*e,misch(u,o,nah(.7,1.2)),h,0,.4],[ex+c*q+d*e,y+h+.055*s,ez+d*q*.8-c*e,misch(u,o,nah(.7,1.2)),h,0,.4]);}}
  }
 const gruppe=new T.Group();gruppe.name='Wildwuchs';scene.add(gruppe);const fertig={},anzahl={};
 // Abstand zum Pflaster: negativ heißt auf dem Weg
 function wegNah(x,z){let d=9;for(const m of wege){const g=m.geometry.parameters;if(!g?.width||!g.depth)continue;const c=Math.cos(m.rotation.y),s=Math.sin(m.rotation.y),dx=x-m.position.x,dz=z-m.position.z;if(Math.abs(dx)+Math.abs(dz)>30)continue;d=Math.min(d,Math.max(Math.abs(c*dx-s*dz)-g.width/2,Math.abs(s*dx+c*dz)-g.depth/2));}return d;}
 const fleck=(x,z)=>.5+.27*Math.sin(x*.77+1.9*Math.sin(z*.53+x*.21))+.23*Math.sin(z*1.1-x*.37+1.3*Math.sin(x*.41));
 // ost: Gebiet 2. Wird im Ladebildschirm gerufen, wenn alle Hindernisse stehen.
 function bauen(ost){
  const k=ost?'ost':'west';if(fertig[k])return;fertig[k]=true;same=ost?90817:4711;
  const plaetze=[],dazu=(x,z,s,farnig)=>{if(ost!==(x>=14)||versperrt(x,z)||!ost&&wegNah(x,z)<-.05)return false;const t=TON[ort82(x,z)],w=r(),a=t.anteil;let art=w<a[0]?'gras':w<a[0]+a[1]?'farn':w<a[0]+a[1]+a[2]?'heide':w<a[0]+a[1]+a[2]+a[3]?'staude':'gras2';if(farnig&&r()<.7)art='farn';plaetze.push([x,z,s,art,t]);return true;};
  for(const [x,z,f,h] of alt)if(ost===(x>=14)&&(!ost||ort82(x,z)!=='grau'||r()<(x>70&&x<126?.12:.4)))dazu(x+nah(-.2,.2),z+nah(-.2,.2),nah(.75,1.15)*(f?1:.9),f);
  // Nester an Mauern, Gräbern und in Ecken, dazwischen einzelne Büschel
  const felder=ost?[[27,71,-41,-21,420],[27,71,21,41,160],[264,312,-41,-12,430],[264,312,12,40,200],[16,72,-20,16,120],[176,222,-22,20,60]]:[[-173,-9,-16.5,16.5,1080]];
  for(const [x0,x1,z0,z1,n] of felder){let i=0,v=0;while(i<n&&v++<n*26){const x=nah(x0,x1),z=nah(z0,z1);if(ost&&!begehbar(x,z))continue;const ecke=[[.75,0],[-.75,0],[0,.75],[0,-.75]].some(([a,b])=>versperrt(x+a,z+b)),q=fleck(x,z);if(r()>(ecke?.9:q>.66?.55:q>.45?.10:.015))continue;
    const m=ecke?1+r()*3|0:1+r()*4|0;for(let j=0;j<m;j++)if(dazu(x+nah(-.55,.55),z+nah(-.45,.45),nah(.65,1.25)*(ecke?1.08:.95),false))i++;}}
  const zellen=new Map();for(const p of plaetze){const c=Math.floor(p[0]/BREIT)+','+(ost?p[1]<-20?-1:p[1]>20?1:0:0);(zellen.get(c)||zellen.set(c,[]).get(c)).push(p);}
  for(const [c,l] of zellen){P=[];N=[];C=[];H=[];const mx=(parseInt(c)+.5)*BREIT,ende=[];l.sort(()=>r()-.5);for(const [x,z,s,art,t] of l){phase=r()*6.283;const y=boden(x,z)-.015;({gras,gras2:gras,farn,heide,staude})[art](x-mx,y,z,s,t[art]);ende.push(P.length/3);}
   const g=new T.BufferGeometry();for(const [n,a,q] of [['position',P,3],['normal',N,3],['color',C,3],['halm',H,2]])g.setAttribute(n,new T.Float32BufferAttribute(a,q));g.computeBoundingSphere();g.boundingSphere.radius+=.3;
   const m=new T.Mesh(g,stoff);m.position.x=mx;m.name='Wildwuchs';m.userData.ohneSchatten82=m.userData.keinSchatten=true;m.userData.voll=ende[ende.length-1];m.userData.halb=ende[ende.length>>1];m.receiveShadow=true;m.userData.ost=ost;m.userData.seite=+c.split(',')[1];gruppe.add(m);}
  P=N=C=H=null;anzahl[k]=plaetze.length;
 }
 function tick(dt,held,figuren){U.zeit.value=(U.zeit.value+dt)%3600;const w=wenig(),ost=held.x>=14;for(const m of gruppe.children){m.visible=m.userData.ost===ost&&Math.abs(m.position.x-held.x)<34&&(!m.userData.seite||m.userData.seite*held.z>3);m.geometry.drawRange.count=w?m.userData.halb:m.userData.voll;}
  let n=0;const F=U.figur.value;for(const g of figuren){if(n>=4)break;const p=g.position;if(!g.visible||Math.abs(p.x-held.x)>13)continue;F[n++].set(p.x,p.z,1,0);}for(;n<4;n++)F[n].set(0,0,0,0);}
 // Bereiche, die gerade nicht gebraucht werden, geben ihren Platz frei (Speicher)
 function leeren(ost){for(const m of [...gruppe.children])if(m.userData.ost===ost){m.geometry.dispose();}}
 return {bauen,tick,statt,leeren,gruppe,stoff,anzahl,wegNah};
}
