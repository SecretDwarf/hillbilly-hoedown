import {venue} from './venue.mjs';
import {fencePanelMesh} from '../fence/fence.js';
import {pigMesh} from '../pig/pig.js';
import {terrainTileMesh,TERRAIN_PALETTES} from '../terrain/terrain.js';

const flat=(bounds,z,color)=>{
  const {minX:x,maxX:X,minY:y,maxY:Y}=bounds;
  return new Float32Array([[x,y],[X,y],[X,Y],[x,y],[X,Y],[x,Y]].flatMap(p=>[...p,z,...color]));
};

function puddle(rx,ry){
  const data=[],count=18;
  const point=(i,scale,z)=>{
    const a=(i%count)*Math.PI*2/count, wiggle=1+.10*Math.sin(5*a+.8)+.065*Math.cos(3*a);
    return [rx*Math.cos(a)*wiggle*scale,ry*Math.sin(a)*wiggle*scale,z];
  };
  const tri=(a,b,c,color)=>data.push(...a,...color,...b,...color,...c,...color);
  const water=TERRAIN_PALETTES.autumn.water.map(v=>v*.72);
  for(let i=0;i<count;i++){
    const a=point(i,1,.012), b=point(i+1,1,.012);
    const c=point(i,.82,.016), d=point(i+1,.82,.016);
    tri(a,b,c,[.36,.25,.17]);tri(c,b,d,[.36,.25,.17]);
    tri([0,0,.016],c,d,water.map(v=>v*(.93+.07*Math.sin(i))));
  }
  for(const [x,y] of [[-.22,-.08],[.10,.09]]){
    const p=[x*rx,y*ry,.018];
    tri(p,[p[0]+rx*.36,p[1]+ry*.025,.018],[p[0]+rx*.06,p[1]+ry*.09,.018],[.43,.62,.61]);
  }
  return new Float32Array(data);
}

function edge(segments, x, y, angle, span){
  const width=span/segments,dx=Math.cos(angle),dy=Math.sin(angle);
  return Array.from({length:segments},(_,i)=>{
    const offset=(i+.5)*width-span/2;
    return {kind:'fence',position:[x+offset*dx,y+offset*dy,0],angle,
      data:fencePanelMesh({width,finish:'weathered',leftPost:i===0}).data};
  });
}

// Idle scenery only. Every primary prop follows the authored map; art-only
// wet patches have no grip, movement, collision or scoring behavior.
export function greasedPigIdleSet(){
  const {pen,approach}=venue;
  const tiles=[];
  for(const x of [-4,0,4])for(const y of [-4,0,4,8]){
    tiles.push({kind:'grass',position:[x,y,-.04],
      data:terrainTileMesh({type:'grass',palette:'autumn',seed:13+x*3+y}).data});
  }
  const fence=[
    ...edge(3,0,pen.minY,0,8),
    ...edge(3,pen.minX,-.075,Math.PI/2,6.65),
    ...edge(3,pen.maxX,-.075,Math.PI/2,6.65),
    ...edge(1,-2.58,pen.maxY,0,2.84),
    ...edge(1,2.58,pen.maxY,0,2.84),
  ];
  return [
    ...tiles,
    {kind:'mud',position:[0,0,0],data:flat(pen,-.025,[.43,.27,.16])},
    {kind:'approach',position:[0,0,0],data:flat(approach,-.02,[.63,.48,.30])},
    ...fence,
    {kind:'gate',position:venue.landmark.position,data:venue.landmark.mesh().data},
    ...[[-2.30,-1.40,.95,.62],[1.65,-1.75,1.03,.63],[2.22,.43,.82,.40],[-2.36,.65,.55,.32]]
      .map(([x,y,rx,ry])=>({kind:'puddle',position:[x,y,0],data:puddle(rx,ry)})),
    {kind:'pig',position:[...venue.objective,0],angle:-.52,data:pigMesh('pink','idle').data},
  ];
}
