import * as THREE from 'three';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';
import {applyResidentCoat} from './town-resident-coats.js';
import {FBXLoader} from 'three/examples/jsm/loaders/FBXLoader.js';

const assets=new Map();
const modelPaths={mint:'../assets/models/mint-hamster/hamster-rigged.glb',sketchfab:'../assets/models/sketchfab-hamster/hamster-rigged.glb'};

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

const dwarf=['three-line','violet','pudding','silver'];
const coats={balanced:dwarf,sketchfab:['chocolate','fire','rust','golden','cream','black','silver'],mint:['silver','pudding','three-line','violet'],booth:dwarf};
const roster=new Map();
export function assignTownModels(state){
  const living=[...(state.npcs||[]),...(state.offspring||[]),...(state.npcOffspring||[])];
  const unique=new Map();
  for(const n of living)if(n.id&&n.id!==state.mainId&&n.alive!==false&&!n.transferredToMain)unique.set(n.id,n);
  const people=[...unique.values()].sort((a,b)=>String(a.id).localeCompare(String(b.id),'en'));
  const variants=Object.keys(coats),next=new Map();
  for(const [i,variant] of variants.entries()){
    const count=Math.floor((people.length+3-i)/4);
    const priority=n=>n.modelVariant===variant?1:n.modelVariant?3:2;
    const group=people.filter(n=>!next.has(n.id)).sort((a,b)=>priority(a)-priority(b)).slice(0,count);
    const palette=coats[variant],used=new Set();
    for(const n of group){
      if(used.size===palette.length)used.clear();
      const preferred=n.coat;
      const coat=palette.includes(preferred)&&!used.has(preferred)?preferred:palette.find(c=>!used.has(c));
      used.add(coat);next.set(n.id,{variant,coat});
    }
  }
  roster.clear();
  for(const [id,value] of next)roster.set(id,value);
}
export function residentAppearance(n){return roster.get(n?.id)||{variant:'balanced',coat:'three-line'}}

export function loadResident(variant){
  if(!assets.has(variant)){
    const folder='../assets/models/booth-hamster/restored/Assets/Ham/';
    const load=variant==='booth'?Promise.all([
      new FBXLoader().loadAsync(folder+'Mesh/Ham.fbx'),
      new THREE.TextureLoader().loadAsync(folder+'Texture/Ham.png')
    ]).then(([scene,map])=>{
      map.colorSpace=THREE.SRGBColorSpace;
      const eye=new THREE.MeshPhysicalMaterial({color:0x080706,roughness:.08,clearcoat:1});
      const whisker=new THREE.MeshStandardMaterial({color:0xd8d4cc,transparent:true,opacity:.78,side:THREE.DoubleSide});
      const fur=new THREE.MeshStandardMaterial({map,roughness:.94});
      scene.traverse(o=>{
        if(!o.isMesh)return;
        const material=m=>{const name=(o.name+' '+m.name).toLowerCase();return name.includes('eye')?eye:/hige|whisk/.test(name)?whisker:fur};
        o.material=Array.isArray(o.material)?o.material.map(material):material(o.material);
      });
      return {scene};
    }):new GLTFLoader().loadAsync(modelPaths[variant]);
    assets.set(variant,load);
  }
  return assets.get(variant);
}

export function setupResident(rig,asset,variant,box,size,center){
  const {model,bones,coat}=rig.userData;
  if(variant==='booth'){
    const tuckShoulder=(armName,foreArmName)=>{const arm=bones[armName],foreArm=bones[foreArmName];if(!arm||!foreArm||!arm.bone.parent)return;const shoulder=model.worldToLocal(arm.bone.getWorldPosition(new THREE.Vector3())),chest=new THREE.Vector3(shoulder.x*.72,shoulder.y-size.y*.16,shoulder.z+size.z*.035),target=arm.bone.parent.worldToLocal(model.localToWorld(chest)),current=foreArm.bone.position.clone().normalize().applyQuaternion(arm.base),desired=target.sub(arm.bone.position).normalize(),correction=new THREE.Quaternion().setFromUnitVectors(current,desired);arm.base=correction.multiply(arm.base.clone());arm.bone.quaternion.copy(arm.base)};
    tuckShoulder('mixamorig:LeftArm','mixamorig:LeftForeArm');tuckShoulder('mixamorig:RightArm','mixamorig:RightForeArm');model.updateMatrixWorld(true);
    const tuckForearm=(foreArmName,handName)=>{const foreArm=bones[foreArmName],hand=bones[handName];if(!foreArm||!hand||!foreArm.bone.parent)return;const elbow=model.worldToLocal(foreArm.bone.getWorldPosition(new THREE.Vector3())),side=Math.sign(elbow.x)||(foreArmName.includes('Left')?1:-1),paw=new THREE.Vector3(side*size.x*.105,center.y+size.y*.035,box.max.z+size.z*.035),target=foreArm.bone.parent.worldToLocal(model.localToWorld(paw)),current=hand.bone.position.clone().normalize().applyQuaternion(foreArm.base),desired=target.sub(foreArm.bone.position).normalize(),correction=new THREE.Quaternion().setFromUnitVectors(current,desired);foreArm.base=correction.multiply(foreArm.base.clone());foreArm.bone.quaternion.copy(foreArm.base)};
    tuckForearm('mixamorig:LeftForeArm','mixamorig:LeftHand');tuckForearm('mixamorig:RightForeArm','mixamorig:RightHand');model.updateMatrixWorld(true);

  }else{
    const mixer=new THREE.AnimationMixer(model);
    rig.userData.modelTrial={variant,model,mixer,actions:Object.fromEntries(asset.animations.map(clip=>[clip.name,mixer.clipAction(clip)])),current:null,lastTime:null};
  }
  applyResidentCoat(model,coat,variant);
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
