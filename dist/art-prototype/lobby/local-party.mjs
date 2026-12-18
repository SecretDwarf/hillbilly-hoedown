export const HEN_ACTIVITY='coop';
const KEY='hillbilly:offline-party:v1';
const uuid=()=>Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
export const newParty=(partyId=uuid())=>({partyId,active:null,completed:null});
export const partyRoundLabel=party=>party.completed?'Round complete':'Round 1/1';
export function startPartyRound(party,roundId=uuid()){
 if(party.active||party.completed)return party;
 return {...party,active:{activity:HEN_ACTIVITY,partyId:party.partyId,roundId}};
}
export function roundupTerminal(active,roundup){
 if(!active)return null;
 const {partyId,roundId}=active;
 if(roundup?.phase==='finished'&&roundup.result?.complete)return {partyId,roundId,status:'completed',scores:roundup.scores,result:roundup.result};
 return {partyId,roundId,status:'cancelled'};
}
export function acceptPartyTerminal(party,event){
 if(!party.active||event?.partyId!==party.partyId||event.roundId!==party.active.roundId)return party;
 if(event.status==='cancelled')return {...party,active:null};
 if(event.status!=='completed'||!event.result?.complete||!event.scores||!event.result.winners?.length)return party;
 return {...party,active:null,completed:{activity:HEN_ACTIVITY,roundId:event.roundId,scores:event.scores,result:event.result}};
}
export function loadParty(storage){
 try{
  const saved=JSON.parse(storage?.getItem(KEY));
  if(typeof saved?.partyId==='string')return {...saved,active:null};
 }catch{}
 return null;
}
export function saveParty(storage,party){
 try{storage?.setItem(KEY,JSON.stringify({...party,active:null}));}catch{}
}
