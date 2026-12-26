const fs=require('node:fs');
const fsp=require('node:fs/promises');
const os=require('node:os');
const path=require('node:path');
const {spawn}=require('node:child_process');
const {createHash}=require('node:crypto');
const {Readable,Transform}=require('node:stream');
const {pipeline}=require('node:stream/promises');

const repository='https://github.com/lambily555/hamster-pet';
const versionPattern=/^v?(\d+)\.(\d+)\.(\d+)$/;
const limit=400*1024*1024;

function newer(tag,current){
  const next=versionPattern.exec(tag),installed=versionPattern.exec(current);
  if(!next||!installed)return false;
  for(let i=1;i<=3;i++)if(+next[i]!==+installed[i])return +next[i]>+installed[i];
  return false;
}

// Wait for Electron and the portable launcher to release their files before replacing them.
const applyUpdate=`
$ErrorActionPreference='Stop'
$target=$env:SHUSHU_UPDATE_TARGET
$source=$env:SHUSHU_UPDATE_SOURCE
$backup=$source+'.previous'
try {
 Wait-Process -Id ([int]$env:SHUSHU_UPDATE_PID) -Timeout 90 -ErrorAction SilentlyContinue
 if(Get-Process -Id ([int]$env:SHUSHU_UPDATE_PID) -ErrorAction SilentlyContinue){throw 'App still running'}
 if((Get-FileHash -LiteralPath $source -Algorithm SHA256).Hash -ne $env:SHUSHU_UPDATE_HASH){throw 'Hash mismatch'}
 if($env:SHUSHU_UPDATE_PORTABLE -eq '1'){
  for($i=0;$i -lt 30;$i++){
   try { [IO.File]::Replace($source,$target,$backup); break }
   catch { if($i -eq 29){throw}; Start-Sleep -Seconds 1 }
  }
 }else{
  $destination=[IO.Path]::GetDirectoryName($target)
  $installer=Start-Process -FilePath $source -ArgumentList ('/S /D='+$destination) -PassThru -Wait -WindowStyle Hidden
  if($installer.ExitCode -ne 0){throw ('Installer exit code '+$installer.ExitCode)}
 }
 if($env:SHUSHU_UPDATE_PORTABLE -eq '1'){
  if((Get-FileHash -LiteralPath $target -Algorithm SHA256).Hash -ne $env:SHUSHU_UPDATE_HASH){throw 'Portable replacement mismatch'}
 }else{
  $manifest=Join-Path $destination 'resources/app/package.json'
  $actual=(Get-Content -LiteralPath $manifest -Raw -Encoding UTF8 | ConvertFrom-Json).version
  if($actual -ne $env:SHUSHU_UPDATE_VERSION){throw ("Installed version $actual, expected "+$env:SHUSHU_UPDATE_VERSION)}
 }
 Add-Content -LiteralPath $env:SHUSHU_UPDATE_LOG -Encoding UTF8 -Value ("{0} verified {1}" -f (Get-Date),$env:SHUSHU_UPDATE_VERSION) -ErrorAction SilentlyContinue
 $process=Start-Process -FilePath $target -PassThru
 if($env:SHUSHU_UPDATE_PORTABLE -eq '1'){
  Start-Sleep -Seconds 3
  if($process.HasExited -and $process.ExitCode -ne 0){throw 'New portable failed to start'}
  Remove-Item -LiteralPath $backup -ErrorAction SilentlyContinue
 }
}catch{
 if(Test-Path -LiteralPath $backup){[IO.File]::Replace($backup,$target,$null)}
 Add-Content -LiteralPath $env:SHUSHU_UPDATE_LOG -Value ("{0} {1}" -f (Get-Date), $_)
 if(!(Get-Process -Id ([int]$env:SHUSHU_UPDATE_PID) -ErrorAction SilentlyContinue)){
  Start-Process -FilePath $target
 }
}finally{
 Remove-Item -LiteralPath $source -ErrorAction SilentlyContinue
}
`;

