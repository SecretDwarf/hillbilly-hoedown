import {readHomeDeparture} from '../travel/home-departure.mjs';
import {venue} from './venue.mjs';

const armKey='hillbilly:rabbit-hunt-ranch-trial:v1';
const resultKey='hillbilly:home-rabbit-hunt-result:v1';
const validId=id=>typeof id==='string'&&/^[a-z0-9-]{8,80}$/i.test(id);
function browserStore(key){try{return globalThis[key];}catch{return undefined;}}
function activeDeparture(id,session){
  if(!session)return false;
  const trip=readHomeDeparture(id,venue.station.id,session);
  return !!trip&&!trip.completed&&!trip.cancelled;
}

export function armRabbitHuntRanchTrial(id,session=browserStore('sessionStorage')){
  if(!activeDeparture(id,session))return false;
  try{
    session.setItem(armKey,id);
    return session.getItem(armKey)===id;
  }catch{return false;}
}

export function readRabbitHuntRanchResult(storage=browserStore('localStorage')){
  try{
    const entry=JSON.parse(storage.getItem(resultKey));
    return entry?.version===1&&entry.activity===venue.id&&validId(entry.roundId)&&
      validId(entry.departureId)&&entry.stashed===1?entry:null;
  }catch{return null;}
}

// Only the first Solo round reached through a matching Home trial can
// report a carrot. A URL, a result card, and a return pose are not receipts.
export function openRabbitHuntRanchTrial(id,identity,session=browserStore('sessionStorage'),storage=browserStore('localStorage')){
  if(!activeDeparture(id,session)||identity?.activity!==venue.id||identity.humanRole!=='rabbit'||
    !validId(identity.partyId)||!validId(identity.roundId)||identity.partyId===identity.roundId)return null;
  try{
    if(session.getItem(armKey)!==id)return null;
    session.removeItem(armKey);
    if(session.getItem(armKey)!==null)return null;
  }catch{return null;}
  const {partyId,roundId}=identity;
  let settled=false;
  return view=>{
    const current=view?.identity;
    if(settled||view?.phase!=='result'||!activeDeparture(id,session)||current?.activity!==venue.id||
      current.humanRole!=='rabbit'||current.partyId!==partyId||current.roundId!==roundId)return 'ineligible';
    settled=true;
    const {result,seats,banked}=view.live??{};
    const deposit=Array.isArray(banked)?banked[0]:null;
    if(result?.status!=='completed'||result.reason!=='carrot-stashed'||result.winner!=='rabbit'||
      result.scores?.rabbit!==1||result.scores?.farmer!==0||seats?.human!=='rabbit'||seats?.farmhand!=='farmer'||
      banked?.length!==1||typeof deposit?.objectId!=='string'||!deposit.objectId||
      deposit.position?.[0]!==venue.burrow[0]||deposit.position?.[1]!==venue.burrow[1])return 'ineligible';
    const previous=readRabbitHuntRanchResult(storage);
    if(previous?.roundId===roundId||previous?.departureId===id)return 'already-recorded';
    try{
      const raw=JSON.stringify({version:1,activity:venue.id,roundId,departureId:id,stashed:1});
      storage.setItem(resultKey,raw);
      return storage.getItem(resultKey)===raw?'recorded':'unavailable';
    }catch{return 'unavailable';}
  };
}
