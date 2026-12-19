import {isClaimSide} from './owned-tiles.mjs';
import {HOME_TILE_SIZE,homeTileEdges} from './walkway.mjs';

// A presentation-only frame derived from the normalized owned-tile record.
// Never include hovered boundaries, credits, saved layouts, or draft courses.
export function supperLandShot(claims,aspect){
 const owned=Array.isArray(claims)?claims.filter(isClaimSide):[];
 const {left,right}=homeTileEdges(owned);
 const center=(left+right)/2;
 const zoom=Math.min(2.58,2.38*aspect)/(1+owned.length*.5);
 return {center,zoom,left,right,ownedCount:(right-left)/HOME_TILE_SIZE};
}
