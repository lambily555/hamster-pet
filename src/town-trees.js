import * as THREE from 'three';
import {worldMaterial} from './town-world-surfaces.js';

// The same 34 boundary positions, with shared geometry and five instanced draws.
export function createBoundaryTrees(){
 const group=new THREE.Group();group.name='外围树木';
 const count=34,trunks=new THREE.InstancedMesh(new THREE.CylinderGeometry(.065,.11,.65,9),worldMaterial('bark',0x80644d),count);
 const branches=new THREE.InstancedMesh(new THREE.CylinderGeometry(.016,.035,1,7),trunks.material,count*3);
 const crownShape = new THREE.SphereGeometry(1,9,7);
 const vertices = crownShape.attributes.position;
 for(let i=0;i<vertices.count;i++){
  const x=vertices.getX(i),y=vertices.getY(i),z=vertices.getZ(i);
  const ripple=1+.16*Math.sin(x*11+y*7)*Math.cos(z*9-y*6);
  vertices.setXYZ(i,x*ripple,y*ripple,z*ripple);
 }
 crownShape.computeVertexNormals();
 const needles=new THREE.InstancedMesh(new THREE.ConeGeometry(1,1,9,2),worldMaterial('foliage',0x819a76),count*4);
 let needleIndex=0,crownIndex=0,leafIndex=0;
 const crowns=new THREE.InstancedMesh(crownShape,worldMaterial('foliage',0x7b9b60),count*7);
 const leaves=new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,3),worldMaterial('foliage',0x8fa76c),count*42);
 const dummy=new THREE.Object3D(),up=new THREE.Vector3(0,1,0),color=new THREE.Color();
 const put=(batch,index,x,y,z,sx,sy,sz,yaw=0)=>{dummy.position.set(x,y,z);dummy.rotation.set(0,yaw,0);dummy.scale.set(sx,sy,sz);dummy.updateMatrix();batch.setMatrixAt(index,dummy.matrix)};
 for(let i=0;i<count;i++){
  const angle=i/count*Math.PI*2,x=Math.cos(angle)*17.1,z=Math.sin(angle)*17.1,kind=i%5===0?2:i%3===0?1:0,height=(kind===2?1.65:1.32)+(i%5)*.10;
  put(trunks,i,x,.325*height,z,1,height,1);
  for(let j=0;j<3;j++){
   const a=angle+j*Math.PI*2/3,start=new THREE.Vector3(x,.4*height,z),end=new THREE.Vector3(x+Math.cos(a)*.2,.8*height,z+Math.sin(a)*.2),direction=end.clone().sub(start);
   dummy.position.copy(start).lerp(end,.5);dummy.quaternion.setFromUnitVectors(up,direction.clone().normalize());dummy.scale.set(1,direction.length(),1);dummy.updateMatrix();branches.setMatrixAt(i*3+j,dummy.matrix);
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
  for(let j=0;j<42;j++){
   const cluster=j%7,a=cluster*2.4+angle,r=cluster===6?0:spread,cy=cluster===6?1.02:.78+(cluster%2)*.13;
   const phi=j*2.39996,theta=(Math.floor(j/7)+.5)*Math.PI/6,normal=new THREE.Vector3(Math.sin(theta)*Math.cos(phi),Math.cos(theta),Math.sin(theta)*Math.sin(phi));
   dummy.position.set(x+Math.cos(a)*r+normal.x*.27,(cy+normal.y*(kind===1?.32:.20))*height,z+Math.sin(a)*r+normal.z*.25);dummy.quaternion.setFromUnitVectors(up,normal);dummy.scale.set(.08,.014,.042);dummy.updateMatrix();leaves.setMatrixAt(leafIndex,dummy.matrix);
   leaves.setColorAt(leafIndex++,color.setHSL(.23+(j%3)*.015,.28,.65+(j%4)*.04));
  }
 }
 crowns.count=crownIndex;leaves.count=leafIndex;needles.count=needleIndex;
 for(const mesh of [trunks,branches,crowns,leaves,needles]){mesh.receiveShadow=true;mesh.castShadow=mesh!==leaves;mesh.computeBoundingSphere();group.add(mesh)}
 group.userData.treeCount=count;return group;
}
