import {coopFootprint} from '../ranch-builder/layout.mjs';
import {PORCH_ANCHOR} from '../homestead-effects/reward-props.mjs';

// The farmhouse and its porch basket share the same origin.
export const FARMHOUSE_ORIGIN = Object.freeze([4,-4.3,0]);
const anchor = (origin,w,h) => Object.freeze({
  origin:Object.freeze(origin), x:origin[0], y:origin[1], w,h
});

// These envelopes include the full meshes at maximum display capacity, not
// just the origin. All three sites stay on the starter square as land expands.
export const HOME_REWARD_ANCHORS = Object.freeze({
  egg:anchor(PORCH_ANCHOR.map((v,i)=>v+FARMHOUSE_ORIGIN[i]),.68,.50),
  hay:anchor([-5.15,-1.95,.02],1.64,.69),
  melon:anchor([.65,-1.65,.02],.52,.78)
});

const alternatives=Object.freeze({
  egg:{x:2.1,y:-1.68,label:'the left end of the porch'},
  hay:{x:-2.45,y:-1.95,label:'the open ground toward the middle of the barn side'},
  melon:{x:-.65,y:-1.65,label:'the other side of the farmhouse approach'}
});
const overlaps=(a,b)=>2*Math.abs(a.x-b.x)<=a.w+b.w&&2*Math.abs(a.y-b.y)<=a.h+b.h;

// Advice only. Never move furniture, replace a save, or auto-place a reward.
export function rewardPlacement(kind,{coop=null,occupied=[]}={}){
  const primary=HOME_REWARD_ANCHORS[kind];
  const blockers=coop?[...occupied,coopFootprint(coop)]:occupied;
  if(!blockers.some(b=>overlaps(primary,b)))return {anchor:primary,suggestion:null};
  const {x,y,label}=alternatives[kind];
  const candidate={...primary,x,y,origin:[x,y,primary.origin[2]]};
  const otherRewards=Object.entries(HOME_REWARD_ANCHORS).filter(([id])=>id!==kind).map(([,zone])=>zone);
  return {anchor:null,suggestion:[...blockers,...otherRewards].some(b=>overlaps(candidate,b))?null:{anchor:candidate,label}};
}
