import * as THREE from 'three';
import {RibbonPhysics} from './ribbon-physics.js';
import {FILM_LAYOUT as layout} from './film-layout.js';
import {createFilmTopology} from './film-surface.js';

// One continuous grey backing and signature, independent of front photo UVs.
export function withGreyBack(material,signature){
  material.onBeforeCompile=shader=>{
    shader.uniforms.filmBackColor={value:new THREE.Color(0x454b51)};
    shader.uniforms.filmSignature={value:signature};
    shader.vertexShader='attribute vec2 filmUv; varying vec2 vFilmBackUv;\n'+shader.vertexShader.replace('#include <begin_vertex>','#include <begin_vertex>\nvFilmBackUv = vec2(1.0-filmUv.x,1.0-filmUv.y);');
    shader.fragmentShader='uniform vec3 filmBackColor; uniform sampler2D filmSignature; varying vec2 vFilmBackUv;\n'+shader.fragmentShader.replace('#include <opaque_fragment>','if (!gl_FrontFacing) { vec4 ink = texture2D(filmSignature,vFilmBackUv); outgoingLight = mix(filmBackColor,ink.rgb,ink.a); }\n#include <opaque_fragment>');
  };
  material.customProgramCacheKey=()=> 'signed-grey-film-back-v2';
  return material;
}

export function createFilm(parent,projectCount,signature){
  const physics=new RibbonPhysics({width:layout.width,length:layout.length});
  const pattern=document.createElement('canvas');pattern.width=256;pattern.height=64;
  const ctx=pattern.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,256,64);
  ctx.fillStyle='black';ctx.fillRect(11,13,13,34);ctx.fillRect(232,13,13,34);
  const holes=new THREE.CanvasTexture(pattern);holes.wrapT=THREE.RepeatWrapping;holes.repeat.y=32;
  holes.anisotropy=4;
  const material=withGreyBack(new THREE.MeshStandardMaterial({color:0x33373c,metalness:.15,roughness:.85,side:THREE.DoubleSide,alphaMap:holes,alphaTest:.5}),signature);
  const topology=createFilmTopology(physics,layout,projectCount),{frames,samples}=topology;
  const geometry=new THREE.BufferGeometry();
  geometry.setAttribute('position',new THREE.BufferAttribute(new Float32Array(samples.length/2*3),3).setUsage(THREE.DynamicDrawUsage));
  geometry.setAttribute('uv',new THREE.BufferAttribute(topology.uv,2));
  geometry.setAttribute('filmUv',new THREE.BufferAttribute(new Float32Array(samples),2));geometry.setIndex(topology.indices);
  topology.groups.forEach(g=>geometry.addGroup(g.start,g.count,g.materialIndex));
  const ribbon=new THREE.Mesh(geometry,[material,...frames.map(()=>new THREE.MeshBasicMaterial({side:THREE.DoubleSide}))]);
  ribbon.name='ContinuousPhotoFilm';ribbon.frustumCulled=false;parent.add(ribbon);
  function updateGeometry(){
    const p=geometry.attributes.position;
    for(let i=0;i<samples.length;i+=2)physics.sample(samples[i],samples[i+1],p.array,i/2*3);
    geometry.computeVertexNormals();p.needsUpdate=true;geometry.computeBoundingSphere();
  }
  return {physics,frames,ribbon,updateGeometry};
}
