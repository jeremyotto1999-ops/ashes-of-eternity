const fs=require('fs'),acorn=require('internal/deps/acorn/acorn/dist/acorn');
function collect(f){
 let src=fs.readFileSync(f,'utf8'), ast=acorn.parse(src,{ecmaVersion:'latest',sourceType:'module'}), m={};
 for(let node of ast.body){if(node.type==='FunctionDeclaration')m[node.id.name]=src.slice(node.start,node.end);else if(node.type==='VariableDeclaration')for(let d of node.declarations)if(d.id.type==='Identifier')m[d.id.name]=src.slice(d.start,d.end);}
 return m;
}
const a=collect('work750/build.mjs'),b=collect('w/build.mjs');
let names=Object.keys(a), changed=names.filter(n=>b[n]!==undefined&&a[n]!==b[n]), unchanged=names.filter(n=>a[n]===b[n]), removed=names.filter(n=>b[n]===undefined), added=Object.keys(b).filter(n=>a[n]===undefined);
console.log(JSON.stringify({parser:'acorn module AST',unchangedCount:unchanged.length,changedCount:changed.length,unchanged,changed,removed,added},null,2));
