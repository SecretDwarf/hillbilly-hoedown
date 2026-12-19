import {createFoxSolo} from './solo-round.mjs';
import {stepReady} from '../hud/round-timing.mjs';
import {venue} from './venue.mjs';

const tickMs=100;

// A local run opens exactly one simulator. The display reads its remaining
// time, and the Ready countdown never spends any of that simulation time.
export function createFoxSoloSession({
  partyId, mintRoundId=()=>crypto.randomUUID(), durationMs=30000, readyMs=3000
}={}){
  if(typeof partyId!=='string'||!partyId.trim()) throw new TypeError('Fox Solo needs a party ID');
  if(!Number.isFinite(durationMs)||durationMs<=0) throw new RangeError('Invalid Fox Solo duration');
  const initialPrep=stepReady(readyMs,0);
  if(initialPrep===null) throw new RangeError('Invalid Fox Ready duration');
  let prep=initialPrep, sessionPhase='idle', humanRole=null, driver=null, identity=null;
  let activeMs=0, queuedMs=0;

  function ready(role='defender'){
    if(sessionPhase!=='idle'||!Object.hasOwn(venue.seats,role)) return false;
    humanRole=role;
    sessionPhase='ready';
    return true;
  }

  function start(){
    if(sessionPhase!=='ready'||prep!==0) return false;
    const roundId=mintRoundId();
    if(typeof roundId!=='string'||!roundId.trim()||roundId===partyId) return false;
    driver=createFoxSolo({humanRole,durationMs});
    identity=Object.freeze({partyId,roundId,activity:venue.id,humanRole});
    sessionPhase='playing';
    return true;
  }

  function view(){
    const live=driver?.snapshot()??null;
    return {phase:live?.round.result?'result':sessionPhase,
      readyMs:sessionPhase==='ready'?prep:null,
      identity, remainingMs:live?.round.remainingMs??null, live};
  }

  function tick(deltaMs,{hidden=false}={}){
    if(!Number.isFinite(deltaMs)||deltaMs<=0||hidden) return view();
    if(sessionPhase==='ready') prep=stepReady(prep,deltaMs,{running:true,hidden:false});
    else if(sessionPhase==='playing'&&!driver.snapshot().round.result){
      queuedMs+=deltaMs;
      let nextStep=Math.min(tickMs,durationMs-activeMs);
      while(nextStep>0&&queuedMs>=nextStep&&!driver.snapshot().round.result){
        queuedMs-=nextStep;
        activeMs+=nextStep;
        driver.step(activeMs);
        nextStep=Math.min(tickMs,durationMs-activeMs);
      }
    }
    return view();
  }

  function input(method, ...args){
    return sessionPhase==='playing'&&!driver.snapshot().round.result &&
      driver.humanControls[method](humanRole,...args,activeMs);
  }

  return Object.freeze({ready,start,tick,view,
    keyboard:event=>input('keydown',event),
    direction:vector=>input('directional',vector),
    interact:()=>input('interact')
  });
}
