import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createFilm} from './film.js';
import {FILM_LAYOUT as layout} from './film-layout.js';
import {createFilmLeader} from './reel.js';
import {createProjector} from './projector.js';

export async function createScene(container, panes, callbacks={}){
  const reduced=matchMedia('(prefers-reduced-motion: reduce)');
  const renderer=new THREE.WebGLRenderer({antialias:false,alpha:true,powerPreference:'low-power'});
  renderer.setPixelRatio(Math.min(devicePixelRatio,1.25));renderer.setClearColor(0x000000,0);
  renderer.toneMapping=THREE.ACESFilmicToneMapping;renderer.toneMappingExposure=1.05;
  container.append(renderer.domElement);
  const scene=new THREE.Scene(), camera=new THREE.PerspectiveCamera(34,1,.1,100);
  const pmrem=new THREE.PMREMGenerator(renderer), room=new RoomEnvironment();
  const environment=pmrem.fromScene(room,.04);scene.environment=environment.texture;room.dispose();pmrem.dispose();
  scene.add(new THREE.HemisphereLight(0xffffff,0x252b37,2));
  const key=new THREE.DirectionalLight(0xffffff,3);key.position.set(-4,7,8);scene.add(key);
  const rim=new THREE.DirectionalLight(0x8c9db7,1.4);rim.position.set(4,2,-5);scene.add(rim);
  const pivot=new THREE.Group();scene.add(pivot);
  const model=createProjector();pivot.add(model,createFilmLeader({width:layout.width,centerX:layout.centerX,startY:1.49,endY:1.4,twist:0,depth:layout.depth}));
  const film=createFilm(scene,panes.length),{frames,physics}=film;
  const inversePivot=new THREE.Matrix4();
  const anchor=new THREE.Matrix4(),attachment=new THREE.Matrix4().makeTranslation(layout.centerX,1.4,layout.depth);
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
  let active=-1;
  panes.forEach((p,i)=>{
    let texture;
    if(p.image){
      texture=new THREE.TextureLoader().load(p.image,t=>{
        const aspect=t.image.width/t.image.height,paneAspect=(layout.width*(1-2*layout.frameInset))/layout.frameHeight;
        if(aspect>paneAspect)t.repeat.x=paneAspect/aspect;else t.repeat.y=aspect/paneAspect;
        t.repeat.multiplyScalar(1/(p.zoom||1));
        const focal=p.focal||{x:.5,y:.65};
        t.offset.set(Math.max(0,Math.min(1-t.repeat.x,focal.x-t.repeat.x/2)),Math.max(0,Math.min(1-t.repeat.y,focal.y-t.repeat.y/2)));
        t.anisotropy=4;t.needsUpdate=true;
      });
    }
    else{
      // A neutral DCUT title card while the portrait photographs are pending.
      const card=document.createElement('canvas');card.width=640;card.height=360;
      const ctx=card.getContext('2d');const fill=ctx.createLinearGradient(0,0,640,360);fill.addColorStop(0,'#273b4c');fill.addColorStop(1,'#111920');
      ctx.fillStyle=fill;ctx.fillRect(0,0,640,360);ctx.strokeStyle='#6e9bb940';ctx.strokeRect(24,24,592,312);
      ctx.fillStyle='#a8c9df';ctx.font='900 136px Arial';ctx.textAlign='center';ctx.fillText('DCUT',320,207);
      ctx.fillStyle='#7197b1';ctx.font='18px monospace';ctx.fillText(p.caption,320,265);texture=new THREE.CanvasTexture(card);
    }
    texture.colorSpace=THREE.SRGBColorSpace;
    frames[i].material=new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide});frames[i].userData.project=i;
  });
  function pause(){}
  function resume(){}
  function clearSelection(){active=-1;container.dataset.activePane='';}
  function preview(i,activation){
    if(i<0||i>=frames.length)return;
    active=i;container.dataset.activePane=String(i);callbacks.onSelect?.(i,activation);
  }
  const projected=new THREE.Vector3();
  function frameLayout(frame){
    const p=frame.geometry.attributes.position;
    const ids=[0,8,108,116],x=[],y=[];
    for(const i of ids){projected.fromBufferAttribute(p,i).project(camera);x.push((projected.x+1)*container.clientWidth/2);y.push((1-projected.y)*container.clientHeight/2);}
    return {cx:(Math.min(...x)+Math.max(...x))/2,cy:(Math.min(...y)+Math.max(...y))/2,right:Math.max(...x),left:Math.min(...x),top:Math.min(...y),bottom:Math.max(...y)};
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
    resume();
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
        if(!moved){moved=true;clearSelection();callbacks.onMotionStart?.();}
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
    if(i===undefined)callbacks.onLeave?.();else preview(i,{hover:true,x:e.clientX,y:e.clientY});
  });
  function release(){grab=null;down=null;dragging=false;container.style.cursor='grab';}
  container.addEventListener('pointerup',e=>{
    if(!down)return;
    if(!moved){const i=pick(e)?.object.userData.project;if(i!==undefined)preview(i,{hover:false});}
    release();
  });
  container.addEventListener('pointercancel',()=>{release();callbacks.onLeave?.();});
  container.addEventListener('lostpointercapture',release);
  container.addEventListener('pointerleave',()=>{if(!dragging)callbacks.onLeave?.();});
  window.addEventListener('keydown',e=>{if(e.key==='Escape'){release();clearSelection();}});
  document.addEventListener('visibilitychange',()=>{if(document.hidden){release();pause();}else resume();});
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
    callbacks.onLayouts?.(frames.map(frameLayout));
    if(!reduced.matches)model.userData.animate?.(dt);
    container.dataset.reelAngle=model.userData.reels[0].rotation.z.toFixed(4);
    // Read-only diagnostics for checking the live simulation without a test hook.
    container.dataset.filmTip=Array.from(physics.positions.slice(-3),n=>n.toFixed(3)).join(',');
    container.dataset.filmHeld=String(Boolean(grab));
  });
  document.querySelector('#loading').hidden=true;
  return {preview,pause,resume,clearSelection,resize,spin(){clearSelection();if(reduced.matches){targetYaw+=Math.PI*2;yaw=targetYaw;}else spinEnd={from:targetYaw,start:performance.now(),duration:3800};},reset(){clearSelection();spinEnd=null;targetYaw=yaw=-.35;targetPitch=pitch=.07;release();pivot.rotation.set(.07,-.35,0);pivot.updateMatrixWorld(true);anchor.multiplyMatrices(pivot.matrixWorld,attachment);physics.setAnchorTransform(anchor.elements);physics.reset();film.updateGeometry();}};
}
