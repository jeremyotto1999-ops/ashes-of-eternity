const fs=require('fs'),vm=require('vm'),acorn=require('internal/deps/acorn/acorn/dist/acorn');
const a=fs.readFileSync('work750/build.mjs','utf8'),s=fs.readFileSync('w/build.mjs','utf8');
const ast=acorn.parse(s,{ecmaVersion:'latest',sourceType:'module'}),oldAst=acorn.parse(a,{ecmaVersion:'latest',sourceType:'module'});
function decl(src,tree,n){const p=tree.body.find(q=>q.type==='FunctionDeclaration'&&q.id.name===n);return p&&src.slice(p.start,p.end)}
let results=[];
function test(name,ok){results.push({name,pass:!!ok});if(!ok)process.exitCode=1}
const selected=['save','load','validSave60','fresh','syncQuest664','openLink710','boss','selectEncounter','rest','respawn'];
for(const n of selected){const old=decl(a,oldAst,n),cur=decl(s,ast,n);test(n+' – vorhanden',!!old&&!!cur);if(n!=='rest')test(n+' – Byte-identisch',old===cur);}
const ctx={Math,JSON,Number,fires:Array(8).fill(0),obstacles:[]};vm.createContext(ctx);
for(const n of ['validSave60','meleeGeometry5425','lineClear750','stick'])vm.runInContext(decl(s,ast,n),ctx);
vm.runInContext('function blocked(x,z){return obstacles.some(o=>Math.abs(x-o.x)<o.w/2&&Math.abs(z-o.z)<o.d/2)};let dx=0,dz=0;const knob={style:{},getBoundingClientRect:()=>({width:48})};const stickEl={getBoundingClientRect:()=>({width:120,height:120,left:0,top:0})};const $=id=>id==="stick"?stickEl:knob;',ctx);
const save={sel:0,stage:3,attrs:[0,0,0,0,0,0,0],bag:[],level:1,ash:0,checkpoint:true,checkpointIndex:1,sideCleared:[true],found700:['crypt','link-pilger']};ctx.raw=JSON.stringify(save);
test('synthetischer alter Speicherstand akzeptiert',vm.runInContext('!!validSave60(raw)',ctx));ctx.raw=JSON.stringify({...save,found700:[...save.found700,'terrace750','link-upper750'],sideCleared:[true,...Array(21).fill(false)]});
test('synthetischer erweiterter Speicherstand akzeptiert',vm.runInContext('!!validSave60(raw)',ctx));ctx.raw=JSON.stringify({...save,sel:6});test('ungültige Klassennummer verworfen',!vm.runInContext('validSave60(raw)',ctx));
test('Fronttreffer',vm.runInContext('meleeGeometry5425(0,2,2,.4,0,false)',ctx));test('Rücken kein Treffer',!vm.runInContext('meleeGeometry5425(0,-2,2,.4,0,false)',ctx));test('außer Reichweite kein Treffer',!vm.runInContext('meleeGeometry5425(0,4,2,.4,0,true)',ctx));test('freie Sichtlinie',vm.runInContext('lineClear750(0,0,0,4)',ctx));ctx.obstacles.push({x:0,z:2,w:1,d:1});test('Mauer sperrt Sichtlinie',!vm.runInContext('lineClear750(0,0,0,4)',ctx));
test('Joystick neutral',vm.runInContext('stick({clientX:60,clientY:60});dx===0&&dz===0',ctx));test('Joystick deadzone',vm.runInContext('stick({clientX:62,clientY:61});dx===0&&dz===0',ctx));test('Joystick maximal',vm.runInContext('stick({clientX:130,clientY:60});Math.abs(dx-1)<.00001&&dz===0',ctx));test('Joystick diagonal begrenzt',vm.runInContext('stick({clientX:130,clientY:130});Math.abs(Math.hypot(dx,dz)-1)<.00001',ctx));
console.log(JSON.stringify({type:'isolierte JS-Funktionsprüfung mit synthetischen Testdaten, kein Browser',results},null,2));
