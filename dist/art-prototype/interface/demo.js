import {terrainTileMesh} from '../terrain/terrain.js';
import {teamIdentity} from '../scoreboard/scoreboard.js';
import {teamItemMesh} from '../branding/items.js';
import {vegetationMesh} from '../vegetation/vegetation.js';
import {INTERFACE_ITEMS} from './interface.js';
export function interfaceScene(){
 const models=[];const place=(m,x,y,z=0,angle=0)=>models.push({data:m.data,position:[x,y,z],angle});
 for(let x=-4;x<=4;x+=4)for(let y=-4;y<=4;y+=4)place(terrainTileMesh({type:x===0? 'path':'grass',ports:x===0?5:0,seed:17+x*9+y}),x,y);
 for(const q of INTERFACE_ITEMS)place(teamItemMesh({type:q.type,identity:teamIdentity(q.team)}),...q.position);
 place(teamItemMesh({type:'flag',identity:teamIdentity('red')}),-3.3,-2.6);place(teamItemMesh({type:'flag',identity:teamIdentity('blue')}),3.3,-2.6);
 for(const [x,y] of [[-4.7,-4.8],[4.7,-4.8],[-4.8,4.5],[4.8,4.5]])place(vegetationMesh({type:'oak',seed:x*9+y}),x,y);
 return models;
}
