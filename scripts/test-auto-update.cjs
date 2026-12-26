const assert=require('node:assert/strict'),fs=require('node:fs'),path=require('node:path'),vm=require('node:vm'),crypto=require('node:crypto');
const main=fs.readFileSync(path.join(__dirname,'../src/main.js'),'utf8');
assert.equal(main.match(/startAutomaticUpdates\s*\(/g)?.length,1,'normal startup must call updater once');
const dir=fs.mkdtempSync(path.join(require('node:os').tmpdir(),'shushu-check-'));
(async()=>{
 for(const mode of ["idle","quit","restart","early","during","offline","badHash","setup"]){
 const fallback=mode==="quit";
 fs.rmSync(path.join(dir,'auto-update-attempt.json'),{force:true});
 const timers=new Map(),module={exports:{}},body=Buffer.alloc(1000001),digest=crypto.createHash('sha256').update(body).digest('hex');
 let idle=179,hidden=false,spawned=false,quit=false,beforeQuit;
 const timer=(fn,ms)=>{timers.set(ms,fn);return {unref(){}}};
 const target=path.join(dir,'pet.exe');
 const setup=mode==='setup';
 if(setup)fs.writeFileSync(path.join(dir,'Uninstall pet.exe'),'');
 vm.runInNewContext(fs.readFileSync(path.join(__dirname,'../src/windows-auto-update.js'),'utf8'),{
 module,process:{platform:'win32',env:setup?{}:{PORTABLE_EXECUTABLE_FILE:target}},setInterval:timer,setTimeout:timer,AbortSignal,
 Buffer,require:id=>id!=='node:child_process'?require(id):{spawn:(_,args,opts)=>{
 assert.equal(opts.env.SHUSHU_UPDATE_TARGET,target);assert.equal(opts.env.SHUSHU_UPDATE_HASH,digest);
 assert.equal(opts.env.SHUSHU_UPDATE_VERSION,'9.0.0');
 assert.equal(opts.env.SHUSHU_UPDATE_PORTABLE,setup?'0':'1');
 spawned=true;return {once:(event,fn)=>{if(event==='spawn')fn()},unref(){}}
 }}});
 const name='hamster-pet-'+(setup?'setup':'portable')+'-9.0.0.exe',url='https://github.com/lambily555/hamster-pet/releases/download/v9.0.0/'+name;
 const restart=module.exports.startAutomaticUpdates({app:{isPackaged:true,getVersion:()=>'1.0.0',getPath:key=>key==='exe'?target:dir,once(){},on(event,fn){if(event==="before-quit")beforeQuit=fn},quit(){quit=true}},
 net:{fetch:async u=>mode==='offline'?Promise.reject(Error('offline')):u===url&&mode==='badHash'?new Response(Buffer.alloc(body.length,1)):u===url?new Response(body):fallback?(u.includes("api.github.com")?new Response(null,{status:403}):u.endsWith("/latest")?{ok:true,url:"https://github.com/lambily555/hamster-pet/releases/tag/v9.0.0"}:new Response(digest+"  "+name+"\n")):Response.json({tag_name:'v9.0.0',assets:[{name,state:'uploaded',browser_download_url:url,size:body.length,digest:'sha256:'+digest}]})},
 powerMonitor:{getSystemIdleTime:()=>idle},canRestart:()=>hidden});
 if(['early','during','offline','badHash'].includes(mode)){
   if(mode==='during')timers.get(30000)();
   let fallbackCount=0;
   await new Promise((resolve,reject)=>{
     const timeout=setTimeout(()=>reject(Error(mode+' restart timed out')),5000);
     const poll=setInterval(()=>{if(quit||fallbackCount){clearInterval(poll);clearTimeout(timeout);resolve()}},5);
     assert.equal(restart(()=>fallbackCount++),true);
   });
   assert.equal(spawned,mode==='early'||mode==='during');
   assert.equal(fallbackCount,spawned?0:1);
   continue;
 }
 assert(timers.has(21600000));await timers.get(30000)();const apply=timers.get(15000);
 apply();assert(!spawned);hidden=true;apply();assert(!spawned);if(mode==="restart"){assert.equal(restart(()=>assert.fail()),true)}else if(fallback){let prevented=false;beforeQuit({preventDefault(){prevented=true}});assert(prevented)}else{idle=180;apply()}assert(spawned&&quit);
 }
 console.log('Setup, portable, early and in-flight restart, offline and corrupt download fallback, 403 fallback, verified download, idle, quit and tray restart handoff passed (mocked)');
})().finally(()=>fs.rmSync(dir,{recursive:true,force:true}));
