// Shared arrangement data for the ranch preview and a future Buck the Hay relay.
import {vehicleMesh} from '../vehicles/vehicles.js';
import {rectangularBaleMesh,RECT_BALE_SIZE} from './hay.js';
import {relayCueMesh} from './relay-cues.js';

export const WAGON_STATES=Object.freeze(['empty','loading','stacked']);
export const WAGON_PREVIEW_STATES=Object.freeze([...WAGON_STATES,'relay-cues']);
export const WAGON_POSITION=Object.freeze([3.1,-8.30,0]);
export const WAGON_LOOKOUT=Object.freeze([2.1,-6.08]);
export const WAGON_COLLIDERS=Object.freeze([
 {kind:'box',x:WAGON_POSITION[0],y:WAGON_POSITION[1],w:1.78,h:2.30},
 {kind:'circle',x:WAGON_POSITION[0],y:WAGON_POSITION[1]+1.45,r:.26},
].map(Object.freeze));

const deck=.47;
// Leave small gaps between bundles. The cross-laid second layer bridges two seams.
const base=Object.freeze([-.67,0,.67]);
export function hayWagonProps(state='loading'){
 if(!WAGON_PREVIEW_STATES.includes(state))throw new RangeError('Invalid wagon load condition');
 const [x,y]=WAGON_POSITION;
 const result=[{id:'wagon',position:WAGON_POSITION,angle:0,data:vehicleMesh({type:'wagon',team:'neutral'}).data}];
 const add=(id,dx,dy,z,angle,finish)=>result.push({
  id,position:[x+dx,y+dy,z],angle,data:rectangularBaleMesh({finish}).data,
 });
 if(state==='loading'||state==='relay-cues'){
  for(const [i,dy] of base.slice(0,2).entries())add('bale-bottom-'+i,0,dy,deck,0,i===0?'faded':'golden');
 }else if(state==='stacked'){
  for(const [i,dy] of base.entries())add('bale-bottom-'+i,0,dy,deck,0,i===0?'faded':'golden');
  for(const [i,dx] of [-.326,.326].entries())add('bale-top-'+i,dx,0,deck+RECT_BALE_SIZE[2],Math.PI/2,i===0?'green':'golden');
 }
 if(state==='relay-cues'){
  // Static illustration of a single incoming bale, target, and next stack slot.
  // These placements are a ranch preview, not gameplay positions.
  add('incoming-bale',-1.88,.15,.75,0,'golden');
  for(const [kind,dx,dy,z,angle] of [
   ['incoming',-1.88,.15,1.32,0],
   ['catch',-1.88,1.38,.035,0],
   ['slot',0,base[2],deck+.35,0],
   ['swap',1.30,.70,1.19,0],
  ])result.push({id:'relay-'+kind,position:[x+dx,y+dy,z],angle,data:relayCueMesh(kind).data});
 }
 return result;
}

