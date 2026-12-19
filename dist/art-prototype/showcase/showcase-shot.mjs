import {RANCH_STATION_ROUTE} from '../lobby/ranch-station-route.mjs';
import {WAGON_POSITION} from '../hay/wagon-loading.js';
import {actionFrameZoom} from './action-framing.mjs';
import {establishingShot} from './establishing-anchors.mjs';

// The sequence owns kickoff time. A cut changes only how that time is shown.
export const WATCH_LEAD_IN_SECONDS=2.8;
const smooth=v=>v*v*(3-2*v);
const [wx,wy]=WAGON_POSITION;

// Camera projection consumes the current view. It receives no driver, clock,
// input, or result callbacks and returns only new camera data.
export function showcaseShot(view,{farmPosition,watchTarget,flyTime,still,aspect}){
 const live=view.phase==='playing'||view.phase==='result';
 const hay=live&&view.activity==='hay';
 const wide=view.phase==='menu'||view.phase==='flyover';
 const flying=view.phase==='flyover'&&flyTime>=0;
 const f=flying?(still?1:smooth(Math.min(1,flyTime/WATCH_LEAD_IN_SECONDS))):0;
 const establishing=view.phase==='ready'
  ? establishingShot(view.activity,1,aspect)
  : flying?establishingShot(watchTarget,f):null;
 if(establishing)return establishing;
 const [sx,sy]=RANCH_STATION_ROUTE.find(p=>p.id===watchTarget)?.arrival??[0,0];
 const [x,y]=live&&!hay?view.round.actor.position:farmPosition;
 const target=wide?[sx*f,sy*f,.55]:hay?[wx-.8,wy+.6,.7]:[x,y,.5];
 const zoom=wide?1.8:2.4,dist=wide?27-f*11:hay?6.2:live&&view.mode==='watch'?8.6:9.5;
 const eye=hay?[target[0]-dist*.82,target[1]+dist,dist*.92]:[target[0]+Math.sin(.43)*dist,target[1]+Math.cos(.43)*dist,dist*(wide?1.28:1.03)];
 return {eye,target,zoom:live?actionFrameZoom(view.activity,view.round,{eye,target,zoom,aspect}):zoom};
}
