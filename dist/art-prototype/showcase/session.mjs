import {createHenRound,HEN_TICK_SECONDS} from '../bots/hen-roundup.mjs';

export function createShowcaseSession({id=()=>crypto.randomUUID(),seed=17}={}){
 const partyId=id();
 let phase='menu',mode=null,active=null,terminal=null,driver=null,paused=false,lag=0,press=false;
 const records=new Map();
 const enter=next=>{
  if(!['watch','solo'].includes(next)||active)return false;
  mode=next;phase=next==='watch'?'flyover':'ranch';terminal=null;return true;
 };
 const ready=()=>{
  if(!['flyover','ranch'].includes(phase))return false;
  phase='ready';return true;
 };
 const start=()=>{
  if(!['ready','result'].includes(phase)||active)return false;
  const roundId=id();
  active={partyId,roundId};
  driver=createHenRound({partyId,roundId,seed,humanSeat:mode==='solo'?0:null,onTerminal:event=>{
   if(event.partyId!==active?.partyId||event.roundId!==active?.roundId)return;
   if(event.status==='completed'&&mode==='solo')records.set(event.roundId,event);
   terminal=event;active=null;paused=false;
   phase=event.status==='completed'?'result':mode==='watch'?'flyover':'ranch';
  }});
  phase='playing';terminal=null;paused=false;lag=0;press=false;return true;
 };
 const tick=(dt,move=[0,0])=>{
  if(phase!=='playing'||paused||!Number.isFinite(dt)||dt<=0)return;
  lag+=Math.min(.12,dt);
  while(phase==='playing'&&lag+1e-9>=HEN_TICK_SECONDS){
   lag-=HEN_TICK_SECONDS;
   const action=press;press=false;
   driver.tick({move,action});
  }
 };
 const action=()=>{if(phase==='playing'&&!paused&&driver.view().owner==='human')press=true;};
 const pause=()=>{if(phase==='playing'){paused=!paused;press=false;lag=0;}return paused;};
 const back=()=>{
  if(active)driver.cancel();
  phase=mode==='watch'?'flyover':'ranch';paused=false;press=false;driver=null;terminal=null;
 };
 const menu=()=>{if(active)driver.cancel();phase='menu';mode=null;paused=false;press=false;driver=null;terminal=null;};
 const view=()=>({phase,mode,paused,round:driver?.view()??null,terminal,recorded:records.size});
 return {enter,ready,start,tick,action,pause,back,menu,view};
}
