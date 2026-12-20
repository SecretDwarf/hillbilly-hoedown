import {venue} from './venue.mjs';
import {createRabbitHuntSoloSession} from './solo-session.mjs';
import {createRabbitHuntWatch,RABBIT_HUNT_WATCH_STEP_MS} from './watch-round.mjs';
import {mountRabbitHuntAction} from './action-view.mjs';
import {mountRabbitHuntResult} from './result-view.mjs';
import {mountRabbitHuntReturn} from './return-view.mjs';
import {bindRabbitHuntKeyboard} from './keyboard.mjs';
import {bindRabbitHuntTouch} from './touch-controls.mjs';
import {openRabbitHuntRanchTrial} from './home-result.mjs';
import {readHomeDeparture} from '../travel/home-departure.mjs';

const $=id=>document.getElementById(id);
const query=new URLSearchParams(location.search);
const mode=query.get('mode');
const root=$('playtest'),stage=$('stage'),roundPanel=$('round');
root.dataset.activity=venue.id;
const portrait=matchMedia('(pointer: coarse) and (orientation: portrait)');
const put=(id,text)=>{if($(id).textContent!==text)$(id).textContent=text;};
// Loopback and laptop HTTP Wi-Fi addresses both support getRandomValues.
const localId=prefix=>prefix+'-'+Array.from(crypto.getRandomValues(new Uint32Array(3)),x=>x.toString(16).padStart(8,'0')).join('');

function mount(){
  const isSolo=mode==='solo';
  const action=mountRabbitHuntAction(stage,{spectator:!isSolo});
  const showResult=mountRabbitHuntResult($('result-card'));
  const departure=query.get('departure');
  const trustedDeparture=isSolo&&readHomeDeparture(departure,venue.station.id);
  const showReturn=mountRabbitHuntReturn($('return'),trustedDeparture?{
    departureId:departure,returnTarget:{scene:'home',anchor:'noticeboard'}
  }:{});
  let acceptTrial=null;
  let keyboard,touch,watch,observed,watchBudget=0,inputBudget=0,lastFrame=null,painted;
  const clear=()=>{keyboard?.clear();touch?.clear();inputBudget=0;};
  const solo=isSolo?createRabbitHuntSoloSession({
    partyId:localId('rabbit-local'),mintRoundId:()=>localId('rabbit-round'),releaseControls:clear
  }):null;
  const blocked=()=>document.hidden||portrait.matches;
  const read=()=>solo?solo.view():{
    phase:observed.result?'result':'playing',live:observed,remainingMs:observed.remainingMs
  };
  const active=()=>!blocked()&&read().phase==='playing';
  function newWatch(){
    watch=createRabbitHuntWatch();
    observed=watch.snapshot();
    watchBudget=0;
  }
  function render(view){
    const {phase,live,remainingMs,readyMs,identity}=view;
    root.dataset.phase=phase;
    if(identity)root.dataset.roundId=identity.roundId;
    else delete root.dataset.roundId;
    // The clock can tick without moving a mesh. Redraw only on a scene change.
    if(live?.actors!==painted?.actors||live?.held!==painted?.held||
       live?.result!==painted?.result||live?.loose!==painted?.loose||!live!==!painted){
      action.render(live);
      painted=live;
    }
    showResult(live?.result);
    if(phase==='result'&&acceptTrial){
      const receipt=acceptTrial(view);
      acceptTrial=null;
      const note=receipt==='recorded'?'Recorded in My Ranch.':receipt==='unavailable'?
        'This browser could not save the trial result.':'No new ranch result.';
      put('trial-note',note);
      $('trial-note').hidden=false;
    }
    showReturn(view);
    stage.hidden=!live;
    stage.inert=phase==='paused';
    put('phase-label',phase==='ready'&&readyMs>0?'Ready in '+Math.ceil(readyMs/1000):
      ({ready:'Ready at '+venue.landmark.name,playing:'Round in progress',result:'Round over',paused:'Paused',cancelled:'Round cancelled'})[phase]);
    $('round-clock').hidden=remainingMs===null;
    put('round-clock',remainingMs===null?'':Math.ceil(remainingMs/1000)+'s');
    $('start').hidden=phase!=='ready';
    $('start').disabled=readyMs!==0;
    $('pause').hidden=!solo||phase!=='playing';
    $('resume').hidden=phase!=='paused';
    $('leave').hidden=!solo||!['playing','paused'].includes(phase);
    $('replay').hidden=phase!=='result';
  }
  function actionButton(id,fn,focus){
    $(id).addEventListener('click',()=>{
      if(blocked()||!fn())return;
      lastFrame=null;
      render(read());
      focus?.focus({preventScroll:true});
    });
  }
  if(solo){
    const adapter={input(role,command){
      if(!active())return false;
      const accepted=solo.input(role,command);
      if(accepted&&command.type==='interact')render(read());
      return accepted;
    }};
    keyboard=bindRabbitHuntKeyboard(window,adapter);
    touch=bindRabbitHuntTouch({view:window,doc:document,buttons:action.buttons,sim:adapter});
    solo.ready();
    actionButton('start',()=>{
      if(!solo.start())return false;
      if(trustedDeparture)acceptTrial=openRabbitHuntRanchTrial(departure,read().identity);
      if(acceptTrial)put('playtest-kind','Recorded ranch trial · No land reward');
      return true;
    },stage);
    actionButton('pause',solo.pause,$('resume'));
    actionButton('resume',solo.resume,stage);
    actionButton('leave',()=>{if(!solo.cancel())return false;acceptTrial=null;return true;});
  }else newWatch();
  actionButton('replay',()=>{
    if(solo&&!solo.replay())return false;
    if(!solo)newWatch();
    $('trial-note').hidden=true;
    put('playtest-kind','Local playtest · No ranch rewards');
    return true;
  },stage);
  root.dataset.mode=mode;
  root.dataset.humanSeats=isSolo?'1':'0';
  root.dataset.botSeats=isSolo?'1':'2';
  put('seat-label',isSolo?'1 player · Rabbit, with a farmer bot':'2 farmhands · No player controls');
  $('seats').hidden=true;
  function availability(){
    lastFrame=null;
    clear();
    $('rotation').hidden=!portrait.matches;
    roundPanel.hidden=portrait.matches;
    roundPanel.inert=portrait.matches;
  }
  portrait.addEventListener('change',availability);
  document.addEventListener('visibilitychange',availability);
  availability();
  render(read());

  function frame(now){
    const delta=lastFrame===null?0:Math.min(250,now-lastFrame);
    lastFrame=now;
    if(!blocked()&&delta>0){
      if(solo){
        if(['ready','playing'].includes(read().phase)){
          solo.tick(delta);
          if(active()){
            inputBudget+=delta;
            while(inputBudget>=RABBIT_HUNT_WATCH_STEP_MS&&active()){
              inputBudget-=RABBIT_HUNT_WATCH_STEP_MS;
              // One movement dispatch even when both input devices are held.
              const [dx,dy]=touch.direction();
              if(dx||dy)touch.tick();
              else keyboard.tick();
            }
          }
          render(read());
        }
      }else if(!observed.result){
        watchBudget+=delta;
        while(watchBudget>=RABBIT_HUNT_WATCH_STEP_MS&&!observed.result){
          watchBudget-=RABBIT_HUNT_WATCH_STEP_MS;
          observed=watch.step();
        }
        render(read());
      }
    }
    requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}

if(mode==='solo'||mode==='watch'){
  try{mount();}
  catch(error){
    console.error(error);
    roundPanel.hidden=false;
    put('phase-label','Rabbit Hunt could not start. Check that WebGL is available.');
  }
}
