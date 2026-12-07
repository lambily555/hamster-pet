import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {applyResidentCoat} from './town-resident-coats.js';
import {clone} from 'three/examples/jsm/utils/SkeletonUtils.js';

const assets=new Map(),bounds=new WeakMap();
const modelPaths={mint:'../assets/models/mint-hamster/hamster-rigged.glb',sketchfab:'../assets/models/sketchfab-hamster/hamster-rigged.glb'};
let trialIds=new Map();
// Prepare at most one resident between paints so model arrivals do not block input.
const modelJobs=[];
export function queueResidentModel(prepare){
  return new Promise((resolve,reject)=>{
    modelJobs.push(()=>{
      try{resolve(prepare())}catch(error){reject(error)}
    });
    if(modelJobs.length===1)requestAnimationFrame(prepareResidentModel);
  });
}
function prepareResidentModel(){
  modelJobs[0]();
  modelJobs.shift();
  if(modelJobs.length)requestAnimationFrame(prepareResidentModel);
}
export function selectTrialResidents(npcs=[],mainId){
  const living=npcs.filter(n=>n.id&&n.id!==mainId&&n.alive!==false&&!n.transferredToMain);
  const next=new Map(),counts={mint:0,sketchfab:0};
  for(const n of living){const v=n.modelVariant||trialIds.get(n.id);if(!next.has(n.id)&&Object.hasOwn(counts,v)&&counts[v]<10){next.set(n.id,v);counts[v]++}}
  for(const n of living){if(next.has(n.id)||next.size>=20)continue;const v=counts.mint<=counts.sketchfab?'mint':'sketchfab';next.set(n.id,v);counts[v]++}
  trialIds=next;
}
function disposeTrial(trial){
  trial.mixer.stopAllAction();trial.mixer.uncacheRoot(trial.model);
  trial.model.traverse(o=>{o.skeleton?.dispose();if(o.isMesh)(Array.isArray(o.material)?o.material:[o.material]).forEach(m=>m.dispose())});
  trial.model.removeFromParent();
}
export function applyTrialResident(rig,resident){
  const variant=rig.userData.mainPet?null:trialIds.get(resident?.id)||null;
  rig.userData.trialRequested=variant;
  const trial=rig.userData.modelTrial;
  if(trial){
    const enabled=variant===trial.variant;
    trial.model.visible=enabled;trial.original.visible=!enabled;
    rig.userData.model=enabled?trial.model:trial.original;
    rig.userData.modelBase=rig.userData.model.rotation.clone();
    if(enabled)applyResidentCoat(trial.model,resident.coat,variant);
    if(enabled||!variant)return;
  }
  if(!variant||rig.userData.trialLoading||rig.userData.trialError?.variant===variant)return;
  rig.userData.trialLoading=variant;
  if(!assets.has(variant))assets.set(variant,new GLTFLoader().loadAsync(modelPaths[variant]));
  Promise.all([assets.get(variant),rig.userData.ready]).then(([gltf])=>queueResidentModel(()=>{
    if(rig.userData.forestDisposed||rig.userData.trialRequested!==variant)return;
    const previous=rig.userData.modelTrial,model=clone(gltf.scene),original=previous?.original||rig.userData.model;
    model.traverse(o=>{if(o.isMesh){o.material=Array.isArray(o.material)?o.material.map(m=>m.clone()):o.material.clone();o.castShadow=true;o.receiveShadow=true;}});
    applyResidentCoat(model,resident.coat,variant);
    const box=bounds.get(gltf)??new THREE.Box3().setFromObject(model),size=box.getSize(new THREE.Vector3()),center=box.getCenter(new THREE.Vector3()),scale=.62/Math.max(size.x,size.y,size.z);
    bounds.set(gltf,box);
    model.scale.setScalar(scale);model.position.set(-center.x*scale,-box.min.y*scale,-center.z*scale);
    if(previous)disposeTrial(previous);
    rig.add(model);original.visible=false;
    rig.userData.model=model;rig.userData.modelBase=model.rotation.clone();
    const mixer=new THREE.AnimationMixer(model);
    rig.userData.modelTrial={variant,model,original,mixer,actions:Object.fromEntries(gltf.animations.map(clip=>[clip.name,mixer.clipAction(clip)])),current:null,lastTime:null};
    delete rig.userData.trialError;
  })).catch(error=>{rig.userData.trialError={variant,message:String(error)};console.warn('Resident trial unavailable; keeping original hamster.',error)}).finally(()=>{rig.userData.trialLoading=null});
}
export function animateTrialResident(rig,time,actor={}){
  const trial=rig.userData.modelTrial;
  if(!trial||rig.userData.trialRequested!==trial.variant)return;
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
