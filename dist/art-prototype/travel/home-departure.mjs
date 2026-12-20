import {homeReturnHref,planVenueTrip} from './home-venue-routes.mjs';

const key='hillbilly:home:departure:v1';
const validId=id=>typeof id==='string'&&/^[a-z0-9-]{8,80}$/i.test(id);
const hasOfficialRoute=venue=>Boolean(planVenueTrip(venue,'noticeboard',[venue]));
// A preview venue can restore a saved pose without enabling official play.
const practiceReturns=new Set(['greased-pig','rabbit-hunt']);
const validVenue=venue=>practiceReturns.has(venue)||hasOfficialRoute(venue);
const validPose=pose=>pose && [pose.x,pose.y,pose.angle].every(Number.isFinite);
const browserStorage=()=>globalThis.sessionStorage;

// A tab retains only its latest departure. The origin pose stays in session
// storage; the travel URL carries only a correlation ID, never coordinates.
export function readHomeDeparture(id, venue, storage) {
 if(!validId(id)||!validVenue(venue))return null;
 try {
  const marker=JSON.parse((storage??browserStorage()).getItem(key));
  if(marker?.id!==id||marker.venue!==venue||!validPose(marker.pose))return null;
  return Object.freeze({id,venue,completed:marker.completed===true,cancelled:marker.cancelled===true,pose:Object.freeze({x:marker.pose.x,y:marker.pose.y,angle:marker.pose.angle})});
 } catch {return null;}
}

// A URL or a completed/cancelled return marker alone does not authorize official play.
export function homeTripRoundSource(id,venue,storage) {
 const marker=readHomeDeparture(id,venue,storage);
 return hasOfficialRoute(venue)&&marker&&!marker.completed&&!marker.cancelled?'official':'practice';
}

export function recordHomeDeparture(id, venue, pose, storage) {
 if(!validId(id)||!validVenue(venue)||!validPose(pose))return false;
 try {
  const tab=storage??browserStorage();
  const previous=tab.getItem(key);
  let saved;
  try {saved=JSON.parse(previous);} catch {} // A fresh legitimate departure can replace malformed data.
  if(saved?.id===id)return false;
  tab.setItem(key,JSON.stringify({id,venue,pose:{x:pose.x,y:pose.y,angle:pose.angle}}));
  return Boolean(readHomeDeparture(id,venue,tab));
 } catch {return false;}
}


// Position restoration is independent from any scoring or reward state.
function prepareHomeReturnHref(target,id,venue,status,storage) {
 const href=homeReturnHref(target);
 if(!href)return null;
 try {
  const tab=storage??browserStorage();
  const marker=readHomeDeparture(id,venue,tab);
  if(!marker)return href;
  if(!marker.completed&&!marker.cancelled)tab.setItem(key,JSON.stringify({...marker,[status]:true}));
  const ready=readHomeDeparture(id,venue,tab);
  if(!ready?.completed&&!ready?.cancelled)return href;
  return href+'&returnTrip='+encodeURIComponent(id)+'&venue='+encodeURIComponent(venue);
 } catch {return href;}
}

export function completedHomeReturnHref(target,id,venue,storage) {
 return prepareHomeReturnHref(target,id,venue,'completed',storage);
}
export function cancelledHomeReturnHref(target,id,venue,storage) {
 return prepareHomeReturnHref(target,id,venue,'cancelled',storage);
}

function takeReturnDeparture(id,venue,includeCancelled,storage) {
 try {
  const tab=storage??browserStorage();
  const marker=readHomeDeparture(id,venue,tab);
  if(!marker?.completed&&!(includeCancelled&&marker?.cancelled))return null;
  tab.removeItem(key);
  return tab.getItem(key)===null ? marker.pose : null;
 } catch {return null;}
}

export function takeCompletedHomeDeparture(id,venue,storage) {
 return takeReturnDeparture(id,venue,false,storage);
}
export function takeHomeReturnDeparture(id,venue,storage) {
 return takeReturnDeparture(id,venue,true,storage);
}
