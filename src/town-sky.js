import * as THREE from 'three';

// Directional sky shared by the overhead and first-person cameras.
export function createTownSky(scene, sun) {
  const moonDirection=new THREE.Vector3(.22,.235,-1).normalize();
  const uniforms = {
    lunar: {value:moonDirection},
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
      uniform vec3 horizon,zenith,solar,lunar;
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
      float stars(vec2 p,float threshold){
        vec2 cell=floor(p);
        vec2 center=.18+.64*vec2(hash(cell+13.),hash(cell+37.));
        float strength=hash(cell);
        float r=length(fract(p)-center);
        return step(threshold,strength)*(1.-smoothstep(.01,.15,r))*(.16+.95*pow(strength,24.));
      }
      void main(){
        vec3 ray=normalize(direction);
        vec3 color=mix(horizon,zenith,pow(max(0.,ray.y),.55));
        if(nightClear>0.){
          // Continuous hemisphere projection without a longitude seam.
          vec2 uv=ray.xz/(1.+max(ray.y,0.));
          float h=smoothstep(0.,.64,ray.y);
          vec3 space=mix(vec3(.18,.093,.19),vec3(.022,.021,.10),smoothstep(-.06,.30,ray.y));
          space=mix(space,vec3(.003,.005,.036),h);
          float dust=cloud(uv*13.+5.);
          float fine=cloud(uv*48.);
          float band=uv.x+.34*uv.y+.33+.14*(dust-.5);
          float mist=exp(-band*band*48.);
          float core=exp(-band*band*340.);
          space+=vec3(.095,.065,.24)*mist*(.25+dust);
          space+=mix(vec3(.42,.17,.34),vec3(.17,.14,.55),h)*core*smoothstep(.29,.82,dust*.69+fine*.31);
          space*=.76+.36*fine;
          float points=stars(uv*245.,.84)*.64+stars(uv*94.+7.,.94);
          space+=mix(vec3(.69,.8,1.),vec3(1.,.86,.76),fine)*points*smoothstep(.005,.09,ray.y)*smoothstep(.037,.06,length(ray-lunar));
          space+=vec3(.10,.11,.19)*pow(max(0.,dot(ray,lunar)),240.);
          space=mix(horizon,space,smoothstep(-.03,.09,ray.y));
          color=mix(color,space,nightClear);
        }
        float alignment=dot(ray,solar);
        float halo=pow(max(0.,alignment),95.);

        color+=sunlight*(halo*vec3(.37,.25,.12));
        if(nightClear<1.){
        vec2 p=ray.xz/(.11+max(0.,ray.y))*2.45+vec2(7.3,1.5);
        float density=cloud(p);
        float threshold=mix(.53,.38,overcast);
        float mask=smoothstep(threshold,threshold+.095,density)*smoothstep(.06,.24,ray.y);
        float edge=clamp(.58+(density-cloud(p+vec2(.12,.07)))*4.,0.,1.);
        vec3 cloudColor=mix(horizon*.75,vec3(1.25,1.23,1.19),sunlight*edge);
        color=mix(color,cloudColor,mask*.93*(1.-halo));
        }
        color+=sunlight*vec3(1.35,.88,.31)*pow(max(0.,alignment),550.);
        gl_FragColor=vec4(color,1.);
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
    new THREE.MeshBasicMaterial({color:0xffedac,fog:false,toneMapped:false,depthWrite:false,depthTest:false})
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

  const moon=new THREE.Mesh(new THREE.PlaneGeometry(5.5,5.5),new THREE.ShaderMaterial({
    depthWrite:false,depthTest:false,
    vertexShader:`
      varying vec2 disk;
      void main(){
        disk=uv*2.-1.;
        gl_Position=projectionMatrix*modelViewMatrix*vec4(position,1.);
      }
    `,
    fragmentShader:`
      varying vec2 disk;
      void main(){
        float r=length(disk);
        float rim=length(disk-vec2(-.29,.29));
        if(r>.98||rim<1.025)discard;
        float glow=smoothstep(1.025,1.35,rim);
        float grain=.035*sin(disk.x*24.+sin(disk.y*18.))*cos(disk.y*29.);
        vec3 moonlight=mix(vec3(.27,.29,.45),vec3(1.55,1.20,.88),glow)+grain;
        gl_FragColor=vec4(moonlight,1.);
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
    moon.lookAt(camera.position);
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
    sunModel.material.color.set(cloudy?0xffdeb0:0xfffbdc);
    uniforms.overcast.value=rain?1:cloudy?.47:0;
    uniforms.nightClear.value=night?(rain?0:cloudy?.34:1):0;
  };
}
