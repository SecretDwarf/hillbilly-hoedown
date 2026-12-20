// Arrows/WASD move in a simulation tick; E or Space interacts once.
const directions=new Map([
  ['ArrowLeft',[-1,0]],['KeyA',[-1,0]],['ArrowRight',[1,0]],['KeyD',[1,0]],
  ['ArrowUp',[0,-1]],['KeyW',[0,-1]],['ArrowDown',[0,1]],['KeyS',[0,1]]
]);

export function bindRabbitHuntKeyboard(target,sim){
  const held=new Set();
  const clear=()=>held.clear();
  function down(event){
    if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey||event.shiftKey)return;
    if(event.target?.closest?.('input, textarea, select, button, [contenteditable]:not([contenteditable="false"])'))return;
    const {code,repeat}=event;
    if(directions.has(code)){
      event.preventDefault();
      if(!repeat)held.add(code);
    }else if(code==='KeyE'||code==='Space'){
      event.preventDefault();
      if(!repeat)sim.input('rabbit',{type:'interact'});
    }
  }
  const up=event=>held.delete(event.code);
  const listeners=[['keydown',down],['keyup',up],['blur',clear]];
  for(const [type,handler] of listeners)target.addEventListener(type,handler);
  function tick(){
    let dx=0,dy=0;
    for(const code of held){
      const [x,y]=directions.get(code);
      dx+=x;dy+=y;
    }
    return sim.input('rabbit',{type:'move',dx:Math.sign(dx),dy:Math.sign(dy)});
  }
  return Object.freeze({tick,clear,dispose(){
    clear();
    for(const [type,handler] of listeners)target.removeEventListener(type,handler);
  }});
}
