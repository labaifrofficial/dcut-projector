// Position-based cloth: Verlet integration + stretch, shear and bend constraints.
// World-space particles keep their momentum while the camera/attachment rotates.
// Fixed 120 Hz steps are driven by the renderer; no animation is baked into vertices.
export class RibbonPhysics {
  constructor({cols=6,rows=48,width=2.15,length=6.25}={}) {
    Object.assign(this,{cols,rows,width,length});
    this.count=(cols+1)*(rows+1);
    this.positions=new Float64Array(this.count*3);
    this.previous=new Float64Array(this.count*3);
    this.anchors=new Float64Array((cols+1)*2*3);
    this.weights=new Float64Array(this.count).fill(1);
    this.weights.fill(0,0,(cols+1)*2);
    this.constraints=[];
    const add=(a,b,rest,stiffness)=>this.constraints.push([a*3,b*3,rest,stiffness]);
    const dx=width/cols,dy=length/rows;
    for(let r=0;r<=rows;r++) for(let c=0;c<=cols;c++) {
      const i=r*(cols+1)+c;
      if(c<cols)add(i,i+1,dx,1);
      if(r<rows)add(i,i+cols+1,dy,1);
      if(r<rows&&c<cols){add(i,i+cols+2,Math.hypot(dx,dy),.95);add(i+1,i+cols+1,Math.hypot(dx,dy),.95);}
      if(r<rows-1)add(i,i+2*(cols+1),dy*2,.5);
      if(c<cols-1)add(i,i+2,dx*2,.65);
    }
    this.matrix=[1,0,0,0,0,1,0,0,0,0,1,0,0,0,0,1];
    this.reset();
  }
  transform(x,y,z,out,i){
    const m=this.matrix;
    out[i]=m[0]*x+m[4]*y+m[8]*z+m[12];
    out[i+1]=m[1]*x+m[5]*y+m[9]*z+m[13];
    out[i+2]=m[2]*x+m[6]*y+m[10]*z+m[14];
  }
  setAnchorTransform(matrix){
    this.matrix=matrix;
    for(let r=0;r<2;r++)for(let c=0;c<=this.cols;c++)this.transform((c/this.cols-.5)*this.width,-r*this.length/this.rows,0,this.anchors,(r*(this.cols+1)+c)*3);
  }
  reset(){
    this.setAnchorTransform(this.matrix);
    for(let r=0;r<=this.rows;r++)for(let c=0;c<=this.cols;c++) {
      const t=r/this.rows;
      this.transform((c/this.cols-.5)*this.width,-t*this.length,.025*Math.sin(t*Math.PI*2)*t,this.positions,(r*(this.cols+1)+c)*3);
    }
    this.pin();this.previous.set(this.positions);
  }
  pin(){this.positions.set(this.anchors,0);}
  impulse(x=.18,y=0,z=.25){
    for(let i=this.anchors.length;i<this.positions.length;i+=3){
      const t=Math.floor(i/3/(this.cols+1))/this.rows;
      this.previous[i]-=x*t/120;this.previous[i+1]-=y*t/120;this.previous[i+2]-=z*t/120;
    }
  }
  step(dt,time,{grab=null,collide=null}={}) {
    const p=this.positions,old=this.previous,weights=this.weights;
    const damping=Math.pow(.95,dt*120),dt2=dt*dt;
    for(let i=this.anchors.length;i<p.length;i+=3) {
      const x=p[i],y=p[i+1],z=p[i+2];
      // Bound extreme pointer throws before constraint projection.
      p[i]+=Math.max(-.035,Math.min(.035,(x-old[i])*damping));
      p[i+1]+=Math.max(-.035,Math.min(.035,(y-old[i+1])*damping))-9.81*dt2;
      p[i+2]+=Math.max(-.035,Math.min(.035,(z-old[i+2])*damping));
      old[i]=x;old[i+1]=y;old[i+2]=z;
    }
    for(let pass=0;pass<8;pass++) {
      this.pin();
      if(collide&&pass%2===0)for(let i=this.anchors.length;i<p.length;i+=3)collide(p,i);
      if(grab){const i=grab.index*3;p[i]=grab.point[0];p[i+1]=grab.point[1];p[i+2]=grab.point[2];}
      for(let j=0;j<this.constraints.length;j++){
        const constraint=this.constraints[j],a=constraint[0],b=constraint[1],rest=constraint[2],k=constraint[3];
        const wa=weights[a/3],wb=weights[b/3],w=wa+wb;if(!w)continue;
        const x=p[b]-p[a],y=p[b+1]-p[a+1],z=p[b+2]-p[a+2];
        const d=Math.hypot(x,y,z);if(d<1e-9)continue;
        const correction=(d-rest)/d*k/w;
        p[a]+=x*correction*wa;p[a+1]+=y*correction*wa;p[a+2]+=z*correction*wa;
        p[b]-=x*correction*wb;p[b+1]-=y*correction*wb;p[b+2]-=z*correction*wb;
      }
    }
    this.pin();
  }
  sample(u,v,out,offset=0){
    const x=Math.max(0,Math.min(1,u))*this.cols,y=Math.max(0,Math.min(1,v))*this.rows;
    const c=Math.min(this.cols-1,Math.floor(x)),r=Math.min(this.rows-1,Math.floor(y)),tx=x-c,ty=y-r;
    const a=(r*(this.cols+1)+c)*3,b=a+3,d=a+(this.cols+1)*3,e=d+3,p=this.positions;
    for(let k=0;k<3;k++)out[offset+k]=(p[a+k]*(1-tx)+p[b+k]*tx)*(1-ty)+(p[d+k]*(1-tx)+p[e+k]*tx)*ty;
    return out;
  }
  nearest(point){
    let best=-1,distance=Infinity;
    for(let i=this.anchors.length;i<this.positions.length;i+=3){
      const d=(this.positions[i]-point.x)**2+(this.positions[i+1]-point.y)**2+(this.positions[i+2]-point.z)**2;
      if(d<distance){distance=d;best=i/3;}
    }
    return best;
  }
}
