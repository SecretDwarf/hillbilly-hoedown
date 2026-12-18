// TV composition only. Never route private player state into the public feed.
const tile=(kind,col,row,cols,rows,seat=null)=>Object.freeze({kind,col,row,cols,rows,seat});
const player=(seat,col,row,cols=2,rows=1)=>tile('player',col,row,cols,rows,seat);
const broadcast=(col,row,cols,rows)=>tile('broadcast',col,row,cols,rows);
// Grid has four columns and two rows so a third local-only pane can be centered,
// at the same size as the other two. No local-only layout reserves a feed pane.
export function tvLayout(localPlayers,{otherDevices=false}={}){
 if(!Number.isInteger(localPlayers)||localPlayers<0||localPlayers>4||typeof otherDevices!=='boolean')throw RangeError('Invalid TV layout');
 let tiles,destination='none';
 if(localPlayers===0){tiles=[broadcast(1,1,4,2)];destination='only';}
 if(localPlayers===1){
  if(otherDevices){tiles=[player(1,1,1,2,2),broadcast(3,1,2,2)];destination='embedded';}
  else tiles=[player(1,1,1,4,2)];
 }
 if(localPlayers===2){tiles=[player(1,1,1,2,2),player(2,3,1,2,2)];if(otherDevices)destination='separate';}
 if(localPlayers===3){tiles=[player(1,1,1),player(2,3,1),player(3,otherDevices?1:2,2)];if(otherDevices){tiles.push(broadcast(3,2,2,1));destination='embedded';}}
 if(localPlayers===4){tiles=[player(1,1,1),player(2,3,1),player(3,1,2),player(4,3,2)];if(otherDevices)destination='separate';}
 return Object.freeze({localPlayers,otherDevices,broadcastDestination:destination,tiles:Object.freeze(tiles)});
}
export function tileSize(tile){
 return tile.cols===4?'full':tile.rows===2?'half':'quarter';
}
