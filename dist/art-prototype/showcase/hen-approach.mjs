// Steering only. This helper cannot trigger a catch or write skill evidence.
export function nearestUncaughtHen(round){
 const [x,y]=round.actor.position;
 let nearest=null,d=Infinity;
 for(const hen of round.hens){
  if(hen.caught)continue;
  const distance=Math.hypot(hen.x-x,hen.y-y);
  if(distance<d){nearest=hen;d=distance;}
 }
 return nearest;
}
export function henApproach(active,session,manualMove){
 if(!active||session.activity!=='coop'||session.round?.owner!=='human'||
    session.paused||Math.hypot(...manualMove)>.05)return {active:false,move:manualMove};
 const nearest=nearestUncaughtHen(session.round);
 if(!nearest)return {active:false,move:manualMove};
 const [x,y]=session.round.actor.position;
 const d=Math.hypot(nearest.x-x,nearest.y-y);
 return {active:true,move:d>.72?[(nearest.x-x)/d,(nearest.y-y)/d]:manualMove};
}
