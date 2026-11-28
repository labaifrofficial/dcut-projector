import assert from 'node:assert/strict';
import {RibbonPhysics} from '../src/ribbon-physics.js';
const h=1/120,p=new RibbonPhysics();
function advance(n,start=0,options={}){for(let i=0;i<n;i++)p.step(h,start+i*h,options);}
function delta(a,b){let max=0;for(let i=0;i<a.length;i++)max=Math.max(max,Math.abs(a[i]-b[i]));return max;}
advance(600);
assert.ok(p.positions.every(Number.isFinite));
assert.deepEqual(Array.from(p.positions.slice(0,p.anchors.length)),Array.from(p.anchors));
const settled=p.positions.slice();advance(240,5);const idleDrift=delta(p.positions,settled);
assert.ok(idleDrift<.005,`Idle movement too large: ${idleDrift}`);
p.impulse();let peak=0;
for(let i=0;i<240;i++){p.step(h,7+i*h);peak=Math.max(peak,delta(p.positions,settled));}
assert.ok(peak>.002&&peak<.25,`Default movement should be subtle: ${peak}`);
advance(360,9);const residual=delta(p.positions,settled);
assert.ok(residual<.02,`Film should settle promptly: ${residual}`);
for(let i=0;i<360;i++){
 const a=Math.sin(i*h)*.35,c=Math.cos(a),s=Math.sin(a);
 p.setAnchorTransform([c,0,-s,0,0,1,0,0,s,0,c,0,0,0,0,1]);p.step(h,i*h);
}
assert.ok(p.positions.every(Number.isFinite));assert.deepEqual(Array.from(p.positions.slice(0,p.anchors.length)),Array.from(p.anchors));
function simulate(fps){const q=new RibbonPhysics();let accumulator=0,time=0;for(let i=0;i<fps;i++){accumulator+=1/fps;while(accumulator+1e-10>=h){time+=h;q.step(h,time);accumulator-=h;}}return q.positions;}
const frameDifference=delta(simulate(30),simulate(60));assert.ok(frameDifference<1e-8);
console.log(JSON.stringify({particles:p.count,constraints:p.constraints.length,idleDrift,defaultImpulseDisplacement:peak,residualAfterSettling:residual,frameDifference,passed:true},null,2));
