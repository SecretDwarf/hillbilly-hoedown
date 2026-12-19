import {BALES_PER_WAGON,WAGONS_PER_RELAY} from '../../field-games/hay-relay.js';
import {loadMastery,reduceMastery,saveMastery} from './mastery.mjs';

function matches(token,kind,event){
 return token?.kind===kind&&token.actor==='human'&&token.success===true&&
  token.partyId===event.partyId&&token.roundId===event.roundId&&
  [1,2].includes(token.seat)&&[1,2].includes(token.wagon);
}

// Called by the accepted Showcase finish hook, never by a loose action or raw score.
export function acceptHayMastery(completion,storage,profileId='home'){
 const event=completion?.event,toss=completion?.hayTossToken,stack=completion?.hayStackToken;
 if(completion?.mode!=='solo'||completion.source!=='official'||completion.activity!=='hay'||
    event?.status!=='completed'||event.stacked!==WAGONS_PER_RELAY*BALES_PER_WAGON||
    typeof event.partyId!=='string'||!event.partyId||
    typeof event.roundId!=='string'||!event.roundId.trim()||event.roundId.trim()!==event.roundId||
    !matches(toss,'toss',event)||!matches(stack,'stack',event)||
    toss.seat!==stack.seat||toss.wagon!==toss.seat||stack.wagon===toss.wagon||
    !Number.isInteger(stack.slot)||stack.slot<1||stack.slot>BALES_PER_WAGON)return 'ineligible';

 let target;
 try{target=storage??globalThis.localStorage;}catch{return 'unavailable';}
 const {state,status}=loadMastery(target,profileId);
 if(status==='invalid'||status==='unavailable')return 'unavailable';
 // Buck the Hay Showcase has one relay turn. Preserve wagon order for the reducer.
 const actions=[toss,stack].sort((a,b)=>a.wagon-b.wagon).map(token=>({...token,turn:1,profileId}));
 const next=reduceMastery(state,{
  version:1,roundId:event.roundId,accepted:true,status:'completed',mode:'solo',source:'official',
  activity:'hay',rules:'standard',imported:false,custom:false,roleSwapped:true,actions
 });
 if(next===state)return state.proofs.some(p=>p.activity==='hay')?'already-earned':'ineligible';
 return saveMastery(target,next)?'earned':'unavailable';
}
