import {createCapturedDirections} from '../showcase/captured-directions.mjs';

const names = ['left','right','up','down'];

export function bindFoxTouch({view,doc,buttons,action,controls,role,activeMs}) {
  const captures = createCapturedDirections();
  const portrait = view.matchMedia('(orientation: portrait)');
  const listeners = new AbortController();
  const {signal} = listeners;
  const clear = () => captures.clear();
  const active = () => !doc.hidden && !portrait.matches;
  const on = (target,event,fn,options) => target.addEventListener(event,fn,{...options,signal});

  for(const name of names){
    const button = buttons[name];
    on(button,'pointerdown',event=>{
      if(active() && event.button===0) captures.hold(event.pointerId,button,name);
    });
    for(const type of ['pointerup','pointercancel','lostpointercapture'])
      on(button,type,event=>captures.release(event.pointerId,button));
  }
  on(action,'pointerdown',event=>{
    if(active() && event.button===0) controls.interact(role,activeMs());
  });
  // Pressing Enter/Space on a focused native button should work too.
  on(action,'click',event=>{
    if(active() && event.detail===0) controls.interact(role,activeMs());
  });
  on(view,'blur',clear);
  on(view,'pointercancel',clear,{capture:true});
  on(doc,'visibilitychange',()=>{ if(doc.hidden) clear(); });
  on(portrait,'change',clear);

  return Object.freeze({
    step(){
      if(!active()){clear();return false;}
      const held = new Set(captures.values());
      if(!held.size) return false;
      return controls.directional(role,[
        Number(held.has('right'))-Number(held.has('left')),
        Number(held.has('down'))-Number(held.has('up'))
      ],activeMs());
    },
    detach(){ clear(); listeners.abort(); }
  });
}
