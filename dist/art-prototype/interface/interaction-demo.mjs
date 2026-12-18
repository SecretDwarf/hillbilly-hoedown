// Small static exhibition using the current ranch meshes; separate from live play.
import {terrainTileMesh} from '../terrain/terrain.js';
import {crateMesh} from '../crate/crate.js';
import {barrelMesh} from '../barrel/barrel.js';
import {repairMesh} from '../repair/repair.js';
import {gardenBedMesh} from '../garden-beds/beds.js';
import {simplifiedFarmer} from '../farmer.js';
import {INTERACTION_ACTIONS,INTERACTION_STATES} from './interaction-indicators.mjs';

export function interactionArtScene(action,status,team){
 if(!Object.hasOwn(INTERACTION_ACTIONS,action)||!Object.hasOwn(INTERACTION_STATES,status))throw new RangeError('Unknown interaction sample');
 const props=[],place=(data,position,angle=0)=>props.push({data,position,angle});
 place(terrainTileMesh({type:'grass',seed:36,detail:false}).data,[0,0,0]);
 place(simplifiedFarmer(team,'cap','mustache').data,[-1.05,0,0],.35);
 let model;
 if(action==='pickup'||action==='drop')model=crateMesh();
 else if(action==='use')model=barrelMesh();
 else if(action==='repair')model=repairMesh({type:'mailbox',state:status==='complete'?'repaired':'damaged',team:'neutral',debris:status!=='complete'});
 else if(action==='harvest')model=gardenBedMesh({crop:'corn',state:status==='complete'?'harvested':status==='blocked'?'sprouts':'ripe',rows:2,columns:2});
 else model=simplifiedFarmer(team,'straw','beard');
 const position=[.65,0,0];
 place(model.data,position,action==='cooperate'?-.35:0);
 let maxZ=0;for(let i=2;i<model.data.length;i+=6)maxZ=Math.max(maxZ,model.data[i]);
 return {props,anchor:[position[0],position[1],maxZ+.13]};
}
