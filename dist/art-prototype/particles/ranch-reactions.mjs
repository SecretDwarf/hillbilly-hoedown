// Reusable visual-only reaction recipes. Call only from authoritative gameplay events.
// Coordinates are world space (+Z up). No world/score/prop mutation or event inference.
const recipes={
 footstep:{label:'Footstep on dirt',layers:[['dust',.5]]},
 dig:{label:'Hoe strikes soil',layers:[['dust',.35],['soil',.75]]},
 baleCatch:{label:'Hay bale settles',layers:[['dust',.3],['straw',.85]]},
 waterImpact:{label:'Water landing',layers:[['splash',.85]]},
 woodBreak:{label:'Fence breaks',layers:[['dust',.4],['wood',1]]},
 harvest:{label:'Crop harvested',layers:[['soil',.25],['leaf',1]]},
 repairComplete:{label:'Fence repaired',layers:[['dust',.3],['sparkle',.65]]}
};
export const RANCH_REACTIONS=Object.freeze(Object.fromEntries(Object.entries(recipes).map(([id,r])=>[id,Object.freeze({label:r.label,layers:Object.freeze(r.layers.map(l=>Object.freeze(l)))})])));
export function emitRanchReaction(system,id,{origin,seed=1,strength=1,direction=[0,0],floor=0}={}){
 if(!Object.hasOwn(RANCH_REACTIONS,id)||typeof system?.emit!=='function'||!Array.isArray(origin)||origin.length!==3||!origin.every(Number.isFinite)||!Number.isFinite(seed)||!Number.isFinite(strength)||strength<0||strength>2||!Array.isArray(direction)||direction.length!==2||!direction.every(Number.isFinite)||!Number.isFinite(floor)||origin[2]<floor)throw RangeError('Invalid ranch reaction');
 let emitted=0;
 for(const [i,[type,weight]] of RANCH_REACTIONS[id].layers.entries()){
  emitted+=system.emit(type,{origin,seed:seed+i*71,strength:strength*weight,direction,floor});
 }
 return emitted; // Number requested/emitted, not the live count after budget eviction.
}
