// First independent practice route; no tournament or network state.
export const BAKE_SHED=Object.freeze({id:'bake',position:Object.freeze([-6,-1.83]),gameHref:'../../field-games/?farm=pie#pie'});
export const FARM_RETURN_HREF='../art-prototype/lobby/?return=pie';
const key='hillbilly:pie-farm-return:v1';
const teams=['red','blue','green','gold'],weather=['clear','cloudy','rain','fog','snow'];
export function isPieLaunch(search){return new URLSearchParams(search).get('farm')==='pie';}
export function isPieReturn(search){return new URLSearchParams(search).get('return')==='pie';}
export function saveFarmVisit(storage,state){
 try{storage?.setItem(key,JSON.stringify({
  team:state.team, weather:state.weather, dirty:state.dirty, hasPie:state.hasPie, gifted:state.gifted,
  completed:state.completed, finished:false
 }));}catch{}
}
export function markPieFinished(storage,finished){
 try{const visit=JSON.parse(storage?.getItem(key));if(visit)storage.setItem(key,JSON.stringify({...visit,finished:finished===true}));}catch{}
}
export function restoreFarmVisit(storage,defaults){
 let saved;
 try{saved=JSON.parse(storage?.getItem(key));storage?.removeItem(key);}catch{}
 return {...defaults,position:[...BAKE_SHED.position],
  team:teams.includes(saved?.team)?saved.team:defaults.team,
  weather:weather.includes(saved?.weather)?saved.weather:defaults.weather,
  dirty:saved?.dirty===true,hasPie:saved?.hasPie===true,gifted:saved?.gifted===true,
  completed:Number.isInteger(saved?.completed)&&saved.completed>=0&&saved.completed<=defaults.totalRounds?saved.completed:defaults.completed,
  finished:saved?.finished===true
 };
}
export function tabStorage(win){try{return win.sessionStorage;}catch{return null;}}
