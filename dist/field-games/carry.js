const id=value=>(typeof value==='string'&&value.trim().length>0)||Number.isSafeInteger(value);

// The caller supplies an eligible ground/air object and the current ownership
// snapshot. Apply only the returned snapshot, serially. No drop or handoff here.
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
