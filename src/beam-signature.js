import * as THREE from 'three';

// A transparent, readable projection contained by the actual light cone.
export function createBeamSignature(scene,projector,camera,texture){
  const material=new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,depthTest:true,blending:THREE.AdditiveBlending,
    uniforms:{ink:{value:texture},reveal:{value:0},inverseProjector:{value:new THREE.Matrix4()}},
    vertexShader:`uniform mat4 inverseProjector;varying vec2 letteringUv;varying vec3 beamPoint;
      void main(){letteringUv=uv;vec4 world=modelMatrix*vec4(position,1.0);beamPoint=(inverseProjector*world).xyz;gl_Position=projectionMatrix*viewMatrix*world;}`,
    fragmentShader:`uniform sampler2D ink;uniform float reveal;varying vec2 letteringUv;varying vec3 beamPoint;
      void main(){float distance=beamPoint.x-2.32;if(distance<=0.0||distance>=5.5)discard;
      float radius=1.55*distance/5.5;float edge=1.0-smoothstep(radius*0.75,radius,length(beamPoint.yz-vec2(2.26,0.0)));
      vec4 letters=texture2D(ink,letteringUv);gl_FragColor=vec4(letters.rgb*1.35,letters.a*edge*reveal*0.95);}`,
  });
  const lettering=new THREE.Mesh(new THREE.PlaneGeometry(4.2,1.75),material);
  lettering.name='LeftwardBeamSignatures';lettering.raycast=()=>{};lettering.renderOrder=3;scene.add(lettering);
  const origin=new THREE.Vector3(5.6,2.26,0),direction=new THREE.Vector3();
  const right=new THREE.Vector3(),up=new THREE.Vector3(),normal=new THREE.Vector3(),basis=new THREE.Matrix4();
  return {update(){
    projector.updateWorldMatrix(true,false);
    lettering.position.copy(origin).applyMatrix4(projector.matrixWorld);
    material.uniforms.inverseProjector.value.copy(projector.matrixWorld).invert();
    direction.set(1,0,0).transformDirection(projector.matrixWorld);
    // Keep the lettering plane inside the cone, reading left to right when
    // the beam points left. It turns with the projected light, not the page.
    right.copy(direction).negate();up.set(0,1,0).applyQuaternion(camera.quaternion);
    up.addScaledVector(right,-up.dot(right)).normalize();normal.crossVectors(right,up).normalize();
    lettering.quaternion.setFromRotationMatrix(basis.makeBasis(right,up,normal));
    const reveal=THREE.MathUtils.smoothstep(-direction.x,.35,.8);
    material.uniforms.reveal.value=reveal;lettering.visible=reveal>.001;
    return reveal;
  }};
}
