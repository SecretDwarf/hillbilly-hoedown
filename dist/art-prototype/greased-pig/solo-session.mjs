import {roundLength} from '../../pig-rules.js';
import {stepReady} from '../hud/round-timing.mjs';
import {GREASED_PIG_STEP_MS} from './movement.mjs';
import {createGreasedPigSolo} from './solo-round.mjs';

export function createGreasedPigSoloSession({
  partyId,mintRoundId=()=>crypto.randomUUID(),readyMs=3000,durationMs=roundLength,random=Math.random,releaseControls=()=>{},onCancel=()=>{}
}={}){
  if(typeof partyId!=='string'||!partyId.trim())throw new TypeError('Greased Pig Solo needs a party ID');
  if(!Number.isSafeInteger(durationMs)||durationMs<=0)throw new RangeError('Invalid Greased Pig duration');
  let prep=stepReady(readyMs,0);
  if(prep===null)throw new RangeError('Invalid Greased Pig Ready duration');

  let phase='idle',round=null,identity=null,pendingMs=0;
  const usedRoundIds=new Set();

  function ready(){
    if(phase!=='idle')return false;
    phase='ready';
    return true;
  }

  function openRound(){
    const roundId=mintRoundId();
    if(typeof roundId!=='string'||!roundId.trim()||roundId===partyId||usedRoundIds.has(roundId))return false;
    round=createGreasedPigSolo({durationMs,random});
    usedRoundIds.add(roundId);
    pendingMs=0;
    identity=Object.freeze({partyId,roundId,activity:'G02',humanRole:'human'});
    phase='playing';
    return true;
  }

  function start(){return phase==='ready'&&prep===0&&openRound();}

  function replay(){
    if(phase!=='playing'||!round?.snapshot().result||!openRound())return false;
    releaseControls();
    return true;
  }

  function pause(){
    if(phase!=='playing'||round.snapshot().result)return false;
    phase='paused';
    releaseControls();
    return true;
  }

  function resume(){
    if(phase!=='paused')return false;
    // Discard controls pressed while the pause screen was open too.
    releaseControls();
    phase='playing';
    return true;
  }

  function cancel(){
    if(!['playing','paused'].includes(phase)||round.snapshot().result)return false;
    // Retire the simulator before notifying a caller. A queued timer or
    // input (including reentrant calls from this callback) cannot finish it.
    phase='cancelled';
    round=null;
    pendingMs=0;
    releaseControls();
    onCancel(Object.freeze({partyId:identity.partyId,roundId:identity.roundId,status:'cancelled'}));
    return true;
  }

  function view(){
    const live=round?.snapshot()??null;
    return {phase:live?.result?'result':phase,readyMs:phase==='ready'?prep:null,
      identity,remainingMs:live?.remainingMs??null,live};
  }

  function tick(deltaMs,{hidden=false,direction,roundId=identity?.roundId}={}){
    if(roundId!==identity?.roundId||hidden||!Number.isFinite(deltaMs)||deltaMs<=0)return view();
    if(phase==='ready'){
      prep=stepReady(prep,deltaMs,{running:true,hidden:false});
    }else if(phase==='playing'){
      let live=round.snapshot();
      // Buffer wall-clock fragments only to schedule simulator steps. The
      // round's remaining time is the authoritative clock, including the
      // final partial tick if the duration does not divide evenly.
      if(!live.result){
        pendingMs=Math.min(live.remainingMs,pendingMs+deltaMs);
        for(let step=Math.min(GREASED_PIG_STEP_MS,live.remainingMs);
            !live.result&&step>0&&pendingMs>=step;
            step=Math.min(GREASED_PIG_STEP_MS,live.remainingMs)){
          pendingMs-=step;
          live=round.move({human:direction});
        }
      }
    }
    return view();
  }

  // Queue owners can retain the ID to prevent stale work from crossing Replay.
  function input(role,action,roundId=identity?.roundId){
    return phase==='playing'&&roundId===identity?.roundId&&round.input(role,action);
  }
  return Object.freeze({ready,start,pause,resume,cancel,replay,view,tick,input});
}
