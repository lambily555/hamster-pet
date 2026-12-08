import * as THREE from 'three';

export function createTownMeadow(scene, roads, buildings) {
  const step=.093, cells=Math.ceil(36/step);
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
    const width=.010+i*.0009, height=.285+i*.022;
    const bend=.066+i*.008, offset=positions.length/3;
    positions.push(x-width,0,z,x+width,0,z,x+width*.57,height*.57,z+.026,
      x-width*.60,height*.57,z+.026,x+bend,height,z+.052);
    colors.push(.81,.85,.69,.81,.85,.69,.91,.94,.79,.91,.94,.79,1,1,.91);
    indices.push(offset,offset+1,offset+4,offset,offset+4,offset+3);
  }
  blade.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));
  blade.setAttribute('color',new THREE.Float32BufferAttribute(colors,3));
  blade.setIndex(indices);
  blade.computeVertexNormals();
  // Share grass data across detail levels and cull whole patches outside the camera.
  const material=new THREE.MeshLambertMaterial({side:THREE.DoubleSide,vertexColors:true});
  const distant=blade.clone();
  distant.setIndex([0,1,4,10,11,14]);
  const patches=new Map();
  const blooms = new THREE.InstancedMesh(new THREE.SphereGeometry(1,5,3),new THREE.MeshLambertMaterial(),420);
  const greens = [0x86aa50,0x8bab53,0x83a64f,0x8eaf55,0x81a44d];
  const flowers = [0xffc5d5,0xfff1cf,0xe69ac2,0xeac35f];
  const point = new THREE.Vector3();
  let blossoms = 0;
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
    const key=Math.floor((x+18)/6)+6*Math.floor((z+18)/6);
    let grass=patches.get(key);
    if(!grass){
      grass=new THREE.InstancedMesh(blade,material,Math.ceil(6/step+1)**2);
      grass.count=0;
      patches.set(key,grass);
    }
    const blades=grass.count++;
    grass.setMatrixAt(blades,dummy.matrix);
    grass.setColorAt(blades,color.set(greens[Math.floor(random()*greens.length)]));
    if(blossoms<blooms.count && random()<.009+patch*.010){
      dummy.position.y=height*.275;
      dummy.scale.set(.023,.012,.024);
      dummy.updateMatrix();
      blooms.setMatrixAt(blossoms,dummy.matrix);
      blooms.setColorAt(blossoms++,color.set(flowers[Math.floor(random()*flowers.length)]));
    }
  }
  for(const grass of patches.values()){
    grass.computeBoundingSphere();
    grass.boundingSphere.radius+=.25;
    grass.receiveShadow=true;
    scene.add(grass);
  }
  blooms.count=blossoms;
  blooms.receiveShadow=true;
  scene.add(blooms);

  const omega=40;
  const contact={value:new THREE.Vector4(0,0,0,0)};
  const trail={value:new THREE.Vector2()};
  const footprints={value:Array.from({length:4},()=>new THREE.Vector3(0,0,4))};
  function enableFootsteps(material,flower){
    material.customProgramCacheKey=()=>flower?'meadow-flower-footsteps':'meadow-grass-footsteps';
    material.onBeforeCompile=shader=>{
      shader.uniforms.meadowContact=contact;
      shader.uniforms.meadowTrail=trail;
      shader.uniforms.meadowFootprints=footprints;
      shader.vertexShader='uniform vec4 meadowContact;\nuniform vec2 meadowTrail;\nuniform vec3 meadowFootprints[4];\n'+shader.vertexShader;
      shader.vertexShader=shader.vertexShader.replace('#include <project_vertex>',
        THREE.ShaderChunk.project_vertex.replace('mvPosition = instanceMatrix * mvPosition;',`
          mvPosition = instanceMatrix * mvPosition;
          vec2 root=instanceMatrix[3].xz;
          if(distance(root,meadowContact.xy)<1.6){
          vec2 fromTrail=root-meadowTrail;
          vec2 along=meadowContact.xy-meadowTrail;
          float t=clamp(dot(fromTrail,along)/max(dot(along,along),.0001),0.,1.);
          vec2 offset=fromTrail-along*t;
          float distanceToStep=length(offset);
          float pressure=meadowContact.z*(1.-smoothstep(.055,.26,distanceToStep))*(.45+.55*t);
          for(int i=0;i<4;i++){
            vec3 print=meadowFootprints[i];
            vec2 printOffset=root-print.xy;
            float printDistance=length(printOffset);
            float elapsed=${omega.toFixed(1)}*print.z;
            float rebound=(1.+elapsed)*exp(-elapsed);
            float residual=.78*rebound*(1.-smoothstep(.055,.26,printDistance));
            if(residual>pressure){
              pressure=residual;
              offset=printOffset;
              distanceToStep=printDistance;
            }
          }
          vec2 outward=distanceToStep>.001?offset/distanceToStep:vec2(1.,0.);
          float tip=${flower?'1.0':'clamp(position.y*2.8,0.,1.)'};
          vec2 drag=along/max(length(along),.10);
          mvPosition.xz+=(outward*.14+drag*.048)*pressure*tip;
          mvPosition.y-=pressure*tip*${flower?'.055':'max(0.,mvPosition.y-instanceMatrix[3].y)*.40'};
          }
        `));
    };
  }
  enableFootsteps(material,false);
  enableFootsteps(blooms.material,true);

  scene.add(createTownHorizon(false,random));
  // Critical damping: x(t) = (x0 + (v0 + omega*x0)*t) * exp(-omega*t).
  // Effective natural angular frequency for the short grass blades.
  let releaseVelocity=0,wasNear=false,nextPrint=0;
  const lastPrint=new THREE.Vector2();
  return (position,dt,cameraPosition)=>{
    for(const grass of patches.values()){
      const distance=cameraPosition.distanceToSquared(grass.boundingSphere.center);
      grass.geometry=distance>(grass.geometry===blade?196:144)?distant:blade;
    }
    const near=position&&position.x**2+position.z**2<18**2;
    const step=contact.value;
    for(const print of footprints.value)print.z=Math.min(4,print.z+dt);
    if(near){
      const moved=Math.hypot(position.x-step.x,position.z-step.y);
      if(!wasNear||moved>1.2){
        trail.value.set(position.x,position.z);
        lastPrint.copy(trail.value);
      }else if(Math.hypot(position.x-lastPrint.x,position.z-lastPrint.y)>.10){
        footprints.value[nextPrint].set(lastPrint.x,lastPrint.y,0);
        nextPrint=(nextPrint+1)%footprints.value.length;
        lastPrint.set(position.x,position.z);
      }
      else {
        const follow=1-Math.exp(-42*dt);
        trail.value.x+=(step.x-trail.value.x)*follow;
        trail.value.y+=(step.y-trail.value.y)*follow;
      }
      step.x=position.x;
      step.y=position.z;
      step.z=1;
      releaseVelocity=0;
    }else{
      const momentum=releaseVelocity+omega*step.z;
      const decay=Math.exp(-omega*dt);
      releaseVelocity=(releaseVelocity-omega*momentum*dt)*decay;
      step.z=(step.z+momentum*dt)*decay;
    }
    wasNear=Boolean(near);
  };
}

