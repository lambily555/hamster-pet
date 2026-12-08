(() => {
 'use strict';
 window.HamsterMobile=true;
 if(parent!==window&&parent.petAPI){window.petAPI=parent.petAPI;return;}
 const listeners=new Map(),handlers=new Map();
 const emit=(name,value)=>(listeners.get(name)||[]).forEach(fn=>fn(value));
 const on=name=>fn=>{const list=listeners.get(name)||[];list.push(fn);listeners.set(name,list);};
 const ipcMain={handle:(name,fn)=>handlers.set(name,fn)};
 const identity=window.PetIdentity,net={fetch:(...args)=>fetch(...args)};
 const show=()=>{const frame=document.querySelector('#mobileCompanion');if(frame)frame.hidden=false;};
 const win={show,isDestroyed:()=>false,webContents:{isDestroyed:()=>false,send:emit}};
 /* SHARED_DESKTOP_SERVICES */
 let stored={};try{stored=JSON.parse(localStorage.getItem('hamster-mobile-settings')||'{}');}catch{}
 let settings={...defaultSettings,...stored};
 function saveSettings(next={}){
  const updated={...settings,...next};
  // Commit before notifying: a full device must not silently lose a save.
  localStorage.setItem('hamster-mobile-settings',JSON.stringify(updated));
  settings=updated;queueMicrotask(()=>emit('settings-updated',settings));return settings;
 }
 const invoke=name=>(...args)=>Promise.resolve().then(()=>handlers.get(name)(null,...args));
 const toggle=()=>{const frame=document.querySelector('#mobileCompanion');if(frame)frame.hidden=!frame.hidden;};
 const pick=(accept,multiple=false)=>new Promise(resolve=>{
  const input=document.createElement('input');input.type='file';input.accept=accept;input.multiple=multiple;
  input.onchange=()=>resolve([...input.files]);input.oncancel=()=>resolve([]);input.click();
 });
 const read=file=>new Promise((resolve,reject)=>{const r=new FileReader();r.onload=()=>resolve(r.result);r.onerror=reject;r.readAsDataURL(file);});
 window.petAPI={
  getSettings:invoke('settings-get'),saveSettings:invoke('settings-save'),
  onSettings:on('settings-updated'),feed:invoke('feed-pet'),onFed:on('fed'),
  getDiary:invoke('diary-get'),getDiaryList:invoke('diary-list'),getOverview:invoke('home-overview'),
  validateChatSettings:invoke('ai-settings-validate'),chat:invoke('ai-chat'),clearChat:invoke('ai-chat-clear'),renameAction:invoke('action-rename'),
  recordActivity:type=>recordActivity(type),reportStatus:status=>emit('pet-status',status),onStatus:on('pet-status'),
  hide:()=>{const f=document.querySelector('#mobileCompanion');if(f)f.hidden=true;},togglePet:toggle,hideControl:()=>history.back(),
  petCommand:command=>{if(command==='toggle')return toggle();show();emit('pet-command',command);},onPetCommand:on('pet-command'),
  onKeyboard:on('keyboard-activity'),onIdle:on('idle-seconds'),onScale:on('scale-applied'),setScale:scale=>emit('scale-applied',scale),
  // OS-wide window operations have no equivalent inside the mobile app.
  dragStart:()=>{},dragMove:async()=>({}),dragEnd:()=>{},wanderStart:()=>{},wanderStop:()=>{},onWanderDirection:on('wander-direction'),setMousePassthrough:()=>{},
  saveShortcuts:async()=>({settings,results:{}}),resetShortcuts:async()=>({settings,results:{}}),
  importAction:async name=>{const [file]=await pick('image/png,image/webp,image/gif');if(!file)return {cancelled:true,settings};if(file.size>1024*1024)return {error:'Image must be smaller than 1 MB',settings};const item={id:`custom-${Date.now()}`,name:String(name||file.name).slice(0,24),src:await read(file)};try{saveSettings({customActions:[...(settings.customActions||[]),item]});return {settings,item};}catch{return {error:'Not enough local storage',settings};}},
  deleteAction:async id=>saveSettings({customActions:(settings.customActions||[]).filter(x=>x.id!==id)}),
  chooseFeedbackFiles:async()=>(await pick('image/*,video/*',true)).slice(0,5).map(f=>({name:f.name})),
  submitFeedback:async payload=>{if(!payload?.description)return {ok:false,error:'Please describe the issue'};window.open(`https://github.com/lambily555/hamster-pet/issues/new?body=${encodeURIComponent(payload.description)}`,'_blank');return {ok:true};},
  openFeedbackIssues:async()=>{window.open('https://github.com/lambily555/hamster-pet/issues','_blank');return {ok:true};}
 };
})();
