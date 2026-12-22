import * as T from 'three';
import {mergeGeometries} from 'three/examples/jsm/utils/BufferGeometryUtils.js';
import {GLTFLoader} from 'three/examples/jsm/loaders/GLTFLoader.js';

export async function loadHamster(closeUp=false){
  const {scene}=await new GLTFLoader().loadAsync('../assets/models/balanced.glb');
  if(closeUp){
    const loader=new T.FileLoader().setResponseType('arraybuffer');
    const data=await loader.loadAsync('../assets/models/balanced-fur.bin');
    const length=data.byteLength/12, geo=new T.BufferGeometry();
    ['position','normal','color'].forEach((name,i)=>{
      geo.setAttribute(name,new T.BufferAttribute(new Float32Array(data,i*length*4,length),3));
    });
    const fur=new T.MeshStandardMaterial({vertexColors:true,roughness:.93,side:T.DoubleSide});
    fur.onBeforeCompile=shader=>{
      shader.fragmentShader=shader.fragmentShader.replace('#include <normal_fragment_begin>',
        T.ShaderChunk.normal_fragment_begin.replace('normal *= faceDirection;', ''));
    };
    scene.add(new T.Mesh(geo,fur));
  }
  return bindHamster(scene);
}

export function bindHamster(scene){
  const root=new T.Group(), bones=[], index={};
  function joint(name,parent,x,y,z){
    const bone=new T.Bone();
    bone.name='mixamorig:'+name;
    bone.position.set(x,y,z);
    if(parent)bone.position.sub(bones[index[parent]].getWorldPosition(new T.Vector3()));
    (parent?bones[index[parent]]:root).add(bone);
    index[name]=bones.push(bone)-1;
  }
  joint('Hips',null,0,.22,0);
  joint('Spine','Hips',0,.32,0);
  joint('Spine1','Spine',0,.44,0);
  joint('Spine2','Spine1',0,.56,0);
  joint('Neck','Spine2',0,.63,.04);
  joint('Head','Neck',0,.74,.06);
  for(const s of [-1,1]){
    const side=s>0?'Left':'Right';
    joint(side+'Arm','Spine2',s*.16,.57,.13);
    joint(side+'ForeArm',side+'Arm',s*.13,.49,.2);
    joint(side+'Hand',side+'ForeArm',s*.07,.47,.27);
    joint(side+'UpLeg','Hips',s*.13,.21,0);
    joint(side+'Leg',side+'UpLeg',s*.13,.13,-.05);
    joint(side+'Foot',side+'Leg',s*.12,.055,0);
  }
  root.updateMatrixWorld(true);
  const skeleton=new T.Skeleton(bones);
  scene.updateMatrixWorld(true);
  const groups=new Map();
  scene.traverse(obj=>{
    if(!obj.isMesh)return;
    const geo=obj.geometry.clone().applyMatrix4(obj.matrixWorld);
    if(obj.name.startsWith('Paw')){
      const {position,color}=geo.attributes;
      const cream=new T.Color(0xc7b09b),tip=new T.Color();
      for(let i=0;i<position.count;i++){
        const toe=T.MathUtils.smoothstep(position.getZ(i),.075,.145);
        const ankle=T.MathUtils.smoothstep(position.getY(i),.025,.09);
        tip.fromBufferAttribute(color,i).lerp(cream,.92-.56*toe).multiplyScalar(.81-.39*ankle);
        color.setXYZ(i,tip.r,tip.g,tip.b);
      }
    }
    if(obj.name==='Short tail'){
      const color=geo.attributes.color;
      const tint=new T.Color(0x786c57);
      for(let i=0;i<color.count;i++)color.setXYZ(i,tint.r,tint.g,tint.b);
    }
    if(obj.name.startsWith('Corneal')){
      geo.computeBoundingBox();
      const center=geo.boundingBox.getCenter(new T.Vector3());
      geo.translate(-center.x,-center.y,-center.z);
      geo.scale(1.2,1.2,1);
      geo.translate(center.x,center.y,center.z+.018);
    }
    if(!groups.has(obj.material))groups.set(obj.material,[]);
    groups.get(obj.material).push(geo);
  });
  for(const [material,parts] of groups){
    const geo=parts.length===1?parts[0]:mergeGeometries(parts);

    const p=geo.attributes.position, ids=new Uint16Array(p.count*4),weights=new Float32Array(p.count*4);
    const smooth=T.MathUtils.smoothstep;
    for(let i=0;i<p.count;i++){
      const x=p.getX(i),y=p.getY(i),z=p.getZ(i),side=x>0?'Left':'Right';
      const arm=smooth(Math.abs(x),0,.055)*smooth(z,.186,.268)*smooth(y,.31,.42)*(1-smooth(y,.54,.65))*(1-smooth(Math.abs(x),.16,.26));
      const leg=smooth(Math.abs(x),0,.055)*(1-smooth(y,.08,.23))*smooth(z,-.19,-.07);
      const chain=arm?['Arm','ForeArm','Hand']:['UpLeg','Leg','Foot'];
      const f=arm?smooth(z,.15,.26):1-smooth(y,.07,.16);
      const tip=arm?smooth(z,.26,.30):1-smooth(y,.04,.07);
      const j=Math.min(4,Math.floor(Math.max(0,(y-.21)/.105)));
      const a=['Hips','Spine','Spine1','Spine2','Neck','Head'];
      const t=smooth(y,.21+j*.105,.315+j*.105),w=arm||leg;
      ids.set([index[a[j]],index[a[j+1]],index[side+chain[tip?1:0]],index[side+chain[tip?2:1]]],4*i);
      const blend=tip||f;
      weights.set([(1-t)*(1-w),t*(1-w),w*(1-blend),w*blend],4*i);
    }
    geo.setAttribute('skinIndex',new T.BufferAttribute(ids,4));
    geo.setAttribute('skinWeight',new T.BufferAttribute(weights,4));
    const mesh=new T.SkinnedMesh(geo,material);
    mesh.name=material.name==="Material"?"material":material.name;mesh.bind(skeleton);root.add(mesh);
  }
  return root;
}
