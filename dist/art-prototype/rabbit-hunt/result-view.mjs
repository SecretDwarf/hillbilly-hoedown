// This component consumes the round model's terminal object only. Carry
// animations, input counts, and live scenery examples are not score sources.
export function rabbitHuntResultText(result){
  const {status,reason,scores}=result??{};
  const stashed=scores?.rabbit;
  if(!Number.isSafeInteger(stashed)||stashed<0)return null;
  const completed=status==='completed'&&reason==='carrot-stashed';
  const timeout=status==='timeout'&&reason==='time-limit';
  if(!completed&&!timeout)return null;
  return {
    title:completed?'Carrot stashed!':'Time ran out',
    reason:completed?'The carrot reached the burrow.':'Only carrots already at the burrow count.',
    score:stashed+' '+(stashed===1?'carrot':'carrots')+' stashed'
  };
}

export function mountRabbitHuntResult(host){
  const doc=host.ownerDocument,card=doc.createElement('section');
  card.className='rabbit-round-result';
  card.setAttribute('role','status');
  card.setAttribute('aria-atomic','true');
  card.hidden=true;
  const fields=['title','reason','score'].map((key,i)=>{
    const element=doc.createElement(i===0?'h2':'p');
    element.dataset.field=key;
    card.append(element);
    return [key,element];
  });
  host.append(card);
  return function render(result){
    const text=rabbitHuntResultText(result);
    for(const [key,element] of fields){
      const next=text?.[key]??'';
      if(element.textContent!==next)element.textContent=next;
    }
    card.hidden=!text;
  };
}
