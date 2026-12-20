import {createScene} from '../../movement/scene.js';
import {farmerLook} from '../player-look/farmer-look.mjs';
import {projectInteractionAnchor} from '../interface/interaction-indicators.mjs';
import {rabbitHuntIdleSet} from './idle-set.mjs';
import {readStillCamera} from '../showcase/access-preferences.mjs';
import {rabbitHuntResolvedProps} from './prop-preview.mjs';
import {rabbitHuntCarriedPose} from './round.mjs';

const controls=[
  ['up','Move up','↑'],['left','Move left','←'],['down','Move down','↓'],
  ['right','Move right','→'],['interact','Interact','Interact']
];

export function rabbitHuntActionFrame(state,width,height){
  if(!state||state.result||![width,height].every(v=>Number.isFinite(v)&&v>0))return null;
  const carried=rabbitHuntCarriedPose(state);
  const active=carried??state.loose[0]??state.row[0];
  if(!active)return null;
  const stateName=carried?'carried':state.loose.length?'loose':'row';
  const carrot=[...active.position,carried ? .35 : .04];
  const anchor=[carrot[0],carrot[1],carrot[2]+.62];
  const subjects=[...Object.values(state.actors).map(actor=>[...actor.position,0]),anchor];
  const [x,y]=[0,1].map(axis=>{
    const values=subjects.map(p=>p[axis]);
    return (Math.min(...values)+Math.max(...values))/2;
  });
  const target=[x,y,.4],eye=[x+3,y+5,7.4];
  const base={eye,target,width,height,zoom:1};
  let zoom=4;
  for(const point of [...subjects,...subjects.slice(0,2).map(([X,Y])=>[X,Y,1.2])]){
    const p=projectInteractionAnchor(point,base);
    if(!p)return null;
    zoom=Math.min(zoom,.37*width/Math.abs(p.x-width/2),.33*height/Math.abs(p.y-height/2));
  }
  const camera={...base,zoom};
  return {...camera,stateName,carrot,angle:active.angle??.3,marker:projectInteractionAnchor(anchor,camera)};
}

// Frame the resolved carrot where the round actually left it. A bank uses
// the real burrow deposit; a timeout does not stage or move the carrot.
export function rabbitHuntResultFrame(state,width,height){
  const outcome=rabbitHuntResolvedProps(state);
  if(!outcome?.carrot||![width,height].every(v=>Number.isFinite(v)&&v>0))return null;
  const [x,y,z]=outcome.carrot;
  const target=[x,y,z+.12],eye=[x+1.8,y+2.6,z+3.7];
  const zoom=3.25;
  const camera={eye,target,width,height,zoom};
  return {...camera,carrot:outcome.carrot,angle:outcome.state==='banked' ? .3 : state.actors.rabbit.angle,
    marker:projectInteractionAnchor([x,y,z+.58],camera)};
}

