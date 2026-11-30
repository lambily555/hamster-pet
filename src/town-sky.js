import * as THREE from 'three';

// Directional sky shared by the overhead and first-person cameras.
export function createTownSky(scene, sun) {
  const uniforms = {
    horizon: {value:new THREE.Color(0xc5dcee)},
    zenith: {value:new THREE.Color(0x448dce)},
    solar: {value:sun.position.clone().normalize()},
    sunlight: {value:1},
    overcast: {value:0},
    nightClear: {value:0}
  };
  const material = new THREE.ShaderMaterial({
    uniforms,side:THREE.BackSide,depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec3 direction;
      void main(){
        direction=position;
        gl_Position=projectionMatrix*vec4(mat3(viewMatrix)*position,1.);
      }
    `,
    fragmentShader:`
      varying vec3 direction;
      uniform vec3 horizon,zenith,solar;
      uniform float sunlight,overcast,nightClear;
      float hash(vec2 p){return fract(sin(dot(p,vec2(127.1,311.7)))*43758.5453);}
      float noise(vec2 p){
        vec2 i=floor(p), f=fract(p);
        f=f*f*(3.-2.*f);
        return mix(mix(hash(i),hash(i+vec2(1,0)),f.x),
          mix(hash(i+vec2(0,1)),hash(i+vec2(1,1)),f.x),f.y);
      }
      float cloud(vec2 p){
        return .56*noise(p)+.27*noise(p*2.1)+.11*noise(p*4.4)+.06*noise(p*9.);
      }
      void main(){
        vec3 ray=normalize(direction);
        vec3 color=mix(horizon,zenith,pow(max(0.,ray.y),.55));
        vec2 starGrid=vec2(atan(ray.z,ray.x),asin(clamp(ray.y,-1.,1.)))*vec2(58.,74.);
        vec2 cell=floor(starGrid);
        vec2 center=.25+.5*vec2(hash(cell+13.),hash(cell+37.));
        float star=1.-smoothstep(.08,.22,length(fract(starGrid)-center));
        float visible=step(.96,hash(cell))*smoothstep(.008,.065,ray.y);
        color+=vec3(1.28,1.39,1.58)*star*visible*nightClear;
        float alignment=dot(ray,solar);
        float halo=pow(max(0.,alignment),95.);

        color+=sunlight*(halo*vec3(.37,.25,.12));
        vec2 p=ray.xz/max(.13,ray.y)*2.45+vec2(7.3,1.5);
        float density=cloud(p);
        float threshold=mix(.53,.38,overcast);
        float mask=smoothstep(threshold,threshold+.095,density)*smoothstep(.06,.24,ray.y);
        float edge=clamp(.58+(density-cloud(p+vec2(.12,.07)))*4.,0.,1.);
        vec3 cloudColor=mix(horizon*.75,vec3(1.25,1.23,1.19),sunlight*edge);
        gl_FragColor=vec4(mix(color,cloudColor,mask*mix(.93,.64,nightClear)),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  });
  const sky = new THREE.Mesh(new THREE.SphereGeometry(62,32,16),material);
  sky.frustumCulled=false;
  sky.renderOrder=-100;
  const sunModel=new THREE.Mesh(
    new THREE.SphereGeometry(2.4,32,16),
    new THREE.MeshBasicMaterial({color:0xffedac,depthWrite:false,depthTest:false})
  );
  sunModel.name='town-sun';
  sunModel.renderOrder=-99;
  sunModel.frustumCulled=false;
  sunModel.onBeforeRender=(_,scene,camera)=>{
    sunModel.position.copy(camera.position).addScaledVector(uniforms.solar.value,74);
    sunModel.updateMatrixWorld();
    sunModel.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,sunModel.matrixWorld);
  };
  sunModel.position.copy(uniforms.solar.value).multiplyScalar(74);
  const moonDirection=new THREE.Vector3(.16,.14,-1).normalize();
  const moon=new THREE.Mesh(new THREE.SphereGeometry(2.04,24,16),new THREE.ShaderMaterial({
    depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec3 surface;
      void main(){
        surface=normal;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec3 surface;
      void main(){
        vec3 n=normalize(surface);
        float light=smoothstep(-.12,.23,dot(n,normalize(vec3(-.55,.25,.80))));
        float marks=.86+.08*sin(n.x*29.+n.y*9.)*cos(n.z*21.-n.y*18.);
        gl_FragColor=vec4(mix(vec3(.075,.095,.14),vec3(1.1,1.16,1.27)*marks,light),1.);
        #include <tonemapping_fragment>
        #include <colorspace_fragment>
      }
    `
  }));
  moon.name='town-moon';
  moon.renderOrder=-99;
  moon.frustumCulled=false;
  moon.visible=false;
  moon.onBeforeRender=(_,scene,camera)=>{
    moon.position.copy(camera.position).addScaledVector(moonDirection,74);
    moon.updateMatrixWorld();
    moon.modelViewMatrix.multiplyMatrices(camera.matrixWorldInverse,moon.matrixWorld);
  };
  scene.add(sky,sunModel,moon);
  return (weather,night,dusk)=>{
    const rain=weather==='小雨', cloudy=rain||weather==='多云';
    uniforms.horizon.value.set(night?0x334766:dusk?0xe7bba7:rain?0xa6b7c8:0xc5dcee);
    uniforms.zenith.value.set(night?0x17253f:dusk?0x627daf:rain?0x778b9d:0x448dce);
    uniforms.sunlight.value=night?0:rain?.06:cloudy?.48:1;
    sunModel.visible=!night&&!rain;
    moon.visible=night&&!rain;
    sunModel.material.color.set(cloudy?0xffdeb0:0xfff2bd);
    uniforms.overcast.value=rain?1:cloudy?.47:0;
    uniforms.nightClear.value=night?(rain?0:cloudy?.34:1):0;
  };
}
