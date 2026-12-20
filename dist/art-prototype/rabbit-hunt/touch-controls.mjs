import {createCapturedDirections} from '../showcase/captured-directions.mjs';

export function bindRabbitHuntTouch({view,doc,buttons,sim}){
  const captures=createCapturedDirections(), portrait=view.matchMedia('(orientation: portrait)');
  const listeners=new AbortController();
  const clear=()=>captures.clear();
  const active=()=>!doc.hidden&&!portrait.matches;
  const on=(target,type,fn,capture=false)=>target.addEventListener(type,fn,{capture,signal:listeners.signal});
  for(const direction of ['left','right','up','down']){
    const button=buttons[direction];
    on(button,'pointerdown',event=>{
      if(!active()||event.button!==0)return;
      captures.hold(event.pointerId,button,direction);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      on(button,type,event=>captures.release(event.pointerId,button));
  }
  // One native click per tap; never also dispatch on pointerdown.
  on(buttons.interact,'click',()=>{if(active())sim.input('rabbit',{type:'interact'});});
  on(view,'blur',clear);
  on(view,'pointercancel',clear,true);
  on(doc,'visibilitychange',clear);
  on(portrait,'change',clear);
  function direction(){
    if(!active())clear();
    const held=new Set(captures.values());
    return [Number(held.has('right'))-Number(held.has('left')),
      Number(held.has('down'))-Number(held.has('up'))];
  }
  return Object.freeze({
    direction,clear,
    tick(){
      const [dx,dy]=direction();
      return sim.input('rabbit',{type:'move',dx,dy});
    },
    detach(){clear();listeners.abort();}
  });
}
