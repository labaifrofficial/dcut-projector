import * as THREE from 'three';
import {RibbonPhysics} from './ribbon-physics.js';
import {FILM_LAYOUT as layout} from './film-layout.js';

export function createFilm(scene,projectCount){
  const physics=new RibbonPhysics({width:layout.width,length:layout.length});
  const pattern=document.createElement('canvas');pattern.width=256;pattern.height=64;
  const ctx=pattern.getContext('2d');ctx.fillStyle='white';ctx.fillRect(0,0,256,64);
  ctx.fillStyle='black';ctx.fillRect(11,13,13,34);ctx.fillRect(232,13,13,34);
  const holes=new THREE.CanvasTexture(pattern);holes.wrapT=THREE.RepeatWrapping;holes.repeat.y=32;
  holes.anisotropy=4;
  const material=new THREE.MeshStandardMaterial({color:0x33373c,metalness:.15,roughness:.85,side:THREE.DoubleSide,alphaMap:holes,alphaTest:.5});
  const patches=[];
  function patch(name,u0,u1,v0,v1,cols,rows,mat,offset=0){
    const geometry=new THREE.BufferGeometry(),count=(cols+1)*(rows+1);
    const positions=new Float32Array(count*3),uv=new Float32Array(count*2),indices=[];
    for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++){
      const i=r*(cols+1)+c;uv[i*2]=c/cols;uv[i*2+1]=1-r/rows;
      if(r<rows&&c<cols){const a=i,b=i+1,d=i+cols+1,e=d+1;indices.push(a,d,b,b,d,e);}
    }
    geometry.setAttribute('position',new THREE.BufferAttribute(positions,3).setUsage(THREE.DynamicDrawUsage));
    geometry.setAttribute('uv',new THREE.BufferAttribute(uv,2));geometry.setIndex(indices);
    const mesh=new THREE.Mesh(geometry,mat);mesh.name=name;mesh.frustumCulled=false;scene.add(mesh);
    patches.push({mesh,u0,u1,v0,v1,cols,rows,offset});return mesh;
  }
  const ribbon=patch('PhysicsFilm',0,1,0,1,physics.cols,physics.rows,material);
  const frames=Array.from({length:projectCount},(_,i)=>{
    const start=(layout.frameTop+i*layout.framePitch)/physics.length,end=start+layout.frameHeight/physics.length;
    const frame=patch(`VideoFrame_0${i+1}`,layout.frameInset,1-layout.frameInset,start,end,8,12,new THREE.MeshBasicMaterial({side:THREE.DoubleSide}),.012);
    frame.userData.project=i;return frame;
  });
  function updateGeometry(){
    for(const {mesh,u0,u1,v0,v1,cols,rows,offset} of patches){
      const g=mesh.geometry,p=g.attributes.position;
      for(let r=0;r<=rows;r++)for(let c=0;c<=cols;c++)physics.sample(u0+(u1-u0)*c/cols,v0+(v1-v0)*r/rows,p.array,(r*(cols+1)+c)*3);
      g.computeVertexNormals();
      if(offset){const n=g.attributes.normal.array;for(let i=0;i<p.array.length;i++)p.array[i]+=n[i]*offset;}
      p.needsUpdate=true;g.computeBoundingSphere();
    }
  }
  return {physics,frames,ribbon,updateGeometry};
}
