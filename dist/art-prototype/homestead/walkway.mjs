// One authored horizontal strip. Geometry is shared by movement and placement.
export const HOME_TILE_SIZE=13;
export const STARTER_PATH=Object.freeze({x:-6.4,y:-.65,w:12.8,h:2});
// The scene patch starts at its corner; the Builder checks centered boxes.
export const STARTER_PATH_ZONE=Object.freeze({
 x:STARTER_PATH.x+STARTER_PATH.w/2,y:STARTER_PATH.y+STARTER_PATH.h/2,
 w:STARTER_PATH.w,h:STARTER_PATH.h,label:'protected starter path'
});
const half=HOME_TILE_SIZE/2;
const edgeInset=.5;
const minY=.05,maxY=3;

export function homeTileEdges(claims){
 const west=claims.filter(side=>side==='west').length;
 const east=claims.filter(side=>side==='east').length;
 return {left:-half-HOME_TILE_SIZE*west,right:half+HOME_TILE_SIZE*east};
}

export function homeWalkBounds(claims){
 const {left,right}=homeTileEdges(claims);
 return {minX:left+edgeInset,maxX:right-edgeInset,minY,maxY};
}

export function homeCrossingZones(claims){
 const {left,right}=homeTileEdges(claims);
 const zones=[];
 for(let x=left+HOME_TILE_SIZE;x<right;x+=HOME_TILE_SIZE){
  zones.push({x,y:(minY+maxY)/2,w:2,h:maxY-minY,label:'protected ranch crossing'});
 }
 return zones;
}
