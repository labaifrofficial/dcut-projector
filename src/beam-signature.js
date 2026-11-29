import * as THREE from 'three';

// Stationary writing on the wall. Only the moving light cone reveals it.
export function createBeamSignature(scene,projector,texture){
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,
    uniforms:{ink:{value:texture},inverseProjector:{value:new THREE.Matrix4()}},
    vertexShader:`uniform mat4 inverseProjector;varying vec2 letteringUv;varying vec3 beamPoint;
      void main(){letteringUv=uv;vec4 world=modelMatrix*vec4(position,1.0);beamPoint=(inverseProjector*world).xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
    fragmentShader:`uniform sampler2D ink;varying vec2 letteringUv;varying vec3 beamPoint;
      void main(){float distance=beamPoint.x-2.32;if(distance<=0.0||distance>=5.5)discard;
      float radius=1.55*distance/5.5;float edge=1.0-smoothstep(radius*0.75,radius,length(beamPoint.yz-vec2(2.26,0.0)));
      vec4 letters=texture2D(ink,letteringUv);gl_FragColor=vec4(letters.rgb*1.35,letters.a*edge*0.95);}`,
  });
  const lettering=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.75),material);
  lettering.name='WallSignatures';lettering.raycast=()=>{};lettering.renderOrder=3;
  // Set once in world space; never parent, billboard or turn this with the lamp.
  lettering.position.set(-5.6,2.26,0);scene.add(lettering);
  const point=new THREE.Vector3();
  return {update(){
    projector.updateWorldMatrix(true,false);
    const inverse=material.uniforms.inverseProjector.value;
    inverse.copy(projector.matrixWorld).invert();
    // Diagnostic: light at the centre of the clue. The shader independently
    // masks every fragment, revealing only the actual illuminated letters.
    point.copy(lettering.position).applyMatrix4(inverse);
    const distance=point.x-2.32;
    if(distance<=0||distance>=5.5)return 0;
    const radius=1.55*distance/5.5;
    return 1-THREE.MathUtils.smoothstep(Math.hypot(point.y-2.26,point.z),radius*.75,radius);
  }};
}
