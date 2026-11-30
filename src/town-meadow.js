import * as THREE from 'three';

export function createTownMeadow(scene, roads, buildings) {
  const blocked = buildings.map(building => new THREE.Box3().setFromObject(building).expandByScalar(.32));
  let seed = 81731;
  const random = () => ((seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0) / 4294967296);
  const dummy = new THREE.Object3D();
  const color = new THREE.Color();
  const blade = new THREE.BufferGeometry();
  blade.setAttribute('position', new THREE.Float32BufferAttribute([
    -.021,0,0, .021,0,0, .012,.17,.03, -.012,.17,.03, .066,.26,.09
  ],3));
  blade.setIndex([0,1,2,0,2,3,3,2,4]);
  blade.setAttribute('color', new THREE.Float32BufferAttribute([
    .42,.52,.32,.42,.52,.32,.76,.85,.53,.76,.85,.53,1,1,.76
  ],3));
  blade.computeVertexNormals();
  const grass = new THREE.InstancedMesh(blade,new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true}),10500);
  const blooms = new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,3),new THREE.MeshLambertMaterial(),85);
  const greens = [0x789e49,0x83a44b,0x759845,0x8eaa50,0x719343];
  const flowers = [0xffc5d5,0xfff1cf,0xe69ac2,0xeac35f];
  const point = new THREE.Vector3();
  let blades = 0, blossoms = 0;
  for (let i=0;i<44000 && blades<grass.count;i++) {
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
    if(random()>.12+patch*.82)continue;
    const height=.30+patch*.43+random()*.18;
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
  for(let i=0;i<hills.count;i++){
    const ring=i<16?0:1, angle=i%16/16*Math.PI*2+ring*.17;
    const radius=49+ring*27+random()*8;
    dummy.position.set(Math.cos(angle)*radius,-3,Math.sin(angle)*radius);
    dummy.scale.set(17+random()*9,6+ring*3+random()*6,14+random()*11);
    dummy.rotation.set(0,-angle,0);
    dummy.updateMatrix();
    hills.setMatrixAt(i,dummy.matrix);
    hills.setColorAt(i,color.set(ring?0x6a8aa1:0x739773).multiplyScalar(.8+random()*.27));
  }
  scene.add(hills);
}
