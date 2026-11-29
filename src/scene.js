import * as THREE from 'three';
import {RoomEnvironment} from 'three/addons/environments/RoomEnvironment.js';
import {createFilm,withGreyBack} from './film.js';
import {createFilmContact} from './film-contact.js';
import {createFilmSignature,createBeamSignatureTexture,FILM_SIGNATURE,BEAM_SIGNATURE} from './film-signature.js';
import {createBeamSignature} from './beam-signature.js';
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
  const signature=await createFilmSignature();container.dataset.backSignature=FILM_SIGNATURE;
  container.dataset.beamSignature=BEAM_SIGNATURE;
  const beamSignatures=createBeamSignature(scene,model,camera,createBeamSignatureTexture());
  const film=createFilm(scene,panes.length,signature),{frames,physics}=film;
  const inversePivot=new THREE.Matrix4();
  const anchor=new THREE.Matrix4(),attachment=new THREE.Matrix4().makeTranslation(layout.centerX,1.4,layout.depth);
  pivot.rotation.set(.07,-.35,0);pivot.updateMatrixWorld(true);
  // World-space particles retain their inertia as the projector turns.
  anchor.multiplyMatrices(pivot.matrixWorld,attachment);physics.setAnchorTransform(anchor.elements);physics.reset();film.updateGeometry();
  inversePivot.copy(pivot.matrixWorld).invert();
  const collide=createFilmContact(physics,inversePivot);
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
        t.anisotropy=4;t.userData.baseRepeat=t.repeat.clone();t.userData.baseOffset=t.offset.clone();t.needsUpdate=true;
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
    frames[i].material=withGreyBack(new THREE.MeshBasicMaterial({map:texture,side:THREE.DoubleSide}),signature);film.ribbon.material[i+1]=frames[i].material;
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
    const x=[],y=[];
    for(const [u,v] of [[frame.u0,frame.v0],[frame.u1,frame.v0],[frame.u0,frame.v1],[frame.u1,frame.v1]]){
      const point=[0,0,0];physics.sample(u,v,point);
      projected.fromArray(point).project(camera);
      x.push((projected.x+1)*container.clientWidth/2);y.push((1-projected.y)*container.clientHeight/2);
    }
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
    const hit=ray.intersectObjects([film.ribbon,model],true)[0];
    if(!hit||hit.object!==film.ribbon)return undefined;
    hit.project=hit.face.materialIndex>0?hit.face.materialIndex-1:undefined;return hit;
  }
  container.addEventListener('pointerdown',e=>{
    if(e.button!==0)return;
    resume();
    const hit=pick(e);
    down={x:e.clientX,y:e.clientY,yaw:targetYaw,pitch:targetPitch,hit};moved=false;dragging=true;spinEnd=null;
    if(hit){
      const index=physics.nearest(hit.point);
      if(index>=physics.anchors.length/3){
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
            grab={index:down.grabIndex,point:grabPoint.toArray()};
          }
        }else{
          targetYaw=down.yaw+dx*.006;targetPitch=THREE.MathUtils.clamp(down.pitch+dy*.003,-.22,.22);
        }
      }
      container.style.cursor=moved?'grabbing':'grab';return;
    }
    if(e.pointerType==='touch')return;
    const hit=pick(e),i=hit?.project;
    container.style.cursor=i===undefined?'grab':'pointer';
    if(i===undefined)callbacks.onLeave?.();else preview(i,{hover:true,x:e.clientX,y:e.clientY});
  });
  function release(){grab=null;down=null;dragging=false;container.style.cursor='grab';}
  container.addEventListener('pointerup',e=>{
    if(!down)return;
    if(!moved){const i=pick(e)?.project;if(i!==undefined)preview(i,{hover:false});}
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
    accumulator+=dt;
    while(accumulator>=fixedStep){
      // Move the pins at the solver's 120 Hz rather than jumping a whole
      // display frame. This preserves the loose motion without harsh jerks.
      const blend=1-Math.exp(-fixedStep*10);
      yaw+=THREE.MathUtils.clamp((targetYaw-yaw)*blend,-fixedStep*4,fixedStep*4);
      pitch+=THREE.MathUtils.clamp((targetPitch-pitch)*blend,-fixedStep,fixedStep);
      pivot.rotation.set(pitch,yaw,0);pivot.updateMatrixWorld(true);
      inversePivot.copy(pivot.matrixWorld).invert();
      anchor.multiplyMatrices(pivot.matrixWorld,attachment);physics.setAnchorTransform(anchor.elements);
      simulationTime+=fixedStep;physics.step(fixedStep,simulationTime,{grab,collide});accumulator-=fixedStep;
    }
    frames.forEach((frame,i)=>{
      const goal=active===i?1:0;
      frame.selection=reduced.matches?goal:frame.selection+(goal-frame.selection)*(1-Math.exp(-dt*16));
      const texture=frame.material.map,base=texture?.userData.baseRepeat,offset=texture?.userData.baseOffset;
      if(base&&offset){
        texture.repeat.copy(base).multiplyScalar(1/(1+frame.selection*.055));
        texture.offset.copy(offset);
        texture.offset.x+=(base.x-texture.repeat.x)/2;texture.offset.y+=(base.y-texture.repeat.y)/2;
      }
    });
    container.dataset.photoZoom=frames.map(f=>(1+f.selection*.055).toFixed(4)).join(',');
    film.updateGeometry();container.dataset.beamReveal=beamSignatures.update().toFixed(4);renderer.render(scene,camera);
    callbacks.onLayouts?.(frames.map(frameLayout));
    if(!reduced.matches)model.userData.animate?.(dt);
    container.dataset.reelAngle=model.userData.reels[0].rotation.z.toFixed(4);
    // Read-only diagnostics for checking the live simulation without a test hook.
    container.dataset.filmTip=Array.from(physics.positions.slice(-3),n=>n.toFixed(3)).join(',');
    container.dataset.filmHeld=String(Boolean(grab));
  });
  document.querySelector('#loading').hidden=true;
  return {select(i){active=Number.isInteger(i)&&i>=0&&i<frames.length?i:-1;container.dataset.activePane=active<0?'':String(active);},preview,pause,resume,clearSelection,resize,spin(){clearSelection();if(reduced.matches){targetYaw+=Math.PI*2;yaw=targetYaw;}else spinEnd={from:targetYaw,start:performance.now(),duration:3800};},reset(){clearSelection();spinEnd=null;targetYaw=yaw=-.35;targetPitch=pitch=.07;release();pivot.rotation.set(.07,-.35,0);pivot.updateMatrixWorld(true);anchor.multiplyMatrices(pivot.matrixWorld,attachment);physics.setAnchorTransform(anchor.elements);inversePivot.copy(pivot.matrixWorld).invert();physics.reset();film.updateGeometry();}};
}
