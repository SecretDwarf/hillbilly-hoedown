// Manual art walkthrough. It reuses existing quick visits, not finale logic.
export const TOUR_STOPS=Object.freeze([
 {id:'gate',label:'Granny’s gate',button:'find-gate',condition:'gate-condition',description:'Compare the intact, broken, and repaired gate and mailbox.'},
 {id:'paper',label:'Paper Route',button:'find-paper',condition:'paper-condition',description:'Look for the newspaper bundle on the bike or in the drop tray.'},
 {id:'butter',label:'Butter station',button:'find-butter',condition:'butter-condition',description:'See the wooden cream churn, then set out a pat of butter.'},
 {id:'supper',label:'Supper spot',button:'find-supper',condition:'supper-condition',description:'See the supper bell and set the table or bring out the pie.'},
 {id:'bake',label:'Bake shed',button:'visitBake',description:'See the service window and its two cooling pies. USE opens Pie Cookin’ practice.'},
 {id:'garden',label:'Garden beds',button:'find-garden',condition:'garden-condition',description:'Compare sprouts, ripe crops, clean harvest and trampled rows.'},
 {id:'cornhole',label:'Cornhole yard',button:'find-cornhole',condition:'cornhole-condition',description:'Compare the opposing painted boards with the bags ready or scattered.'},
 {id:'pond',label:'Pond landing',button:'find-pond',description:'See the moored watermelon raft and rescue gear.'},
 {id:'hen',label:'Hen house',button:'visit',condition:'hen-condition',description:'See the egg tray by the coop. USE opens Hen Roundup.'},
 {id:'feed',label:'Feed store',button:'find-feed',condition:'feed-condition',description:'Move the marked sacks from the counter to the handcart.'},
 {id:'paint',label:'Barn painting',button:'find-paint',condition:'paint-condition',description:'See the bare boards, primer and finished barn pattern.'},
 {id:'wagon',label:'Hay wagon',button:'find-wagon',condition:'wagon-condition',description:'Relay cues: chevrons incoming, ring catch, brackets slot, arrows swap.'},
 {id:'pull',label:'Tractor Pull lane',button:'find-pull',description:'See the parked pulling rig, distance markers, and finish pennants.'},
 {id:'chili',label:'Chili cook-off',button:'find-chili',condition:'chili-condition',description:'See the two covered pots or the shared tasting table laid out for judging.'},
 {id:'midway',label:'Midway booth',button:'find-midway',condition:'midway-condition',description:'Swap the ring rack for a can pyramid, or see the cans scattered.'},
 {id:'awards',label:'Awards stage',button:'find-awards',condition:'awards-condition',description:'See the trophy stage, spectator benches, and four-color bunting.'},
].map(Object.freeze));
export function tourTarget(current,choice){
 if(choice==='previous')return current>0?current-1:null;
 if(choice==='next')return current<TOUR_STOPS.length-1?current+1:null;
 const index=TOUR_STOPS.findIndex(stop=>stop.id===choice);
 return index<0?null:index;
}

export function attachAssetTour({get,canVisit,readOrigin,visit,restore}){
 const select=get('tour-stop'),note=get('tour-note'),previous=get('tour-prev'),next=get('tour-next');
 const start=get('tour-start'),end=get('tour-end'),condition=get('tour-condition'),setting=get('tour-setting');
 let index=-1,origin=null;
 function update(){
  const active=index>=0,available=canVisit(),stop=TOUR_STOPS[index];
  start.disabled=!available;
  select.disabled=!available;
  previous.disabled=!available||index<=0;
  next.disabled=!available||index===TOUR_STOPS.length-1;
  end.disabled=!available||!active;
  setting.hidden=!stop?.condition;
  condition.disabled=!available||!stop?.condition;
 }
 function render(){
  const stop=TOUR_STOPS[index];
  select.value=stop?.id??'';
  note.textContent=stop?(index+1)+' of '+TOUR_STOPS.length+' · '+stop.description:TOUR_STOPS.length+' stops. Jump between props without starting a round.';
  if(stop?.condition){
   const source=get(stop.condition);
   condition.replaceChildren(...[...source.options].map(option=>option.cloneNode(true)));
   condition.value=source.value;
  }else condition.replaceChildren();
  update();
 }
 function go(choice){
  if(!canVisit())return;
  const target=tourTarget(index,choice);
  if(target===null)return;
  const before=origin??readOrigin();
  if(!visit(TOUR_STOPS[target]))return;
  origin=before;index=target;render();
 }
 function clear(){index=-1;origin=null;render();}
 for(const stop of TOUR_STOPS){
  const option=select.ownerDocument.createElement('option');
  option.value=stop.id;option.textContent=stop.label;select.append(option);
  if(stop.condition){const source=get(stop.condition);source.addEventListener('change',()=>{
   if(TOUR_STOPS[index]?.condition===stop.condition)condition.value=source.value;
  });}
 }
 select.onchange=()=>{if(select.value)go(select.value);};
 start.onclick=()=>go(TOUR_STOPS[0].id);
 previous.onclick=()=>go('previous');
 next.onclick=()=>go('next');
 end.onclick=()=>{if(!origin||!canVisit())return;const where=origin;clear();restore(where);};
 condition.onchange=()=>{
  const id=TOUR_STOPS[index]?.condition;
  if(!id||!canVisit())return;
  const source=get(id);source.value=condition.value;
  source.dispatchEvent(new Event('change'));
 };
 render();
 return {clear,update};
}

