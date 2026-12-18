// Rigid visual attachments for farmer-local hand sockets. Reuses current meshes;
// no inventory, pickup, hit tests, physics, scoring, or tool gameplay.
import {toolMesh} from './tools/tools.js';
import {rectangularBaleMesh} from './hay/hay.js';
import {crateBodyMesh} from './crate/crate.js';

const profile=(label,mode,scale,action,allowed,grips,orientation)=>Object.freeze({
 label,mode,scale,action,allowed:Object.freeze(allowed),grips:grips&&Object.freeze(grips.map(p=>Object.freeze(p))),orientation,
});
export const EQUIPMENT_PREVIEWS=Object.freeze({
 hammer:profile('Hammer','single',.78,'reach',['ready','reach','carry'],null,'hand'),
 bucket:profile('Bucket','single',.48,'ready',['ready','reach','carry'],null,'upright'),
 wateringCan:profile('Watering can','single',.64,'carry',['ready','reach','carry'],null,'upright'),
 bale:profile('Hay bale','pair',.593,'carry',['carry'],[[-.48,-.30,.16],[.48,-.30,.16]],'pair'),
 crate:profile('Produce crate','pair',.646,'carry',['carry'],[[-.44,-.39,.52],[.44,-.39,.52]],'pair'),
});
export function createEquipmentPreview(id,team='neutral'){
 if(!Object.hasOwn(EQUIPMENT_PREVIEWS,id))throw new RangeError('Unknown equipment preview');
 const spec=EQUIPMENT_PREVIEWS[id];
 const mesh=spec.mode==='single'?toolMesh({type:id,team}):id==='bale'?rectangularBaleMesh():crateBodyMesh();
 return {id,...spec,data:mesh.data,grips:spec.grips??[mesh.grip]};
}
const sub=(a,b)=>a.map((v,i)=>v-b[i]);
const add=(a,b)=>a.map((v,i)=>v+b[i]);
const mul=(a,s)=>a.map(v=>v*s);
const norm=v=>Math.hypot(...v);
const unit=v=>{const n=norm(v);if(n<1e-8)throw new RangeError('Degenerate grip direction');return mul(v,1/n);};
const cross=(a,b)=>[a[1]*b[2]-a[2]*b[1],a[2]*b[0]-a[0]*b[2],a[0]*b[1]-a[1]*b[0]];
const midpoint=(a,b)=>mul(add(a,b),.5);
const identity=[[1,0,0],[0,1,0],[0,0,1]];
function rotate(axes,p){return [0,1,2].map(i=>axes[0][i]*p[0]+axes[1][i]*p[1]+axes[2][i]*p[2]);}
// Profiles place a single named grip exactly on a palm. For fixed-size paired
// props, center both grips and align their span to the two palms. The object
// never stretches; return residual errors for later IK or profile tuning.
export function equipmentTransform(equipment,sockets,hand='right'){
 if(!['left','right'].includes(hand))throw new RangeError('Unknown hand');
 const {mode,scale,grips,orientation}=equipment;
 let axes,origin,targets;
 if(mode==='single'){
  const socket=sockets[hand];
  if(orientation==='hand'){
   // The hammer head points forward at rest; use the palm's rotated axes.
   const [x,y,z]=socket.axes;axes=[x,mul(z,-1),y];
  }else axes=hand==='right'?identity:[[-1,0,0],[0,-1,0],[0,0,1]];
  targets=[socket.position];
  origin=sub(targets[0],rotate(axes,mul(grips[0],scale)));
 }else if(mode==='pair'){
  targets=[sockets.left.position,sockets.right.position];
  const x=unit(sub(targets[1],targets[0]));
  // Reference +Z up unless the hands align vertically, then choose +Y.
  const ref=Math.abs(x[2])>.95?[0,1,0]:[0,0,1],y=unit(cross(ref,x)),z=cross(x,y);
  axes=[x,y,z];
  origin=sub(midpoint(...targets),rotate(axes,mul(midpoint(...grips),scale)));
 }else throw new RangeError('Unknown equipment attachment mode');
 const point=p=>add(origin,rotate(axes,mul(p,scale)));
 const gripPositions=grips.map(point);
 const errors=gripPositions.map((p,i)=>norm(sub(p,targets[i])));
 return {origin,axes,scale,gripPositions,errors,point};
}
export function poseEquipmentMesh(equipment,sockets,hand='right',target=new Float32Array(equipment.data.length)){
 if(!(target instanceof Float32Array)||target.length!==equipment.data.length||target.buffer===equipment.data.buffer)
  throw new RangeError('Equipment pose requires a separate matching buffer');
 const transform=equipmentTransform(equipment,sockets,hand);
 const {origin,axes,scale}=transform;
 target.set(equipment.data);
 for(let i=0;i<target.length;i+=6){
  const x=equipment.data[i]*scale,y=equipment.data[i+1]*scale,z=equipment.data[i+2]*scale;
  for(let j=0;j<3;j++)target[i+j]=origin[j]+axes[0][j]*x+axes[1][j]*y+axes[2][j]*z;
 }
 return {data:target,gripPositions:transform.gripPositions,errors:transform.errors};
}
