import {mountGreasedPigAction} from './action-view.mjs';
import {mountGreasedPigResult} from './result-view.mjs';
import {mountGreasedPigReturn} from './return-view.mjs';
import {createGreasedPigSoloSession} from './solo-session.mjs';
import {createGreasedPigWatch} from './watch-round.mjs';
import {bindGreasedPigKeyboard} from './keyboard.mjs';
import {bindGreasedPigTouch} from './touch-controls.mjs';
import {GREASED_PIG_STEP_MS} from './movement.mjs';
import {hasGreasedPigRanchTrial,openGreasedPigRanchTrial} from './home-result.mjs';
import {readHomeDeparture} from '../travel/home-departure.mjs';
import {venue} from './venue.mjs';

const $=id=>document.getElementById(id);
const root=$('playtest'),stage=$('stage');
const departureId=new URLSearchParams(location.search).get('departure');
const hasDeparture=!!readHomeDeparture(departureId,venue.station.id);
$('practice-from-home').hidden=hasDeparture;
const portrait=matchMedia('(pointer: coarse) and (orientation: portrait)');
let acceptTrial,trialSettled=false;
let mode,solo,watch,action,keyboard,touch,renderResult,renderReturn,lastFrame,watchPending=0;
root.dataset.activity=venue.id;
// Local playtest IDs must work on a laptop's HTTP Wi-Fi address as well as localhost.
const localId=prefix=>prefix+'-'+Array.from(crypto.getRandomValues(new Uint32Array(4)),n=>n.toString(16).padStart(8,'0')).join('');
function clearInputs(){keyboard?.clear();touch?.clear();}
function text(id,value){if($(id).textContent!==value)$(id).textContent=value;}

function begin(selected){
  if(mode)return;
  try {
    action=mountGreasedPigAction(stage,{spectator:selected==='watch',showEntry:true});
  } catch {
    $('round').hidden=false;
    stage.replaceChildren();
    text('phase-label','Greased Pig needs a browser with WebGL.');
    return;
  }
  mode=selected;
  root.dataset.mode=mode;
  $('seats').hidden=true;
  $('round').hidden=false;
  renderResult=mountGreasedPigResult($('result-card'),{spectator:mode==='watch'});
  renderReturn=mountGreasedPigReturn($('return'),mode==='solo'&&hasDeparture?{
    departureId,returnTarget:{scene:'home',anchor:'noticeboard'}
  }:{});
  if(mode==='solo'){
    if(hasGreasedPigRanchTrial(departureId))text('playtest-kind','RECORDED RANCH TRIAL · NO LAND REWARD');
    solo=createGreasedPigSoloSession({partyId:localId('party'),mintRoundId:()=>localId('round'),releaseControls:clearInputs});
    solo.ready();
    const adapter={input:(...args)=>!portrait.matches&&!document.hidden&&solo.input(...args)};
    keyboard=bindGreasedPigKeyboard(window,adapter);
    touch=bindGreasedPigTouch({view:window,doc:document,buttons:action.buttons,sim:adapter});
  }else watch=createGreasedPigWatch({seed:19});
  update(0);
  requestAnimationFrame(frame);
}

function update(delta){
  const suspended=document.hidden||portrait.matches;
  $('rotation').hidden=!portrait.matches;
  if(suspended)clearInputs();
  let view;
  if(solo){
    const direction=keyboard.direction().map((n,i)=>Math.sign(n+touch.direction()[i]));
    view=solo.tick(delta,{hidden:suspended,direction});
  } else {
    let live=watch.snapshot();
    if(!suspended&&!live.result){
      watchPending+=delta;
      while(!live.result&&watchPending>=GREASED_PIG_STEP_MS){
        watchPending-=GREASED_PIG_STEP_MS;
        live=watch.step();
      }
    }
    view={phase:live.result?'result':'playing',live,remainingMs:live.remainingMs};
  }
  const {phase,readyMs,live,remainingMs}=view;
  const soloMode=mode==='solo',ready=phase==='ready',playing=phase==='playing',paused=phase==='paused';
  if(root.dataset.phase!==phase)root.dataset.phase=phase;
  if(view.identity){
    root.dataset.activity=view.identity.activity;
    root.dataset.humanSeat=view.identity.humanRole;
    root.dataset.roundId=view.identity.roundId;
  }
  text('seat-label',soloMode?'1 player · 1 farmhand':'2 farmhands · Watch only');
  text('phase-label',ready?(readyMs>0?'Ready in '+Math.ceil(readyMs/1000):'Ready to start'):
    paused?'Paused':phase==='cancelled'?'Round ended':phase==='result'?'Round complete':'');
  text('round-clock',remainingMs===null?'':Math.ceil(remainingMs/1000)+' s');
  $('start').hidden=!ready;
  $('start').disabled=readyMs!==0||suspended;
  $('pause').hidden=!soloMode||!playing;
  $('resume').hidden=!paused;
  $('leave').hidden=!soloMode||!(playing||paused);
  $('replay').hidden=!soloMode||phase!=='result';
  $('instructions').hidden=!soloMode||!playing;
  stage.hidden=!live;
  stage.inert=suspended||paused;
  if(live)action.render(live);
  renderResult(live?.result);
  if(acceptTrial&&!trialSettled&&phase==='result'){
    trialSettled=true;
    const received=acceptTrial(view);
    text('trial-status',received==='recorded'?'Catch recorded in the ranch ledger.':
      received==='unavailable'?'Catch confirmed, but the ranch ledger could not be saved.':'No new ranch result recorded.');
  }
  renderReturn(view);
}

function frame(now){
  update(lastFrame===undefined?0:Math.min(100,now-lastFrame));
  lastFrame=now;
  if(root.dataset.phase!=='cancelled')requestAnimationFrame(frame);
}
$('watch').onclick=()=>begin('watch');
$('solo').onclick=()=>begin('solo');
$('start').onclick=()=>{
  if(!portrait.matches&&solo?.start()){
    acceptTrial=openGreasedPigRanchTrial(departureId,solo.view().identity);
    update(0);
    stage.focus({preventScroll:true});
  }
};
$('pause').onclick=()=>{if(solo?.pause()){update(0);$('resume').focus();}};
$('resume').onclick=()=>{if(!portrait.matches&&solo?.resume()){update(0);stage.focus({preventScroll:true});}};
$('leave').onclick=()=>{if(solo?.cancel())update(0);};
$('replay').onclick=()=>{if(!portrait.matches&&solo?.replay()){
  acceptTrial=null;
  text('trial-status','');
  text('playtest-kind','LOCAL PLAYTEST · NO RANCH REWARDS');
  update(0);
  stage.focus({preventScroll:true});
}};
document.addEventListener('visibilitychange',()=>{clearInputs();lastFrame=undefined;});
portrait.addEventListener('change',()=>{clearInputs();lastFrame=undefined;});

// The Showcase can choose a local seat directly. Plain playtest and ranch
// departures still use the existing chooser.
const entry=new URLSearchParams(location.search).get('mode');
if(!departureId&&(entry==='watch'||entry==='solo'))begin(entry);
