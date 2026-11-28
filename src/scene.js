import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createFilm} from './film.js';
import {createFilmLeader} from './reel.js';
import {createProjector} from './projector.js';

export async function createScene(container, projects){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,.85));renderer.setClearColor(0x000000,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  container.append(renderer.domElement);
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(34,1,.1,100);
  const pmrem=new THREE.PMREMGenerator(renderer), room=new RoomEnvironment();
  const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0x252b37,2));
  const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-4,7,8);scene.add(key);
  const rim=new THREE.DirectionalLight(0x8c9db7,1.4);rim.position.set(4,2,-5);scene.add(rim);
  const pivot=new THREE.Group();scene.add(pivot);
  const model=createProjector();pivot.add(model,createFilmLeader());
  const film=createFilm(scene,projects.length),{frames,physics}=film;
  const inversePivot=new THREE.Matrix4();
  const anchor=new THREE.Matrix4(),attachment=new THREE.Matrix4().makeTranslation(.35,1.4,.05);
  pivot.rotation.set(.07,-.35,0);pivot.updateMatrixWorld(true);
  anchor.multiplyMatrices(pivot.matrixWorld,attachment);physics.setAnchorTransform(anchor.elements);physics.reset();film.updateGeometry();
  // Coarse reel collision volume in the roller's rotating local coordinates.
  const collisionPoint=new THREE.Vector3();
  function collide(p,i){
    collisionPoint.fromArray(p,i).applyMatrix4(inversePivot);
    const dx=collisionPoint.x-.35,dy=collisionPoint.y-3.35,r=Math.hypot(dx,dy);
    if(r<1.32&&Math.abs(collisionPoint.z)<1.1&&r>1e-8){
      collisionPoint.x=.35+dx/r*1.33;collisionPoint.y=3.35+dy/r*1.33;
      collisionPoint.applyMatrix4(pivot.matrixWorld).toArray(p,i);
    }
  }
  const records=projects.map((p,i)=>{
    const texture=new THREE.TextureLoader().load(p.poster);texture.colorSpace=THREE.SRGBColorSpace;texture.flipY=true;
    frames[i].material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});
    frames[i].userData.project=i;
    return {poster:texture,video:null,texture:null,failed:false};
  });
  const label=document.querySelector('#hover-label');let active=-1,playSequence=0;
  function pause(){
    playSequence++;
    records.forEach((r,i)=>{r.video?.pause();frames[i].material.map=r.poster;frames[i].material.needsUpdate=true;});
    active=-1;label.hidden=true;
  }
  function preview(i){
    if(i===active)return;
    pause();active=i;
    label.textContent=`${projects[i].title} · Sample study`;label.hidden=false;
    const r=records[i];if(r.failed){label.textContent+=' · Preview unavailable';return;}
    if(!r.video){
      const v=document.createElement('video');v.muted=true;v.loop=true;v.playsInline=true;v.preload='none';v.src=projects[i].video;
      v.hidden=true;v.dataset.preview=String(i);container.append(v);
      r.video=v;r.texture=new THREE.VideoTexture(v);r.texture.colorSpace=THREE.SRGBColorSpace;r.texture.flipY=true;
      v.addEventListener('error',()=>{r.failed=true;if(active===i){frames[i].material.map=r.poster;label.textContent=`${projects[i].title} · Open to view`;} });
    }
    const seq=++playSequence;
    r.video.play().then(()=>{
      if(seq!==playSequence||active!==i){if(active!==i)r.video.pause();return;}
      frames[i].material.map=r.texture;frames[i].material.needsUpdate=true;
    }).catch(()=>{if(active===i)label.textContent=`${projects[i].title} · Tap to open`;});
  }
  const ray=new THREE.Raycaster(),pointer=new THREE.Vector2();
  const grabPlane=new THREE.Plane(),grabPoint=new THREE.Vector3(),grabOffset=new THREE.Vector3();
  let grab=null,down=null,dragging=false,moved=false,yaw=-.35,pitch=.07,targetYaw=yaw,targetPitch=pitch,spinEnd=null;
  function cast(e){
    const b=renderer.domElement.getBoundingClientRect();pointer.set((e.clientX-b.left)/b.width*2-1,-(e.clientY-b.top)/b.height*2+1);ray.setFromCamera(pointer,camera);
  }
  function pick(e){
    cast(e);
    const hit=ray.intersectObjects([...frames,film.ribbon,model],true)[0];
    return hit&&(hit.object===film.ribbon||Number.isInteger(hit.object.userData.project))?hit:undefined;
  }
  container.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    const hit=pick(e);
    down={x:e.clientX,y:e.clientY,yaw:targetYaw,pitch:targetPitch,hit};moved=false;dragging=true;spinEnd=null;
    if(hit){
      const index=physics.nearest(hit.point);
      if(index>=0){
        const i=index*3;
        grabPlane.setFromNormalAndCoplanarPoint(camera.getWorldDirection(new THREE.Vector3()),hit.point);
        grabOffset.set(physics.positions[i],physics.positions[i+1],physics.positions[i+2]).sub(hit.point);
        down.grabIndex=index;down.grabOrigin=new THREE.Vector3().fromArray(physics.positions,i);
      }
    }
    container.setPointerCapture(e.pointerId);
  });
  container.addEventListener('pointermove',e=>{
    if(down){
      const dx=e.clientX-down.x,dy=e.clientY-down.y;
      if(Math.hypot(dx,dy)>7||moved){
        moved=true;pause();
        if(down.grabIndex!==undefined){
          cast(e);
          if(ray.ray.intersectPlane(grabPlane,grabPoint)){
            grabPoint.add(grabOffset);
            grabPoint.sub(down.grabOrigin).clampLength(0,.4).add(down.grabOrigin);
            // Limit pulls to the ribbon's available length, avoiding unbounded forces.
            const pin=new THREE.Vector3().fromArray(physics.anchors,Math.floor(physics.cols/2)*3);
            grabPoint.sub(pin).clampLength(0,physics.length*.96).add(pin);
            grab={index:down.grabIndex,point:grabPoint.toArray()};
          }
        }else{
          targetYaw=down.yaw+dx*.006;targetPitch=THREE.MathUtils.clamp(down.pitch+dy*.003,-.22,.22);
        }
      }
      container.style.cursor=moved?'grabbing':'grab';return;
    }
    if(e.pointerType==='touch')return;
    const hit=pick(e),i=hit?.object.userData.project;
    container.style.cursor=i===undefined?'grab':'pointer';
    if(i===undefined){if(active!==-1)pause();}else preview(i);
  });
  function release(){grab=null;down=null;dragging=false;container.style.cursor='grab';}
  container.addEventListener('pointerup',e=>{
    if(!down)return;
    if(!moved){const i=pick(e)?.object.userData.project;if(i!==undefined){
      if(e.pointerType==='touch'&&active!==i){preview(i);label.textContent=`${projects[i].title} · Tap again to open`;}
      else location.hash=`/work/${projects[i].slug}`;
    }}release();
  });
  container.addEventListener('pointercancel',()=>{release();pause();});
  container.addEventListener('lostpointercapture',release);
  container.addEventListener('pointerleave',()=>{if(!dragging)pause();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'){release();pause();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){release();pause();}});
  function resize(){
    const w=container.clientWidth,h=container.clientHeight;if(!w||!h)return;
    renderer.setSize(w,h);camera.aspect=w/h;
    // Fit the vertical camera + hanging ribbon, leaving room for a sideways swing.
    const distance=Math.max(6.4,3.2/camera.aspect)/Math.tan(THREE.MathUtils.degToRad(17));
    camera.position.set(0,-.45,distance);camera.lookAt(0,-.45,0);camera.updateProjectionMatrix();
  }
  new ResizeObserver(resize).observe(container);resize();
  let last=0,accumulator=0,simulationTime=0;
  const fixedStep=1/120;
  renderer.setAnimationLoop(now=>{
    if(document.hidden||container.closest('[hidden]')){last=now;accumulator=0;return;}
    const dt=Math.min((now-last)/1000,.05)||.016;last=now;
    if(spinEnd){const t=Math.min((now-spinEnd.start)/spinEnd.duration,1);targetYaw=spinEnd.from+Math.PI*2*(t*t*(3-2*t));if(t===1)spinEnd=null;}
    const blend=1-Math.exp(-dt*10);yaw+=(targetYaw-yaw)*blend;pitch+=(targetPitch-pitch)*blend;
    pivot.rotation.set(pitch,yaw,0);pivot.updateMatrixWorld(true);
    anchor.multiplyMatrices(pivot.matrixWorld,attachment);physics.setAnchorTransform(anchor.elements);inversePivot.copy(pivot.matrixWorld).invert();
    accumulator+=dt;
    while(accumulator>=fixedStep){
      simulationTime+=fixedStep;physics.step(fixedStep,simulationTime,{grab,collide});accumulator-=fixedStep;
    }
    film.updateGeometry();renderer.render(scene,camera);
    // Read-only diagnostics for checking the live simulation without a test hook.
    container.dataset.filmTip=Array.from(physics.positions.slice(-3),n=>n.toFixed(3)).join(',');
    container.dataset.filmHeld=String(Boolean(grab));
  });
  document.querySelector('#loading').hidden=true;
  return {preview,pause,resize,spin(){pause();if(reduced.matches){targetYaw+=Math.PI*2;yaw=targetYaw;}else spinEnd={from:targetYaw,start:performance.now(),duration:3800};},reset(){pause();spinEnd=null;targetYaw=yaw=-.35;targetPitch=pitch=.07;release();pivot.rotation.set(.07,-.35,0);pivot.updateMatrixWorld(true);anchor.multiplyMatrices(pivot.matrixWorld,attachment);physics.setAnchorTransform(anchor.elements);physics.reset();film.updateGeometry();}};
}
