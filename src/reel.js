import * as THREE from 'three';

// Low-poly 35 mm-style reel: two pierced flanges, a wound core and a hub.
// Deliberately faceted geometry and nearest-filtered lettering echo the reference.
export function createReel(){
  const reel=new THREE.Group();reel.name='DCUT_FilmReel';
  const dark=new THREE.MeshStandardMaterial({color:0x292d32,roughness:.87,metalness:.35,flatShading:true});
  const edge=new THREE.MeshStandardMaterial({color:0x777d81,roughness:.75,metalness:.4,flatShading:true});
  const core=new THREE.MeshStandardMaterial({color:0x101215,roughness:.97,metalness:.1,flatShading:true});
  const radius=1.52,depth=2.15;
  function polygon(path,x,y,r,n=16,reverse=false){
    for(let i=0;i<=n;i++){
      const a=(reverse?-1:1)*i/n*Math.PI*2,px=x+Math.cos(a)*r,py=y+Math.sin(a)*r;
      if(i===0)path.moveTo(px,py);else path.lineTo(px,py);
    }
  }
  const flange=new THREE.Shape();polygon(flange,0,0,radius,40);
  for(let i=0;i<6;i++){
    const a=i*Math.PI/3,hole=new THREE.Path();polygon(hole,Math.cos(a)*.91,Math.sin(a)*.91,.405,12,true);flange.holes.push(hole);
  }
  const axle=new THREE.Path();polygon(axle,0,0,.2,8,true);flange.holes.push(axle);
  const geometry=new THREE.ExtrudeGeometry(flange,{depth:.1,bevelEnabled:true,bevelThickness:.025,bevelSize:.025,bevelSegments:1,steps:1,curveSegments:1});
  for(const z of [-depth/2-.1,depth/2]){
    const face=new THREE.Mesh(geometry,[dark,edge]);face.position.z=z;reel.add(face);
  }
  const spool=new THREE.Mesh(new THREE.CylinderGeometry(1.28,1.28,depth-.1,40),core);spool.rotation.x=Math.PI/2;reel.add(spool);
  // Concentric rings at each side suggest the layers of wound celluloid.
  for(const z of [-depth/2,depth/2])for(let i=0;i<9;i++){
    const ring=new THREE.Mesh(new THREE.RingGeometry(.42+i*.1,.433+i*.1,40),i%2?dark:core);
    ring.position.z=z;ring.material.side=THREE.DoubleSide;reel.add(ring);
  }
  const hub=new THREE.Mesh(new THREE.CylinderGeometry(.32,.32,depth+.25,12),edge);hub.rotation.x=Math.PI/2;reel.add(hub);
  for(const z of [-depth/2-.16,depth/2+.16]){
    const bolt=new THREE.Mesh(new THREE.CylinderGeometry(.135,.135,.05,8),core);bolt.rotation.x=Math.PI/2;bolt.position.z=z;reel.add(bolt);
  }
  const label=document.createElement('canvas');label.width=128;label.height=32;
  const ctx=label.getContext('2d');ctx.fillStyle='#121416';ctx.fillRect(0,0,128,32);
  ctx.font='bold 24px monospace';ctx.textBaseline='middle';
  ['#e44c6d','#8175da','#54b4c4','#d3b45c'].forEach((color,i)=>{ctx.fillStyle=color;ctx.fillText('DCUT'[i],22+i*22,17);});
  const texture=new THREE.CanvasTexture(label);texture.magFilter=THREE.NearestFilter;texture.minFilter=THREE.NearestFilter;texture.colorSpace=THREE.SRGBColorSpace;
  const sticker=new THREE.Mesh(new THREE.PlaneGeometry(.87,.22),new THREE.MeshBasicMaterial({map:texture}));
  sticker.position.set(0,-1.31,depth/2+.14);reel.add(sticker);
  // A second label on the wound edge remains visible when the reel turns.
  const sideSticker=sticker.clone();sideSticker.position.set(-1.3,0,0);sideSticker.rotation.y=-Math.PI/2;reel.add(sideSticker);
  reel.position.set(.35,3.35,0);
  return reel;
}

export function createFilmLeader({width=2.15,centerX=.35,startY=2.1,endY=1.4,twist=Math.PI/2,depth=0}={}){
  // The wound film leaves the bottom of the spool edge-on and makes a short
  // quarter twist into the vertical, front-facing portfolio ribbon below.
  const rows=24,cols=8,positions=[],indices=[],uv=[];
  for(let r=0;r<=rows;r++){
    const t=r/rows,a=Math.PI/2-twist+t*twist;
    for(let c=0;c<=cols;c++){
      const w=(c/cols-.5)*width;
      positions.push(centerX+w*Math.sin(a),startY+(endY-startY)*t,depth+w*Math.cos(a));uv.push(c/cols,1-t);
      if(r<rows&&c<cols){const i=r*(cols+1)+c;indices.push(i,i+cols+1,i+1,i+1,i+cols+1,i+cols+2);}
    }
  }
  const g=new THREE.BufferGeometry();g.setAttribute('position',new THREE.Float32BufferAttribute(positions,3));g.setAttribute('uv',new THREE.Float32BufferAttribute(uv,2));g.setIndex(indices);g.computeVertexNormals();
  const m=new THREE.MeshStandardMaterial({color:0x292c2d,roughness:.85,metalness:.2,side:THREE.DoubleSide,flatShading:true});
  const leader=new THREE.Mesh(g,m);leader.name='FilmLeader';return leader;
}
