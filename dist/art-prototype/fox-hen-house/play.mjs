import {createScene} from '../../movement/scene.js';
import {foxMesh} from '../fox/fox.js';
import {chickenMesh} from '../chicken/chicken.js';
import {fencePanelMesh} from '../fence/fence.js';
import {simplifiedFarmer} from '../farmer.js';
import {createFoxWatch,FOX_WATCH_TICK_MS} from './watch-round.mjs';
import {createFoxSoloSession} from './solo-session.mjs';
import {foxScore} from './score.mjs';
import {bindFoxTouch} from './touch-controls.mjs';
import {venue} from './venue.mjs';

const $=id=>document.getElementById(id);
const mode=new URLSearchParams(location.search).get('mode');
const solo=mode==='solo', watch=mode==='watch';
const humanRole='defender';
document.body.dataset.activity=venue.id;
document.body.dataset.mode=solo?'solo':watch?'watch':'select';
const portrait=matchMedia('(orientation: portrait)');
const mobile=matchMedia('(pointer: coarse)');
const rotationBlocked=()=>mobile.matches&&portrait.matches;

function boot(){
  if(!solo&&!watch){$('status').textContent='Choose Watch or Play solo from the ranch roster.';return;}
  let scene;
  try{scene=createScene($('yard'));}
  catch{$('status').textContent='This round needs a browser with WebGL.';return;}
  const objects={
    coop:scene.mesh(venue.landmark.mesh().data), fox:scene.mesh(foxMesh().data),
    defender:scene.mesh(simplifiedFarmer('blue').data), hen:scene.mesh(chickenMesh().data)
  };
  const fences=venue.fence.flatMap(({id,tagged,bounds:b})=>{
    const segments=Math.ceil((b.maxX-b.minX)/3);
    const width=(b.maxX-b.minX)/segments;
    return Array.from({length:segments},(_,i)=>({
      id,position:[b.minX+(i+.5)*width,(b.minY+b.maxY)/2,0],
      mesh:scene.mesh(fencePanelMesh({width,finish:tagged?'white':'natural',leftPost:i===0}).data)
    }));
  });
  const flat=(b,z,color)=>scene.mesh(new Float32Array([
    [b.minX,b.minY],[b.maxX,b.minY],[b.maxX,b.maxY],
    [b.minX,b.minY],[b.maxX,b.maxY],[b.minX,b.maxY]
  ].flatMap(p=>[...p,z,...color])));
  const ground=flat(venue.yard,-.02,[.36,.46,.26]);
  const pen=flat(venue.safePen.bounds,0,[.30,.58,.32]);
  const den=flat(venue.foxDen.bounds,0,[.56,.34,.20]);
  const yard=$('yard');
  const host=solo?createFoxSoloSession({partyId:crypto.randomUUID()}):null;
  const exhibit=watch?createFoxWatch():null;
  if(host)host.ready(humanRole);
  $('roles').textContent=solo?'You: Defender · Farmhand: Fox':'Watch only · Two farmhands';
  $('help').hidden=!solo;
  const held=new Set();
  const arrows=new Set(['KeyW','KeyA','KeyS','KeyD','ArrowUp','ArrowDown','ArrowLeft','ArrowRight']);
  let touch=null,last=null,lag=0;
  const inputAllowed=()=>solo&&!document.hidden&&!rotationBlocked()&&host.view().phase==='playing';
  function moveOrAct(method,...args){return inputAllowed() && host[method](...args);}
  function clear(){held.clear();lag=0;last=null;}
  window.addEventListener('blur',clear);
  portrait.addEventListener('change',clear);
  document.addEventListener('visibilitychange',clear);

  if(host){
    $('start').onclick=()=>{if(!rotationBlocked()&&host.start()) $('status').focus({preventScroll:true});};
    $('status').tabIndex=-1;
    touch=bindFoxTouch({view:window,doc:document,buttons:Object.fromEntries(
      ['left','right','up','down'].map(name=>[name,$(name)])),action:$('use'),role:humanRole,
      controls:{directional:(_role,vector)=>moveOrAct('direction',vector),interact:()=>moveOrAct('interact')},
      activeMs:()=>0});
    window.addEventListener('keydown',e=>{
      if(!inputAllowed()||e.target?.matches('button,a,input,select'))return;
      if(arrows.has(e.code)){e.preventDefault();if(!e.repeat)held.add(e.code);}
      if(e.code==='KeyE'&&!e.repeat){e.preventDefault();moveOrAct('keyboard',e);}
    });
    window.addEventListener('keyup',e=>held.delete(e.code));
  }

  function paint(state,positions){
    const eye=yard.clientWidth/Math.max(1,yard.clientHeight)>2.2?[8.6,10.4,9.8]:[7.4,9.8,8.6];
    scene.begin(eye,[0,.1,0],2.25,0);
    for(const mesh of [ground,pen,den])scene.paint(mesh);
    scene.paint(objects.coop,venue.landmark.position);
    for(const fence of fences)if(state.openGap!==fence.id)scene.paint(fence.mesh,fence.position);
    for(const [role,position] of Object.entries(positions))scene.paint(objects[role],[...position,0],venue.seats[role].angle);
    for(const hen of state.hens){
      const position=hen.position??positions[hen.carrier];
      if(position)scene.paint(objects.hen,[...position,hen.carrier ? .42 : 0]);
    }
  }
  const set=(id,value)=>{const node=$(id);if(node.textContent!==value)node.textContent=value;};

  function frame(now){
    const blocked=rotationBlocked();
    const dt=last===null?0:Math.min(120,now-last);
    last=now;
    let phase,live,round,positions;
    if(host){
      const v=host.tick(dt,{hidden:document.hidden||blocked});
      phase=v.phase;live=v.live;
      round=live?.round;positions=live?.positions;
      $('ready').hidden=phase!=='ready';
      $('start').disabled=v.readyMs!==0||blocked;
      $('controls').hidden=phase!=='playing'||blocked;
      if(phase==='ready')set('start',v.readyMs?'Start in '+Math.ceil(v.readyMs/1000):'Start round');
    }else{
      if(!document.hidden&&!blocked)lag+=dt;
      live=exhibit.snapshot();
      while(lag>=FOX_WATCH_TICK_MS&&!live.round.result&&!live.issue){
        lag-=FOX_WATCH_TICK_MS;
        live=exhibit.step();
      }
      round=live.round;positions=live.positions;phase=round.result?'result':'playing';
    }

    if(inputAllowed()){
      lag+=dt;
      while(lag>=FOX_WATCH_TICK_MS){
        lag-=FOX_WATCH_TICK_MS;
        const has=(a,b)=>held.has(a)||held.has(b);
        const vector=[Number(has('KeyD','ArrowRight'))-Number(has('KeyA','ArrowLeft')),
          Number(has('KeyS','ArrowDown'))-Number(has('KeyW','ArrowUp'))];
        if(vector.some(Boolean))host.direction(vector);else touch.step();
      }
      live=host.view().live;round=live.round;positions=live.positions;
    }

    document.body.dataset.phase=phase;
    const state=round?.state;
    if(state)paint(state,positions);
    else paint({openGap:null,hens:[]},Object.fromEntries(Object.entries(venue.seats).map(([r,s])=>[r,s.position])));
    const scores=round?.result?.scores??(state?foxScore(state):null);
    set('score',scores?'Saved: '+scores.saved+' · Stolen: '+scores.stolen:'');
    set('clock',round&&!round.result?Math.ceil(round.remainingMs/1000)+' s':'');
    set('status',blocked?'Rotate to landscape to continue.':round?.result?.status==='timeout'
      ?'Time is up. Only hens delivered to their destination count.':round?.result
      ?'Round complete.':live?.issue?'The Watch round could not continue.':phase==='ready'
      ?'Choose Start when you’re ready.':mode==='watch'?'The farmhands are playing.':'Gather hens and bring them to the safe pen.');
    if(phase!=='result'&&!live?.issue)requestAnimationFrame(frame);
  }
  requestAnimationFrame(frame);
}
boot();
