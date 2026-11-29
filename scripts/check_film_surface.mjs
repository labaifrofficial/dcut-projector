import assert from 'node:assert/strict';
import {RibbonPhysics} from '../src/ribbon-physics.js';
import {FILM_LAYOUT} from '../src/film-layout.js';
import {createFilmTopology} from '../src/film-surface.js';
import {createFilmContact} from '../src/film-contact.js';
import {Matrix4,Vector3} from 'three';
const physics=new RibbonPhysics(FILM_LAYOUT),surface=createFilmTopology(physics,FILM_LAYOUT,4);
assert.equal(surface.groups.length,5);
assert.equal(surface.indices.length,surface.samples.length/2/4*6);
assert.ok(surface.uv.every(n=>n>=-1e-6&&n<=1+1e-6));
let area=0;
for(let n=0;n<surface.samples.length;n+=8)area+=(surface.samples[n+2]-surface.samples[n])*(surface.samples[n+5]-surface.samples[n+1]);
assert.ok(Math.abs(area-1)<1e-10,'Every part of the ribbon must be covered exactly once');
const vertexMaterials=new Map();
for(const group of surface.groups)for(let n=group.start;n<group.start+group.count;n++){
 const v=surface.indices[n],key=`${surface.samples[v*2]},${surface.samples[v*2+1]}`;
 if(!vertexMaterials.has(key))vertexMaterials.set(key,new Set());vertexMaterials.get(key).add(group.materialIndex);
}
const shared=[...vertexMaterials].filter(([,materials])=>materials.size>1);
assert.ok(shared.length>20,'Photo borders must share samples with the surrounding film');
const h=1/120,point=[0,0,0],collide=createFilmContact(physics,new Matrix4(),0);let maxSeamGap=0,minArea=Infinity;
for(let step=0;step<1200;step++){
 const index=(2+step%47)*(physics.cols+1)+step%7;
 const origin=[(index%7/6-.5)*physics.width,-Math.floor(index/7)/48*physics.length,0];
 const grab=step%240<120?{index,point:[origin[0]+.23*Math.sin(step*.13),origin[1]+.23*Math.cos(step*.11),.23*Math.sin(step*.07)]}:null;
 physics.step(h,step*h,{grab,collide});assert.ok(physics.positions.every(Number.isFinite));
 if(step%30===0){
  const seen=new Map(),positions=[];
  for(let v=0;v<surface.samples.length;v+=2){
   physics.sample(surface.samples[v],surface.samples[v+1],point);positions.push(...point);
   const key=`${surface.samples[v]},${surface.samples[v+1]}`;
   if(seen.has(key))maxSeamGap=Math.max(maxSeamGap,Math.hypot(...point.map((x,i)=>x-seen.get(key)[i])));else seen.set(key,[...point]);
  }
  for(let i=0;i<surface.indices.length;i+=3){
   const [a,b,c]=surface.indices.slice(i,i+3).map(v=>positions.slice(v*3,v*3+3));
   const u=b.map((v,k)=>v-a[k]),v=c.map((v,k)=>v-a[k]);
   minArea=Math.min(minArea,Math.hypot(u[1]*v[2]-u[2]*v[1],u[2]*v[0]-u[0]*v[2],u[0]*v[1]-u[1]*v[0])/2);
  }
 }
}
assert.equal(maxSeamGap,0,'No gaps between photo and strip surfaces under pulling');
assert.ok(minArea>1e-9,'No collapsed triangles under repeated bounded pulls');
assert.deepEqual([...physics.positions.slice(0,physics.anchors.length)],[...physics.anchors]);
console.log(JSON.stringify({passed:true,sharedBorderSamples:shared.length,maxSeamGap,minTriangleArea:minArea,stressSteps:1200}));

// Rotation must excite free cloth, not carry it as a rigid slab.
const moving=new RibbonPhysics(FILM_LAYOUT),projector=new Matrix4(),inverse=new Matrix4();
const attachment=new Matrix4().makeTranslation(0,1.4,FILM_LAYOUT.depth),anchor=new Matrix4();
const contact=createFilmContact(moving,inverse),rigid=new Vector3();
let peakLag=0;
for(let step=0;step<360;step++){
 const angle=step<180?step*h*2.1:180*h*2.1;
 projector.makeRotationY(angle);inverse.copy(projector).invert();
 anchor.multiplyMatrices(projector,attachment);moving.setAnchorTransform(anchor.elements);
 if(step===0)moving.reset();moving.step(h,step*h,{collide:contact});
 rigid.set(moving.width/2,-moving.length,0).applyMatrix4(anchor);
 peakLag=Math.max(peakLag,rigid.distanceTo(new Vector3().fromArray(moving.positions,moving.positions.length-3)));
 assert.ok(moving.positions.every(Number.isFinite));
}
assert.ok(peakLag>.15,`Film should bend independently during a turn: ${peakLag}`);
for(let step=0;step<1200;step++)moving.step(h,step*h,{collide:contact});
const settled=moving.positions.slice();for(let step=0;step<240;step++)moving.step(h,step*h,{collide:contact});
const drift=Math.max(...moving.positions.map((v,i)=>Math.abs(v-settled[i])));
// Two centimeters across a 6.25-unit sheet is below one screen pixel here;
// allow natural cloth relaxation instead of demanding a rigid resting pose.
assert.ok(drift<.02,`Film should recover and settle after turning: ${drift}`);
const bottomY=Math.min(...moving.positions.filter((_,i)=>i%3===1));
assert.ok(1.4-bottomY>moving.length*.9,'The film must hang down again rather than remain crumpled at the outlet');
assert.deepEqual([...moving.positions.slice(0,moving.anchors.length)],[...moving.anchors]);
console.log(JSON.stringify({worldSpaceMotion:true,peakLag,idleDriftAfterRotation:drift,passed:true}));
// Repeat a full turn and a reverse turn at the maximum input angular speed.
for(const direction of [1,-1]){
 const start=projector.clone(),rotation=new Matrix4();
 for(let step=1;step<=240;step++){
  rotation.makeRotationY(direction*Math.min(Math.PI*2,step*h*4));projector.multiplyMatrices(rotation,start);
  inverse.copy(projector).invert();anchor.multiplyMatrices(projector,attachment);moving.setAnchorTransform(anchor.elements);
  moving.step(h,step*h,{collide:contact});assert.ok(moving.positions.every(Number.isFinite));
 }
 for(let step=0;step<1200;step++)moving.step(h,step*h,{collide:contact});
 const lowest=Math.min(...moving.positions.filter((_,i)=>i%3===1));
 assert.ok(1.4-lowest>moving.length*.9,'A full turn must not leave the film trapped at the projector');
 assert.deepEqual([...moving.positions.slice(0,moving.anchors.length)],[...moving.anchors]);
}
console.log(JSON.stringify({fullTurnRecovery:true,reverseTurnRecovery:true,passed:true}));
