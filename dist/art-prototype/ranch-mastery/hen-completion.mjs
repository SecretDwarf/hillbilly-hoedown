import {loadMastery,reduceMastery,saveMastery} from './mastery.mjs';

// Called only from the Showcase accepted completion hook. A live catch or
// a raw scoreboard result does not supply the simulator-confirmed count.
export function acceptHenMastery(completion,storage,profileId='home'){
 const event=completion?.event,count=completion?.confirmedCounts?.henCaught;
 if(completion?.mode!=='solo'||completion.source!=='official'||completion.activity!=='coop'||
    event?.status!=='completed'||event.result?.complete!==true||
    !Number.isSafeInteger(count)||count<1)return 'ineligible';
 let target;
 try{target=storage??globalThis.localStorage;}catch{return 'unavailable';}
 const {state,status}=loadMastery(target,profileId);
 if(status==='invalid'||status==='unavailable')return 'unavailable';
 const next=reduceMastery(state,{
  version:1,roundId:event.roundId,accepted:true,status:'completed',mode:'solo',source:'official',
  activity:'coop',rules:'standard',imported:false,custom:false,
  actions:[{kind:'hen-catch',actor:'human',profileId,success:true}]
 });
 if(next===state)return state.proofs.some(p=>p.activity==='coop')?'already-earned':'ineligible';
 return saveMastery(target,next)?'earned':'unavailable';
}
