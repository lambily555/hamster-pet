import * as THREE from 'three';

const colors={
  silver:[0xcdd0d5,0xfffdf7],pudding:[0xd1a04e,0xfffae9],
  'three-line':[0x41454d,0xe2e1d9],violet:[0x77758e,0xece9f0],
  chocolate:[0x654332,0xfff6e6],fire:[0xc15c24,0xfff6e6],
  rust:[0x994b2a,0xf4dfbe],golden:[0xad7438,0xf6e5bf],
  cream:[0xdac39a,0xfff8e9],black:[0x25252b,0xa4a0a0]
};

// Reuse the original texture and its fine detail; only fur changes color.
export function applyResidentCoat(model,coat='pudding',variant){
  if(model.userData.residentCoat===coat)return;
  model.userData.residentCoat=coat;
  const palette=colors[coat]||colors.pudding;
  model.traverse(mesh=>{
    if(!mesh.isMesh)return;
    mesh.geometry.computeBoundingBox();
    const bounds=mesh.geometry.boundingBox;
    for(const material of Array.isArray(mesh.material)?mesh.material:[mesh.material]){
      if(!material.map)continue;
      if(!material.userData.residentFur){
        const uniforms={residentDark:{value:new THREE.Color()},residentLight:{value:new THREE.Color()},residentBand:{value:0},residentY:{value:new THREE.Vector2(bounds.min.y,Math.max(.001,bounds.max.y-bounds.min.y))}};
        material.userData.residentFur=uniforms;
        material.onBeforeCompile=shader=>{
          Object.assign(shader.uniforms,uniforms);
          shader.vertexShader='varying float residentHeight;\nuniform vec2 residentY;\n'+shader.vertexShader;
          shader.vertexShader=shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nresidentHeight=(position.y-residentY.x)/residentY.y;');
          shader.fragmentShader='varying float residentHeight;\nuniform vec3 residentDark;\nuniform vec3 residentLight;\nuniform float residentBand;\n'+shader.fragmentShader;
          shader.fragmentShader=shader.fragmentShader.replace('#include <map_fragment>',THREE.ShaderChunk.map_fragment.replace('diffuseColor *= sampledDiffuseColor;',`
            vec3 source=sampledDiffuseColor.rgb;
            float brightness=dot(source,vec3(.2126,.7152,.0722));
            float pink=smoothstep(.02,.09,source.r-source.g)*(smoothstep(.75,1.05,source.b/max(source.g,.001)));
            float fur=smoothstep(.015,.07,brightness)*(1.0-pink);
            float pale=smoothstep(.64,.92,min(source.r,min(source.g,source.b))/max(.001,max(source.r,max(source.g,source.b))));
            float band=residentBand*smoothstep(.28,.33,residentHeight)*(1.0-smoothstep(.51,.56,residentHeight));
            vec3 tinted=mix(residentDark,residentLight,max(pale,band))*(.65+.5*sqrt(brightness));
            sampledDiffuseColor.rgb=mix(source,tinted,fur);
            diffuseColor *= sampledDiffuseColor;
          `));
        };
        material.customProgramCacheKey=()=> 'resident-fur-v1';
        material.needsUpdate=true;
      }
      const u=material.userData.residentFur;
      u.residentDark.value.setHex(palette[0]);u.residentLight.value.setHex(palette[1]);
      u.residentBand.value=variant==='sketchfab'&&['chocolate','fire'].includes(coat)?1:0;
    }
  });
}
