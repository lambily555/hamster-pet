import * as THREE from 'three';

const colors=[0xe98478,0x60bda6,0xf3b449,0x9294de];
let template;
function makeUmbrella(){
  const root=new THREE.Group(),top=new THREE.Group();
  root.add(top);
  const wood=new THREE.MeshStandardMaterial({color:0x80513e});
  const shaft=new THREE.Mesh(new THREE.CylinderGeometry(.007,.009,.68,8),wood);
  shaft.position.y=.26;root.add(shaft);
  const hook=new THREE.Mesh(new THREE.TorusGeometry(.032,.009,6,12,Math.PI),wood);
  hook.rotation.z=Math.PI;hook.position.set(.032,-.08,0);root.add(hook);
  const vertices=[],shades=[],ribs=[];
  function point(a,r,y){return [r*Math.cos(a),y,r*Math.sin(a)]}
  for(let i=0;i<8;i++){
    const a=i*Math.PI/4,b=a+Math.PI/4;
    const tip=point(a,.42,-.18),mid=point(a,.26,-.055),next=point(b,.26,-.055);
    vertices.push(0,0,0,...mid,...next,...mid,...tip,...next,...next,...tip,...point(b,.42,-.18));
    const shade=i%2?.72:1;
    for(let j=0;j<9;j++)shades.push(shade,shade,shade);
    ribs.push(0,-.004,0,...mid,...mid,...tip,0,-.17,0,...mid);
  }
  const fabric=new THREE.BufferGeometry();
  fabric.setAttribute('position',new THREE.Float32BufferAttribute(vertices,3));
  fabric.setAttribute('color',new THREE.Float32BufferAttribute(shades,3));
  fabric.computeVertexNormals();
  top.add(new THREE.Mesh(fabric,new THREE.MeshLambertMaterial({vertexColors:true,side:THREE.DoubleSide})));
  const frame=new THREE.BufferGeometry();
  frame.setAttribute('position',new THREE.Float32BufferAttribute(ribs,3));
  top.add(new THREE.LineSegments(frame,new THREE.LineBasicMaterial({color:0x745447})));
  top.position.y=.58;
  return root;
}

export function shelter(rig,actor,rain,time){
  const data=rig.userData;
  const outside=!actor.inside&&!['睡觉','住院','跑轮'].includes(actor.action);
  let umbrella=data.umbrella;
  if(!outside||!rig.visible||!data.loaded){
    if(umbrella){umbrella.visible=false;umbrella.userData.progress=0}
    return;
  }
  if(!rain&&!umbrella?.visible)return;
  if(!umbrella){
    template??=makeUmbrella();
    umbrella=data.umbrella=template.clone();
    const canopy=umbrella.children[0].children[0];
    canopy.material=canopy.material.clone();
    canopy.material.color.set(colors[[...String(actor.id)].reduce((s,c)=>s+c.codePointAt(0),0)%colors.length]);
    rig.add(umbrella);
  }
  const state=umbrella.userData;
  const elapsed=umbrella.visible&&state.at!==undefined?Math.min(.6,time-state.at):0;
  state.at=time;
  state.progress=THREE.MathUtils.clamp((state.progress||0)+elapsed*(rain?1.7:-2),0,1);
  umbrella.visible=rain||state.progress>0;
  const lift=THREE.MathUtils.smoothstep(state.progress,0,.38);
  const spread=THREE.MathUtils.smoothstep(state.progress,.28,1);
  const top=umbrella.children[0];
  top.scale.set(.09+.91*spread,2.55-1.55*spread,.09+.91*spread);
  const trial=data.modelTrial?.model===data.model;
  const hand=trial?data.model?.getObjectByName('RightArm'):data.bones?.['mixamorig:RightHand']?.bone;
  if(hand){
    hand.getWorldPosition(umbrella.position);
    rig.worldToLocal(umbrella.position);
  }else umbrella.position.set(-.13,.29,.14);
  const p=umbrella.position;
  // Trial rigs end at the forearm. Extend the grip to the front paw.
  if(trial){p.x*=.48;p.z+=.16}
  p.z=Math.max(.24,p.z);
  umbrella.rotation.set(.8*(1-lift)+.10,0,-Math.sign(p.x||-1)*.09+.025*Math.sin(time*(actor.moving?8:2)));
  umbrella.scale.setScalar(.05+.95*lift);
}
