import {projectInteractionAnchor} from '../interface/interaction-indicators.mjs';
import {venue} from './venue.mjs';

const eye=Object.freeze([6.75,14.1,12.2]),target=Object.freeze([0,1.1,0]);
const labelAnchor=Object.freeze([venue.entry[0],venue.entry[1],.04]);

// Gate posts and opening approach must stay visible together with the pig.
// Treat the mud pen as part of the composition instead of zooming past it.
const gate=venue.landmark;
const mesh=gate.mesh().data;
const gatePoints=[];
for(let i=0;i<mesh.length;i+=6)
  gatePoints.push(gate.position.map((n,k)=>n+mesh[i+k]));
const anchors=[...gatePoints,[...venue.entry,0],[...venue.objective,.5],
  [-3.8,-3.2,0],[3.8,-3.2,0],[-3.8,3.1,0],[3.8,3.1,0]];

export function greasedPigOpeningCamera(width,height){
  if(![width,height].every(n=>Number.isFinite(n)&&n>0))return null;
  // Start with unit zoom to compute safe projected bounds once. Increase
  // zoom only while keeping the scene clear of the edge and caption.
  const base={eye,target,zoom:1,width,height},maxZoom=width/height>2.2?4:3.8;
  let zoom=maxZoom;
  for(const point of anchors){
    const projected=projectInteractionAnchor(point,base);
    if(!projected)return null;
    zoom=Math.min(zoom,.42*width/Math.abs(projected.x-width/2),
      .40*height/Math.abs(projected.y-height/2));
  }
  const camera={...base,zoom};
  return {...camera,entryMarker:projectInteractionAnchor(labelAnchor,camera)};
}
