import {fishingMesh, pondLandingProps} from '../fishing/fishing.js';
import {fairMesh} from '../fair/fair.js';
import {vegetationMesh} from '../vegetation/vegetation.js';
import {produceMesh} from '../produce/produce.js';

// World [x,y,z], +Z up, water at zero. The near shore is positive X.
const point = (...xyz) => Object.freeze(xyz);
const bank = 4.7;
const ground = .24;
const deck = .43 - .18; // dock surface above its authored waterline
const raftScale = 3.6;
const raft = point(0,0,0);
// pondLandingProps models both padded rests in raft-local coordinates.
export const catchOffsets = Object.freeze([-.15,.15].map(y =>
  point(0,y*raftScale,.193*raftScale)));
export const anchors = Object.freeze({
  loading: point(4.25,0,deck),
  raft,
  catchSlots: Object.freeze(catchOffsets.map(offset =>
    point(...offset.map((value,i) => value + raft[i])))),
  recovery: point(5.12,-1.55,ground),
  delivery: point(-5.34,0,ground),
  exit: point(5.55,2.3,ground)
});

function plane(w,h,rgb) {
  return {data:new Float32Array([[0,0],[1,0],[1,1],[0,0],[1,1],[0,1]]
    .flatMap(([x,y]) => [(x-.5)*w,(y-.5)*h,0,...rgb]))};
}

export function venueMeshes({cargoDecor=true}={}) {
  const meshes = [];
  function add(id,model,position,scale=1,angle=0) {
    const data = scale===1 ? model.data : model.data.map((v,i) => i%6<3 ? v*scale : v);
    meshes.push({id,data,position,angle});
  }
  add('water',plane(50,50,[.18,.57,.65]),raft);
  for (let i=0;i<54;i++) {
    const x = Math.sin(i*45)*4.43;
    const y = Math.sin(i*13)*6;
    add('ripple',plane(.035,.23+.18*Math.cos(i),[.48,.8,.8]),[x,y,.004],1,.12);
  }
  const dock = fishingMesh({type:'dock',team:'neutral'});
  for (const side of [1,-1]) {
    add('shore',plane(20,50,[.88,.72,.48]),[side*(bank+10),0,ground]);
    add('grass',plane(20,50,[.49,.68,.32]),[side*(bank+11.2),0,ground+.01]);
    add('dock',dock,[side*3.3,0,-dock.waterline],1,side*Math.PI/2);
    for (const [type,x,y] of [['oak',7,-3.6],['bush',6.3,-2.4],['bush',6.8,1.5],
      ['reeds',4.58,1.6],['reeds',4.54,-3.2],['reeds',4.52,3.9]]) {
      add(type,vegetationMesh({type}),[side*x,y,x<bank?0:ground]);
    }
  }
  const boat = pondLandingProps({cargoDecor}).find(prop => prop.id==='melon-raft');
  add('raft',boat,raft,raftScale);
  add('net',fishingMesh({type:'net',team:'gold'}),anchors.recovery,1.28);
  add('basket',fairMesh({type:'prize',state:'empty'}),anchors.delivery,1.45);
  const melon = produceMesh({type:'watermelon',state:'whole'});
  if(cargoDecor)for (const y of [-.36,.36]) add('melon',melon,[5.48,y,ground],1.1);
  add('exit path',plane(5,.85,[.91,.78,.55]),[7.7,anchors.exit[1],ground+.02]);
  return meshes;
}
