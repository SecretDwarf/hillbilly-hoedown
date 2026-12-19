import {HOME_TILE_SIZE} from './walkway.mjs';

// Preview is derived solely from the current visible choices and input state.
export function resolvePlotPreview(choices,{hovered=null,focused=null}={}){
 for(const side of [hovered,focused]){
  const plot=choices.find(choice=>choice.side===side);
  if(plot)return {side:plot.side,column:plot.column,
   left:(plot.column-.5)*HOME_TILE_SIZE,bottom:-7,size:HOME_TILE_SIZE};
 }
 return null;
}
