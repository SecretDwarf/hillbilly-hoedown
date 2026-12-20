// Standard Pig keys: Arrows/WASD to move, Space/4 to grab, 1/3 to shift.
// This layer only translates input; the fixed-step simulator owns the cue
// timer, movement, eligibility, and catch ledger for either seat.
const directions=new Map([
  ['ArrowLeft',[-1,0]],['KeyA',[-1,0]],['ArrowRight',[1,0]],['KeyD',[1,0]],
  ['ArrowUp',[0,-1]],['KeyW',[0,-1]],['ArrowDown',[0,1]],['KeyS',[0,1]]
]);
const shifts=new Map([['Digit1','left'],['Digit3','right']]);

export function bindGreasedPigKeyboard(target,sim){
  const held=new Set();
  function keydown(event){
    if(event.defaultPrevented||event.ctrlKey||event.altKey||event.metaKey)return;
    if(event.target?.closest?.('input, textarea, select, button, [contenteditable]:not([contenteditable="false"])'))return;
    const {code,repeat}=event;
    if(directions.has(code)){
      event.preventDefault();
      if(!repeat)held.add(code);
      return;
    }
    const side=shifts.get(code);
    if(code!=='Space'&&code!=='Digit4'&&!side)return;
    event.preventDefault();
    if(!repeat)sim.input('human',side?{kind:'shift',side}:{kind:'grab'});
  }
  const keyup=event=>held.delete(event.code);
  const clear=()=>held.clear();
  const listeners=[['keydown',keydown],['keyup',keyup],['blur',clear]];
  for(const [name,fn] of listeners)target.addEventListener(name,fn);
  function direction(){
    const vector=[0,0];
    for(const key of held){
      const [x,y]=directions.get(key);
      vector[0]+=x; vector[1]+=y;
    }
    return vector.map(Math.sign);
  }
  return Object.freeze({
    direction,clear,
    tick(farmhand){return sim.move({human:direction(),farmhand});},
    dispose(){
      clear();
      for(const [name,fn] of listeners)target.removeEventListener(name,fn);
    }
  });
}
