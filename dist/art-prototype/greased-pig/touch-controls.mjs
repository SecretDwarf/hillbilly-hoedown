import {createCapturedDirections} from '../showcase/captured-directions.mjs';

export function bindGreasedPigTouch({view,doc,buttons,sim}){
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
  for(const [name,command] of [['grab',{kind:'grab'}],
    ['shiftLeft',{kind:'shift',side:'left'}],['shiftRight',{kind:'shift',side:'right'}]]){
    // A native click works for touch and assistive input. No pointerdown
    // handler here, so a single tap cannot submit both a down and a click.
    on(buttons[name],'click',()=>{if(active())sim.input('human',command);});
  }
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
    tick(farmhand){return sim.move({human:direction(),farmhand});},
    detach(){clear();listeners.abort();}
  });
}
