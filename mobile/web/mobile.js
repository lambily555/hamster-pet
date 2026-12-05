(() => {
 const ui=document.createElement('div');ui.id='mobileControls';
 ui.innerHTML='<div class="mobile-movement"><button data-key="KeyW" aria-label="Forward">↑</button><button data-key="KeyA" aria-label="Left">←</button><button data-key="KeyS" aria-label="Back">↓</button><button data-key="KeyD" aria-label="Right">→</button></div><div class="mobile-actions"><button data-key="Space" aria-label="Jump">↟</button><button data-key="KeyE" aria-label="Interact">E</button></div><div class="mobile-zoom"><button data-zoom="-2" aria-label="Zoom in">＋</button><button data-zoom="2" aria-label="Zoom out">−</button></div>';
 document.body.append(ui);
 const held=new Map();
 const key=(code,type)=>document.dispatchEvent(new KeyboardEvent(type,{code,bubbles:true}));
 const release=id=>{const code=held.get(id);if(code){key(code,'keyup');held.delete(id);}};
 ui.addEventListener('pointerdown',e=>{const b=e.target.closest('[data-key]');if(!b)return;e.preventDefault();b.setPointerCapture(e.pointerId);held.set(e.pointerId,b.dataset.key);key(b.dataset.key,'keydown');});
 for(const event of ['pointerup','pointercancel','lostpointercapture'])ui.addEventListener(event,e=>release(e.pointerId));
 const clear=()=>{for(const id of held.keys())release(id);};
 window.addEventListener('blur',clear);document.addEventListener('visibilitychange',clear);
 ui.querySelectorAll('[data-zoom]').forEach(b=>b.onclick=()=>window.TownApp?.mobileCamera?.(0,0,Number(b.dataset.zoom)));
 const canvas=document.querySelector('#townScene canvas'),touches=new Map();let pinch=0;
 canvas.addEventListener('pointerdown',e=>{if(e.pointerType!=='touch')return;touches.set(e.pointerId,{x:e.clientX,y:e.clientY});if(document.body.dataset.townView==='first-person'||touches.size>1){e.stopImmediatePropagation();canvas.setPointerCapture(e.pointerId);pinch=0;}},true);
 canvas.addEventListener('pointermove',e=>{
  const old=touches.get(e.pointerId);if(!old)return;
  touches.set(e.pointerId,{x:e.clientX,y:e.clientY});
  if(touches.size>1){e.stopImmediatePropagation();const [a,b]=[...touches.values()],d=Math.hypot(a.x-b.x,a.y-b.y);if(pinch)window.TownApp?.mobileCamera?.(0,0,(pinch-d)*.04);pinch=d;}
  else if(document.body.dataset.townView==='first-person'){e.stopImmediatePropagation();window.TownApp?.mobileCamera?.(e.clientX-old.x,e.clientY-old.y,0);}
 },true);
 for(const event of ['pointerup','pointercancel','lostpointercapture'])canvas.addEventListener(event,e=>{touches.delete(e.pointerId);pinch=0;},true);
 const frame=document.createElement('iframe');frame.id='mobileCompanion';frame.title='Hamster';frame.src='index.html';frame.hidden=true;document.body.append(frame);
 const close=document.createElement('button');close.id='mobileCompanionClose';close.textContent='×';close.setAttribute('aria-label','Close hamster');close.onclick=()=>frame.hidden=true;document.body.append(close);
 const notice=document.createElement('div');notice.id='mobileRotate';notice.textContent='请横屏使用 · Rotate to landscape · Gira la pantalla';document.body.append(notice);
})();
