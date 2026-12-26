// Roter Riss (Tor zum Roten Wald und zurück) und die Grablichter neben den Truhen im Wald.
// Beide sind je ein einziger Zeichenaufruf. Kein Licht kommt in die Szene, die Zahl der Lichter bleibt gleich.
const {sin,cos,PI}=Math;
const RAUSCH=`float H(vec2 p){p=fract(p*vec2(123.34,456.21));p+=dot(p,p+45.32);return fract(p.x*p.y);}
 float N(vec2 p){vec2 i=floor(p),f=fract(p);f=f*f*(3.-2.*f);return mix(mix(H(i),H(i+vec2(1,0)),f.x),mix(H(i+vec2(0,1)),H(i+vec2(1,1)),f.x),f.y);}
 float F(vec2 p){return N(p)*.52+N(p*2.07+3.1)*.29+N(p*4.3+7.7)*.19;}`;
// Vormultipliziert: a deckt ab, was darüber hinausgeht, leuchtet
const misch=T=>({transparent:true,depthWrite:false,side:T.DoubleSide,blending:T.CustomBlending,blendSrc:T.OneFactor,blendDst:T.OneMinusSrcAlphaFactor,blendEquation:T.AddEquation});
function sammler(T){const p=[],u=[],a=[],ix=[];return {
 // Fläche aus nx mal ny Feldern, f(u,v) liefert den Ort, art = Teil, Zufall
 flaeche(f,nx,ny,art,z=0){const o=p.length/3;for(let j=0;j<=ny;j++)for(let i=0;i<=nx;i++){p.push(...f(i/nx,j/ny));u.push(i/nx,j/ny);a.push(art,z);}for(let j=0;j<ny;j++)for(let i=0;i<nx;i++){const k=o+j*(nx+1)+i,m=k+nx+1;ix.push(k,k+1,m,k+1,m+1,m);}},
 fertig(){const g=new T.BufferGeometry();g.setAttribute('position',new T.Float32BufferAttribute(p,3));g.setAttribute('uv',new T.Float32BufferAttribute(u,2));g.setAttribute('art',new T.Float32BufferAttribute(a,2));g.setIndex(ix);return g;}};}

