const names=Object.freeze({human:'Player',farmhand:'Farmhand'});

// Read only the terminal result. Do not infer a tally from movement,
// animations, whether the pig is currently held, or input counters.
export function greasedPigResultText(result,{spectator=false}={}){
  const {status,reason,scores,winner}=result??{};
  if(!Number.isSafeInteger(scores?.human)||scores.human<0||
     !Number.isSafeInteger(scores?.farmhand)||scores.farmhand<0)return null;
  const winnerKnown=Object.hasOwn(names,winner);
  const completed=status==='completed'&&reason==='catch-confirmed'&&winnerKnown;
  const timedOut=status==='timeout'&&reason==='time-limit';
  if(!completed&&!timedOut)return null;
  const seats=spectator?{human:'Green farmhand',farmhand:'Blue farmhand'}:names;
  return {
    title:completed?seats[winner]+' caught the pig!':'Time ran out',
    reason:completed?'A full grip was confirmed.':
      winner===null?'No winner before the timer expired.':'The timer expired. Only confirmed catches count.',
    score:seats.human+': '+scores.human+' · '+seats.farmhand+': '+scores.farmhand
  };
}

export function mountGreasedPigResult(host,options){
  const doc=host.ownerDocument;
  const card=doc.createElement('section');
  card.className='pig-round-result';
  card.hidden=true;
  card.setAttribute('role','status');
  card.setAttribute('aria-atomic','true');
  const fields=['title','reason','score'].map((key,i)=>{
    const el=doc.createElement(i===0?'h2':'p');
    el.dataset.field=key;
    card.append(el);
    return [key,el];
  });
  host.append(card);
  let last;
  return function render(result){
    if(result===last)return;
    last=result;
    const text=greasedPigResultText(result,options);
    // Show only after all fields have been written, so a partial state is
    // never announced. Subsequent copies of the same text need no updates.
    for(const [key,el] of fields){
      const value=text?.[key]??'';
      if(el.textContent!==value)el.textContent=value;
    }
    card.hidden=!text;
  };
}
