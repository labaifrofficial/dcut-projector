import * as THREE from 'three';
import {createReel} from './reel.js';

// Retro desktop cinema projector. The film solver and attachment stay unchanged.
export function createProjector(){
  const projector=new THREE.Group();projector.name='DCUT_FilmProjector';
  const shell=new THREE.MeshStandardMaterial({color:0x42484e,metalness:.3,roughness:.85,flatShading:true});
  const trim=new THREE.MeshStandardMaterial({color:0x929b9e,metalness:.35,roughness:.7,flatShading:true});
  const black=new THREE.MeshStandardMaterial({color:0x101318,metalness:.1,roughness:.95,flatShading:true});
  const glass=new THREE.MeshStandardMaterial({color:0x365366,emissive:0x10242f,emissiveIntensity:.4,metalness:.4,roughness:.28,flatShading:true});
  function box(name,p,size,material){const m=new THREE.Mesh(new THREE.BoxGeometry(...size),material);m.name=name;m.position.set(...p);projector.add(m);return m;}
  function cylinder(name,p,r,length,material,axis='z',segments=16){
    const m=new THREE.Mesh(new THREE.CylinderGeometry(r,r,length,segments),material);m.name=name;m.position.set(...p);
    if(axis==='z')m.rotation.x=Math.PI/2;if(axis==='x')m.rotation.z=Math.PI/2;
    projector.add(m);return m;
  }
  // A chamfered casting rather than a camera body or freestanding reel.
  const outline=new THREE.Shape(),w=1.4,h=.85,b=.12;
  outline.moveTo(-w+b,-h);outline.lineTo(w-b,-h);outline.lineTo(w,-h+b);outline.lineTo(w,h-b);outline.lineTo(w-b,h);outline.lineTo(-w+b,h);outline.lineTo(-w,h-b);outline.lineTo(-w,-h+b);outline.closePath();
  const body=new THREE.Mesh(new THREE.ExtrudeGeometry(outline,{depth:1.3,steps:1,bevelEnabled:false}),shell);
  body.name='ProjectorHousing';body.position.set(0,2.35,-.65);projector.add(body);
  box('FrontAccessPanel',[-.12,2.38,.68],[2.3,1.35,.09],shell);
  box('LowerTrim',[0,1.55,.04],[2.58,.12,1.39],trim);
  box('FilmExitSlot',[.35,1.46,.04],[2.2,.1,.3],black);
  // The two ordinary reels sit on top, linked to the housing by short arms.
  const reels=[];
  for(const [x,y] of [[-.8,3.94],[.82,3.94]]){
    box('ReelSupport',[x,3.32,-.14],[.16,.55,.25],trim);
    const reel=createReel();reel.scale.setScalar(.47);reel.position.set(x,y,0);projector.add(reel);reels.push(reel);
  }
  // Lens projects sideways from the lamp housing, a recognizable projector profile.
  box('LensMount',[1.45,2.26,0],[.24,.86,.94],black);
  cylinder('FocusBarrel',[1.76,2.26,0],.39,.51,black,'x');
  for(const x of [1.56,1.7,1.84,1.98])cylinder('FocusRidge',[x,2.26,0],.42,.045,trim,'x');
  cylinder('LensHood',[2.12,2.26,0],.47,.22,shell,'x');
  cylinder('LensBezel',[2.25,2.26,0],.43,.04,trim,'x');
  cylinder('ProjectionGlass',[2.28,2.26,0],.35,.025,glass,'x');
  cylinder('OpticalCenter',[2.3,2.26,0],.17,.015,black,'x');
  // Vent grille, feed rollers and mechanical controls on the front face.
  for(let i=0;i<7;i++)box('CoolingVent',[-.8+i*.18,2.68,.747],[.075,.43,.025],black);
  cylinder('AdvanceKnob',[.79,2.12,.81],.22,.19,black);
  cylinder('KnobCap',[.79,2.12,.92],.13,.035,trim);
  box('KnobIndex',[.79,2.2,.945],[.025,.12,.01],black);
  const indicator=new THREE.MeshStandardMaterial({color:0xac4039,emissive:0x792119,emissiveIntensity:.5,roughness:.8});
  cylinder('PowerLamp',[1.03,2.82,.75],.065,.04,indicator);
  for(const x of [-1.05,1.05])for(const y of [1.86,2.89])cylinder('PanelBolt',[x,y,.754],.04,.025,trim,'z',8);
  cylinder('FeedRoller',[.48,3.17,.76],.11,.12,trim);
  cylinder('FeedRoller',[-.28,3.17,.76],.11,.12,trim);
  cylinder('RearMotor',[0,2.3,-.82],.52,.34,black);
  box('LeftFoot',[-1.15,1.34,0],[.38,.28,1.6],black);
  box('RightFoot',[1.14,1.34,0],[.38,.28,1.6],black);
  // Small nearest-filtered four-color maker's plate, consistent with the reels.
  const label=document.createElement('canvas');label.width=128;label.height=32;
  const c=label.getContext('2d');c.fillStyle='#111519';c.fillRect(0,0,128,32);c.font='bold 23px monospace';c.textBaseline='middle';
  ['#e44c6d','#8175da','#54b4c4','#d3b45c'].forEach((color,i)=>{c.fillStyle=color;c.fillText('DCUT'[i],21+i*22,17);});
  const texture=new THREE.CanvasTexture(label);texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;texture.colorSpace=THREE.SRGBColorSpace;
  const plate=new THREE.Mesh(new THREE.PlaneGeometry(.95,.24),new THREE.MeshBasicMaterial({map:texture}));plate.position.set(-.43,2.04,.748);projector.add(plate);
  // Constant projector lamp and a soft cone of light; no flicker or extra film force.
  const lightMaterial=new THREE.MeshBasicMaterial({color:0xd8edff,toneMapped:false});
  projector.getObjectByName('ProjectionGlass').material=lightMaterial;
  projector.getObjectByName('OpticalCenter').material=lightMaterial;
  const beamLength=5.5;
  const beam=new THREE.Mesh(new THREE.ConeGeometry(1.55,beamLength,32,1,true),new THREE.ShaderMaterial({
    transparent:true,depthWrite:false,side:THREE.DoubleSide,blending:THREE.AdditiveBlending,
    vertexShader:`varying float progress;varying vec3 surfaceNormal;varying vec3 viewDirection;
      void main(){progress=1.0-uv.y;vec4 p=modelViewMatrix*vec4(position,1.0);surfaceNormal=normalMatrix*normal;viewDirection=-p.xyz;gl_Position=projectionMatrix*p;}`,
    fragmentShader:`varying float progress;varying vec3 surfaceNormal;varying vec3 viewDirection;
      void main(){float edge=pow(abs(dot(normalize(surfaceNormal),normalize(viewDirection))),0.8);float fade=pow(1.0-progress,1.7);gl_FragColor=vec4(0.66,0.81,1.0,0.12*edge*fade);}`
  }));
  beam.name='ProjectionBeam';beam.rotation.z=Math.PI/2;beam.position.set(2.32+beamLength/2,2.26,0);beam.raycast=()=>{};projector.add(beam);
  const lamp=new THREE.SpotLight(0xcde6ff,3,9,Math.PI/12,.9,1);lamp.position.set(2.34,2.26,0);
  lamp.target.position.set(8,2.26,0);projector.add(lamp,lamp.target);
  projector.userData.animate=(dt)=>{reels[0].rotation.z-=dt*.14;reels[1].rotation.z-=dt*.11;};
  projector.userData.reels=reels;
  return projector;
}
