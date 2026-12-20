import {readHomeDeparture} from '../travel/home-departure.mjs';
import {venue} from './venue.mjs';

const armKey='hillbilly:greased-pig-ranch-trial:v1';
const resultKey='hillbilly:home-greased-pig-result:v1';
const validId=id=>typeof id==='string'&&/^[a-z0-9-]{8,80}$/i.test(id);
function browserStore(key){try{return globalThis[key];}catch{return undefined;}}
const activeDeparture=(id,session)=>{
  const departure=readHomeDeparture(id,venue.station.id,session);
  return !!departure&&!departure.completed&&!departure.cancelled;
};

export function armGreasedPigRanchTrial(id,session=browserStore('sessionStorage')){
  if(!activeDeparture(id,session))return false;
  try{
    session.setItem(armKey,id);
    return session.getItem(armKey)===id;
  }catch{return false;}
}

export function hasGreasedPigRanchTrial(id,session=browserStore('sessionStorage')){
  try{return activeDeparture(id,session)&&session.getItem(armKey)===id;}
  catch{return false;}
}

export function readGreasedPigRanchResult(storage=browserStore('localStorage')){
  try{
    const value=JSON.parse(storage.getItem(resultKey));
    return value?.version===1&&value.activity===venue.id&&validId(value.roundId)&&value.catches===1?value:null;
  }catch{return null;}
}

// Bind a Home-armed trial to exactly the first real Solo round. Reloading
// or replaying cannot turn a new simulator run into the original trial.
export function openGreasedPigRanchTrial(id,identity,session=browserStore('sessionStorage'),storage=browserStore('localStorage')){
  if(!hasGreasedPigRanchTrial(id,session)||identity?.activity!==venue.id||identity.humanRole!=='human'||
    !validId(identity.partyId)||!validId(identity.roundId))return null;
  try{
    session.removeItem(armKey);
    if(session.getItem(armKey)!==null)return null;
  }catch{return null;}
  const {partyId,roundId}=identity;
  let terminal=false;
  return view=>{
    if(terminal||view?.phase!=='result'||!activeDeparture(id,session)||
      view.identity?.activity!==venue.id||view.identity.humanRole!=='human'||
      view.identity.partyId!==partyId||view.identity.roundId!==roundId)return 'ineligible';
    terminal=true;
    const {result,catchLedger,seats}=view.live??{};
    if(result?.status!=='completed'||result.reason!=='catch-confirmed'||result.winner!=='human'||
      result.scores?.human!==1||result.scores.farmhand!==0||seats?.human!=='player'||seats?.farmhand!=='bot'||
      catchLedger?.length!==1||catchLedger[0]?.role!=='human'||catchLedger[0].kind!=='catch'||
      catchLedger[0].at!==result.elapsedMs)return 'ineligible';
    if(readGreasedPigRanchResult(storage)?.roundId===roundId)return 'already-recorded';
    try{
      const raw=JSON.stringify({version:1,activity:venue.id,roundId,catches:1});
      storage.setItem(resultKey,raw);
      return storage.getItem(resultKey)===raw?'recorded':'unavailable';
    }catch{return 'unavailable';}
  };
}
