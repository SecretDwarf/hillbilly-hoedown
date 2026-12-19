import {planVenueTrip} from './home-venue-routes.mjs';

const key='hillbilly:home:departure:v1';
const validId=id=>typeof id==='string'&&/^[a-z0-9-]{8,80}$/i.test(id);
const validVenue=venue=>Boolean(planVenueTrip(venue,'noticeboard',[venue]));
const validPose=pose=>pose && [pose.x,pose.y,pose.angle].every(Number.isFinite);
const browserStorage=()=>globalThis.sessionStorage;

// A tab retains only its latest departure. The origin pose stays in session
// storage; the travel URL carries only a correlation ID, never coordinates.
export function readHomeDeparture(id, venue, storage) {
 if(!validId(id)||!validVenue(venue))return null;
 try {
  const marker=JSON.parse((storage??browserStorage()).getItem(key));
  if(marker?.id!==id||marker.venue!==venue||!validPose(marker.pose))return null;
  return Object.freeze({id,venue,pose:Object.freeze({x:marker.pose.x,y:marker.pose.y,angle:marker.pose.angle})});
 } catch {return null;}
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

