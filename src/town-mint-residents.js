import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';

let asset;
let trialIds=new Set();
export function selectMintResidents(npcs=[],mainId){
  trialIds=new Set(npcs.filter(n=>n.id&&n.id!==mainId&&n.alive!==false&&n.coat==='pudding').map(n=>n.id).sort().slice(0,2));
}
export function applyMintResident(rig,resident){
  const enabled=!rig.userData.mainPet&&trialIds.has(resident?.id);
  rig.userData.mintRequested=enabled;
  const trial=rig.userData.mintTrial;
  if(trial){
    trial.model.visible=enabled;trial.original.visible=!enabled;
    rig.userData.model=enabled?trial.model:trial.original;
    rig.userData.modelBase=rig.userData.model.rotation.clone();
    return;
  }
  if(!enabled||rig.userData.mintLoading||rig.userData.mintError)return;
  rig.userData.mintLoading=true;
  asset??=new GLTFLoader().loadAsync('../assets/models/mint-hamster/hamster-rigged.glb');
  Promise.all([asset,rig.userData.ready]).then(([gltf])=>{
    if(rig.userData.forestDisposed||!rig.userData.mintRequested)return;
    const model=clone(gltf.scene),original=rig.userData.model;
    model.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.castShadow=true;o.receiveShadow=true;}});
    const box=new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),scale=.62/Math.max(size.x,size.y,size.z);
    model.scale.setScalar(scale);model.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
    rig.add(model);original.visible=false;
    rig.userData.model=model;rig.userData.modelBase=model.rotation.clone();
    const mixer=new THREE.AnimationMixer(model);
    rig.userData.mintTrial={model,original,mixer,actions:Object.fromEntries(gltf.animations.map(clip=>[clip.name,mixer.clipAction(clip)])),current:null,lastTime:null};
  }).catch(error=>{rig.userData.mintError=String(error);console.warn('Mint trial model unavailable; keeping original hamster.',error)}).finally(()=>{rig.userData.mintLoading=false});
}
export function animateMintResident(rig,time,actor={}){
  const trial=rig.userData.mintTrial;
  if(!trial||!rig.userData.mintRequested)return;
  const sleeping=actor.phase==='activity'&&actor.action==='睡觉';
  const seated=actor.seated||actor.plazaSeat!==undefined||actor.schoolSeat!==undefined||actor.clinicSeat||actor.memorialSeat;
  const name=sleeping?'Sleep':actor.moving||actor.action==='跑轮'?'Walk':seated||actor.action==='休息'?'Sit':['talking','celebrating'].includes(actor.phase)?'Wave':'Idle';
  if(trial.current!==name){
    const next=trial.actions[name];next.reset().setEffectiveTimeScale(1).setEffectiveWeight(1).fadeIn(.18).play();
    if(trial.current)trial.actions[trial.current].fadeOut(.18);
    trial.current=name;
  }
  trial.mixer.update(trial.lastTime===null?0:Math.max(0,Math.min(.1,time-trial.lastTime)));trial.lastTime=time;
  // The clip supplies the pose; the town still supplies position, seat and bed height.
  trial.model.rotation.set(0,0,0);
}

