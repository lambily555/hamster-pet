import * as T from 'three';

export function showWorld(places,choose){
  const layer=document.createElement('section');
  layer.id='worldMap';
  layer.dataset.i18nUser='';
  layer.innerHTML='<canvas></canvas><button class="world-back"></button>';
  document.body.append(layer);
  const canvas=layer.firstChild, renderer=new T.WebGLRenderer({canvas,antialias:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,200);
  scene.background=new T.Color(0xd3e6dc);
  const sun=new T.DirectionalLight(0xffefd1,2);
  sun.position.set(-25,45,18);
  scene.add(sun,new T.HemisphereLight(0xfffdeb,0xb0c6ae,2));
  const material=new T.MeshLambertMaterial(),box=new T.BoxGeometry(),pine=new T.ConeGeometry(.92,2.7,7);
  const island=new T.CylinderGeometry(1,1.035,1.2,64),roof=new T.ConeGeometry(2,1.2,4);
  const batches=new Map();
  function add(shape,x,y,z,color,w=1,h=1,d=1,rotation=0){
    if(!batches.has(shape))batches.set(shape,[]);
    const node=new T.Object3D();
    node.position.set(x,y,z);node.scale.set(w,h,d);node.rotation.y=rotation;node.updateMatrix();
    batches.get(shape).push([node.matrix,color]);
  }
  const regions=[['鼠鼠小镇',0,0,18,'town'],['知识森林',0,-34,13,'forest'],['奶农镇',-35,0,13],['未知区域',35,0,13]];
  for(const [name,x,z,r,id] of regions){
    add(island,x,-.6,z,id?(x===0&&z===0?0xa6c76c:0x83b673):0xc3d2b5,r,1,r);
    for(let i=0;i<56;i++){
      const a=i*2.4,k=r*(.72+.22*Math.sin(i*13)),s=.6+.55*Math.abs(Math.sin(i*4));
      const tx=x+k*Math.sin(a),tz=z+k*Math.cos(a);
      if(Math.abs(tx)<2||id==='town'&&(Math.abs(tz+1.3)<1.3||places.some(([,px,pz])=>Math.hypot(tx-px,tz-pz)<2.6)))continue;
      if(id==='forest'&&Math.abs(k-7)<2.8)continue;
      add(pine,tx,s*1.35,tz,!id?0xa4b999:[0x437958,0x628c4a,0x739e57][i%3],s,s,s);
    }
    const label=document.createElement(id?'button':'span');
    label.textContent=window.TownI18n.t(name);label.className='world-region';
    if(id){label.dataset.region=id;label.onclick=()=>go(id)}
    layer.append(label);
  }
  add(box,0,.03,-15,0xefd6a4,1.4,.09,54);
  add(box,0,.05,-1.3,0xefd6a4,31,.09,1.3);
  for(const [name,x,z,color] of places){
    if(name==='中心广场'){add(island,x,.15,z,0xead9b1,3,.25,2);continue}
    if(name==='小菜园'||name==='墓地'){
      for(let i=-1;i<=1;i++)add(box,x+i,.2,z,color,.78,.4,2.2);
      continue;
    }
    add(box,x,.82,z,color,2.6,1.64,2.2);
    add(roof,x,2.22,z,z<0?0x99654d:0x527778,1.12,1,1,Math.PI/4);
    add(box,x,.57,z+1.12,0x704f41,.65,1.14,.1);
    for(const side of [-1,1])add(box,x+side*.85,1,z+1.12,0xffefb3,.48,.58,.1);
  }
  for(let i=0;i<5;i++){
    const a=i*Math.PI*.4,x=7*Math.sin(a),z=-34+7*Math.cos(a);
    add(island,x,.12,z,0xf9daa5,2,.25,2);
    add(roof,x,1.5,z,0xb67943,1,1,1);
  }
  add(pine,0,4,-34,0x316c4d,4,3,4);
  for(const [shape,items] of batches){
    const mesh=new T.InstancedMesh(shape,material,items.length);
    items.forEach(([matrix,color],i)=>{mesh.setMatrixAt(i,matrix);mesh.setColorAt(i,new T.Color(color))});
    scene.add(mesh);
  }
  let yaw=-.48,pitch=.84,zoom=1,drag,frame;
  const center=new T.Vector3(0,0,-14),labels=layer.querySelectorAll('.world-region');
  function paint(){
    frame=0;
    const w=layer.clientWidth,h=layer.clientHeight,half=Math.max(33,54*h/w)/zoom;
    if(canvas.width!==w||canvas.height!==h)renderer.setSize(w,h,false);
    Object.assign(camera,{top:half,bottom:-half,left:-half*w/h,right:half*w/h});
    camera.updateProjectionMatrix();
    camera.position.setFromSphericalCoords(100,Math.PI/2-pitch,yaw).add(center);
    camera.lookAt(center);renderer.render(scene,camera);
    regions.forEach(([,x,z],i)=>{
      const p=new T.Vector3(x,3,z).project(camera);
      labels[i].style.left=(1+p.x)*w/2+'px';labels[i].style.top=(1-p.y)*h/2+'px';
    });
  }
  function refresh(){if(!frame)frame=requestAnimationFrame(paint)}
  function go(id){
    cancelAnimationFrame(frame);window.removeEventListener('resize',refresh);window.removeEventListener('keydown',key);
    scene.children.forEach(o=>o.dispose?.());batches.forEach((_,g)=>g.dispose());material.dispose();
    renderer.dispose();renderer.forceContextLoss();layer.remove();choose(id);
  }
  function key(e){if(e.key==='Escape')go('home')}
  const back=layer.querySelector('.world-back');
  back.textContent=window.TownI18n.t('← 返回桌面主页');back.onclick=()=>go('home');
  canvas.oncontextmenu=e=>e.preventDefault();
  canvas.onpointerdown=e=>{canvas.setPointerCapture(e.pointerId);drag={x:e.clientX,y:e.clientY,yaw,pitch,center:center.clone(),pan:e.button===2}};
  canvas.onpointermove=e=>{
    if(!drag)return;
    const dx=e.clientX-drag.x,dy=e.clientY-drag.y;
    if(Math.hypot(dx,dy)>5)drag.moved=true;
    if(drag.pan){
      const k=2*camera.top/layer.clientHeight;
      center.copy(drag.center).add(new T.Vector3(-dx*k,0,-dy*k/Math.sin(pitch)).applyAxisAngle(new T.Vector3(0,1,0),yaw));
    }else{yaw=drag.yaw-dx*.007;pitch=T.MathUtils.clamp(drag.pitch+dy*.005,.48,1.45)}
    refresh();
  };
  canvas.onpointercancel=()=>drag=null;
  canvas.onpointerup=e=>{
    const click=drag&&!drag.moved&&!drag.pan;drag=null;if(!click)return;
    const ray=new T.Raycaster(),p=new T.Vector3();
    ray.setFromCamera({x:2*e.clientX/layer.clientWidth-1,y:1-2*e.clientY/layer.clientHeight},camera);
    ray.ray.intersectPlane(new T.Plane(new T.Vector3(0,1,0),0),p);
    const region=regions.find(([,x,z,r])=>Math.hypot(x-p.x,z-p.z)<r);
    if(region?.[4])go(region[4]);
  };
  canvas.onwheel=e=>{e.preventDefault();zoom=T.MathUtils.clamp(zoom*Math.exp(-e.deltaY*.001),.65,3);refresh()};
  window.addEventListener('resize',refresh);window.addEventListener('keydown',key);paint();
}
