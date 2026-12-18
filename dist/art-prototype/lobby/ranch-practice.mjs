import {saveFarmVisit,restoreFarmVisit} from './farm-route.mjs';

const stops=[
 ['barn','barn','Barn Painting','barn paint station',[6.78,-4.23],'🎨'],
 ['hay','hay','Buck the Hay','hay wagon',[2.1,-6.08],'🌾'],
 ['pull','pull','Tractor Pull','tractor lane',[-1.35,-7.29],'🚜'],
 ['feed','feed','Feed Store Run','feed store',[8.1,3.3],'🚚'],
 ['pond','ferry','Watermelon Ferry','pond landing',[-6.02,3.31],'🍉'],
];
export const RANCH_PRACTICE=Object.freeze(stops.map(([id,game,title,place,position,icon])=>Object.freeze({
 id,game,title,place,position:Object.freeze(position),icon,
 href:'../../field-games/?ranch-practice='+id+'#'+game,
})));
export const practiceStop=id=>RANCH_PRACTICE.find(stop=>stop.id===id)??null;
export const practiceLaunch=search=>practiceStop(new URLSearchParams(search).get('ranch-practice'));
export const practiceReturn=(search)=>new URLSearchParams(search).get('return')==='practice';
export const PRACTICE_RETURN_HREF='../art-prototype/lobby/?return=practice';
const VISIT='hillbilly:ranch-practice-visit:v1';
const CARD='hillbilly:ranch-practice-card:v1';
const saved=(storage,key)=>{try{return JSON.parse(storage?.getItem(key));}catch{return null;}};
const write=(storage,key,value)=>{try{storage?.setItem(key,JSON.stringify(value));}catch{}};
export function startPracticeVisit(storage,stop,state){
 if(!practiceStop(stop?.id))return;
 saveFarmVisit(storage,state);
 write(storage,VISIT,{id:stop.id,finished:false,angle:state.angle});
}
export function finishPracticeVisit(storage,stop,game,state){
 const visit=saved(storage,VISIT);
 if(!stop||visit?.id!==stop.id||game!==stop.game)return;
 write(storage,VISIT,{...visit,finished:state?.done===true});
}
export function practiceCard(storage){
 const card=saved(storage,CARD);
 return Array.isArray(card)?RANCH_PRACTICE.filter(s=>card.includes(s.id)).map(s=>s.id):[];
}
export function restorePracticeVisit(storage,defaults){
 const visit=saved(storage,VISIT),stop=practiceStop(visit?.id);
 if(!stop)return null;
 try{storage?.removeItem(VISIT);}catch{}
 const {finished:_,...state}=restoreFarmVisit(storage,defaults);
 const finished=visit.finished===true;
 if(finished)write(storage,CARD,[...new Set([...practiceCard(storage),stop.id])]);
 return {stop,finished,state:{...state,position:[...stop.position],angle:Number.isFinite(visit.angle)?visit.angle:state.angle}};
}
