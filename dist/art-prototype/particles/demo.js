// Small staging scenes reusing existing assets, not minigame-specific mechanics.
import {simplifiedFarmer} from '../farmer.js';
import {rectangularBaleMesh} from '../hay/hay.js';
import {troughMesh} from '../trough/trough.js';
import {pieMesh} from '../pie/pie.js';
import {trophyMesh} from '../trophy/trophy.js';
import {teamIdentity} from '../scoreboard/scoreboard.js';
import {terrainTileMesh} from '../terrain/terrain.js';
import {grannySceneMesh} from '../granny/granny-scene.js';
export function effectDemo(type){
 const parts=[];function add(m,x=0,y=0,z=0,scale=1){const d=new Float32Array(m.data);for(let i=0;i<d.length;i+=6){d[i]=d[i]*scale+x;d[i+1]=d[i+1]*scale+y;d[i+2]=d[i+2]*scale+z;}parts.push(d);}
 let origin=[0,0,.06],floor=0,target=.45,viewSize=1.8,age=.25,teamColor=null;
 if(type==='dust'){add(simplifiedFarmer('red','cap','mustache'),0,-.18);origin=[0,.20,.055];target=.56;viewSize=1.92;age=.22;}
 if(type==='soil'){add(terrainTileMesh({type:'field',detail:true}),0,0,-.015,.40);origin=[0,0,.035];target=.20;viewSize=1.95;age=.22;}
 if(type==='straw'){add(rectangularBaleMesh(),0,-.16);origin=[0,.13,.38];target=.42;viewSize=1.70;age=.28;}
 if(type==='splash'){add(troughMesh({contents:'water',level:.8}));origin=[0,0,.46];floor=.34;target=.50;viewSize=2.32;age=.23;}
 if(type==='steam'){add(pieMesh({flavor:'cherry'}),0,0,0,1.25);origin=[0,0,.21];floor=.14;target=.42;viewSize=1.42;age=.52;}
 if(type==='sparkle'){add(trophyMesh({identity:teamIdentity('gold')}),0,0,0,.68);origin=[0,.10,.82];target=.61;viewSize=1.80;age=.32;}
 if(type==='confetti'){add(simplifiedFarmer('blue','cap','beard'),.35,-.15);add(trophyMesh({identity:teamIdentity('blue')}),-.38,.12,0,.65);origin=[0,0,1.15];target=.94;viewSize=2.6;age=.40;}
 if(type==='impact'){add(simplifiedFarmer('gold','straw','mustache'));origin=[0,.12,1.40];floor=.9;target=.89;viewSize=2.35;age=.22;}
 if(type==='wood'){add(repairMesh({type:'fence',state:'damaged',team:'neutral'}));origin=[0,.22,.49];target=.48;viewSize=2.35;}
 if(type==='leaf'){add(gardenBedMesh({crop:'corn',state:'harvested',rows:2,columns:2}));origin=[.29,.29,.28];floor=.05;target=.45;viewSize=2.5;}
 if(type==='heart'){add(grannySceneMesh({action:'hold'}),0,-.08);origin=[0,.13,1.38];floor=.95;target=.91;viewSize=2.35;age=.45;}
 const data=new Float32Array(parts.reduce((s,v)=>s+v.length,0));let k=0;for(const d of parts){data.set(d,k);k+=d.length;}
 return {data,origin,floor,target,viewSize,age,teamColor};
}

// Use the same source geometry as the ranch, not a second implementation of its props.
import {repairMesh} from '../repair/repair.js';
import {gardenBedMesh} from '../garden-beds/beds.js';
import {RANCH_REACTIONS} from './ranch-reactions.mjs';
export function reactionDemo(id,after=false){
 if(!Object.hasOwn(RANCH_REACTIONS,id))throw RangeError('Unknown ranch reaction sample');
 const simple={footstep:'dust',dig:'soil',baleCatch:'straw',waterImpact:'splash'};
 if(Object.hasOwn(simple,id))return {...effectDemo(simple[id]),stateful:false};
 if(id==='harvest')return {data:gardenBedMesh({crop:'corn',state:after?'harvested':'ripe',rows:2,columns:2}).data,origin:[.29,.29,.28],floor:.05,target:.51,viewSize:2.5,stateful:true,state:after?'Harvested':'Ripe'};
 const repaired=id==='repairComplete',state=after?(repaired?'repaired':'damaged'):(repaired?'damaged':'intact');
 return {data:repairMesh({type:'fence',state,team:'neutral',debris:state==='damaged'}).data,origin:[0,.22,.49],floor:0,target:.48,viewSize:2.35,stateful:true,state:state[0].toUpperCase()+state.slice(1)};
}
