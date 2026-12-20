import {stepReady} from '../hud/round-timing.mjs';
import {createRabbitHuntSolo} from './solo-round.mjs';
import {RABBIT_HUNT_STANDARD_DURATION_MS} from './round-model.mjs';
import {rabbitHuntOppositeRole} from './score.mjs';

const FARMHAND_STEP_MS=100;

export function createRabbitHuntSoloSession({
  partyId,humanRole='rabbit',mintRoundId=()=>crypto.randomUUID(),
  readyMs=3000,durationMs=RABBIT_HUNT_STANDARD_DURATION_MS,releaseControls=()=>{},onCancel=()=>{}
}={}){
  if(typeof partyId!=='string'||!partyId.trim())throw new TypeError('Rabbit Hunt Solo needs a party ID');
  if(!rabbitHuntOppositeRole(humanRole))throw new TypeError('Rabbit Hunt Solo needs an authored human seat');
  if(!Number.isSafeInteger(durationMs)||durationMs<=0)throw new RangeError('Invalid Rabbit Hunt duration');
  let prep=stepReady(readyMs,0);
  if(prep===null)throw new RangeError('Invalid Rabbit Hunt Ready duration');
  let phase='idle',identity=null,round=null,fractionMs=0;
  const usedRoundIds=new Set();

  function ready(){
    if(phase!=='idle')return false;
    phase='ready';
    return true;
  }

  function openRound(){
    const roundId=mintRoundId();
    if(typeof roundId!=='string'||!roundId.trim()||roundId===partyId||usedRoundIds.has(roundId))return false;
    round=createRabbitHuntSolo({humanRole,durationMs});
    usedRoundIds.add(roundId);
    fractionMs=0;
    identity=Object.freeze({partyId,roundId,activity:'G03',humanRole});
    phase='playing';
    return true;
  }

  function start(){return phase==='ready'&&prep===0&&openRound();}

  function replay(){
    if(phase!=='playing'||!round.snapshot().result||!openRound())return false;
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
    // Discard directions pressed under the pause overlay as well.
    releaseControls();
    if(phase!=='paused')return false;
    phase='playing';
    return true;
  }

  function cancel(){
    if(!['playing','paused'].includes(phase)||round.snapshot().result)return false;
    // Retire the round before notifying anyone; even a reentrant control
    // or clock callback must not turn this cancellation into a result.
    phase='cancelled';
    round=null;
    fractionMs=0;
    releaseControls();
    onCancel(Object.freeze({partyId:identity.partyId,roundId:identity.roundId,status:'cancelled'}));
    return true;
  }

  function view(){
    const live=round?.snapshot()??null;
    return Object.freeze({phase:live?.result?'result':phase,readyMs:phase==='ready'?prep:null,
      identity,remainingMs:live?.remainingMs??null,live});
  }

  function tick(deltaMs,{hidden=false,roundId=identity?.roundId}={}){
    if(roundId!==identity?.roundId||hidden||!Number.isFinite(deltaMs)||deltaMs<=0)return view();
    if(phase==='ready'){
      prep=stepReady(prep,deltaMs,{running:true,hidden:false});
    }else if(phase==='playing'){
      let live=round.snapshot();
      if(live.result)return view();
      const elapsed=Math.min(live.remainingMs,deltaMs+fractionMs);
      let whole=Math.floor(elapsed);
      fractionMs=elapsed-whole;
      // Segment at bot decision boundaries measured on the simulator clock.
      // A deadline at the same instant always settles before a bot acts.
      while(whole>0&&!live.result){
        const step=Math.min(whole,FARMHAND_STEP_MS-live.now%FARMHAND_STEP_MS);
        live=round.advance(step);
        whole-=step;
        if(!live.result&&live.now%FARMHAND_STEP_MS===0){
          round.stepFarmhand();
          live=round.snapshot();
        }
      }
    }
    return view();
  }

  function input(role,action,roundId=identity?.roundId){
    return phase==='playing'&&roundId===identity?.roundId&&round.input(role,action);
  }

  return Object.freeze({ready,start,pause,resume,cancel,replay,view,tick,input});
}
