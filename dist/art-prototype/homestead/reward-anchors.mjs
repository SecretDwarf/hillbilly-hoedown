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
  melon:anchor([.65,-1.65,.02],.52,.37)
});
