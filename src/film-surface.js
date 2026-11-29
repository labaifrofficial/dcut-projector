// One continuous surface. Material boundaries share exactly the same samples,
// so photos cannot intersect a second sheet when the cloth bends or turns.
export function createFilmTopology(physics,layout,count){
  const frames=Array.from({length:count},(_,i)=>({
    u0:layout.frameInset,u1:1-layout.frameInset,
    v0:(layout.frameTop+i*layout.framePitch)/physics.length,
    v1:(layout.frameTop+i*layout.framePitch+layout.frameHeight)/physics.length,
    userData:{project:i},selection:0,
  }));
  const unique=values=>[...new Set(values)].sort((a,b)=>a-b);
  const us=unique([0,1,...Array.from({length:physics.cols+1},(_,i)=>i/physics.cols),...frames.flatMap(f=>[f.u0,f.u1])]);
  const vs=unique([0,1,...Array.from({length:physics.rows+1},(_,i)=>i/physics.rows),...frames.flatMap(f=>[f.v0,f.v1])]);
  const samples=[],uv=[],byMaterial=Array.from({length:count+1},()=>[]);
  for(let r=0;r<vs.length-1;r++)for(let c=0;c<us.length-1;c++){
    const u0=us[c],u1=us[c+1],v0=vs[r],v1=vs[r+1],u=(u0+u1)/2,v=(v0+v1)/2;
    const index=frames.findIndex(f=>u>f.u0&&u<f.u1&&v>f.v0&&v<f.v1),frame=frames[index];
    const first=samples.length/2;
    for(const [x,y] of [[u0,v0],[u1,v0],[u0,v1],[u1,v1]]){
      samples.push(x,y);
      uv.push(frame?(x-frame.u0)/(frame.u1-frame.u0):x,frame?1-(y-frame.v0)/(frame.v1-frame.v0):1-y);
    }
    byMaterial[index+1].push(first,first+2,first+1,first+1,first+2,first+3);
  }
  const indices=[],groups=[];
  byMaterial.forEach((part,materialIndex)=>{groups.push({start:indices.length,count:part.length,materialIndex});indices.push(...part);});
  return {frames,samples:new Float64Array(samples),uv:new Float32Array(uv),indices,groups};
}
