const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{let [dir,mode='suite']=process.argv.slice(2);
let br=await chromium.launch({executablePath:path.resolve('chromium'),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage','--ignore-gpu-blocklist']});
let root=path.resolve(dir);let html=fs.readFileSync(root+'/index.html','utf8');
if(mode!=='raw')html=html.replace(/(<script type="module">[\s\S]*?)(<\/script>)/,(_,a,b)=>a.replaceAll("renderer.render(scene,camera);","if(window.qaDraw)renderer.render(scene,camera);")+'\nwindow.qaEval=(expr)=>eval(expr);\n'+b);
if(!["raw","frames","visual","orig","world","bossconcept","real79"].includes(mode))html=html.replace("T=await import('./engine/three.module.js')","$&;T.WebGLRenderer.prototype.render=function(){}");
let serv=http.createServer((r,s)=>{let n=decodeURIComponent(new URL(r.url,'http://127.0.0.1').pathname);if(n==='/'||n==='/index.html'){s.setHeader('content-type','text/html');s.end(html);return;}if(n==='/favicon.ico'){s.writeHead(204);s.end();return}
if(n.startsWith("/pool/"))n=n.slice(1);let f=n.startsWith("pool/")?path.resolve(n):path.join(root,n);if(!f.startsWith(root)&&!f.startsWith(path.resolve("pool"))||!fs.existsSync(f)){console.log('MISSING',n);s.writeHead(404);s.end();return}
let typ=({'.js':'text/javascript','.wasm':'application/wasm','.jpg':'image/jpeg','.png':'image/png','.mp3':'audio/mpeg','.glb':'model/gltf-binary','.ttf':'font/ttf'})[path.extname(f)]||'application/octet-stream';s.setHeader('content-type',typ);s.setHeader('content-length',fs.statSync(f).size);fs.createReadStream(f).pipe(s);});
await new Promise(r=>serv.listen(0,'127.0.0.1',r));
try{let pg=await br.newPage({viewport:{width:896,height:414},hasTouch:true});pg.on('console',m=>{if(m.type()==='error'||m.type()==='warning')console.log(m.type(),m.text().slice(0,225))});pg.on('pageerror',e=>console.log('PAGE ERROR',e.stack?.slice(0,310)));
await pg.goto('http://127.0.0.1:'+serv.address().port+'/',{timeout:80000});if(mode!=='raw')await pg.waitForFunction(()=>window.qaEval!==undefined,null,{timeout:10000});
const run=expr=>pg.evaluate(e=>window.qaEval(e),expr);const wait=n=>pg.waitForTimeout(n);
console.log('menu loaded');await require('./'+mode+'.cjs')({pg,run,wait});
}finally{await br.close();serv.close()}
})().catch(e=>{console.error(e);process.exitCode=1});