export function rissBauen(T){
 const werte={t:{value:0},k:{value:0}},s=sammler(T);
 s.flaeche((u,v)=>[(u-.5)*7.4,.035,(v-.5)*5.4+.35],1,1,1);                         // Schein und Nebel am Boden
 s.flaeche((u,v)=>[(u-.5)*5.2,v*5.6,-.75],1,1,2,.3);                             // Dunst dahinter
 s.flaeche((u,v)=>[(u-.5)*5.0,-.05+v*5.4,0],1,1,0);                               // der Riss
 s.flaeche((u,v)=>[(u-.5)*5.6,-.1+v*1.9,.55],1,1,3,.1);s.flaeche((u,v)=>[(u-.5)*4.6,-.1+v*1.3,1.05],1,1,3,.6); // Schwaden davor
 for(let i=0;i<44;i++)s.flaeche((u,v)=>[u*2-1,v*2-1,0],1,1,4,(i*.61803)%1);      // Glut und Blütenblätter
 const m=new T.ShaderMaterial({...misch(T),uniforms:werte,vertexShader:`attribute vec2 art;uniform float t;varying vec2 u,o;varying float w,z;
  void main(){u=uv;w=art.x;z=art.y;vec3 q=position;o=q.xy;
   if(w>3.5){float n=art.y,h=fract(n*7.31+t*(.07+.08*fract(n*13.7))),a=n*39.+t*(.5+.6*fract(n*5.3))+h*2.5,r=.55+1.25*fract(n*17.9)*(1.-.35*h);
    vec3 m=vec3(cos(a)*r*1.25,.05+h*4.8,sin(a)*r*.75+.2);z=smoothstep(0.,.12,h)*(1.-smoothstep(.55,1.,h));o=vec2(n,h);vec4 mv=modelViewMatrix*vec4(m,1.);float k=.018+.030*fract(n*23.1);mv.xy+=position.xy*vec2(k,k*(1.+1.2*fract(n*3.7)));gl_Position=projectionMatrix*mv;}
   else gl_Position=projectionMatrix*modelViewMatrix*vec4(q,1.);}`,
  fragmentShader:`uniform float t,k;varying vec2 u,o;varying float w,z;${RAUSCH}
  void main(){vec3 c=vec3(0.);float a=0.;
   if(w<.5){ // Der Riss: ein gewachsenes Oval, unten läuft es in den Bodennebel aus
    vec2 p=vec2(o.x/1.66,(o.y-1.95)/2.70);float r=length(p),dreh=1.9*(1.-r)+t*.10,s=sin(dreh),q=cos(dreh);vec2 d=mat2(q,-s,s,q)*p;
    float n=F(d*2.3+vec2(t*.05,-t*.09)),f=F(p*3.2+vec2(3.,-t*.22)),e=r+(f-.5)*.46+(F(p*8.+vec2(-t*.12,t*.10))-.5)*.10;
    float innen=smoothstep(.98,.80,e),rand=exp(-pow((e-.88)*(e>.88?5.:7.),2.)),fein=exp(-pow((e-.90+(n-.5)*.12)*21.,2.));
    vec3 tief=mix(vec3(.030,.003,.010),vec3(.33,.014,.026),smoothstep(.30,.74,n));
    float mitte=exp(-dot(p-vec2(0.,-.25),p-vec2(0.,-.25))*2.6);tief+=vec3(.46,.12,.115)*mitte*(.30+.75*n);
    // Dahinter stehen die Bäume des Waldes, je weiter weg, desto heller im Dunst
    for(int i=0;i<3;i++){float g=2.-float(i),x=o.x*(1.05+.42*g)+g*7.3+.10*sin(o.y*(1.4+g)+g*4.),id=floor(x),v=fract(x)-.5+.34*(H(vec2(id,g+9.))-.5)+.05*sin(o.y*2.6+id*3.);
     float b=(.045+.05*H(vec2(id,g)))*(1.+.9*exp(-max(0.,o.y-.35)*2.2)),st=smoothstep(b,b*.55,abs(v))*step(.30,H(vec2(id+3.,g)));tief=mix(tief,mix(vec3(.010,.002,.005),vec3(.17,.018,.026),g*.40),st*(.92-.16*g));}
    c=tief*innen;a=innen;c+=vec3(.62,.040,.036)*rand*(.10+1.25*f*f)+vec3(.95,.34,.22)*fein*smoothstep(.36,.72,n)*.80;a=max(a,rand*.62);
    float fuss=smoothstep(-.05,.62,o.y+(f-.5)*.42);c*=fuss;a*=fuss;}
   else if(w<1.5){vec2 p=(u-.5)*2.;float r=length(p),n=F(p*2.4+vec2(t*.07,-t*.05)),h=pow(max(0.,1.-r),1.7);c=vec3(.62,.045,.040)*h*(.35+.95*n)+vec3(.95,.24,.15)*pow(max(0.,1.-length(p*vec2(1.25,2.6)+vec2(0.,.30))),2.4)*.6;a=h*.35*n;}
   else if(w<2.5){vec2 p=(u-vec2(.5,.42))*vec2(2.,2.1);float n=F(p*1.7+vec2(z,-t*.10)),h=smoothstep(1.,.15,length(p)+(n-.5)*.5)*smoothstep(0.,.18,u.y);c=vec3(.26,.014,.022)*h*n*1.1;a=h*.42*n;}
   else if(w<3.5){float n=F(vec2(o.x*.8+z*9.+t*(.10+.08*z),o.y*1.3-t*.07)),h=smoothstep(0.,.30,u.x)*smoothstep(1.,.70,u.x)*smoothstep(0.,.10,u.y)*smoothstep(1.,.12,u.y);a=h*smoothstep(.34,.78,n)*.62;c=vec3(.30,.030,.040)*a;}
   else{vec2 p=u*2.-1.;float r=dot(p,p),h=exp(-r*3.5)*(1.-smoothstep(.7,1.,r))*z;c=mix(vec3(.85,.05,.04),vec3(1.,.50,.26),step(.55,o.x))*h*(.8+.4*sin(t*7.+o.x*50.));a=h*.2;}
   gl_FragColor=vec4(c,clamp(a,0.,1.))*k;}`});m.name='Roter Riss';
 return {stoff:m,geometrie:s.fertig(),werte};
}

