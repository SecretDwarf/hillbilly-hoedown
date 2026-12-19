import {beginGrip,canGrab,grabReach} from '../../pig-rules.js';

// Translate only the existing grip/range snapshot. No input, result, or
// scoring rule is introduced by the preview.
export function greasedPigGripCue({now,distance,grip=null}={}){
  if(!Number.isFinite(now))return null;
  if(grip && now<grip.slipAt){
    const side=now>=grip.showAt?grip.pattern[grip.index]:null;
    return {state:'busy',label:'Busy · Hold the grip',symbol:'Ⅱ',
      instruction:side==='left'?'Shift left ←':side==='right'?'Shift right →':'Hold steady',
      pigPose:'caught'};
  }
  if(!Number.isFinite(distance)||distance<0||
     !canGrab({human:true,distance,hasOwner:false,sameOwner:false,now,safeUntil:0,botsAfter:0}))
    return {state:'blocked',label:'Out of reach',symbol:'×',instruction:'Move closer',pigPose:'idle'};
  return {state:'ready',label:'Ready · In reach',symbol:'✓',instruction:'Grab the pig',pigPose:'idle'};
}

export function greasedPigGripFixture(example){
  if(example==='idle')return null;
  if(example==='ready')return greasedPigGripCue({now:0,distance:grabReach-1});
  if(example==='busy'){
    const grip=beginGrip(0,()=>.22);
    return greasedPigGripCue({now:grip.showAt,distance:0,grip});
  }
  return null;
}
