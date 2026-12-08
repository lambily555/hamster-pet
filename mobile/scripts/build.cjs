// Build the mobile web app from the same desktop sources and curated assets.
const fs=require('node:fs'),path=require('node:path'),acorn=require('acorn');
const mobile=path.resolve(__dirname,'..'),root=path.resolve(mobile,'..');
const publicRoot=fs.existsSync(path.join(root,'GitHub开源版-鼠鼠桌面小宠'))?path.join(root,'GitHub开源版-鼠鼠桌面小宠'):root;
const out=path.join(mobile,'www');
fs.mkdirSync(out,{recursive:true});
fs.cpSync(path.join(root,'src'),path.join(out,'src'),{recursive:true,filter:p=>!['main.js','preload.js'].includes(path.basename(p))});
fs.cpSync(path.join(publicRoot,'assets'),path.join(out,'assets'),{recursive:true});
for(const name of ['bridge.js','mobile.js','mobile.css'])fs.copyFileSync(path.join(mobile,'web',name),path.join(out,'src',name));
// Select complete AST nodes: desktop lifecycle and filesystem code must never enter the WebView.
const source=fs.readFileSync(path.join(root,'src/main.js'),'utf8');
const ast=acorn.parse(source,{ecmaVersion:'latest',sourceType:'script'});
const functions=['localDate','recordActivity','diaryFor','localHamsterReply','chatCompletionUrl','chatCompletionText','chatApiMessage','chatApiError'];
const variables=['defaultShortcuts','defaultSettings','sessionStartedAt','chatHistoryRevision'];
const channels=['settings-get','settings-save','ai-chat-clear','ai-settings-validate','ai-chat','feed-pet','diary-get','diary-list','home-overview','action-rename'];
const selected=[];
for(const name of variables){const node=ast.body.find(n=>n.type==='VariableDeclaration'&&n.declarations.some(d=>d.id.name===name));if(!node)throw Error(`Missing shared variable ${name}`);selected.push(source.slice(node.start,node.end));}
for(const name of functions){const node=ast.body.find(n=>n.type==='FunctionDeclaration'&&n.id.name===name);if(!node)throw Error(`Missing shared function ${name}`);selected.push(source.slice(node.start,node.end));}
for(const channel of channels){const node=ast.body.find(n=>n.type==='ExpressionStatement'&&n.expression.type==='CallExpression'&&n.expression.callee.object?.name==='ipcMain'&&n.expression.callee.property?.name==='handle'&&n.expression.arguments[0]?.value===channel);if(!node)throw Error(`Missing shared handler ${channel}`);selected.push(source.slice(node.start,node.end));}
const bridge=fs.readFileSync(path.join(mobile,'web/bridge.js'),'utf8');
fs.writeFileSync(path.join(out,'src/bridge.js'),bridge.replace('/* SHARED_DESKTOP_SERVICES */',selected.join('\n')));
for(const name of ['dashboard','index']){
 const file=path.join(out,'src',`${name}.html`);
 let html=fs.readFileSync(file,'utf8').replace('width=device-width,initial-scale=1','width=device-width,initial-scale=1,viewport-fit=cover');
 html=html.replace('</head>','<link rel="stylesheet" href="mobile.css"></head>');
 html=html.replace('<body>','<body><script src="pet-identity.js"></script><script src="bridge.js"></script>');
 if(name==='dashboard')html=html.replace('</body>','<script src="mobile.js"></script></body>');
 fs.writeFileSync(file,html);
}
fs.writeFileSync(path.join(out,'index.html'),'<!doctype html><meta charset="utf-8"><meta http-equiv="refresh" content="0;url=src/dashboard.html"><a href="src/dashboard.html">Hamster Pet</a>');
const {version}=require(path.join(root,'package.json'));
const manifest=JSON.parse(fs.readFileSync(path.join(mobile,'package.json'),'utf8').replace(/^\uFEFF/,''));
manifest.version=version;fs.writeFileSync(path.join(mobile,'package.json'),JSON.stringify(manifest,null,2)+'\n');
fs.writeFileSync(path.join(out,'version.json'),JSON.stringify({version,platform:'mobile'}));
console.log(`Mobile web build ${version}: shared desktop services, curated assets`);
require('./version.cjs');