// The host owns time, inputs and scores. This component only draws the
// current live frame and exposes real buttons for the existing input adapter.
export function mountRabbitHuntAction(host,{spectator=false}={}){
  const doc=host.ownerDocument;
  function el(parent,tag,name){
    const element=doc.createElement(tag);
    element.className=name;
    parent.append(element);
    return element;
  }
  const panel=el(host,'section','rabbit-action');
  const viewport=el(panel,'div','rabbit-action-viewport');
  const canvas=el(viewport,'canvas','rabbit-action-canvas');
  canvas.setAttribute('aria-label','Live Carrot Patch chase');
  const skip=el(viewport,'button','rabbit-action-skip');
  skip.type='button';
  skip.textContent='Skip';
  skip.setAttribute('aria-label','Skip result transition');
  skip.hidden=true;
  const marker=el(viewport,'span','rabbit-action-marker');
  marker.setAttribute('aria-hidden','true');
  marker.hidden=true;
  const rail=el(panel,'div','rabbit-action-rail');
  const cue=el(rail,'p','rabbit-action-cue');
  cue.setAttribute('role','status');
  cue.tabIndex=-1;
  const media=doc.defaultView.matchMedia('(prefers-reduced-motion: reduce)');
  let reveal=null;
  function stopReveal(restoreFocus=false){
    if(restoreFocus&&doc.activeElement===skip)cue.focus({preventScroll:true});
    skip.hidden=true;
    const prior=reveal;
    reveal=null;
    prior?.cancel();
  }
  function showReveal(){
    if(media.matches||readStillCamera()||!canvas.animate)return;
    // Dissolve only the canvas. The final pose and cue are already set;
    // neither completing nor skipping this effect can advance the round.
    const animation=canvas.animate([{opacity:.45},{opacity:1}],{duration:650,easing:'ease-out'});
    reveal=animation;
    skip.hidden=false;
    animation.onfinish=()=>{if(reveal===animation)stopReveal(true);};
  }
  const onMotion=()=>{if(media.matches)stopReveal(true);};
  media.addEventListener('change',onMotion);
  skip.addEventListener('click',()=>stopReveal(true));
  const buttonsPanel=el(rail,'div','rabbit-action-controls');
  buttonsPanel.setAttribute('aria-label','Rabbit Hunt controls');
  buttonsPanel.hidden=spectator;
  const buttons=Object.fromEntries(controls.map(([id,label,text])=>{
    const button=el(buttonsPanel,'button','rabbit-action-'+id);
    button.type='button';
    button.textContent=text;
    button.setAttribute('aria-label',label);
    return [id,button];
  }));
  const scene=createScene(canvas);
  const set=rabbitHuntIdleSet().map(({data,...node})=>({...node,mesh:scene.mesh(data)}));
  const farmer=scene.mesh(farmerLook('blue').data);
  let state=null;
  function paint(){
    const cameraFor=state?.result?rabbitHuntResultFrame:rabbitHuntActionFrame;
    const frame=cameraFor(state,canvas.clientWidth,canvas.clientHeight);
    marker.hidden=!frame?.marker;
    if(!frame)return;
    canvas.dataset.camera=state.result?'result':'play';
    scene.begin(frame.eye,frame.target,frame.zoom,0);
    for(const {kind,mesh,position,angle} of set){
      if(kind==='carrot')scene.paint(mesh,frame.carrot,frame.angle);
      else if(kind==='rabbit')scene.paint(mesh,[...state.actors.rabbit.position,0],state.actors.rabbit.angle);
      else scene.paint(mesh,position,angle);
    }
    scene.paint(farmer,[...state.actors.farmer.position,0],state.actors.farmer.angle);
    if(frame.marker){
      marker.style.left=frame.marker.x+'px';
      marker.style.top=frame.marker.y+'px';
    }
  }
  const labels={row:['↓ Carrot','Take a carrot'],carried:['→ Carrot','Carrying to cover'],loose:['! Carrot','Carrot loose. Recover it.']};
  const observer=new doc.defaultView.ResizeObserver(paint);
  observer.observe(canvas);
  return Object.freeze({buttons:Object.freeze(buttons),render(snapshot){
    const enteringResult=!!state&&!state.result&&!!snapshot?.result;
    if(!snapshot?.result)stopReveal(true);
    state=snapshot;
    const outcome=rabbitHuntResolvedProps(snapshot);
    const kind=snapshot?.result?outcome?.state??'ended':!snapshot?'waiting':rabbitHuntCarriedPose(snapshot)?'carried':snapshot.loose.length?'loose':'row';
    if(panel.dataset.target!==kind){
      panel.dataset.target=kind;
      const [badge,prompt]=outcome?[outcome.symbol+' Carrot',outcome.label]:
        labels[kind]??['',kind==='ended'?'Round over':'Waiting for round'];
      marker.textContent=badge;
      cue.textContent=prompt;
    }
    for(const button of Object.values(buttons))button.disabled=!snapshot||!!snapshot.result;
    if(kind==='ended'||kind==='waiting'||(outcome&&!outcome.carrot)){
      canvas.hidden=true;
      marker.hidden=true;
    }else{
      canvas.hidden=false;
      paint();
      if(enteringResult&&outcome?.carrot)showReveal();
    }
  },detach(){
    stopReveal();
    media.removeEventListener('change',onMotion);
    observer.disconnect();
    panel.remove();
  }});
}
