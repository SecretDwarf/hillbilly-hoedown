// Only accepted official Solo results can enter this offline prototype.
// The URL chooses a venue; it cannot create a score, trace, or land credit.
const KEY='hillbilly:home-trip:v1';
const sides=['west','east'];
const empty=()=>({version:2,henRound:null,hayRound:null,hayBales:0,claims:[]});
const id=v=>typeof v==='string'&&v.length>0&&v.length<=128;
const bales=v=>Number.isInteger(v)&&v>=0&&v<=12;
function localStorageSafe(){try{return globalThis.localStorage;}catch{return null;}}
export function homeProgress(storage=localStorageSafe()){
 try{
  const v=JSON.parse(storage?.getItem(KEY)??'null');
  if(v?.version===1&&id(v.henRound)&&(v.claimed===null||sides.includes(v.claimed)))return {...empty(),henRound:v.henRound,claims:v.claimed?[v.claimed]:[]};
  if(v?.version!==2||(v.henRound!==null&&!id(v.henRound))||(v.hayRound!==null&&!id(v.hayRound))||
     !bales(v.hayBales)||(v.hayRound&&v.hayBales!==12)||!Array.isArray(v.claims)||
     v.claims.length>Number(!!v.henRound)+Number(!!v.hayRound)||v.claims.some(side=>!sides.includes(side)))return empty();
  return {version:2,henRound:v.henRound,hayRound:v.hayRound,hayBales:v.hayBales,claims:[...v.claims]};
 }catch{return empty();}
}
function save(storage,state){
 try{const raw=JSON.stringify(state);storage.setItem(KEY,raw);return storage.getItem(KEY)===raw;}
 catch{return false;}
}
export const pendingHomeSquares=state=>Number(!!state.henRound)+Number(!!state.hayRound)-state.claims.length;
export function acceptHomeTrip(proof,storage=localStorageSafe()){
 const state=homeProgress(storage),e=proof?.event;
 if(proof?.mode!=='solo'||!id(e?.roundId))return 'ineligible';
 if(proof.activity==='coop'){
  if(e.status!=='completed'||e.result?.complete!==true||!Number.isInteger(proof.humanCatches)||proof.humanCatches<1)return 'ineligible';
  if(state.henRound)return 'already-earned';
  return save(storage,{...state,henRound:e.roundId})?'earned':'unavailable';
 }
 if(proof.activity!=='hay'||!['completed','timeout'].includes(e.status)||!bales(e.stacked)||
    proof.humanHay?.tossed!==true||e.stacked===0)return 'ineligible';
 const mastery=e.status==='completed'&&e.stacked===12&&proof.humanHay?.stacked===true;
 if(state.hayRound)return 'already-earned';
 const current=Math.max(state.hayBales,e.stacked);
 if(!mastery&&current===state.hayBales)return 'no-change';
 return save(storage,{...state,hayRound:mastery?e.roundId:null,hayBales:current})?(mastery?'earned':'partial'):'unavailable';
}
export function claimHomeSquare(side,storage=localStorageSafe()){
 const state=homeProgress(storage);
 if(!sides.includes(side)||pendingHomeSquares(state)<1)return 'ineligible';
 return save(storage,{...state,claims:[...state.claims,side]})?'claimed':'unavailable';
}
