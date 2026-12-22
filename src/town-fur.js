import * as THREE from 'three';

const palettes={silver:[0xcdd0d5,0xfffdf7],pudding:[0xf5d58c,0xfffefa],'three-line':[0x41454d,0xe2e1d9],violet:[0x777681,0xece9f0],chocolate:[0x654332,0xfff6e6],fire:[0xc15c24,0xfff6e6],rust:[0x994b2a,0xf4dfbe],golden:[0xad7438,0xf6e5bf],cream:[0xdac39a,0xfff8e9],black:[0x25252b,0xa4a0a0]};

const materials=new Map();
export function furMaterial(coat='three-line',age=0){

  if(!Object.hasOwn(palettes,coat))coat='three-line';
  const loss=Math.round(Math.max(0,Math.min(1,(age-1.5)/1.5))*20)/20,key=coat+':'+loss;if(materials.has(key))return materials.get(key);
  const [dark,light]=palettes[coat],material=new THREE.MeshStandardMaterial({vertexColors:true,roughness:.94});
  material.userData.hamsterFur=true;
  if(coat==='three-line'&&!loss){
    materials.set(key,material);return material;
  }
  if(coat!=='three-line')material.onBeforeCompile=shader=>{
    shader.uniforms.coatDark={value:new THREE.Color(dark)};shader.uniforms.coatLight={value:new THREE.Color(light)};
    shader.vertexShader='varying vec3 coatPosition;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\ncoatPosition=position;');
    shader.fragmentShader='varying vec3 coatPosition;\nuniform vec3 coatDark;\nuniform vec3 coatLight;\n'+shader.fragmentShader;
    shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      // Keep the texture's pink skin and dark facial details; recolor only neutral fur.
      float furLight=dot(diffuseColor.rgb,vec3(0.2126,0.7152,0.0722));
      float skin=smoothstep(0.05,0.14,diffuseColor.r-diffuseColor.g*1.4);
      vec3 p=vec3(abs(coatPosition.x),coatPosition.yz);
      float eyes=smoothstep(.035,.065,distance(p,vec3(.106,.924,.196)));
      float nose=smoothstep(.037,.075,distance(p,vec3(0.,.738,.335)));
      float hands=smoothstep(.044,.092,distance(p,vec3(.088,.47,.275)));
      float furMask=(1.0-skin)*eyes*nose*hands;
      float bib=smoothstep(.14,.26,p.z)*(1.-smoothstep(.55,.72,p.y));
      float white=max(bib*.88,smoothstep(.055,.52,furLight));
      ${coat==='pudding'?`
        float crown=smoothstep(.75,.96,p.y+.12*furLight-.37*p.x);
        float back=smoothstep(.04,.19,-p.z+.14*p.y-.23*p.x-.12*furLight)*smoothstep(.12,.36,p.y);
        white=max(white,1.-max(crown,back));
      `:''}
      vec3 coat=mix(coatDark,coatLight,white)*(.68+.53*sqrt(furLight));
      diffuseColor.rgb=mix(diffuseColor.rgb,coat,furMask);

    `);
  };
  if(loss){const recolor=material.onBeforeCompile;material.onBeforeCompile=shader=>{recolor(shader);shader.vertexShader='varying vec3 furSurface;\n'+shader.vertexShader;shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nfurSurface=normalize(position+vec3(0.0001));');shader.fragmentShader='varying vec3 furSurface;\n'+shader.fragmentShader;shader.fragmentShader=shader.fragmentShader.replace('#include <color_fragment>',`#include <color_fragment>
      float sparse=sin(furSurface.x*17.0)*sin(furSurface.y*13.0)+0.25*sin(furSurface.z*19.0+furSurface.y*11.0);
      float furPatch=smoothstep(1.1-${loss.toFixed(2)}*1.25,1.3-${loss.toFixed(2)}*.7,sparse);
      float neutral=1.0-smoothstep(.015,.055,diffuseColor.r-diffuseColor.g);
      diffuseColor.rgb=mix(diffuseColor.rgb,vec3(.48,.32,.28),furPatch*neutral*${(loss*.24).toFixed(3)});
    `)};}
  material.customProgramCacheKey=()=> 'hamster-coat-v2-'+key;
  materials.set(key,material);return material;
}

export function setHamsterCoat(rig,coat='three-line',age=0){
  if(!Object.hasOwn(palettes,coat))coat='three-line';
  const ageStep=Math.round(Math.max(0,Math.min(1,(age-1.5)/1.5))*20);if(rig.userData.coat===coat&&rig.userData.furStep===ageStep)return;rig.userData.furStep=ageStep;rig.userData.furAge=age;
  rig.userData.coat=coat;
  if(!rig.userData.model)return;
  const material=furMaterial(coat,age);
  rig.traverse(child=>{if(child.isMesh){const replace=m=>m?.userData.hamsterFur?material:m;child.material=Array.isArray(child.material)?child.material.map(replace):replace(child.material)}});
}
