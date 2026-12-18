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
 if(type==='heart'){add(grannySceneMesh({action:'hold'}),0,-.08);origin=[0,.13,1.38];floor=.95;target=.91;viewSize=2.35;age=.45;}
 const data=new Float32Array(parts.reduce((s,v)=>s+v.length,0));let k=0;for(const d of parts){data.set(d,k);k+=d.length;}
 return {data,origin,floor,target,viewSize,age,teamColor};
}
