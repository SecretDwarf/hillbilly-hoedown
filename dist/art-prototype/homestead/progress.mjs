// First offline home trip. The only accepted source is the active official Solo session,
// never a URL, spectator score, or a raw query-string receipt.
const KEY='hillbilly:home-trip:v1';
const empty=()=>({version:1,henRound:null,claimed:null});
const sides=['west','east'];

export function homeProgress(storage=localStorageSafe()){
 try{
  const v=JSON.parse(storage?.getItem(KEY)??'null');
  if(v?.version!==1||typeof v.henRound!=='string'||!v.henRound.length||v.henRound.length>128||
     (v.claimed!==null&&!sides.includes(v.claimed)))return empty();
  return {version:1,henRound:v.henRound,claimed:v.claimed};
 }catch{return empty();}
}
function localStorageSafe(){try{return globalThis.localStorage;}catch{return null;}}
function save(storage,state){
 try{
  const raw=JSON.stringify(state);
  storage.setItem(KEY,raw);
  return storage.getItem(KEY)===raw;
 }catch{return false;}
}
export function acceptHomeTrip(proof,storage=localStorageSafe()){
 const state=homeProgress(storage);
 const e=proof?.event;
 if(proof?.mode!=='solo'||proof?.activity!=='coop'||e?.status!=='completed'||
    e?.result?.complete!==true||!Number.isInteger(proof.humanCatches)||proof.humanCatches<1||
    typeof e.roundId!=='string'||!e.roundId.length||e.roundId.length>128)return 'ineligible';
 if(state.henRound)return 'already-earned';
 return save(storage,{...state,henRound:e.roundId})?'earned':'unavailable';
}
export function claimHomeSquare(side,storage=localStorageSafe()){
 const state=homeProgress(storage);
 if(!sides.includes(side)||!state.henRound||state.claimed!==null)return 'ineligible';
 return save(storage,{...state,claimed:side})?'claimed':'unavailable';
}
