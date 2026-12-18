import {gatePostsMesh,gateLeafMesh} from '../fence/fence.js';
import {repairMesh} from '../repair/repair.js';

export const GATE_STATES=Object.freeze(['intact','damaged','repaired']);
export const GRANNY_GATE=Object.freeze({gate:Object.freeze([-10,-1.7]),mailbox:Object.freeze([-11.18,-1.45]),width:1.45});
// The open route, posts and mailbox keep stable footprints across visual states.
export const GATE_COLLIDERS=Object.freeze([
 {kind:'circle',x:GRANNY_GATE.gate[0]-GRANNY_GATE.width/2,y:GRANNY_GATE.gate[1],r:.15},
 {kind:'circle',x:GRANNY_GATE.gate[0]+GRANNY_GATE.width/2,y:GRANNY_GATE.gate[1],r:.15},
 {kind:'circle',x:GRANNY_GATE.mailbox[0],y:GRANNY_GATE.mailbox[1],r:.19}
]);
const copy=(data,fn)=>{const out=new Float32Array(data.length);for(let i=0;i<data.length;i+=6){out.set(fn(data[i],data[i+1],data[i+2]),i);out.set(data.subarray(i+3,i+6),i+3);}return out;};
function patchStrip(x,y,z,w,h){
 const col=[.69,.73,.70],a=[x-w/2,y,z],b=[x+w/2,y,z+.07],c=[x+w/2,y,z+h+.07],d=[x-w/2,y,z+h];
 return new Float32Array([a,b,c,a,c,d,c,b,a,d,c,a].flatMap(p=>[...p,...col]));
}
export function grannyGateProps(state='intact'){
 if(!GATE_STATES.includes(state))throw RangeError('Unknown Granny gate condition');
 const posts=gatePostsMesh({width:GRANNY_GATE.width});
 const intact=gateLeafMesh({width:GRANNY_GATE.width,angle:-Math.PI/2});
 let leaf=intact.data,brace=null;
 if(state==='damaged'){
  const fallen=gateLeafMesh({width:GRANNY_GATE.width,angle:0});
  leaf=copy(fallen.data,(x,y,z)=>[x+.34,y-.4-z*.80,.05+Math.abs(y)*.68+z*.11]);
 }
 if(state==='repaired')brace=patchStrip(-GRANNY_GATE.width/2,.017,.24,.15,.52);
 return [
  {id:'gate-posts',position:GRANNY_GATE.gate,data:posts.data},
  {id:'gate-leaf',position:GRANNY_GATE.gate,data:leaf},
  ...(brace?[{id:'gate-scab',position:GRANNY_GATE.gate,data:brace}]:[]),
  {id:'mailbox',position:GRANNY_GATE.mailbox,data:repairMesh({type:'mailbox',state,team:'neutral',debris:true}).data}
 ];
}
