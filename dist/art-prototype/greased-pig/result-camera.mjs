import {projectInteractionAnchor} from '../interface/interaction-indicators.mjs';
import {greasedPigOutcomeArt} from './outcome-art.mjs';

// Frame the actual terminal pose. A timeout has no winner to focus on.
export function greasedPigResultCamera(state,width,height){
  const outcome=greasedPigOutcomeArt(state?.result);
  if(!outcome||![width,height].every(n=>Number.isFinite(n)&&n>0))return null;
  const pig=state.pig;
  const winner=outcome.state==='caught'?state.positions[state.result.winner]:null;
  const points=(position,r,top)=>[-r,r].flatMap(dx=>[-r,r].flatMap(dy=>
    [0,top].map(z=>[position[0]+dx,position[1]+dy,z])));
  const subjects=[...points(pig,.7,1.2),...(winner?points(winner,.55,1.8):[])];
  const target=[winner?(pig[0]+winner[0])/2:pig[0],winner?(pig[1]+winner[1])/2:pig[1],.65];
  const eye=[target[0]+3.2,target[1]+4.5,target[2]+4.3];
  const base={eye,target,width,height,zoom:1};
  let zoom=4.8;
  for(const point of subjects){
    const at=projectInteractionAnchor(point,base);
    if(!at)return null;
    zoom=Math.min(zoom,.34*width/Math.abs(at.x-width/2),.32*height/Math.abs(at.y-height/2));
  }
  return {...base,zoom};
}
