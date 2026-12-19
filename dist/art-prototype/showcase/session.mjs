import {createHenRound,HEN_TICK_SECONDS} from '../bots/hen-roundup.mjs';

import {createHayRound} from '../bots/hay-relay.mjs';

// Drivers report their actual activity and configured human seat separately from scores.
export function matchesShowcaseTerminal(active,event,actor){
 return Boolean(active&&event&&actor&&event.partyId===active.partyId&&event.roundId===active.roundId&&
  actor.activity===active.activity&&actor.humanSeat===active.humanSeat);
}

// No missing or unrecognized code may reach Results or the home reward callback.
export function showcaseTerminalStatus(event){
 const status=event?.status;
 return status==='completed'||status==='timeout'||status==='cancelled'?status:null;
}

const defaultMakeRound=(activity,options)=>(activity==='hay'?createHayRound:createHenRound)(options);

export function createShowcaseSession({id=()=>crypto.randomUUID(),seed=17,onSoloComplete=()=>{},makeRound=defaultMakeRound}={}){
 const partyId=id();
 const emptyCounts=()=>({henCaught:0,hayTossed:0,hayStacked:0});
 let phase='menu',mode=null,activity='coop',active=null,terminal=null,driver=null,paused=false,lag=0,press=false,confirmedCounts=emptyCounts();
 const humanSeatForRound=()=>mode==='solo'?(activity==='hay'?1:0):null;
 const records=new Map();
 const issuedRoundIds=new Set();
 let nextRoundNumber=0;
 let readySource='practice',roundSource='practice',hayTossToken=null,hayStackToken=null,henOutcome=null,hayOutcome=null;
 const mintRoundId=()=>{
  let roundId=id();
  // Never reuse an ID within the party, including cancelled rounds.
  while(typeof roundId!=='string'||!roundId.trim()||issuedRoundIds.has(roundId)||roundId===partyId){
   roundId=partyId+':round:'+String(++nextRoundNumber);
  }
  issuedRoundIds.add(roundId);
  return roundId;
 };
 const enter=next=>{
  if(!['watch','solo'].includes(next)||active)return false;
  mode=next;phase=next==='watch'?'flyover':'ranch';terminal=null;return true;
 };
 const ready=(next=activity,{source}={})=>{
  if(!['flyover','ranch'].includes(phase)||!['coop','hay'].includes(next))return false;
  readySource=source==='official'||source==='custom'?source:'practice';
  activity=next;phase='ready';return true;
 };
 const start=()=>{
  if(!['ready','result'].includes(phase)||active)return false;
  const roundId=mintRoundId();
  // A trip can authorize its initial round only; replay is always practice.
  roundSource=mode==='solo'&&phase==='ready'?readySource:'practice';
  readySource='practice';
  const humanSeat=humanSeatForRound();
  active=Object.freeze({partyId,roundId,activity,humanSeat});
  driver=makeRound(activity,{partyId,roundId,seed,humanSeat,onTerminal:(event,actor)=>{
   if(!matchesShowcaseTerminal(active,event,actor))return;
   const status=showcaseTerminalStatus(event);
   if(status===null)return;
   // Consume the active identity before applying any effects. Duplicate delivery is a no-op.
   active=null;
   if(status!=='cancelled'&&mode==='solo')records.set(event.roundId,event);
   terminal=event;paused=false;
   phase=status!=='cancelled'?'result':mode==='watch'?'flyover':'ranch';
  }});
  phase='playing';terminal=null;paused=false;lag=0;press=false;confirmedCounts=emptyCounts();hayTossToken=null;hayStackToken=null;henOutcome=null;hayOutcome=null;return true;
 };
 const tick=(dt,move=[0,0])=>{
  if(phase!=='playing'||paused||!Number.isFinite(dt)||dt<=0)return;
  lag+=Math.min(.12,dt);
  while(phase==='playing'&&lag+1e-9>=HEN_TICK_SECONDS){
   lag-=HEN_TICK_SECONDS;
   const action=press;press=false;
   const step=driver.tick({move,action});
   // Count simulator outcomes, not the presentation's attempt/phase indicators.
   const humanAttempt=action&&driver.lastActionOwner?.()==='human';
   const confirmed=humanAttempt?driver.lastConfirmedAction?.():null;
   if(activity==='coop'&&humanAttempt){
    if(confirmed==='hen-catch')henOutcome='success';
    else if(step?.attempt==='miss')henOutcome='miss';
   }
   if(activity==='coop'&&confirmed==='hen-catch')confirmedCounts.henCaught++;
   if(activity==='hay'&&confirmed==='hay-toss-first')confirmedCounts.hayTossed++;
   if(activity==='hay'&&confirmed==='hay-stack-second')confirmedCounts.hayStacked++;
   if(activity==='hay'&&humanAttempt){
    hayOutcome=driver.lastActionOutcome?.()??null;
    hayTossToken??=driver.lastTossToken?.()??null;
    hayStackToken??=driver.lastStackToken?.()??null;
   }
   if(phase==='result'&&mode==='solo'){
    const {henCaught,hayTossed,hayStacked}=confirmedCounts;
    onSoloComplete({mode,activity,source:roundSource,event:terminal,
     confirmedCounts:Object.freeze({...confirmedCounts}),humanCatches:henCaught,
     humanHay:{tossed:hayTossed>0,stacked:hayStacked>0},
     ...(activity==='hay'?{hayTossToken,hayStackToken}:{})});
   }
  }
 };
 const action=()=>{if(phase==='playing'&&!paused&&driver.view().owner==='human')press=true;};
 const pause=()=>{if(phase==='playing'){paused=!paused;press=false;}return paused;};
 const back=()=>{
  if(active)driver.cancel();
  phase=mode==='watch'?'flyover':'ranch';paused=false;press=false;driver=null;terminal=null;
 };
 const menu=()=>{if(active)driver.cancel();phase='menu';mode=null;paused=false;press=false;driver=null;terminal=null;};
 const view=()=>{
  const round=driver?.view()??null;
  const showing=phase==='playing'&&!paused&&mode==='solo';
  const henFeedback=showing&&activity==='coop'&&round?.owner==='human'?henOutcome:null;
  const actionFeedback=activity==='hay'?(showing?hayOutcome:null):henFeedback?{
   state:henFeedback,message:henFeedback==='success'?'Hen caught!':'Missed. Get closer and try again.'
  }:null;
  return {phase,mode,activity,paused,round,terminal,humanSeat:humanSeatForRound(),recorded:records.size,henOutcome:henFeedback,actionFeedback};
 };
 const clearInput=()=>{press=false;};
 return {enter,ready,start,tick,action,pause,back,menu,view,clearInput};
}
