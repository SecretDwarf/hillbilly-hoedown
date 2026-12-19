import {ferryRoundTick,newFerryRound,landings,rocks,ferryCurrent} from '../../field-games/ferry.js';

const LOAD=2;
const PASS_SECONDS=.62;
const clamp=(x,low,high)=>Math.min(high,Math.max(low,x));
export function openCreekPilot(active=null){
 let state=newFerryRound('practice'),phase='loading',loaded=0,delivered=0,lost=0,recovered=0,pass=null;
 state.cargo=0;
 const view=()=>({phase,loaded,delivered,lost,recovered,cargo:state.cargo,x:state.x,y:state.y,
  canRecover:phase==='crossing'&&lost>recovered&&recovered<1,elapsed:state.elapsed,
  current:ferryCurrent(state.y),bankPass:pass?{progress:pass.elapsed/PASS_SECONDS,slot:loaded}:null});
 const requestPass=()=>{
  if(phase!=='loading'||loaded>=LOAD||pass)return false;
  pass={elapsed:0};return true;
 };
 const load=()=>{
  if(phase!=='loading'||loaded>=LOAD||(pass&&pass.elapsed<PASS_SECONDS))return false;
  loaded++;state.cargo=loaded;pass=null;return true;
 };
 const launch=()=>{if(phase==='loading'&&loaded===LOAD)phase='crossing';};
 const recover=()=>{if(view().canRecover){recovered++;state.cargo++;}};
 const tick=(steer,dt)=>{
  if(!Number.isFinite(dt)||dt<=0)return;
  if(phase==='loading'&&pass){
   pass.elapsed=Math.min(PASS_SECONDS,pass.elapsed+Math.min(.05,dt));
   return;
  }
  if(phase!=='crossing')return;
  const before=state.cargo;
  ferryRoundTick(state,Number.isFinite(steer)?clamp(steer,-1,1):0,Math.min(.05,dt));
  lost+=Math.max(0,before-state.cargo);
  if(state.finished){
   phase=state.y>=landings.finish&&state.cargo>0?'docked':'result';
  }
 };
 const unload=()=>{
  if(phase!=='docked')return;
  delivered=state.cargo;state.cargo=0;phase='result';
  if(active?.mode==='solo'&&active.activity==='pond')return Object.freeze({
   mode:active.mode,activity:active.activity,roundId:active.roundId,
   status:'completed',terminal:'far-bank-unload',delivered
  });
 };
 const cancel=()=>{if(phase!=='result'){phase='cancelled';delivered=0;pass=null;}};
 return {view,requestPass,load,launch,tick,unload,recover,cancel};
}

// An optional guided steering input. It cannot move the raft outside the
// existing physics or count a melon before the player unloads at the far bank.
export function creekGuide(s){
 const upcoming=rocks.find(r=>r.y>s.y&&r.y-s.y<1.45);
 const line=upcoming?-Math.sign(upcoming.x)*.4:0;
 return clamp((line-s.x)*1.6-ferryCurrent(s.y).force*.65,-1,1);
}


// A cached document can resume after Back, so close the live pilot before it
// is frozen. An already completed pilot keeps its result for display.
export function installCreekPageExit(target,currentPilot,clearTrip){
 target.addEventListener('pagehide',()=>{
  currentPilot().cancel();
  clearTrip();
 });
}
