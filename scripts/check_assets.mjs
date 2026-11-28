import { readFileSync, existsSync } from 'node:fs';
import assert from 'node:assert/strict';
import { projects } from '../src/projects.js';
const b=readFileSync(new URL('../public/models/dcut-camera.glb',import.meta.url));
assert.equal(b.toString('utf8',0,4),'glTF');assert.equal(b.readUInt32LE(4),2);assert.equal(b.readUInt32LE(8),b.length);
const json=JSON.parse(b.toString('utf8',20,20+b.readUInt32LE(12)));
const frames=projects.map((p,i)=>{
 const name=`VideoFrame_0${i+1}`, node=json.nodes.find(n=>n.name===name);assert.ok(node,`${name} missing`);
 const mesh=json.meshes[node.mesh];assert.ok(mesh.primitives[0].attributes.TEXCOORD_0!==undefined,`${name} has no UVs`);
 for(const key of ['video','poster'])assert.ok(existsSync(new URL(`../public${p[key]}`,import.meta.url)),`${p[key]} missing`);
 return {name,project:p.slug,uv:true,media:true};
});
const triangles=json.meshes.reduce((n,m)=>n+m.primitives.reduce((s,p)=>s+(p.indices!==undefined?json.accessors[p.indices].count:json.accessors[p.attributes.POSITION].count)/3,0),0);
console.log(JSON.stringify({glbVersion:2,bytes:b.length,meshes:json.meshes.length,triangles,frames},null,2));
