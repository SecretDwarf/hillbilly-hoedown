import {homeEggCount,hayHomeTrace} from './progress.mjs';

// Use the same counts and available mesh anchors as My Ranch. A suggestion for
// where to put an obstructed reward is not a visible prop or a camera stop.
export function supperRewardBeats(progress,placement){
 const eggs=homeEggCount(progress),hay=hayHomeTrace(progress),beats=[];
 if(eggs>0&&placement.egg?.anchor)beats.push({
  id:'egg',count:eggs,anchor:placement.egg.anchor,
  caption:eggs+' '+(eggs===1?'egg':'eggs')+' in the porch basket.'
 });
 if(hay.visibleBales>0&&placement.hay?.anchor)beats.push({
  id:'hay',count:hay.visibleBales,anchor:placement.hay.anchor,caption:hay.message
 });
 return beats;
}

export function supperRewardShot(beat,aspect){
 const [x,y,z]=beat.anchor.origin;
 const zoom=Math.min(2.8,2.5*aspect)/Math.min(1,aspect);
 return {eye:[x,y+4.6,z+4],target:[x,y,z+.32],zoom};
}
