import * as THREE from 'three';

export function createTownMeadow(scene, roads, buildings) {
  const step=.112, cells=Math.ceil(36/step);
  const paths=roads.map(road=>{
    road.updateWorldMatrix(true,false);
    const {width,depth}=road.geometry.parameters;
    return {inverse:road.matrixWorld.clone().invert(),width:width/2+.035,depth:depth/2+.035};
  });
  const blocked=buildings.map(building=>{
    const floor=building.userData.meadowFloor;
    if(!floor){
      const box=new THREE.Box3().setFromObject(building).expandByScalar(.05);
      return (x,z)=>x>box.min.x&&x<box.max.x&&z>box.min.z&&z<box.max.z;
    }
    floor.updateWorldMatrix(true,false);
    const inverse=floor.matrixWorld.clone().invert(), local=new THREE.Vector3();
    return (x,z)=>{
      local.set(x,0,z).applyMatrix4(inverse);
      return local.x*local.x+local.z*local.z<1.015;
    };
  });
  let seed = 81731;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const blade = new THREE.BufferGeometry();
  const positions=[], colors=[], indices=[];
  for(let i=0;i<5;i++){
    const angle=i*2.39996;
    const x=Math.cos(angle)*.069,z=Math.sin(angle)*.075;
    const width=.010+i*.0009, height=.245+i*.020;
    const bend=.051+i*.006, offset=positions.length/3;
    positions.push(x-width,0,z,x+width,0,z,x+width*.57,height*.57,z+.026,
      x-width*.60,height*.57,z+.026,x+bend,height,z+.052);
    colors.push(.81,.85,.69,.81,.85,.69,.91,.94,.79,.91,.94,.79,1,1,.91);
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3,offset+3,offset+2,offset+4);
  }
  blade.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  blade.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  blade.setIndex(indices);
  blade.computeVertexNormals();
  const grass = new THREE.InstancedMesh(blade,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}),cells*cells);
  const blooms = new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,3),new THREE.MeshLambertMaterial(),420);
  const greens = [0x86aa50,0x8bab53,0x83a64f,0x8eaf55,0x81a44d];
  const flowers = [0xffc5d5,0xfff1cf,0xe69ac2,0xeac35f];
  const point = new THREE.Vector3();
  let blades = 0, blossoms = 0;
  for(let i=0;i<cells*cells;i++){
    const x=(i%cells+.14+random()*.72)*step-18;
    const z=(Math.floor(i/cells)+.14+random()*.72)*step-18;
    if(x*x+z*z>17.75**2)continue;
    if(blocked.some(contains=>contains(x,z)))continue;
    if(paths.some(path=>{
      point.set(x,0,z).applyMatrix4(path.inverse);
      return Math.abs(point.x)<path.width && Math.abs(point.z)<path.depth;
    }))continue;
    const patch=.5+.5*Math.sin(x*.43+Math.sin(z*.34))*Math.cos(z*.39);
    const height=.72+patch*.28+random()*.20;
    dummy.position.set(x,-.026,z);
    dummy.scale.set(.85+random()*.32,height,.90);
    dummy.rotation.set(0,random()*Math.PI*2,0);
    dummy.updateMatrix();
    grass.setMatrixAt(blades,dummy.matrix);
    grass.setColorAt(blades++,color.set(greens[Math.floor(random()*greens.length)]));
    if(blossoms<blooms.count && random()<.009+patch*.010){
      dummy.position.y=height*.275;
      dummy.scale.set(.023,.012,.024);
      dummy.updateMatrix();
      blooms.setMatrixAt(blossoms,dummy.matrix);
      blooms.setColorAt(blossoms++,color.set(flowers[Math.floor(random()*flowers.length)]));
    }
  }
  grass.count=blades;
  blooms.count=blossoms;
  grass.receiveShadow=true;
  blooms.receiveShadow=true;
  scene.add(grass,blooms);

  const base=new THREE.Mesh(new THREE.CircleGeometry(123,72),new THREE.MeshLambertMaterial({color:0x7a9b65}));
  base.rotation.x=-Math.PI/2;
  base.position.y=-.69;
  scene.add(base);
  const hills=new THREE.InstancedMesh(new THREE.SphereGeometry(1,20,10),new THREE.MeshLambertMaterial(),32);
  let hillIndex=0;
  for(let i=0;i<32;i++){
    const ring=i<16?0:1, angle=i%16/16*Math.PI*2+ring*.17;
    if(Math.sin(angle)<-.66)continue;
    const radius=49+ring*27+random()*8;
    dummy.position.set(Math.cos(angle)*radius,-3,Math.sin(angle)*radius);
    dummy.scale.set(17+random()*9,6+ring*3+random()*6,14+random()*11);
    dummy.rotation.set(0,-angle,0);
    dummy.updateMatrix();
    hills.setMatrixAt(hillIndex,dummy.matrix);
    hills.setColorAt(hillIndex++,color.set(ring?0x6a8aa1:0x739773).multiplyScalar(.8+random()*.27));
  }
  hills.count=hillIndex;
  scene.add(hills);
}
