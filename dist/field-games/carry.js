const id=value=>(typeof value==='string'&&value.trim().length>0)||Number.isSafeInteger(value);

// The caller supplies an eligible ground/air object and the current ownership
// snapshot. Apply only the returned snapshot, serially.
export function tryCarry(held,actorId,objectId){
 if(!id(actorId)||!id(objectId))return {status:'invalid',held};
 const owner=ownerOf(held,objectId);
 if(owner!==null)return {status:owner===actorId?'already-held':'occupied',held};
 if(itemHeldBy(held,actorId)!==null)return {status:'hands-full',held};
 return {status:'picked-up',held:Object.freeze([...held,Object.freeze({actorId,objectId})])};
}

export function ownerOf(held,objectId){
 return held.find(entry=>entry.objectId===objectId)?.actorId??null;
}

export function itemHeldBy(held,actorId){
 return held.find(entry=>entry.actorId===actorId)?.objectId??null;
}

// Do not release ownership until the host approves the proposed ground point.
export function tryDrop(held,actorId,objectId,position,isLegal){
 if(!id(actorId)||!id(objectId)||ownerOf(held,objectId)!==actorId)return {status:'not-owner',held};
 if(!Array.isArray(position)||position.length!==2||!position.every(Number.isFinite)||
    typeof isLegal!=='function'||!isLegal(position,objectId))return {status:'blocked',held};
 const ground=Object.freeze({objectId,position:Object.freeze([...position])});
 return {status:'dropped',held:Object.freeze(held.filter(entry=>entry.objectId!==objectId)),ground};
}

// The host must confirm acceptance (for example, a catch in the valid
// window). A rejection returns the original snapshot without freeing cargo.
export function tryTransfer(held,sourceId,acceptorId,objectId,accepted){
 if(!id(sourceId)||!id(acceptorId)||!id(objectId)||sourceId===acceptorId)return {status:'invalid',held};
 if(ownerOf(held,objectId)!==sourceId)return {status:'not-owner',held};
 if(accepted!==true)return {status:'not-accepted',held};
 if(itemHeldBy(held,acceptorId)!==null)return {status:'hands-full',held};
 return {status:'transferred',held:Object.freeze(held.map(entry=>
  entry.objectId===objectId?Object.freeze({actorId:acceptorId,objectId}):entry
 ))};
}
