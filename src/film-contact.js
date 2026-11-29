import {Vector3} from 'three';

// A contact plane under the housing keeps free cloth out of the mechanism.
// It constrains only penetration, not the film's lateral bend or momentum.
export function createFilmContact(physics,inverseProjector,exitY=1.4){
  const point=new Vector3(),projector=inverseProjector.clone();
  const ceiling=exitY-physics.length/physics.rows*1.7;
  return (positions,i)=>{
    const x=positions[i],y=positions[i+1],z=positions[i+2];
    point.set(x,y,z).applyMatrix4(inverseProjector);
    if(point.y<=ceiling)return;
    point.y=ceiling;
    point.applyMatrix4(projector.copy(inverseProjector).invert());
    positions[i]=point.x;positions[i+1]=point.y;positions[i+2]=point.z;
    // Removing penetration must not store a fresh impulse for the next step.
    physics.previous[i]+=point.x-x;physics.previous[i+1]+=point.y-y;physics.previous[i+2]+=point.z-z;
  };
}
