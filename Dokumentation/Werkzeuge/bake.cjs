const {chromium}=require('playwright'),fs=require('fs'),path=require('path'),http=require('http');
(async()=>{let br=await chromium.launch({executablePath:path.resolve('chromium'),args:['--no-sandbox','--use-gl=angle','--use-angle=swiftshader','--enable-unsafe-swiftshader','--disable-dev-shm-usage']});
const pg=await br.newPage();pg.on('console',m=>{if(m.type()!=='warning')console.log(m.text().slice(0,800))});pg.on('pageerror',console.log);
await pg.route('http://render.test/**',r=>{let f=decodeURI(new URL(r.request().url()).pathname).slice(1);return !f?r.fulfill({body:'<body style="margin:0"><script type=importmap>{"imports":{"three":"/source/engine/three.module.js"}}</script></body>',contentType:'text/html'}):r.fulfill({path:f,contentType:f.endsWith('.js')?'application/javascript':'application/octet-stream'})});await pg.goto('http://render.test/');
await pg.exposeFunction('save',(name,url)=>fs.writeFileSync(name+'.png',Buffer.from(url.split(',')[1],'base64')))
await pg.exposeFunction('writeData',(n,d)=>fs.writeFileSync('rc/assets/790/'+n+'.json',JSON.stringify(d)))
try{await pg.evaluate(async()=>{window.T=await import('/source/engine/three.module.js');window.loader=new(await import('/source/engine/loaders/GLTFLoader.js')).GLTFLoader();window.clone=(await import('/source/engine/utils/SkeletonUtils.js')).clone;});
for(let f of process.argv.slice(2))await pg.evaluate(async code=>await eval('(async()=>{'+code+'})()'),fs.readFileSync(f+'.js','utf8'))}finally{await br.close()}
})()