function startAutomaticUpdates({app,net,powerMonitor,canRestart}){
  if(process.platform!=='win32'||!app.isPackaged)return;
  const portable=process.env.PORTABLE_EXECUTABLE_FILE;
  const target=portable||app.getPath('exe');
  if(!path.isAbsolute(target)||path.extname(target).toLowerCase()!=='.exe')return;
  if(!portable&&!fs.readdirSync(path.dirname(target)).some(name=>/^uninstall.*\.exe$/i.test(name)))return;
  let pending,restart,working=false,closing=false;
  const log=path.join(app.getPath('userData'),'auto-update.log');
  const attemptFile=path.join(app.getPath('userData'),'auto-update-attempt.json');
  async function lookup(){
    try{
      const response=await net.fetch('https://api.github.com/repos/lambily555/hamster-pet/releases/latest',{signal:AbortSignal.timeout(20000)});
      if(!response.ok)throw Error('Release lookup: '+response.status);
      return await response.json();
    }catch{
      const response=await net.fetch(repository+'/releases/latest',{signal:AbortSignal.timeout(20000)});
      const tag=/^https:\/\/github\.com\/lambily555\/hamster-pet\/releases\/tag\/(v\d+\.\d+\.\d+)$/.exec(response.url)?.[1];
      if(!response.ok||!tag)throw Error('Release fallback: '+response.status);
      await response.body?.cancel();
      return {tag_name:tag,fromReleasePage:true};
    }
  }
  async function check(){
    if(working||pending||closing||handingOff)return;
    working=true;
    let file;
    try{
      const release=await lookup();
      await fsp.appendFile(log,new Date().toISOString()+' current='+app.getVersion()+' latest='+release.tag_name+'\n').catch(()=>{});
      if(release.draft||release.prerelease||!newer(release.tag_name,app.getVersion()))return;
      const version=release.tag_name.replace(/^v/,'');
      const previous=await fsp.readFile(attemptFile,'utf8').then(JSON.parse).catch(()=>null);
      if(!restart&&previous?.version===version&&Date.now()-previous.at<10*60*1000)return;
      const name='hamster-pet-'+(portable?'portable':'setup')+'-'+version+'.exe';
      const url=repository+'/releases/download/v'+version+'/'+name;
      const asset=release.assets?.find(item=>item.name===name&&item.browser_download_url===url&&item.state==='uploaded');
      let digest=/^sha256:([a-f0-9]{64})$/i.exec(asset?.digest||'')?.[1];
      let expectedSize=asset?.size;
      if(release.fromReleasePage){
        const checksum=await net.fetch(repository+'/releases/download/v'+version+'/SHA256SUMS.txt',{signal:AbortSignal.timeout(20000)});
        if(!checksum.ok)throw Error('Release checksums: '+checksum.status);
        const entries=(await checksum.text()).replace(/^\uFEFF/,'').trim().split(/\r?\n/);
        digest=entries.map(line=>/^([a-f0-9]{64})\s+(.+)$/i.exec(line)).find(entry=>entry?.[2]===name)?.[1];
      }
      if(!digest||(!release.fromReleasePage&&(!Number.isSafeInteger(expectedSize)||expectedSize<1000000||expectedSize>limit)))throw Error('Missing verified release artifact');
      const directory=portable?path.dirname(target):os.tmpdir();
      file=path.join(directory,'.hamster-update-'+require('node:crypto').randomUUID()+'.exe');
      const binary=await net.fetch(url,{signal:AbortSignal.timeout(20*60*1000)});
      if(!binary.ok||!binary.body)throw Error('Download: '+binary.status);
      const hash=createHash('sha256');let bytes=0;
      await pipeline(Readable.fromWeb(binary.body),new Transform({
        transform(chunk,encoding,callback){
          bytes+=chunk.length;
          if(bytes>(expectedSize??limit))return callback(Error('Update exceeds declared size'));
          hash.update(chunk);callback(null,chunk);
        }
      }),fs.createWriteStream(file,{flags:'wx'}));
      if(bytes<1000000||(expectedSize!==undefined&&bytes!==expectedSize)||hash.digest('hex')!==digest.toLowerCase())throw Error('Update hash or length mismatch');
      pending={file,digest,version};file=null;
    }catch(error){
      await fsp.appendFile(log,new Date().toISOString()+' '+error.message+'\n').catch(()=>{});
    }finally{
      if(file)await fsp.unlink(file).catch(()=>{});
      working=false;
      if(restart&&!closing&&!handingOff){
        const fallback=restart;
        restart=null;
        if(!applyPending(fallback))fallback();
      }
    }
  }
  const kickoff=setTimeout(check,30000);kickoff.unref();
  const schedule=setInterval(check,6*60*60*1000);schedule.unref();
  let handingOff=false;
  function applyPending(onError){
    if(!pending||handingOff)return false;
    const update=pending;
    try{fs.writeFileSync(attemptFile,JSON.stringify({version:update.version,at:Date.now()}));}
    catch{return false;}
    pending=null;handingOff=true;
    const command=Buffer.from(applyUpdate,'utf16le').toString('base64');
    const helper=spawn(path.join(process.env.SystemRoot||'C:\\Windows','System32','WindowsPowerShell','v1.0','powershell.exe'),
      ['-NoProfile','-NonInteractive','-EncodedCommand',command],{
        cwd:os.tmpdir(),detached:true,stdio:'ignore',windowsHide:true,
        env:{...process.env,SHUSHU_UPDATE_VERSION:update.version,SHUSHU_UPDATE_TARGET:target,SHUSHU_UPDATE_SOURCE:update.file,
          SHUSHU_UPDATE_PID:String(process.pid),SHUSHU_UPDATE_HASH:update.digest,
          SHUSHU_UPDATE_PORTABLE:portable?'1':'0',SHUSHU_UPDATE_LOG:log}
      });
    helper.once('error',()=>{handingOff=false;pending=update;if(onError){pending=null;fsp.unlink(update.file).catch(()=>{});fsp.unlink(attemptFile).catch(()=>{});onError()}});
    helper.once('spawn',()=>{helper.unref();app.quit()});
    return true;
  }
  const apply=setInterval(()=>{if(canRestart()&&powerMonitor.getSystemIdleTime()>=180)applyPending()},15000);apply.unref();
  app.on?.('before-quit',event=>{if(applyPending())event.preventDefault()});
  app.once('will-quit',()=>{closing=true;clearTimeout(kickoff);clearInterval(schedule);clearInterval(apply);if(pending)fs.rmSync(pending.file,{force:true});});
  return onError=>{
    if(handingOff||restart)return true;
    if(pending)return applyPending(onError);
    restart=onError;
    check();
    return true;
  };
}
module.exports={startAutomaticUpdates};
