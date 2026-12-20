import {venue} from './venue.mjs';
import {gardenBedMesh} from '../garden-beds/beds.js';
import {produceMesh} from '../produce/produce.js';
import {rabbitMesh} from '../rabbit/rabbit.js';
import {burrowMesh} from '../gopher/gopher.js';
import {crateBodyMesh} from '../crate/crate.js';
import {fencePanelMesh} from '../fence/fence.js';
import {projectInteractionAnchor} from '../interface/interaction-indicators.mjs';

const spot=(x,y,z=0)=>Object.freeze([x,y,z]);
const burrow=spot(...venue.burrow),stash=spot(-.72,-3.29);
export const rabbitHuntEntryAnchor=spot(...venue.landmark.position.slice(0,2),1.35);
const gate=venue.landmark,gateData=gate.mesh().data;
const gatePoints=[];
for(let i=0;i<gateData.length;i+=6)
  gatePoints.push(gate.position.map((axis,k)=>axis+gateData[i+k]));
export const previewMarkers=Object.freeze([
  Object.freeze({name:'Take a carrot',anchor:spot(...venue.objective,.68)}),
  Object.freeze({name:'Rabbit burrow',anchor:spot(...burrow.slice(0,2),.17)}),
  Object.freeze({name:'Carrot stash',anchor:spot(...stash.slice(0,2),.55)})
]);
function ground(x,y,X,Y,z,color){
  return new Float32Array([[x,y],[X,y],[X,Y],[x,y],[X,Y],[x,Y]].flatMap(p=>[...p,z,...color]));
}
// Fit the reused bed mesh to the collision rectangle rather than placing
// permanent art in the walkable lanes.
function fitBed(bounds,i){
  const source=gardenBedMesh({crop:'wheat',state:'sprouts',rows:6,columns:2,seed:31+i}).data;
  const ranges=[[Infinity,-Infinity],[Infinity,-Infinity]];
  for(let j=0;j<source.length;j+=6)for(let a=0;a<2;a++){
    ranges[a][0]=Math.min(ranges[a][0],source[j+a]);
    ranges[a][1]=Math.max(ranges[a][1],source[j+a]);
  }
  const {minX,minY,maxX,maxY}=bounds;
  const data=new Float32Array(source);
  for(let j=0;j<data.length;j+=6)for(let a=0;a<2;a++){
    const [low,high]=ranges[a],min=[minX,minY][a],max=[maxX,maxY][a];
    data[j+a]=min+.02+(data[j+a]-low)/(high-low)*(max-min-.04);
  }
  return {kind:'bed',position:[0,0,0],data};
}

export function rabbitHuntIdleSet(){
  const {garden:g,approach:a}=venue;
  const at=(kind,position,data,angle=0)=>({kind,position,data,angle});
  const sides=[];
  for(const x of [g.minX,g.maxX])for(const y of [-2.66,0,2.66]){
    sides.push(at('fence',spot(x,y),fencePanelMesh({width:2.66,finish:'weathered'}).data,Math.PI/2));
  }
  return [
    at('grass',spot(0,0),ground(-18,-18,18,18,-.042,[.44,.54,.25])),
    at('garden',spot(0,0),ground(g.minX,g.minY,g.maxX,g.maxY,-.026,[.63,.50,.29])),
    at('trail',spot(0,0),ground(a.minX,a.minY,a.maxX,a.maxY,-.02,[.73,.60,.36])),
    ...sides,
    at('gate',gate.position,gateData),
    ...venue.beds.map(fitBed),
    at('carrot',spot(...venue.objective,.04),produceMesh({type:'carrot',state:'whole'}).data,.3),
    at('burrow',burrow,burrowMesh().data.map((n,i)=>i%6<2?n*1.9:n)),
    at('stash',stash,crateBodyMesh({finish:'red'}).data.map((n,i)=>i%6<3?n*.63:n)),
    at('rabbit',spot(...venue.seats.rabbit.position),rabbitMesh('brown','idle').data,venue.seats.rabbit.angle),
  ];
}

export function rabbitHuntIdleCamera(width,height){
  if(![width,height].every(n=>Number.isFinite(n)&&n>0))return null;
  const base={eye:[6,13,15],target:[0,.85,0],zoom:1,width,height};
  let zoom=4;
  for(const p of [[-5,-4,.9],[5,-4,.9],[-5,4,1.2],[5,4,1.2],
    [-5,-4,0],[5,-4,0],[-5,4,0],[5,4,0],[...venue.trailhead,0],
    ...gatePoints,rabbitHuntEntryAnchor,...Object.values(venue.seats).map(seat=>spot(...seat.position,.55)),
    ...previewMarkers.map(m=>m.anchor)]){
    const q=projectInteractionAnchor(p,base);
    if(!q)return null;
    zoom=Math.min(zoom,.43*width/Math.abs(q.x-width/2),.42*height/Math.abs(q.y-height/2));
  }
  const camera={...base,zoom};
  return {...camera,entryMarker:projectInteractionAnchor(rabbitHuntEntryAnchor,camera),markers:previewMarkers.map(m=>projectInteractionAnchor(m.anchor,camera))};
}
