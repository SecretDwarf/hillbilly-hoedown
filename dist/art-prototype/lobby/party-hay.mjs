import {saveFarmVisit,restoreFarmVisit} from './farm-route.mjs';
import {practiceStop} from './ranch-practice.mjs';
const KEY='hillbilly:party-hay-visit:v1';
export const HAY_RETURN='../art-prototype/lobby/?party=local&return=party-hay';
export const isHayReturn=search=>new URLSearchParams(search).get('return')==='party-hay';
const load=storage=>{try{return JSON.parse(storage?.getItem(KEY));}catch{return null;}};
const write=(storage,visit)=>{try{if(!storage)return false;storage.setItem(KEY,JSON.stringify(visit));return true;}catch{return false;}};
const ready=(visit,party)=>visit&&party?.completed&&!party.hayCompleted&&visit.partyId===party.partyId&&visit.afterRoundId===party.completed.roundId;
const launchHref=roundId=>'../../field-games/?party-hay='+encodeURIComponent(roundId)+'#hay';
export function startHayVisit(storage,party,state,roundId=Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('')){
 if(!party?.completed||party.hayCompleted||party.active)return null;
 const pending=load(storage);
 if(ready(pending,party)&&pending.result)return launchHref(pending.roundId);
 const visit={partyId:party.partyId,afterRoundId:party.completed.roundId,roundId,angle:state.angle,result:null};
 saveFarmVisit(storage,state);
 return write(storage,visit)?launchHref(roundId):null;
}
export function activeHayVisit(storage,search,party){
 const visit=load(storage);
 return ready(visit,party)&&visit.roundId===new URLSearchParams(search).get('party-hay')?visit:null;
}
export function finishHayVisit(storage,visit,match){
 const current=load(storage);
 if(!current||!visit||current.partyId!==visit.partyId||current.roundId!==visit.roundId||current.afterRoundId!==visit.afterRoundId||current.result)return false;
 if(match?.phase!=='finished'||match.turns?.length!==2||!match.result)return false;
 return write(storage,{...current,result:match.result,turns:match.turns});
}
export function restoreHayVisit(storage,party,defaults){
 const visit=load(storage);
 if(!ready(visit,party))return null;
 try{storage.removeItem(KEY);}catch{}
 const {finished:_,...state}=restoreFarmVisit(storage,defaults);
 const won=visit.result?{...party,hayCompleted:{roundId:visit.roundId,result:visit.result,turns:visit.turns}}:party;
 return {party:won,finished:!!visit.result,state:{...state,position:[...practiceStop('hay').position],angle:Number.isFinite(visit.angle)?visit.angle:state.angle}};
}
