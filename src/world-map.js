import * as T from 'three';

export function showWorld(buildTerrain,choose){
  const layer=document.createElement('section');
  layer.id='worldMap';
  layer.dataset.i18nUser='';
  layer.innerHTML='<canvas></canvas><button class="world-back"></button>';
  document.body.append(layer);
  const canvas=layer.firstChild, renderer=new T.WebGLRenderer({canvas,antialias:true});
  const scene=new T.Scene(),camera=new T.OrthographicCamera(-1,1,1,-1,.1,200);
  scene.background=new T.Color(0xbacfe2);
  scene.fog=new T.Fog(0xbacfe2,92,190);
  const sun=new T.DirectionalLight(0xffefd1,2);
  sun.position.set(-25,45,18);
  scene.add(sun,new T.HemisphereLight(0xfffdeb,0xb0c6ae,2));
  buildTerrain(scene);
  const regions=[['鼠鼠小镇',0,0,18,'town'],['知识森林',0,-47,16,'forest'],['奶农镇',-28,0,0],['未知区域',28,0,0]];
  for(const [name,,,,id] of regions){
    const label=document.createElement(id?'button':'span');
    label.textContent=window.TownI18n.t(name);
    label.className='world-region';
    if(id){label.dataset.region=id;label.onclick=()=>go(id)}
    layer.append(label);
  }
  let yaw=-.48,pitch=.84,zoom=1,drag,frame;
  const center=new T.Vector3(0,0,-18),labels=layer.querySelectorAll('.world-region');
  function paint(){
    frame=0;
    const w=layer.clientWidth,h=layer.clientHeight,half=Math.max(34,47*h/w)/zoom;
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
    const geometries=new Set(),materials=new Set();
    scene.traverse(object=>{
      if(object.geometry)geometries.add(object.geometry);
      if(object.material)for(const material of [object.material].flat())materials.add(material);
      if(object.isInstancedMesh)object.dispose();
    });
    geometries.forEach(geometry=>geometry.dispose());
    materials.forEach(material=>material.dispose());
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
