import {adjacentHomePlots,appendOwnedTileClaim,isClaimSide,normalizeOwnedTileClaims,resolveHomePlotSide} from './owned-tiles.mjs';

// Only accepted official Solo results can enter this offline prototype.
// The URL chooses a venue; it cannot create a score, trace, or land credit.
const KEY='hillbilly:home-trip:v1';
const CREEK_START='hillbilly:creek-pending:v1';
const empty=()=>({version:3,henRound:null,hayRound:null,hayBales:0,creekRound:null,creekMelons:0,claims:[]});
const id=v=>typeof v==='string'&&v.length>0&&v.length<=128;
const eggs=v=>Number.isInteger(v)&&v>=1&&v<=6;
// Pre-count saves only prove the first egg; keep that display intact.
export const homeEggCount=state=>state.henRound?(eggs(state.henEggs)?state.henEggs:1):0;
const bales=v=>Number.isInteger(v)&&v>=0&&v<=12;
const melons=v=>Number.isInteger(v)&&v>=0&&v<=2;
function sessionStorageSafe(){try{return globalThis.sessionStorage;}catch{return null;}}
function localStorageSafe(){try{return globalThis.localStorage;}catch{return null;}}
function legacyProgress(storage){
 try{
  const v=JSON.parse(storage?.getItem(KEY)??'null');
  if(v?.version===1&&id(v.henRound)&&(v.claimed===null||isClaimSide(v.claimed)))return {...empty(),henRound:v.henRound,claims:v.claimed?[v.claimed]:[]};
  if(![2,3].includes(v?.version)||(v.henRound!==null&&!id(v.henRound))||(v.hayRound!==null&&!id(v.hayRound))||
     !bales(v.hayBales)||(v.hayRound&&v.hayBales!==12)||!Array.isArray(v.claims)||
     v.claims.length>Number(!!v.henRound)+Number(!!v.hayRound)||v.claims.some(side=>!isClaimSide(side)))return empty();
  if(v.version===3&&(!melons(v.creekMelons)||(v.creekMelons===0?v.creekRound!==null:!id(v.creekRound))))return empty();
  return {...empty(),henRound:v.henRound,hayRound:v.hayRound,hayBales:v.hayBales,
   ...(v.henRound&&eggs(v.henEggs)?{henEggs:v.henEggs}:{}),
   ...(v.version===3?{creekRound:v.creekRound,creekMelons:v.creekMelons}:{}),claims:[...v.claims]};
 }catch{return empty();}
}
// Normalize legacy claims once while keeping the source progress record recoverable.
export function homeProgress(storage=localStorageSafe()){
 const legacy=legacyProgress(storage);
 return {...legacy,claims:normalizeOwnedTileClaims(legacy.claims,storage)};
}
function save(storage,state){
 try{const raw=JSON.stringify({...state,claims:legacyProgress(storage).claims});storage.setItem(KEY,raw);return storage.getItem(KEY)===raw;}
 catch{return false;}
}
export function hayHomeTrace(state){
 const count=state.hayBales;
 if(!bales(count)||count===0)return {status:'none',visibleBales:0,message:''};
 if(state.hayRound&&count===12)return {status:'complete',visibleBales:12,message:'Hay relay complete: both wagons loaded.'};
 // Some older saves lack a completion receipt. Keep the tally, but do not
 // draw the final bale as if both wagons were verified complete.
 return {status:'partial',visibleBales:Math.min(count,11),
  message:count===12?'Hay relay completion unverified.':'Partial hay load: '+count+' of 12 bales stacked.'};
}
export const pendingHomeSquares=state=>Number(!!state.henRound)+Number(!!state.hayRound)-state.claims.length;
export function homeClaimChoices(state){
 return pendingHomeSquares(state)>0?adjacentHomePlots(state.claims):[];
}
export function acceptHomeTrip(proof,storage=localStorageSafe()){
 const e=proof?.event;
 if(proof?.mode!=='solo'||proof.source!=='official'||e?.status==='cancelled'||!id(e?.roundId))return 'ineligible';
 const state=homeProgress(storage);
 const usedForLand=state.henRound===e.roundId||state.hayRound===e.roundId;
 if(proof.activity==='coop'){
  const catches=proof.confirmedCounts===undefined?proof.humanCatches:proof.confirmedCounts?.henCaught;
  if(e.status!=='completed'||e.result?.complete!==true||!eggs(catches)||
    (proof.humanCatches!==undefined&&proof.humanCatches!==catches))return 'ineligible';
  if(state.henRound||usedForLand)return 'already-earned';
  return save(storage,{...state,henRound:e.roundId,henEggs:catches})?'earned':'unavailable';
 }
 if(proof.activity!=='hay'||!['completed','timeout'].includes(e.status)||!bales(e.stacked)||
    proof.humanHay?.tossed!==true||e.stacked===0)return 'ineligible';
 const mastery=e.status==='completed'&&e.stacked===12&&proof.humanHay?.stacked===true;
 if(e.status==='completed'?!mastery:e.stacked===12)return 'ineligible';
 if(state.hayRound||usedForLand)return 'already-earned';
 const current=Math.max(state.hayBales,e.stacked);
 if(!mastery&&current===state.hayBales)return 'no-change';
 return save(storage,{...state,hayRound:mastery?e.roundId:null,hayBales:current})?(mastery?'earned':'partial'):'unavailable';
}
export function claimHomeSquare(choice,storage=localStorageSafe()){
 const state=homeProgress(storage);
 if(pendingHomeSquares(state)<1||!resolveHomePlotSide(choice,state.claims))return 'ineligible';
 return appendOwnedTileClaim(choice,storage)?'claimed':'unavailable';
}

// A Home departure arms one official trial in the same tab. The destination
// consumes it once; a preview URL or a standalone Retry never arms a trip.
export function armCreekTrip(roundId,session=sessionStorageSafe()){
 if(!id(roundId))return false;
 try{session.setItem(CREEK_START,roundId);return session.getItem(CREEK_START)===roundId;}
 catch{return false;}
}
export function takeCreekTrip(session=sessionStorageSafe()){
 try{
  const roundId=session.getItem(CREEK_START);
  session.removeItem(CREEK_START);
  return id(roundId)?Object.freeze({mode:'solo',activity:'pond',roundId}):null;
 }catch{return null;}
}
export function acceptCreekUnload(active,receipt,storage=localStorageSafe()){
 if(active?.mode!=='solo'||active.activity!=='pond'||!id(active.roundId)||
    receipt?.mode!=='solo'||receipt.activity!==active.activity||receipt.roundId!==active.roundId||
    receipt.status!=='completed'||receipt.terminal!=='far-bank-unload'||
    !melons(receipt.delivered)||receipt.delivered===0)return 'ineligible';
 const state=homeProgress(storage);
 if(state.creekRound===receipt.roundId||state.creekMelons>=receipt.delivered)return 'already-recorded';
 return save(storage,{...state,creekRound:receipt.roundId,creekMelons:receipt.delivered})?'recorded':'unavailable';
}
