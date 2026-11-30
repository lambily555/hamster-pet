import * as THREE from 'three';
import {worldMaterial} from './town-world-surfaces.js';

// The same 34 boundary positions, with shared geometry and five instanced draws.
export function createBoundaryTrees(){
 const group=new THREE.Group();group.name='外围树木';
 const count=34,trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.052,.13,.79,12,5),worldMaterial('bark',0x80644d),count);
 const branches=new THREE.InstancedMesh(new THREE.CylinderGeometry(.016,.035,1,7),trunks.material,count*9);
 const crownShape = new THREE.SphereGeometry(1,12,9);
 const vertices = crownShape.attributes.position;
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
  const ripple=1+.16*Math.sin(x*11+y*7)*Math.cos(z*9-y*6);
  vertices.setXYZ(i,x*ripple,y*ripple,z*ripple);
 }
 crownShape.computeVertexNormals();
 const needles=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,9,2),worldMaterial('foliage',0x819a76),count*4);
 let needleIndex=0,crownIndex=0,leafIndex=0,branchIndex=0;
 const crowns=new THREE.InstancedMesh(crownShape,worldMaterial('foliage',0x7b9b60),count*7);
 const leaf=new THREE.BufferGeometry();
 leaf.setAttribute('position',new THREE.Float32BufferAttribute([
  0,0,-1,-.63,0,-.32,-.62,0,.38,0,0,1,.62,0,.38,.63,0,-.32,
  0,.24,-.32,0,.30,.38
 ],3));
 leaf.setAttribute('uv',new THREE.Float32BufferAttribute([.5,0,0,.34,0,.69,.5,1,1,.69,1,.34,.5,.34,.5,.69],2));
 leaf.setAttribute('color',new THREE.Float32BufferAttribute([
  .60,.68,.47,.61,.72,.51,.66,.77,.53,.77,.83,.53,.72,.76,.50,.70,.75,.48,
  .90,.92,.71,.93,.97,.72
 ],3));
 leaf.setIndex([0,1,6,0,6,5,1,2,7,1,7,6,6,7,4,6,4,5,2,3,7,7,3,4]);
 leaf.computeVertexNormals();
 const leafMaterial=worldMaterial('foliage',0xa9bf76).clone();
 leafMaterial.vertexColors=true;
 leafMaterial.side=THREE.DoubleSide;
 const leaves=new THREE.InstancedMesh(leaf,leafMaterial,count*91);
 const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),color=new THREE.Color();
 const put=(batch,index,x,y,z,sx,sy,sz,yaw=0)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batch.setMatrixAt(index,dummy.matrix)};
 for(let i=0;i<count;i++){
  const angle=(i+2.3+4*i/count)/(count+4)*Math.PI*2+Math.PI*1.5,x=Math.cos(angle)*17.1,z=Math.sin(angle)*17.1,kind=i%5===0?2:i%3===0?1:0,height=(kind===2?1.65:1.32)+(i%5)*.10;
  put(trunks,i,x,.395*height,z,1,height,1);
  if(kind!==2)for(let j=0;j<3;j++){
   const a=angle+j*Math.PI*2/3;
   const trunk=new THREE.Vector3(x,.32*height,z);
   const fork=new THREE.Vector3(x+Math.cos(a)*.19,.66*height,z+Math.sin(a)*.19);
   for(let twig=0;twig<3;twig++){
    const heading=a+(twig-1.5)*.62;
    const length=kind===1?.04:.072;
    const start=twig===0?trunk:fork;
    const end=twig===0?fork:new THREE.Vector3(fork.x+Math.cos(heading)*length,(twig===1?.76:.81)*height,fork.z+Math.sin(heading)*length);
    const direction=end.clone().sub(start);
    const taper=twig===0?1.22:.69;
    dummy.position.copy(start).lerp(end,.5);
    dummy.quaternion.setFromUnitVectors(up,direction.clone().normalize());
    dummy.scale.set(taper,direction.length(),taper);
    dummy.updateMatrix();
    branches.setMatrixAt(branchIndex++,dummy.matrix);
   }
  }
  if(kind===2){
   for(let layer=0;layer<4;layer++){
    const width=.40-layer*.073;
    put(needles,needleIndex,x,.65*height+layer*.19*height,z,width,.52*height,width,angle+layer*.25);
    needles.setColorAt(needleIndex++,color.setHSL(.30+layer*.012,.31,.44+layer*.055));
   }
   continue;
  }
  const spread=kind===1?.16:.36;
  for(let j=0;j<7;j++){
   const a=j*2.4+angle,r=j===6?0:spread,y=j===6?1.02:.78+(j%2)*.13;
   put(crowns,crownIndex,x+Math.cos(a)*r,y*height,z+Math.sin(a)*r,.27, (kind===1?.32:.20)*height,.25,a);
   crowns.setColorAt(crownIndex++,color.setHSL(.25+(i%3)*.012,.23,.68+(j%3)*.04));
  }
  for(let j=0;j<91;j++){
   const cluster=j%7,a=cluster*2.4+angle,r=cluster===6?0:spread,cy=cluster===6?1.02:.78+(cluster%2)*.13;
   const phi=j*2.39996,theta=(Math.floor(j/7)+.5)*Math.PI/13,normal=new THREE.Vector3(Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi));
   dummy.position.set(x+Math.cos(a)*r+normal.x*.27,(cy+normal.y*(kind===1?.32:.20))*height,z+Math.sin(a)*r+normal.z*.25);dummy.quaternion.setFromUnitVectors(up,normal);dummy.rotateY(j*2.39996);dummy.scale.set(.056+(j%4)*.011,.055,.092+(j%5)*.012);dummy.updateMatrix();leaves.setMatrixAt(leafIndex,dummy.matrix);
   leaves.setColorAt(leafIndex++,color.setHSL(.23+(j%3)*.015,.28,.65+(j%4)*.04));
  }
 }
 branches.count=branchIndex;crowns.count=crownIndex;leaves.count=leafIndex;needles.count=needleIndex;
 for(const mesh of [trunks,branches,crowns,leaves,needles]){mesh.receiveShadow=true;mesh.castShadow=mesh!==leaves;mesh.computeBoundingSphere();group.add(mesh)}
 group.userData.treeCount=count;return group;
}
