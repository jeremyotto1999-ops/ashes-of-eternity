// Eigene Bewegungen der sechs neuen Gegner aus Kapitel II.
// Jede Bewegung besteht aus Haltungen (Becken, Rücken, Kopf, Hände, Füße). Arme und Beine werden dazu
// ausgerechnet, Stoff, Glocke und Ketten schwingen nach. Beim Laden entstehen daraus übliche AnimationClips.
//
// Haltung: b Becken (m), bd Beckendrehung, r Rücken, h Kopf (Grad), hl/hr Hand links/rechts,
// wl/wr 0 = Hand folgt der Brust, 1 = fest im Raum, ol/or Fingerrichtung, nl/nr Handfläche, vl/vr wie stark beides gilt,
// el/er Ellenbogen, fl/fr Fußgelenk, fdl/fdr Fußdrehung, kl/kr Knie, tl/tr Zehen, gl/gr Finger krumm, sl/sr Schulter.

const G=Math.PI/180,BILDER=24;
export function rigLesen(T,wurzel){
 const B=new Map(),P=new Map(),E=new Map(),reihe=[];wurzel.traverse(o=>{if(!o.isBone)return;const e=o.parent?.isBone?o.parent.name:null,p=o.position.clone();if(e)p.add(P.get(e));P.set(o.name,p);E.set(o.name,e);B.set(o.name,o);reihe.push(o.name);});
 return {B,P,E,reihe,l:n=>P.get(n)};
}
// takt: gibt zwischendurch Zeit frei, damit das Rechnen im Spiel kein Bild aufhält
export async function bewegungen(T,rig,plan,takt=()=>{}){
 // Auch ohne eigenen Takt nach je 5 ms Luft holen. Sonst stand das Bild beim Anlegen eines Siegels bis zu 240 ms (V. 0.9.71)
 {const eigen=takt;let seit=performance.now();takt=()=>eigen()||(performance.now()-seit<5?undefined:new Promise(r=>{let da=false;const weiter=()=>{if(da)return;da=true;seit=performance.now();r();};requestAnimationFrame(()=>setTimeout(weiter,0));setTimeout(weiter,40);}));}
 const V=T.Vector3,Q=T.Quaternion,{P,E,reihe}=rig,R=n=>P.get(n),v=a=>new V(a[0],a[1],a[2]),eu=new T.Euler();
 const dreh=(a,f=1,o='YXZ')=>new Q().setFromEuler(eu.set(a[0]*G*f,a[1]*G*f,a[2]*G*f,o));
 const mb=new T.Matrix4(),basis=(d,p)=>{const x=d.clone().normalize(),y=p.clone().addScaledVector(x,-p.dot(x));if(y.lengthSq()<1e-8)y.set(x.y,-x.x,.01).addScaledVector(x,-(x.y*x.x-x.x*x.y+.01*x.z));y.normalize();return new Q().setFromRotationMatrix(mb.makeBasis(x,y,new V().crossVectors(x,y)));};
 const von=(d0,p0,d1,p1)=>basis(d1,p1).multiply(basis(d0,p0).invert());
 // Ruhemaße
 const S={};for(const s of ['l','r']){const m=s==='l'?1:-1,u=R('lowerarm_'+s).clone().sub(R('upperarm_'+s)),l=R('hand_'+s).clone().sub(R('lowerarm_'+s)),f=R('finger_'+s).clone().sub(R('hand_'+s)),o=R('calf_'+s).clone().sub(R('thigh_'+s)),w=R('foot_'+s).clone().sub(R('calf_'+s));
  const fd=f.clone().normalize(),n=plan.palm?new V(-m*plan.palm[0],plan.palm[1],plan.palm[2]):new V(0,-1,0);n.addScaledVector(fd,-n.dot(fd));if(n.lengthSq()<.02)n.set(-m,0,0).addScaledVector(fd,m*fd.x);n.normalize();
  S[s]={m,u,l,f,fd,n,achse:new V().crossVectors(fd,n).normalize(),o,w,pa:new V(0,0,-1),pk:new V(0,0,1)};}
 const hoehe=R('Head').y;
 const GRUND=()=>{const g={b:[0,0,0],bd:[0,0,0],r:[0,0,0],h:[0,0,0],hau:0};for(const s of ['l','r']){const m=S[s].m,h=R('hand_'+s),c=R('spine_03');g['h'+s]=[h.x-c.x,h.y-c.y,h.z-c.z];g['w'+s]=[0];g['o'+s]=[0,-1,.2];g['n'+s]=[-m,0,0];g['v'+s]=[0];g['e'+s]=[m*.55,-.2,-1];const f=R('foot_'+s);g['f'+s]=[f.x,f.y,f.z];g['fd'+s]=[0,0,0];g['k'+s]=[m*.12,0,1];g['t'+s]=[0];g['g'+s]=[14];g['s'+s]=[0,0];}delete g.hau;return Object.assign(g,plan.grund||{});};
 const grund=GRUND();
 function loese(z){ // Haltung -> Weltdrehungen und Orte
  const q=new Map(),p=new Map(),setze=(n,qq)=>{const e=E.get(n);q.set(n,qq);p.set(n,e?R(n).clone().sub(R(e)).applyQuaternion(q.get(e)).add(p.get(e)):R(n).clone().add(v(z.b)));};
  setze('pelvis',dreh(z.bd));const r=dreh(z.r,1/3);for(const n of ['spine_01','spine_02','spine_03'])setze(n,q.get(E.get(n)).clone().multiply(z['x_'+n]?dreh(z['x_'+n]).multiply(r):r));
  setze('neck_01',q.get('spine_03').clone().multiply(dreh(z.h,.42)));setze('Head',q.get('neck_01').clone().multiply(dreh(z.h,.58)));
  const qb=q.get('spine_03'),ob=p.get('spine_03'),gier=new Q().setFromAxisAngle(new V(0,1,0),z.bd[1]*G);
  for(const s of ['l','r']){const a=S[s];
   setze('clavicle_'+s,qb.clone().multiply(dreh([0,-a.m*z['s'+s][1],a.m*z['s'+s][0]])));setze('upperarm_'+s,q.get('clavicle_'+s).clone());
   const w=T.MathUtils.clamp(z['w'+s][0],0,1),ziel=v(z['h'+s]),zb=ziel.clone().applyQuaternion(qb).add(ob),zi=zb.lerp(v(z['h'+s+'w']||z['h'+s]),w),o=p.get('upperarm_'+s),d=zi.clone().sub(o),l1=a.u.length(),l2=a.l.length();
   let L=Math.min(d.length(),(l1+l2)*.9985);L=Math.max(L,Math.abs(l1-l2)+.01);d.normalize();const pol=v(z['e'+s]).applyQuaternion(qb),n=pol.clone().addScaledVector(d,-pol.dot(d)).normalize(),c=T.MathUtils.clamp((l1*l1+L*L-l2*l2)/(2*l1*L),-1,1),k=o.clone().addScaledVector(d,c*l1).addScaledVector(n,Math.sqrt(1-c*c)*l1),e=o.clone().addScaledVector(d,L);
   const d1=k.clone().sub(o),d2=e.clone().sub(k);setze('upperarm_'+s,von(a.u,a.pa,d1,n.clone().addScaledVector(d,-.3)));setze('lowerarm_'+s,von(a.l,a.pa,d2,n.clone().addScaledVector(d,-.3)));
   const frei=q.get('lowerarm_'+s).clone().multiply(dreh(z['d'+s]||[0,0,0])),fest=von(a.fd,a.n,v(z['o'+s]),v(z['n'+s])),rb=qb.clone().slerp(new Q(),w);setze('hand_'+s,frei.slerp(rb.multiply(fest),T.MathUtils.clamp(z['v'+s][0],0,1)));
   const fi=new Q().setFromAxisAngle(a.achse,z['g'+s][0]*G),sp=new Q().setFromAxisAngle(a.achse,z['g'+s][0]*1.15*G);setze('finger_'+s,q.get('hand_'+s).clone().multiply(fi));if(R('spitze_'+s))setze('spitze_'+s,q.get('finger_'+s).clone().multiply(sp));
   // Bein
   setze('thigh_'+s,q.get('pelvis').clone());const oh=p.get('thigh_'+s),fz=v(z['f'+s]),df=fz.clone().sub(oh),m1=a.o.length(),m2=a.w.length();let M=Math.min(df.length(),(m1+m2)*.9992);M=Math.max(M,Math.abs(m1-m2)+.01);df.normalize();const pk=v(z['k'+s]).applyQuaternion(gier),nk=pk.addScaledVector(df,-pk.dot(df)).normalize(),ck=T.MathUtils.clamp((m1*m1+M*M-m2*m2)/(2*m1*M),-1,1),kn=oh.clone().addScaledVector(df,ck*m1).addScaledVector(nk,Math.sqrt(1-ck*ck)*m1),fe=oh.clone().addScaledVector(df,M);
   setze('thigh_'+s,von(a.o,a.pk,kn.clone().sub(oh),nk));setze('calf_'+s,von(a.w,a.pk,fe.clone().sub(kn),nk));setze('foot_'+s,dreh(z['fd'+s]));setze('ball_'+s,q.get('foot_'+s).clone().multiply(dreh([z['t'+s][0],0,0])));
  }
  for(const n of reihe)if(!q.has(n))setze(n,q.get(E.get(n)).clone().multiply(z['x_'+n]?dreh(z['x_'+n]):new Q()));
  return {q,p,straff:z.straff?.[0]||0};
 }
 // Schlüsselhaltungen weich verbinden, ohne Überschwingen
 function verlauf(keys,dauer,rund){
  const spur=new Map();for(const [t,h] of keys)for(const k in h){if(!spur.has(k))spur.set(k,[]);spur.get(k).push([t,h[k]]);}
  for(const [k,l] of spur){l.sort((a,b)=>a[0]-b[0]);if(l[0][0]>0&&!rund)l.unshift([0,grund[k]||l[0][1]]);}
  return t0=>{const z={};for(const k in grund)z[k]=grund[k];
   for(const [k,l] of spur){const vs=plan.nachzug?.[k],t=vs&&!rund?Math.max(0,t0-vs*Math.min(1,Math.max(0,(dauer-t0)/.12))):t0;const n=l.length;if(n===1){z[k]=l[0][1];continue;}let i=0;const at=j=>rund?[l[(j%n+n)%n][0]+Math.floor(j/n)*dauer,l[(j%n+n)%n][1]]:l[Math.max(0,Math.min(n-1,j))];
    if(rund){i=-1;while(at(i+1)[0]<=t)i++;}else{while(i<n-1&&l[i+1][0]<=t)i++;}
    const a=at(i),b=at(i+1),h=b[0]-a[0];if(h<=1e-6){z[k]=a[1];continue;}const u=(t-a[0])/h,vo=at(i-1),na=at(i+2);
    z[k]=a[1].map((x,c)=>{const y=b[1][c],s=(y-x)/h,s0=a[0]-vo[0]>1e-6?(x-vo[1][c])/(a[0]-vo[0]):0,s1=na[0]-b[0]>1e-6?(na[1][c]-y)/(na[0]-b[0]):0,m=(p,q)=>p*q<=0?0:2*p*q/(p+q),m0=m(s0,s),m1=m(s,s1),u2=u*u,u3=u2*u;return (2*u3-3*u2+1)*x+(u3-2*u2+u)*h*m0+(-2*u3+3*u2)*y+(u3-u2)*h*m1;});}
   return z;};
 }
 const anhang=plan.anhang||[];
 async function schwingen(folge,rund){ // folge: Array gelöster Haltungen; ergänzt nachschwingende Gelenke
  if(!anhang.length)return;const dt=1/BILDER,zust=anhang.map(a=>({t:null,w:new V()}));const qd=new Q(),ziel=new V(),d0=new V(),acht=new V();
  const schritt=f=>anhang.forEach((a,i)=>{const z=zust[i],e=E.get(a.n),qe=f.q.get(e);if(!f.basis)f.basis=new Map();if(!f.basis.has(a.n))f.basis.set(a.n,f.q.get(a.n));f.p.set(a.n,R(a.n).clone().sub(R(e)).applyQuaternion(qe).add(f.p.get(e)));const o=f.p.get(a.n),L=a.l||.35;d0.set(...(a.d||[0,-1,0])).normalize();ziel.copy(d0).applyQuaternion(qe);const steif=a.waffe?Math.max(a.steif??.25,Math.min(1,f.straff)):a.steif??.25,last=a.last??1;
   // Ruherichtung: Mischung aus Mitbewegung und Schwerkraft
   ziel.multiplyScalar(steif).add(acht.set(0,-(1-steif)*last,0)).normalize();if(a.bein){let m=-9;for(const s of ['l','r']){const w=f.p.get('calf_'+s).clone().sub(f.p.get('thigh_'+s)).normalize().applyQuaternion(f.q.get('pelvis').clone().invert());m=Math.max(m,a.bein*Math.atan2(w.z,-w.y));}const w=ziel.clone().applyQuaternion(f.q.get('pelvis').clone().invert());let g=a.bein*Math.atan2(w.z,-w.y);const mind=m*(a.anteil||.72);if(g<mind){ziel.set(w.x*.3,-Math.cos(mind),a.bein*Math.sin(mind)).normalize().applyQuaternion(f.q.get('pelvis'));}}
   if(!z.t){z.t=o.clone().addScaledVector(ziel,L);z.w.set(0,0,0);}
   for(let k=0;k<4;k++){const h=dt/4,x=z.t.clone().sub(o).normalize();acht.copy(ziel).sub(x).multiplyScalar((a.kraft||60)*(a.waffe?1+9*f.straff:1)*L);z.w.addScaledVector(acht,h).multiplyScalar(Math.exp(-(a.brems||5)*(a.waffe?1+2.2*f.straff:1)*h));z.t.addScaledVector(z.w,h);const r=z.t.clone().sub(o),l=r.length();r.multiplyScalar(1/l);z.w.addScaledVector(r,-z.w.dot(r));z.t.copy(o).addScaledVector(r,L);}
   if(a.lang){const m=(.04-o.y)/a.lang,x=z.t.clone().sub(o).normalize();if(o.y>-.05&&x.y<m){const w=Math.sqrt(Math.max(0,1-Math.min(.99,Math.abs(m))**2)),h=Math.hypot(x.x,x.z);if(h>.02){x.x*=w/h;x.z*=w/h;}else{x.x=0;x.z=-w;}x.y=Math.max(-.99,m);z.t.copy(o).addScaledVector(x.normalize(),L);if(z.w.y<0)z.w.y=0;}} // liegt am Boden auf
   const x=z.t.clone().sub(o).normalize(),r=d0.clone().applyQuaternion(qe);qd.setFromUnitVectors(r,x);f.q.set(a.n,qd.clone().multiply(qe));
   for(const n of reihe)if(E.get(n)===a.n&&!anhang.some(b=>b.n===n)){f.q.set(n,f.q.get(a.n).clone());f.p.set(n,R(n).clone().sub(R(a.n)).applyQuaternion(f.q.get(a.n)).add(f.p.get(a.n)));}
  });
  for(let i=0;i<16;i++)schritt(folge[0]);for(let r=rund?0:2;r<3;r++)for(const f of folge){schritt(f);await takt();}
 }
 const clips=[];
 for(const [name,c] of Object.entries(plan.clips)){
  const n=Math.max(2,Math.round(c.d*(c.fein||BILDER))+1),bahn=c.keys?verlauf(c.keys,c.d,c.rund):null,folge=[],zeiten=new Float32Array(n);
  for(let i=0;i<n;i++){const t=zeiten[i]=c.d*i/(n-1);let z=bahn?bahn(c.rund&&i===n-1?0:t):{...grund};if(c.plus)z=c.plus(c.rund&&i===n-1?0:t,{...z},c.d)||z;folge.push(loese(z));await takt();}
  await schwingen(folge,c.rund);
  if(c.rund){const a=folge[0],e=folge[n-1];for(const x of anhang)e.q.set(x.n,a.q.get(x.n).clone());}
  const spuren=[],inv=new Q();for(const b of reihe){const w=new Float32Array(n*4),e=E.get(b);let vor=null;for(let i=0;i<n;i++){const q=folge[i].q.get(b).clone();if(e)q.premultiply(inv.copy(folge[i].q.get(e)).invert());q.normalize();if(vor&&vor.dot(q)<0)q.set(-q.x,-q.y,-q.z,-q.w);vor=q;q.toArray(w,i*4);}spuren.push(new T.QuaternionKeyframeTrack(b+'.quaternion',zeiten,w));await takt();}
  const w=new Float32Array(n*3);folge.forEach((f,i)=>f.p.get('pelvis').toArray(w,i*3));spuren.push(new T.VectorKeyframeTrack('pelvis.position',zeiten,w));
  const k=new T.AnimationClip(name,c.d,spuren);k.userData={rund:!!c.rund,...(c.daten||{})};clips.push(k);
 }
 return clips;
}
