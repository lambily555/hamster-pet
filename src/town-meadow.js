import * as THREE from 'three';

export function createTownMeadow(scene, roads, buildings) {
  const blocked = buildings.map(building => new THREE.Box3().setFromObject(building).expandByScalar(.32));
  let seed = 81731;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const blade = new THREE.BufferGeometry();
  const positions=[], colors=[], indices=[];
  for(let i=0;i<5;i++){
    const angle=i*2.39996;
    const x=Math.cos(angle)*.075,z=Math.sin(angle)*.075;
    const width=.011+i*.001, height=.17+i*.018;
    const bend=.042+i*.006, offset=positions.length/3;
    positions.push(x-width,0,z,x+width,0,z,x+width*.57,height*.57,z+.026,
      x-width*.60,height*.57,z+.026,x+bend,height,z+.052);
    colors.push(.70,.76,.61,.70,.76,.61,.84,.89,.72,.84,.89,.72,1,1,.88);
    indices.push(offset,offset+1,offset+2,offset,offset+2,offset+3,offset+3,offset+2,offset+4);
  }
  blade.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  blade.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  blade.setIndex(indices);
  blade.computeVertexNormals();
  const grass = new THREE.InstancedMesh(blade,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}),13000);
  const blooms = new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,3),new THREE.MeshLambertMaterial(),85);
  const greens = [0x789e49,0x83a44b,0x759845,0x8eaa50,0x719343];
  const flowers = [0xffc5d5,0xfff1cf,0xe69ac2,0xeac35f];
  const point = new THREE.Vector3();
  let blades = 0, blossoms = 0;
  for (let i=0;i<59000 && blades<grass.count;i++) {
    const x=(random()-.5)*36,z=(random()-.5)*36;
    if(x*x+z*z>17.75**2)continue;
    if(blocked.some(box=>x>box.min.x&&x<box.max.x&&z>box.min.z&&z<box.max.z))continue;
    if(roads.some(road=>{
      point.set(x,road.position.y,z);
      road.worldToLocal(point);
      return Math.abs(point.x)<road.geometry.parameters.width/2+.16 &&
        Math.abs(point.z)<road.geometry.parameters.depth/2+.16;
    }))continue;
    const patch=.5+.5*Math.sin(x*.43+Math.sin(z*.34))*Math.cos(z*.39);
    if(random()>.48+patch*.46)continue;
    const height=.54+patch*.46+random()*.20;
    dummy.position.set(x,-.026,z);
    dummy.scale.set(.55+random()*.6,height,.6);
    dummy.rotation.set(0,random()*Math.PI*2,0);
    dummy.updateMatrix();
    grass.setMatrixAt(blades,dummy.matrix);
    grass.setColorAt(blades++,color.set(greens[Math.floor(random()*greens.length)]));
    if(blossoms<blooms.count && patch>.82 && random()<.027){
      dummy.position.y=height*.25;
      dummy.scale.set(.030,.016,.031);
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