export function createTownHorizon(wide=false,random=Math.random){
  const dummy=new THREE.Object3D(),color=new THREE.Color();
  const base=new THREE.Mesh(new THREE.CircleGeometry(wide?260:123,72),new THREE.MeshLambertMaterial({color:0x7a9b65}));
  base.rotation.x=-Math.PI/2;
  base.position.y=-.69;
  const horizon=new THREE.Group();horizon.name="town-horizon";horizon.add(base);
  const hills=new THREE.InstancedMesh(new THREE.SphereGeometry(1,20,10),new THREE.MeshLambertMaterial(),32);
  let hillIndex=0;
  for(let i=0;i<32;i++){
    const ring=i<16?0:1, angle=i%16/16*Math.PI*2+ring*.17;
    if(!wide&&Math.sin(angle)<-.66)continue;
    const radius=(wide?78:49)+ring*27+random()*8;
    dummy.position.set(Math.cos(angle)*radius,-3,Math.sin(angle)*radius);
    dummy.scale.set(17+random()*9,6+ring*3+random()*6,14+random()*11);
    dummy.rotation.set(0,-angle,0);
    dummy.updateMatrix();
    hills.setMatrixAt(hillIndex,dummy.matrix);
    hills.setColorAt(hillIndex++,color.set(ring?0x6a8aa1:0x739773).multiplyScalar(.8+random()*.27));
  }
  hills.count=hillIndex;
  horizon.add(hills);
  return horizon;
}