// Drei Grablichter neben einer Truhe, mit warmem Schein auf dem Boden. Brennen, bis die Truhe offen ist
export function grablichter(T){
 const werte={t:{value:0}},s=sammler(T),K=[[-.92,.30,.20,.055],[-1.10,.52,.12,.065],[.98,.42,.15,.06]];
 s.flaeche((u,v)=>[(u-.5)*4.6,.045,(v-.5)*3.6+.15],1,1,0);
 for(const [x,z,h,r] of K){s.flaeche((u,v)=>{const w=u*2*PI;return [x+cos(w)*r*(1.08-.12*v),v*h,z+sin(w)*r*(1.08-.12*v)];},7,1,1,h);s.flaeche((u,v)=>{const w=u*2*PI;return [x+cos(w)*r*.96*v,h-.012*(1-v),z+sin(w)*r*.96*v];},7,1,2,h);}
 for(const [x,z,h] of K)s.flaeche((u,v)=>[x+(u-.5)*.001,h+(v-.5)*.001+.075,z],1,1,3,x*3.1);
 for(const [x,z,h] of K)s.flaeche((u,v)=>[x+(u-.5)*.001,h+(v-.5)*.001+.09,z],1,1,4,x*3.1);
 const m=new T.ShaderMaterial({...misch(T),uniforms:werte,vertexShader:`attribute vec2 art;varying vec2 u;varying float w,z;varying vec3 o;void main(){u=uv;w=art.x;z=art.y;o=position;vec4 mv=modelViewMatrix*vec4(position,1.);if(w>2.5)mv.xy+=(uv-.5)*(w>3.5?vec2(.95,.95):vec2(.085,.19));gl_Position=projectionMatrix*mv;}`,
  fragmentShader:`uniform float t;varying vec2 u;varying float w,z;varying vec3 o;
  void main(){vec3 c=vec3(0.);float a=0.,fl=.86+.09*sin(t*7.3+z*5.)+.05*sin(t*17.+z*9.);
   if(w<.5){float r=length((u-.5)*2.);c=vec3(.62,.25,.075)*pow(max(0.,1.-r),2.)*.72*(.92+.08*sin(t*5.1));}
   else if(w<1.5){a=1.;c=mix(vec3(.10,.055,.040),vec3(.78,.42,.19),pow(u.y,1.7))*(.75+.25*sin(u.x*6.28+1.));}
   else if(w<2.5){a=1.;c=mix(vec3(1.,.66,.30),vec3(.75,.40,.18),u.y);}
   else if(w<3.5){vec2 p=vec2((u.x-.5)*2.+.22*sin(t*5.+z*3.+u.y*3.)*u.y,u.y);float b=.62*pow(max(0.,sin(3.1416*pow(p.y,.62))),.9),f=smoothstep(b,b*.25,abs(p.x));c=mix(vec3(1.,.34,.05),vec3(1.,.86,.52),f*(1.-.6*p.y))*f*fl;a=f*.5;}
   else{float r=length((u-.5)*2.);c=vec3(1.,.42,.13)*pow(max(0.,1.-r),2.6)*.42*fl;}
   gl_FragColor=vec4(c,a);}`});m.name='Grablichter';
 return {stoff:m,geometrie:s.fertig(),werte};
}
