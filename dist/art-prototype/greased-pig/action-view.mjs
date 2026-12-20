import {createScene} from '../../movement/scene.js';
import {pigMesh} from '../pig/pig.js';
import {farmerLook} from '../player-look/farmer-look.mjs';
import {projectInteractionAnchor} from '../interface/interaction-indicators.mjs';
import {readStillCamera} from '../showcase/access-preferences.mjs';
import {greasedPigIdleSet} from './idle-set.mjs';
import {venue} from './venue.mjs';
import {greasedPigOpeningCamera} from './opening-camera.mjs';
import {greasedPigResultCamera} from './result-camera.mjs';
import {greasedPigOutcomeArt} from './outcome-art.mjs';
import {greasedPigInGrabReach} from './round-input.mjs';

const controls=[
  ['up','Move up','↑'],['left','Move left','←'],['down','Move down','↓'],['right','Move right','→'],
  ['grab','Grab','Grab'],['shiftLeft','Shift left','Shift left'],['shiftRight','Shift right','Shift right']
];

// A view only: the host supplies simulator frames and binds the returned
// buttons to the established input adapter. Rendering never advances time.
export function mountGreasedPigAction(host,{spectator=false,showEntry=false}={}){
  const doc=host.ownerDocument;
  const create=(parent,tag,className)=>{
    const element=doc.createElement(tag);
    element.className=className;
    parent.append(element);
    return element;
  };
  const panel=create(host,'section','pig-action-frame');
  const viewport=create(panel,'div','pig-action-viewport');
  const canvas=create(viewport,'canvas','pig-action-canvas');
  canvas.setAttribute('aria-label','Greased Pig chase at the Mud Pen');
  const target=create(viewport,'span','pig-action-target');
  target.textContent='Pig';
  target.setAttribute('aria-hidden','true');
  const entry=showEntry?create(viewport,'span','pig-action-entry'):null;
  if(entry){entry.hidden=true;entry.textContent=venue.landmark.name;}
  const sidebar=create(panel,'div','pig-action-sidebar');
  const cue=create(sidebar,'p','pig-action-cue');
  cue.setAttribute('role','status');
  cue.tabIndex=-1;
  const skip=create(viewport,'button','pig-action-skip');
  skip.type='button';
  skip.textContent='Skip';
  skip.setAttribute('aria-label','Skip result transition');
  skip.hidden=true;
  const motion=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
  let reveal=null;
  function stopReveal(){
    reveal?.cancel();
    reveal=null;
    skip.hidden=true;
  }
  function onMotion(){
    if(motion.matches)stopReveal();
  }
  motion.addEventListener('change',onMotion);
  skip.addEventListener('click',()=>{
    stopReveal();
    cue.focus({preventScroll:true});
  });
  function revealResult(){
    if(motion.matches||readStillCamera()||!canvas.animate)return;
    // Only the rendered canvas dissolves. Score text and controls settle
    // immediately and Skip never calls the adapter or the simulator.
    const animation=canvas.animate([{opacity:.45},{opacity:1}],{duration:600,easing:'ease-out'});
    reveal=animation;
    skip.hidden=false;
    animation.onfinish=()=>{
      if(reveal!==animation)return;
      reveal=null;
      if(doc.activeElement===skip)cue.focus({preventScroll:true});
      skip.hidden=true;
    };
  }
  const rail=create(sidebar,'div','pig-action-controls');
  rail.setAttribute('aria-label','Greased Pig controls');
  rail.hidden=spectator;
  const buttons=Object.fromEntries(controls.map(([id,label,text])=>{
    const button=create(rail,'button','pig-control-'+id);
    button.type='button';button.textContent=text;button.setAttribute('aria-label',label);
    return [id,button];
  }));

  const scene=createScene(canvas);
  const ground=greasedPigIdleSet().filter(o=>o.kind!=='pig')
    .map(({data,position,angle})=>[scene.mesh(data),position,angle]);
  const pigs={loose:scene.mesh(pigMesh('pink','idle').data),held:scene.mesh(pigMesh('pink','caught').data)};
  const players=Object.fromEntries([['human','green'],['farmhand','blue']].map(([role,team])=>
    [role,scene.mesh(farmerLook(team).data)]));
  let latest=null;
  function paint(){
    if(!latest)return;
    const resultFrame=greasedPigResultCamera(latest,canvas.clientWidth,canvas.clientHeight);
    const frame=resultFrame??greasedPigOpeningCamera(canvas.clientWidth,canvas.clientHeight);
    if(!frame)return;
    const {eye,target:look,zoom}=frame;
    scene.begin(eye,look,zoom,0);
    for(const part of ground)scene.paint(...part);
    for(const role of ['human','farmhand'])scene.paint(players[role],[...latest.positions[role],0]);
    const outcome=greasedPigOutcomeArt(latest.result);
    const pose=outcome?.pose??(latest.carrier?'held':'loose');
    scene.paint(pigs[pose],[...latest.pig,.035]);
    canvas.dataset.pigPose=pose;
    canvas.dataset.camera=resultFrame?'result':'play';
    const at=projectInteractionAnchor([...latest.pig,1.15],frame);
    target.hidden=!at;
    if(at){target.style.left=at.x+'px';target.style.top=at.y+'px';}
    if(entry){
      // Use the same entry anchor as the scenery Preview; the simulator's
      // clock retires the label without introducing a second timer.
      const marker=latest.result||latest.now>=2000?null:frame.entryMarker;
      entry.hidden=!marker;
      if(marker){entry.style.left=marker.x+'px';entry.style.top=marker.y+'px';}
    }
  }
  const resize=new ResizeObserver(paint);
  resize.observe(canvas);

  function render(state){
    if(!state)return;
    const enteringResult=latest&&!latest.result&&greasedPigOutcomeArt(state.result);
    if(!state.result)stopReveal();
    latest=state;
    const {carrier,grip,lastSlip,now,result}=state;
    const outcome=greasedPigOutcomeArt(result);
    target.dataset.outcome=outcome?.state??'live';
    const label=outcome?.label??'Pig';
    if(target.textContent!==label)target.textContent=label;
    const shift=carrier==='human'&&grip&&now>=grip.showAt&&now<grip.slipAt?grip.pattern[grip.index]:null;
    const near=carrier===null&&greasedPigInGrabReach('human',state.positions.human,state.pig);
    const text=outcome?.label??(result?'Round over':spectator?(carrier?'A farmhand has the pig':'Farmhands chase the pig'):shift?'Shift '+shift:carrier==='human'?'Hold steady':
      carrier==='farmhand'?'Farmhand has the pig':lastSlip?'Pig slipped free. Chase again.':near?'In reach. Grab the pig.':'Chase the pig');
    if(cue.textContent!==text)cue.textContent=text;
    buttons.grab.disabled=!!result||!near;
    buttons.shiftLeft.disabled=!!result||shift!=='left';
    buttons.shiftRight.disabled=!!result||shift!=='right';
    for(const id of ['up','left','down','right'])buttons[id].disabled=!!result;
    paint();
    if(enteringResult)revealResult();
  }

  return Object.freeze({buttons:Object.freeze(buttons),render,detach(){
    stopReveal();
    motion.removeEventListener('change',onMotion);
    resize.disconnect();
    panel.remove();
  }});
}
