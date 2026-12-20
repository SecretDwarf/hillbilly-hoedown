import {completedHomeReturnHref,cancelledHomeReturnHref} from '../travel/home-departure.mjs';
import {homeReturnHref} from '../travel/home-venue-routes.mjs';
import {venue} from './venue.mjs';

export function mountRabbitHuntReturn(host,{departureId,returnTarget,storage}={}){
  const link=host.ownerDocument.createElement('a');
  const fallback=homeReturnHref(returnTarget)??'../showcase/';
  let prepare=null;
  link.textContent='Return to ranch';
  link.hidden=true;
  host.append(link);
  link.addEventListener('click',()=>{
    if(!prepare)return;
    // Mark the departure only when actually leaving. If the player
    // replays instead, the original return pose remains available.
    link.href=prepare(returnTarget,departureId,venue.station.id,storage)??fallback;
  });
  return function render(view){
    const status=view?.live?.result?.status;
    prepare=view?.phase==='cancelled'?cancelledHomeReturnHref:
      view?.phase==='result'&&['completed','timeout'].includes(status)?completedHomeReturnHref:null;
    link.hidden=!prepare;
    if(prepare)link.href=fallback;
    else link.removeAttribute('href');
  };
}
